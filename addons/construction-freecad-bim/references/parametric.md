# Перестроение конструкций в FreeCAD 26.3.0

Это измеренные учебные примеры в мм и мм³ для MCP. Для каждого опыта выполни в одном вызове общий блок и ровно одну выбранную функцию с её вызовом. Не запускай тест в рабочем документе. Все функции создают свой документ и закрывают только его. В проект переноси связи после проверки исходной схемы и согласования изменений. Не используй учебные зазоры, размеры и нагрузки как нормативные. Коды марки, исходные оси и единицы бери из задания.

## Общий блок

Используй также для [сетей и участка](coordination.md). Абсолютный допуск near по умолчанию 0,01 для линейных размеров, для объёмов в примерах 1 мм³. Это точность числовой проверки. Архитектурные допуски и зазоры задаются отдельно.

```python
import FreeCAD as App, Arch, Part, Draft, math
V = App.Vector

def near(a,b,tol=0.01):
    assert abs(a-b) < tol, (a,b)

def solid(o,n=1):
    assert "Invalid" not in o.State and not o.Shape.isNull(), o.Name
    assert o.Shape.isValid() and len(o.Shape.Solids)==n and o.Shape.Volume>0, o.Name

def trial(test):
    name = "McpAudit_" + test.__name__
    assert name not in App.listDocuments()
    prev = App.ActiveDocument
    d = App.newDocument(name)
    try:
        assert App.ActiveDocument == d
        test(d)
        print(test.__name__,"OK")
    finally:
        App.closeDocument(d.Name)
        if prev:
            App.setActiveDocument(prev.Name)
```

## Общий тип и сбор нагрузки

Два экземпляра плиты одинаковой марки типа имеют собственные Tag. Одинаковая подпись допустима. При длине 4000 и 4500 мм и суммарной ширине 6 м получено 24 и 27 м². Условная равномерная нагрузка 4 кПа уже включает вес. Схема двух крайних линейных опор с разрезным пролётом каждой плиты, без защемления, равномерная нагрузка по всей площади. На каждую общую опору передаётся по 48 и 54 кН соответственно. Сумма реакций равна 96 и 108 кН. При другой грузовой площади, непрерывности или передаче на четыре стороны пересобери схему. Это баланс, расчёт несущей способности выполняй отдельно.

После намеренного снятия одной связи на длине повторная проверка не прошла. Восстановление выражения вернуло ожидаемую площадь. Не применяй отрицательный контроль к рабочему файлу.

```python
def family(d):
    dims=d.addObject("App::VarSet","TypeA")
    dims.addProperty("App::PropertyLength","Span")
    dims.Span=4000
    objs=[]
    for i in range(2):
        item=Arch.makeStructure(length=4000,width=3000,height=180)
        item.IfcType="Slab"
        item.Tag="S"+str(i+1)
        item.Label="Slab A"
        item.Placement=App.Placement(V(2000,3000*i,0),App.Rotation())
        item.setExpression("Length",dims.Name+".Span")
        item.setExpression("Placement.Base.x",dims.Name+".Span / 2")
        objs.append(item)
    def takeoff(L):
        d.recompute()
        assert len({o.Tag for o in objs})==len(objs)
        assert len({o.Name for o in objs})==len(objs)
        for o in objs:
            solid(o)
            near(o.Shape.BoundBox.XMin,0)
            near(o.Shape.BoundBox.XMax,L)
        near(objs[0].Shape.common(objs[1].Shape).Volume,0,1)
        area=sum(o.Shape.Volume/o.Height.Value for o in objs)/1e6
        near(area,6*L/1000)
        print(L,area,4*area,4*area/2)
    for L in (4000,4500,4000):
        dims.Span=L
        takeoff(L)
    objs[1].setExpression("Length",None)
    dims.Span=4500
    try:
        takeoff(4500)
    except AssertionError:
        print("detached")
    else:
        raise AssertionError("unlinked length passed")
    objs[1].setExpression("Length",dims.Name+".Span")
    takeoff(4500)

trial(family)
```

## Ряд стержней по габаритам фундамента

Используй для прямого ряда вдоль X в горизонтальном основании с центром по X и Y. Размеры L > 120 и B > 100. Выражения двух координат эскиза задают торцы. Плоскость ряда начинается на грани −B/2. Шаг не больше 100 мм даёт число стержней ceil((B − 100)/100) + 1. Зазор сбоку 44 мм до поверхности при Ø12. Изменение только Amount при фиксированном пути не решает задачу.

| L × B, мм | Стержней | Шаг, мм | Общая длина, мм |
|---|---:|---:|---:|
| 1600 × 400 | 4 | 100 | 5920 |
| 2200 × 600 | 6 | 100 | 12480 |
| 1800 × 450 | 5 | 87,5 | 8400 |

Для нескольких рядов независимо проверь высоту и пересечения. В рабочей модели привяжи стороны к локальным осям и задай ограничения эскиза по именам, если нумерация может меняться. Проверка не подбирает армирование. В дополнительном опыте сохранили копию через saveCopy и открыли заново, получив по Name новые ссылки на основание, эскиз и арматуру. В копии сохранились Host и Base, переход 4 → 6 → 4 дал 5920 → 12480 → 5920 мм.

```python
def cage(d):
    import Sketcher
    ft=Arch.makeStructure(length=1600,width=400,height=300)
    ft.IfcType="Footing"
    sk=d.addObject("Sketcher::SketchObject","BarPath")
    sk.Placement=App.Placement(V(0,-200,60),App.Rotation(V(1,0,0),-90))
    sk.addGeometry(Part.LineSegment(V(-740,0,0),V(740,0,0)),False)
    for cst in (("DistanceX",0,1,-740.),("DistanceX",0,2,740.),("Horizontal",0),("PointOnObject",0,1,-1)):
        sk.addConstraint(Sketcher.Constraint(*cst))
    sk.setExpression("Constraints[0]","60 mm - "+ft.Name+".Length / 2")
    sk.setExpression("Constraints[1]",ft.Name+".Length / 2 - 60 mm")
    sk.setExpression("Placement.Base.y","-"+ft.Name+".Width / 2")
    d.recompute()
    bars=Arch.makeRebar(ft,sk,diameter=12,amount=4,offset=50)
    bars.Direction=V(0,1,0)
    d.recompute()
    bars.setExpression("Amount","ceil(("+ft.Name+".Width - 100 mm) / 100 mm) + 1")
    for L,B,n in [(1600,400,4),(2200,600,6),(1800,450,5),(1600,400,4)]:
        ft.Length=L
        ft.Width=B
        d.recompute()
        solid(ft)
        solid(bars,n)
        assert bars.Host==ft and bars.Amount==n
        near(bars.TotalLength.Value,(L-120)*n)
        near(bars.Shape.cut(ft.Shape).Volume,0,1)
        pitch=(B-100)/(n-1)
        near(bars.Spacing.Value,pitch)
        for i,bar in enumerate(sorted(bars.Shape.Solids,key=lambda x:x.CenterOfMass.y)):
            near(bar.CenterOfMass.y,50-B/2+i*pitch)
            near(bar.BoundBox.XMin,60-L/2)
            near(bar.BoundBox.XMax,L/2-60)
            near(bar.Volume,math.pi*36*(L-120),1)
        print(L,B,n,pitch,bars.TotalLength.Value)

trial(cage)
```

## Замкнутый хомут и длина гибов

Для прямоугольной оси 240 × 160 мм без крюков, Ø8, радиус оси R = Rounding × 8 мм. Четыре прямых угла заменяются дугами. Контрольная длина 800 − 8R + 2πR. При R = 24 и 32 мм геометрия дала 758,796 и 745,062 мм. В обоих случаях TotalLength показывало 800 мм. Перед передачей количества проверь объём, площадь сечения и фактическую ось. При расхождении останови автоматический перенос поля в ведомость. Деление объёма на площадь сечения допустимо в этом опыте для одного круглого стержня постоянного диаметра без самопересечений. Реальному хомуту нужны данные о крюках, замыкании, нахлёсте и допускаемых радиусах.

```python
def loopbar(d):
    import Sketcher
    ft=Arch.makeStructure(length=500,width=400,height=200)
    ft.IfcType="Footing"
    sk2=d.addObject("Sketcher::SketchObject","StirrupPath")
    pts=[V(x,y,0) for x,y in [(-120,-80),(120,-80),(120,80),(-120,80)]]
    for a,b in zip(pts,pts[1:]+pts[:1]):
        sk2.addGeometry(Part.LineSegment(a,b),False)
    sk2.Placement=App.Placement(V(0,0,80),App.Rotation())
    d.recompute()
    ring=Arch.makeRebar(ft,sk2,diameter=8,amount=1,offset=0)
    ring.Direction=V(0,0,1)
    ring.Rounding=3
    d.recompute()
    for k in (3,4,3):
        ring.Rounding=k
        d.recompute()
        solid(ring)
        near(ring.Shape.cut(ft.Shape).Volume,0,1)
        L=ring.Shape.Volume/(math.pi*4**2)
        print(k,ring.TotalLength.Value,L,800+(2*math.pi-8)*8*k)
        near(L,800+(2*math.pi-8)*8*k)

trial(loopbar)
```

## Два слоя и сквозной проём

В стене с симметричной привязкой ширину определяет сумма слоёв. Чистые объёмы после выреза 3,24 и 1,62 м³. При расширении окна и второго слоя получено 3,15 и 2,3625 м³. После возврата воспроизведены исходные количества. Сортировка по объёму применима только к этим двум слоям разной толщины. В проекте проверь порядок по нормали, соответствие материалов, привязку неподвижной грани и откосы.

```python
def layers(d):
    m=Arch.makeMultiMaterial()
    m.Materials=[Arch.makeMaterial(name=k) for k in ("Inner","Outer")]
    m.Thicknesses=[200,100]
    m.Names=["Inner","Outer"]
    wall=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
    wall.Material=m
    d.recompute()
    p=App.Placement(V(-1200,-40,900),App.Rotation(V(1,0,0),90))
    win=Arch.makeWindowPreset("Fixed",1200,1500,60,60,60,100,60,0,0,p)
    win.Hosts=[wall]
    for t,W in [(100,1200),(150,1500),(100,1200)]:
        m.Thicknesses=[200,t]
        win.Width=W
        d.recompute()
        wall.touch()
        d.recompute()
        solid(wall,2)
        near(wall.Width.Value,200+t)
        A=6000*3000-W*1500
        print(wall.Width,[round(x.Volume/1e9,6) for x in wall.Shape.Solids])
        for body,T in zip(sorted(wall.Shape.Solids,key=lambda b:b.Volume),(t,200)):
            near(body.Volume,A*T,1)
        near(wall.Shape.common(win.Shape).Volume,0,1)

trial(layers)
```

## Т-стык без двойного учёта

Сначала пересечение 0,09 м³. Основная стена владеет узлом. Меняются длина и середина примыкающей стены, дальний торец остаётся на Y = 3000 мм. Контроль нулевого объёма дополнен проверкой контакта. Для разных материалов и толщин по слоям задай собственное примыкание каждого слоя.

```python
def junction(d):
    main=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
    side=Arch.makeWall(length=3000,width=200,height=3000,align="Center")
    side.Placement=App.Placement(V(0,1500,0),App.Rotation(V(0,0,1),90))
    d.recompute()
    near(main.Shape.common(side.Shape).Volume,90000000,1)
    side.setExpression("Length","3000 mm - "+main.Name+".Width / 2")
    side.setExpression("Placement.Base.y","1500 mm + "+main.Name+".Width / 4")
    for T in (300,400,300):
        main.Width=T
        d.recompute()
        solid(main)
        solid(side)
        print(T,side.Shape.BoundBox)
        near(side.Shape.BoundBox.YMin,T/2)
        near(side.Shape.BoundBox.YMax,3000)
        near(main.Shape.common(side.Shape).Volume,0,1)
        near(main.Shape.distToShape(side.Shape)[0],0)
        near(side.Shape.Volume,(3000-T/2)*200*3000,1)

trial(junction)
```

## Зависимый вырез плиты

При длине плиты 5000 и 5400 мм вырез следует за кромкой, отступ до неё 300 мм. Объёмы 2,70 и 2,94 м³. При нескольких перекрывающихся отверстиях вычитай объединение. Для наклонной плиты работай в её локальных координатах.

```python
def slab(d):
    v=d.addObject("App::VarSet","Dims")
    v.addProperty("App::PropertyLength","Span")
    v.Span=5000
    outline=Draft.make_rectangle(5000,3000)
    outline.setExpression("Length",v.Name+".Span")
    d.recompute()
    plate=Arch.makeStructure(baseobj=outline,height=200)
    plate.IfcType="Slab"
    cut=d.addObject("Part::Box","Opening")
    cut.Length=1000
    cut.Width=1500
    cut.Height=400
    cut.Placement=App.Placement(V(0,500,-100),App.Rotation())
    cut.setExpression("Placement.Base.x",v.Name+".Span - 1300 mm")
    plate.Subtractions=[cut]
    for L in (5000,5400,5000):
        v.Span=L
        d.recompute()
        solid(plate)
        print(L,plate.Shape.BoundBox,plate.Shape.Volume/1e9,cut.Placement.Base.x)
        near(plate.Shape.Volume,(L*3000-1000*1500)*200,1)
        near(cut.Placement.Base.x,L-1300)
        near(plate.Shape.common(cut.Shape).Volume,0,1)
        near(plate.Shape.BoundBox.XLength,L)

trial(slab)
```

## Проступи и вертикальный просвет

Проверка с 16 подъёмами и 15 фактическими проступями. Верхняя отметка задаётся AbsTop. Проверка оси каждой проступи обнаружила препятствие над пятой. При изменении этажа с 3000 до 3200 мм просвет сократился с 1912,5 до 1850 мм. Подъём низа балки до 3100 мм дал 2100 мм. Это локальные замеры. Для приёмки проверь по всей полосе движения кромки, площадки, отделку и все препятствия, включая наклонные. При старте луча внутри тела считай коллизию отдельно.

```python
def clearance(d):
    s=Arch.makeStairs(length=4200,width=1100,height=3000,steps=16)
    s.Nosing=0
    beam=d.addObject("Part::Box","Obstacle")
    beam.Length=280
    beam.Width=1100
    beam.Height=250
    for H,z in [(3000,2850),(3200,2850),(3200,3100),(3000,2850)]:
        s.Height=H
        beam.Placement=App.Placement(V(1120,-1100,z),App.Rotation())
        d.recompute()
        solid(s)
        faces=sorted([f for f in s.Shape.Faces if f.normalAt(0,0).z>.9999],
                     key=lambda f:f.CenterOfMass.z)
        assert len(faces)==15
        near(s.AbsTop.z,H)
        near(s.RiserHeight.Value,H/16)
        near(s.TreadDepth.Value,280)
        gaps=[]
        for i,f in enumerate(faces,1):
            p=f.CenterOfMass
            near(p.z,H*i/16)
            ray=Part.makeLine(p,p+V(0,0,5000))
            hits=beam.Shape.common(ray)
            if not hits.isNull() and hits.Vertexes:
                gaps.append((i,min(v.Point.z-p.z for v in hits.Vertexes)))
        print(H,z,gaps)
        assert len(gaps)==1 and gaps[0][0]==5
        near(gaps[0][1],z-5*H/16)

trial(clearance)
```

## Четырёхскатная крыша

До makeRoof обязательно пересчитай замкнутый контур. При отсутствии готовой формы в опыте оказались пустыми параметры скатов и результат. В этом примере L > B, одинаковый угол, четыре ребра в неизменном порядке. Один шаг обновляет контур, затем все Runs и Angles. Высота конька по нижней поверхности от опорной линии (B/2)tan α. Вертикальная добавка от толщины t равна t/cos α. Для контрольных геометрий получены 5,653414 и 8,203605 м³. При изменении числа и порядка рёбер сначала заново сопоставь уклоны, свесы и смежность. Стропильная система не моделируется этой оболочкой.

```python
def hip(d):
    base=Draft.make_rectangle(6000,4000)
    d.recompute()
    r=Arch.makeRoof(base,angles=[30.],run=[2000.],thickness=[150.],overhang=[400.])
    for L,B,angle in [(6000,4000,30.),(7200,4800,35.),(6000,4000,30.)]:
        base.Length=L
        base.Height=B
        d.recompute()
        r.Runs=[B/2]*4
        r.Angles=[angle]*4
        d.recompute()
        solid(r)
        bb=r.Shape.BoundBox
        a=math.radians(angle)
        print(L,bb,r.Shape.Volume/1e9,r.Heights)
        near(bb.XLength,L+800)
        near(bb.YLength,B+800)
        near(bb.ZMin,-400*math.tan(a))
        near(bb.ZMax,B/2*math.tan(a)+150/math.cos(a))
        near(r.Shape.Volume,(L+800)*(B+800)*150/math.cos(a),1)

trial(hip)
```
