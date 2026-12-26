// Срез 2993423 хранит исходные решения. Текущие берём из навыков.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, lstatSync, existsSync } from 'node:fs'
import { inspect } from './text-review.mjs'
const root = new URL('../', import.meta.url)
const read = (f) => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n')
const scope = read('audit/scope-208.tsv')
assert.equal(
  createHash('sha256').update(scope).digest('hex'),
  'd63eb9855464ceb84b59c878682411c8d7a68b010343b667013a0bd14573e569',
  'Изменён срез ограничений',
)
const { groups, stats } = inspect()
const index = new Map(groups.map((g) => [g.id + ':' + g.numbers, g]))
const details = new Map(),
  methods = new Set(),
  sections = new Set()
for (const { id, name } of stats) {
  const base = 'skills/' + id + '/',
    file = base + 'references/limits.md'
  const link = read(base + 'SKILL.md').includes('(references/limits.md)')
  assert.equal(link, existsSync(new URL(file, root)), id)
  if (!link) continue
  sections.add(id)
  const [intro, ...blocks] = read(file).split(/^### Проверка /m)
  assert(intro.startsWith('# ' + name + '\n'), id)
  for (const block of blocks) {
    const m = block
      .trimEnd()
      .match(/^(\d{3})\n\n\*\*(.+)\*\*\. Строки ([\d, ]+)\.\n\n([^\n]+)\n\n([\s\S]+)$/)
    assert(m, 'Формат проверки ' + id + ' ' + block.slice(0, 30))
    const [, n, title, numbers, summary, method] = m
    assert(!details.has(n), 'Повтор проверки ' + n)
    assert(method.length >= 100 && !methods.has(method), 'Неполный или повторный разбор ' + n)
    methods.add(method)
    details.set(n, { id, name, file, title, numbers, summary, method })
  }
}
const entries = scope
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((line, i) => {
    const [n, id, numbers, issue] = line.split('\t')
    assert.equal(n, String(i + 1).padStart(3, '0'))
    const d = details.get(n),
      g = index.get(id + ':' + numbers)
    assert(g && d && d.id === id && d.numbers === numbers, 'Неверная привязка ' + n)
    const anchor = '#проверка-' + n
    assert.equal(
      g.note,
      d.summary + ' См. [проверку ' + n + '](limits.md' + anchor + ').',
      'Расхождение решения ' + n,
    )
    return {
      ...d,
      n,
      issue,
      status: g.status,
      src: g.source + '.txt',
      ref: d.file + anchor,
      count: numbers.split(', ').length,
    }
  })
const lines = (items) => items.reduce((n, x) => n + x.count, 0)
assert.equal(entries.length, 208)
assert.equal(details.size, 208)
assert.equal(groups.filter((g) => g.note.includes('](limits.md#')).length, 208)
assert.equal(lines(entries), 484)
assert.equal(sections.size, 26)
const buckets = ['Замена', 'Уточнение', 'Сверено', 'Данные объекта', 'Ограничение'].map((status) =>
  entries.filter((e) => e.status === status),
)
const complete = buckets.slice(0, 3).flat(),
  inputs = buckets[3],
  open = buckets[4]
assert.equal(
  groups.filter((g) => g.status === 'Ограничение').length,
  open.length,
  'Есть ограничения вне среза',
)
// Изменение решения сохраняет номер и исходные строки. Прежняя формулировка нужна для сравнения.
const prior = read('audit/scope-13.tsv')
assert.equal(
  createHash('sha256').update(prior).digest('hex'),
  '36eefba7d7d7400dc0955216dafaf4b41e55b074b813f6adb8ec7a510dda8eb3',
  'Изменён срез из 13 ограничений',
)
const followUp = prior
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((row) => {
    const [n, id, numbers, previous] = row.split('\t')
    const entry = entries.find((e) => e.n === n)
    assert(
      entry && entry.id === id && entry.numbers === numbers && previous && entry.summary !== previous,
      'Нет пересмотра ' + n,
    )
    return { ...entry, previous }
  })
assert.equal(new Set(followUp.map((e) => e.n)).size, 13)
assert.equal(lines(followUp), 28)
const countFor = (status) => followUp.filter((e) => e.status === status).length
const counts = (items) => items.length + ' | ' + lines(items)
const report = [
  '# Повторная проверка 208 ограничений',
  '',
  'Разобраны все [исходные записи](scope-208.tsv) из [версии 2993423](https://github.com/sonr09/construction-skills-ru/tree/2993423a566e5e2543e5a3fb189602c27c7e625a). В 26 разделах они охватывают 484 строки из [2358 строк вне таблиц](text-review.md). Номера относятся к оригиналу. Записи по [713 строкам таблиц](review.md) в эти итоги не входят.',
  '',
  'Для ' +
    complete.length +
    ' записей есть замена, уточнение или проверенный результат в указанных границах. Для ' +
    inputs.length +
    ' нужны [данные проекта](#данные-проекта). Число [открытых ограничений](#неподтверждённые-случаи) ' +
    open.length +
    '. Ссылка на номер открывает расчёт, условия применения и дальнейшие действия. Для сравнения прежнего и нового решения доступна [выгрузка](../tests/README.md#повторная-проверка-ограничений).',
  '',
  '| Решение | Записей | Строк |',
  '|---|---:|---:|',
  ...buckets.filter((b) => b.length).map((b) => '| ' + b[0].status + ' | ' + counts(b) + ' |'),
  '| Итого | ' + counts(entries) + ' |',
  '',
  '## Дополнительная проверка 13 случаев',
  '',
  'На этапе [21281cd](https://github.com/sonr09/construction-skills-ru/tree/21281cd63439f83ea01c9173e793e7eb18db5f51) остались [13 ограничений по 28 строкам](scope-13.tsv). Они входят в общую ведомость выше. Второй поиск дал следующие результаты.',
  '',
  '| Номер и метод | Решение | Что установлено |',
  '|---|---|---|',
  ...followUp.map(
    (e) =>
      '| [' + e.n + ' · ' + e.title + '](../' + e.ref + ') | ' + e.status + ' | ' + e.summary + ' |',
  ),
  '',
  'В этой группе замен и уточнений ' +
    (countFor('Замена') + countFor('Уточнение') + countFor('Сверено')) +
    ', случаев с запросом данных объекта ' +
    countFor('Данные объекта') +
    ', неподтверждённых случаев ' +
    countFor('Ограничение') +
    '. Частичный расчёт помогает проверить отдельный шаг, но не подтверждает недостающую зависимость. [Источники и границы](standards.md#дополнительная-проверка-13-случаев).',
  '',
  '## С чего начать проверку проекта',
  '',
  '- Несущие конструкции. Проверьте [потери натяжения](../skills/concrete-detailing/references/limits.md#проверка-039), [второй порядок](../skills/structural-analysis/references/limits.md#проверка-129) и [совместные напряжения в стенке балки](../skills/timber-steel-design/references/limits.md#проверка-204). Для [существующего шва](../skills/existing-structures-retrofit/references/limits.md#проверка-076) нужна отдельная модель.',
  '- Основание. Сопоставьте [давление под подошвой](../skills/geotechnics-foundations/references/limits.md#проверка-098) и [вычет реакции при продавливании](../skills/structural-analysis/references/limits.md#проверка-137) с их сочетаниями и контурами.',
  '- Пожар. Различайте [отказ при испытании](../skills/fire-protection-building/references/limits.md#проверка-083), [первое приближение для стены](../skills/fire-protection-building/references/limits.md#проверка-086) и [нагрев узла с металлом](../skills/timber-steel-design/references/limits.md#проверка-191).',
  '',
  'Контрольное число подтверждает только указанную операцию. Сверка не подтверждает полную эквивалентность нормативных систем и не даёт разрешения на строительство. Для расчёта на объекте проверьте изыскания, сочетания, паспорта, [редакции источников](standards.md) и расчётные модели.',
]
for (const [heading, items] of [
  ['Неподтверждённые случаи', open],
  ['Данные проекта', inputs],
  ['Пересчёты и замены', complete.sort((a, b) => a.n.localeCompare(b.n))],
]) {
  report.push(
    '',
    '## ' + heading,
    '',
    '| Проверка | Раздел и строки | Решение | Вывод |',
    '|---|---|---|---|',
  )
  for (const e of items)
    report.push(
      '| [' +
        e.n +
        ' · ' +
        e.title +
        '](../' +
        e.ref +
        ') | ' +
        e.name +
        ' (' +
        e.numbers +
        ') | ' +
        e.status +
        ' | ' +
        e.summary +
        ' |',
    )
}
const out = report.join('\n') + '\n'
const dest = new URL('audit/limits.md', root)
if (process.argv.includes('--update')) {
  const st = lstatSync(dest, { throwIfNoEntry: false })
  assert(!lstatSync(new URL('audit', root)).isSymbolicLink())
  assert(!st || (st.isFile() && st.nlink === 1))
  writeFileSync(dest, out)
} else {
  assert.equal(read('audit/limits.md'), out, 'Сводка ограничений устарела')
  const onlyFollowUp = process.argv.includes('--tsv-13')
  if (process.argv.includes('--tsv') || onlyFollowUp) {
    const records = [
      [
        'Номер',
        'Раздел',
        'Оригинал',
        'Строки',
        onlyFollowUp ? 'Ограничение на этапе 21281cd' : 'Исходное ограничение',
        'Тема',
        'Решение',
        'Вывод',
        'Метод и условия',
        'Путь к проверке',
      ],
      ...(onlyFollowUp ? followUp : entries).map((e) => [
        e.n,
        e.name,
        e.src,
        e.numbers,
        e.previous ?? e.issue,
        e.title,
        e.status,
        e.summary,
        e.method.replace(/\n+/g, ' '),
        e.ref,
      ]),
    ]
    for (const row of records) {
      assert(row.every((cell) => !/[\t\r\n]|^\s*[=+@-]/.test(cell)))
      process.stdout.write(row.join('\t') + '\n')
    }
  }
}
console.error(
  'Проверено ' +
    entries.length +
    ' записей по ' +
    lines(entries) +
    ' строкам. Нужны данные для ' +
    inputs.length +
    '. Осталось ограничений ' +
    open.length +
    '.',
)
