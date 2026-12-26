# Стена, окно, дверь и перемычка

## Изменение существующей стены

Сначала проследи `ExpressionEngine`, `Base`, `Hosts`, `Subtractions`, `InList` и `OutList`. Найди исходную ось, параметр ширины и сторону привязки. Сравни размер в кладке с габаритом рамы и монтажным зазором. Согласуй, какая грань или ось остаётся неподвижной. Сохрани чужие вырезы и выражения. При изменении отдельных экземпляров одной марки проверь, нужно ли разделить марку.

Проверь, как именно устроен вырез. В FreeCAD 26.3 у изделий из `makeWindowPreset` связь `Hosts` в контрольном примере формирует вырез. После изменения ширины изделие может обновиться раньше стены. Выполни пересчёт, затем `wall.touch()` и повторный пересчёт. Сравни объём, границы проёма и пересечение с рамой. Если осталась ошибка, останови выдачу.

В контрольном Fixed на 26.3.0 эскиз Base имел смещение −1200 мм по X и поворот 90° вокруг X, а Placement окна был единичным. Смещение эскиза на 500 мм изменило левую границу с −1200 до −700 мм. После возврата такое же смещение только окна дало тот же результат. Для каждого варианта связь Hosts сохранила вырез, объём стены 4,86 м³, пересечение с рамой нулевое. Перед правкой проверь, какое звено уже управляется выражением. Не переноси оба одновременно. Фабрика Arch.makeVoid в этой сборке отсутствует. Для независимого выреза используй проверенное тело в Subtractions и сохрани остальные вырезы.

Для существующей модели с отдельным телом выреза сохрани эту схему. Для прямоугольной стены вдоль X можно связать длину `Part::Box` с шириной проёма, ширину с толщиной стены плюс выпуски за обе грани, высоту с высотой проёма. Присвой положение от тех же параметров, что у изделия. Добавь тело один раз в `wall.Subtractions` и скрой его. Избегай двух независимых механизмов вырезания одного проёма. Сохрани привязку изделия к стене, при необходимости используя отдельную информационную ссылку без цикла. Проверь объём пересечения с исходной стеной. В наклонной или повёрнутой стене переведи координаты из локальной системы в систему родителя.

## Контрольный опыт на новом документе

Три блока составляют один пример для `execute_code`. Используй только при проверке дополнения в отдельном сеансе без пользовательских документов. В обычном проекте адаптируй нужный приём и имена к существующей модели. Числа условные, в мм. Уровень нулевой, габарит изделия равен проёму. Для двери показана только посадка. Перемычка моделируется над окном с замещением части кладки. Её сечение и опирание служат для проверки зависимостей.

### 1. Создание

```python
import FreeCAD as App, Arch
assert "McpCheck" not in App.listDocuments()
d = App.newDocument("McpCheck")
level = Arch.makeFloor(name="Этаж 1")
house = Arch.makeBuilding([level], name="Дом")
site = Arch.makeSite([house], name="Участок")
v = d.addObject("App::VarSet", "Dims")
for key, mm in dict(WinWidth=1200, WallX=0, Thickness=300, Seat=200).items():
    v.addProperty("App::PropertyLength", key, "Geometry")
    setattr(v, key, mm)
wall = Arch.makeWall(length=6000, width=300, height=3000, align="Center")
wall.setExpression("Width", v.Name+".Thickness")
wall.setExpression("Placement.Base.x", v.Name+".WallX")
def insert(kind, x, z, width, height):
    p = App.Placement(App.Vector(x,-50,z), App.Rotation(App.Vector(1,0,0),90))
    obj = Arch.makeWindowPreset(kind,width,height,60,60,60,100,60,0,0,p)
    obj.Hosts = [wall]
    obj.setExpression("Placement.Base.x", v.Name+".WallX")
    return obj
win = insert("Fixed",-2000,900,1200,1500)
door = insert("Simple door",1200,0,900,2100)
win.setExpression("Width", v.Name+".WinWidth")
beam = Arch.makeStructure(length=1600, width=300, height=200)
beam.IfcType = "Beam"
beam.Placement = App.Placement(App.Vector(-2200,0,2500),App.Rotation())
beam.setExpression("Length", v.Name+".WinWidth + 2 * "+v.Name+".Seat")
beam.setExpression("Width", v.Name+".Thickness")
beam.setExpression("Placement.Base.x", v.Name+".WallX - 2000 mm - "+v.Name+".Seat")
wall.Subtractions = list(wall.Subtractions) + [beam]
for obj in (wall,win,door,beam):
    level.addObject(obj)
d.recompute()
ids = [o.Name for o in (site,house,level,v,wall,win,door,beam)]
```

### 2. Сверка и изменение

Допуски ниже относятся к вычислениям на тестовой геометрии. Независимая формула вычитает два проёма и объём перемычки. При пересекающихся вырезах учитывай объём их объединения. Применяй проверку `common` в общей системе координат.

```python
def check(doc, ids, width, shift, thickness):
    site,house,level,v,wall,win,door,beam = [doc.getObject(i) for i in ids]
    def volume():
        return None if wall.Shape.isNull() else round(wall.Shape.Volume/1e9,6)
    before = volume()
    doc.recompute()
    ordinary = volume()
    wall.touch()
    doc.recompute()
    print("m3: entry / recompute / touch",before,ordinary,volume())
    for item,field,source in (
        (wall,"Width","Thickness"),(wall,"Placement.Base.x","WallX"),
        (win,"Width","WinWidth"),(win,"Placement.Base.x","WallX"),
        (door,"Placement.Base.x","WallX"),(beam,"Length","WinWidth"),
        (beam,"Length","Seat"),(beam,"Width","Thickness"),
        (beam,"Placement.Base.x","WallX"),(beam,"Placement.Base.x","Seat")):
        expressions = {k.lstrip("."):expr for k,expr in item.ExpressionEngine}
        assert source in expressions.get(field,""), (item.Name,field,source)
    assert house in site.Group and level in house.Group
    assert win.Hosts == [wall] and door.Hosts == [wall] and beam in wall.Subtractions
    def near(a,b,tol=0.001):
        assert abs(a-b) < tol, (a,b)
    for o,t in zip((wall,win,door,beam),("Wall","Window","Door","Beam")):
        assert o in level.Group and o.IfcType == t and "Invalid" not in o.State
        assert not o.Shape.isNull() and o.Shape.isValid() and o.Shape.Volume > 0
    for o in (win,door,beam):
        near(wall.Shape.common(o.Shape).Volume,0,1)
    for o,x,span in ((wall,-3000,6000),(win,-2000,width),
                     (door,1200,900),(beam,-2200,width+400)):
        box = o.Shape.BoundBox
        near(box.XMin,x+shift)
        near(box.XLength,span)
    near(wall.Shape.BoundBox.YLength,thickness)
    near(win.Shape.BoundBox.ZMax,beam.Shape.BoundBox.ZMin)
    ref = (6000*3000-width*1500-900*2100-(width+400)*200)*thickness
    near(wall.Shape.Volume,ref,1)
    print(width,shift,thickness,round(wall.Shape.Volume/1e9,6))

check(d,ids,1200,0,300)
v.WinWidth = 1500
check(d,ids,1500,0,300)
v.WallX = 400
check(d,ids,1500,400,300)
```

### 3. Сохранение и повторное открытие

Эта часть создаёт один временный FCStd и закрывает только что созданный документ. После открытия получи ссылки заново. Последнее изменение толщины остаётся в памяти. Сверь три значения журнала непосредственно после открытия. Если исходный объём отличается от контрольного, отметь расхождение при загрузке, даже когда принудительный пересчёт его устранил. При изменении параметра различие первого и последнего значения ожидаемо.

```python
from pathlib import Path
import tempfile
path = Path(tempfile.mkdtemp(prefix="mcp-bim-")) / "McpCheck.FCStd"
assert d.Name == "McpCheck" and not d.FileName
d.saveAs(str(path))
assert path.is_file() and path.stat().st_size > 0
App.closeDocument(d.Name)
d = App.openDocument(str(path))
check(d,ids,1500,400,300)
v = d.getObject(ids[3])
v.WinWidth = 1200
v.WallX = 0
v.Thickness = 350
check(d,ids,1200,0,350)
print(str(path))
```

| Ширина окна, мм | Смещение, мм | Толщина, мм | Кладка, м³ | Длина перемычки, мм |
|---:|---:|---:|---:|---:|
| 1200 | 0 | 300 | 4,197 | 1600 |
| 1500 | 0 | 300 | 4,044 | 1900 |
| 1500 | 400 | 300 | 4,044 | 1900 |
| 1500 после открытия | 400 | 300 | 4,044 | 1900 |
| 1200 | 0 | 350 | 4,8965 | 1600 |

Признак ошибки, воспроизведённой на 26.3.0, — 4,179 м³ при ширине рамы 1500 мм и смещении 400 мм. Несколько обычных пересчётов оставили в стене старый вырез. Проверка с принудительным обновлением стены прошла. Для отрицательного контроля только в этом опыте после третьего блока отключи выражение через `d.getObject(ids[5]).setExpression("Width",None)`, задай окну ширину 1100 мм, затем убедись, что `check(d,ids,1200,0,350)` выявляет расхождение. По окончании закрой свой тест без сохранения последних пробных изменений.
