# Конструкции и координация

Примеры рассчитаны на отдельные пустые документы в FreeCAD 26.3.0. Величины в мм. Запускай только нужную проверку, после неё закрывай свой временный документ. В модели проекта сохраняй структуру этажей, согласованные размеры и существующие средства управления.

## Основание, плита, балка, колонна

Получи основание и расчётную геометрию из `geotechnics-foundations`, `structural-systems` и раздела материала. Для прямоугольного элемента вызови `Arch.makeStructure(length=L, width=B, height=H)`, задай `IfcType`, затем пересчитай. Проверь полезные оси до назначения окончательного Placement. В опыте с размерами 1600 × 400 × 300 и нулевым поворотом получили следующие диапазоны.

| IfcType | X | Y | Z |
|---|---|---|---|
| Slab, Footing | −800…800 | −200…200 | 0…300 |
| Beam, Column | 0…1600 | −200…200 | −150…150 |

У этой колонны продольная ось идёт по X. Для вертикального положения поверни местный X в Z, например `App.Rotation(App.Vector(0,1,0),-90)`. Проверь низ и верх в координатах здания. При изменении типа снова измерь габариты. Не полагайся на направление по названию элемента. Для произвольной плиты используй замкнутый профиль без самопересечений как `baseobj`, согласуй нормаль, толщину и привязку к верху или низу этажа.

Отдели подготовку, фундамент, выравнивающий слой и гидроизоляцию. Привяжи их отметки к единому реперу. Для несущих элементов сравни пятна контакта, эксцентриситет, пересечения и передачу нагрузки до основания. Назначь владельца объёма на стыках. Сопоставь площади сбора нагрузки, свесы и реальную геометрию отдельно от объёмов материалов.

## Стержни

Для изменения габаритов основания и замкнутого хомута см. [связанные эскизы](parametric.md). При скруглениях TotalLength может сохранить длину ломаной. Независимо проверь фактическую ось.

По `concrete-detailing` получи спецификацию, требуемые защитные слои, анкеровки, нахлёсты и радиусы. Свяжи геометрию пути и его положение с размерами элемента через управляющие параметры. Для хомутов проверь гибы и замыкание. Для выпусков задай допустимый выход и принимающий элемент. Для полностью внутренних стержней используй остаток после вычитания тела бетона из арматуры.

Тест ниже меняет количество в одном ряду при постоянной геометрии фундамента. Путь задан в фиксированных координатах. Динамическая связь проверяется для распределения стержней. На данном примере 50 мм до оси означает 44 мм до поверхности стержня по Y. Сверяй именно расстояние до поверхности. Проверяй `Host`, фактические центры стержней и крайние зазоры даже при пустом списке `Armatures` у основания.

```python
import FreeCAD as App, Arch, Part, Sketcher
assert "McpBars" not in App.listDocuments()
doc = App.newDocument("McpBars")
ft = Arch.makeStructure(length=1600,width=400,height=300)
ft.IfcType = "Footing"
sk = doc.addObject("Sketcher::SketchObject","BarPath")
sk.Placement = App.Placement(App.Vector(0,-200,60),App.Rotation(App.Vector(1,0,0),-90))
sk.addGeometry(Part.LineSegment(App.Vector(-740,0,0),App.Vector(740,0,0)),False)
doc.recompute()
bars = Arch.makeRebar(ft,sk,diameter=12,amount=4,offset=50)
bars.Direction = App.Vector(0,1,0)
def check_bars(n):
    doc.recompute()
    assert bars.Host == ft and bars.Shape.isValid() and len(bars.Shape.Solids) == n
    assert bars.Shape.cut(ft.Shape).Volume < 1
    ys = sorted(s.CenterOfMass.y for s in bars.Shape.Solids)
    assert all(abs(y-(-150+i*300/(n-1))) < 0.01 for i,y in enumerate(ys))
    print(n,ys,bars.Spacing)
check_bars(4)
bars.Amount = 6
check_bars(6)
```

Ожидание — 4 тела с шагом 100 мм, затем 6 тел с шагом 60 мм. Для нескольких рядов проверяй расстояния и коллизии с закладными и проходками. Тест не определяет достаточность армирования.

## Сети и проходки

Для полого профиля, отводов и гильз см. [проверки участков трассы](coordination.md).

Определи начало, конец, уклон, отметки лотка, наружный диаметр с изоляцией и согласованный резерв. Для ломаной трассы используй осевую линию как `baseobj` трубы. Проверь сумму длин горизонтальных проекций участков. Задай разные объекты для отверстия, гильзы, трубы и уплотнения, если они входят в задание. Проверь путь относительно опор и стержней. Изменение выреза требует новой проверки несущего элемента.

В этом опыте в плите один вертикальный цилиндрический вырез и труба без гильзы. Ось отверстия управляет трубой. Контроль радиального зазора выполняется по поверхностям. У круглого тела центр приближённого габарита может быть смещён, поэтому для прямой однородной трубы здесь проверяется центр масс.

```python
import FreeCAD as App, Arch, Part
assert "McpSleeve" not in App.listDocuments()
doc = App.newDocument("McpSleeve")
slab = Arch.makeStructure(length=3000,width=2000,height=200)
slab.IfcType = "Slab"
hole = doc.addObject("Part::Cylinder","Opening")
hole.Radius = 80
hole.Height = 240
hole.Placement = App.Placement(App.Vector(300,0,-20),App.Rotation())
slab.Subtractions = list(slab.Subtractions) + [hole]
pipe = Arch.makePipe(diameter=110,length=900)
pipe.setExpression("Placement.Base.x",hole.Name+".Placement.Base.x")
pipe.setExpression("Placement.Base.y",hole.Name+".Placement.Base.y")
pipe.Placement = App.Placement(App.Vector(300,0,-350),App.Rotation())
hole.Visibility = False
from math import pi
for x in (300,500):
    hole.Placement = App.Placement(App.Vector(x,0,-20),App.Rotation())
    doc.recompute()
    assert abs(slab.Shape.Volume-(3000*2000-pi*80**2)*200) < 1
    assert pipe.Shape.Volume > 0 and pipe.Shape.isValid()
    assert len(pipe.Shape.Solids)==1
    assert abs(pipe.Shape.Solids[0].CenterOfMass.x-x) < 0.01
    assert pipe.Shape.common(slab.Shape).Volume < 1
    gap = pipe.Shape.distToShape(slab.Shape)[0]
    assert abs(gap-25) < 0.01
    print(x,slab.Shape.Volume,gap)
```

При обоих положениях оси должен сохраняться просвет 25 мм и объём плиты около 1,195979 м³. Для косой проходки проверь оба торца и минимальный просвет по всей толщине.

## Марш и крыша

По `stairs-vertical-circulation` сверь фактический перепад чистых полов, число подъёмов и проступей, отметку площадки, траекторию движения, просвет до перекрытия и ограждения. Ось поворота определяется Placement. На проверенной сборке верх последней проступи в опыте ниже расположен на 2823,53 мм при высоте этажа 3000 мм. Верхнюю площадку нужно учитывать отдельно.

По `roofing-waterproofing` собери замкнутый контур, уклоны, свесы и водоотвод. В `makeRoof` углы заданы в градусах. Проверь соответствие рёбер и параметров после изменения контура. Разделяй несущую часть, слои покрытия и водосток. Сравни площадь скатов и горизонтальную проекцию по их назначению.

```python
import FreeCAD as App, Arch, Draft
assert "McpRoof" not in App.listDocuments()
doc = App.newDocument("McpRoof")
stairs = Arch.makeStairs(length=4200,width=1100,height=3000,steps=17)
outline = Draft.make_rectangle(6000,4000)
outline.Placement = App.Placement(App.Vector(0,0,3200),App.Rotation())
doc.recompute()
roof = Arch.makeRoof(outline,angles=[30.0],run=[2000.0],thickness=[150.0],overhang=[400.0])
doc.recompute()
for o in (stairs,roof):
    assert not o.Shape.isNull(), o.Name
    print(o.Name,o.State,o.Shape.BoundBox,len(o.Shape.Solids),o.Shape.Volume)
    assert o.Shape.isValid() and o.Shape.Volume > 0
```

Это две независимые пробы фабрик в одном документе. Для крыши в плане ожидаются 6800 × 4800 мм. Проверь конёк, свесы и фактическую нижнюю отметку. Для плоского покрытия можно использовать плиту с отдельным уклонообразующим слоем.

## Реконструкция

Сохрани обмерную ревизию и исходные идентификаторы. Отдели существующие, демонтируемые, временные и новые элементы по статусу и этапу. Для каждого этапа проверь опирание и связи с `existing-structures-retrofit` и `building-renovation-refurbishment`. При подсчёте разницы исключи одновременный учёт старой и заменяющей геометрии. Для древесины используй также `timber-building-renovation`.
