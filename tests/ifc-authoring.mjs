// Проверка локального сервера IfcOpenShell по stdio. Только изолированные учебные файлы.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const exe = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'ifcmcp'
const env = { ...process.env, PYTHONUTF8: '1' }
if (process.platform === 'win32' && env.IFC_CAIRO_BIN) {
  const key = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH'
  env[key] = [env[key], env.IFC_CAIRO_BIN].filter(Boolean).join(';')
}
const used = new Set()
const work = mkdtempSync(join(tmpdir(), 'ifc-mcp-audit-'))
let seq = 0,
  calls = 0
const waits = new Map()
const child = spawn(exe, [], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env })
let stderr = ''
child.stderr.on('data', (x) => {
  stderr = (stderr + String(x)).slice(-900)
})
const send = (m) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n')
createInterface({ input: child.stdout }).on('line', (line) => {
  if (!line.startsWith('{')) return
  const msg = JSON.parse(line)
  if (waits.has(msg.id)) waits.get(msg.id)(msg)
})
function stop(reason) {
  for (const done of waits.values()) done({ error: { message: String(reason) } })
}
child.on('error', stop)
child.stdin.on('error', stop)
child.on('exit', (code) => stop('MCP exit ' + code + ' ' + stderr))
function rpc(method, params) {
  return new Promise((ok, fail) => {
    const id = ++seq
    const timer = setTimeout(() => {
      waits.delete(id)
      fail(Error('MCP timeout ' + method))
    }, 60000)
    waits.set(id, (r) => {
      clearTimeout(timer)
      waits.delete(id)
      r.error ? fail(Error(JSON.stringify(r.error))) : ok(r.result)
    })
    send({ id, method, params })
  })
}
async function call(name, args = {}) {
  calls++
  used.add(name)
  const r = await rpc('tools/call', { name, arguments: args })
  if (r.isError)
    throw Error(name + ' ' + JSON.stringify(args).slice(0, 240) + ' ' + r.content[0]?.text?.slice(0, 560))
  const items = r.content.map((x) => {
    if (x.type === 'image') return Buffer.from(x.data, 'base64')
    try {
      return JSON.parse(x.text)
    } catch {
      return x.text
    }
  })
  return items.length === 1 ? items[0] : items
}
async function begin() {
  await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'ifc-audit', version: '1.0' },
  })
  send({ method: 'notifications/initialized' })
  const { tools } = await rpc('tools/list', {})
  console.log('tools', tools.length)
  return tools
}
async function edit(function_path, params = {}) {
  // В ifcedit словари кодируются отдельно. Матрицы остаются массивами.
  params = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v?.constructor === Object ? JSON.stringify(v) : v]),
  )
  const r = await call('ifc_edit', { function_path, params: JSON.stringify(params) })
  if (!r.ok) throw Error(function_path + ' ' + JSON.stringify(r).slice(0, 500))
  return r.result
}
const id = (o) => {
  assert(o?.id > 0, JSON.stringify(o))
  return String(o.id)
}
const entity = (ifc_class, name) => edit('root.create_entity', { ifc_class, name })
const put = (o, x = 0, y = 0, z = 0) =>
  edit('geometry.edit_object_placement', {
    product: id(o),
    matrix: [
      [1, 0, 0, x],
      [0, 1, 0, y],
      [0, 0, 1, z],
      [0, 0, 0, 1],
    ],
  })

const arc = join(work, 'Архитектура.ifc'),
  mep = join(work, 'Сети.ifc'),
  out = join(work, 'Сборка.ifc')
const save = (path) => call('ifc_save', { path })
const open = (path) => call('ifc_load', { path })
const attrs = (o, attributes) => edit('attribute.edit_attributes', { product: id(o), attributes })
const contain = (o, s) => edit('spatial.assign_container', { products: id(o), relating_structure: id(s) })
const assign = (o, r) => edit('geometry.assign_representation', { product: id(o), representation: id(r) })
async function shape(method, params) {
  const r = await call('ifc_shape', { method, params: JSON.stringify(params) })
  assert(r.ok, JSON.stringify(r))
  return r.result
}
const geo = {
  Eastings: 500000.25,
  Northings: 6200000.5,
  OrthogonalHeight: 150.25,
  XAxisAbscissa: 0.8,
  XAxisOrdinate: 0.6,
  Scale: 1,
}
async function base(name) {
  await call('ifc_new', { schema: 'IFC4' })
  const project = await entity('IfcProject', name)
  const units = []
  for (const unit_type of ['LENGTHUNIT', 'AREAUNIT', 'VOLUMEUNIT'])
    units.push(id(await edit('unit.add_si_unit', { unit_type })))
  await edit('unit.assign_unit', { units: units.join(',') })
  const model = await edit('context.add_context', { context_type: 'Model' })
  const body = await edit('context.add_context', {
    context_type: 'Model',
    context_identifier: 'Body',
    target_view: 'MODEL_VIEW',
    parent: id(model),
  })
  let parent = project
  for (const [cls, label] of [
    ['IfcSite', 'Site'],
    ['IfcBuilding', 'B'],
    ['IfcBuildingStorey', 'L0'],
  ]) {
    const obj = await entity(cls, label)
    await edit('aggregate.assign_object', { products: id(obj), relating_object: id(parent) })
    await put(obj)
    parent = obj
  }
  await attrs(parent, { Elevation: 0 })
  await edit('georeference.add_georeferencing')
  await edit('georeference.edit_georeferencing', {
    projected_crs: { Name: 'EPSG:32637' },
    coordinate_operation: geo,
  })
  return { body, level: parent }
}

async function architecture() {
  const { level, body } = await base('АР')
  const wall = await entity('IfcWall', 'W1')
  const wt = await entity('IfcWallType', 'WT300')
  const ms = await edit('material.add_material_set', { name: '300', set_type: 'IfcMaterialLayerSet' })
  for (const [name, LayerThickness] of [
    ['Core', 0.2],
    ['Skin', 0.1],
  ]) {
    const material = await edit('material.add_material', { name })
    const layer = await edit('material.add_layer', { layer_set: id(ms), material: id(material) })
    await edit('material.edit_layer', { layer: id(layer), attributes: { LayerThickness } })
  }
  await edit('material.assign_material', { products: id(wt), type: 'IfcMaterialLayerSet', material: id(ms) })
  await edit('type.assign_type', { related_objects: id(wall), relating_type: id(wt) })
  const p = await edit('pset.add_pset', { product: id(wall), name: 'Pset_WallCommon' })
  await edit('pset.edit_pset', { pset: id(p), properties: { IsExternal: true } })
  const opening = await entity('IfcOpeningElement', 'O1'),
    window = await entity('IfcWindow', 'F1')
  await attrs(window, { OverallWidth: 1.2, OverallHeight: 1.5 })
  for (const [obj, length, thickness, height, x, y, z] of [
    [wall, 6, 0.3, 3, 0, 0, 0],
    [opening, 1.2, 0.4, 1.5, 1, -0.05, 0.9],
    [window, 1.2, 0.1, 1.5, 1, 0.1, 0.9],
  ]) {
    if (obj !== opening) await contain(obj, level)
    const rep = await edit('geometry.add_wall_representation', {
      context: id(body),
      length,
      thickness,
      height,
    })
    await assign(obj, rep)
    await put(obj, x, y, z)
  }
  await edit('feature.add_feature', { feature: id(opening), element: id(wall) })
  await edit('feature.add_filling', { opening: id(opening), element: id(window) })
  const slab = await entity('IfcSlab', 'S1')
  await contain(slab, level)
  const curve = await shape('polyline', {
    points: [
      [0, 0],
      [6, 0],
      [6, 4],
      [0, 4],
    ],
    closed: true,
  })
  const profile = await shape('profile', { outer_curve: curve.id })
  await assign(
    slab,
    await edit('geometry.add_profile_representation', {
      context: id(body),
      profile: id(profile),
      depth: 0.2,
    }),
  )
  await put(slab, 0, 0, -0.2)
  await quantify()
  await save(arc)
  return wall
}

const connect = (a, b) => edit('system.connect_port', { port1: id(a), port2: id(b), direction: 'SOURCE' })
async function services() {
  const { level, body } = await base('ВК')
  const pipes = [],
    ports = []
  for (let i = 0; i < 2; i++) {
    const pipe = await entity('IfcPipeSegment', 'P' + (i + 1))
    pipes.push(pipe)
    await attrs(pipe, { PredefinedType: 'RIGIDSEGMENT' })
    await contain(pipe, level)
    const outer = await shape('circle', { radius: 0.05 }),
      inner = await shape('circle', { radius: 0.045 })
    const profile = await shape('profile', { outer_curve: outer.id, inner_curves: [inner.id] })
    await assign(
      pipe,
      await edit('geometry.add_profile_representation', {
        context: id(body),
        profile: id(profile),
        depth: 1.5,
      }),
    )
    await put(pipe, 4, 2, 1.5 * i)
    for (let j = 0; j < 2; j++) {
      const port = await edit('system.add_port', { element: id(pipe) })
      ports.push(port)
      await attrs(port, {
        Name: 'P' + (i + 1) + (j ? '-OUT' : '-IN'),
        FlowDirection: j ? 'SOURCE' : 'SINK',
        PredefinedType: 'PIPE',
        SystemType: 'DOMESTICCOLDWATER',
      })
      await put(port, 4, 2, 1.5 * (i + j))
    }
  }
  await connect(ports[1], ports[2])
  const sys = await edit('system.add_system', { ifc_class: 'IfcDistributionSystem' })
  await attrs(sys, { Name: 'CW', PredefinedType: 'DOMESTICCOLDWATER' })
  await edit('system.assign_system', { products: pipes.map(id).join(','), system: id(sys) })
  await save(mep)
  return pipes
}

const info = (o) => call('ifc_info', { element_id: o.id })
const get = async (query) => [await call('ifc_select', { query })].flat()
async function one(query) {
  const a = await get(query)
  assert.equal(a.length, 1, query)
  return a[0]
}

const guid = async (o) => (await info(o)).attributes.GlobalId
const near = (x, y, tol = 1e-8) => assert(Math.abs(x - y) < tol, x + ' != ' + y)
const point = (o) => o.placement.slice(0, 3).map((row) => row[3])
async function signature() {
  const { schema } = await call('ifc_summary')
  const map = (await info(await one('IfcMapConversion'))).attributes
  const crs = (await info(await one('IfcProjectedCRS'))).attributes
  const skeleton = []
  for (const q of ['IfcSite', 'IfcBuilding', 'IfcBuildingStorey']) {
    const s = await info(await one(q))
    skeleton.push([s.attributes.Name, s.attributes.Elevation, s.placement])
  }
  const units = []
  for (const u of (await info(await one('IfcUnitAssignment'))).attributes.Units) {
    const a = (await info(u)).attributes
    units.push([a.UnitType, a.Prefix, a.Name].join('/'))
  }
  return {
    schema,
    units: units.sort(),
    skeleton,
    crs: crs.Name,
    map: Object.fromEntries(Object.keys(geo).map((k) => [k, map[k]])),
  }
}
async function validate() {
  const r = await call('ifc_validate', { express_rules: true })
  assert(r.valid && r.issues.length === 0, JSON.stringify(r.issues).slice(0, 400))
}
async function checkArc() {
  const wall = await one('IfcWall'),
    w = await info(wall)
  assert.equal(w.element_type.name, 'WT300')
  assert.equal(w.material.type, 'IfcMaterialLayerSetUsage')
  assert.equal(w.container.name, 'L0')
  assert.equal(w.property_sets.Pset_WallCommon.IsExternal, true)
  const q = w.property_sets.Qto_WallBaseQuantities
  near(q.GrossVolume, 6 * 3 * 0.3)
  near(q.NetVolume, (6 * 3 - 1.2 * 1.5) * 0.3)
  near(q.NetSideArea, 16.2)
  let t = 0
  for (const l of await get('IfcMaterialLayer')) t += (await info(l)).attributes.LayerThickness
  near(t, q.Width)
  const cut = (await info(await one('IfcRelVoidsElement'))).attributes
  const fill = (await info(await one('IfcRelFillsElement'))).attributes
  assert.equal(cut.RelatingBuildingElement.id, wall.id)
  assert.equal(cut.RelatedOpeningElement.id, fill.RelatingOpeningElement.id)
  assert.equal(fill.RelatedBuildingElement.id, (await one('IfcWindow')).id)
  assert((await info(await one('IfcSlab'))).attributes.Representation)
  return w.attributes.GlobalId
}
async function checkJoint(a, b) {
  const u = await info(a),
    v = await info(b)
  assert.equal(u.attributes.FlowDirection, 'SOURCE')
  assert.equal(v.attributes.FlowDirection, 'SINK')
  const d = Math.hypot(...point(u).map((x, i) => x - point(v)[i]))
  assert(d < 1e-6, 'gap ' + d)
}
async function network() {
  const rel = (await info(await one('IfcRelConnectsPorts'))).attributes
  await checkJoint(rel.RelatingPort, rel.RelatedPort)
  const s = (await info(await one('IfcDistributionSystem'))).attributes
  const g = (await info(await one('IfcRelAssignsToGroup'))).attributes
  assert.equal(await guid(g.RelatingGroup), s.GlobalId)
  const members = []
  for (const p of g.RelatedObjects) {
    const obj = await info(p)
    assert.equal(obj.container?.name, 'L0')
    assert(obj.attributes.Representation)
    members.push([obj.attributes.GlobalId, point(obj).map((x) => +x.toFixed(7))])
  }
  const ports = {}
  for (const r of await get('IfcRelNests')) {
    const n = (await info(r)).attributes
    const host = await guid(n.RelatingObject)
    for (const o of n.RelatedObjects) {
      const p = await info(o)
      ports[p.attributes.GlobalId] = [
        host,
        p.attributes.Name,
        p.attributes.FlowDirection,
        point(p).map((x) => +x.toFixed(7)),
      ]
    }
  }
  assert.equal(Object.keys(ports).length, 4)
  assert.equal(members.length, 2)
  assert.equal(s.PredefinedType, 'DOMESTICCOLDWATER')
  const from = await guid(rel.RelatingPort),
    to = await guid(rel.RelatedPort)
  assert.equal(ports[from][1], 'P1-OUT')
  assert.equal(ports[to][1], 'P2-IN')
  assert.notEqual(ports[from][0], ports[to][0])
  for (const [host, pos] of members) {
    assert.deepEqual(pos.slice(0, 2), [4, 2])
    const ends = Object.values(ports)
      .filter(([owner]) => owner === host)
      .sort((a, b) => a[3][2] - b[3][2])
    assert.equal(ends.length, 2)
    assert.deepEqual(ends[0][3], pos)
    assert.deepEqual(ends[1][3], [4, 2, pos[2] + 1.5])
    assert.deepEqual(
      ends.map((p) => p[2]),
      ['SINK', 'SOURCE'],
    )
  }
  return {
    ports,
    members: members.sort(),
    from,
    to,
    system: { GlobalId: s.GlobalId, Name: s.Name, PredefinedType: s.PredefinedType },
  }
}
async function merge(src, pipes) {
  const level = await one('IfcBuildingStorey')
  const imported = new Map(),
    ports = new Map()
  for (const p of pipes) {
    const x = await edit('project.append_asset', { library: mep, element: id(p) })
    imported.set(await guid(x), x)
    await contain(x, level)
  }
  for (const p of await get('IfcDistributionPort')) ports.set(await guid(p), p)
  assert.equal(ports.size, 4)
  // Перенос объектов через append_asset теряет межобъектные связи в 0.9.0.
  const types = (await call('ifc_summary')).types
  if (!types.IfcRelConnectsPorts) await connect(ports.get(src.from), ports.get(src.to))
  if (!types.IfcDistributionSystem) {
    const s = await edit('system.add_system', { ifc_class: 'IfcDistributionSystem' })
    await attrs(s, src.system)
    await edit('system.assign_system', {
      products: src.members.map(([key]) => id(imported.get(key))).join(','),
      system: id(s),
    })
  }
  console.log(
    'before repair: joints',
    types.IfcRelConnectsPorts ?? 0,
    'systems',
    types.IfcDistributionSystem ?? 0,
  )
  assert.deepEqual(await network(), src)
}

async function verifyFrame() {
  const ref = await signature()
  assert.equal(ref.schema, 'IFC4')
  assert.deepEqual(ref.units, ['AREAUNIT//SQUARE_METRE', 'LENGTHUNIT//METRE', 'VOLUMEUNIT//CUBIC_METRE'])
  assert.equal(ref.crs, 'EPSG:32637')
  const {
    Eastings: E,
    Northings: N,
    OrthogonalHeight: H,
    XAxisAbscissa: a,
    XAxisOrdinate: b,
    Scale: s,
  } = ref.map
  near(a * a + b * b, 1)
  const [e, n, h] = [E + s * (10 * a - 5 * b), N + s * (10 * b + 5 * a), H + 3 * s]
  near(e, 500005.25)
  near(n, 6200010.5)
  near(h, 153.25)
  near(((e - E) * a + (n - N) * b) / s, 10)
  near((-(e - E) * b + (n - N) * a) / s, 5)
  near((h - H) / s, 3)
  return ref
}
async function unique() {
  const ids = new Set()
  for (const x of await get('IfcRoot')) {
    const key = await guid(x)
    assert(key && !ids.has(key), 'duplicate ' + key)
    ids.add(key)
  }
  assert(ids.size > 10)
}
async function quantify() {
  const selected = await get('IfcWall')
  const r = await call('ifc_quantify', { selector: 'IfcWall', rule: 'IFC4QtoBaseQuantities' })
  assert(r.ok && r.elements_quantified === selected.length, 'incomplete Qto')
}

async function inspect() {
  const wall = await one('IfcWall')
  const args = { element_id: wall.id }
  assert.equal((await call('ifc_tree')).type, 'IfcProject')
  assert.equal((await call('ifc_relations', args)).hierarchy.parent.name, 'L0')
  assert.equal((await call('ifc_contexts')).length, 2)
  assert.deepEqual(
    (await call('ifc_materials'))
      .filter((x) => x.type === 'IfcMaterial')
      .map((x) => x.name)
      .sort(),
    ['Core', 'Skin'],
  )
  assert.equal((await call('ifc_docs', { function_path: 'project.append_asset' })).function, 'append_asset')
  assert((await call('ifc_list', { module: 'unit' })).some((x) => x.name === 'assign_unit'))
  assert((await call('ifc_schema', { entity_type: 'IfcDistributionPort' })).attributes.FlowDirection)
  assert((await call('ifc_shape_list')).some((x) => x.method === 'profile'))
  assert.equal((await call('ifc_shape_docs', { method: 'circle' })).method, 'circle')
  for (const name of ['ifc_schedule', 'ifc_cost']) assert.deepEqual(await call(name), [])
  assert.equal((await call('ifc_clash', args)).pass, true)
  if (process.argv.includes('--views')) {
    for (const [name, view] of [
      ['ifc_plot', 'floorplan'],
      ['ifc_plot', 'section'],
      ['ifc_render', 'iso'],
    ]) {
      const output_path = join(work, view + '.png')
      const png = await call(name, { view, output_path })
      assert.deepEqual(png, readFileSync(output_path))
      assert(Buffer.isBuffer(png) && png.length > 1024 && png.readUInt32BE(0) === 0x89504e47, view)
      console.log(view, png.length)
    }
  }
  // Отрицательный контроль в памяти. Сохранённая сборка остаётся неизменной.
  const p = (await get('IfcPipeSegment'))[0]
  await put(p, 3, 0.01, 0.3)
  const clash = await call('ifc_clash', args)
  assert.equal(clash.pass, false)
  assert(
    clash.checks.intersection.clashes.some((c) => c.element.id === p.id),
    'wrong clash participant',
  )
  assert(
    (await call('ifc_clash', { element_id: p.id })).checks.intersection.clashes.some(
      (c) => c.element.id === wall.id,
    ),
  )
}

try {
  const tools = await begin()
  await architecture()
  await open(arc)
  await validate()
  const ref = await verifyFrame()
  const w = await checkArc()
  const arcData = readFileSync(arc)
  // Подмены проверяются в памяти, для сборки читаются сохранённые исходники.
  await entity('IfcWall', 'no Body')
  await assert.rejects(quantify, /incomplete Qto/)
  await attrs(await one('IfcWindow'), { GlobalId: w })
  await assert.rejects(unique, /duplicate/)
  await services()
  await open(mep)
  await validate()
  const mepData = readFileSync(mep)
  const src = await network()
  const pipes = await get('IfcPipeSegment')
  assert.deepEqual(await verifyFrame(), ref)
  const link = (await info(await one('IfcRelConnectsPorts'))).attributes
  await put(link.RelatedPort, 4, 2, 1.51)
  await assert.rejects(network, /gap/)
  await edit('georeference.edit_georeferencing', { coordinate_operation: { Eastings: geo.Eastings + 1 } })
  await assert.rejects(verifyFrame, /!=/)
  await open(arc)
  assert.deepEqual(await verifyFrame(), ref)
  assert.deepEqual(readFileSync(mep), mepData)
  await merge(src, pipes)
  await save(out)
  await call('ifc_reset')
  await open(out)
  await validate()
  await unique()
  assert.deepEqual(await verifyFrame(), ref)
  assert.equal(await checkArc(), w)
  assert.deepEqual(await network(), src)
  await inspect()
  assert.deepEqual(readFileSync(arc), arcData)
  assert.deepEqual(readFileSync(mep), mepData)
  for (const name of used) assert(tools.some((t) => t.name === name))
  console.log('OK', calls, 'MCP calls,', used.size, 'tools, IFC4, ARC + MEP, 5 negative controls')
} finally {
  child.stdin.end()
  const t = setTimeout(() => child.kill(), 5000)
  t.unref()
  if (child.exitCode === null && child.pid) await new Promise((ok) => child.once('close', ok))
  clearTimeout(t)
  rmSync(work, { force: true, recursive: true })
}
