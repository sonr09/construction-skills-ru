// Срез реестра. Даты и статусы при следующей сверке проверяются по источникам вручную.
import { pathToFileURL } from 'node:url'
import './insolation.mjs'
import { strict as assert } from 'node:assert'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const file = (name) => new URL('../' + name, import.meta.url)
const read = (name) => readFileSync(file(name), 'utf8').replace(/\r\n/g, '\n')
const index = 'skills/construction-skills-router/references/editions.md'
const asOf = '25.12.2026'
function date(s) {
  assert.match(s, /^\d\d\.\d\d\.\d{4}$/)
  const iso = s.split('.').reverse().join('-')
  assert.equal(new Date(iso).toISOString().slice(0, 10), iso, 'Неверная дата ' + s)
  return iso
}
const publication = new Map([
  ['СП 29.13330.2011 № 4', '27.01.2026'],
  ['СП 256.1325800.2016 № 8', '09.01.2025'],
  ['СП 267.1325800.2016 № 3', '15.07.2026'],
])
const docs = new Map(), aliases = new Map(), refs = new Map()
const pattern = /^\| \[([^\]]+)\]\((https:\/\/protect\.gost\.ru\/(?:sp|gost)\/details\/[a-f0-9-]+)\) \| (\S+) \| (Действует|Заменен) \| ([^|]+) \|$/gm
for (const [, name, url, start, status, summary] of read('audit/standards.md').matchAll(pattern)) {
  assert(date(start) <= date(asOf), name)
  assert(!docs.has(name) && !refs.has(url), name)
  const doc = { name, url, start, status, summary, events: [], skills: new Set() }
  docs.set(name, doc)
  refs.set(url, doc)
  const short = name.startsWith('СП ') ? name.split('.')[0] : name.replace(/-\d+$/, '')
  for (const alias of [name, short, name.replace(/^(СП [14]\.13130)\.\d{4}$/, '$1')]) {
    if (aliases.has(alias) && aliases.get(alias) !== doc) aliases.set(alias, null)
    else aliases.set(alias, doc)
  }
}
assert.equal(docs.size, 107)
assert.equal([...docs.keys()].filter(n => n.startsWith('СП ')).length, 54)
const [header, ...rows] = read('audit/amendments.tsv').trimEnd().split('\n')
assert.equal(header, 'document\tentry\teffective\tissue\turl')
assert.equal(rows.length, 226, 'Неполная история изменений')
const pending = [], conditional = []
for (const row of rows) {
  const values = row.split('\t')
  assert.equal(values.length, 5)
  const [name, entry, effective, issue, url] = values
  const doc = docs.get(name)
  assert(doc, name)
  assert.match(entry, /^(Поправка|№ [1-9]\d*|№ 0 \([^)]+\))$/)
  assert.match(issue, /^(ИУС \d+-\d{4}|-)$/)
  assert.match(url, /^https:\/\/protect\.gost\.ru\/(?:sp|gost)\/changesdetails\/[a-f0-9-]{36}$/)
  assert.equal(url.includes('/sp/'), name.startsWith('СП '), url)
  assert(!refs.has(url), 'Повтор карточки ' + url)
  refs.set(url, doc)
  const key = name + ' ' + entry
  const pub = publication.get(key)
  assert.equal(effective === '-', !!pub, key)
  if (pub) conditional.push(key)
  const iso = date(pub || effective)
  const future = iso > date(asOf)
  if (future) pending.push(key + ' ' + effective)
  const late = ['СП 45.13330.2017 № 4', 'СП 70.13330.2012 № 8'].includes(key)
  const label = entry + ' ' + (pub ? 'публикация ' + pub : effective) +
    (late ? ' (часть с 01.03.2027)' : '')
  const link = '[' + label + '](' + url + ')'
  doc.events.push({ iso, entry, link: future ? '**Позднее** ' + link : link })
}
assert.deepEqual(pending, ['СП 4.13130.2013 № 5 01.01.2027'], 'Проверьте дату будущего изменения')
assert.equal(conditional.length, publication.size)
const cards = [...docs.values()].sort((a,b) => a.name.localeCompare(b.name, 'ru', { numeric: true }))
const skills = readdirSync(file('skills')).sort()
const mention = /(?<![А-Яа-я])(?:СП|ГОСТ|СНиП|ГOСТ)\s*(?:(?:Р|ИСО|МЭК|ISO|EN|IEC|ИСО\/МЭК)\s+)*\d+(?:[.-]\d+)*/g
const matrix = []
for (const id of skills) {
  const dir = 'skills/' + id + '/'
  for (const rel of readdirSync(file(dir), { recursive: true })) {
    const path = dir + rel.replaceAll('\\', '/')
    if (!path.endsWith('.md') || path === index) continue
    for (const line of read(path).split('\n')) {
      for (const [, title, url] of line.matchAll(/\[([^\]]*)\]\((https:\/\/protect\.gost\.ru\/(?:gost|sp)\/(?:changes)?details\/[^)#]+)(?:#[^)]*)?\)/g)) {
        const doc = refs.get(url)
        assert(doc, path + ' нет карточки ' + url)
        for (const [name] of title.matchAll(mention)) assert.equal(aliases.get(name)?.name, doc.name, path + ' ' + title)
        doc.skills.add(id)
      }
      for (const [name] of line.replace(/\]\([^)]+\)/g, ']').matchAll(mention)) {
        if (name === 'ГОСТ Р 50571') continue // серия, части учтены отдельно
        const doc = aliases.get(name)
        assert(doc, 'Неизвестная или неоднозначная редакция ' + name + ' в ' + path)
        if (doc.status === 'Заменен') assert(/(?:взамен|замена) ГОСТ Р 57795-2017/.test(line), 'Устаревшая редакция ' + path)
        doc.skills.add(id)
      }
    }
  }
  assert(read(dir + 'SKILL.md').includes('references/editions.md)'), 'Нет ссылки на указатель ' + id)
  const title = read(dir + 'SKILL.md').match(/^# (.+)$/m)[1]
  const names = cards.filter(d => d.skills.has(id)).map(d => d.name + (d.status === 'Заменен' ? ' (история)' : ''))
  matrix.push('| [' + title + '](../../' + id + '/SKILL.md) | ' + (names.join(', ') || 'Нет прямых ссылок на отдельные СП и ГОСТ') + ' |')
}
assert.equal(matrix.length, 34)
const table = cards.map(doc => {
  const {name, url, start, status, events, summary} = doc
  assert.equal(events.length === 0, summary === 'нет в списке', name)
  const count = events.filter(x => x.entry === 'Поправка').length
  if (count) assert(summary.includes(['', 'поправка', 'две поправки', 'три поправки', 'четыре поправки'][count]) ||
    (count === 2 && summary.includes('ИУС 1-2022 и 6-2022')), name)
  const links = events.sort((a,b) => a.iso.localeCompare(b.iso)).map(e => e.link)
  return '| [' + name + '](' + url + ') | ' + start + ' | ' + status + ' | ' + (links.join(', ') || 'Нет записей') + ' |'
})
const output = [
  '# СП и ГОСТ по разделам проекта', '',
  'Сверка на ' + asOf + '. В первой таблице собраны прямые упоминания и карточки из инструкций и справочных материалов. Сокращения раскрыты по реестру. Для серии ГОСТ Р 50571 перечислены только указанные части. Если прямых ссылок нет, подберите документы по задаче и смежным разделам.', '',
  '| Навык | Документы |', '|---|---|', ...matrix, '',
  '## История документов', '',
  'Откройте карточку по обозначению, а изменение по дате. Дата показывает введение по карточке. Для трёх записей с условием публикации отдельно показана дата официальной публикации изменения. При проверке переходного периода установите дату опубликования самого приказа. Для СП 267, изменение № 3, для текущего расчёта принята дата 15.07.2026 по карточке и примечанию к [изменению](https://nav.tn.ru/cloud/iblock/e87/e87c902230455ff6dbca53b268029953/SP-267.1325800.2016-_Izmenenie-_-3_.pdf). Для архивного решения за 13-14 июля запросите первичное подтверждение даты опубликования приказа.', '',
  'История включает отмены и переносы. Для СП 14 изменение № 1 отменено с оговоркой, проверьте приказ № 27/пр. Для ГОСТ 30971 частичная замена отменена. Для СП 4 № 5 действует с 01.01.2027. У СП 45 № 4 и СП 70 № 8 отдельные пункты вводятся 01.03.2027. Перечни даны на первых страницах изменений. При расчёте откройте сам пункт и проверьте, как он изменился. Статус документа сам по себе не устанавливает обязательность пункта.', '',
  '| Документ | Введение | Статус на дату сверки | Записи Росстандарта по датам |', '|---|---|---|---|', ...table, '',
].join('\n')
if (process.argv[2] === '--update' && pathToFileURL(process.argv[1]).href === import.meta.url) writeFileSync(file(index), output)
assert(cards.every(doc => doc.skills.size), 'В реестре документ без привязки к навыку')
const geotech = read('skills/geotechnics-foundations/references/ru.md')
const air = read('skills/building-services-tga/SKILL.md')
const concrete = read('skills/concrete-detailing/SKILL.md')
const drawing = read('skills/construction-drawing-sketching/SKILL.md')
const fire = read('skills/fire-protection-building/SKILL.md')
function verify(body, phrase) {
  assert(body.includes(phrase), 'Проверьте нормативное условие ' + phrase)
}
verify(fire, 'вступает в силу 01.01.2027')
verify(concrete, 'в пп. 5.3.4 и 5.3.13 вводятся только 01.03.2027')
verify(drawing, 'используйте ОВ, для силового электрооборудования ЭМ')
verify(geotech, 'При R < 150 кПа')
verify(geotech, 'pmin/pmax ≥ 0,25')
// Для одностороннего изгиба получаем краевые давления непосредственно из N/A ± M/W.
const B = 2, L = 3, N = 600, A = B * L, W = L * B ** 2 / 6
for (const moment of [120, 126]) {
  const min = N / A - moment / W, max = N / A + moment / W
  assert(min > 0 && (min / max >= 0.25) === (moment === 120))
  const ratio = Number((min / max).toFixed(3)).toString().replace('.', ',')
  verify(geotech, 'При ' + moment + ' кН·м давления ' + min + ' и ' + max + ' кПа, отношение ' + ratio)
}
const drainage = read('skills/building-services-tga/references/review.md')
const theta = 2 * Math.acos(1 - 2 * 0.6)
const discharge = 1000 * 0.7 * 0.25 ** 2 * (theta - Math.sin(theta)) / 8
verify(drainage, discharge.toFixed(2).replace('.', ',') + ' л/с')
verify(drainage, 'На 12 м это перепады ' + 12000 * 0.02 + ' и ' + 12000 * 0.005 + ' мм')
const roof = read('skills/structural-analysis/references/limits.md')
const lobby = read('skills/stairs-vertical-circulation/SKILL.md')
verify(roof, 'массы ровно 5 и 15 т относятся к средней категории')
verify(roof, 'Общая несущая плита без шва в фундаменте исключает применение этой оговорки')
verify(roof, 'При 250 м также ' + 600 * 1.1 + ' кН·м, при 251 м и 1,20 получаем ' + 600 * 1.2 + ' кН·м')
verify(roof, 'назначенном 1,00 получаем 600 кН·м')
const fmtArea = n => n.toFixed(2).replace('.', ',')
const depths = [1.4, 2.1]
verify(lobby, 'Базовый минимум ' + fmtArea(2 * Math.max(...depths)) + ' м')
verify(lobby, '1,6 м) = ' + fmtArea(Math.max(1.6, 2 * Math.min(...depths))) + ' м')
verify(lobby, 'Удвоенная сумма площадей кабин ' + fmtArea(2 * 1.6 * (1.4 + 2.1)) + ' м²')
verify(lobby, 'требуется ' + fmtArea(44 * 0.25) + ' м², для 49 уже ' + fmtArea(49 * 0.25) + ' м²')
const flow = 360 / 3600
verify(air, 'При 2,5 м/с нужно ' + (flow / 2.5).toFixed(3).replace('.', ',') + ' м²')
for (const area of [0.025, 0.024]) {
  const v = flow / area
  const fmt = (n, digits) => n.toFixed(digits).replace('.', ',')
  verify(air, 'При ' + fmt(area, 3) + ' м² получается ' + fmt(v, v === 4 ? 1 : 2) + ' м/с')
}
verify(air, 'только при подтверждении уровня шума акустическим расчётом')
verify(concrete, 'механической щёткой нужно не менее 1,5 МПа, при фрезеровании не менее 5,0 МПа')
assert(read(index) === output, 'Указатель СП и ГОСТ устарел')
console.log('Навыков', skills.length, 'документов', cards.length, 'записей', rows.length, 'без прямых ссылок на отдельные документы', matrix.filter(line => line.includes('Нет прямых ссылок')).length)
