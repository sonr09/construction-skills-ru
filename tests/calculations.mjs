// Сравнение напечатанных результатов с независимым пересчётом.
// Десятичная запятая и точность округления взяты из самих таблиц.
import assert from 'node:assert/strict'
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
for (const [d, l, partial] of rows(rc, 'd, мм | Базовая длина')) {
  const exact = (435 * d) / 10.5
  eq(exact, l, 0.005)
  eq(Math.ceil(0.8 * exact - 1e-9), partial)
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

console.log('Числовых проверок: ' + tested)
