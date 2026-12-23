// Read archived material only as data. No shell, network or module loading from the archive.
import { existsSync, realpathSync, readFileSync, writeFileSync, lstatSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n')
const plan = JSON.parse(read('audit/coverage.json'))
const slug = (name) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\- _]/gu, '')
    .replace(/ /g, '-')
const fields = [
  'Раздел',
  'Строка',
  'Глава',
  'Диапазон таблицы',
  'Тип',
  'Метки',
  'Куда сверять',
  'Совпали обозначения',
  'Не найдены обозначения',
]
const marks = (line) =>
  [
    [/\d/, 'числа'],
    [/\b(DIN|EN\s*\d|ÖNORM|SIA|Eurocode|VOB|HOAI|GEG|BGB|MBO)\b/i, 'иностранная норма'],
    [/\b(FreeCAD|IfcOpenShell|MCP|pip|import |exec\(|sudo|npm )/i, 'программа'],
    [/\b(VERIFY|except|unless|never|shall|must|nicht|nur|sofern)\b/i, 'условие'],
  ]
    .filter(([re]) => re.test(line))
    .map(([, label]) => label)
    .join(', ')
function tokens(line) {
  return [
    ...new Set(
      line.match(
        /\bIfc[A-Z][A-Za-z0-9_]*\b|[Øø]\s*\d+(?:[.,]\d+)?|[α-ωΑ-Ω][₀-₉]*|[A-Z]{2,}\d+(?:\.\d+)?/gu,
      ) || [],
    ),
  ]
}
function chapters(text) {
  return [...text.matchAll(/^\| ([^|]+) \| \[(\d+)-(\d+)\]\([^\n]*?#L(\d+)-L(\d+)\)/gm)].map(
    ([, topic, lo, hi, a, b]) => {
      assert.equal(lo, a)
      assert.equal(hi, b)
      return { topic, lo: +lo, hi: +hi }
    },
  )
}
function tables(text) {
  return [...text.matchAll(/^\| (\d+)-(\d+) \| \[([^\]]+)\]\(([^)]+)\) \| ([^|]+) \|/gm)].map(
    ([, lo, hi, topic, dest, kind]) => ({ lo: +lo, hi: +hi, topic, dest, kind }),
  )
}

export function trace(emit) {
  const stats = {
    files: 0,
    lines: 0,
    nonempty: 0,
    chapters: 0,
    followUp: 0,
    tables: 0,
    tableRows: 0,
    numeric: 0,
    start: 0,
  }
  const index = [
    '# Сопоставление глав',
    '',
    'Срез до дополнений указан в столбце «Первичная проверка». Ссылка ведёт к месту повторной проверки. Совпадение тем не доказывает перенос всех условий. Диапазон включает подзаголовки, примеры и примечания. Строки до первого заголовка и пустые строки в конце учтены в построчной выгрузке.',
    '',
  ]
  if (emit) emit(fields)
  for (const [id, config] of Object.entries(plan)) {
    assert.match(id, /^[a-z0-9-]+$/)
    assert.match(config.source, /^[a-z0-9-]+$/)
    const source = 'archive/' + config.source + '.txt'
    const bytes = read(source)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), config.sha256, source)
    const lines = bytes.replace(/\n$/, '').split('\n')
    const base = 'skills/' + id + '/'
    const map = read(base + 'references/chapters.md')
    const skill = read(base + 'SKILL.md')
    const ruPath = base + (id === 'construction-skills-router' ? 'SKILL.md' : 'references/ru.md')
    const ru = read(ruPath)
    const heads = chapters(map),
      tabs = tables(map)
    const starts = lines.flatMap((l, i) => (l.startsWith('## ') ? [i + 1] : []))
    assert.deepEqual(
      starts,
      heads.map((h) => h.lo),
      id,
    )
    assert.equal(heads.length, config.byChapter.length, id)
    const ref = (i) =>
      config.byChapter[i] === null
        ? 'Проверки по исходным главам'
        : config.sections[config.byChapter[i] - 1]
    const perLine = new Map()
    const sections = new Map()
    function sectionOf(dest) {
      if (!sections.has(dest)) {
        const [file, anchor] = dest.split('#')
        const doc = file.endsWith('SKILL.md') ? skill : ru
        const hs = [...doc.matchAll(/^(#{1,4}) (.+)$/gm)]
        const a = hs.find((x) => slug(x[2]) === anchor)
        assert(a, id + ' ' + dest)
        const b = hs.find((x) => x.index > a.index && x[1].length <= a[1].length)
        sections.set(dest, doc.slice(a.index, b?.index))
      }
      return sections.get(dest)
    }
    for (const t of tabs) {
      assert.match(lines[t.lo - 1], /^\s*\|/, id + ' ' + t.lo)
      assert.match(lines[t.lo], /^\s*\|\s*:?--/, id + ' ' + t.lo)
      assert(t.hi <= lines.length && t.lo < t.hi)
      for (let n = t.lo; n <= t.hi; n++) {
        assert(!perLine.has(n), id + ' ' + n)
        perLine.set(n, t)
      }
    }
    index.push(
      '## ' + id,
      '',
      '| Оригинал | Задача в пересказе | Первичная проверка | Проверить в РФ | Таблиц |',
      '|---|---|---|---|---:|',
    )
    heads.forEach(({ lo, hi, topic }, i) => {
      assert(hi >= lo && hi <= lines.length && hi < (heads[i + 1]?.lo ?? Infinity), id)
      const extra = config.byChapter[i] === null
      const title = ref(i)
      assert(ru.includes('\n## ' + title + '\n'), id + ' ' + title)
      if (extra) {
        stats.followUp++
        assert(ru.includes('| ' + lo + '-' + hi + ' | ' + topic + ' |'), id + ' ' + topic)
      }
      const n = tabs.filter((t) => t.lo >= lo && t.lo <= hi).length
      index.push(
        '| [' +
          lo +
          '-' +
          hi +
          '](../' +
          source +
          '#L' +
          lo +
          '-L' +
          hi +
          ') | ' +
          topic +
          ' | ' +
          (extra ? 'Пробел, добавлен разбор' : 'Связь по теме') +
          ' | [' +
          title +
          '](../' +
          ruPath +
          '#' +
          slug(title) +
          ') | ' +
          n +
          ' |',
      )
    })
    let fenced = false
    const observed = []
    let lastTableEnd = 0
    for (let i = 0; i < lines.length; i++) {
      const n = i + 1,
        line = lines[i],
        table = perLine.get(n)
      const j = heads.findIndex((h) => h.lo <= n && n <= h.hi)
      if (table && n === table.lo) {
        assert(n > lastTableEnd && n + 1 <= table.hi, id + ' ' + n)
        lastTableEnd = table.hi
      }
      const fence = /^\s*\x60\x60\x60/.test(line)
      if (!fenced && /^\s*\|/.test(line) && /^\s*\|\s*:?--/.test(lines[n])) observed.push(n)
      const type = !line.trim()
        ? 'пусто'
        : fence || fenced
          ? 'блок'
          : table
            ? table.kind
            : j < 0
              ? 'введение'
              : /^#/.test(line)
                ? 'заголовок'
                : 'текст'
      const dest = table
        ? table.dest.startsWith('../')
          ? base + table.dest.slice(3)
          : base + 'references/' + table.dest
        : j < 0
          ? base + 'SKILL.md'
          : ruPath + '#' + slug(ref(j))
      let target = dest.includes('#') ? sectionOf(dest) : skill
      if (j >= 0 && !table && config.byChapter[j] === null)
        target = target.split('\n').find((l) => l.startsWith('| ' + heads[j].lo + '-')) || ''
      const found = [],
        absent = []
      for (const token of tokens(line)) {
        if (target.includes(token)) found.push(token)
        else absent.push(token)
      }
      if (emit)
        emit([
          id,
          n,
          j < 0 ? '-' : j + 1,
          table ? table.lo + '-' + table.hi : '-',
          type,
          marks(line),
          dest,
          found.join(' '),
          absent.join(' '),
        ])
      if (fence) fenced = !fenced
      if (!table && j < 0 && line.trim()) stats.start++
      if (line.trim()) stats.nonempty++
      if (/\d/.test(line)) stats.numeric++
      if (table) stats.tableRows++
      stats.lines++
    }
    assert.deepEqual(
      observed,
      tabs.map((t) => t.lo),
      id,
    )
    stats.files++
    stats.tables += tabs.length
    stats.chapters += heads.length
    index.push('')
  }
  return { stats, index: index.join('\n') }
}
if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  const lines = process.argv.includes('--lines')
  const result = trace(lines ? (row) => process.stdout.write(row.join('\t') + '\n') : undefined)
  if (process.argv.includes('--index')) {
    const dest = new URL('audit/chapters.md', root)
    assert(!lstatSync(new URL('audit', root)).isSymbolicLink())
    const old = lstatSync(dest, { throwIfNoEntry: false })
    assert(!old || (old.isFile() && old.nlink === 1))
    writeFileSync(dest, result.index)
  }
  console.error(JSON.stringify(result.stats))
}
