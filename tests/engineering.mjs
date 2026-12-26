// Независимый контроль примеров и связей. Не использует формулы из calculations.mjs.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const root = new URL('../skills/', import.meta.url)
const ids = readdirSync(root).sort()
const read = (id, doc = 'ru') =>
  readFileSync(new URL(id + '/references/' + doc + '.md', root), 'utf8').replace(/\r\n/g, '\n')
const router = 'construction-skills-router'
const transfer = read(router, 'handoffs')
const house = read(router, 'house')
const next = read(router, 'house-02')
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\- _]/gu, '')
    .replace(/ /g, '-')
const edges = []
function endpoint(cell) {
  const parts = cell.match(
    /^\[(.+?)\]\((?:\.\.\/\.\.\/([\w-]+)\/references\/ru\.md|\.\.\/SKILL\.md)#([^)]+)\)$/,
  )
  assert(parts, 'Формат передачи ' + cell)
  const id = parts[2] || router
  assert(ids.includes(id), id)
  const doc =
    id === router
      ? readFileSync(new URL(router + '/SKILL.md', root), 'utf8').replace(/\r\n/g, '\n')
      : read(id)
  assert(doc.includes('# ' + parts[1] + '\n'), 'Имя раздела ' + id)
  assert(
    [...doc.matchAll(/^## (.+)$/gm)].some((m) => slug(m[1]) === parts[3]),
    'Раздел получателя ' + cell,
  )
  return id
}
for (const line of transfer.split('\n').filter((l) => l.startsWith('| ['))) {
  const cells = line.slice(2, -2).split(' | ')
  assert(
    cells.length === 4 && cells[2].length >= 20 && cells[3].length >= 20,
    'Неполная передача ' + line,
  )
  edges.push([endpoint(cells[0]), endpoint(cells[1]), ...cells.slice(2)])
}
assert.equal(ids.length, 34)
assert.equal(edges.length, 59, 'Число передач')
assert.equal(new Set(edges.map((e) => e.slice(0, 2).join('/'))).size, edges.length, 'Повтор пары')
for (const reverse of [false, true]) {
  const visited = new Set([router])
  for (let i = 0; i < ids.length; i++)
    for (const [a, b] of edges) {
      if (visited.has(reverse ? b : a)) visited.add(reverse ? a : b)
    }
  assert.deepEqual(
    ids.filter((id) => !visited.has(id)),
    [],
    'Нет пути между разделом и маршрутизатором',
  )
}
if (process.argv.includes('--tsv')) {
  for (const row of [['Откуда', 'Куда', 'Что передать', 'Проверка у получателя'], ...edges]) {
    assert(row.every((cell) => !/[\r\n\t]|^\s*[=+@-]/.test(cell)))
    process.stdout.write(row.join('\t') + '\n')
  }
}

let verified = 0
function close(actual, expected, eps = 1e-8) {
  assert(
    Number.isFinite(actual) && Math.abs(actual - expected) <= eps + 1e-10,
    'Получено ' + actual + ', ожидалось ' + expected,
  )
  verified++
}
function line(body, key) {
  const found = body.split('\n').filter((l) => l.includes(key))
  assert.equal(found.length, 1, 'Выберите одну строку для ' + key)
  return found[0].replace(/\]\([^)]+\)/g, ']')
}
function match(body, key, value, precision = 0) {
  const n = value.toFixed(precision).replace('.', ',').replace('-', '−')
  const target = line(body, key)
  assert(new RegExp('(?<![0-9,])' + n + '(?![0-9]|,[0-9])').test(target), key + ' / ожидалось ' + n)
  verified++
}
function table(body, key) {
  const head = line(body, key)
  const rows = body.slice(body.indexOf(head)).split('\n\n')[0].split('\n').slice(2)
  assert(rows.length > 0, key)
  return rows.map((l) => l.slice(2, -2).split(' | '))
}
const number = (cell) => Number(cell.trim().replace('−', '-').replace(',', '.'))
const sum = (arr) => arr.reduce((s, n) => s + n, 0)

// План. Поворачиваем четыре вершины, затем ищем размах координат.
{
  const site = read('building-planning-spatial')
  const maxHeight = 12,
    area = 900 * 0.25
  match(read('building-regulations-permits'), 'Местная высота при одинаковой', 12.4 - maxHeight, 1)
  match(read('building-regulations-permits'), 'Площадь по местному регламенту', 232 - area)
  match(site, 'нижняя граница дефицита', 50 - Math.hypot(20, 40), 2)
  for (const row of table(site, 'Угол | Проекция X')) {
    const [deg, x, y, margin] = row
    const angle = (Number(deg.replace('°', '')) * Math.PI) / 180
    const pts = [
      [-5.7, -6],
      [5.7, -6],
      [5.7, 6],
      [-5.7, 6],
    ].map(([u, v]) => [
      u * Math.cos(angle) - v * Math.sin(angle),
      v * Math.cos(angle) + u * Math.sin(angle),
    ])
    const extent = (i) => Math.max(...pts.map((p) => p[i])) - Math.min(...pts.map((p) => p[i]))
    close(extent(0), number(x), 0.0005)
    close(extent(1), number(y), 0.0005)
    close(14 - extent(0), number(margin), 0.0005)
    if (deg === '10°') match(site, 'При центрировании остаётся', (14 - extent(0)) / 2, 3)
  }
  const privateHome = read('accessibility-universal-design')
  match(privateHome, 'геометрическая разность', 850 - 740)
  match(privateHome, 'геометрическая разность', 900 - 850)
  for (const z of [152.82, 152.97])
    match(
      read('construction-drawing-sketching'),
      'Для проверки маршрута перенесите',
      (153.42 - z) / 0.05,
    )
  const stair = read('stairs-vertical-circulation')
  const tread = 630 - (2 * 3000) / 18
  match(stair, 'Прямой марш с 17', 17 * tread, 2)
  match(stair, 'Прямой марш с 17', 8 * tread, 2)
  const size = 2 * (8 - 0.8) * (10 - 0.8)
  match(read('building-typology'), '132,48', size, 2)
  match(read('building-typology'), '132,48', 114 + 10 + 9 - size, 2)
  const simple = read('simple-first-building')
  match(simple, 'доплата 60', 490 - 430)
  match(simple, 'доплата 60', 430 + 95)
}

// Балка с тремя опорами. Единичная сила в середине разрезанной по опоре системы.
// Интегрируем произведение эпюр на основной балке 8 м. Разбиение по границе нагрузки.
function supports(q1, q2) {
  const L = 4
  const P = (q1 + q2) * L
  const right = (L * (q1 * 0.5 + q2 * 1.5)) / 2
  const left = P - right
  const moment = (x) => left * x - (q1 * x * x) / 2 + ((q1 - q2) * Math.max(0, x - L) ** 2) / 2
  const unit = (x) => Math.min(x, 2 * L - x) / 2
  const integral = (f) => sum([0, L].map((a) => (L / 6) * (f(a) + 4 * f(a + L / 2) + f(a + L))))
  const mid = integral((x) => moment(x) * unit(x)) / integral((x) => unit(x) ** 2)
  return { two: [left, right], three: [left - mid / 2, mid, right - mid / 2], P }
}
{
  const load = read('structural-analysis'),
    system = read('structural-systems')
  const cases = table(load, 'Вариант | На левой половине')
  const beams = table(system, 'Случай | q₁ / q₂')
  assert.equal(cases.length, 5, 'Не все схемы снега')
  assert.equal(beams.length, 6, 'Не все схемы опор')
  const inputs = [
    [1.6, 1.6],
    [1.2, 2],
    [2, 1.2],
    [1.6, 0],
    [0, 1.6],
  ]
  for (const [i, [q1, q2]] of inputs.entries()) {
    const [, u, v, l, r] = cases[i]
    close(number(u), q1)
    close(number(v), q2)
    const pair = supports(q1, q2).two
    close(number(l), pair[0])
    close(number(r), pair[1])
  }
  const min = []
  for (const [i, [, qs, a, b, c, total]] of beams.entries()) {
    const [u, v] = qs.split(' / ').map(number)
    const [q1, q2] = i === 0 ? [0, 0] : inputs[i - 1]
    close(u, q1 + 0.6)
    close(v, q2 + 0.6)
    const { three, P } = supports(u, v)
    ;[a, b, c].forEach((actual, j) => close(number(actual), three[j]))
    close(number(total), P)
    close(sum(three), P)
    close(4 * three[1] + 8 * three[2], 8 * u + 24 * v)
    min.push(three[0], three[2])
  }
  close(Math.min(...min), 0.5)
  for (const g of [0.6, 0.3]) {
    const reaction = supports(0.9 * g + 1.4 * 1.6, 0.9 * g).three[2]
    match(system, 'Если снижение веса неблагоприятно', reaction, g === 0.6 ? 2 : 3)
    assert.equal(reaction < 0, g === 0.3)
  }
  // Куст. Восстанавливаем силу и два момента из табличных реакций.
  const soil = read('geotechnics-foundations')
  const piles = table(soil, 'N / 466,50').map((r) => r.map(number))
  close(sum(piles.map((r) => r[2])), 1600)
  close(sum(piles.map((r) => r[1] * r[2])), 240)
  close(sum(piles.map((r) => r[0] * r[2])), 80)
  match(soil, 'Среднее 400 кН проходит', Math.max(...piles.map((r) => r[2])) - 653.1 / 1.4, 2)
  match(read('masonry-construction'), 'случайный эксцентриситет е = 40', 240 * 0.04, 2)
  const modal = table(read('seismic-design'), 'Форма | φ | Γ')
  const modes = modal.map((r) => r[5].split(' и ').map(number))
  close(sum(modal.map((r) => number(r[3]))), 200)
  match(read('seismic-design'), 'Контроль ортогональности', Math.hypot(...modes.map(sum)), 2)
  match(read('seismic-design'), 'Контроль ортогональности', Math.hypot(...modes.map((r) => r[1])), 2)
  const timber = table(read('timber-steel-design'), 'Размер в плоскости изгиба')
  const capacity = timber.map((row) => number(row[5]))
  assert(Math.min(capacity[0], capacity[1]) < 70 && Math.min(capacity[2], capacity[1]) > 70)
}

// Край у отверстия. Интегрируем по участкам длиной 1 мм относительно центра линии.
{
  const rc = read('concrete-detailing')
  const points = []
  for (let i = 0; i < 600; i++) {
    if (i < 100 || i >= 220) points.push([i + 0.5, 0])
    if (i < 400) points.push([0, i + 0.5], [600, i + 0.5])
  }
  close(points.length, 1280)
  const center = [0, 1].map((j) => sum(points.map((p) => p[j])) / points.length)
  close(center[0], 313.125)
  close(center[1], 125)
  const inertia = [0, 1].map((j) =>
    sum(points.map((p) => (p[j] - center[j]) ** 2 + (Number.isInteger(p[j]) ? 0 : 1 / 12))),
  )
  const W = [inertia[0] / center[0], inertia[1] / (400 - center[1])]
  const capacity = W.map((w) => (w * 180) / 1e6)
  match(rc, 'Относительно горизонтальной оси I', capacity[1], 3)
  match(rc, 'Относительно вертикальной оси из', capacity[0], 3)
  const rF = 200000 / (points.length * 180)
  const rM = sum([300, 200].map((p, i) => (200 * Math.abs(p - center[i])) / 1000 / capacity[i]))
  assert(rF < 1 && rM > 0.5 * rF)
  match(rc, 'Итог по этой схеме', rF + Math.min(rM, 0.5 * rF), 4)
  const [d, , raw, minimum] = table(rc, 'd, мм | Базовая длина')[0].map(number)
  close(raw, Math.ceil((d * 435 * 0.8) / (4 * 2.625)))
  close(minimum, Math.max(200, d * 15, raw, Math.ceil((0.3 * d * 435) / (4 * 2.625))))
  const series = [31, 29, 30]
  match(read('building-materials'), 'Для пробы А свяжите', (sum(series) - Math.min(...series)) / 2, 1)
}

// Тепло, воздух, вода, электричество. Сравнение при одном режиме работы.
{
  const envelope = read('building-physics-thermal-moisture')
  const flat = 100 / sum([0.115, 0.015 / 0.75, 0.3 / 0.15, 0.08 / 0.04, 0.043])
  match(envelope, 'непрозрачного фрагмента H', flat + 40 * 0.12 + 20 * 0.02, 2)
  match(envelope, 'непрозрачного фрагмента H', flat * 45)
  match(envelope, 'Сложите сопротивления до указанной', 0.0012 * (1200 - 300), 2)
  const windowLine = line(read('openings-windows-doors'), 'В блоке 1,50')
  const [width, height, gw, gh] = [...windowLine.matchAll(/(\d+,\d+) × (\d+,\d+) м/g)].flatMap((m) =>
    m.slice(1).map(number),
  )
  assert(gw < width && gh < height, 'Остекление выходит за раму')
  const glass = gw * gh,
    area = width * height
  const edge = 2 * (gw + gh)
  const h = glass + 1.4 * (area - glass) + edge * 0.04
  const checkWindow = (re, x, prec) => {
    const found = windowLine.match(re)
    assert(found, 'Нет параметра окна ' + re)
    close(number(found[1]), x, 0.5 * 10 ** -prec)
  }
  checkWindow(/Ag = ([\d,]+) м²/, glass, 2)
  checkWindow(/Af = ([\d,]+) м²/, area - glass, 2)
  checkWindow(/Lg = .*? = ([\d,]+) м/, edge, 2)
  checkWindow(/H = ([\d,]+) Вт/, h, 4)
  checkWindow(/Uбл = ([\d,]+)\//, h, 4)
  checkWindow(/Uбл = [^≈]+≈ ([\d,]+) Вт/, h / area, 3)
  checkWindow(/R ≈ ([\d,]+) м²/, area / h, 3)
  // При исходных площади и периметре длинная сторона выходит за габарит.
  const semi = 5.2 / 2
  assert((semi + Math.sqrt(semi ** 2 - 4 * glass)) / 2 > 1.5)
  const noise = read('building-acoustics')
  for (const [wall, door] of [
    [50, 25],
    [50, 35],
    [60, 25],
  ]) {
    const ratio = (10 / 12) * 10 ** (-wall / 10) + (2 / 12) * 10 ** (-door / 10)
    match(noise, 'Рост изоляции глухой', -10 * Math.log10(ratio), 2)
  }
  const hvac = read('building-services-tga')
  const volume = (14 * 2 + 28) * 2.7
  match(hvac, 'Две спальни', volume - (60 + 50 + 25), 1)
  match(hvac, 'Две спальни', 100 + 50 + 25 - volume, 1)
  const air = (1.2 * volume * 40) / 3600
  match(hvac, 'Для полного притока', air, 3)
  match(hvac, 'Для полного притока', air * (1 - 0.7), 4)
  const tank = table(hvac, 'Q, м³/сут | По кратности')
  for (const extra of [300, 0]) {
    const flow = (5 * 180 + extra) / 1000
    const row = tank.find((r) => number(r[0]) === flow)
    close(number(row[2]), Math.max(3 * flow, 2.4))
    close(sum(row[4].split(' + ').map(number)), number(row[2]))
  }
  for (const depth of [0.2, 0.3]) {
    const surface = Math.PI * 0.75 * (0.75 + 2 * depth)
    match(hvac, 'Для колодца в песчаном грунте', surface, 3)
    match(hvac, 'Для колодца в песчаном грунте', surface * 90 * 1.2, 1)
  }
  const roof = read('roofing-waterproofing')
  const points = table(roof, 'Уровень от входа').map((r) => r.map(number))
  for (const [, single, double, overflow, remaining] of points) {
    close(Math.min(7, single * 2), double)
    close(single + overflow, remaining)
  }
  const interpolate = (h) => {
    const [lo, hi] = points.slice(1, 3)
    return lo[4] + ((h - lo[0]) * (hi[4] - lo[4])) / (hi[0] - lo[0])
  }
  let low = 50,
    high = 70
  for (let i = 0; i < 48; i++) {
    const h = (low + high) / 2
    if (interpolate(h) < 6) low = h
    else high = h
  }
  match(roof, 'нормальный режим даёт', high, 1)
  match(roof, 'нормальный режим даёт', 6 - interpolate(65), 3)
  const power = read('electrical-installations')
  for (const [key, z] of [
    ['Конец линии, минимум петли', Math.hypot(1.2, 0.35)],
    ['Та же линия при росте', 1.5],
  ]) {
    const fault = (0.95 * 230) / z
    match(power, key, fault, 1)
    assert.equal(fault >= 160, z < 1.5)
  }
  const fire = read('fire-protection-building')
  const limits = table(fire, 'Степень огнестойкости и класс')
  close(number(limits[0][2]) - 7.6, 0.4)
  match(fire, 'Пределы в таблице условные', 45 - Math.min(70, 55, 42))
}

// Перенос изменения Д01. Различаем марки, объём до и после замещения и две цены.
{
  const change = table(house, 'Величина | И-01')
  const difference = (i) => number(change[i][2]) - number(change[i][1])
  const area = difference(1)
  close(area, (1.5 - 1.2) * 1.4)
  const concrete = (difference(4) / 1000) * 0.2 * 0.3
  close(-difference(3), area * 0.3)
  match(house, 'Разность 0,126', concrete, 3)
  match(house, 'Разность 0,126', concrete - difference(3), 3)
  const reviewed = read('bim-management')
  for (const [h, one] of [
    [1.4, area],
    [1.5, 0.45],
  ]) {
    close(one, 0.3 * h)
    match(reviewed, 'Следующая матрица относится', one, 2)
    match(reviewed, 'Следующая матрица относится', one * 0.3, 3)
  }
  const overlaps = (a, b, c, d) => Math.min(b, d) > Math.max(a, c)
  for (const i of [1, 2]) {
    const length = number(change[4][i])
    const clash =
      overlaps(3000 - length / 2, 3000 + length / 2, 3860 - 40, 3860 + 40) &&
      overlaps(2300, 2500, 2400 - 40, 2400 + 40)
    assert.equal(clash, i === 2)
  }
  const trim = read('construction-detailing')
  const gaps = []
  for (const opening of [1492, 1508])
    for (const block of [1457, 1463])
      for (const shift of [-4, 4]) gaps.push((opening - block) / 2 + shift)
  for (const v of [Math.min(...gaps), Math.max(...gaps)])
    match(trim, 'Если перенести эти допуски', v, 1)
  const wall = table(read('ifc-bim-authoring'), 'Свойство Qto_WallBaseQuantities')
  const quantity = (i) => number(wall[i][1].split(' ')[0])
  close((quantity(0) - quantity(1)) * 0.3, quantity(2) - quantity(3))
  match(read('ifc-model-validation'), 'Если приёмник вывел', quantity(3) - 1.2 * 1.5 * 0.3, 2)
  // Вычисляем объём по непересекающимся полосам вокруг обоих вырезов.
  const netArea = 6 * 3 - (1.2 - 0.2) * 1.4 - 0.2 * (1.4 + 0.8 - 0.4) - (0.6 - 0.2) * 0.8
  match(read('construction-bim'), 'Общее место вырезов', netArea * 0.3 + (4 - 0.3) * 3 * 0.2, 3)
  const work = 86.4 - area,
    pricing = read('cost-management-ru')
  for (const index of [1.25, 1.3]) {
    const amount = (work / 100) * (40 * 600 + 5 * 1000 * index + 110 * 800)
    match(pricing, 'на этой условной расценке', amount, 2)
  }
  match(house, 'Известная часть изменения', 58000 - 42000 + 6000 - 2400 * area)
  const barMass = (2 * (41 * 9.9 + 51 * 7.9) * 0.888) / 1000
  match(pricing, 'Масса 1617,6', barMass * 1000, 2)
  match(read('construction-scheduling-site'), 'В таблице 1,44', (barMass * 40) / (3 * 8), 6)
}

// Д02. Независимый обмер полосами. Сначала сравниваем отдельные количества, затем сумму.
{
  const distance = Math.hypot(16 - (12 + 0.15), 20 - (19 + 0.15))
  match(next, 'для пары дома и отдельно стоящей бани', 8 - distance, 2)
  const openings = table(next, 'Группа | Число')
  const packages = table(next, 'Позиция | Единица')
  const compact = (width) => {
    const walls = (2 * 8.3 + 3 * 11.7) * 3 * 0.3
    const count = [7, 1, 2, 2],
      sizes = [1.5, width, 1, 0.9],
      heights = [1.4, 1.4, 2.1, 2.1]
    const holes = sum(count.map((n, i) => n * sizes[i] * heights[i]))
    const lintels = sum(count.map((n, i) => n * (sizes[i] + 0.4) * 0.2 * 0.3))
    const blocks = walls - holes * 0.3 - lintels
    const strips = (2 * 8.5 + 3 * 11.5) * 0.5 * 0.4
    const force = 2 * 4 * 12 * 6 + blocks * 16 + (strips + lintels) * 25
    const windows = 7 * 1.5 * 1.4 + width * 1.4
    const H =
      0.25 * (2 * (8 + 12) * 3 - windows - 4.2) +
      windows +
      1.5 * 4.2 +
      8.3 * 12.3 * 0.4 +
      5 +
      0.34 * 150
    return { holes, lintels, blocks, strips, force, H }
  }
  const base = compact(1.5),
    revised = compact(1.8)
  // Сверяем строки с заданием, даже если взаимные ошибки не изменили итог.
  for (const [i, [mark, count, width, height]] of [
    ['ОК1', 8, 1.5, 1.4], ['ДН1', 2, 1, 2.1], ['ДВ1', 2, 0.9, 2.1],
  ].entries()) {
    const [name, qty, length, area, volume] = openings[i]
    assert.equal(name, mark)
    close(number(qty), count)
    close(number(length), width + 0.4)
    close(number(area), count * width * height)
    close(number(volume), count * (width + 0.4) * 0.2 * 0.3)
    assert.equal(packages[i + 4][0], mark)
    close(number(packages[i + 4][2]), count)
  }
  for (const [, , qty, rate, amount] of packages)
    close(number(amount), number(qty) * number(rate))
  close(number(packages[2][2]), 12)
  close(number(packages[3][2]), 8.3 * 12.3)
  close(base.holes, number(openings[3][3]))
  close(base.lintels, number(openings[3][4]))
  close(base.strips, number(packages[0][2]))
  close(base.blocks, number(packages[1][2]))
  match(next, 'Контроль по зданию', base.force, 2)
  match(next, 'Общая мощность', base.H * 40, 2)
  const cost = sum(packages.map((r) => number(r[2]) * number(r[3])))
  match(next, 'Итого по девяти', cost)
  match(next, 'Итого по девяти', cost + base.lintels * 14000 - 42000)
  for (const [n, p] of [
    [revised.holes, 2],
    [revised.lintels, 3],
    [revised.blocks, 3],
  ])
    match(transfer, 'Модель и обмер', n, p)
  match(transfer, 'Вес и основание', revised.force, 3)
  match(transfer, 'Вес и основание', revised.force - base.force, 3)
  match(transfer, 'Тепло и сети', revised.H * 40, 2)
  match(transfer, 'Тепло и сети', (revised.H * 40 * 3600) / 4180 / 20, 2)
  match(transfer, 'Смета и график', (revised.blocks - base.blocks) * number(packages[1][3]))
  match(transfer, 'Смета и график', revised.blocks / 6, 3)
  close(Math.ceil(revised.blocks / 6), 7)
}

// Обследование, временная опора и повторное использование.
{
  const budget = table(read('building-renovation-refurbishment'), 'Сценарий | Формула')
  close(number(budget[1][2]) - number(budget[0][2]), 15 * 2400)
  const left = (60 * (2.4 - 0.9)) / 2.4 + (2 * 2.4) / 2
  match(read('existing-structures-retrofit'), 'При площади контакта слева', left / 0.12, 1)
  // Вырез в нижнем углу. Два непересекающихся прямоугольника.
  const pieces = [
    [60, 60, 30],
    [100, 140, 130],
  ]
  const area = sum(pieces.map(([w, h]) => w * h)),
    y = sum(pieces.map(([w, h, y]) => w * h * y)) / area
  const I = sum(pieces.map(([w, h, c]) => w * h * ((h * h) / 12 + (c - y) ** 2)))
  match(read('timber-building-renovation'), 'Центр остатка по y', I / 1e6, 3)
  const impacts = table(read('sustainable-construction'), 'Фактор, кг CO₂-экв.')
  for (const [, factor, rate, pct, , net, carbon] of impacts) {
    const increase = number(pct.split(' ')[0]) / 100
    let cash = 0
    for (let t = 15; t > 0; t--)
      cash = (cash + 400 * number(rate) * (1 + increase) ** (t - 1) - (t === 10 ? 6000 : 0)) / 1.05
    close(Math.round(cash - 25000), number(net))
    close(15 * 400 * number(factor) - 1600, number(carbon))
  }
}
console.error(
  'Проверено разделов ' +
    ids.length +
    ', направленных передач ' +
    edges.length +
    ', числовых сопоставлений ' +
    verified +
    '.',
)
