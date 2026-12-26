// Проверка учебных чисел и границ. Ни график, ни обмеры объекта не заменяет.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'

const skill = path => readFileSync(new URL('../skills/' + path, import.meta.url), 'utf8')
const text = skill('building-planning-spatial/references/ru.md')
const router = skill('construction-skills-router/SKILL.md')
const printed = (s, body = text) => assert(body.includes(s), 'Инсоляция: ' + s)
const decimal = x => x.toFixed(2).replace('.', ',')
const angle = span => Math.atan2(0.30, span) * 180 / Math.PI
printed('arctan(d/b) = ' + decimal(angle(1.50)) + '°')
printed('11,31° = ' + decimal(180 - 2 * angle(1.50)) + '°')
printed('arctan(d/h) = ' + decimal(angle(1.40)) + '°, световой угол ' + decimal(90 - angle(1.40)) + '°')
for (const scale of [500, 1000]) {
  const shadow = 12 * 100 / Math.tan(47 * Math.PI / 180) / scale
  printed('1:' + scale + ' получаем ' + decimal(shadow) + ' см')
}

// Проверяем графики В.13 и В.28. Предел широты относится к выбору графика.
const at = (h, m) => h * 60 + m
const clock = t => [Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, '0')).join(':')
const sunrise = at(4, 52), sunset = at(19, 8)
printed('Восход ' + clock(sunrise) + ', заход ' + clock(sunset))
printed('не более чем на 1,0°')
const eligible = lat => Math.abs(lat - 54.5) <= 1
assert.deepEqual([53.49, 53.5, 55, 55.5, 55.51].map(eligible), [false, true, true, true, false])
const margins = (lat, photo = false) => lat > 58 ? [90] : lat === 58 && !photo ? [60, 90] : [60]
const clip = ([a, b], lo, hi) => Math.max(0, Math.min(b, hi) - Math.max(a, lo))
const [margin] = margins(55)
const start = sunrise + margin, end = sunset - margin
printed(clock(start) + '-' + clock(end) + ', всего ' + (end - start) + ' мин')
printed('по 60 мин южнее 58° с. ш. и по 90 мин севернее')
printed('п. 8.5 прямо включает 58° в случай 60 мин')
const morning = m => clip([60, 180], m, 720 - m)
assert.deepEqual(margins(58, true).map(morning), [120])
assert.deepEqual(margins(59).map(morning), [90])
printed('остаётся ' + margins(58).map(morning).join(' либо ') + ' мин')

// Рисунок В.18 (58°, 22 апреля). Широта графика не определяет зону участка.
const rise58 = at(4, 42), set58 = at(19, 18)
const base = lat => lat > 58 ? 150 : lat < 48 ? 90 : 120
printed('восход ' + clock(rise58) + ' и заход ' + clock(set58))
printed('Длина дня ' + (set58 - rise58) + ' мин')
printed('по 60 мин как рабочее допущение')
printed('В обоих расчётах сохраняйте центральную зону')
printed('При широте 58° с. ш.', router)
const bounds = m => [rise58 + m, set58 - m]
for (const m of margins(58)) {
  const [a, b] = bounds(m)
  printed('по ' + m + ' мин остаётся ' + clock(a) + '-' + clock(b) + ', всего ' + (b - a) + ' мин')
}
const sites = [57.9999, 58, 58.0001]
assert.deepEqual(sites.map(x => x.toFixed(2)), ['58.00', '58.00', '58.00'])
assert.deepEqual(sites.map(x => margins(x)), [[60], [60, 90], [90]])
assert.deepEqual(sites.map(base), [120, 120, 150])
assert.deepEqual(sites.map(x => margins(x, true)), [[60], [60], [90]])
printed('непрерывный минимум соответственно ' + base(sites[0]) + ' и ' + base(sites[2]) + ' мин')

// Минутная шкала для одиночного окна. В таблице нет коротких промежутков тени.
const time = s => at(...s.split(':').map(Number))
function checkWindow(spans, m, lat) {
  const [a, b] = bounds(m)
  const periods = []
  let current = 0, last = null
  for (let t = a; t < b; t++) {
    if (spans.some(([lo, hi]) => lo <= t && t < hi)) {
      if (!current && last !== null) assert(t - last > 10, 'Короткий перерыв требует проверки по п. 3.12')
      current++
    } else if (current) {
      periods.push(current)
      current = 0
      last = t
    }
  }
  if (current) periods.push(current)
  const sum = periods.reduce((s, x) => s + x, 0)
  const longest = Math.max(0, ...periods)
  const ok = longest >= base(lat) || (longest >= 60 && sum >= base(lat) + 30)
  return { sum, ok }
}
const audit = readFileSync(new URL('../audit/standards.md', import.meta.url), 'utf8').replaceAll('\r', '')
const table58 = audit.split('| Случай на 58° |')[1].split('\n\n')[0].split('\n').slice(2)
assert.equal(table58.length, 7)
let sensitive = 0
for (const line of table58) {
  const [, name, raw, first, second, result] = line.split('|').map(s => s.trim())
  const spans = raw.split(' и ').map(s => s.split('-').map(time))
  assert(spans.every(([a, b]) => a < b && a >= rise58 && b <= set58))
  const [x, y] = margins(58).map(m => checkWindow(spans, m, 58))
  const label = ({ sum, ok }) => sum + (ok ? ' да' : ' нет')
  assert.deepEqual([first, second], [label(x), label(y)], 'Инсоляция: ' + name)
  assert(x.sum >= y.sum && x.sum - y.sum <= 60)
  assert.equal(result, x.ok === y.ok ? 'Устойчив' : 'Зависит')
  if (x.ok !== y.ok) sensitive++
  if (name === 'Пример маршрутизатора') printed(raw, router)
}
assert.equal(sensitive, 3)
const fixed = [[at(6, 12), at(8, 12)]]
assert.deepEqual(sites.map(lat => checkWindow(fixed, margins(lat)[0], lat).ok), [true, true, false])
assert.deepEqual(checkWindow([[at(5, 42), at(8, 12)]], 90, 58), {sum: 120, ok: true})

// Только один разрыв одного окна. Время в тени не прибавляется.
function single([[a, b], [c, d]]) {
  assert(a < b && b <= c && c < d)
  const total = b - a + d - c
  const longest = Math.max(b - a, d - c)
  const continuous = c - b <= 10 ? total : longest
  return [total, continuous, continuous >= 120 || (total >= 150 && longest >= 60)]
}
const east = finish => [[Math.max(start, at(5, 30)), at(6, 40)], [at(6, 50), Math.min(end, finish)]]
assert.deepEqual(single(east(at(8, 0))), [118, 118, false])
assert.deepEqual(single(east(at(8, 2))), [120, 120, true])
printed('48 + 70 = ' + single(east(at(8, 0)))[0] + ' мин')
const gap = minutes => single([[at(9, 0), at(10, 0)], [at(10, minutes), at(11, 10)]])
assert.deepEqual(gap(10), [120, 120, true])
assert.deepEqual(gap(11), [119, 60, false])
printed('130 − 10 = ' + gap(10)[1] + ' мин непрерывной')
printed('в 10:11 остаётся ' + gap(11)[0] + ' мин суммарно')
assert.deepEqual(single([[0, 65], [75, 159]]), [149, 149, true])
assert.deepEqual(single([[0, 65], [76, 160]]), [149, 84, false])
assert.deepEqual(single([[0, 65], [76, 161]]), [150, 85, true])
assert.deepEqual(single([[0, 59], [80, 139]]), [118, 59, false])
const example = [[at(9, 0), at(10, 5)], [at(11, 0), at(12, 24)]]
assert.deepEqual(single(example), [149, 84, false])
printed('Для одной комнаты с одним окном', router)
printed('Перерыв ' + (example[1][0] - example[0][1]) + ' мин. Максимум 84', router)

// Примечание 2. По одному непрерывному отрезку каждого окна.
function two([a, b], [c, d]) {
  return b - a + d - c - clip([a, b], c, d)
}
assert.equal(two([0, 65], [120, 204]), 149)
assert.equal(two([0, 90], [60, 120]), 120)
assert.equal(two([0, 90], [0, 90]), 90)
const roomA = [30, 31, 45].map(m => two([at(9, 0), at(10, 0)], [at(10, m), at(12, 0)]))
assert.deepEqual(roomA, [150, 149, 135])
assert(roomA.every(n => n >= 120))
printed('60 + 90 = ' + roomA[0] + ' мин непрерывной')
printed(roomA[0] + ', ' + roomA[1] + ' и ' + roomA[2] + ' мин по п. 3.12')
printed('Все три значения достигают 120 мин')
printed('нужно ' + 12 * 10 / 2 + ' м²')
printed('5,99 × 10 = ' + decimal(5.99 * 10) + ' м² недостаточно')
printed('дают ' + [0.50, 1, 0.75].reduce((s, f) => s + 60 * f, 0) + ' мин суммарно')
printed('ГОСТ Р 21.514-2025', skill('construction-drawing-sketching/SKILL.md'))
