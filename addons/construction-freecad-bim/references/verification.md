# Ревизии, расчёт и обмен

Входные данные и код примеров относятся к изолированным документам. В проекте не добавляй свойство, не экспортируй модель и не меняй атрибуты при задаче только на осмотр.

## Ведомость проверки

По каждой марке укажи версию файла, этаж, назначение тела, расчётную схему и статус. Сохрани, что проверено вручную, что прошло через решатель и что осталось без расчёта. Отдельно запиши исходные предположения, сочетания и направления, единицы, идеализации, вид и сходимость сетки, перемещения, напряжения, реакции, баланс и критерий. Изменение тела, отверстий, опор, материала, нагрузки, контактных пар, сетки или прокси требует повторной оценки применимости результата.

В исходном способе из §7.5 объём, число граней и число вырезов не выявили перенос отверстия. В испытании оставались 4,86 м³, 10 граней и один вырез. Подпись геометрии с размещением изменилась. После удвоения нагрузки объект CCX_Results ещё существовал, а старый расчёт уже не подходил. Решатель повторно использовал то же имя. Сохраняй сведения о каждом запуске до следующего.

| Опыт 25.12.2026 | Сила по X, Н | F/A, МПа | Максимум Мизеса, МПа | FL/(EA), мм | Максимум, мм |
|---|---:|---:|---:|---:|---:|
| A | 1000 | 0,625 | 0,624994 | 0,00125 | 0,00125 |
| B | 2000 | 1,25 | 1,249990 | 0,00250 | 0,00250 |

Схема [растяжения](calculix.md), 400 × 40 × 40 мм, E = 200000 МПа, ν = 0. На одном разбиении Gmsh 4.13.1 было 6541 узел и 3538 объёмных элементов. Проверены отклик и направление нагрузки. Этот опыт не устанавливает сходимость и не проверяет все реакции.

## Контроль устаревания

Ниже проверены функции на тестовой модели. Для axial_fields использованы внутренние имена Material, Mesh, Support и AxialForce. Измени их по инвентаризации, если они другие. Обращайся через getObject, поскольку d.Material в этом опыте вернул словарь документа. Функция отражает только параметры, изменяемые в данном опыте. Для проекта дополнительно включай в fields устойчивые имена и номера граней, точки и нормали, комбинации, направления, узлы и связность сетки или отпечаток фактической сетки, свойства соединений и численные параметры решателя. Одного числа узлов недостаточно. Поля через str(References) в примере предназначены для одного сеанса.

Собери fields до запуска, сравни их с повторно считанными после. Проверь имя документа и анализа, прикладные нагрузки и новый результат. Только затем передай в register_run проверенный словарь report из ответа run_fem_analysis. Свойство добавляй на своей расчётной копии. Внешние протоколы и локальные пути не включай в выдаваемую модель. Не перезаписывай предыдущую запись. Для следующего расчёта нужна отдельная ревизия. Если поля или отчёт неполны, останови подтверждение.

review_run возвращает missing при отсутствии записи или тела результата, stale при отличии подписи. compare-output требует проверки чисел и идентичности текущего результата, включая файлы запуска. Совпадение подписи не доказывает пригодность расчёта. После смены версии геометрического ядра возможен ложный сигнал изменения BREP. Повреждение JSON, отсутствие ключей и невозможность прочитать геометрию означают остановку.

```python
import hashlib,json
def input_stamp(body,fields):
    assert not body.Shape.isNull() and body.Shape.isValid()
    required={"material","loads","supports","mesh","case","solver","revision","idealization"}
    assert required<=set(fields) and all(fields[k] for k in required)
    brep=body.Shape.exportBrepToString()
    record=[body.Name,list(body.getGlobalPlacement().toMatrix().A),brep,fields]
    raw=json.dumps(record,sort_keys=True,allow_nan=False,separators=(",",":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def register_run(body,fields,report):
    assert report["success"] and report["node_count"]>0
    assert body.Document.getObject(report["result_object"]) is not None
    data={"stamp":input_stamp(body,fields),"inputs":fields,"output":report}
    if "AnalysisRecord" not in body.PropertiesList:
        body.addProperty("App::PropertyString","AnalysisRecord","Verification")
    else:
        assert body.getTypeIdOfProperty("AnalysisRecord")=="App::PropertyString"
        assert not body.AnalysisRecord
    body.AnalysisRecord=json.dumps(data,sort_keys=True,allow_nan=False)

def review_run(body,fields):
    if not getattr(body,"AnalysisRecord",""):
        return "missing"
    saved=json.loads(body.AnalysisRecord)
    if input_stamp(body,fields)!=saved["stamp"]:
        return "stale"
    if body.Document.getObject(saved["output"]["result_object"]) is None:
        return "missing"
    return "compare-output"

def axial_fields(d):
    return dict(material=dict(d.getObject("Material").Material),case="T1",revision="QA",idealization="solid",
                solver="CalculiX linear",loads=[d.getObject("AxialForce").Force.getValueAs("N").Value, str(d.getObject("AxialForce").References),d.getObject("AxialForce").Reversed],
                supports=str(d.getObject("Support").References),mesh=[d.getObject("Mesh").FemMesh.NodeCount,d.getObject("Mesh").FemMesh.VolumeCount,d.getObject("Mesh").ElementOrder])
```

## Перемещение выреза и копия FCStd

Для отдельного теста выполни [общий блок](parametric.md#общий-блок), определение input_stamp выше и следующий фрагмент вместе. В этой пробе поля условные, решатель не вызывается. В копии увеличение ширины выреза до 1500 мм даёт 4,725 м³. Исходный документ сохраняет 4,86 м³. Используется временный каталог, файл после закрытия не остаётся.

```python
fields=dict(material="QA",loads=["demo"],supports=["demo"],mesh="demo",
            case="geometry-only",solver="none",revision="QA",idealization="solid")
import tempfile
from pathlib import Path
assert "AuditCopy" not in App.listDocuments()
previous=App.ActiveDocument
d=App.newDocument("AuditCopy")
try:
    with tempfile.TemporaryDirectory(prefix="bim-check-") as work:
        path=Path(work)/"rev.FCStd"
        try:
            a=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
            b=d.addObject("Part::Box","Cutout")
            b.Length=1200
            b.Width=500
            b.Height=1500
            b.Placement=App.Placement(V(-1800,-250,900),App.Rotation())
            a.Subtractions=[b]
            d.recompute()
            names=a.Name,b.Name
            def snapshot(a):
                solid(a)
                return (round(a.Shape.Volume),len(a.Shape.Faces),len(a.Subtractions))
            row=snapshot(a)
            state=input_stamp(a,fields)
            b.Placement=App.Placement(V(200,-250,900),App.Rotation())
            d.recompute()
            assert snapshot(a)==row and input_stamp(a,fields)!=state
            print("moved",row)
            assert not path.exists()
            d.saveCopy(str(path))
            assert not d.FileName and path.is_file()
            src=d
            copy=App.openDocument(str(path))
            try:
                assert copy!=src and Path(copy.FileName).resolve()==path.resolve()
                a2,b2=[copy.getObject(k) for k in names]
                copy.recompute()
                assert b2 in a2.Subtractions and snapshot(a2)==row
                b2.Length=1500
                copy.recompute()
                near(a2.Shape.Volume,4725000000,1)
                near(a.Shape.Volume,4860000000,1)
                print("copy",a2.Shape.Volume,a.Shape.Volume)
            finally:
                if copy!=src: App.closeDocument(copy.Name)
        finally:
            App.closeDocument(d.Name)
finally:
    if previous: App.setActiveDocument(previous.Name)
```

## IFC4 с обратным чтением свойств и количества

Для изолированной проверки используй [общий блок](parametric.md#общий-блок) и этот фрагмент. Тест предназначен для одного окна в одной стене, без зазоров в плоскости проёма. Обнаружено, что исходный экспорт передал 1200 и 1500 при единице метр, а связь заполнения отсутствовала. Исправление проверено только на этой геометрии. При нескольких кандидатах, других осях или отличии размеров останови замену. Обе записи временные. Изменения попадают только во вторую. В ней проверены шесть идентификаторов, отношения, размеры 1,2 × 1,5 м, тестовое свойство ревизии и совпадение NetVolume с геометрией стены 4,86 м³. Это пользовательские QA-наборы, не утверждённые наборы заказчика. Проверку структуры и импорта дополни по [IFC4 и NativeIFC](ifc-roundtrip.md).

```python
def ifc_gate(d):
    from importers import exportIFC
    import ifcopenshell as ios, ifcopenshell.util.unit as iu
    from pathlib import Path
    import tempfile
    floor=Arch.makeFloor(name="QA Level")
    building=Arch.makeBuilding([floor])
    site=Arch.makeSite([building])
    wall=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
    win=Arch.makeWindowPreset("Fixed",1200,1500,60,60,60,100,60,0,0,
        App.Placement(V(-1400,-50,900),App.Rotation(V(1,0,0),90)))
    win.Hosts=[wall]
    floor.addObject(wall)
    floor.addObject(win)
    d.recompute()
    wall.touch()
    d.recompute()
    near(wall.Shape.Volume,4860000000,1)
    opts=exportIFC.getPreferences().copy()
    opts.update(SCHEMA="IFC4",IFC_UNIT="metre",SCALE_FACTOR=0.001,STORE_UID=True,FULL_PARAMETRIC=False,EXPORT_MODEL="arch")
    with tempfile.TemporaryDirectory(prefix="mcp-exchange-") as tmp:
        path=Path(tmp)/"raw.ifc"
        exportIFC.export([site],str(path),preferences=opts)
        f=ios.open(str(path))
        window,=f.by_type("IfcWindow")
        unit=iu.calculate_unit_scale(f)
        print(f.schema,unit,window.OverallWidth,window.OverallHeight,len(f.by_type("IfcRelVoidsElement")),len(f.by_type("IfcRelFillsElement")))
        import ifcopenshell.geom as geom
        import ifcopenshell.util.shape as gu
        from ifcopenshell.api import pset
        from ifcopenshell.util.element import get_psets
        assert f.schema=="IFC4" and unit==1
        host,=f.by_type("IfcWall")
        void,=f.by_type("IfcRelVoidsElement")
        op=void.RelatedOpeningElement
        assert void.RelatingBuildingElement==host
        cfg=geom.settings()
        cfg.set("use-world-coords",True)
        def measure(e):
            shape=geom.create_shape(cfg,e)
            xyz=gu.get_vertices(shape.geometry)
            return xyz.min(0),xyz.max(0),gu.get_volume(shape.geometry)
        lo,hi,_=measure(window)
        u,v,_=measure(op)
        for i in [0,2]:
            near(lo[i],u[i],1e-6)
            near(hi[i],v[i],1e-6)
        assert u[1]<=lo[1]<hi[1]<=v[1]
        for attr,i,ref in [("OverallWidth",0,1.2),("OverallHeight",2,1.5)]:
            near(hi[i]-lo[i],ref,1e-6)
            value=getattr(window,attr)
            assert value is not None
            if abs(value-ref)>1e-6:
                near(value,1000*ref,1e-6)
                setattr(window,attr,ref)
        if not window.FillsVoids and not op.HasFillings:
            f.create_entity("IfcRelFillsElement",GlobalId=ios.guid.new(),
                OwnerHistory=window.OwnerHistory,RelatingOpeningElement=op,RelatedBuildingElement=window)
        fill,=window.FillsVoids
        assert fill.RelatingOpeningElement==op
        ids=[e.GlobalId for e in f.by_type("IfcProduct")]
        assert len(set(ids))==len(ids)==6
        props=get_psets(host)
        assert "QA_Source" not in props and "QA_Wall" not in props
        tag=pset.add_pset(f,product=host,name="QA_Source")
        pset.edit_pset(f,pset=tag,properties={"Revision":"QA1"})
        net=measure(host)[2]
        near(net,4.86,1e-6)
        qty=pset.add_qto(f,product=host,name="QA_Wall")
        pset.edit_qto(f,qto=qty,properties={"NetVolume":float(net)})
        target=Path(tmp)/"checked.ifc"
        f.write(str(target))
        out=ios.open(str(target))
        assert sorted(ids)==sorted(e.GlobalId for e in out.by_type("IfcProduct"))
        w=out.by_guid(window.GlobalId)
        h=out.by_guid(host.GlobalId)
        near(w.OverallWidth,1.2)
        near(w.OverallHeight,1.5)
        link,=w.FillsVoids
        cut,=link.RelatingOpeningElement.VoidsElements
        assert cut.RelatingBuildingElement==h
        data=get_psets(h)
        assert data["QA_Source"]["Revision"]=="QA1"
        q=data["QA_Wall"]["NetVolume"]
        near(q,measure(h)[2],1e-6)
        print("checked",len(ids),q,w.OverallWidth,w.OverallHeight)

trial(ifc_gate)
```
