// Изолированные отрицательные тесты. Меняются только копии в новом временном каталоге.
import { strict as assert } from 'node:assert'
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'construction-ru-test-'))
const check = 'tests/check.mjs'
const calc = 'tests/calculations.mjs'
const review = 'tests/review.mjs'
const cases = [
  [review, 'audit/scope-713.tsv', 'section\trow', 'section\tline', 'Изменена исходная выборка'],
  [
    review,
    'skills/concrete-detailing/references/review.md',
    '| 98 | Замена |',
    '| 99 | Замена |',
    'Строка вне выборки',
  ],
  [calc, 'skills/electrical-installations/references/review.md', '231,2 В', '229,2 В', '231,2'],
  [calc, 'skills/stairs-vertical-circulation/references/review.md', '2047,2 мм', '2050 мм', '2047,2'],
  [
    check,
    'skills/concrete-detailing/SKILL.md',
    'references/ru.md',
    'references/missing.md',
    'missing.md',
  ],
  [
    check,
    'skills/building-acoustics/SKILL.md',
    '\n# ',
    '\n![x](https://example.invalid/a)\n# ',
    'Сработало правило',
  ],
  [check, 'package.json', '"license":', '"scripts": {}, "license":', 'scripts'],
  [check, 'archive/concrete-detailing.txt', '---', '--- ', 'archive/concrete-detailing.txt'],
  [calc, 'skills/concrete-detailing/references/ru.md', '348 | 290 | 249', '348 | 290 | 248', 'В15'],
  [calc, 'skills/construction-skills-router/references/house-02.md', '1907769', '1907768', '1907769'],
  [
    calc,
    'skills/building-planning-spatial/references/ru.md',
    '| 149 | 89 |',
    '| 150 | 89 |',
    'Тень на первом окне',
  ],
]
function run(script) {
  return spawnSync(process.execPath, [join(copy, script)], {
    cwd: copy,
    encoding: 'utf8',
    shell: false,
  })
}
try {
  for (const name of [
    'skills',
    'archive',
    'audit',
    'tests',
    'AGENTS.md',
    'README.md',
    'LICENSE',
    '.claude-plugin',
    'package.json',
  ]) {
    cpSync(join(root, name), join(copy, name), { recursive: true })
  }
  for (const script of [check, calc, review]) {
    const clean = run(script)
    assert.equal(clean.status, 0, clean.stderr)
    assert(clean.stdout || clean.stderr, 'Проверка не выполнилась: ' + script)
  }
  for (const [script, name, from, to, reason] of cases) {
    const file = join(copy, name)
    const s = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    assert(s.includes(from), name)
    writeFileSync(file, s.replace(from, to))
    const result = run(script)
    writeFileSync(file, s)
    assert(
      result.status > 0 && result.stderr.includes(reason),
      [name, result.status, result.signal, result.stdout, result.stderr, result.error].join(' / '),
    )
  }
  console.log('Обнаружено контрольных дефектов: ' + cases.length)
} finally {
  rmSync(copy, { recursive: true, force: true })
}
