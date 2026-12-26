# Две ревизии многоэтажного объекта IFC4

## Выбор проверки

Для одного проёма начни с [минимальной проверки IFC4](ifc-roundtrip.md). Для полноценного обмена нужны исходная ведомость по идентификаторам, контроль геометрии в мировых координатах, сверка объектов каждой ревизии и проверяемое изменение при обратной передаче. Опыты выполнены на FreeCAD 26.3.0 и IfcOpenShell 0.9.0post1. Полноту оценивай по согласованному составу конкретной модели.

## Что установлено

- Проверены два этажа с отметками 0 и 3,2 м. В составе 8 стен, 8 окон, 2 двери, 3 плиты с учётом покрытия, 2 балки, 2 колонны, лестница и 2 участка стояка. Всего 28 физических элементов, 13 проёмов и 4 пространственных объекта. В выборке 45 IfcProduct. Проект IfcProject к этому числу не относится.
- Ревизия A содержит по 21,393 м³ стен на этаж. В ревизии B ширина одного окна L2-WIN1 увеличена с 1200 до 1500 мм. Имя хозяина L2-S. Объём этой стены уменьшается с 6,120 до 5,985 м³, объём изделия увеличивается на 0,00774 м³. Остальные 26 физических элементов сохраняют объёмы.
- Вторая правка выполнена через свойство Description окна в NativeIFC. После записи связанной базы в новый файл и импорта в новый документ сохранена метка QA-B-1500. Проверены 45 идентификаторов продуктов, 13 связей вырезов, 10 заполнений, классы, этажи и геометрия всех 28 физических объектов по отдельности. Для A, B и возврата проверка EXPRESS дала 0 замечаний. Файл до исправления содержал 7 ошибок типа представления оси.
- Испытания касаются координации и обмена выбранными объектами. IFC не восстанавливает исходное дерево выражений FCStd. В опыте не проверены произвольные наборы свойств, геопривязка, передача расчётных моделей или поведение другого BIM-редактора. Сечение стояка здесь сплошное, это габарит сети. Его объём не определяет расход материала трубы.

## Ошибки, которые нужно отличать

| Наблюдение | Проверка и действие |
|---|---|
| После переноса этажа окно получает смещение дважды | Сравнить отметку этажа, хозяина и нижнюю грань изделия. Исправлять только доказанное дополнительное смещение, затем обновить стену. В опыте низ окна второго этажа был 7300 вместо 4100 мм. |
| Ось Curve2D содержит трёхмерные точки | Проверить фактическую размерность всех кривых и контекст. Для оси с трёхмерным IfcIndexedPolyCurve в данном файле применён Curve3D. |
| Правильный габарит скрывает погрешность объёма | В тесте экспортированная гранёная труба дала 0,01936 вместо 0,030411 м³. Трубные сегменты и проходки восстановлены по известным цилиндрам. Сверять точную форму отдельно от сетки визуализации. |
| Выгрузка создаёт новые GlobalId для проёмов | Сначала сопоставить по стабильной марке, классу и владельцу. Проверить уникальность и историю. В обеих ревизиях одного объекта изменились все 13 идентификаторов вырезов. Для действительно новых, разделённых или заменённых объектов сохранять чужой GlobalId нельзя. |
| Одинаковые на вид изделия находятся на разных этажах | Для каждой пары проверить IfcRelVoidsElement, IfcRelFillsElement, реальный проём и этаж. Сравнение только количества не обнаружит перестановку. |
| Отображаемая стена включает окно | Получить отдельную форму каждого продукта по GlobalId. Сравнить её объём и точный габарит с владельцем объёма в исходной модели. |

## Воспроизведение в изолированных документах

Четыре последовательных блока для FreeCAD MCP в одном пространстве имён Python. Первые три проверяют обмен, четвёртый проверяет обнаружение ошибок. Используй `execute_code` с include_screenshot=false и достаточным временем на обработку. Все числа, имена и преобразования ниже заданы для этого эксперимента. Назначение объекта — проверка обмена. При переносе в проект используй исходные данные конкретного здания. Не применяй массовые исправления по суффиксу имени, коэффициенту или смещению. Изменяй только отдельную копию. Сохрани исходный экспорт для разбора дефектов. Запусти проверку схемы и EXPRESS отдельно по инструкции в [контрольном примере](ifc-roundtrip.md) для файлов A.ifc, B.ifc и return.ifc.

### 1. Создание и проверка исходной геометрии

Выполняй только в свободных тестовых документах. Вспомогательные тела исключены из этажных ведомостей. Экспорт идёт из корня пространственной структуры. Если габариты правились, сначала проверь местные и мировые координаты, затем объёмы.

```python
import FreeCAD as App, Arch, Part, tempfile
from pathlib import Path
from importers import exportIFC
from nativeifc import ifc_import, ifc_generator as ig
import ifcopenshell as ios, ifcopenshell.geom as geom
import ifcopenshell.util.unit as iu, ifcopenshell.util.shape as gu
from collections import Counter
import numpy as np
import ifcopenshell.util.placement as up
from math import pi
work=Path(tempfile.mkdtemp(prefix="qa_multi_"))
print("WORK",work)
def build_bim(key):
    assert key not in App.listDocuments()
    d=App.newDocument(key)
    levels=[Arch.makeFloor(name="L"+str(i+1)) for i in range(2)]
    house=Arch.makeBuilding(levels,name="B01")
    site=Arch.makeSite([house],name="Site01")
    objects={}
    owners={}
    def put(o,x,y,z,angle=0):
        o.Placement=App.Placement(App.Vector(x,y,z),App.Rotation(App.Vector(0,0,1),angle))
        return o
    for i,lev in enumerate(levels):
        tag="L"+str(i+1)
        def reg(o,mark):
            o.Label=tag+"-"+mark
            lev.addObject(o)
            objects[o.Label]=o
            return o
        def rc(mark,kind,x,y,z,l,w,h):
            obj=Arch.makeStructure(length=l,width=w,height=h)
            obj.IfcType=kind
            return reg(put(obj,x,y,z),mark)
        slab=rc("SL","Slab",4000,3000,-200,8000,6000,200)
        void=put(d.addObject("Part::Cylinder","Sleeve"),6700,4800,-220)
        void.Height=240
        void.Radius=120
        void.Visibility=False
        slab.Subtractions=[void]
        if i==1:
            cut=put(d.addObject("Part::Box","StepHole"),1150,3350,-220)
            cut.Length=4500
            cut.Width=1300
            cut.Height=240
            cut.Visibility=False
            slab.Subtractions=[void,cut]
        for mark,x,y,L,ang in [("S",4000,150,8000,0),("N",4000,5850,8000,0),("W",150,3000,5400,90),("E",7850,3000,5400,90)]:
            obj=reg(put(Arch.makeWall(length=L,width=300,height=3000,align="Center"),x,y,0,ang),mark)
        for j,(side,x,y,ang) in enumerate([("S",800,100,0),("S",5100,100,0),("N",2400,5800,0),("E",7900,2100,90),("N",5500,5800,0)]):
            door=j==4
            p=App.Placement(App.Vector(x,y,0 if door else 900),App.Rotation(App.Vector(0,0,1),ang).multiply(App.Rotation(App.Vector(1,0,0),90)))
            item=reg(Arch.makeWindowPreset("Simple door" if door else "Fixed",900 if door else 1200,2100 if door else 1500,60,60,60,100,60,0,0,p),"D" if door else "WIN"+str(j+1))
            host=objects[tag+"-"+side]
            item.Hosts=[host]
            owners[item.Label]=host.Label
        rc("BM","Beam",300,1700,2850,7400,250,300)
        col=rc("C","Column",4000,1700,0,2700,250,250)
        col.Placement=App.Placement(App.Vector(4000,1700,0),App.Rotation(App.Vector(0,1,0),-90))
        pipe=reg(put(Arch.makePipe(diameter=110,length=3200),6700,4800,-200),"P")
        if i==0: reg(put(Arch.makeStairs(length=4200,width=1100,height=3200,steps=18),1250,4550,0),"ST")
        else: rc("RF","Slab",4000,3000,3000,8400,6400,180)
        d.recompute()
        if i: put(lev,0,0,3200)
    d.recompute()
    for o in objects.values():
        if o.IfcType=="Wall":o.touch()
    d.recompute()
    return d,site,objects,owners
bd,bs,objs,links=build_bim("FullQA")
ep=exportIFC.getPreferences()
ep.update(SCHEMA="IFC4",IFC_UNIT="metre",SCALE_FACTOR=0.001,STORE_UID=True,FULL_PARAMETRIC=False,EXPORT_MODEL="arch")
def qa_export(root,path):
    assert not path.exists()
    exportIFC.export([root],str(path),preferences=ep.copy())
    assert path.is_file() and path.stat().st_size>0
    f=ios.open(str(path))
    print(path,f.schema,iu.calculate_unit_scale(f))
    return f
for mark in links:
    o=objs[mark]
    expected=(3200 if mark.startswith("L2") else 0)+(900 if o.IfcType=="Window" else 0)
    offset=o.Shape.BoundBox.ZMin-expected
    if abs(offset)>0.001:
        assert mark.startswith("L2") and abs(offset-3200)<0.001
        pl=o.Placement
        pl.Base.z-=offset
        o.Placement=pl
bd.recompute()
for name in set(links.values()): objs[name].touch()
bd.recompute()
for mark,owner in links.items():
    o=objs[mark]
    expected=(3200 if mark.startswith("L2") else 0)+(900 if o.IfcType=="Window" else 0)
    assert abs(o.Shape.BoundBox.ZMin-expected)<0.001
    assert o.Hosts==[objs[owner]] and o.Shape.common(objs[owner].Shape).Volume<1
for tag in ("L1","L2"):
    for mark,vol in (("S",6.12),("E",4.32),("N",6.093),("W",4.86)):
        assert abs(objs[tag+"-"+mark].Shape.Volume/1e9-vol)<1e-6
bd.saveAs(str(work/"source.FCStd"))
raw2=qa_export(bs,work/"raw2.ifc")
```

### 2. Сверка IFC и исправления на копии

Исходный экспорт в метрах. Оси используемых цилиндров направлены по Z, размещения в IFC единичные. Радиусы и длины заданы геометрией этого опыта. При преобразованном размещении сначала перенеси ось в локальные координаты элемента. Если труба полая, восстанавливай оба контура. Сохраняй исходные материалы и стили. Проверяй принадлежность представления конкретному объекту до замены, особенно для повторно используемых типов.

```python
def qa_metrics(f,e):
    st=geom.settings()
    st.set("use-world-coords",True)
    shp=geom.create_shape(st,e)
    v=gu.get_vertices(shp.geometry)
    return np.r_[v.min(0),v.max(0)],gu.get_volume(shp.geometry)
def replace_cylinder(f,e,pos,r,h):
    assert np.allclose(up.get_local_placement(e.ObjectPlacement),np.eye(4))
    body,=[s for s in e.Representation.Representations if s.RepresentationIdentifier=="Body"]
    profile=f.createIfcCircleProfileDef("AREA",None,None,r)
    axis=f.createIfcAxis2Placement3D(f.createIfcCartesianPoint(tuple(map(float,pos))),None,None)
    solid=f.createIfcExtrudedAreaSolid(profile,axis,f.createIfcDirection((0.,0.,1.)),h)
    old=body.Items
    for item in old:
        for st in list(item.StyledByItem):st.Item=solid
    body.Items=[solid]
    body.RepresentationType="SweptSolid"
def key_product(p):
    host=p.VoidsElements[0].RelatingBuildingElement.Name if p.is_a('IfcOpeningElement') else ""
    return (p.is_a(),p.Name,host)
def manifest(f):
    m={key_product(p):p.GlobalId for p in f.by_type("IfcProduct")}
    assert len(m)==len(f.by_type("IfcProduct"))==45 and len(set(m.values()))==45
    return m
def qa_heal(src,out,baseline=None):
    assert not out.exists()
    f=ios.open(str(src))
    assert f.schema=="IFC4" and iu.calculate_unit_scale(f)==1
    for rep in f.by_type("IfcShapeRepresentation"):
        if rep.RepresentationType=="Curve2D" and rep.RepresentationIdentifier=="Axis":
            assert all(q.is_a("IfcIndexedPolyCurve") and q.Points.is_a("IfcCartesianPointList3D") for q in rep.Items)
            rep.RepresentationType="Curve3D"
    byname={o.Name:o for o in f.by_type("IfcElement") if not o.is_a("IfcOpeningElement")}
    assert set(byname)==set(objs)
    for name,p in byname.items():
        assert [r.RelatingStructure.Name for r in p.ContainedInStructure]==[name[:2]]
        if name in links:
            owner=byname[links[name]]
            hole,=[rel.RelatedOpeningElement for rel in owner.HasOpenings if rel.RelatedOpeningElement.Name==name]
            bounds,_=qa_metrics(f,p)
            cut_bounds,_=qa_metrics(f,hole)
            assert all(np.abs(bounds-cut_bounds)[[1,2,4,5] if name.endswith("WIN4") else [0,2,3,5]]<1e-5)
            for attr,val in [("OverallWidth",objs[name].Width.Value),("OverallHeight",objs[name].Height.Value)]:
                x=getattr(p,attr)
                if abs(x-val)<1e-6:setattr(p,attr,val/1000)
                else: assert abs(x-val/1000)<1e-6
            if not p.FillsVoids and not hole.HasFillings:
                f.create_entity("IfcRelFillsElement",GlobalId=ios.guid.new(),OwnerHistory=p.OwnerHistory,RelatingOpeningElement=hole,RelatedBuildingElement=p)
            assert len(p.FillsVoids)==1 and p.FillsVoids[0].RelatingOpeningElement==hole
        if p.is_a("IfcPipeSegment"):
            z=objs[name].Shape.BoundBox.ZMin/1000
            assert objs[name].WallThickness.Value==0 and objs[name].Diameter.Value==110
            replace_cylinder(f,p,(6.7,4.8,z),0.055,3.2)
            slab=byname[name[:2]+"-SL"]
            sleeve,=[r.RelatedOpeningElement for r in slab.HasOpenings if r.RelatedOpeningElement.Name.startswith('Sleeve')]
            replace_cylinder(f,sleeve,(6.7,4.8,z-0.02),0.12,0.24)
    if baseline:
        m=manifest(baseline)
        assert set(m)==set(manifest(f))
        for p in f.by_type("IfcProduct"):
            gid=m[key_product(p)]
            if gid!=p.GlobalId:
                assert p.is_a("IfcOpeningElement")
                assert not any(e.GlobalId==gid for e in f.by_type("IfcRoot"))
                p.GlobalId=gid
    f.write(str(out))
    return ios.open(str(out))
caseA=qa_heal(work/"raw2.ifc",work/"A.ifc")
```

### 3. Изменение в обе стороны

Верификация основана на точных телах Open CASCADE. Для теста приняты допуски 0,01 мм для габарита и 10⁻⁶ м³ для объёма. После каждой выдачи проверь число совпадений, исходные марки, принадлежность к этажу, связи проёмов и реальную разницу ревизий. Сравнение идентификаторов здесь относится к продуктам. Служебным отношениям в разных выгрузках могут присваиваться новые идентификаторы.

Отдельно проверяй габариты отображаемого объекта и состав его декомпозиции. В этой версии NativeIFC у восьми окон, двух дверей и лестницы импортированная форма содержала набор граней без готовых твёрдых тел. Для контроля сшей копию граней и построй тела только из замкнутых оболочек. Сверь корректность и объёмы с исходником. Не заменяй исходное представление объекта NativeIFC. У вложенных полостей и пересекающихся оболочек простая сумма объёмов неверна. Статус Geometry and links PASS относится только к геометрии и связям. Проверку EXPRESS выполняй независимо.

```python
def qa_in(path,key):
    assert key not in App.listDocuments()
    d=App.newDocument(key)
    ifc_import.insert(str(path),d.Name,strategy=2,shapemode=0,switchwb=False,silent=True,singledoc=False)
    d.recompute()
    p,=[o for o in d.Objects if getattr(o,"IfcClass",None)=="IfcProject"]
    return d,p.Proxy.ifcfile
def native_eval(doc,f,src):
    report={}
    for e in f.by_type("IfcElement"):
        if e.is_a("IfcOpeningElement"):continue
        row=[o for o in doc.Objects if getattr(o,"GlobalId","")==e.GlobalId]
        if len(row)!=1: print("missing",e.Name,len(row))
        sh,_=ig.generate_shape(f,[e],cached=False)
        if not sh or sh.isNull():print("empty",e.Name); continue
        def bbox(s):
            b=s.optimalBoundingBox(False)
            return np.array([b.XMin,b.YMin,b.ZMin,b.XMax,b.YMax,b.ZMax])
        shown=row[0].Shape
        assert not shown.isNull() and shown.isValid()
        assert max(abs(bbox(shown)-bbox(sh)))<0.01
        members=ig.get_decomposition(row[0])
        included=sum(src[m.Name].Shape.Volume for m in members)
        assert abs(shown.Volume-included)<1000
        if not sh.Solids:
            sh=sh.copy()
            sh.sewShape()
            assert sh.Shells and all(shell.isClosed() for shell in sh.Shells),e.Name
            converted=[Part.makeSolid(shell) for shell in sh.Shells]
            assert all(body.isValid() and body.Volume>0 for body in converted),e.Name
            assert abs(sum(body.Volume for body in converted)-sh.Volume)<1000
        other=src[e.Name].Shape
        dv=(sh.Volume-other.Volume)/1e9
        dx=max(abs(bbox(sh)-bbox(other)))
        if not sh.isValid() or abs(dv)>1e-6 or dx>0.01: print(e.Name,sh.isValid(),dv,dx)
        report[e.Name]=(len(row),sh.isValid(),dv,dx)
    print("REPORT",len(report),max(abs(v[2]) for v in report.values()),max(v[3] for v in report.values()))
    return report
def check_full(f,src):
    assert manifest(f)==manifest(caseA) and iu.calculate_unit_scale(f)==1
    assert len({q.GlobalId for q in f.by_type("IfcRoot")})==len(f.by_type("IfcRoot"))
    assert {q.Name:round(q.Elevation,5) for q in f.by_type("IfcBuildingStorey")}=={"L1":0.0,"L2":3.2}
    assert len(f.by_type("IfcRelVoidsElement"))==13 and len(f.by_type("IfcRelFillsElement"))==10
    for p in f.by_type("IfcElement"):
        if p.is_a("IfcOpeningElement"):continue
        name=p.Name
        assert p.GlobalId==src[name].GlobalId and [r.RelatingStructure.Name for r in p.ContainedInStructure]==[name[:2]]
        if name in links:
            fill,=p.FillsVoids
            void,=fill.RelatingOpeningElement.VoidsElements
            assert void.RelatingBuildingElement.Name==links[name] and fill.RelatingOpeningElement.Name==name
            assert abs(p.OverallWidth*1000-src[name].Width.Value)<1e-5 and abs(p.OverallHeight*1000-src[name].Height.Value)<1e-5
    print("verified",len(manifest(f)))
def valid_report(rep):
    assert set(rep)==set(objs) and all(count==1 and valid and abs(dv)<1e-6 and dx<0.01 for count,valid,dv,dx in rep.values())
ndA,nA=qa_in(work/"A.ifc","FullNativeA")
repA=native_eval(ndA,nA,objs)
valid_report(repA)
check_full(nA,objs)
App.setActiveDocument(bd.Name)
def snapshot(doc_objs):
    return {k:o.Shape.Volume/1e9 for k,o in doc_objs.items()}
va=snapshot(objs)
objs["L2-WIN1"].Width=1500
bd.recompute()
objs["L2-S"].touch()
bd.recompute()
vb=snapshot(objs)
assert {k for k in vb if abs(vb[k]-va[k])>1e-7}=={"L2-S","L2-WIN1"}
assert abs(vb["L2-S"]-5.985)<1e-7
assert abs(vb["L2-WIN1"]-va["L2-WIN1"]-0.00774)<1e-7
bd.saveAs(str(work/"changed.FCStd"))
rawB=qa_export(bs,work/"rawB.ifc")
caseB=qa_heal(work/"rawB.ifc",work/"B.ifc",caseA)
ndB,nB=qa_in(work/"B.ifc","FullNativeB")
repB=native_eval(ndB,nB,objs)
assert manifest(nB)==manifest(caseA)
testedwin,=[o for o in ndB.Objects if getattr(o,"GlobalId","")==objs["L2-WIN1"].GlobalId]
testedwin.Description="QA-B-1500"
ndB.recompute()
print("native desc",testedwin.Description,nB.by_guid(testedwin.GlobalId).Description)
print("sites",nB.by_type('IfcSite')[0].Name)
print("IFC",work)
valid_report(repB)
check_full(nB,objs)
assert not (work/"return.ifc").exists()
nB.write(str(work/"return.ifc"))
ndC,nC=qa_in(work/"return.ifc","FullNativeC")
check_full(nC,objs)
valid_report(native_eval(ndC,nC,objs))
print("note",nC.by_guid(testedwin.GlobalId).Description)
assert nC.by_guid(testedwin.GlobalId).Description=="QA-B-1500"
print("Geometry and links PASS",work)
```

### 4. Отрицательный контроль

Пять дефектов ниже были обнаружены по отдельности. Для каждого случая открывай новую копию в памяти, не записывай повреждённый файл. Проба применима только к тестовому набору из предыдущего блока.

```python
def qa_reject(mode):
    f=ios.open(str(work/"return.ifc"))
    if mode=="floor": f.by_type("IfcBuildingStorey")[1].Elevation=0.
    if mode=="width": f.by_type("IfcWindow")[0].OverallWidth*=1000
    if mode=="guid": f.by_type("IfcOpeningElement")[0].GlobalId=ios.guid.new()
    if mode=="links": f.remove(f.by_type("IfcRelFillsElement")[0])
    if mode=="swap":
        a,b=f.by_type("IfcRelFillsElement")[:2]
        a.RelatedBuildingElement,b.RelatedBuildingElement=b.RelatedBuildingElement,a.RelatedBuildingElement
    try: check_full(f,objs)
    except AssertionError: print("caught",mode)
    else: raise RuntimeError(mode)
for mode in ("width","floor","guid","links","swap"): qa_reject(mode)
```

После проверки закрой только созданные тестовые документы. Контрольные файлы сохраняются во временном каталоге work. Для рабочей выдачи классифицируй каждое исправление, фиксируй версию исходника и повторяй независимую проверку после записи.
