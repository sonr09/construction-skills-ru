// Срез 3122e52. Данные для экспорта берём из тех же карточек, которые читает агент.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, lstatSync, existsSync } from 'node:fs'
import { inspect } from './text-review.mjs'
import { review } from './review.mjs'

const root = new URL('../', import.meta.url)
const read = (f) => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n')
const scope = read('audit/scope-612.tsv')
assert.equal(
  createHash('sha256').update(scope).digest('hex'),
  '3274eff2003d191c4f6c43a2ea1eced828dc4756e9a2771dd2706f49ba6bbbbf',
  'Изменён срез исходных данных',
)
const { groups, stats } = inspect()
const { details } = review()
const names = new Map(stats.map((s) => [s.id, s.name]))
const sources = JSON.parse(read('audit/coverage.json'))
const selected = (x) => x.status === 'Данные объекта'
const keyOf = (id, kind, numbers) => [id, kind, numbers].join('\t')
const text = 'Текст',
  table = 'Таблица'
const cases = new Map()
for (const [kind, items] of [
  [text, groups],
  [table, details],
]) {
  for (const item of items.filter(selected)) {
    const key = keyOf(item.id, kind, item.numbers ?? item.n)
    assert(!cases.has(key), key)
    cases.set(key, item)
  }
}
const expected = new Map(),
  sections = new Map()
for (const line of scope.trimEnd().split('\n').slice(1)) {
  const [id, kind, numbers, anchor] = line.split('\t')
  const key = keyOf(id, kind, numbers),
    current = cases.get(key)
  assert(
    current && !expected.has(key) && current.ref.endsWith('#' + anchor),
    'Статус или раздел изменился ' + key,
  )
  expected.set(key, { id, kind, numbers, note: current.note, ref: current.ref })
  if (!sections.has(id)) sections.set(id, [])
}
assert.equal(expected.size, 364)
assert.equal(cases.size, expected.size, 'Появились новые строки со статусом «Данные объекта»')
assert.equal(sections.size, 32)
const router = 'construction-skills-router'
const fileFor = (id) => 'skills/' + id + '/references/inputs.md'
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\- _]/gu, '')
    .replace(/ /g, '-')
const titles = new Set()
const cards = []
for (const [id, name] of names) {
  const file = fileFor(id)
  const hasFile = existsSync(new URL(file, root))
  assert.equal(hasFile, sections.has(id) || id === router, 'Набор файлов исходных данных ' + id)
  assert.equal(
    read('skills/' + id + '/SKILL.md').includes('(references/inputs.md)'),
    hasFile,
    'Нет входа из навыка ' + id,
  )
  if (!sections.has(id)) continue
  const [intro, ...blocks] = read(file).split(/^### /m)
  assert(intro.startsWith('# ' + name + '\n') && blocks.length > 0, 'Неверный раздел ' + id)
  for (const block of blocks) {
    const [task, links, list, sourceTitle, source, checkTitle, check, action, ...extra] = block
      .trimEnd()
      .split('\n\n')
    assert(
      task &&
        links &&
        list &&
        source &&
        check &&
        action &&
        !extra.length &&
        sourceTitle === '**Источники**' &&
        checkTitle === '**Как проверить**',
      'Неполная карточка ' + id + ' / ' + task,
    )
    const ref = file + '#' + slug(task)
    assert(!titles.has(ref), 'Повтор заголовка ' + ref)
    titles.add(ref)
    const fields = list.split('\n').map((l) => {
      assert(/^-\s\S.+\.$/.test(l) && l.length > 5, 'Неверное поле ' + ref)
      return l.slice(2, -1)
    })
    assert(
      fields.length >= 2 && new Set(fields).size === fields.length,
      'Пустое или повторное поле ' + ref,
    )
    assert(source.length >= 12 && check.length >= 24, 'Нет источника или сверки ' + ref)
    const match = action.match(/^До подтверждения можно подготовить (.+)\. Отложите (.+)\.$/)
    assert(
      match && match[1].length >= 6 && match[2].length >= 6 && match[1] !== match[2],
      'Не разделены предварительный и отложенный результаты ' + ref,
    )
    const card = {
      id,
      name,
      task,
      ref,
      fields,
      source,
      check,
      draft: match[1],
      hold: match[2],
      items: [],
    }
    for (const link of links.split(' · ')) {
      const m = link.match(
        /^\[(Вне таблиц|Строка таблицы) (\d+(?:, \d+)*)\]\(((?:text-)?review\.md#[^\s)]+)\)$/,
      )
      assert(m, 'Неверная ссылка на разбор ' + link)
      const key = keyOf(id, m[1] === 'Вне таблиц' ? text : table, m[2])
      const item = expected.get(key)
      assert(
        item && item.ref === 'skills/' + id + '/references/' + m[3],
        'Неверная привязка исходных данных ' + key,
      )
      assert(!item.card, 'Повтор привязки ' + key)
      item.card = card
      card.items.push(item)
    }
    sections.get(id).push(card)
    cards.push(card)
  }
}
const rows = [],
  seen = new Set()
for (const [key, item] of expected) {
  assert(item.card, 'Нет карточки для ' + key)
  for (const n of item.numbers.split(', ')) {
    const unique = item.id + ':' + n
    assert(!seen.has(unique), 'Строка учтена дважды ' + unique)
    seen.add(unique)
    rows.push({ ...item, n })
  }
}
const count = (lines, kind) => lines.filter((r) => r.kind === kind).length
const fieldsIn = (cards) => cards.reduce((sum, c) => sum + c.fields.length, 0)
assert.equal(count(rows, text), 515)
assert.equal(count(rows, table), 97)
assert.equal(seen.size, 612)
const guide = read(fileFor(router))
const states = [
  'Не проверено',
  'Нет данных',
  'Противоречие',
  'Допущение',
  'Подтверждено',
  'Не применяется',
]
for (const state of states) assert(guide.includes('**' + state + '**'), 'Нет состояния ' + state)
const nums = (card, kind) =>
  card.items
    .filter((i) => i.kind === kind)
    .map((i) => i.numbers)
    .join(', ')
const report = [
  '# Исходные данные для проекта дома',
  '',
  'Все 612 строк со статусом «Данные объекта» из [версии 3122e52](https://github.com/sonr09/construction-skills-ru/tree/3122e527d3c9b4e85294927d49e48ae27106fda6) сопоставлены с карточками в 32 разделах. [Срез](scope-612.tsv) сохраняет исходную группировку. 515 строк [вне таблиц](text-review.md) составляют 267 записей. Ещё 97 строк [таблиц](review.md) проверяются по отдельности. Каждая строка имеет одну основную карточку.',
  '',
  'В указателе ' +
    cards.length +
    ' карточки и ' +
    fieldsIn(cards) +
    ' пунктов ввода. Один пункт может содержать несколько связанных величин. Это перечень для выбора по задаче. Не отправляйте его целиком заказчику.',
  '',
  '## Как начать',
  '',
  '1. Определите этап и [объедините общие запросы](../skills/construction-skills-router/references/inputs.md).',
  '2. Выберите карточки из указателя ниже. Ссылки на номера внутри карточки открывают исходное решение в том же навыке.',
  '3. Сверьте уже полученные документы. При необходимости используйте [форму для заполнения или построчную ведомость](../tests/README.md#исходные-данные-для-проекта).',
  '4. Отделите предварительный результат от решения, которое зависит от недостающих данных. Не меняйте статус аудита при заполнении отдельного проекта.',
  '',
  'Примеры в маршрутизаторе показывают, как [сопоставить границу и забор](../skills/construction-skills-router/references/inputs.md#пример-по-участку) и [проверить реакции на фундамент](../skills/construction-skills-router/references/inputs.md#пример-по-основанию).',
  '',
  '## Охват',
  '',
  '| Раздел | Вне таблиц | В таблицах | Всего строк | Карточек | Пунктов ввода |',
  '|---|---:|---:|---:|---:|---:|',
]
for (const [id, subset] of sections) {
  const part = rows.filter((r) => r.id === id)
  report.push(
    '| [' +
      names.get(id) +
      '](../' +
      fileFor(id) +
      ') | ' +
      [count(part, text), count(part, table), part.length, subset.length, fieldsIn(subset)].join(
        ' | ',
      ) +
      ' |',
  )
}
report.push(
  '| Итого | 515 | 97 | 612 | ' + cards.length + ' | ' + fieldsIn(cards) + ' |',
  '',
  '## Ограничения',
  '',
  'Значения конкретного дома не заполнялись. Не проверялись подлинность паспортов, состояние конструкций и доступность исходных документов. Состав карточек и объединение полей являются рабочим решением библиотеки. Дополнительные параметры зависят от метода, стадии и условий объекта. Это не нормативный перечень документов.',
  '',
  'Строки со статусом «Ограничение» остаются в [ведомости таблиц](review.md#ограничения-по-строкам) и [ведомости текста](limits.md#неподтверждённые-случаи). Одна тема может встречаться в обеих. В разделе чертежей и в маршрутизаторе нет строк из этого среза. Маршрутизатор содержит общий порядок работы.',
  '',
  '## Указатель задач',
  '',
  'Числа справа указывают строки архивного файла соответствующего раздела. Знак «нет» означает отсутствие строк этого вида. Для поиска номера сначала выберите раздел.',
)
for (const [id, subset] of sections) {
  report.push('', '### ' + names.get(id), '', '| Карточка | Вне таблиц | В таблицах |', '|---|---|---|')
  for (const c of subset)
    report.push(
      '| [' +
        c.task +
        '](../' +
        c.ref +
        ') | ' +
        (nums(c, text) || 'нет') +
        ' | ' +
        (nums(c, table) || 'нет') +
        ' |',
    )
}
const out = report.join('\n') + '\n'
const dest = new URL('audit/inputs.md', root)
const args = process.argv.slice(2)
const [mode, filter] = args
assert(
  (!mode || ['--update', '--tsv', '--form'].includes(mode)) && args.length <= 2,
  'Неверные параметры проверки',
)
assert(
  !filter || (['--form', '--tsv'].includes(mode) && sections.has(filter)),
  'Неизвестный раздел или фильтр',
)
function emit(records) {
  for (const row of records) {
    assert(
      row.length === records[0].length &&
        row.every((cell) => typeof cell === 'string' && !/[\r\n\t]|^\s*[=+@-]/.test(cell)),
      'Недопустимая ячейка TSV',
    )
    process.stdout.write(row.join('\t') + '\n')
  }
}
if (mode === '--update') {
  const st = lstatSync(dest, { throwIfNoEntry: false })
  assert(!lstatSync(new URL('audit', root)).isSymbolicLink())
  assert(!st || (st.isFile() && st.nlink === 1))
  writeFileSync(dest, out)
} else {
  assert.equal(read('audit/inputs.md'), out, 'Указатель исходных данных устарел')
  const include = (x) => !filter || x.id === filter
  if (mode === '--tsv') {
    emit([
      [
        'Раздел',
        'Оригинал',
        'Вид',
        'Строка',
        'Строки одного решения',
        'Задача',
        'Запросить',
        'Источники',
        'Как проверить',
        'Что можно подготовить',
        'Что отложить',
        'Карточка',
        'Решение',
        'Разбор',
      ],
      ...rows
        .filter(include)
        .map(({ id, kind, n, numbers, note, ref, card: c }) => [
          id,
          sources[id].source + '.txt',
          kind,
          n,
          numbers,
          c.task,
          c.fields.join(' · '),
          c.source,
          c.check,
          c.draft,
          c.hold,
          c.ref,
          note,
          ref,
        ]),
    ])
  }
  if (mode === '--form') {
    emit([
      [
        'Раздел',
        'Задача',
        'Что получить',
        'Объект и место',
        'Вариант и стадия',
        'Сочетание или режим',
        'Значение',
        'Единица',
        'Источник, лист или пункт',
        'Дата и редакция',
        'Состояние',
        'Кто уточняет',
        'Следующий шаг или причина исключения',
        'Где искать',
        'Как проверить',
        'Что можно подготовить',
        'Что отложить',
        'Карточка',
      ],
      ...cards
        .filter(include)
        .flatMap((c) =>
          c.fields.map((field) => [
            c.name,
            c.task,
            field,
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            states[0],
            '',
            '',
            c.source,
            c.check,
            c.draft,
            c.hold,
            c.ref,
          ]),
        ),
    ])
  }
}
console.error(
  'Строк ' +
    rows.length +
    ', записей ' +
    expected.size +
    ', карточек ' +
    cards.length +
    ', пунктов ввода ' +
    fieldsIn(cards) +
    '.',
)
