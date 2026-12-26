// Сравнение представлений x на записанных парах. Эталон v сохраняется десятичным.
// Ветви эксперимента не изменяют ни ожидаемых ответов, ни протокола IfcTester.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').replaceAll('\r', '')
const records = read('audit/ids-observed.tsv').trimEnd().split('\n').slice(1)
const abs = x => x < 0n ? -x : x

// Точные дроби для конечных чисел набора, включая экспоненциальную запись Number.
function decimal(raw) {
  const match = /^(-?\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(raw)
  assert(match, raw)
  const [, whole, digits = '', exp = '0'] = match
  const p = Number(exp) - digits.length
  assert(Math.abs(p) <= 400)
  const n = BigInt(whole + digits)
  return p < 0 ? [n, 10n ** BigInt(-p)] : [n * 10n ** BigInt(p), 1n]
}

function binary64(raw) {
  const x = Number(raw)
  assert(Number.isFinite(x))
  if (x === 0) return [0n, 1n]
  const view = new DataView(new ArrayBuffer(8))
  view.setFloat64(0, x)
  const bits = view.getBigUint64(0)
  const exponent = Number((bits >> 52n) & 2047n)
  const fraction = bits & ((1n << 52n) - 1n)
  const significand = exponent ? (1n << 52n) + fraction : fraction
  const n = x < 0 ? -significand : significand
  const p = BigInt((exponent || 1) - 1023 - 52)
  return p < 0n ? [n, 1n << -p] : [n << p, 1n]
}

function difference([v, q], [x, r]) {
  return abs(x * q - v * r) * 1000000n - (abs(v) + q) * r
}
const shortest = s => decimal(String(Number(s)))
const checks = {
  source: (v, x) => difference(decimal(v), decimal(x)) <= 0n,
  shortest: (v, x) => difference(decimal(v), shortest(x)) <= 0n,
  binary: (v, x) => difference(decimal(v), binary64(x)) <= 0n,
  strict: (v, x) => difference(decimal(v), shortest(x)) < 0n,
  sequential(v, x) {
    const t = Number(v), d = Math.abs(t) * 1e-6
    return t - d - 1e-6 <= Number(x) && Number(x) <= t + d + 1e-6
  },
  grouped(v, x) {
    const t = Number(v), d = Math.abs(t) * 1e-6 + 1e-6
    return t - d <= Number(x) && Number(x) <= t + d
  },
}
const range = {
  minExclusive: d => d > 0n, minInclusive: d => d >= 0n,
  maxExclusive: d => d < 0n, maxInclusive: d => d <= 0n,
}
const failures = Object.fromEntries(Object.keys(checks).map(k => [k, []]))
const lost = []
let count = 0, ranges = 0
for (const line of records) {
  const [set, name, op, v, x, expected] = line.split('\t')
  if (set === 'release' && op === 'eq' && checks.source(v, x) !== checks.shortest(v, x)) lost.push(x)
  if (set !== 'devel') continue
  count++
  assert.equal(name.split('-')[0], expected)
  if (op !== 'eq') {
    // Границы диапазона сравниваются без добавки на равенство.
    const [a, q] = decimal(v), [b, r] = decimal(x)
    assert.equal(range[op](b * q - a * r), expected === 'pass', name)
    ranges++
    continue
  }
  for (const [k, check] of Object.entries(checks)) {
    if (check(v, x) !== (expected === 'pass')) failures[k].push(x)
  }
}
assert.equal(count, 36)
assert.equal(ranges, 8)
const scores = Object.fromEntries(Object.entries(failures).map(([k, f]) => [k, count - f.length]))
assert.deepEqual(scores, {source: 36, shortest: 36, binary: 30, strict: 22, sequential: 34, grouped: 34})
assert.deepEqual(lost, ['-1000001.00000100001'])
assert.deepEqual(failures.sequential.sort(), ['-1.0000020000', '1.000002'])
assert.deepEqual(failures.grouped.sort(), ['-0.0000009000001', '0.0000009000001'])
assert.equal(difference(decimal('1.'), decimal('1.000002')), 0n)
assert(difference(decimal('1.'), binary64('1.000002')) > 0n)
assert(checks.source('-1000000.', '-1000001.0000010000'))
assert(!checks.source('-1000000.', lost[0]))
assert(checks.shortest('-1000000.', lost[0]))
const guide = read('skills/ifc-model-validation/references/limits.md')
const labels = {
  source: 'исходная десятичная запись',
  shortest: 'кратчайшая обратимая запись',
  binary: 'точное значение binary64',
  strict: 'кратчайшая запись со строгими границами',
  sequential: 'последовательное сложение',
  grouped: 'предварительная сумма поправок',
}
for (const [k, label] of Object.entries(labels)) {
  const part = label + ' даёт ' + scores[k] + ' из ' + count
  assert(guide.includes(part), 'IDS 101 / ' + part)
}
assert(guide.includes('восстановить исходные цифры по одному binary64 нельзя'), 'IDS 101 / потеря цифр')
