// Сводка признаков в построчной выгрузке. Метки могут пересекаться.
import { trace } from './trace.mjs'
import { readFileSync, writeFileSync, lstatSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const counts = new Map()
const total = [0, 0, 0, 0, 0, 0, 0, 0]
trace(([id, line, chapter, table, kind, tags, target, found, absent]) => {
  if (id === 'Раздел') return
  if (!counts.has(id))
    counts.set(
      id,
      total.map(() => 0),
    )
  const values = [
    true,
    kind !== 'пусто',
    table !== '-',
    tags.includes('числа'),
    tags.includes('программа'),
    tags.includes('иностранная норма'),
    !!absent,
    !!absent && table !== '-',
  ]
  for (const [i, yes] of values.entries())
    if (yes) {
      counts.get(id)[i]++
      total[i]++
    }
})
const lines = [
  '# Признаки в строках оригинала',
  '',
  'Каждая величина означает число строк. Одна строка может иметь несколько признаков. «Числа» включает номера, годы и ссылки. «Программа» и «Иностранная норма» используют ограниченный словарь. «Не совпало» означает отсутствие хотя бы одного из распознанных обозначений в выбранном русском разделе. Это очередь ручной проверки, а не число пропущенных требований. Последний столбец выделяет часть этой очереди в таблицах. См. [метод и ограничения](README.md).',
  '',
  '| Раздел | Всего | Непустые | В таблицах | Числа | Программа | Иностранная норма | Не совпало | Из них в таблицах |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
]
for (const [id, values] of counts)
  lines.push('| [' + id + '](chapters.md#' + id + ') | ' + values.join(' | ') + ' |')
lines.push('| Итого | ' + total.join(' | ') + ' |', '')
const output = new URL('../audit/lines.md', import.meta.url)
if (process.argv.includes('--update')) {
  const old = lstatSync(output, { throwIfNoEntry: false })
  assert(!lstatSync(new URL('../audit', import.meta.url)).isSymbolicLink())
  assert(!old || (old.isFile() && old.nlink === 1))
  writeFileSync(output, lines.join('\n'))
} else {
  assert.equal(
    readFileSync(output, 'utf8').replace(/\r\n/g, '\n'),
    lines.join('\n'),
    'Сводка строк устарела',
  )
}
console.log('Итоги по строкам: ' + total.join(' / '))
