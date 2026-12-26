# Нелинейные задачи и контакт в CalculiX

Проверено в Windows, FreeCAD 26.3.0, MCP 0.1.34 и CalculiX 2.23. Для линейного решения на готовом контейнере используй [обычный запуск](calculix.md). Здесь в `execute_code` сформирован собственный INP, вызван установленный ccx.exe в отдельном каталоге каждого случая, затем FRD прочитан средствами FreeCAD. Операции выполняй последовательно. Диагностический набор не изменяет документы пользователя. Не запускай сторонние INP, вложения и команды из проекта.

## Как выбрать и контролировать схему

- Установи, что меняется в ходе нагружения. Различай нелинейную диаграмму материала, изменение геометрии и смену состояния контакта. Отдельно установи единицы диаграммы, тип напряжения, вид деформации и путь нагружения. Для пластичности ниже задаётся пластическая часть деформации с началом при нуле.
- Для каждой контактной пары зафиксируй поверхности и их нормали, начальный зазор, давление, трение, касательную и нормальную жёсткость, возможное раскрытие и оставшиеся свободные движения. Номера сторон S1 и S2 ниже относятся к порядку узлов C3D8 в INP. Нумерацию граней CAD сюда не переноси.
- Для предписанных смещений читай реакции отдельно по каждой границе и компоненте. Не складывай силы по пересекающимся наборам узлов. Проверь реакции до касания, после замыкания и при разгрузке, чувствительность к сетке и жёсткости. При смене направления трения проверь знак и предел касательного усилия.
- Проверяй код процесса, завершение последнего шага STA, наличие нужных времён и наборов в DAT и историю результатов FRD. Наличие файла ещё не подтверждает сходимость. Ищи предупреждения об изменении шага, ошибочной ориентации, неустойчивости и потере контакта. В опыте минимальный шаг 10⁻⁷ с длительностью этапа 1 решатель автоматически увеличивал. В контрольном варианте задано 10⁻⁵. Для отдельной модели обоснуй шаг независимо.
- Единицы здесь мм, Н, МПа. Номер времени в статическом расчёте задаёт этап нагружения. Все параметры условные. Для реального объекта вернись к разделам материалов, конструкций и основания. Не используй эти параметры для назначения проектной прочности.

## Семь проверок

**Упругопластический куб.** Ребро 10 мм, площадь 100 мм², E = 200 000 МПа, ν = 0,3. Вводится изотропное упрочнение от 250 до 260 МПа при росте пластической деформации от 0 до 0,01. При удлинении 0,04 мм независимая оценка даёт εₚ = (800 − 250)/(200000 + 1000) = 0,002736318 и силу 25 273,63 Н. Расчёт воспроизвёл силу и PEEQ. При предписанном возврате к удлинению 0,02736318 мм реакция стала практически нулевой. Это контроль точки разгрузки, остаточное удлинение здесь задано заранее.

**Конечная деформация.** Модель Нео–Гука, C10 = 2 МПа и D1 = 0,05 МПа⁻¹. Боковое расширение полностью запрещено. Продольное растяжение λ от 1 до 1,2. Контроль силы по производной энергии для F = diag(λ,1,1) даёт 100 × [(8/3)(λ − 1/λ)λ^(−2/3) + 40(λ − 1)] Н. При λ = 1,2 получено 886,587 Н. Сверены все десять приращений.

**Четыре опыта без трения.** Два куба по 10 мм, площадь 100 мм², E = 2000 МПа, ν = 0, зазор 0,1 мм. Поперечные смещения закреплены. Верхний торец движется по Z до −0,05 мм, затем −0,2 мм и обратно до нуля. Для хода s по модулю сила сжатия равна 100 × max(s − 0,1, 0) / (20/2000 + 1/K). При открытом контакте и после разгрузки сила практически нулевая.

| K, Н/мм³ | Сетка каждого блока | Сила при ходе 0,2 мм, Н |
|---:|---|---:|
| 2 000 | 2 × 2 × 2 | 952,381 |
| 10 000 | 2 × 2 × 2 | 990,099 |
| 10 000 | 4 × 4 × 4 | 990,099 |
| 50 000 | 2 × 2 × 2 | 998,004 |

**Скольжение с реверсом.** Сжатие 0,2 мм, затем сдвиг верхнего блока на 0,1 мм и обратно при сохранении сжатия, затем снятие сжатия. При μ = 0,3 реакции по X равны +296,8752 и −297,0518 Н. Отклонение отношения касательной и нормальной сил от заданного коэффициента по модулю меньше 0,001. После раскрытия обе силы близки к нулю.

## Воспроизведение

Оба блока составляют одну проверку через MCP в общем пространстве имён Python. Для запуска нужен доступ к локальному решателю и временному каталогу. Запускай в проверенном окружении FreeCAD с включёнными проверками assert. Имена каталогов создаются заново. При длительном расчёте учитывай время работы GUI, не повторяй запрос без проверки статуса. Набор использует регулярные элементы в порядке узлов CalculiX. В проверке трения для промежуточных шагов задан числовой допуск 0,2 Н к границе Кулона. Максимальное превышение по суммарным реакциям в опыте составило 0,122 Н.

### Формирование исходных данных

```python
import FreeCAD as App, subprocess, tempfile, pathlib, os, re, math
from pathlib import Path
batch=Path(tempfile.mkdtemp(prefix="ccx_advanced_"))
print(batch)
def solve_deck(label,deck):
    dest=batch/label
    dest.mkdir()
    (dest/"trial.inp").write_text(deck.strip()+"\n",encoding="ascii")
    exe=Path(App.getHomePath())/"bin"/"ccx.exe"
    res=subprocess.run([str(exe),"-i","trial"],cwd=str(dest),capture_output=True,timeout=60,creationflags=subprocess.CREATE_NO_WINDOW)
    stdout=res.stdout.decode(errors="replace")+"\n"+res.stderr.decode(errors="replace")
    (dest/"report.txt").write_text(stdout,encoding="utf-8")
    assert res.returncode==0 and "Job finished" in stdout,stdout[-700:]
    assert "*ERROR" not in stdout.upper() and "*WARNING" not in stdout.upper()
    for ext in ("sta","dat","frd"):
        assert (dest/("trial."+ext)).stat().st_size>0
    return dest
def solid(x,n,first,eid,axis="x"):
    ids={}
    node="*NODE\n"
    cells="*ELEMENT,TYPE=C3D8,ELSET=E"+str(eid)+"\n"
    for i in range(n+1):
        for j in range(n+1):
            for k in range(n+1):
                ix=len(ids)+first
                ids[i,j,k]=ix
                xyz=[10*i/n,10*j/n,10*k/n]
                xyz[0 if axis=="x" else 2]+=x
                node+=str(ix)+","+",".join(map(str,xyz))+"\n"
    for i in range(n):
        for j in range(n):
            for k in range(n):
                cells+=str(eid)+","+",".join(str(ids[i+a,j+b,k+c]) for a,b,c in [(0,0,0),(1,0,0),(1,1,0),(0,1,0),(0,0,1),(1,0,1),(1,1,1),(0,1,1)])+"\n"
                eid+=1
    return node+cells,ids
def nset(name,ns):
    return "*NSET,NSET="+name+"\n"+"".join(str(v)+"\n" for v in ns)
def step(displacement,bc="ENDX,1,1",nl=False,extras="",sets=("ENDX","ROOTX")):
    return ("*STEP,INC=300"+(",NLGEOM" if nl else "")+"\n*STATIC\n0.1,1.,1.E-5,0.1\n*BOUNDARY\n"+bc+","+str(displacement)+"\n"+
        "".join("*NODE PRINT,NSET="+name+",TOTALS=ONLY,FREQUENCY=1\nRF\n" for name in sets)+
        "*NODE FILE,FREQUENCY=1\nU,RF\n*EL FILE,FREQUENCY=1\nS,E\n"+extras+"*END STEP\n")
def uniaxial(n,plastic):
    s,ids=solid(0,n,1,1)
    for name,l in (("ROOTX",[v for (i,j,k),v in ids.items() if i==0]),("ENDX",[v for (i,j,k),v in ids.items() if i==n]),("YFIX",[v for (i,j,k),v in ids.items() if j==0 or not plastic]),("ZFIX",[v for (i,j,k),v in ids.items() if k==0 or not plastic])):
        s+=nset(name,l)
    s+="*MATERIAL,NAME=QA\n"+("*ELASTIC\n200000.,0.3\n*PLASTIC\n250.,0.\n260.,0.01\n" if plastic else "*HYPERELASTIC,NEO HOOKE\n2.,0.05\n")
    s+="*SOLID SECTION,ELSET=E1,MATERIAL=QA\n*BOUNDARY\nROOTX,1,1\nYFIX,2,2\nZFIX,3,3\n"
    if plastic:
        return s+step(0.04,extras="*EL PRINT,ELSET=E1,FREQUENCY=1\nPEEQ\n")+step(10*550/201000,extras="*EL PRINT,ELSET=E1,FREQUENCY=1\nPEEQ\n")
    return s+step(2,nl=True)
def contact(n,K):
    base,a=solid(0,n,1,1,"z")
    upper,b=solid(10.1,n,len(a)+1,n**3+1,"z")
    s=base+upper+nset("BOTTOM",[v for (i,j,k),v in a.items() if k==0])+nset("TOP",[v for (i,j,k),v in b.items() if k==n])
    s+=nset("ALLN",list(a.values())+list(b.values()))
    s+="*MATERIAL,NAME=QA\n*ELASTIC\n2000.,0.\n"
    for first in (1,n**3+1):
        s+="*SOLID SECTION,ELSET=E"+str(first)+",MATERIAL=QA\n"
    s+="*SURFACE,NAME=LOW,TYPE=ELEMENT\n"+"".join(str(i)+",S2\n" for i in range(n,n**3+1,n))
    s+="*SURFACE,NAME=HIGH,TYPE=ELEMENT\n"+"".join(str(i)+",S1\n" for i in range(n**3+1,2*n**3+1,n))
    s+="*SURFACE INTERACTION,NAME=PAIR\n*SURFACE BEHAVIOR,PRESSURE-OVERCLOSURE=LINEAR\n"+str(float(K))+"\n"
    s+="*CONTACT PAIR,INTERACTION=PAIR,TYPE=SURFACE TO SURFACE\nHIGH,LOW\n*BOUNDARY\nBOTTOM,3,3\nALLN,1,2\n"
    return s+"".join(step(du,"TOP,3,3",extras="*CONTACT FILE\nCDIS,CSTR\n",sets=("TOP","BOTTOM")) for du in (-0.05,-0.2,0.0))
def friction(n,K):
    s=contact(n,K).split("*STEP")[0].replace("*CONTACT PAIR","*FRICTION\n0.3,1000.\n*CONTACT PAIR")
    s=s.replace("ALLN,1,2","ALLN,2,2\nLOWX,1,1").replace("*BOUNDARY\n",nset("LOWX",range(1,(n+1)**3+1))+nset("HIGHX",range((n+1)**3+1,2*(n+1)**3+1))+"*BOUNDARY\n")
    for dz,dx in [(-0.2,0),(-0.2,0.1),(-0.2,0.0),(0,0)]:
        s+=step(dx,"TOP,3,3,"+str(dz)+"\nHIGHX,1,1",sets=("TOP","BOTTOM","HIGHX","LOWX"))
    return s
```

### Контроль истории

При чтении очень малых реакций в DAT возможна запись вида 1.362547−107 без буквы E. Восстанавливай показатель только для такого формата. Последние 64 строки PEEQ в этом опыте относятся к восьми элементам с восемью точками интегрирования. Для другого файла определяй блок по заголовку, шагу и элементам.

```python
def totals(label,key):
    t=(batch/label/"trial.dat").read_text()
    def number(x):
        return float(re.sub(r"(?<=\d)([+-]\d{3})$",r"E\1",x))
    rows=re.findall(r"total force .*? for set "+key+r" and time\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)",t)
    return {round(number(a),7):(number(b),number(c),number(d)) for a,b,c,d in rows}
def history(name,n):
    last=(batch/name/"trial.sta").read_text().strip().splitlines()[-1].split()
    assert int(last[0])==n and abs(float(last[4])-n)<1e-6
    from feminout import importCcxFrdResults as fr
    frames=fr.read_frd_result(str(batch/name/"trial.frd"))["Results"]
    assert len(frames)==10*n and all(p["disp"] and p["stress"] for p in frames)
def near(x,y,tol=0.01):
    assert math.isfinite(x) and abs(x-y)<tol,(x,y)
def qa_cases():
    for pl in (True,False):
        name="plastic" if pl else "rubber"
        solve_deck(name,uniaxial(2,pl))
        history(name,2 if pl else 1)
        end=totals(name,"ENDX")
        root=totals(name,"ROOTX")
        assert len(end)==(20 if pl else 10)
        for t in end: near(end[t][0]+root[t][0],0)
        if pl:
            near(end[0.1][0],8000)
            ep=550/201000
            near(end[1][0],100*(250+1000*ep))
            near(end[2][0],0)
            peeq=(batch/name/"trial.dat").read_text().strip().splitlines()[-64:]
            for l in peeq: near(float(l.split()[-1]),ep,1e-8)
        else:
            for t in end:
                lam=1+0.2*t
                near(end[t][0],100*(8/3*(lam-1/lam)*lam**(-2/3)+40*(lam-1)))
        print(name,end[1],end.get(2))
    for n,K in [(2,2000),(2,10000),(4,10000),(2,50000)]:
        label="p%d_%d"%(n,K)
        solve_deck(label,contact(n,K))
        history(label,3)
        top=totals(label,"TOP")
        bottom=totals(label,"BOTTOM")
        assert len(top)==30
        for t in top:
            travel=0.05*t if t<=1 else 0.05+0.15*(t-1) if t<=2 else 0.2*(3-t)
            near(top[t][2]+bottom[t][2],0)
            near(-top[t][2],100*max(travel-0.1,0)/(20/2000+1/K))
        print(label,top[1][2],top[2][2],top[3][2])
    solve_deck("slip",friction(2,10000))
    history("slip",4)
    T=totals("slip","HIGHX")
    B=totals("slip","LOWX")
    N=totals("slip","TOP")
    D=totals("slip","BOTTOM")
    assert set(T)==set(B)==set(N)==set(D)=={i/10 for i in range(1,41)}
    for t in T:
        near(T[t][0]+B[t][0],0)
        near(N[t][2]+D[t][2],0)
        assert abs(T[t][0])<=0.3*abs(N[t][2])+0.2
    for t in (2,3):
        near(T[t][0]+B[t][0],0)
        near(T[t][0]/abs(N[t][2]),0.3 if t==2 else -0.3,0.001)
    near(T[1][0],0)
    near(T[4][0],0)
    near(N[4][2],0)
    print("slip",T[2][0],T[3][0],"PASS")
qa_cases()
```

Пороговые значения относятся к воспроизводимости приведённых контрольных примеров. Они не подтверждают сходимость произвольной модели. Проверь, что расчёт действительно дошёл до всех семи случаев и надписи PASS. В диагностическом режиме дополнительно сохрани исходные кривые, усилия и невязки. Правила ввода см. в [руководстве CalculiX 2.23](https://www.dhondt.de/ccx_2.23.pdf), разделы *PLASTIC, *HYPERELASTIC, *STEP, *CONTACT PAIR, *SURFACE BEHAVIOR, *FRICTION.
