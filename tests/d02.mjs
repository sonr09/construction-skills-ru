// Д02-R1. Координаты в метрах от 1/А. Отдельный опыт, не замена исходного Д02.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const root=new URL('../skills/',import.meta.url)
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r','')
const router='construction-skills-router/references/'
const original=read(router+'house-02.md')
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b)
const sum=a=>a.reduce((x,y)=>x+y,0)
const round=n=>+n.toFixed(5)
const walls=[],openings=[]
function wall(id,horizontal,x,y,length,t,doors){
  const w={id,horizontal,x,y,length,t}
  walls.push(w)
  for(const [mark,c,width] of doors){
    const sill=mark.startsWith('ОК')?.9:0
    const height=sill?1.4:2.1
    openings.push({id:id+'-'+c,host:id,mark,c,width,height,sill,bearing:t===.3?.2:0})
  }
}
wall('Ю',true,-.15,0,8.3,.3,[['ДН1',2,1],['ДН1',6,1]])
wall('С',true,-.15,12,8.3,.3,[['ОК2',2,1.8],['ОК1',6,1.5]])
for(const x of [0,4,8])wall(['З','М','В'][x/4],false,x,.15,11.7,.3,x===4?[3,9].map(y=>['ДВ1',y,.9]):[2,6,10].map(y=>['ОК1',y,1.5]))
wall('П1',true,.15,8,3.7,.1,[['ДП1',3,.9]])
wall('П2',true,4.15,8,3.7,.1,[['ДП1',4.75,.9]])
wall('П3',true,5.35,4,2.5,.1,[])
wall('П4',false,5.4,4.05,3.9,.1,[['ДП1',5,.9]])
const rooms=[['Кухня-гостиная',3.7,7.8,50,90],['Спальня',3.7,3.8,50,0],['Холл',3.7,3.8,0,0],['Коридор',1.2,4,0,0],['Санузел',2.4,3.9,0,60],['Детская',3.7,3.8,50,0]]
const area=sum(rooms.map(r=>r[1]*r[2]))
close(area+sum(walls.slice(5).map(w=>w.t*w.length)),86.58)
close(sum(rooms.map(r=>r[3])),sum(rooms.map(r=>r[4])))
const byMark=m=>openings.filter(o=>o.mark===m)
function verify(list){
  assert.equal(new Set(list.map(o=>o.id)).size,list.length)
  for(const w of walls){
    const corner=w.horizontal && w.t===.3?.3:0
    let last=(w.horizontal?w.x:w.y)+corner
    const end=last+w.length-2*corner
    for(const o of list.filter(o=>o.host===w.id).sort((a,b)=>a.c-b.c)){
      const half=o.width/2+o.bearing
      assert.ok(o.c-half>=last-1e-9 && o.c+half<=end+1e-9,'опирание')
      last=o.c+half
    }
  }
  for(const mark of new Set(list.map(o=>o.mark))){
    assert.equal(new Set(list.filter(o=>o.mark===mark).map(o=>[o.width,o.height,o.sill].join())).size,1,'разные типы')
  }
}
verify(openings)
// ДВ1 и ДП1 у детской. В исходной раскладке обе створки занимают точку (4,5; 8,7).
function collide(a,b) {
  // Пересечение двух секторов в первом квадранте с общей ориентацией.
  const x=Math.max(a[0],b[0]),y=Math.max(a[1],b[1])
  return [a,b].every(([u,v])=>Math.hypot(x-u,y-v)<.9)
}
assert.ok(collide([4.15,8.55],[4.30,8.05]))
// После переноса в западную комнату петля наверху. Круги открывания разделены.
assert.ok(Math.hypot(3.85-2.55,9.45-8.05)>1.8)
const mutate=(i,v)=>openings.map((o,j)=>j===i?{...o,...v}:o)
assert.throws(()=>verify(mutate(2,{mark:'ОК1'})),/разные типы/)
assert.throws(()=>verify(mutate(2,{c:.95})),/опирание/)
const gross=sum(walls.slice(0,5).map(w=>w.t*w.length*3))
const main=openings.filter(o=>o.bearing)
const holes=sum(main.map(o=>o.width*o.height))
const beams=sum(main.map(o=>(o.width+2*o.bearing)*.06))
const blocks=gross-holes*.3-beams
close(blocks,37.716)
close(beams,1.254)
const partitions=sum(walls.slice(5).map(w=>3*w.length))-byMark('ДП1').length*.9*2.1
const F=8.3*12.3, L=24-(12+.15),fall=L*.02
close(L,11.85)
close(fall,.237)
const heat=(.25*(120-17.22-4.2)+17.22+4.2*1.5+F*.4+5+150*.34)*40
close(heat,5800.04)
const loads=[[5.2,5.2],[6.7,6.7],[6.7,5.2],[5.2,6.7],[7.82,7.82],[4.3,4.3]].map(([a,b])=>{
  // Два одинаковых пролёта с консольными свесами по 150 мм. Полосы вдоль Y, включая торцы.
  const e=.15,l=4,m1=-a*e**2/2,m3=-b*e**2/2
  const m2=-(a+b)*l*l/16-(m1+m3)/4
  const left=a*(l/2+e)+(m2-m1)/l,right=b*(l/2+e)+(m2-m3)/l
  const mid=(a+b)*(l+e)-left-right
  close(4*mid+8*right,(l+e)*(a*(l-e)/2+b*(4+(l+e)/2)))
  return [a,b,left,mid,right,m2,m1+(left-a*e)**2/(2*a),m3+(right-b*e)**2/(2*b)].map(round)
})
const rows=[]
function item(name,unit,n,rate,ref){rows.push([name,unit,round(n),rate,ref,Math.round(n*rate*100)/100])}
const base=original.split('| Позиция | Единица')[1].split('\n').slice(2,11).map(s=>s.split('|').slice(1,-1).map(x=>x.trim()))
for(const [i,[name,u,q,p,total]] of base.entries()){
  close(+q.replace(',','.')*p,+total)
  const amount=[10.3,blocks,main.length-1,F,7,2,2,1,1][i]
  item(i===2?'Перемычки типовые':name,u,amount,+p,['КР1','АР1','КР2','КР2','АР1','АР1','АР1','ИС','ИС'][i])
}
close(sum(base.map(r=>+r[4])),1907769)
item('ОК2','шт.',1,51000,'АР1')
item('Перемычка 2200','шт.',1,6600,'КР2')
item('Цоколь из бетона','м³',gross/5,14500,'КР1')
item('Плита покрытия с арматурой','м³',F*.18,25500,'КР2')
item('Пол по грунту, с основанием','м²',86.58,4800,'АР2')
item('Перегородки','м²',partitions,2600,'АР1')
item('ДП1','шт.',3,15000,'АР1')
item('Разработка траншей','м³',(40+12-.9)*.9*.85,1550,'КР1')
item('Утепление и отделка фасадов','м²',2*(8.3+12.3)*3-21.42,4200,'АР3')
item('Отделка внутри, пакет','м²',area,9700,'АР1')
item('Наружный выпуск','м',L,3700,'ГП')
item('Наружный водопровод','м',L,2600,'ГП')
item('Входные площадки и подходы','компл.',1,91000,'ГП')
item('Организация площадки','компл.',1,85000,'ГП')
item('Изучение участка и проект','компл.',1,220000,'ГП')
const total=round(sum(rows.map(r=>r[5])))
close(sum(rows.slice(0,11).map(r=>r[5])),1916253)
close(total,4860107.93)
const revision=original.split('## Ревизия R1')[1]
for(const [v,n] of [[area,2],[partitions,2],[fall,3],[loads[1][2],4],[loads[1][3],4],
  [loads[1][6],3],[loads[2][6],3],[1916253,0]])
  assert.ok(revision.includes(v.toFixed(n).replace('.',',')),'R1: '+v)
const audit=readFileSync(new URL('../audit/d02.md',import.meta.url),'utf8')
const ids=[...audit.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m=>m[1])
assert.deepEqual(ids.sort(),readdirSync(root).sort())
for(const id of ids)assert.ok(read(id+'/SKILL.md').includes('name: '+id+'\n'))
const data={walls,openings,rooms,area:round(area),partitions:round(partitions),loads,rows,total}
if(process.argv.includes('--json'))console.log(JSON.stringify(data))
else console.log('Д02-R1',ids.length,'раздела',data.area,data.partitions,total,loads)
