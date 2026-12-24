// Срез исходных сигналов сохраняется при уточнении текста методики.
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, lstatSync, realpathSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { trace } from './trace.mjs'

const root = new URL('../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n')
const scope = read('audit/scope-2358.tsv')
const rev = '8faeae7d0422528a5ac91cd43c4f7d5389ea43db'
const digest = '3c778f71fdc2d1d6346c18307c84318816cc1a944eb55c104c7c8c80f6d7f98f'
const statusNames = ['Сверено', 'Уточнение', 'Замена', 'Данные объекта', 'Ограничение']
const sources = JSON.parse(read('audit/coverage.json'))
const normalize = (name) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\- _]/gu, '')
    .replace(/ /g, '-')
const histogram = () => statusNames.map(() => 0)
const sum = (counts) => counts.reduce((a, b) => a + b, 0)
const totalFor = (entries, property) =>
  statusNames.map((s, i) => entries.reduce((a, b) => a + b[property][i], 0))

function readScope() {
  assert.equal(createHash('sha256').update(scope).digest('hex'), digest, 'Изменена выборка вне таблиц')
  const rows = new Map()
  for (const l of scope.trimEnd().split('\n').slice(1)) {
    const [id, n, j, kind, old] = l.split('\t')
    const key = id + ':' + n
    assert(sources[id] && old && !rows.has(key), key)
    rows.set(key, { id, n, j, kind, old })
  }
  assert.equal(rows.size, 2358)
  const windows = new Map()
  for (const [id, config] of Object.entries(sources)) {
    windows.set(id, read('archive/' + config.source + '.txt').split('\n'))
  }
  trace(([id, n, j, table, kind, tags, dest, present, missing]) => {
    if (id === 'Раздел') return
    const key = id + ':' + n
    if (table === '-' && missing) assert(rows.has(key), 'Новое несовпадение вне среза: ' + key)
    if (!rows.has(key)) return
    const item = rows.get(key)
    assert.equal(table, '-', key)
    assert.equal(item.j, String(j), key)
    assert.equal(item.kind, kind, key)
    const source = windows.get(id)[n - 1]
    for (const word of item.old.split(' ')) assert(source.includes(word), key + ' ' + word)
    item.current = missing
    item.dest = dest
  })
  return rows
}

export function inspect() {
  const rows = readScope(),
    used = new Set(),
    chapters = new Set(),
    seenNotes = new Set()
  const stats = [],
    groups = []
  for (const [id, config] of Object.entries(sources)) {
    const path = 'skills/' + id + '/',
      file = path + 'references/text-review.md'
    const text = read(file),
      skill = read(path + 'SKILL.md'),
      map = read(path + 'references/chapters.md')
    assert(skill.includes('(references/text-review.md)'), id)
    const name = skill.match(/^# (.+)$/m)[1]
    const entry = { id, name, file, counts: histogram(), actions: histogram() }
    stats.push(entry)
    let previous = 0
    for (const block of text.split(/^### /m).slice(1)) {
      const header = block.split('\n')[0]
      if (!/^(Вводные данные|Глава \d+)$/.test(header)) continue
      const j = header === 'Вводные данные' ? '-' : header.split(' ')[1]
      const key = id + ':' + j
      const anchor = normalize(header)
      assert(!chapters.has(key), key)
      chapters.add(key)
      assert(map.includes('(text-review.md#' + anchor + ')'), key)
      const records = [...block.matchAll(/^\| ([\d, ]+) \| ([^|]+) \| ([^|\n]+) \|$/gm)]
      assert(records.length > 0, key)
      for (const [, numbers, status, note] of records) {
        const index = statusNames.indexOf(status)
        assert(index >= 0, status)
        assert(note.length >= 30 && !seenNotes.has(note), 'Пустое или повторное решение: ' + key)
        seenNotes.add(note)
        const lines = numbers.split(', ')
        const ref = file + '#' + anchor
        entry.actions[index]++
        groups.push({ id, source: config.source, numbers, ref, status, note })
        for (const n of lines) {
          const row = id + ':' + n,
            item = rows.get(row)
          assert(item && item.dest && item.j === j, 'Нет строки в этой главе: ' + row)
          assert(!used.has(row) && +n > previous, 'Повтор или нарушение порядка: ' + row)
          assert(
            block.includes(
              '](' +
                item.dest
                  .slice(path.length)
                  .replace(/^references\//, '')
                  .replace(/^SKILL\.md/, '../SKILL.md') +
                ')',
            ),
            row,
          )
          used.add(row)
          previous = +n
          entry.counts[index]++
          Object.assign(item, { numbers, ref, status, note })
        }
      }
    }
    assert.equal((text.match(/^\| \d/gm) || []).length, sum(entry.actions), id + ' вне раздела')
  }
  for (const key of rows.keys()) assert(used.has(key), 'Нет решения вне таблиц: ' + key)
  assert.equal(stats.length, 34)
  assert.equal(used.size, 2358)
  return {
    stats,
    groups,
    rows: [...rows.values()],
    counts: totalFor(stats, 'counts'),
    actions: totalFor(stats, 'actions'),
  }
}

function report({ stats, groups, rows, counts, actions }) {
  const band = rows.filter((r) => r.current).length
  const lines = [
    '# Ручная сверка текста вне таблиц',
    '',
    'Проверены все 2358 строк из [зафиксированной выборки](scope-2358.tsv) версии [8faeae7](https://github.com/sonr09/construction-skills-ru/tree/' +
      rev +
      '). В неё входят 1860 строк текста, 370 строк в блоках примеров, 77 вводных строк и 51 заголовок. Внутри блока может быть табличная запись. Отбор использует границы таблиц Markdown исходной версии. Результаты по [713 строкам самих таблиц](review.md) ведутся отдельно.',
    '',
    'У каждой строки есть ровно одно решение. Продолжения формул, пояснения и повторяющиеся условия одной задачи в пределах главы объединены. Поэтому ' +
      groups.length +
      ' записей охватывают ' +
      rows.length +
      ' строк. Для каждого решения в папке навыка перечислены точные номера, включая номера с пропусками. Ссылки ниже ведут к исправлениям и ограничениям. Исходные тексты оставлены неизменными.',
    '',
    'В эту сводку включена [повторная проверка 208 ограничений](limits.md). Она уточняет решения внутри исходной выборки. Число проверенных строк не увеличено.',
    '',
    '## Как трактовать результат',
    '',
    '| Решение | Строк | Записей | Значение |',
    '|---|---:|---:|---|',
  ]
  const legend = [
    'Проверены смысл, единицы или указанная арифметика. Это не заключение о проекте.',
    'Уточнена процедура, исправлена ошибка или разделены неоднозначные величины.',
    'Вместо неподходящего правила, программы или иностранной нормы указан способ проверки в РФ.',
    'Нужны сведения об объекте, изделии, соглашении об обмене или режиме работы.',
    'Данных недостаточно для подтверждения метода, значения или области применения.',
  ]
  for (const [i, s] of statusNames.entries())
    lines.push('| ' + s + ' | ' + counts[i] + ' | ' + actions[i] + ' | ' + legend[i] + ' |')
  lines.push(
    '| Итого | ' + sum(counts) + ' | ' + sum(actions) + ' | Каждая строка учтена один раз |',
    '',
    'После сверки поиск по буквальному написанию в основных разделах выделяет ' +
      band +
      ' строк этой выборки. Он не распознаёт перевод обозначений, новые разборы и исключение иностранного коэффициента. Это не счётчик неисправленных ошибок. В исходный отбор не вошли строки без сигнала. Полная равноценность всех 42597 строк и всех редакций нормативов не доказана.',
    '',
    '## Где исправления меняют вывод',
    '',
    '- [Усиление колонны](../skills/existing-structures-retrofit/references/text-review.md#несогласованные-данные-колонны). Противоречие между 4Ø20 и 8,04 см², неверная сторона неравенства и коэффициент использования.',
    '- [Основание и фундамент](../skills/geotechnics-foundations/references/text-review.md#ошибка-остановки-расчёта-осадки). Остановка расчёта на глубине 3 м не подтверждена. Суммарная арматура подошвы не равна площади на метр.',
    '- [Перемычка](../skills/openings-windows-doors/references/text-review.md#перемычка-и-равнодействующая). Исправлено деление силы на пролёт. Момент треугольной нагрузки отличается от момента равномерной с тем же весом.',
    '- [Каркас и трещины](../skills/concrete-detailing/references/text-review.md#свободная-деформация-и-стеснение). Проверено температурное укорочение, разделены свободная деформация и напряжение при стеснении.',
    '- [Расчёт конструкций](../skills/structural-analysis/references/text-review.md#расхождения-которые-меняют-результат). Исправлены масштаб напряжений, площадь стали, геометрия опоры, эпюра простенка и радиус инерции.',
    '- [Дерево и сталь](../skills/timber-steel-design/references/text-review.md#случаи-с-неоднозначной-записью). Различены значение, получаемое по напечатанной записи, и неподтверждённая замена формулы.',
    '- [Электрика](../skills/electrical-installations/references/text-review.md#холодный-режим-и-потеря-напряжения). Исправлены знак температурного коэффициента, проверка потерь и выбор сущности цепи IFC.',
    '- [Отопление](../skills/building-services-tga/references/text-review.md#температура-тепловой-напор-и-расход). Разделены температура воды, перепад и напор.',
    '- [Акустика](../skills/building-acoustics/references/text-review.md#стяжка-и-запас-в-исходном-примере). Восстановлен пропущенный запас. Исходная зависимость не перенесена в нормативный расчёт.',
    '',
    '## По разделам',
    '',
    '| Раздел | Сверено | Уточнение | Замена | Данные объекта | Ограничение | Всего строк | Записей |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  )
  for (const { file, name, counts: c, actions: a } of stats)
    lines.push(
      '| [' + name + '](../' + file + ') | ' + c.join(' | ') + ' | ' + sum(c) + ' | ' + sum(a) + ' |',
    )
  lines.push(
    '| Итого | ' + counts.join(' | ') + ' | ' + rows.length + ' | ' + groups.length + ' |',
    '',
    '## Ограничения по строкам',
    '',
    'В столбце оригинала указаны только отмеченные строки. Ссылка открывает окружающий фрагмент от первой до последней из них. Дополнительные ограничения по нормативной базе и исходным данным остаются в [общем отчёте](README.md). См. также [проверки и выгрузку TSV](../tests/README.md).',
    '',
    '| Раздел | Оригинал | Что не подтверждено и что проверить |',
    '|---|---|---|',
  )
  for (const { id, source, numbers, ref, note, status } of groups) {
    if (status !== 'Ограничение') continue
    const ns = numbers.split(', ')
    lines.push(
      '| [' +
        id +
        '](../' +
        ref +
        ') | [' +
        numbers +
        '](../archive/' +
        source +
        '.txt#L' +
        ns[0] +
        '-L' +
        ns.at(-1) +
        ') | ' +
        note.replaceAll('](limits.md#', '](../skills/' + id + '/references/limits.md#') +
        ' |',
    )
  }
  return lines.join('\n') + '\n'
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  const result = inspect()
  if (process.argv.includes('--tsv')) {
    const out = [
      [
        'Раздел',
        'Оригинал',
        'Строка',
        'Глава',
        'Вид',
        'Сигнал до проверки',
        'Сигнал сейчас',
        'Строки одной проверки',
        'Решение',
        'Вывод',
        'Разбор',
      ],
    ]
    for (const { id, n, j, kind, old, current, numbers, status, note, ref } of result.rows)
      out.push([
        id,
        sources[id].source + '.txt',
        n,
        j === '-' ? 'Введение' : j,
        kind,
        old,
        current,
        numbers,
        status,
        note,
        ref,
      ])
    for (const cells of out) {
      assert(!cells.some((v) => /[\r\n\t]|^\s*[=+@-]/.test(v)))
      process.stdout.write(cells.join('\t') + '\n')
    }
  } else if (process.argv.includes('--update')) {
    const file = new URL('audit/text-review.md', root)
    const prev = lstatSync(file, { throwIfNoEntry: false })
    assert(!lstatSync(new URL('audit', root)).isSymbolicLink())
    assert(!prev || (prev.isFile() && prev.nlink === 1))
    writeFileSync(file, report(result))
  } else assert.equal(read('audit/text-review.md'), report(result), 'Сводка разбора текста устарела')
  console.error(
    'Строк: ' +
      result.rows.length +
      ', записей: ' +
      result.groups.length +
      ', разделов: ' +
      result.stats.length,
  )
}
