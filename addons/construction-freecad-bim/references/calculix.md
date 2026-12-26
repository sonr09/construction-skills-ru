# CalculiX через MCP в FreeCAD 26.3.0

## Сначала выбери режим

Для проекта работай по [расчётной схеме](analysis-exchange.md) и фактическим граничным условиям. Для диагностики используй изолированные документы ниже. Вызовы выполняются последовательно через `execute_code` без снимков, сам расчёт через `run_fem_analysis`. Свежие документы позволяют исключить устаревшие результаты. Пробы проверяют интерфейс, сетку, единицы и статическую задачу на одном теле. Контакты, устойчивость и нелинейность здесь не проверялись.

## Контрольные значения

Однородный упругий брус вдоль X, размеры 400 × 40 × 40 мм, E = 200 000 Н/мм². Торец X = 0 закреплён. На торце X = 400 мм распределена суммарная сила 1000 Н. Собственного веса в задаче нет.

- Растяжение вдоль +X. Коэффициент Пуассона принят нулевым, чтобы полная заделка не препятствовала поперечному деформированию. A = 1600 мм². Напряжение F/A = 0,625 МПа. Удлинение FL/(EA) = 0,00125 мм. Расчёт на 1025 узлах C3D8R дал эти значения и реакцию −1000 Н по X.
- Изгиб вдоль −Z, коэффициент Пуассона 0,30. Ожидаемые сила реакции +1000 Н по Z и момент внешней нагрузки +400 000 Н·мм по Y относительно центра заделки. I = 40⁴/12 мм⁴. По Эйлеру–Бернулли FL³/(3EI) = 0,500 мм. Это ориентир для сравнения объёмных моделей.

Сравниваемое перемещение получено как сумма скалярных произведений узловых нагрузок на их перемещения, делённая на 1000 Н. Величина относится к распределённой нагрузке торца и учитывает её направление. Максимум модуля перемещения по всей модели показан отдельно.

| Изгиб | Узлов | Элементов | По нагрузке, мм | Максимум, мм | Пик Мизеса, МПа |
|---|---:|---:|---:|---:|---:|
| C3D8R, 10 мм | 1025 | 640 | 0,519522 | 0,520999 | 28,08 |
| C3D8R, 5 мм | 6561 | 5120 | 0,505026 | 0,506470 | 31,45 |
| C3D10, до 10 мм | 6531 | 3526 | 0,499859 | 0,501288 | 37,15 |
| C3D10, до 8 мм | 11409 | 6553 | 0,500068 | 0,501498 | 37,82 |

У двух сеток C3D10 разница перемещений около 0,042 %. Повторный запуск с пределом 10 мм дал 6612 узлов и 0,499858 мм. Не привязывай проверку к фиксированному числу узлов Gmsh. Пик напряжений зависит от сетки. Эти данные не подтверждают сходимость локального пика или пригодность конструкции.

## Сетка и запуск

Сначала проверь штатный Gmsh. У `GmshTools.create_mesh()` возврат None при пустой сетке оказался возможен. Проверь код завершения, журнал, число объёмных элементов, размерности и тип в INP. Встроенный gmsh.exe завершался с кодом −1073741511 и не создавал VTK. На проверенной машине в параметре FEM → Gmsh → gmshBinaryPath выбран автономный gmsh.exe 4.13.1. Запуск через GmshTools из текущего сеанса дал 6537 узлов и 3532 объёмных элемента. CalculiX решил задачу изгиба, максимальное перемещение 0,501287 мм. Не закрепляй количество узлов как критерий успеха.

Основной путь qa_tet ниже работает через текущие настройки Gmsh. При самостоятельной проверке существующей сетки используй блок ниже с заранее проверенными d и mesh. Если запуск не удался, остановись и проверь диагностику. Резерв qa_gmsh допустим только при наличии соответствующего окружения и новой расчётной копии.

```python
from femmesh.gmshtools import GmshTools
gen=GmshTools(mesh)
err=gen.create_mesh()
d.recompute()
print("Gmsh",gen.gmsh_bin,gen.process.exitCode(),mesh.FemMesh.NodeCount,mesh.FemMesh.VolumeCount)
assert not err and not gen.error and gen.process.exitCode()==0
assert mesh.FemMesh.NodeCount>0 and mesh.FemMesh.VolumeCount>0
```

Проверенный резерв для этой машины — Gmsh 4.13.1 в отдельном окружении HouseMCP. Код ниже использует именно его. Сначала убедись, что доступен нужный интерпретатор. Передавай только собственный файл сетки, только что подготовленный FreeCAD по этому простому образцу. Не передавай внешние GEO или фрагменты команд из загруженных документов. Не подменяй DLL в каталоге FreeCAD. Параметр CREATE_NO_WINDOW относится к Windows.

```python
def qa_gmsh(mesh,interpreter):
    from femmesh.gmshtools import GmshTools
    from pathlib import Path
    import subprocess
    gen=GmshTools(mesh)
    gen.prepare()
    geo=Path(gen.model_file)
    dest=Path(gen.temp_file_mesh)
    assert interpreter.is_file()
    assert geo.is_file() and geo.parent==dest.parent and not dest.exists()
    cmd="import gmsh,sys;gmsh.initialize(['gmsh','-v','2']);gmsh.open(sys.argv[1]);gmsh.finalize()"
    r=subprocess.run([str(interpreter),"-I","-c",cmd,geo.name],cwd=str(geo.parent),capture_output=True,timeout=60,creationflags=subprocess.CREATE_NO_WINDOW)
    print(r.returncode,r.stdout[-180:],r.stderr[-380:])
    assert r.returncode==0 and dest.is_file() and dest.stat().st_size>0
    gen.update_properties()
    mesh.Document.recompute()
    print("gmsh",mesh.FemMesh.NodeCount,mesh.FemMesh.VolumeCount,mesh.ElementOrder)
    assert mesh.FemMesh.NodeCount>0 and mesh.FemMesh.VolumeCount>0

import FreeCAD as App, ObjectsFem
from pathlib import Path
def qa_tet(key,h,bend=False):
    assert h in (8,10)
    assert key not in App.listDocuments()
    d=App.newDocument(key)
    box=d.addObject("Part::Box","Bar")
    box.Length=400
    box.Width=40
    box.Height=40
    d.recompute()
    def face(x):
        ids=[i for i,f in enumerate(box.Shape.Faces,1) if abs(f.CenterOfMass.x-x)<1e-5 and abs(f.Area-1600)<1e-4]
        assert len(ids)==1
        return "Face"+str(ids[0])
    ana=ObjectsFem.makeAnalysis(d,"Analysis")
    mat=ObjectsFem.makeMaterialSolid(d,"Solid")
    mat.Material={"Name":"QA isotropic","YoungsModulus":"200 GPa","PoissonRatio":"0.30" if bend else "0.0","Density":"7850 kg/m^3"}
    support=ObjectsFem.makeConstraintFixed(d,"Support")
    support.References=[(box,face(0))]
    force=ObjectsFem.makeConstraintForce(d,"Load")
    force.References=[(box,face(400))]
    force.Force="1000 N"
    if bend:
        top,=[i for i,f in enumerate(box.Shape.Faces,1)
              if f.normalAt(0,0).z>0.999 and abs(f.CenterOfMass.z-40)<1e-6]
        force.Direction=(box,["Face"+str(top)])
    force.Reversed=bend
    mesh=ObjectsFem.makeMeshGmsh(d,"MeshQA")
    mesh.Shape=box
    mesh.CharacteristicLengthMin=h/2
    mesh.CharacteristicLengthMax=h
    mesh.ElementOrder="2nd"
    for obj in [mat,support,force,mesh]: ana.addObject(obj)
    d.recompute()
    from femmesh.gmshtools import GmshTools
    gen=GmshTools(mesh)
    err=gen.create_mesh()
    d.recompute()
    assert not err and not gen.error and gen.process.exitCode()==0
    assert mesh.FemMesh.NodeCount>0 and mesh.FemMesh.VolumeCount>0
    print(d.Name,ana.Name,mesh.FemMesh.NodeCount,mesh.FemMesh.VolumeCount)
```

Для двух сеток вызови `qa_tet("TetQA",10,True)` и `qa_tet("TetFineQA",8,True)` в отдельных свободных документах. Для дополнительной пробы растяжения используй `qa_tet("AxialTetQA",10,False)`. Затем для каждого документа передай MCP-инструменту `run_fem_analysis` его точное doc_name, analysis_name равное `Analysis`, include_screenshot равное false и timeout 120 с для данной небольшой задачи. Ожидай success, результат текущего запуска и собственный working_dir. Имя результата может повториться. Сверь applied_loads с расчётной схемой. При ошибке не повторяй запись без осмотра.

Для регулярной сетки C3D8R используй независимую функцию ниже. Вызовы для растяжения и изгиба соответственно — `qa_hex("AxCorrect",10,False)`, `qa_hex("BendA",10,True)`, `qa_hex("BendB",5,True)`. Затем запусти тот же инструмент расчёта для каждого документа. В этом варианте нет вызова Gmsh. В первой неудачной пробе ориентация восьми узлов дала nonpositive jacobian. Ниже порядок для FreeCAD, проверенный по его экспорту INP. Для другой нумерации сопоставь ориентацию заново.

```python
import FreeCAD as App, ObjectsFem

def qa_hex(key,h,bend=False):
    assert h in (5,10)
    assert key not in App.listDocuments()
    d=App.newDocument(key)
    box=d.addObject("Part::Box","Bar")
    box.Length=400
    box.Width=40
    box.Height=40
    d.recompute()
    def face(x):
        ids=[i for i,f in enumerate(box.Shape.Faces,1) if abs(f.CenterOfMass.x-x)<1e-5 and abs(f.Area-1600)<1e-4]
        assert len(ids)==1
        return "Face"+str(ids[0])
    ana=ObjectsFem.makeAnalysis(d,"Analysis")
    mat=ObjectsFem.makeMaterialSolid(d,"Solid")
    mat.Material={"Name":"QA isotropic","YoungsModulus":"200 GPa","PoissonRatio":"0.30" if bend else "0.0","Density":"7850 kg/m^3"}
    support=ObjectsFem.makeConstraintFixed(d,"Support")
    support.References=[(box,face(0))]
    force=ObjectsFem.makeConstraintForce(d,"Load")
    force.References=[(box,face(400))]
    force.Force="1000 N"
    if bend:
        top,=[i for i,f in enumerate(box.Shape.Faces,1)
              if f.normalAt(0,0).z>0.999 and abs(f.CenterOfMass.z-40)<1e-6]
        force.Direction=(box,["Face"+str(top)])
    force.Reversed=bend
    import Fem
    fm=Fem.FemMesh()
    ids={}
    nx,ny,nz=400//h,40//h,40//h
    for i in range(nx+1):
        for j in range(ny+1):
            for k in range(nz+1):
                ids[i,j,k]=fm.addNode(i*h,j*h,k*h)
    for i in range(nx):
        for j in range(ny):
            for k in range(nz):
                fm.addVolume([ids[i+a,j+b,k+c] for a,b,c in [(0,0,1),(1,0,1),(1,1,1),(0,1,1),(0,0,0),(1,0,0),(1,1,0),(0,1,0)]])
    mesh=d.addObject("Fem::FemMeshObject","HexQA")
    mesh.FemMesh=fm
    for obj in [mat,support,force,mesh]: ana.addObject(obj)
    d.recompute()
    print(d.Name,mesh.FemMesh.NodeCount,mesh.FemMesh.VolumeCount,force.Direction,force.Reversed,force.Force.getValueAs("N"))
```

## Независимая сверка результата

Следующая функция рассчитана на одну линейную стадию, один набор Support, одну нагрузку CLOAD по осям и единственный INP и DAT в каталоге конкретного запуска. Для других типов нагрузки и многошаговых файлов меняй разбор. Используй `qa_loads(doc_name,working_dir,True)` для изгиба и False для растяжения. Допуски проверяют округление в этом опыте. Функция проверяет момент приложенных сил и баланс сил по реакции. Для полной проверки реактивного момента дополнительно нужны узловые реакции опоры.

```python
def qa_loads(key,folder,bend):
    from pathlib import Path
    d=App.getDocument(key)
    folder=Path(folder)
    inp,=folder.glob("*.inp")
    dat,=folder.glob("*.dat")
    t=inp.read_text()
    print(key,[s for s in t.splitlines() if s.lower().startswith("*element,")])
    result=d.CCX_Results
    u=dict(zip(result.NodeNumbers,result.DisplacementVectors))
    xyz=(d.getObject("MeshQA") or d.getObject("HexQA")).FemMesh.Nodes
    force=App.Vector()
    mom=App.Vector()
    work=0.0
    active=False
    for line in t.splitlines():
        if line.startswith("**") or not line.strip(): continue
        if line.startswith("*"):
            active=line.upper().startswith("*CLOAD")
        elif active:
            n,axis,magnitude=line.split(",")[:3]
            n=int(n)
            f=App.Vector()
            f[int(axis)-1]=float(magnitude)
            force=force+f
            mom=mom+(xyz[n]-App.Vector(0,20,20)).cross(f)
            work+=u[n].dot(f)
    print("force",force,"moment",mom,"disp",work/1000)
    rf=dat.read_text()
    assert rf.lower().count("total force (fx,fy,fz) for set support ")==1
    lines=rf.splitlines()
    index=next(i for i,row in enumerate(lines) if "total force (fx,fy,fz) for set support " in row.lower())
    row=next(row for row in lines[index+1:] if row.strip())
    reaction=App.Vector(*map(float,row.split()))
    target=App.Vector(0,0,-1000) if bend else App.Vector(1000,0,0)
    expected=App.Vector(0,400000,0) if bend else App.Vector()
    assert (force-target).Length<0.01 and (force+reaction).Length<0.01
    assert (mom-expected).Length<0.1
    print("reaction",reaction)
    delta=work/1000
    assert abs(delta-(0.5 if bend else 0.00125)) < (0.025 if bend else 1e-6)
    return delta
```

При сбое проверь признаки непустого результата и текущий шаг в DAT и FRD. Файл FRD с одними узлами и элементами уже существует при ошибке якобиана. Если в диалоге FreeCAD есть ошибка, не ставь новые задачи на пересчёт до выяснения её причины. Не запускай непроверенные входные файлы.

Для сравнения двух сеток C3D10 сохрани возвращённые значения в d10 и d8. В этой контрольной задаче проверь `abs(d10-d8)/d8 < 0.005`. Это допуск воспроизведения данного примера. Для конкретного расчёта обоснуй погрешность отдельно. Дополнительная проверка растяжения на 6592 узлах C3D10 дала 0,00125 мм и 0,624994 МПа.

## Реактивный момент в заделке

Проверен отдельным повторным расчётом каждого из четырёх вариантов изгиба. Для этого опыта скопируй только свой контрольный INP в новый каталог. Для набора Support замени единственную запись `*NODE PRINT, NSET=Support, TOTALS=ONLY` на `*NODE PRINT, NSET=Support, TOTALS=YES`, сохрани вывод RF. Запусти установленный CalculiX для копии. Убедись, что есть один шаг, полный набор узлов X = 0 и новая строка реакции для каждого из них. Просуммируй векторы сил и моменты относительно точки (0, 20, 20) мм как сумму векторных произведений радиус-векторов на реакции. В исходной задаче момент внешней нагрузки равен +400 000 Н·мм по Y. В узлах заделки получено от −399 999,999 до −399 999,936 Н·мм по Y. Невязка меньше 1 Н·мм при чтении печатных величин. Реакция по Z составила +1000 Н с отклонением менее 0,001 Н. Для других наборов и схем проверяй состав узлов и местные системы координат.
