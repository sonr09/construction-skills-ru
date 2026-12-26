# Сети, участок и состояния здания

Для выбранной проверки добавь в начало одного вызова [общий блок](parametric.md#общий-блок). Каждый опыт независим. Использованы мм, мм² и мм³. Координаты относятся к началу тестового документа.

## Полая труба, гильза и отверстие

У трубы Ø110 и гильзы Ø160 стенки по 5 мм. При отверстии Ø170 зазоры составляют 5 мм до плиты и 20 мм от трубы до гильзы. Ось перемещается одновременно по X и Y. Объём плиты 1,195460 м³. Проверяй состав Shape.Solids до чтения центра масс. У Part.Compound свойство CenterOfMass может отсутствовать и при единственном теле. Если тел несколько, проверь каждое. Результат не подтверждает огнестойкость или герметичность узла.

```python
def penetration(d):
    plate=Arch.makeStructure(length=3000,width=2000,height=200)
    plate.IfcType="Slab"
    cut=d.addObject("Part::Cylinder","Cutout")
    cut.Radius=85
    cut.Height=240
    cut.Placement=App.Placement(V(300,0,-20),App.Rotation())
    plate.Subtractions=[cut]
    sleeve=Arch.makePipe(diameter=160,length=240)
    sleeve.WallThickness=5
    pipe=Arch.makePipe(diameter=110,length=900)
    pipe.WallThickness=5
    for obj,z in ((sleeve,-20),(pipe,-350)):
        obj.Placement=App.Placement(V(300,0,z),App.Rotation())
        for axis in ("x","y"):
            obj.setExpression("Placement.Base."+axis,cut.Name+".Placement.Base."+axis)
    for x,y in [(300,0),(500,150),(300,0)]:
        cut.Placement=App.Placement(V(x,y,-20),App.Rotation())
        d.recompute()
        for obj in (plate,sleeve,pipe):
            solid(obj)
        for obj in (pipe,sleeve):
            ctr=obj.Shape.Solids[0].CenterOfMass
            near(ctr.x,x)
            near(ctr.y,y)
        near(plate.Shape.Volume,200*(3000*2000-math.pi*85**2),1)
        for a,b,gap in [(plate,sleeve,5),(sleeve,pipe,20),(plate,pipe,30)]:
            near(a.Shape.common(b.Shape).Volume,0,1)
            near(a.Shape.distToShape(b.Shape)[0],gap)
        print(x,y,plate.Shape.Volume/1e9)

trial(penetration)
```

## Изменение уклона

На горизонтальном проложении 3 м заданы падения 60 и 90 мм, уклоны 0,02 и 0,03. Длины 3000,600 и 3001,350 мм. Профиль полый. В этом примере внутренний радиус 50 мм. Для трассы проверь лотки у обоих концов, непрерывность и отметки в местах проходок.

```python
def slope(d):
    line=Draft.make_line(V(0,0,1200),V(3000,0,1140))
    d.recompute()
    p=Arch.makePipe(line,110)
    p.WallThickness=5
    for drop in (60,90,60):
        line.End=V(3000,0,1200-drop)
        d.recompute()
        solid(p)
        L=math.hypot(3000,drop)
        print(drop,p.Length,p.Shape.Volume/1e6)
        near(p.Length.Value,L)
        near(p.Shape.Volume,math.pi*(55**2-50**2)*L,1)
        near(p.Shape.Solids[0].CenterOfMass.z,1200-drop/2)

trial(slope)
```

## Отвод и длины участков

Две перпендикулярные оси сходятся в одном узле. Отвод радиусом 220 мм оставил 2780 и 1780 мм прямых участков. При радиусе 330 мм получено 2670 и 1670 мм. Не добавляй к полным длинам осей длину отвода повторно. В опыте тела сплошные и проверяется только огибающая. У отводов из каталога сверяй монтажные длины, проходное сечение и соединения. После второго пересчёта контролируй и отсутствие врезки, и отсутствие зазора.

```python
def elbow(d):
    a=Draft.make_line(V(0,0,0),V(3000,0,0))
    b=Draft.make_line(V(3000,0,0),V(3000,2000,0))
    d.recompute()
    p=Arch.makePipe(a,110)
    q=Arch.makePipe(b,110)
    d.recompute()
    c=Arch.makePipeConnector([p,q],radius=220)
    d.recompute()
    for R in (220,330,220):
        c.Radius=R
        d.recompute()
        d.recompute()
        for part in (p,q,c):
            solid(part)
        print(R,p.Length,q.Length,c.Shape.Volume/(math.pi*55**2))
        near(p.Length.Value,3000-R)
        near(q.Length.Value,2000-R)
        near(c.Shape.Volume/(math.pi*55**2),math.pi*R/2)
        for o in (p,q):
            near(o.Shape.common(c.Shape).Volume,0,1)
            near(o.Shape.distToShape(c.Shape)[0],0)

trial(elbow)
```

## Участок и подземная ёмкость

Контур 20 × 30 м. Для центра внутри участка и круглой проекции резервуара расстояние от центра до границы уменьши на радиус. При смещении с 3000 на 500 мм чистый отступ сменился с 2100 на −400 мм, хотя сам центр по-прежнему внутри. Для выемки, зоны обслуживания, внешних труб и некруглых выступов проверь собственные контуры. Проверка не выбирает вид очистки и нормативный разрыв.

```python
def boundary(d):
    contour=Draft.make_rectangle(20000,30000)
    tank=d.addObject("Part::Cylinder","Tank")
    tank.Radius=900
    tank.Height=2000
    d.recompute()
    assert contour.Shape.Wires[0].isClosed()
    near(contour.Shape.Area,600e6,1)
    for x,margin in [(3000,2100),(500,-400),(3000,2100)]:
        tank.Placement=App.Placement(V(x,10000,-2000),App.Rotation())
        d.recompute()
        solid(tank)
        point=Part.Vertex(V(x,10000,0))
        assert contour.Shape.Faces[0].isInside(point.Point,1e-6,True)
        free=contour.Shape.Wires[0].distToShape(point)[0]-tank.Radius.Value
        near(free,margin)
        print(x,free)

trial(boundary)
```

## Реконструкция по этапам

Стабильный SurveyId и отдельный Phase в примере описывают судьбу элемента. Для замены старой стены объёмом 1,2 м³ новой 1,8 м³ получено 4,2 м³ до работ и 4,8 м³ после. Разницу 0,6 м³ нельзя использовать как единственную строку заказа. Проверяй пересечения только для одновременно присутствующих элементов, отдельным этапом учти временные опоры. Для проекта сопоставляй идентификаторы обмера и обмена, измерения, дату и уверенность. Не переименовывай существующие свойства.

```python
def phases(d):
    for key,phase,L in [("A","Keep",5000),("B","Remove",2000),("C","New",3000)]:
        wall=Arch.makeWall(length=L,width=200,height=3000,align="Center")
        wall.addProperty("App::PropertyString","Phase","Survey")
        wall.addProperty("App::PropertyString","SurveyId","Survey")
        wall.Phase=phase
        wall.SurveyId=key
        wall.Placement=App.Placement(V(L/2,0 if key=="A" else 2500,0),App.Rotation())
    d.recompute()
    walls=[o for o in d.Objects if hasattr(o,"SurveyId")]
    assert len(walls)==len({o.SurveyId for o in walls})==3
    def total(phases):
        objects=[o for o in walls if o.Phase in phases]
        for i,o in enumerate(objects):
            solid(o)
            for other in objects[:i]:
                near(o.Shape.common(other.Shape).Volume,0,1)
        return sum(o.Shape.Volume for o in objects)/1e9
    before=total(("Keep","Remove"))
    after=total(("Keep","New"))
    near(before,4.2)
    near(after,4.8)
    near(after-before,total(("New",))-total(("Remove",)))
    print(before,after,total(("Remove",)),total(("New",)))

trial(phases)
```

## Этаж и мировые отметки

Проверены принадлежность и перенос по Z. Полученное внутреннее имя этажа BuildingPart отличается от подписи Level QA. В этой иерархии на отметках 3200, 3500 и 0 мм совпали Elevation, положение стены, мировая отметка и низ её формы. Повторно складывать их нельзя. Для вложенных App::Part и внешних ссылок повтори замеры с поворотом по двум реперам.

```python
def levels(d):
    floor=Arch.makeFloor(name="Level QA")
    building=Arch.makeBuilding([floor])
    site=Arch.makeSite([building])
    wall=Arch.makeWall(length=6000,width=300,height=3000,align="Center")
    floor.addObject(wall)
    d.recompute()
    print(floor.Name,floor.Label,floor.TypeId)
    for z in (3200,3500,0):
        floor.Placement=App.Placement(V(0,0,z),App.Rotation())
        d.recompute()
        print(floor.Placement.Base.z,floor.Elevation,wall.Placement.Base.z,wall.getGlobalPlacement().Base.z,wall.Shape.BoundBox.ZMin)
        near(floor.Elevation.Value,z)
        near(wall.getGlobalPlacement().Base.z,z)
        near(wall.Shape.BoundBox.ZMin,z)
        assert wall in floor.Group and floor in building.Group and building in site.Group

trial(levels)
```

## Повторный поиск опорной грани

Верх блока до выреза был Face6, после выреза Face3. При разрезании блока до конца найдены две верхние грани. Прекрати назначение одиночной опоры при неоднозначном выборе. На криволинейных поверхностях проверяй тип и нормали в рабочей области. Для эскиза проверено наличие AttachmentSupport. Не переноси имена свойств старой версии вслепую.

```python
def planes(d):
    box=d.addObject("Part::Box","Block")
    box.Length=800
    box.Width=400
    box.Height=300
    d.recompute()
    def select(s):
        return [i for i,f in enumerate(s.Faces,1) if isinstance(f.Surface,Part.Plane)
                and f.normalAt(0,0).z>0.999 and abs(f.CenterOfMass.z-300)<0.001]
    i,=select(box.Shape)
    cyl=Part.makeCylinder(60,400,V(150,120,-10))
    new=box.Shape.cut(cyl)
    j,=select(new)
    near(new.Faces[j-1].Area,800*400-math.pi*60**2,1)
    split=box.Shape.cut(Part.makeBox(30,500,400,V(350,-20,-10)))
    print(i,j,select(split))
    assert len(select(split))==2
    s=d.addObject("Sketcher::SketchObject","Guide")
    print('AttachmentSupport' in s.PropertiesList,'Support' in s.PropertiesList)
    assert "AttachmentSupport" in s.PropertiesList

trial(planes)
```
