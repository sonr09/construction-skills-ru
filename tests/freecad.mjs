// Статический контроль комплекта и независимый пересчёт. FreeCAD не запускается.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, dirname, relative, isAbsolute, sep } from 'node:path'

const root = fileURLToPath(new URL('../addons/construction-freecad-bim/', import.meta.url))
const read = f => readFileSync(resolve(root, f),'utf8').replaceAll('\r\n','\n')
const files = readdirSync(root,{recursive:true}).map(f => f.split(sep).join('/')).filter(f => f.endsWith('.md'))
const refs = new Set(['SKILL.md'])
const cases = new Set()
function visit(file) {
  const s = read(file)
  assert.equal((s.match(/^```/gm) || []).length % 2,0,file)
  for (const [,url] of s.matchAll(/\]\(([^)]+)\)/g)) {
    if(url==='https://www.dhondt.de/ccx_2.23.pdf' || url.startsWith('https://github.com/felixkarevo/construction-skills/')) continue
    const [path] = url.split('#')
    const rel = relative(root,resolve(root,dirname(file),path)).split(sep).join('/')
    assert(!isAbsolute(rel) && !rel.startsWith('..') && files.includes(rel),url)
    if(!refs.has(rel)) {refs.add(rel);visit(rel)}
  }
  for(const [,name] of s.matchAll(/^trial\((\w+)\)$/gm)) {
    assert(!cases.has(name) && s.includes('def '+name+'(d):'),name)
    cases.add(name)
  }
}
visit('SKILL.md')
assert.equal(refs.size,files.length)
assert.equal(cases.size,16)
const archive = read('../../archive/construction-freecad-bim.txt')
const audit = read('../../audit/freecad.md')
const ids = s => [...s.matchAll(/^\| (G-\d\d) \|/gm)].map(m=>m[1])
assert.equal(ids(archive).length,35)
assert.deepEqual(ids(audit),ids(archive))
const guide = n => read('references/'+n+'.md')
const check = (name,part) => assert(guide(name).includes(part),'FreeCAD / '+part)
const fmt = (x,k) => x.toFixed(k).replace('.',',')
for(const r of [24,32]) check('parametric',fmt(800+(2*Math.PI-8)*r,3))
for(const [L,B,n] of [[1600,400,4],[2200,600,6],[1800,450,5]]) {
  assert.equal(n,Math.ceil((B-100)/100)+1)
  check('parametric',[L+' × '+B,n,String((B-100)/(n-1)).replace('.',','),(L-120)*n].join(' | '))
}
for(const [L,B,a] of [[6000,4000,30],[7200,4800,35]]) {
  check('parametric',fmt((L+800)*(B+800)*150/Math.cos(a*Math.PI/180)/1e9,6))
}
check('parametric',fmt(2850-5*3000/16,1))
check('coordination',fmt((6000000-Math.PI*85**2)*200/1e9,6))
for(const dz of [60,90]) check('coordination',fmt(Math.hypot(3000,dz),3))
for(const F of [1000,2000]) {
  const u = 400*F/(200000*1600)
  check('verification',F+' | '+fmt(F/1600,F===1000?3:2)+' |')
  check('verification',fmt(u,5)+' | '+fmt(u,5))
}
check('verification','return "stale"')
check('verification','body.Shape.exportBrepToString()')
check('verification','near(value,1000*ref,1e-6)')
check('session',fmt((100*50-Math.PI*100)*10,6))
check('elements','pipe.Shape.Solids[0].CenterOfMass')
check('calculix','assert mesh.FemMesh.NodeCount>0 and mesh.FemMesh.VolumeCount>0')
console.log('FreeCAD. Файлов Markdown',files.length,'практических примеров',cases.size,'замечаний оригинала',ids(audit).length)
