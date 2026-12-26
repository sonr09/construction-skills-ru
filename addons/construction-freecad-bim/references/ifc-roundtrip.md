# Проверка обмена IFC4 в FreeCAD через MCP

Проверенная среда — FreeCAD 26.3.0, MCP 0.1.34 и IfcOpenShell 0.9.0post1. Последовательность для изолированного теста — экспорт из Arch, проверка и исправление копии, импорт NativeIFC с полноценными телами, запись связанной базы IFC в новый файл и независимое чтение. Это не восстанавливает выражения FreeCAD из IFC. Для дальнейшего параметрического проектирования храни исходный FCStd.

## Что выявил опыт

| Проверка | Исходный экспорт | После исправления и повторной записи |
|---|---|---|
| Единица длины | м | м |
| Габариты окна по геометрии | 1,2 × 1,5 м | 1,2 × 1,5 м |
| OverallWidth и OverallHeight | 1200 и 1500 | 1,2 и 1,5 |
| IfcRelVoidsElement и IfcRelFillsElement | 1 и 0 | 1 и 1 |
| Кладка и изделие | 4,86 и 0,045864 м³ | 4,86 и 0,045864 м³ |
| GlobalId продуктов | 6 | Сохранены все 6 |

В проверенной поставке старый импортёр `importers.importIFC.insert` остановился на отсутствии USE_BREP_DATA. Для этой версии используй `nativeifc.ifc_import.insert`. При импорте связанного окна NativeIFC показал 4,905864 м³ в Shape стены. Декомпозиция включила окно, хотя оно присутствовало и отдельным объектом. Для количеств читай геометрию каждого продукта по GlobalId, сверяй состав с `get_decomposition`. Универсальное вычитание объёма окна из отображаемой формы недопустимо.

## 1. Контрольный фрагмент

Выполняй блоки последовательно через `execute_code` только для самостоятельного теста. Используй новый пустой набор документов и сохрани ссылки на созданные объекты. Нужен свежий временный каталог. В примере одна стена, одно окно и единственный проём, размеры заполнения равны размерам выреза. X стены начинается на 400 мм, смещение по Y её оси 200 мм. Такой тест обнаруживает сброс координат. STORE_UID может задействовать свойства исходных объектов, поэтому для рабочего экспорта используй копию.

```python
import FreeCAD as App, Arch, tempfile
from pathlib import Path
from importers import exportIFC
import ifcopenshell as ios, ifcopenshell.util.unit as iu
work=Path(tempfile.mkdtemp(prefix="fc_ifc_qa_"))
assert not "QaIfcTest" in App.listDocuments()
fd=App.newDocument("QaIfcTest")
floor=Arch.makeFloor(name="Level QA")
building=Arch.makeBuilding([floor],name="Building QA")
site=Arch.makeSite([building],name="Site QA")
wall=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
wall.Label="W-QA"
wall.Placement=App.Placement(App.Vector(3400,200,0),App.Rotation())
win=Arch.makeWindowPreset("Fixed",1200,1500,60,60,60,100,60,0,0,App.Placement(App.Vector(1400,150,900),App.Rotation(App.Vector(1,0,0),90)))
win.Label="WIN-QA"
win.Hosts=[wall]
floor.addObject(wall)
floor.addObject(win)
fd.recompute()
wall.touch()
fd.recompute()
print("src",wall.Shape.Volume,wall.Shape.BoundBox,win.Shape.BoundBox,win.Shape.Volume)
assert abs(wall.Shape.Volume-4860000000)<1
ep=exportIFC.getPreferences()
ep.update(SCHEMA="IFC4",IFC_UNIT="metre",SCALE_FACTOR=0.001,STORE_UID=True,FULL_PARAMETRIC=False,EXPORT_MODEL="arch")
def qa_export(root,path):
    assert not path.exists()
    exportIFC.export([root],str(path),preferences=ep.copy())
    assert path.is_file() and path.stat().st_size>0
    f=ios.open(str(path))
    print(path,f.schema,iu.calculate_unit_scale(f))
    return f
orig=qa_export(site,work/"raw.ifc")
```

## 2. Сверка и исправление

В проекте сначала сопоставь заполнение и проём по устойчивым маркам, этажу и исходному хозяину. Проверь допускаемые зазоры и местные оси. При нескольких кандидатах, несовпадении классов или неоднозначности не изменяй связи автоматически. Размеры атрибутов IFC задаются в единицах проекта. Для геометрии IfcOpenShell ниже используются мировые координаты в метрах. Не масштабируй правильную геометрию вслед за ошибочным атрибутом.

Следующий блок применим только к контрольному фрагменту. Он подтверждает ориентацию по ожидаемым габаритам, проверяет положение выреза и отдельный коэффициент ошибки 1000. Создаёт недостающую связь в отдельном файле, сохраняя исходные идентификаторы. При наличии отличающейся связи остановись и проверь данные.

```python
import ifcopenshell.geom as geom
import ifcopenshell.util.shape as gu
def qa_fix(source,target):
    assert not target.exists()
    f=ios.open(str(source))
    unit=iu.calculate_unit_scale(f)
    assert f.schema=="IFC4" and unit==1.0
    window,=f.by_type('IfcWindow')
    void,=f.by_type('IfcRelVoidsElement')
    opening=void.RelatedOpeningElement
    assert void.RelatingBuildingElement.is_a("IfcWall")
    settings=geom.settings()
    settings.set('use-world-coords',True)
    def bounds(entity):
        s=geom.create_shape(settings,entity)
        v=gu.get_vertices(s.geometry)
        return v.min(0),v.max(0)
    lo,hi=bounds(window)
    a,b=bounds(opening)
    assert abs(hi[0]-lo[0]-1.2)<1e-6 and abs(hi[2]-lo[2]-1.5)<1e-6
    assert all(abs(lo[i]-a[i])<1e-6 and abs(hi[i]-b[i])<1e-6 for i in [0,2]) and a[1]<=lo[1]<hi[1]<=b[1]
    for attr,i in [('OverallWidth',0),('OverallHeight',2)]:
        actual=getattr(window,attr)
        expected=(hi[i]-lo[i])/unit
        if actual is not None and abs(actual-expected)>1e-6:
            assert abs(actual-expected*1000)<1e-5
            setattr(window,attr,round(expected,9))
    if not window.FillsVoids and not opening.HasFillings:
        f.create_entity("IfcRelFillsElement",GlobalId=ios.guid.new(),OwnerHistory=window.OwnerHistory,RelatingOpeningElement=opening,RelatedBuildingElement=window)
    assert len(window.FillsVoids)==1 and window.FillsVoids[0].RelatingOpeningElement==opening
    f.write(str(target))
    return ios.open(str(target))

fixed=qa_fix(work/"raw.ifc",work/"linked.ifc")
```

## 3. Приёмка

Сравни размещение, принадлежность к этажу, соответствие заполнения и отверстия, атрибуты, отсутствие повторов GlobalId, контуры и объёмы. В тесте один элемент каждого класса. Для нескольких элементов сравни ключи «GlobalId, класс, этаж» и обрабатывай их по отдельности. Не используй порядок обхода как идентификатор.

```python
def qa_keys(model):
    return sorted((p.GlobalId,p.is_a()) for p in model.by_type("IfcProduct"))
def qa_accept(f,source):
    from ifcopenshell.util.unit import calculate_unit_scale
    scale=calculate_unit_scale(f)
    assert f.schema=="IFC4" and abs(scale-1.0)<1e-12
    gids=[e.GlobalId for e in f.by_type("IfcRoot")]
    assert len(set(gids))==len(gids) and all(gids)
    assert qa_keys(f)==qa_keys(source) and len(qa_keys(f))==6, "identity"
    wall,=f.by_type("IfcWall")
    win,=f.by_type("IfcWindow")
    story,=f.by_type("IfcBuildingStorey")
    for e in (wall,win):
        rel,=e.ContainedInStructure
        assert rel.RelatingStructure==story
    assert abs(win.OverallWidth*scale-1.2)<1e-6 and abs(win.OverallHeight*scale-1.5)<1e-6,"units"
    assert len(f.by_type("IfcRelFillsElement"))==1,"fills"
    void,=f.by_type("IfcRelVoidsElement")
    fill,=f.by_type("IfcRelFillsElement")
    assert void.RelatingBuildingElement==wall and fill.RelatedBuildingElement==win
    assert void.RelatedOpeningElement==fill.RelatingOpeningElement
    st=geom.settings()
    st.set("use-world-coords",True)
    for e,lo,hi,vol in ((wall,(0.4,0.05,0),(6.4,0.35,3),4.86),(win,(1.4,0.15,0.9),(2.6,0.25,2.4),0.045864)):
        shape=geom.create_shape(st,e)
        verts=gu.get_vertices(shape.geometry)
        assert max(abs(verts.min(0)-lo))<1e-6 and max(abs(verts.max(0)-hi))<1e-6
        assert abs(gu.get_volume(shape.geometry)-vol)<1e-6
    print("IFC PASS",len(gids))
qa_accept(fixed,orig)
```

Отрицательные пробы на этом наборе. Вызов проверки для исходного экспорта обнаружил ошибку units. Удаление единственной связи IfcRelFillsElement в отдельной копии в памяти привело к ошибке fills. Перестановка GlobalId стены и окна была обнаружена по несовпадению пар идентификатора и класса (identity). Не удаляй отношения из пользовательского файла.

## 4. Импорт и повторная запись

Передавай NativeIFC только отдельную копию. strategy=2 запрашивает дочерние элементы, shapemode=0 — полноценные формы, singledoc=False создаёт объект проекта. Учитывай возможную связь с исходным файлом даже при загрузке в отдельный документ. Проверь состояние после пересчёта.

```python
from nativeifc import ifc_generator as ig, ifc_import
def qa_elements(doc,expected):
    project,=[o for o in doc.Objects if getattr(o,"IfcClass",None)=="IfcProject"]
    f=project.Proxy.ifcfile
    assert qa_keys(f)==qa_keys(expected)
    shapes=[]
    for cls,volume in [("IfcWall",4.86),("IfcWindow",0.045864)]:
        elem,=f.by_type(cls)
        ob,=[o for o in doc.Objects if getattr(o,"GlobalId","")==elem.GlobalId]
        print(cls,ob.Shape.Volume/1e9,[q.is_a() for q in ig.get_decomposition(ob)])
        shape,_=ig.generate_shape(f,[elem],cached=False)
        assert shape.isValid() and abs(shape.Volume/1e9-volume)<1e-7
        print("single",shape.Volume/1e9,shape.BoundBox)
        shapes.append(shape)
    assert shapes[0].common(shapes[1]).Volume < 1
    return f
assert "QaIfcReadFinal" not in App.listDocuments()
temp=App.newDocument("QaIfcReadFinal")
ifc_import.insert(str(work/"linked.ifc"),temp.Name,strategy=2,shapemode=0,
                  switchwb=False,silent=True,singledoc=False)
temp.recompute()
native=qa_elements(temp,orig)
out=work/"roundtrip.ifc"
assert not out.exists()
native.write(str(out))
again=ios.open(str(out))
qa_accept(again,orig)
```

Здесь повторно записывается IFC-база NativeIFC без изменений. Для задачи экспорта изменённой модели дополнительно сравни ожидаемую разницу по конкретному элементу. Само сохранение связанной базы не подтверждает, что локальная правка Arch попала в неё.

## 5. Независимая проверка схемы

Проверь файлы после записи. Отдельно укажи, проверены ли правила EXPRESS. В нашей сборке для них потребовался pytest. Проверку выполнили отдельным процессом с той же версией IfcOpenShell и временной зависимостью, без изменения библиотек FreeCAD. Передай каталог контрольного набора первым аргументом процесса. Выведи замечания и оцени каждое из них.

```python
import sys, ifcopenshell as ios, ifcopenshell.validate as iv
from pathlib import Path
work=Path(sys.argv[1])
for filename in ("raw.ifc","linked.ifc","roundtrip.ifc"):
    log=iv.json_logger()
    iv.validate(ios.open(str(work/filename)),log,express_rules=True)
    print(filename,len(log.statements),log.statements[:3])
```

Все три файла прошли проверку схемы и EXPRESS без замечаний, включая исходный файл с двумя дефектами. Обе специальные проверки обязательны для этого контрольного опыта. На других объектах дополнительно проверь состав свойств по заданию и требования к обмену. По завершении закрой только свои временные документы.
