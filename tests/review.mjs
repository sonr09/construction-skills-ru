// Список исходной проверки зафиксирован отдельно от изменчивого текстового сопоставления.
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { existsSync, realpathSync, readFileSync, writeFileSync, lstatSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { trace } from './trace.mjs'

const root = new URL('../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n')
const statuses = ['Сверено', 'Уточнение', 'Замена', 'Данные объекта', 'Ограничение']
const digest = 'd8bce37d7812e1656f1613882d7d8149a2eca0e6b798563ff7cfb09497830a63'
const freeze = 'fc0eb3a105ffb8d718e390cb714dd633adfabde8'
const scope = read('audit/scope-713.tsv')
assert.equal(createHash('sha256').update(scope).digest('hex'), digest, 'Изменена исходная выборка')
const entries = new Map()
for (const line of scope.trimEnd().split('\n').slice(1)) {
  const [id, n, span, terms] = line.split('\t')
  const key = id + ':' + n
  assert(!entries.has(key) && terms && span !== '-', key)
  entries.set(key, { id, n, span, terms })
}
assert.equal(entries.size, 713)
const zero = () => statuses.map(() => 0)
const plus = (a, b) => a.map((n, i) => n + b[i])
const sourceNames = JSON.parse(read('audit/coverage.json'))
const rawUrl = (id, n) => '../archive/' + sourceNames[id].source + '.txt#L' + n + '-L' + n

// Срез из ef0111a. Идентификатор раздела, строка и таблица должны остаться прежними.
const prior = read('audit/scope-78.tsv')
assert.equal(
  createHash('sha256').update(prior).digest('hex'),
  '6356e1e48e11512c512b6c64456b43dc657fa40b1aef4751d5a79645bffdb0c0',
  'Изменён срез 78 строк таблиц',
)
const original = new Map(
  prior
    .trimEnd()
    .split('\n')
    .slice(1)
    .map((line) => {
      const [id, n, span, previous] = line.split('\t')
      const key = id + ':' + n
      assert(entries.get(key)?.span === span && previous, 'Нет исходной строки ' + key)
      return [key, previous]
    }),
)
assert.equal(original.size, 78)

export function review() {
  const cases = new Set(),
    details = [],
    bySkill = new Map(),
    groups = new Set(),
    uniqueNotes = new Set()
  const current = new Map()
  trace(([id, n, chapter, span, kind, tags, dest, found, absent]) => {
    if (span === '-' || id === 'Раздел') return
    const key = id + ':' + n
    if (absent) assert(entries.has(key), 'Новое несовпадение вне проверенной выборки: ' + key)
    if (entries.has(key)) {
      const frozen = entries.get(key)
      assert.equal(frozen.span, span, key)
      current.set(key, { kind, absent, dest })
    }
  })
  assert.equal(current.size, 713)
  for (const id of readdirSync(new URL('skills/', root)).sort()) {
    const rel = 'skills/' + id + '/'
    const dir = rel + 'references/'
    if (!readdirSync(new URL(dir, root)).includes('review.md')) continue
    const map = read(dir + 'chapters.md')
    assert(read(rel + 'SKILL.md').includes('(references/review.md)'), id)
    const counts = zero()
    const sections = read(dir + 'review.md')
      .split(/^### Строки /gm)
      .slice(1)
    for (const block of sections) {
      const span = block.split('\n')[0]
      const key = id + ':' + span
      assert(!groups.has(key), key)
      groups.add(key)
      const mapRow = map.split('\n').find((l) => l.startsWith('| ' + span + ' | '))
      const ref = dir + 'review.md#строки-' + span
      assert(mapRow?.includes('(review.md#строки-' + span + ')'), key)
      const topic = mapRow.split('|')[2].trim()
      assert(block.includes('Тема сверки - ' + topic + '.'), key)
      const records = [...block.matchAll(/^\| (\d+) \| ([^|]+) \| ([^|]+) \|$/gm)]
      assert(records.length, key)
      for (const [, n, status, note] of records) {
        const row = id + ':' + n
        assert(!cases.has(row), 'Повтор строки ' + row)
        assert.equal(entries.get(row)?.span, span, 'Строка вне выборки ' + row)
        assert(statuses.includes(status), row)
        assert(!uniqueNotes.has(note) && note.length >= 30, 'Пустой или повторённый вывод ' + row)
        uniqueNotes.add(note)
        cases.add(row)
        counts[statuses.indexOf(status)]++
        details.push({ ...entries.get(row), ...current.get(row), status, note, ref })
      }
    }
    bySkill.set(id, counts)
  }
  for (const key of entries.keys()) assert(cases.has(key), 'Нет решения ' + key)
  assert.equal(groups.size, 223)
  assert.equal(bySkill.size, 32)
  const followUp = details.filter((d) => original.has(d.id + ':' + d.n))
  for (const row of followUp) {
    const key = row.id + ':' + row.n
    assert(row.note !== original.get(key), 'Нет нового решения ' + key)
  }
  assert.equal(followUp.length, 78)
  assert.equal(new Set(followUp.map((d) => d.id)).size, 20)
  assert.equal(new Set(followUp.map((d) => d.id + ':' + d.span)).size, 45)
  return { details, followUp, bySkill, totals: [...bySkill.values()].reduce(plus, zero()) }
}

function report({ details, followUp, bySkill, totals }) {
  const remaining = details.filter((d) => d.absent).length
  const lines = [
    '# Ручная сверка 713 строк',
    '',
    'Проверка 23.12.2026. Список зафиксирован по [версии ' +
      freeze.slice(0, 7) +
      '](https://github.com/sonr09/construction-skills-ru/tree/' +
      freeze +
      ') до внесения исправлений. В [выборке](scope-713.tsv) ключом служат раздел и номер строки в архивном файле. Учтены 223 исходные таблицы из 32 разделов. У двух других разделов отмеченных строк не было. Это не заключение о полноте этих двух разделов.',
    '',
    'Прочитаны строки и заголовки таблиц. Сопоставлены смысл, единицы, исходная юрисдикция, назначение российского раздела и данные, без которых нельзя переносить значение. Формулировки в карточках являются пересказом и выводом проверки. Дословные фрагменты требований даны в кавычках рядом со ссылками. Оригиналы не изменялись.',
    '',
    '## Как читать результат',
    '',
    '- **Сверено** - совпадает проверенная арифметика, единица или назначение поля. Это не заключение обо всей конструкции.',
    '- **Уточнение** - исправление или дополнение логики, единиц, модели либо правила проверки.',
    '- **Замена** - исходный критерий не переносится напрямую. Приведено направление замены для РФ или согласованной схемы обмена.',
    '- **Данные объекта** - нужен паспорт, обмер, результат испытаний или договорное решение.',
    '- **Ограничение** - условия не восстановлены, данных недостаточно для метода либо специальная ветвь не подтверждена. Сводка ниже.',
    '',
    'В основной методике после правок буквальный поиск по-прежнему выделяет ' +
      remaining +
      ' строк из исходных 713. Он не распознаёт смену символов, отказ от иностранного коэффициента и пояснения в отдельном файле. Число текстовых несовпадений не равно числу нерешённых задач. Все 713 решений хранятся в соответствующих папках навыков. Для выгрузки со всеми выводами см. [проверки](../tests/README.md).',
    '',
    '## Повторная проверка 78 строк',
    '',
    'На этапе [ef0111a](https://github.com/sonr09/construction-skills-ru/tree/ef0111abb184231ca3d4f6815edcdc0edcedb9e0) ограничения оставались по [78 строкам](scope-78.tsv) в 45 таблицах 20 разделов. Все они повторно проверены 24.12.2026 и входят в итог по 713 строкам. Для сравнения прежнего и нового решения доступна [выгрузка](../tests/README.md#повторная-проверка-строк-таблиц). См. [источники и границы расчётов](standards.md#повторная-проверка-строк-таблиц).',
    '',
    '| Решение | Строк из 78 |',
    '|---|---:|',
    ...statuses.map(
      (status) => '| ' + status + ' | ' + followUp.filter((d) => d.status === status).length + ' |',
    ),
    '',
    'Проверенные иностранные значения помогают воспроизвести пример. Их проверка не означает, что коэффициент применим к российскому проекту. Статус «Данные объекта» сохраняет запрос конкретного паспорта, испытания, геометрии или условий работы.',
    '',
    '| Раздел | Номера пересмотренных строк, ссылки на расчёты |',
    '|---|---|',
    ...[...new Set(followUp.map((d) => d.id))].map((id) => {
      const title = read('skills/' + id + '/references/review.md')
        .split('\n')[0]
        .slice(2)
      return (
        '| ' +
        title +
        ' | ' +
        followUp
          .filter((d) => d.id === id)
          .map((d) => '[' + d.n + '](../' + d.ref + ')')
          .join(', ') +
        ' |'
      )
    }),
    '',
    '## Разделы',
    '',
    '| Раздел | Сверено | Уточнение | Замена | Данные объекта | Ограничение | Всего |',
    '|---|---:|---:|---:|---:|---:|---:|',
  ]
  for (const [id, counts] of bySkill) {
    const path = 'skills/' + id + '/references/review.md'
    const title = read(path).split('\n')[0].slice(2)
    lines.push(
      '| [' +
        title +
        '](../' +
        path +
        ') | ' +
        counts.join(' | ') +
        ' | ' +
        counts.reduce((x, y) => x + y) +
        ' |',
    )
  }
  lines.push(
    '| Итого | ' + totals.join(' | ') + ' | ' + details.length + ' |',
    '',
    '## Ограничения по строкам',
    '',
  )
  if (!totals[statuses.indexOf('Ограничение')]) {
    lines.push(
      'В выборке из 713 строк не осталось записей со статусом «Ограничение». [Четыре последних уточнения](standards.md#четыре-строки-исходных-таблиц) относятся к конкретным расчётным схемам. Для ' +
        totals[statuses.indexOf('Данные объекта')] +
        ' строк по-прежнему нужны [данные объекта](inputs.md). Сохраняются [границы нормативной сверки](README.md).',
    )
    return lines.join('\n') + '\n'
  }
  lines.push(
    'Здесь перечислены только строки со статусом «Ограничение». Для остальных строк см. соответствующий раздел выше. Общие границы, включая расчёт на 58° с. ш. по ГОСТ Р 57795-2026, сохранены в [отчёте](README.md).',
    '',
    '| Оригинал | Разбор | Причина или необходимая проверка |',
    '|---|---|---|',
  )
  for (const { id, n, ref, status, note } of details)
    if (status === 'Ограничение')
      lines.push(
        '| [' +
          n +
          '](' +
          rawUrl(id, n) +
          ') | [' +
          id +
          '](../' +
          ref +
          ') | ' +
          note.replaceAll('](limits.md#', '](../skills/' + id + '/references/limits.md#') +
          ' |',
      )
  return lines.join('\n') + '\n'
}
if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  const result = review()
  const focused = process.argv.includes('--tsv-78')
  if (process.argv.includes('--tsv') || focused) {
    const out = [
      [
        'Раздел',
        'Оригинал',
        'Строка',
        'Таблица',
        'Категория',
        'Исходный сигнал',
        'Текущий сигнал',
        ...(focused ? ['Ограничение на этапе ef0111a'] : []),
        'Решение',
        'Обоснование',
        'Разбор',
      ],
    ]
    for (const { id, n, span, kind, terms, absent, status, note, ref } of focused
      ? result.followUp
      : result.details)
      out.push([
        id,
        sourceNames[id].source + '.txt',
        n,
        span,
        kind,
        terms,
        absent,
        ...(focused ? [original.get(id + ':' + n)] : []),
        status,
        note,
        ref,
      ])
    for (const r of out) {
      assert(!r.some((cell) => /[\r\n\t]|^\s*[=+@-]/.test(cell)))
      process.stdout.write(r.join('\t') + '\n')
    }
  } else if (process.argv.includes('--update')) {
    const dest = new URL('audit/review.md', root)
    const old = lstatSync(dest, { throwIfNoEntry: false })
    assert(!lstatSync(new URL('audit', root)).isSymbolicLink())
    assert(!old || (old.isFile() && old.nlink === 1))
    writeFileSync(dest, report(result))
  } else {
    assert.equal(read('audit/review.md'), report(result), 'Сводка решений устарела')
  }
  console.error(
    'Решений по строкам: ' + result.details.length + '. По категориям: ' + result.totals.join(' / '),
  )
}
