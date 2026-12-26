// Сравнение напечатанных результатов с независимым пересчётом.
// Десятичная запятая и точность округления взяты из самих таблиц.
import assert from 'node:assert/strict'
import './ids-precision.mjs'
import { readFileSync } from 'node:fs'

const doc = (file) =>
  readFileSync(new URL('../skills/' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const read = (id) => doc(id + '/references/ru.md')
const h = doc('construction-skills-router/references/house.md')
const house = doc('construction-skills-router/references/house-02.md')
const m = read('masonry-construction')
const p = read('building-planning-spatial')
let tested = 0,
  group = ''
function rows(src, heading, expected) {
  group = heading
  const i = src.indexOf('| ' + heading)
  assert(i >= 0, heading)
  const data = src
    .slice(i)
    .split('\n\n')[0]
    .split('\n')
    .slice(2)
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((v) =>
          v
            .trim()
            .replace(/(?<=\d),(?=\d)/g, '.')
            .replaceAll('−', '-'),
        ),
    )
  assert(data.length > 0, heading)
  if (expected !== undefined) assert.equal(data.length, expected, heading)
  return data
}
function eq(x, y, eps = 1e-8) {
  assert(
    x !== '' &&
      y !== '' &&
      Number.isFinite(+x) &&
      Number.isFinite(+y) &&
      Math.abs(+x - +y) < eps + 1e-10,
    group + ' / ' + x + ' и ' + y + ', допуск ' + eps,
  )
  tested++
}
function printed(src, n, prec = 0) {
  const num = n.toFixed(prec).replace('.', ',')
  assert(new RegExp('(?<![0-9,])' + num + '(?![0-9])').test(src), group + ' / нет ' + num)
  tested++
}

for (const [, psi, d, k, f, u, delta] of rows(m, 'Эпюра давления |')) {
  eq(d, 1.5 - 0.5 * psi)
  eq(k, d * psi)
  eq(f, (k * 2 * 60000) / 1000)
  eq(u, 80 / f, 0.0005)
  eq(delta, f - 80)
}
for (const [, k, f, u] of rows(m, 'Самостоятельный сценарий при')) {
  eq(f, k * 120)
  eq(u, 80 / f, 0.0005)
}
const b = 300,
  Q = 17000,
  c = (50 * 3) / b,
  a = 200
for (const [t, a0, shape, ac, smin, smax, psi, d, R] of rows(m, 'tg α | a₀')) {
  let len = Math.sqrt((2 * Q) / c / b / t),
    contact = Math.min(len, a),
    area = contact * b,
    s = Q / area,
    hi = s + (contact * c * t) / 2,
    lo = s - (contact * c * t) / 2,
    P = (lo + hi) / 2 / hi,
    D = 1.5 - 0.5 * P
  eq(len, a0, 0.005)
  eq(area, ac, 0.5)
  eq(lo, smin, 0.00005)
  eq(hi, smax, 0.00005)
  eq(P, psi, 0.00005)
  eq(D, d, 0.00005)
  eq(R, Q / area / P / D, 0.00005)
  eq(((+smin + +smax) * ac) / 2, Q, 3)
  assert.equal(shape, len > a ? 'Трапеция' : 'Треугольник')
  assert(h.includes(R.replace('.', ',')))
}
let tstar = (2 * Q) / c / b / a ** 2
eq(Q / a / b / (Q / a / b + (c * a * tstar) / 2), 0.5)
eq(Q / a / b - (c * a * tstar) / 2, 0)
eq(Math.ceil(150 / 77) * 77, 154)
eq(Math.ceil(220 / 77) * 77, 231)
eq(380 - 240, 140)
for (const [i, row] of rows(m, 'Условия | Эквивалентная высота').entries()) {
  let len = i === 0 ? 1.5 / 3 : 1.5
  eq(parseFloat(row[2]), len)
  eq(row[3], 18 * 0.3 * len)
}
eq(3000 - 2300 - 200, 500)
eq(45e3 / (0.625 * 1000 * 100), 0.72)
eq(43.2 / (0.625 * 0.2 * 0.25), 1382.4)
eq((43.2 / (0.2 * 0.25)) * 2, 1728)
eq((36 * 2.4) / 2, 43.2)
assert(read('existing-structures-retrofit').includes('1382,4 кПа'))
assert(read('construction-detailing').includes('0,72 МПа'))
function inside(t, windows) {
  return windows
    .split(' и ')
    .filter((l) => l !== 'Нет')
    .some((span) => {
      let [a, b] = span.split('-').map((t) => t.split(':').reduce((a, b) => a * 60 + Number(b), 0))
      return t >= a && t < b
    })
}
function evaluate(windows, masks, total, maximum, expected) {
  let sum = 0,
    longest = 0,
    length = 0
  for (let t = 0; t < 1440; t++) {
    let lit = windows.some((w, j) => inside(t, w) && !inside(t, masks[j] || 'Нет'))
    if (expected) assert.equal(lit, inside(t, expected))
    length = lit ? length + 1 : 0
    sum += lit
    longest = Math.max(length, longest)
  }
  eq(sum, total)
  eq(longest, maximum)
}
for (let [, w, s, x, y] of rows(p, 'Квартира и комната')) evaluate(w.split(' и '), [s], x, y)
for (let [s1, s2, expected, x, y] of rows(p, 'Тень на первом окне'))
  evaluate(['09:00-11:00', '10:30-12:00'], [s1, s2], x, y, expected)
evaluate(['09:00-11:00', '10:30-12:00'], ['10:00-10:31'], 150, 90)
evaluate(['08:40-11:10'], ['08:30-09:11'], 119, 119)
for (let [w, y, x] of rows(p, 'Допущенные интервалы одного помещения'))
  evaluate([w.replaceAll(', ', ' и ')], [], x, y)
eq(8 * Math.tan((47 * Math.PI) / 180), 8.58, 0.005)

// Нагрузки, пограничное значение 2 кПа, разные схемы, подъём опоры.
const load = read('structural-analysis')
const layers = rows(load, 'Слой | Толщина, м', 3)
for (const [, t, rho, q, k, design] of layers.slice(0, 2)) {
  eq(t * rho, q)
  eq(q * k, design)
}
for (const col of [3, 5]) eq(+layers[0][col] + +layers[1][col], layers[2][col])
const factor = (value) => (value < 2 ? 1.3 : 1.2)
for (const [, q, design] of rows(load, 'Случай | Полное нормативное', 6)) eq(q * factor(q), design)
eq(factor(1.999), 1.3)
eq(factor(2), 1.2)
printed(load, 40 + 18 + 0.9 * 12 + 0.7 * 6)
for (const [, sg, s, d] of rows(load, 'Пункт из таблицы | Sg')) {
  eq(96 * sg, s)
  eq(s * 1.4, d, 0.005)
}
for (const [, cp, s, d] of rows(load, 'Зона | cp', 5)) {
  eq(cp * 0.333, s, 0.00005)
  eq(s * 1.4, d, 0.00005)
}
for (const [kind, pair, moment, left, mid, right] of rows(
  read('structural-systems'),
  'Схема | q₁',
  4,
)) {
  const [q1, q2] = pair.split(' / ').map(Number)
  const M = kind === 'Разрезная' ? 0 : (-(q1 + q2) * 4 ** 2) / 16
  eq(M, moment)
  eq(q1 * 2 + M / 4, left)
  eq(q2 * 2 + M / 4, right)
  eq(+left + +mid + +right, (q1 + q2) * 4)
  eq(mid * 4 + right * 8, 4 * (2 * q1 + 6 * q2))
}

// Фундамент. Давление по углам, потеря контакта, влияние соседней опоры.
const soil = read('geotechnics-foundations')
const corners = rows(soil, 'Контроль | Факт, кПа', 4)
const avg = 600 / (2 * 3),
  dx = 60 / ((2 * 3 ** 2) / 6),
  dy = 40 / ((3 * 2 ** 2) / 6)
;[avg, avg + dx, avg + dx + dy, avg - dx - dy].forEach((v, i) => eq(v, corners[i][1]))
function contact(N, B, e) {
  assert(N > 0 && B > 0 && Math.abs(e) < B / 2)
  return Math.abs(e) <= B / 6
    ? (N / B) * (1 + (6 * Math.abs(e)) / B)
    : (2 * N) / (3 * (B / 2 - Math.abs(e)))
}
eq(contact(300, 2, 2 / 6), 300)
printed(soil, contact(300, 2, 0.5))
assert.throws(() => contact(300, 2, 1))
assert.throws(() => contact(300, 0, 0))
eq(0.04 * 200 + 0.01 * 100, 0.01 * 200 + 0.07 * 100)
printed(soil, (150 * (0.07 - 0.04)) / 2000, 5)

// Арматура и анкеровка. Номинальные размеры учебной серии.
const rc = read('concrete-detailing')
for (const [d, area, weight, ...values] of rows(rc, 'd, мм | мм²/стержень', 12)) {
  const exact = (Math.PI * d ** 2) / 4
  eq(exact, area, 0.05)
  eq(exact * 0.00785, weight, 0.0005)
  ;[100, 150, 200].forEach((step, i) => eq((exact * 1000) / step, values[i], 0.5))
}
const classes = rows(rc, 'Класс | Rb, МПа', 6)
for (const [, , , , bond] of classes) assert(bond > 0)
const diameters = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32]
for (const [i, [d, ...values]] of rows(rc, 'Диаметр, мм | В15', 12).entries()) {
  eq(d, diameters[i])
  assert.equal(values.length, 6)
  classes.forEach(([, , rbt, , bond], j) => {
    eq(bond, 2.5 * rbt)
    eq(Math.ceil((435 * d) / (4 * bond) - 1e-9), values[j])
  })
}
for (const [d, l, partial, withMinimum] of rows(rc, 'd, мм | Базовая длина')) {
  const exact = (435 * d) / 10.5
  eq(exact, l, 0.005)
  eq(Math.ceil(0.8 * exact - 1e-9), partial)
  eq(Math.ceil(Math.max(0.8 * exact, 15 * d, 200, 0.3 * exact) - 1e-9), withMinimum)
}
eq(Math.max(((435 * 6) / 10.5) * 0.8, 15 * 6, 200, (0.3 * 435 * 6) / 10.5), 200)
assert(rc.includes('Не выдавайте 199 мм'))
for (const [, force, xi, limit, ratio] of rows(m, 'Случай | Нагрузка, кН | ξ', 2)) {
  eq(60 * Math.min(Math.cbrt(4), +xi), limit)
  eq(force / limit, ratio, 0.0005)
}
const wood = read('timber-steel-design')
for (const [height, bend, shear, def] of rows(wood, 'h, мм | σ, МПа')) {
  eq((2.4e6 * 6) / 50 / height ** 2, bend, 0.005)
  eq((1.5 * 2400) / 50 / height, shear, 0.0005)
  eq((5 * 1.2 * 4000 ** 4) / ((384 * 1e4 * 50 * height ** 3) / 12), def, 0.005)
}
for (const [, beta, area, stress] of rows(wood, 'Сечение | Условный β', 2)) {
  eq(beta * 6 * 200, area)
  eq(100000 / area, stress, 0.005)
}
printed(wood, 100000 / (0.7 * 6 * 140), 2)

// Тепло, вода, электричество, кровля, стоимость.
const heat = read('building-physics-thermal-moisture')
let H = 44 * 0.08
for (const [i, [, area, base, R, loss]] of rows(heat, 'Зона | A, м²', 4).entries()) {
  const inner = (k) => Math.max(0, 10 - 4 * k) * Math.max(0, 12 - 4 * k)
  eq(inner(i) - inner(i + 1), area)
  eq(+base + 0.1 / 0.04, R)
  eq(area / R, loss, 0.0005)
  H += area / R
}
printed(heat, H, 2)
printed(heat, 120 / H, 2)
const seasons = rows(heat, 'Период по среднемесячной', 3)
for (const [, months, P, prod] of seasons) eq(months * P, prod)
const E = seasons.reduce((s, r) => s + Number(r[3]), 0) / 12
eq(E, 1000)
eq(((1200 - E) * 0.5) / (E - 600), 0.25)
const eta = (0.0024 * 120 * (500 - 300)) / 0.5
printed(heat, eta, 1)
printed(heat, (0.0024 * 120 * (1200 - 500)) / (20 + eta), 3)
const service = read('building-services-tga'),
  dp = []
for (const [, q, length, d, z, equip, flow, speed, loss] of rows(service, 'Участок | Q, кВт', 3)) {
  const M = (q * 1000) / 4180 / 20,
    V = (M * 4000) / Math.PI / d ** 2,
    P = ((0.03 * length * 1000) / d + +z) * 500 * V ** 2 + +equip
  eq(M * 3600, flow, 0.005)
  eq(V, speed, 0.0005)
  eq(P, loss, 0.5)
  dp.push(P)
}
printed(service, dp[1] - dp[2], 2)
printed(service, (dp[0] + dp[1]) * 1.1)
const electric = read('electrical-installations')
for (const [area, drop, ratio] of rows(electric, 'Сечение, мм² | Потеря', 3)) {
  eq((2 * 0.0175 * 30 * 16) / area, drop, 0.005)
  eq((drop / 230) * 100, parseFloat(ratio), 0.005)
}
for (const [I, Z] of rows(electric, 'Требуемый Ia', 3)) eq(230 / I, Z, 0.0005)
printed(electric, (1.05 * 400) / Math.sqrt(3) / 0.05 / 1000, 2)
const roof = read('roofing-waterproofing')
for (const [, one, pair, overflow, alone] of rows(roof, 'Уровень от входа', 4)) {
  eq(Math.min(7, 2 * one), pair)
  eq(+one + +overflow, alone)
}
printed(roof, 50 + (20 * (6 - 3.5)) / (6.2 - 3.5), 1)
printed(roof, 6 - (3.5 + (15 / 20) * (6.2 - 3.5)), 3)
for (const [, carbon, tariff, g, saving, net, balance] of rows(
  read('sustainable-construction'),
  'Сценарий | Фактор',
  2,
)) {
  let pv = 0
  for (let i = 1; i <= 15; i++) pv += (400 * tariff * (1 + parseFloat(g) / 100) ** (i - 1)) / 1.05 ** i
  eq(pv, saving, 0.5)
  eq(pv - 25000 - 6000 / 1.05 ** 10, net, 0.5)
  eq(400 * carbon * 15 - 1600, balance)
}
const cost = read('cost-management-ru')
printed(cost, 0.864 * (40 * 600 + 5 * 1250 + 110 * 800))
printed(cost, 0.864 * (40 * 600 + 5 * 1300 + 110 * 800))
printed(cost, 9.5 * 14000)
printed(cost, (168000 / 162000 - 1) * 100, 2)

// Д01. Изменение проёма должно пройти по одной цепочке выдачи.
const changes = rows(h, 'Величина | И-01', 9)
for (const i of [1, 2]) {
  const w = i === 1 ? 1.2 : 1.5,
    A = w * 1.4,
    L = w + 0.2
  ;[
    A,
    18 - A,
    (18 - A) * 0.3,
    (w + 0.4) * 1000,
    L,
    10 * L,
    (20 * L ** 2) / 8,
    (18 - A) * 0.25 + A,
  ].forEach((value, k) => eq(value, changes[k + 1][i]))
}
printed(h, 58000 - 42000 + 6000 - 0.42 * 2400)
printed(h, (0.315 + 0.6 * 0.08) * 120, 2)

// Д02. Независимый обмер по разности объёмов и сравнение с ведомостью.
const openings = rows(house, 'Группа | Число', 4)
let holes = 0,
  beam = 0
for (const [i, [qty, width, height]] of [
  [8, 1.5, 1.4],
  [2, 1, 2.1],
  [2, 0.9, 2.1],
].entries()) {
  const A = qty * width * height,
    B = qty * (width + 0.4) * 0.3 * 0.2
  ;[qty, width + 0.4, A, B].forEach((v, k) => eq(v, openings[i][k + 1]))
  holes += A
  beam += B
}
eq(holes, openings[3][3])
eq(beam, openings[3][4])
const gross = 8.3 * 12.3,
  brick = (gross - 7.7 * 11.7 + 11.7 * 0.3) * 3 - holes * 0.3 - beam
const foundation = (8.5 * 12.5 - 7.5 * 11.5 + 11.5 * 0.5) * 0.4
const mass = brick * 16 + (beam + foundation) * 25 + 6 * 8 * 12
printed(house, mass, 2)
printed(house, mass / (foundation / 0.4), 2)
printed(house, Math.hypot(3.85, 0.85), 2)
printed(house, Math.hypot(17, 24), 2)
printed(house, ((gross + 20) * 100) / (24 * 30), 2)
const wall = (11.7 * 3 - 2 * 0.9 * 2.1) * 0.3 - 0.156
for (const [i, [, outer, center, roofForce, mid, pressure]] of rows(
  house,
  'Вариант | Каждая крайняя стена',
  2,
).entries()) {
  eq(outer, 6 * 4 * (i ? 0.5 : 0.375))
  eq(center, 6 * 4 * (i ? 1 : 1.25))
  eq((2 * outer + +center) * 12, roofForce)
  eq(roofForce, 576)
  eq(12 * center + wall * 16 + (0.156 + 2.3) * 25, mid)
  eq(mid / 5.75, pressure, 0.005)
}
const thermal = 0.25 * 99 + 16.8 + 1.5 * 4.2 + (0.18 + 0.22) * gross + 5 + 0.34 * 150
printed(house, thermal, 3)
printed(house, thermal * 40, 2)
printed(house, (thermal * 40 * 3600) / 4180 / 20, 2)
printed(house, 6000 / (Math.sqrt(3) * 400), 2)
printed(house, 9 * 0.02, 2)
const packages = rows(house, 'Позиция | Единица', 9)
let total = 0
for (const [i, [, , amount, price, sum]] of packages.entries()) {
  eq([foundation, brick, 12, gross, 8, 2, 2, 1, 1][i], amount)
  eq(amount * price, sum)
  total += +sum
}
printed(house, total)
printed(house, total - 42000 + beam * 14000)
printed(house, 42000 - beam * 14000)
const graph = rows(house, 'Работа | После', 8)
function finish(delays, baseline = false) {
  const end = new Map()
  for (const [label, prev, len, a, b] of graph) {
    const key = label[0]
    const start = prev === 'нет' ? 0 : Math.max(...prev.split(', ').map((k) => end.get(k)))
    const done = start + Number(len) + (delays[key] || 0)
    if (baseline) {
      eq(start, a)
      eq(done, b)
    }
    end.set(key, done)
  }
  return end.get('И')
}
eq(finish({}, true), 25)
eq(finish({ Б: 3 }), 28)
eq(finish({ Г: 1 }), 25)
eq(Math.ceil(brick / 6), graph[2][2])
// Независимые проверки результатов ручной сверки. Ищем числа в нужной строке,
// чтобы совпадение в соседней таблице не скрывало дефект.
function supplement(id) {
  group = id + '/review'
  return doc(id + '/references/review.md')
}
function reviewedLine(text, start) {
  const match = text.split('\n').find((l) => l.startsWith('| ') && l.includes(start))
  assert(match, group + ' / ' + start)
  return match
}

const reviewRC = supplement('concrete-detailing')
const gap = (n) => (300 - 2 * (25 + 8) - 16 * n) / (n - 1)
printed(reviewRC, gap(7), 2)
printed(reviewRC, gap(6), 1)
assert(gap(7) < 25 && gap(6) > 25)
const shear = reviewedLine(reviewRC, 'Две ветви Ø8')
for (const spacing of [100, 150, 200, 250])
  printed(shear, (((2 * Math.PI * 8 ** 2) / 4) * 1000) / spacing, 1)
printed(reviewedLine(reviewRC, 'Интервал углов'), (Math.atan(1 / 2.5) * 180) / Math.PI, 2)
const steps = supplement('stairs-vertical-circulation')
const count = 1 + 2050 / 170.6
printed(steps, count, 4)
eq(Math.ceil(count), 14)
for (const n of [13, 14]) {
  printed(steps, (n - 1) * 170.6, 1)
  printed(steps, 1188 * Math.sin(Math.PI / n), 2)
}
printed(reviewedLine(steps, 'На метр Ø10'), (((Math.PI * 10 ** 2) / 4) * 1000) / 200, 2)
printed(reviewedLine(steps, 'Ø8 с шагом'), (((Math.PI * 8 ** 2) / 4) * 1000) / 150, 2)
const materials = supplement('building-materials')
for (const d of [14, 32, 40])
  printed(reviewedLine(materials, 'При плотности 7850'), ((Math.PI * d ** 2) / 4) * 0.00785, 3)
printed(materials, 160 / 320 - 0.45, 2)
const massCheck = supplement('masonry-construction')
printed(massCheck, 590 * (0.365 - 0.175), 1)
for (const thickness of [0.175, 0.365]) {
  const item = reviewedLine(massCheck, '590 × ' + thickness.toFixed(3).replace('.', ','))
  printed(item, 590 * thickness, 2)
  printed(item, 590 * thickness + 48, 2)
}
const solar = supplement('building-planning-spatial')
printed(solar, 3 / Math.tan((11.5 * Math.PI) / 180), 2)
const seismic = supplement('seismic-design')
printed(seismic, 20 * 9.81, 1)
printed(seismic, 20 * 9.81 * (0.8 / 9.81))
const voltage = supplement('electrical-installations')
const loss3 = (Math.sqrt(3) * 16 * 30) / (56 * 4)
printed(voltage, loss3, 3)
printed(voltage, (loss3 * 100) / 400, 3)
printed(voltage, 2.89 * 80, 1)
assert(2.89 * 80 > 230)
for (const [nominal, precisions] of [
  [10, [1, 1]],
  [16, [3, 4]],
  [20, [2, 2]],
  [25, [2, 2]],
  [32, [4, 5]],
]) {
  const example = reviewedLine(voltage, 'Ia = ' + nominal * 5 + ' ')
  for (const [j, multiple] of [5, 10].entries())
    printed(example, 230 / (nominal * multiple), precisions[j])
}
const burnt = supplement('fire-protection-building')
for (const time of [30, 60, 90]) printed(burnt, 20 + 345 * Math.log10(8 * time + 1))
const timber = supplement('timber-steel-design')
const char = 0.7 * (30 - 4),
  cut = char + 7
for (const x of [char, cut, 160 - 2 * cut, 240 - cut]) printed(timber, x, 1)
for (const x of [200 * 201, 300 * 16 * 8, 320 * 157]) printed(timber, x / 1000, 2)
const grossWeight = supplement('structural-analysis')
printed(grossWeight, (200 * 9.81) / 1000, 3)
printed(grossWeight, (200 * 9.81 * 0.4) / 1000, 4)
const wind = supplement('roofing-waterproofing')
printed(wind, (60 - 45) / 30, 2)
printed(wind, (1.6 * (60 - 45)) / 30, 2)
const stiff = supplement('construction-bim')
printed(stiff, ((3.2 - 3.193) / 3.2) * 100, 2)
printed(stiff, (1.091 / 1.067 - 1) * 100, 2)
const opening = supplement('openings-windows-doors')
for (const L of [1.7, 1.5]) printed(opening, (20 * L * L) / 8, 3)
const connection = supplement('construction-detailing')
printed(connection, (12 - 10) * 1e-6 * 10000 * 40, 1)
printed(connection, 0.09 * 12, 2)
const co2 = supplement('sustainable-construction')
printed(co2, 0.25 * 500 * 2)
const checkId = supplement('ifc-model-validation')
const validIfcId = (value) => /^[0-3][0-9A-Za-z_$]{21}$/.test(value)
const sample = checkId.match(/\x60([^\x60]{22})\x60/)?.[1]
assert(sample && validIfcId(sample))
for (const bad of ['4' + sample.slice(1), sample.slice(0, -1) + '-', sample.slice(1)])
  assert(!validIfcId(bad))

// Сверка вне таблиц. Сначала найдите конкретный фрагмент, затем проверьте число
// с точностью, с которой оно напечатано. Номер строки относится к архиву.
function example(id, key) {
  group = id + '/text-review: ' + key
  const lines = doc(id + '/references/text-review.md').split('\n')
  const line = lines.find((l) =>
    typeof key === 'number'
      ? l.startsWith('| ') && l.split('|')[1].trim().split(', ').includes(String(key))
      : l.includes(key),
  )
  assert(line, group)
  return (value, digits = 0) => printed(line, value, digits)
}
const sound = 'building-acoustics'
example(sound, 'Без запаса')(71.4 + 1.5 - 47, 1)
example(sound, 'Без запаса')(71.4 + 1.5 - (47 - 3), 1)
const curve = example(sound, 'Для исходной эмпирической зависимости')
curve(13 * Math.log10(80) - 14.2 * Math.log10(25) + 20.8, 2)
curve(10 ** ((13 * Math.log10(69) + 20.8 - 30) / 14.2), 2)
example(sound, 'Для акустического опыта')(0.6 / 19.1, 5)
example(sound, 102)(344 / 1000, 3)
example(sound, 879)((17 / 344) * 1e3, 1)
const steelGrid = rows(
  doc('building-materials/references/text-review.md'),
  'd, мм | 6 | 8',
  1,
)[0].slice(1)
assert.equal(steelGrid.length, 8)
for (const [i, d] of [6, 8, 10, 12, 14, 16, 20, 25].entries())
  eq((Math.PI * d * d * 10) / (4 * 150), steelGrid[i], 0.005)
const services = 'building-services-tga'
const hot = example(services, 'При подаче 35 °C')
hot((35 + 28) / 2, 1)
hot(35 - 28)
hot((35 + 28) / 2 - 20, 1)
hot((3500 * 3600) / 4180 / 7, 2)
hot((15 - 8) / Math.log(15 / 8), 2)
const concrete = 'concrete-detailing'
const cooling = example(concrete, 'Для 12-метровой стены')
const strain = 17 * 12e-6
cooling(strain, 6)
cooling(strain * 1000, 3)
cooling(strain * 12000, 3)
example(concrete, 'При свободном равномерном')(34000 * strain, 3)
example(concrete, 'Если зазор')(500 - 30 - 8 - 8 - (30 + 16) / 2)
const electrical = 'electrical-installations'
example(electrical, 'Для проверки знака')(1 - 0.0037 * (-10 - 25), 4)
example(electrical, 'В примере освещения')((2 * 10 * 45) / 56 / 1.5, 3)
example(electrical, 'В примере освещения')(((2 * 10 * 45) / 56 / 1.5 / 230) * 100, 2)
const oldColumn = 'existing-structures-retrofit'
for (const d of [16, 20]) example(oldColumn, 'В исходном примере одновременно')(Math.PI * d * d, 2)
example(oldColumn, 'В исходном примере одновременно')(((20 / 16) ** 2 - 1) * 100, 2)
const col = example(oldColumn, 'В промежуточной формуле')
col(2058 / 1844, 3)
col(2058 - 1844)
col(1.08 * 1844, 2)
const furnace = rows(doc('fire-protection-building/references/text-review.md'), 'Время, мин | 30', 1)[0]
for (const [i, t] of [30, 60, 90, 120].entries())
  eq(20 + 345 * Math.log10(8 * t + 1), furnace[i + 1], 0.5)
const foundationDoc = 'geotechnics-foundations'
const depth = example(foundationDoc, 'На глубине z = 3 м')
const extra = (131 * 0.8) / 3.8
depth(extra, 2)
depth((extra / 76) * 100, 1)
const plate = example(foundationDoc, 'Если 22 стержня')
const A22 = (22 * Math.PI * 12 ** 2) / 4
plate(A22, 2)
plate(A22 / 240, 2)
plate(21.4 - A22 / 240, 2)
plate(21.4 * 2.4, 2)
const model = example('ifc-bim-authoring', 'Габарит стены')
model(10 * 0.335 * 2.75, 4)
model(1.26 * 1.385 * 0.335, 7)
model((10 * 2.75 - 1.26 * 1.385) * 0.335, 7)
const windowDoc = 'openings-windows-doors'
const wedge = example(windowDoc, 'При коэффициенте площади клина')
const length = 1.5,
  weight = 0.433 * length ** 2 * 0.24 * 14
wedge(weight, 5)
wedge(weight / length, 5)
wedge(weight - 1.26 * length, 5)
const momentCheck = example(windowDoc, 'реакции по W/2')
momentCheck(weight / 2, 5)
momentCheck((weight * length) / 6, 5)
momentCheck((weight * length) / 8, 5)
momentCheck(100 * (1 - 6 / 8))
const sa = 'structural-analysis'
const units = example(sa, 'Для прямоугольной полосы')
units((0.085 * 100 * 19 * 17) / 435, 2)
units((0.085 * 100 * 19 * 17) / 43.5, 2)
for (const area of [670, 770]) example(sa, 'две сетки по 335')(36.86e6 / (area * 171), 2)
const perimeter = example(sa, 'в исходной закруглённой модели')
perimeter(2 * (0.24 + 0.4) + Math.PI, 4)
perimeter(0.24 * 0.4 + 0.24 + 0.4 + Math.PI / 4, 4)
const wallCheck = example(sa, 'Для простенка длиной')
const lc = 3 * (1 - 0.604)
wallCheck(lc, 3)
wallCheck((2 * 73.5) / 0.24 / lc, 2)
wallCheck(1.59 * 0.104 * 240 * 1.128, 2)
wallCheck((1.59 * 0.104 * 240) / 1.128, 2)
example(sa, 'Для сплошного круглого')((0.25 / 0.2 - 1) * 100)
const pressure = example('structural-systems', 'При условной нагрузке сверху')
pressure(1950 / 2.8 ** 2, 2)
pressure(1950 / 2.8 ** 2 + 0.6 * 25, 2)
const washer = example('timber-building-renovation', 'площадь контакта нельзя')
const ringArea = (Math.PI * (56 ** 2 - 17.5 ** 2)) / 4
washer(ringArea, 2)
washer(10120 / ringArea, 2)
const metal = 'timber-steel-design'
const brackets = example(metal, 'Для исходных усилий')
const x = (2 * 287.5) / 476.3
brackets(x ** 2 - 1, 4)
brackets((x - 1) ** 2, 5)
example(metal, 'Для значения ψ')(8.2 - 1.05 * 0.2, 2)
example(metal, 'относительной гибкости 1')((1 + 0.21 * 0.8 + 0.75) / 2, 3)

// Каждый результат ищем только внутри своей проверки.
const checks = new Map()
for (const line of readFileSync(new URL('../audit/scope-208.tsv', import.meta.url), 'utf8')
  .trimEnd()
  .split(/\r?\n/)
  .slice(1)) {
  const [number, id] = line.split('\t')
  checks.set(+number, { id, number })
}
function limit(i, n, digits = 0) {
  const { id, number } = checks.get(i)
  group = id + ' / ' + number
  const section = doc(id + '/references/limits.md').split('### Проверка ' + number + '\n')[1]
  assert(section, group)
  const body = section
    .split('\n### ')[0]
    .trim()
    .split('\n\n')
    .slice(2)
    .join('\n')
    .replace(/https:\/\/\S+/g, '')
    .replaceAll('−', '-')
  printed(body, n, digits)
}

{
  const log = Math.log10,
    pi = Math.PI
  limit(3, 20 * log(2), 2)
  limit(5, Math.sqrt(1e7 * (1 / 100 + 1 / 25)) / (2 * pi), 2)
  const impact = [62, 62, 62, 62, 62, 62, 61, 60, 59, 58, 57, 54, 51, 48, 45, 42]
  const shifted = (s) => impact.reduce((sum, c) => sum + Math.max(0, c + 6 - (c + s)), 0)
  let shift = 0
  while (shifted(shift) > 32) shift++
  limit(7, shifted(shift))
  limit(7, shifted(shift - 1))
  limit(7, impact[7] + shift)
  limit(9, -10 * log(10 ** -5 + 10 ** -5.5), 2)
  limit(11, 20 * log(40 / 10), 2)
  limit(11, (3 * (40 - 10)) / 1000, 2)
  limit(13, 60 + 10 * log(0.25), 2)
  limit(15, -10 * log((9 * 10 ** -5 + 10 ** -3) / 10), 2)
  limit(16, 10 ** 0.01, 4)
  limit(17, 44 * (1 - 0.6), 1)
  limit(18, 10 * 300 * 0.7 - 5 * 300)
  limit(19, (0.1 + 0.8 * 0.7 * 0.2) * 0.12 * 1000, 2)
  limit(20, (200 * 100) / 1000)
  limit(21, 19.5 * 0.66, 2)
  limit(21, 19.5 * 0.8, 2)
  limit(22, (100 * 0.5 * 44) / 12, 2)
  limit(26, 1.2 + 0.4 - 0.7, 1)
  limit(27, 26.56 * 20, 1)
  const pressure = 1168 - ((1168 - 321) * 3.76) / (3.76 + 11.5)
  const moisture = (q) => 2160 * 0.00072 * ((1168 - q) / 3.76 - (q - 321) / 11.5)
  const drying = 2160 * 0.00072 * 500 * (1 / 3.76 + 1 / 11.5)
  for (const i of [28, 59]) {
    limit(i, pressure, 2)
    limit(i, moisture(411), 2)
  }
  limit(28, moisture(446), 2)
  limit(59, drying, 2)
  limit(59, moisture(411) - drying, 2)
  limit(30, 100 / Math.E, 2)
  const u = Math.log(1398 / 0.8 / 610.5),
    temp = (237.3 * u) / (17.269 - u)
  limit(31, temp, 2)
  limit(31, (temp - 2.8) / (20 - 2.8), 3)
  limit(34, (5700 * (1 - 1 / 3)) / 60, 2)
  limit(35, 1600 * 0.12)
  limit(36, 130 / 3600 / 2, 5)
  limit(36, 130 / 3600 / ((pi * 0.15 ** 2) / 4), 2)
  limit(37, 0.65 + 1.6, 2)
  limit(38, 33000 / 100)
  limit(39, ((1000 - 40) * 200) / 1000)
  limit(39, ((1000 - Math.max(100, 40 + 35)) * 200) / 1000)
  for (const d of [16, 20]) limit(42, d * (d < 20 ? 5 : 8))
  limit(46, (2 * 1 * 100 * 80 * 2) / 1000)
  limit(46, (12 * 100 * 15 * 2) / 1000)
  limit(47, (0.1 * 14.5 * 250 ** 2 * 500) / 1e6, 4)
  limit(47, Math.sqrt(1 - 0.6 ** 2), 2)
  limit(47, 1 - 0.6, 2)
  limit(54, 25 + 8 + 16 / 2)
  limit(57, 10 * 40 * 0.092, 1)
  limit(57, 10 * 40 * -0.012, 1)
  const improvement = 13 * log(90) - 14.2 * log(15) + 20.8
  limit(58, improvement, 3)
  limit(58, 46 + improvement - 1.6, 2)
  limit(60, 450 / 300, 1)
  limit(61, 1000 * Math.hypot(0.012, -0.055), 2)
  let xx = 0,
    yy = 0
  for (let j = 0; j < 10000; j++) {
    const t = ((j + 0.5) * 0.75) / 10000
    xx += (Math.cos((t * t) / 2) * 225) / 10000
    yy += (Math.sin((t * t) / 2) * 225) / 10000
  }
  limit(62, xx, 5)
  limit(62, yy, 5)
  limit(62, yy - 400 * (1 - Math.cos(0.75 ** 2 / 2)), 5)
  limit(65, (230 / 160 - 0.45) / 0.02, 3)
  limit(66, 0.04 * 0.66 * 8, 4)
  limit(68, 10 * 42)
  limit(70, 11000 / Math.sqrt(3) / 400, 2)
  limit(73, 95 / 90, 3)
  limit(78, 1200 * 0.5)
  const span = 600,
    depth = 40
  const fireMethod = doc('fire-protection-building/references/limits.md')
    .split('### Проверка 083\n')[1]
    .split('### Проверка 084')[0]
  assert(
    fireMethod.includes('скорость ' + span ** 2 / (9000 * depth) + ' см/мин.'),
    'Единицы скорости прогиба',
  )
  limit(83, span / 20)
  limit(83, (10 * span ** 2) / (9000 * depth))
  limit(86, 3000 / 140, 2)
  limit(86, 3000 / 160, 2)
  const loss = 0.7 * (30 - 4) + 7,
    width = 160 - 2 * loss,
    height = 240 - loss
  const modulus = (width * height ** 2) / 6
  limit(89, width, 1)
  limit(89, height, 1)
  limit(89, modulus / 1000, 2)
  limit(89, 4.69e6 / modulus, 2)
  limit(91, 25 + 8 + 16 / 2)
  limit(92, ((100 / 0.005 / 1000) * 1.3 * 0.4) / 0.7, 2)
  limit(93, pi * 0.2 * 4, 3)
  limit(93, 180 / (pi * 0.2 * 4), 2)
  limit(94, (0.5 * 30 * 4 ** 2) / 3)
  limit(95, (0.4 / 0.5) * 9.81, 3)
  const B = 2.35,
    V = 121.7,
    e = B / 2 - (155.2 - 43 * 0.98) / V
  limit(98, e, 3)
  for (const sign of [-1, 1]) limit(98, (V / B) * (1 + (sign * 6 * e) / B), 2)
  limit(98, 62 - (26.7 + 28), 1)
  limit(99, (4 * 3 - 1 * 2) * 0.2, 2)
  limit(102, 1.3 * 0.9, 2)
  limit(103, (40 * (300 - 160)) / 2 / (40 + 60))
  let sum = 0
  for (let i = 1; i < 80; i += 2)
    for (let j = 1; j < 80; j += 2) {
      sum += (Math.sin((i * pi) / 2) * Math.sin((j * pi) / 2)) / (i * j * (i * i + j * j) ** 2)
    }
  const D = (70000 * 6 ** 3) / (12 * (1 - 0.22 ** 2))
  limit(110, (16 * 0.0008 * 800 ** 4 * sum) / (pi ** 6 * D), 2)
  limit(119, Math.max(30, 18 + 17))
  limit(119, Math.hypot(18, 17), 2)
  limit(123, pi * 16 ** 2, 2)
  limit(126, 40 + 12 + 0.9 * 18 + 0.7 * 6, 1)
  limit(128, 60 * 0.12 - (20 * 0.12 ** 2) / 2, 3)
  limit(129, 30 / (1 - 0.25))
  limit(130, 0.15 / ((1 + 30 / 60) * (0.3 + 0.2)), 2)
  limit(131, (0.56 * 2500 * 240) / 1000)
  limit(133, (1000 * 0.03 * 440) / 2 / 17.84 / 9.29, 2)
  limit(135, 1 - Math.sqrt(1 - 2 * 0.14), 5)
  const area = (0.24 + 0.5) * (0.4 + 0.5)
  limit(137, area, 3)
  limit(137, 1549 - 269 * area, 3)
  limit(137, 1549 - 269 * 1.323, 3)
  limit(138, 0.5 * 0.001 * Math.min(0.5 * 50 * 12, 40 * 12, 400), 3)
  limit(139, (1000 * 5 * 5 * 4 ** 4) / (384 * 2500), 2)
  limit(141, 100 * Math.tan(pi / 6), 2)
  limit(143, 9.81 * 2 * 12, 2)
  limit(145, 49.85 * 0.85, 2)
  limit(146, 61.7 - 0.31 * 17.09, 4)
  limit(147, (349.94 - 256.4) / 108.5, 4)
  for (const q of [108.5, 118.4]) limit(147, 349.94 - q * 0.79, 3)
  limit(148, (0.76 * 5.2 * Math.sqrt(12)) / 0.3, 2)
  limit(149, 1549 / 2.4 ** 2 + 0.6 * 25 * 1.35, 2)
  for (const f of [0.6, 0.3]) limit(150, 773.4 + f * 336.8, 2)
  for (const l of [5000, 15000]) limit(151, (140 * 160 ** 2) / l / 900, 4)
  limit(153, (314 * 235) / 1000, 2)
  limit(155, 13.8 - 29.4 / 6, 2)
  limit(156, (18.06 * 10) / 25, 3)
  limit(156, ((18.06 * 10) / 25) * 3.5, 3)
  limit(157, 3.1255 * 30.45 + 0.7776 * 47.93, 6)
  limit(157, 0.7776 * 30.45 + 3.0248 * 47.93, 6)
  limit(157, (132.11 - 0.7776 * 47.93) / 30.45 - 3.1255, 5)
  limit(158, 17.7 / (0.24 * 3 * (1 - 0.604)), 2)
  limit(159, (0.31 * 12) / 12.6, 4)
  limit(162, 2 * (30 + 8) + 4 * 16 + 3 * 30)
  limit(165, pi * 12 ** 2, 2)
  limit(168, (20 * 4000 * 24) / 1000)
  limit(169, (0.02 * 30) / 60, 3)
  limit(175, 3000 / 71 ** 2, 4)
  limit(177, (630 / 618 - 1) * 100, 2)
  limit(178, 2.71 * 1.6 + 2.03, 3)
  limit(179, 10 / Math.sqrt(2), 2)
  const bend = 2.2 * 1.2 ** 2 + 0.025 * 4 ** 2
  limit(180, bend, 3)
  limit(180, 3.1 * 1.2 ** 2, 3)
  limit(181, 0.75 * 8 * 1.2, 2)
  limit(181, 1.2 * 4 * 1.2, 2)
  limit(182, (0.45 * pi * 4 * 50) / 1000, 3)
  limit(183, (765 * 29.44 * 0.6) / 1.1, 2)
  limit(184, (1.5 * pi * 8 * 60) / 1000, 3)
  limit(185, 1.2 - (0.02 * 320) / 16, 2)
  limit(189, loss, 1)
  limit(191, 36 - (30 - 4) * 0.7, 1)
  limit(192, (360 / 6) * Math.sqrt(240 / 206000), 4)
  limit(193, ((2 * 287.5) / 476.3 - 1) ** 2, 5)
  limit(195, 120000 / (140 * 8), 2)
  limit(197, (0.8 * 500 * 240) / 1000)
  limit(200, 100 * Math.sqrt(240 / 206000), 4)
  limit(201, (400 - 6) / 2 / 20, 2)
  limit(201, (2 * 400 * 20 + 360 * 6) / 100, 2)
  for (const f of [18.5, 18.55]) limit(202, (f * 1.1) / (0.574 * 35.5), 6)
  limit(204, 979 + 20)
  limit(204, (0.87 * Math.sqrt(120 ** 2 - 120 * 40 + 40 ** 2 + 3 * 60 ** 2)) / 240, 4)
  limit(206, 240 / Math.ceil(240 / 50))
  limit(207, 4 * 2 * bend, 3)
}

// Повторная проверка 13 случаев. Сверяем результаты в пределах их номеров.
{
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
  const length = mean([0.078, 0.08, 0.082, 0.08])
  limit(52, length / 0.25, 2)
  const delta = mean([0.39, 0.41, 0.43]) - mean([0.31, 0.32, 0.33])
  limit(52, delta, 2)
  limit(52, delta * 8, 2)
  const restrained = 30 / (30 + 200 * 0.015)
  limit(52, restrained, 4)
  limit(52, 100 * (1 - restrained), 2)
  const residual = (F, k) => (3 * F * 500 * k) / (2 * 150 * 125 ** 2)
  limit(55, residual(16000, 0.4), 3)
  limit(55, residual(12000, 0.34), 4)
  const samples = [1.8, 1.9, 2, 2, 2.1, 2.2],
    avg = mean(samples)
  const sd = Math.sqrt(samples.reduce((sum, y) => sum + (y - avg) ** 2, 0) / (samples.length - 1))
  limit(55, sd, 4)
  limit(55, avg * (1 - (1.64 * sd) / avg), 3)
  const flow = (83 - 35) / 0.6
  limit(76, flow / 0.4 / 1000, 2)
  limit(76, flow * 0.15)
  limit(76, (60000 / (2 * 100 * 100)) * (1 + 100 ** 2 / 100 ** 2), 2)
  limit(80, 48000 / (100 * 3))
  limit(80, 48000 / (100 * 600), 2)
  limit(80, 48000 / (100 * 150), 2)
  const anchor = (Q) => Q > (120 * 2) / 3
  eq(+anchor(82), 1)
  eq(+anchor(80), 0)
  limit(80, 100 / (1 + 3))
  limit(80, (100 * 3) / (1 + 3))
  const noncombustible = (rise, loss, duration) => rise <= 50 && loss <= 50 && duration <= 10
  eq(+noncombustible(50, 50, 10), 1)
  eq(+noncombustible(48, 49, 11), 0)
  const times = []
  for (let t = 300; t <= 900; t += 3) times.push(t)
  limit(82, times.length)
  const power = times.map((t) => (t === 300 ? 0 : t === 600 ? -2 : 10))
  limit(82, (3 * power.reduce((sum, v) => sum + Math.max(0, v), 0)) / 1000, 3)
  const factor = (depth) => (depth < 4 ? 0.6 : 0.8)
  eq(factor(3.999), 0.6)
  eq(factor(4), 0.8)
  limit(93, factor(4) * Math.PI * 0.2 * 0.9 * (20 * 2 + 30 * 2), 2)
  limit(93, factor(4) * Math.min(82, 79, 85), 1)
  limit(118, (120 + 110) / (105 + 95), 2)
  limit(118, (85 + 110) / (105 + 95), 3)
  limit(118, Math.min(400, 12 * 20, 400 / 2))
  limit(118, Math.min(1.5 * 400, 3200 / 4))
  // Упрощённое равновесие клина. Ниже только пример с заданной горизонтальной проекцией.
  const rad = Math.PI / 180
  const wedge = (ah, av) => {
    let peak = 0,
      angle = 0
    for (let i = 30000; i < 90000; i++) {
      const theta = (i * rad) / 1000
      const weight = (18 * 3 ** 2) / (2 * Math.tan(theta))
      const p = weight * ((1 + av / 9.81) * Math.tan(theta - 30 * rad) + ah / 9.81)
      if (p > peak) {
        peak = p
        angle = i / 1000
      }
    }
    return { peak, angle }
  }
  const base = wedge(0, 0),
    ah = 1 * 0.25 * 2,
    av = ah * Math.tan(30 * rad),
    dyn = wedge(ah, 0)
  eq(base.peak, ((18 * 9) / 2) * Math.tan(30 * rad) ** 2)
  limit(120, base.peak, 2)
  limit(120, dyn.peak, 2)
  limit(120, dyn.angle, 2)
  limit(120, dyn.peak - base.peak, 2)
  limit(120, av, 3)
  for (const direction of [1, -1]) limit(120, wedge(ah, direction * av).peak, 2)
  for (const [force, side] of [
    [20, 0.2],
    [60, 0.3],
  ]) {
    const q = force * 1.2 * 1.4
    limit(124, q, 1)
    limit(124, q / (side * side))
  }
  const N = (Math.PI ** 2 * 21000 * 604) / 450 ** 2
  const rigidity = (G) => 125900 / 604 + (G * 20.1) / N
  const moment = (zg) =>
    (1.127 * N * (Math.sqrt(rigidity(8077) + (0.454 * zg) ** 2) - 0.454 * zg)) / 100
  limit(152, N, 2)
  limit(152, rigidity(8100), 4)
  limit(152, rigidity(8077), 4)
  limit(152, moment(0), 2)
  limit(152, moment(15), 2)
  const a = 3.1255,
    b = 0.7776,
    c = 3.0248,
    det = a * c - b * b
  limit(157, det, 8)
  limit(157, (132.11 * c - 168.64 * b) / det, 5)
  limit(157, (168.64 * a - 132.11 * b) / det, 5)
  const bound =
    (a + 0.00005) * (30.45 + 0.005) + (b + 0.00005) * (47.93 + 0.005) - (a * 30.45 + b * 47.93) + 0.005
  limit(157, bound, 6)
  assert(Math.abs(a * 30.45 + b * 47.93 - 132.11) > bound)
  limit(157, 94.12 / (0.713 * 10), 4)
  limit(203, (2240 * 100) / (7237 * 35.5), 3)
  limit(203, (1924 * 100) / (7237 * 35.5), 5)
  limit(203, 0.064 * (2 - 0.064), 6)
  limit(203, 70.48 / (1 + 0.064), 2)
  const hef = 1000,
    tw = 8,
    panel = 1200,
    r = 0.25
  const unit = hef * tw ** 3
  limit(203, ((1.5 - (0.4 * panel) / hef) * panel ** 2 * tw ** 3) / hef, 1)
  for (const k of [1.5, 8.5, 3]) limit(203, k * unit)
  const l2 = (h) => ((h / tw) ** 2 * 240) / 206000
  const critical = (h) => (10.3 * (1 + 0.76 * (h / panel) ** 2) * 139.2) / l2(h)
  const s1 = (4.76 * 240) / ((1 - r) * l2(250)),
    s2 = (5.43 * 240) / ((0.5 - r) ** 2 * l2(750))
  for (const n of [s1, s2, critical(250), critical(750)]) limit(203, n, 2)
  limit(203, 120 / s1 + (55 / critical(250)) ** 2, 4)
  limit(203, Math.hypot((120 * (1 - 2 * r)) / s2, 55 / critical(750)), 4)
}

// Пять оставшихся случаев. Сверяем и числа, и выводы, для которых важны знак и единица.
function requireCase(i, fragment) {
  const { id, number } = checks.get(i)
  const section = doc(id + '/references/limits.md').split('### Проверка ' + number + '\n')[1].split('\n### ')[0]
  assert(section.includes(fragment), number + ' / ' + fragment)
}

{
  const forces = [35, 41, 53, 71, 83]
  const rows = forces.slice(1).map((n, i) => n - forces[i])
  const peak = Math.max(...rows), area = 400 * 150
  eq(rows.reduce((a, b) => a + b), 48)
  requireCase(76, rows.join(', ') + ' кН')
  const demand = peak * 1000 / area
  limit(76, demand, 2)
  limit(76, peak / 15, 2)
  eq(+(peak > 15 && 48 / rows.length < 15), 1)
  // TR 066 (2020-11), 2.9–2.12. Очень шероховатая поверхность.
  const mu = (fc) => 0.8 + 0.2 * (Math.min(fc, 35) - 20) / 15
  const nu = (fc) => 0.55 * Math.min(1, Math.cbrt(30 / fc))
  requireCase(76, 'μ = 1,0 начинается с fck = 35 МПа')
  limit(76, mu(30), 5)
  limit(76, 0.5 * nu(30) * 17, 3)
  limit(76, Math.min(0.5 * 1.2 + mu(30) * 0.3, 0.5 * nu(30) * 17), 3)
  const rho = 120 / area, minRho = Math.max(0.2 * 3.2 / 500, 0.001)
  limit(76, minRho, 5)
  eq(+(rho >= minRho), 1)
  const fc = 0.85 * 35 / 1.5, steel = Math.min(30000 / 120, 500 / 1.15)
  const interlock = 0.2 * Math.cbrt(35)
  const friction = mu(35) * 0.5 * 0.8 * rho * steel
  const dowel = 0.9 * 0.9 * rho * Math.sqrt(500 / 1.15 * fc)
  const cap = 0.5 * nu(35) * fc
  const resistance = Math.min(cap, interlock + friction + dowel)
  for (const n of [interlock, friction, dowel, resistance, cap, demand / resistance]) limit(76, n, 5)
  limit(76, 2.10 - 1.80, 2)
}

{
  const P = 48000, L = 600, b = 100
  for (const k of [60, 15]) {
    const alpha = Math.sqrt(k / (200000 * 3))
    const N = (x) => P * Math.sinh(alpha * (L - x)) / Math.sinh(alpha * L)
    const tau = (x) => P * alpha / b * Math.cosh(alpha * (L - x)) / Math.sinh(alpha * L)
    limit(80, tau(0), 5)
    limit(80, tau(0) / k, 5)
    limit(80, (P - N(150)) / 1000, 3)
    eq(N(0), P)
    eq(N(L), 0)
    // Контроль равновесия численным интегрированием потока, шаг 0,1 мм.
    let sum = 0
    for (let i = 0; i < 6000; i++) sum += b * tau((i + 0.5) / 10) / 10
    eq(sum, P, 0.003)
  }
  limit(80, (13 / 12 - 1) * 100, 2)
  requireCase(80, 'трещина выросла, требование долговечности нарушено')
  const rotation = (x) => {
    const wall = 100 * x / 4, frame = 100 - wall
    eq(wall * 4, 100 * x)
    return (wall / 30000 - frame / 10000) / 4
  }
  limit(80, rotation(1), 6)
  eq(rotation(3), 0)
}

{
  limit(157, -3.1255 * 30.45 - 0.7776 * 47.93 - 132.11, 6)
  // Независимое интегрирование по участкам. Правило Симпсона точно до третьей степени.
  const L = 3, a = 1.5, EI = 18000, q = 12, k = 200000 * 300 / 3000
  const integrate = (end, f) => end * (f(0) + 4 * f(end / 2) + f(end)) / (6 * EI)
  const F = (x, y) => integrate(Math.min(x, y), z => (x - z) * (y - z))
  const w = x => integrate(x, z => q * (L - z) ** 2 / 2 * (x - z))
  const A = F(a, a), B = F(a, L), C = F(L, L)
  for (const n of [A, B, C, 1 / k]) limit(157, 1000 * n, 5)
  for (const n of [w(a), w(L)]) limit(157, 1000 * n, 6)
  const tip = w(L) - B * w(a) / A
  const compliance = C - B ** 2 / A
  const T = tip / (compliance + 1 / k), R = (w(a) - B * T) / A
  eq(w(a) - A * R - B * T, 0)
  eq(w(L) - B * R - C * T, T / k)
  for (const n of [R, T, q * L - R - T, q * L ** 2 / 2 - R * a - T * L, tip / compliance])
    limit(157, n, 5)
  limit(157, 1000 * T / k, 6)
  const reverseT = Math.max(0, -tip / (compliance + 1 / k))
  const reverseR = (-w(a) - B * reverseT) / A
  eq(reverseT, 0)
  limit(157, reverseR, 3)
  limit(157, 1000 * (-w(L) - B * reverseR), 7)
  requireCase(157, 'R = −38,250 кН')
}

{
  const interpolate = (ratio) => {
    const xi = Math.max(0, Math.min(1, ratio - 1))
    return 0.7 + xi * (2 - xi) * (0.9 - 0.7)
  }
  eq(interpolate(0.8), 0.7)
  eq(interpolate(2.3), 0.9)
  limit(203, interpolate(1.064), 6)
  for (const n of [979 + 20, 947]) limit(203, 640 / n, 3)
  const root = Math.sqrt(240 / 206000)
  limit(203, 1000 / 8 * root, 4)
  limit(203, 1000 / 30 + 25, 2)
  limit(203, 2 * 75 * root, 2)
  // Две полосы, перенос с собственных осей по теореме Штейнера.
  const I = b => 2 * (8 * b ** 3 / 12 + 8 * b * (4 + b / 2) ** 2)
  const min = 3 * 1000 * 8 ** 3
  for (const n of [I(60), min - I(60), I(75)]) limit(203, n)
  eq(+(I(60) >= min / 2 && I(60) < min && I(75) >= min), 1)
}

// Срезы испытаний. Результаты экспериментов отделены от расчётных сценариев.
{
  group = '076 / шов'
  const area = 500 * 200
  limit(76, 100 * 3 * Math.PI * 12 ** 2 / 4 / area, 4)
  for (const [series, stress] of [
    ['1, 2', [1.08, 0.99]],
    ['7–9', [2.10, 2.59, 2.04]],
    ['21, 22', [0.71, 1.11]],
  ]) {
    const force = stress.reduce((sum, t) => sum + t * area / 1000, 0) / stress.length
    const row = doc('existing-structures-retrofit/references/limits.md')
      .split('\n').find(line => line.startsWith('| ' + series + ' |'))
    assert(row, '076 / серия ' + series)
    const cells = row.split('|')
    assert.deepEqual(cells[3].trim().split(/, | и /).map(x => Number(x.replace(',', '.'))), stress)
    printed(cells[5], force, 2)
  }
  limit(76, 2.04 * area / 1000)
  limit(76, 2.59 * area / 1000)
  const rho = 109.5 / (250 * 250), fc = 0.85 * 35 / 1.5
  const dowel = 1.5 * 1.30 * rho * Math.sqrt(400 / 1.15 * fc)
  const cap = 0.3 * 0.55 * Math.cbrt(30 / 35) * fc
  const resistance = Math.min(dowel, cap)
  limit(76, rho, 6)
  limit(76, Math.max(0.12 * 3.2 / 400, 0.0005), 6)
  for (const n of [dowel, cap, 0.20 / resistance, 0.30 / resistance]) limit(76, n, 5)
  eq(+(0.20 < resistance && resistance < 0.30), 1)
  requireCase(76, 'αk2 = 1,30')
  requireCase(76, 'Второй вариант отклоните')

  requireCase(80, 'в таблице 0,90 ‰')
  const sigma = 210000 * 0.90 / 1000, N = sigma * 120 * 7 / 1000
  limit(80, sigma)
  limit(80, N, 2)
  limit(80, N * 0.95 * 0.19, 3)
  limit(80, 30 * 0.945, 3)
  limit(80, N * 1000 / (120 * 908), 3)
  limit(80, 13.7 - 6.2, 1)
  for (const n of [13.7 / 6.2, 1.96 / 0.61, 1.20 / 0.90]) limit(80, n, 3)
  for (const n of [293 / 80, 200 / 80]) limit(80, n, 4)
  requireCase(80, 'при 200 кН наблюдались сдвиг и отслоение')
  limit(80, 100 * (197.12 - 200) / 200, 2)
}

// Только числовые входы из двух наборов IDS. Точные десятичные сравнения без округления в Number.
{
  group = 'IDS / 101'
  const scale = 10n ** 18n
  function decimal(s) {
    assert(/^-?\d+\.\d{0,18}$/.test(s))
    const [whole, fraction] = s.split('.')
    return BigInt(whole + fraction.padEnd(18, '0'))
  }
  const abs = (n) => (n < 0n ? -n : n)
  // Эталон, четыре точки рабочей ветки по возрастанию, первая точка выпуска 1.0.
  const series = [
    ['100000.', '99999.8999989', '99999.899999', '100000.100001', '100000.1000011', '99999.8999989'],
    [
      '-1000000.',
      '-1000001.0000011',
      '-1000001.0000010000',
      '-999998.999999',
      '-999998.9999989',
      '-1000001.00000100001',
    ],
    [
      '-0.0000001',
      '-0.00000110000011',
      '-0.0000011000001',
      '0.0000009000001',
      '0.00000090000011',
      '-0.00000110000011',
    ],
    ['-1.', '-1.00000200001', '-1.0000020000', '-0.999998', '-0.9999979', '-1.00000200001'],
    ['1.', '0.9999979', '0.999998', '1.000002', '1.0000021', '0.9999979'],
    [
      '0.0000001',
      '-0.00000090000011',
      '-0.0000009000001',
      '0.0000011000001',
      '0.00000110000011',
      '-0.00000090000011',
    ],
    ['0.', '-0.0000011', '-0.000001', '0.000001', '0.0000011', '-0.0000011'],
  ]
  for (const release of [true, false]) {
    let strict = 0,
      inclusive = 0
    for (const [target, lo, lower, upper, hi, old] of series) {
      const v = decimal(target)
      const sample = [release ? old : lo, lower, upper, hi]
      for (const [idx, raw] of sample.entries()) {
        const difference = abs(decimal(raw) - v) * 1000000n - abs(v) - scale
        const expected = idx === 1 || idx === 2
        if (difference < 0n === expected) strict++
        if (difference <= 0n === expected) inclusive++
        eq(Number(difference <= 0n), Number(expected))
      }
    }
    limit(101, strict)
    limit(101, inclusive)
    eq(strict, 14)
    eq(inclusive, 28)
  }
  // Рабочая ветка. В выпуске 1.0 не нормализуем повреждённые записи диапазонов.
  for (const [op, fail, pass] of [
    [(x) => x > 0n, '0.000000', '0.0000001'],
    [(x) => x >= 0n, '-0.0000001', '0.000000'],
    [(x) => x < 0n, '0.000000', '-0.0000001'],
    [(x) => x <= 0n, '0.00000001', '0.000000'],
  ]) {
    eq(+op(decimal(fail)), 0)
    eq(+op(decimal(pass)), 1)
  }
  // Выпуск 1.0, Documentation/testcases/tolerance. Префиксы сохраняем без исправления.
  let damaged = 0, readable = 0, matches = 0
  for (const [op, fail, pass] of [
    [(x) => x > 0n, '0.0000009', '\u0016\u00160.000001'],
    [(x) => x >= 0n, '-0.0000011', '-0.000001'],
    [(x) => x < 0n, '-0.0000009', '\u0016\u0016-0.000001'],
    [(x) => x <= 0n, '0.0000011', '0.000001'],
  ]) {
    for (const [expect, raw] of [fail, pass].entries()) {
      if (raw.startsWith('\u0016\u0016')) {
        assert.throws(() => decimal(raw), assert.AssertionError)
        damaged++
        continue
      }
      readable++
      if (+op(decimal(raw)) === expect) matches++
    }
  }
  eq(damaged, 2)
  eq(readable, 6)
  eq(matches, 2)
  requireCase(101, 'совпадают ' + matches + ' из ' + readable)
  const distance = (v, x) => abs(decimal(x) - decimal(v)) * 1000000n - abs(decimal(v)) - scale
  assert.equal(distance('-1.', '-1.'), -2n * scale)
  assert.equal(distance('-1.', '-0.999998'), 0n)
  assert(distance('-1.', '-0.9999979') > 0n)
  // При v = −1 оба конца буквального интервала релиза совпадают.
  const v = decimal('-1.')
  assert.equal(v * 999999n - scale, v * 1000001n + scale)
  // Записанные ответы файлового прогона. Это проверка протокола, не вызов IfcTester.
  const [header, ...records] = readFileSync(new URL('../audit/ids-observed.tsv', import.meta.url), 'utf8')
    .trimEnd().split(/\r?\n/)
  assert.equal(header, 'set\tcase\toperator\treference\tinput\texpected\tifctester')
  const seen = new Set(), counts = new Map(), probes = new Set()
  const range = {
    minExclusive: x => x > 0n, minInclusive: x => x >= 0n,
    maxExclusive: x => x < 0n, maxInclusive: x => x <= 0n,
  }
  for (const line of records) {
    const fields = line.split('\t')
    assert.equal(fields.length, 7)
    const [set, name, op, v, raw, expected, actual] = fields
    const key = set + '/' + name
    assert(!seen.has(key), key)
    seen.add(key)
    const local = set === 'local'
    const bucket = set + (op === 'eq' ? '/eq' : '/range')
    if (!counts.has(bucket)) counts.set(bucket, [0, 0, 0])
    const c = counts.get(bucket)
    if (!local) assert.match(name, /^(pass|fail)[_-].*\.ids$/)
    assert.equal(expected, local ? '-' : name.slice(0, 4))
    if (raw.startsWith('\\x16\\x16')) {
      assert(set === 'release' && op.endsWith('Exclusive') && expected === 'pass')
      assert.equal(actual, 'blocked', key)
      c[2]++
      continue
    }
    const a = decimal(v), b = decimal(raw)
    if (op === 'eq') {
      // Для 0.9.0 проверяем отдельно наблюдаемую относительную полосу и модель с модулем.
      const relative = abs(b - a) * 1000000n <= abs(a)
      assert.equal(actual, relative ? 'pass' : 'fail', '101 / ответ ' + key)
      if (local) {
        assert(['-1.', '0.', '1.'].includes(v))
        const delta = (abs(a) + scale) / 1000000n
        const d = abs(b - a)
        const type = new Map([[0n, 'centre'], [delta / 2n, 'half'],
          [delta - 10000000n, 'inside'], [delta, 'edge'], [delta + 10000000n, 'outside']])
        assert(type.has(d) && name.endsWith('-' + type.get(d)), key)
        probes.add(a + '/' + b)
        c[actual === 'pass' ? 0 : 1]++
        continue
      }
      assert.equal(distance(v, raw) === 0n, expected === 'pass', key)
      assert(distance(v, raw) >= 0n, key)
    } else {
      assert.equal(a, 0n)
      assert.equal(actual, range[op](b) ? 'pass' : 'fail', key)
    }
    c[actual === expected ? 0 : 1]++
  }
  assert.equal(probes.size, 27)
  assert.deepEqual(Object.fromEntries(counts), {
    'release/eq': [14, 14, 0], 'release/range': [2, 4, 2],
    'devel/eq': [14, 14, 0], 'devel/range': [8, 0, 0], 'local/eq': [7, 20, 0],
  })
  requireCase(101, 'Для 70 сравнений совпали 38 ответов, разошлись 32')
  requireCase(101, 'Валидатор принял 7 из 27')
  eq(records.length, 99)
  const v1 = '-1000001.0000010000',
    v2 = '-1000001.00000100001'
  assert(decimal(v1) !== decimal(v2))
  eq(Number(v1), Number(v2), 0)
}

// Последние четыре строки исходной выборки. Проверяем выбор ветви и напечатанный ответ.
{
  const review = doc('timber-steel-design/references/review.md')
  const joint = doc('existing-structures-retrofit/references/review.md')
  const section = (src, title) => {
    const part = src.split('### ' + title + '\n')[1]
    assert(part, title)
    return part.split('\n### ')[0]
  }
  const fire = section(review, 'Лиственная древесина без огнезащиты')
  const plate = section(review, 'Наружный ряд торцевой пластины')
  const seam = section(joint, 'Как выбрать строку для контактного шва')
  group = 'Шов / 507'
  assert(joint.includes('последняя колонка начинается с 35 МПа'), '507 / порог трения')
  const patch = d => 25 * 1000 / (Math.PI * (d / 2) ** 2)
  const category = d => patch(d) >= 3 ? 'very rough' : patch(d) >= 1.5 ? 'rough' : 'check surface'
  for (const d of [100, 104]) printed(seam, patch(d), 3)
  assert.equal(category(100), 'very rough')
  assert.equal(category(104), 'rough')
  assert.equal(category(146), 'check surface')
  const fc = Math.min(30, 40)
  const mu = (0.8 * (35 - fc) + 1 * (fc - 20)) / (35 - 20)
  printed(joint.split('| 507 |')[1].split('\n')[0], mu, 5)
  const capacity = (ca, friction) => Math.min(ca * 1.2 + friction * 0.30, 0.5 * 0.55 * 17)
  const corrected = capacity(0.5, mu), wrong = capacity(0.5, 1)
  for (const n of [corrected, wrong, capacity(0.4, 0.7), 0.89 / wrong, 0.89 / corrected])
    printed(seam, n, 3)
  eq(+(corrected < 0.89 && wrong > 0.89), 1)
  const sampling = area => Math.max(5, Math.ceil(area / 100))
  eq(sampling(360), 5)
  eq(sampling(620), 7)

  group = 'Обугливание / 1207–1208'
  function rates(rho, beech = false) {
    if (rho < 290) return null
    if (beech) return [0.65, 0.80]
    const fraction = Math.min(1, (rho - 290) / 160)
    return [0.65 - 0.15 * fraction, 0.70 - 0.15 * fraction]
  }
  const minWidth = depth => depth < 13 ? 8.15 * depth : 80 + 2 * depth
  assert.equal(rates(289), null)
  assert.deepEqual(rates(600), rates(450))
  eq(minWidth(10), 81.5)
  eq(minWidth(13), 106)
  const r1207 = review.split('| 1207 |')[1].split('\n')[0]
  printed(r1207, minWidth(30 * rates(290)[0]))
  printed(r1207, 30 * rates(290, true)[1], 1)
  const threshold = minWidth(30 * rates(370)[0])
  printed(fire, threshold, 1)
  eq(+(110 < threshold && 120 >= threshold), 1)
  printed(fire, 30 * 0.59, 2)
  const sections = rows(fire, 'ρk, кг/м³ | β₀', 3)
  assert.deepEqual(sections.map(row => +row[0]), [290, 370, 450])
  for (const [rho, first, nominal, depth, dims, W] of sections) {
    const [one, multi] = rates(+rho)
    eq(first, one)
    eq(nominal, multi)
    const loss = 30 * multi + 7
    eq(depth, loss)
    const [width, height] = dims.split(' × ')
    eq(width, 160 - 2 * loss)
    eq(height, 240 - loss)
    eq(W, width * height ** 2 / 6000, 0.005)
  }

  group = 'Торцевая пластина / 1613'
  const m = 40, ex = 60, bp = 300, w = 160, e = (bp - w) / 2
  const n = Math.min(ex, 1.25 * m)
  const cp = Math.PI * m + Math.min(Math.PI * m, w, 2 * e)
  const nc = Math.min(bp / 2, 4 * m + 1.25 * ex, 2 * m + 0.625 * ex + Math.min(e, w / 2))
  const bolt = 0.9 * 800 * 245 / 1.25 / 1000
  printed(plate, cp, 2)
  printed(plate, nc)
  printed(plate, bolt, 2)
  printed(plate, Math.ceil(667 * 1000 * 1.25 / (2 * 800 * 0.9)))
  const data = rows(plate, 't, мм | F₁', 3)
  assert.deepEqual(data.map(row => +row[0]), [12, 20, 24])
  for (const [i, [t, F1, F2, F3, mechanism]] of data.entries()) {
    const moment = l => 275 * l * t ** 2 / 4000
    const a = 4 * moment(Math.min(cp, nc)) / m
    const b = (2 * moment(nc) + n * 2 * bolt) / (m + n)
    const c = 2 * bolt
    for (const [x, y] of [[F1, a], [F2, b], [F3, c]]) eq(x, y, 0.005)
    const modes = [a, b, c]
    const governing = modes.indexOf(Math.min(...modes))
    eq(governing, i)
    assert.equal(mechanism, ['Текучесть пластины', 'Изгиб пластины и растяжение болтов', 'Растяжение болтов'][governing])
    if (governing === 1) {
      // На половине тавра момент от внешней силы у болта уравновешен пластическим моментом и Q·n.
      const Q = (b * m / 2 - moment(nc)) / n
      eq(b / 2 + Q, bolt)
      printed(plate, Q, 2)
      printed(plate, 260 / b, 3)
      printed(plate, 260 / c, 3)
      eq(+(b < 260 && 260 < c), 1)
    }
  }
}

// Срез 78 строк. У каждой проверки свой ключ, числа из адресов ссылок не используются.
{
  const item = (id, line) => {
    const row = supplement(id)
      .split('\n')
      .find((s) => s.startsWith('| ' + line + ' | '))
    group = id + ' / строка ' + line
    assert(row, group)
    const body = row
      .split(' | ')[2]
      .replace(/\]\([^)]+\)/g, ']')
      .replaceAll('−', '-')
    return (n, digits = 0) => printed(body, n, digits)
  }
  const bim = (n) => item('bim-management', n)
  for (const [n, total, abstract] of [
    [608, 653, 97],
    [609, 776, 123],
    [610, 876, 133],
  ]) {
    bim(n)(total)
    bim(n)(abstract)
  }
  bim(703)(90 / 60, 2)
  bim(795)(645 + 115)
  const power = item('building-acoustics', 934)
  for (const alpha of [0.88, 0.95, 0.97, 0.7]) power(10 * alpha, 1)
  const gypsum = (n) => item('building-materials', n)
  gypsum(280)((100 * 1.5 * 18.015) / 172.17, 2)
  gypsum(283)((100 * 18.015) / 2 / 136.14, 2)
  gypsum(286)(136.14 - 56.08, 2)
  // ГОСТ EN 673. Вязкость в Па·с, λ в Вт/(м·К), теплоёмкость в Дж/(кг·К).
  const gases = [
    [1.232, 1.761e-5, 0.02496, 1008],
    [1.699, 2.164e-5, 0.01684, 519],
    [3.56, 2.4e-5, 0.009, 245],
    [5.689, 2.226e-5, 0.00529, 161],
  ]
  const glazing = (n) => item('building-physics-thermal-moisture', n)
  for (const [gas, values] of gases.entries()) {
    const [rho, eta, k, c] = values.map((p, j) => 0.9 * p + 0.1 * gases[0][j])
    for (const dual of [false, true]) {
      const gap = dual ? 0.012 : 0.016,
        check = glazing(dual ? 544 : 543)
      const rad = (e) => (4 * 5.67e-8 * 283 ** 3) / (1 / e + 1 / 0.837 - 1)
      const R = (dt, e) => {
        const gr = (9.81 * gap ** 3 * dt * rho ** 2) / (283 * eta ** 2)
        const pr = (eta * c) / k
        const nu = Math.max(1, 0.035 * (gr * pr) ** 0.38)
        const h = (nu * k) / gap
        if (!dual && gas === 1) {
          check(nu, 4)
          check(rad(e), 4)
          check(h, 4)
        }
        return 1 / (h + rad(e))
      }
      let resistance
      if (!dual) resistance = R(15, 0.05)
      else {
        let first = 7.5
        for (let it = 0; it < 100; it++) {
          const cold = R(first, 0.1),
            warm = R(15 - first, 0.837)
          const next = (15 * cold) / (cold + warm)
          if (Math.abs(first - next) < 1e-10) {
            resistance = cold + warm
            break
          }
          first = next
        }
        assert(Number.isFinite(resistance), 'Итерации стеклопакета не сошлись')
        if (gas === 2) {
          check(first, 2)
          check(15 - first, 2)
        }
      }
      check(1 / (0.012 + 1 / 25 + 1 / 7.7 + resistance), 4)
    }
  }
  const pipe = item('building-services-tga', 714)
  const angle = 2 * Math.acos(1 - 2 * 0.6),
    wet = (0.25 ** 2 * (angle - Math.sin(angle))) / 8
  pipe(wet, 5)
  pipe(0.7 * wet * 1000, 2)
  const rc = (n) => item('concrete-detailing', n)
  rc(606)(Math.min(10 * 20, 300))
  rc(606)(Math.min(15 * 20, 500))
  rc(606)(Math.min(10 * 20, 300, 360 / 2))
  rc(672)(0.001 * 350 * Math.min(300 / 2, 200), 2)
  for (const d of [8, 10]) rc(672)((Math.PI * d * d) / 4, 2)
  rc(690)(6 * 8)
  rc(762)(3 / 0.25)
  for (const d of [16, 20]) rc(1254)(d * (d < 20 ? 5 : 8))
  rc(1259)(Math.min(2 * 160, 400))
  rc(1259)((((Math.PI * 10 ** 2) / 4) * 1000) / 200, 2)
  rc(1262)(4 / 0.2)
  item('existing-structures-retrofit', 507)(48 / 0.6 / 0.4 / 1000, 2)
  const fire = (n) => item('fire-protection-building', n)
  fire(374)(20 + 8 + 16 / 2)
  for (const speed of [0.9, 1.2]) fire(549)((13 - 3) * speed)
  fire(998)((900 - 300) / 3 + 1)
  const soil = (n) => item('geotechnics-foundations', n)
  soil(808)(2 * 80 - (800 - 650))
  soil(862)(0.3 * 30)
  soil(862)(4000 * 0.003)
  const neutral = Math.sqrt((5 * 0.01) ** 2 + 2 * 5 * 0.01) - 5 * 0.01
  soil(864)(neutral, 5)
  soil(864)(250 * neutral, 2)
  const stone = (n) => item('masonry-construction', n)
  stone(340)(1.5 * 0.85, 3)
  stone(345)(1.4 * 0.8, 2)
  stone(345)(1.3 * 0.7, 2)
  for (const k of [0.44, 0.52]) stone(1040)(0.3 / k, 3)
  const lintel = item('openings-windows-doors', 490)
  lintel(3000 / 200)
  lintel(3000 / 150)
  item('roofing-waterproofing', 876)(160 * 1.1)
  const seismic = (n) => item('seismic-design', n)
  seismic(1341)((120 + 110) / (105 + 95), 2)
  seismic(1341)((85 + 110) / (105 + 95), 3)
  for (const q of [10, 20]) seismic(1355)(q * 3.5)
  const stair = item('stairs-vertical-circulation', 976),
    q = 1.35 * 7.89 + 1.5 * 3
  stair(q, 4)
  stair((q * 2.75 ** 2) / 8, 4)
  stair((q * 2.75 ** 2) / 8, 2)
  stair((q * 2.75) / 2, 2)
  const str = (n) => item('structural-analysis', n)
  for (const k of [0.5, (0.5 + 1 / 3) / 2]) str(787)(k * ((18 * 3 ** 2) / 2 + 5 * 3))
  const eccentricity = 30 + Math.max(3600 / 600, 300 / 30, 10),
    critical = (Math.PI ** 2 * 2400) / 3 ** 2
  str(1202)(eccentricity)
  str(1202)(critical, 2)
  str(1202)((600 * eccentricity) / 1000 / (1 - 600 / critical), 2)
  str(1209)(100 * 0.33)
  item('structural-systems', 1194)(Math.max(30, 18 + 17))
  item('structural-systems', 1194)(Math.max(30, 10 + 12))
  item('timber-building-renovation', 415)(((56 - 50) * 100) / 50)
  item('timber-building-renovation', 416)(16000 / 20 ** 2, 1)
  const wood = (n) => item('timber-steel-design', n)
  for (const E of [9, 6]) wood(385)(E * 0.75, 2)
  wood(388)(3500 / 1400, 2)
  wood(390)(2 * (1 + 2.25), 2)
  wood(392)(2 * (1 + 1.5) * 1.1 ** 4, 2)
  wood(395)(1.2 * (1 + 3), 1)
  for (const k of [2.25, 3]) wood(396)(1.6 * (1 + k), 2)
  const EA = 10000 * 100 * 40
  const gamma = 1 / (1 + (Math.PI ** 2 * EA * 100) / (2000 * 4000 ** 2))
  const rigidity =
    2 * ((10000 * 100 * 40 ** 3) / 12 + gamma * EA * 120 ** 2) + (6000 * 10 * 200 ** 3) / 12
  wood(447)(gamma, 5)
  wood(447)(rigidity / 1e11, 4)
  wood(447)((10 * gamma * EA * 120 * 100) / rigidity, 3)
  wood(449)((2 * 1.5 * 100 * (80 - 10)) / 1000)
  for (const k of [0.65, 0.7]) wood(1207)(30 * k, 1)
  for (const [a, b] of [
    [0.65, 0.5],
    [0.7, 0.55],
  ])
    wood(1208)(a + ((b - a) * (370 - 290)) / (450 - 290), 3)
  wood(1210)(20 - 10 * 0.9)
  wood(1211)(Math.sqrt(20 / 12), 3)
  eq(Math.sqrt(450 / 600) * Math.sqrt(20 / 15), 1)
  wood(1350)((50 * 6 ** 2) / 8)
  wood(1350)(225 / (1012 * 0.235), 3)
  wood(1350)(1112 * 0.235, 2)
  wood(1368)((800 / 8) * Math.sqrt(240 / 206000), 4)
  wood(1370)((160 - -80) / 160, 2)
  for (const factor of [1, 0.5])
    wood(1612)(((factor * 360 * 400) / 1.25 + (235 * 1200) / Math.sqrt(3)) / 1000, 2)
  const modes = [(4 * 6000) / 40, (2 * 6000 + 30 * 400) / (40 + 30), 400]
  wood(1613)(Math.min(...modes), 2)
  const xi = 1 - 60000 / (0.712 * 12 * 20000)
  wood(1648)(xi, 5)
  wood(1648)(3 / xi, 3)
  wood(1648)(60000 / 20000 + 3e6 / xi / 666667, 2)
  wood(1661)(6000 / 1200)
  wood(1661)(235 * 0.61, 2)
  wood(1661)(206000 * 0.73)
}

console.log('Числовых проверок: ' + tested)
