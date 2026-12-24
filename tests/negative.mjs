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
const textReview = 'tests/text-review.mjs'
const limits = 'tests/limits.mjs'
const inputs = 'tests/inputs.mjs'
const acoustics = 'skills/building-acoustics/references/inputs.md'
const link = '[Вне таблиц 237](text-review.md#глава-5)'
const engineering = 'tests/engineering.mjs'
const handoffs = 'skills/construction-skills-router/references/handoffs.md'
const cases = [
  [
    engineering,
    handoffs,
    '| [Как выбрать раздел проекта](../SKILL.md#зависимости-решений) |',
    '| Пропущен раздел |',
    'Число передач',
  ],
  [
    engineering,
    'skills/structural-systems/references/ru.md',
    '3,7 | 7,0 | 0,5 | 11,2',
    '3,7 | 7,0 | 0,9 | 11,2',
    'Получено 0.9',
  ],
  [
    engineering,
    'skills/concrete-detailing/references/ru.md',
    '248,57 | 199 | 200',
    '248,57 | 199 | 199',
    'ожидалось 200',
  ],
  [
    engineering,
    'skills/concrete-detailing/references/ru.md',
    '1,3021 > 1',
    '0,8681 < 1',
    'ожидалось 1,3021',
  ],
  [
    engineering,
    'skills/building-materials/references/ru.md',
    '(31 + 30)/2 = 30,5 МПа',
    '(31 + 30)/2 = 30 МПа',
    'ожидалось 30,5',
  ],
  [
    engineering,
    'skills/openings-windows-doors/references/ru.md',
    '2,5024 Вт/К',
    '2,508 Вт/К',
    'Получено 2.508',
  ],
  [
    engineering,
    'skills/building-services-tga/references/ru.md',
    '343,5 л/сут',
    '598 л/сут',
    'ожидалось 343,5',
  ],
  [
    engineering,
    'skills/bim-management/references/ru.md',
    'на 0,126 м³ по объёму',
    'на 0,135 м³ по объёму',
    'ожидалось 0,126',
  ],
  [engineering, handoffs, '37,716 м³', '37,734 м³', 'ожидалось 37,716'],
  [inputs, 'audit/scope-612.tsv', 'section\tkind', 'section\ttype', 'Изменён срез исходных данных'],
  [inputs, acoustics, link, link + ' · ' + link, 'Повтор привязки'],
  [inputs, acoustics, ' · [Вне таблиц 1114](text-review.md#глава-15)', '', 'Нет карточки для'],
  [
    inputs,
    acoustics,
    '306, 313, 325, 332, 340',
    '306, 313, 332, 340',
    'Неверная привязка исходных данных',
  ],
  [
    inputs,
    'skills/structural-analysis/references/inputs.md',
    '[Строка таблицы 119]',
    '[Вне таблиц 119]',
    'Неверная привязка исходных данных',
  ],
  [inputs, acoustics, 'Ведомость отделки, паспорта и замеры.', '?', 'Нет источника или сверки'],
  [
    inputs,
    acoustics,
    'Отложите расчёт поверхностной массы и её вклада в изоляцию.',
    '',
    'Не разделены предварительный и отложенный результаты',
  ],
  [review, 'audit/scope-78.tsv', 'section\trow', 'section\tline', 'Изменён срез 78 строк таблиц'],
  [calc, 'skills/building-physics-thermal-moisture/references/review.md', '0,9436', '0,6000', '0,9436'],
  [
    calc,
    'skills/stairs-vertical-circulation/references/review.md',
    '14,3229 кН·м',
    '14,3300 кН·м',
    '14,3229',
  ],
  [calc, 'skills/concrete-detailing/references/review.md', '52,50 мм²', '50,00 мм²', '52,50'],
  [calc, 'skills/timber-steel-design/references/review.md', '3,794 кН', '37,94 кН', '3,794'],
  [calc, 'skills/timber-steel-design/references/review.md', '342,86', '667,00', '342,86'],
  [calc, 'skills/timber-steel-design/references/review.md', '150380 МПа', '15038 МПа', '150380'],
  [limits, 'audit/scope-13.tsv', 'section\trows', 'section\tline', 'Изменён срез из 13 ограничений'],
  [calc, 'skills/fire-protection-building/references/limits.md', '5,970 МДж', '5,964 МДж', '5,970'],
  [calc, 'skills/geotechnics-foundations/references/limits.md', '63,2 кН', '67,2 кН', '63,2'],
  [calc, 'skills/structural-analysis/references/limits.md', '151,21 кН·м', '111,04 кН·м', '151,21'],
  [calc, 'skills/seismic-design/references/limits.md', '29,49 кН/м', '54,49 кН/м', '29,49'],
  [calc, 'skills/timber-steel-design/references/limits.md', '0,3043', '0,064', '0,3043'],
  [limits, 'audit/scope-208.tsv', 'section\trows', 'section\tline', 'Изменён срез ограничений'],
  [
    limits,
    'skills/geotechnics-foundations/references/limits.md',
    'Строки 642.',
    'Строки 643.',
    'Неверная привязка 093',
  ],
  [
    limits,
    'skills/concrete-detailing/references/text-review.md',
    'limits.md#проверка-039',
    'limits.md#проверка-040',
    'Расхождение решения 039',
  ],
  [calc, 'skills/structural-analysis/references/limits.md', '1369,846 кН', '1193,113 кН', '1369,846'],
  [
    calc,
    'skills/fire-protection-building/references/limits.md',
    'скорость 1 см/мин',
    'скорость 1 мм/мин',
    'Единицы скорости прогиба',
  ],
  [textReview, 'audit/scope-2358.tsv', 'section\tline', 'section\trow', 'Изменена выборка вне таблиц'],
  [
    textReview,
    'skills/building-acoustics/references/text-review.md',
    '| 105, 106 |',
    '| 105 |',
    'Нет решения вне таблиц',
  ],
  [
    textReview,
    'skills/building-acoustics/references/text-review.md',
    '| 105, 106 |',
    '| 105, 105, 106 |',
    'Повтор или нарушение порядка',
  ],
  [
    calc,
    'skills/geotechnics-foundations/references/text-review.md',
    '10,37 см²/м',
    '24,88 см²/м',
    '10,37',
  ],
  [
    calc,
    'skills/openings-windows-doors/references/text-review.md',
    '2,18232 кН/м',
    '1,26 кН/м',
    '2,18232',
  ],
  [
    calc,
    'skills/concrete-detailing/references/text-review.md',
    '0,204 мм на метр',
    '2,04 мм на метр',
    '0,204',
  ],
  [calc, 'skills/electrical-installations/references/text-review.md', '1,1295', '0,8705', '1,1295'],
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
  for (const script of [check, calc, review, textReview, limits, inputs, engineering]) {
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
