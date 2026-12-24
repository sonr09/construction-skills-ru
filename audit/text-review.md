# Ручная сверка текста вне таблиц

Проверены все 2358 строк из [зафиксированной выборки](scope-2358.tsv) версии [8faeae7](https://github.com/sonr09/construction-skills-ru/tree/8faeae7d0422528a5ac91cd43c4f7d5389ea43db). В неё входят 1860 строк текста, 370 строк в блоках примеров, 77 вводных строк и 51 заголовок. Внутри блока может быть табличная запись. Отбор использует границы таблиц Markdown исходной версии. Результаты по [713 строкам самих таблиц](review.md) ведутся отдельно.

У каждой строки есть ровно одно решение. Продолжения формул, пояснения и повторяющиеся условия одной задачи в пределах главы объединены. Поэтому 1138 записей охватывают 2358 строк. Для каждого решения в папке навыка перечислены точные номера, включая номера с пропусками. Ссылки ниже ведут к исправлениям и ограничениям. Исходные тексты оставлены неизменными.

В эту сводку включена [повторная проверка 208 ограничений](limits.md). Она уточняет решения внутри исходной выборки. Число проверенных строк не увеличено.

## Как трактовать результат

| Решение | Строк | Записей | Значение |
|---|---:|---:|---|
| Сверено | 351 | 197 | Проверены смысл, единицы или указанная арифметика. Это не заключение о проекте. |
| Уточнение | 587 | 293 | Уточнена процедура, исправлена ошибка или разделены неоднозначные величины. |
| Замена | 889 | 376 | Вместо неподходящего правила, программы или иностранной нормы указан способ проверки в РФ. |
| Данные объекта | 515 | 267 | Нужны сведения об объекте, изделии, соглашении об обмене или режиме работы. |
| Ограничение | 16 | 5 | Данных недостаточно для подтверждения метода, значения или области применения. |
| Итого | 2358 | 1138 | Каждая строка учтена один раз |

После сверки поиск по буквальному написанию в основных разделах выделяет 2358 строк этой выборки. Он не распознаёт перевод обозначений, новые разборы и исключение иностранного коэффициента. Это не счётчик неисправленных ошибок. В исходный отбор не вошли строки без сигнала. Полная равноценность всех 42597 строк и всех редакций нормативов не доказана.

## Где исправления меняют вывод

- [Усиление колонны](../skills/existing-structures-retrofit/references/text-review.md#несогласованные-данные-колонны). Противоречие между 4Ø20 и 8,04 см², неверная сторона неравенства и коэффициент использования.
- [Основание и фундамент](../skills/geotechnics-foundations/references/text-review.md#ошибка-остановки-расчёта-осадки). Остановка расчёта на глубине 3 м не подтверждена. Суммарная арматура подошвы не равна площади на метр.
- [Перемычка](../skills/openings-windows-doors/references/text-review.md#перемычка-и-равнодействующая). Исправлено деление силы на пролёт. Момент треугольной нагрузки отличается от момента равномерной с тем же весом.
- [Каркас и трещины](../skills/concrete-detailing/references/text-review.md#свободная-деформация-и-стеснение). Проверено температурное укорочение, разделены свободная деформация и напряжение при стеснении.
- [Расчёт конструкций](../skills/structural-analysis/references/text-review.md#расхождения-которые-меняют-результат). Исправлены масштаб напряжений, площадь стали, геометрия опоры, эпюра простенка и радиус инерции.
- [Дерево и сталь](../skills/timber-steel-design/references/text-review.md#случаи-с-неоднозначной-записью). Различены значение, получаемое по напечатанной записи, и неподтверждённая замена формулы.
- [Электрика](../skills/electrical-installations/references/text-review.md#холодный-режим-и-потеря-напряжения). Исправлены знак температурного коэффициента, проверка потерь и выбор сущности цепи IFC.
- [Отопление](../skills/building-services-tga/references/text-review.md#температура-тепловой-напор-и-расход). Разделены температура воды, перепад и напор.
- [Акустика](../skills/building-acoustics/references/text-review.md#стяжка-и-запас-в-исходном-примере). Восстановлен пропущенный запас. Исходная зависимость не перенесена в нормативный расчёт.

## По разделам

| Раздел | Сверено | Уточнение | Замена | Данные объекта | Ограничение | Всего строк | Записей |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Доступность дома](../skills/accessibility-universal-design/references/text-review.md) | 0 | 2 | 0 | 1 | 0 | 3 | 3 |
| [Управление информационной моделью](../skills/bim-management/references/text-review.md) | 4 | 10 | 7 | 4 | 0 | 25 | 19 |
| [Защита от шума](../skills/building-acoustics/references/text-review.md) | 9 | 28 | 15 | 27 | 0 | 79 | 40 |
| [Строительные материалы](../skills/building-materials/references/text-review.md) | 4 | 19 | 61 | 30 | 0 | 114 | 49 |
| [Тепловая защита и влага](../skills/building-physics-thermal-moisture/references/text-review.md) | 40 | 43 | 37 | 36 | 0 | 156 | 68 |
| [Планировка участка и дома](../skills/building-planning-spatial/references/text-review.md) | 2 | 1 | 3 | 2 | 0 | 8 | 7 |
| [Ограничения участка и порядок строительства](../skills/building-regulations-permits/references/text-review.md) | 2 | 2 | 10 | 4 | 0 | 18 | 11 |
| [Ремонт и реконструкция дома](../skills/building-renovation-refurbishment/references/text-review.md) | 3 | 1 | 8 | 4 | 0 | 16 | 9 |
| [Инженерные системы дома](../skills/building-services-tga/references/text-review.md) | 9 | 18 | 32 | 24 | 0 | 83 | 46 |
| [Выбор типа дома](../skills/building-typology/references/text-review.md) | 2 | 4 | 5 | 1 | 0 | 12 | 9 |
| [Железобетон и армирование](../skills/concrete-detailing/references/text-review.md) | 18 | 29 | 97 | 42 | 0 | 186 | 75 |
| [Построение модели здания](../skills/construction-bim/references/text-review.md) | 6 | 14 | 7 | 10 | 0 | 37 | 24 |
| [Строительные узлы](../skills/construction-detailing/references/text-review.md) | 17 | 21 | 3 | 12 | 0 | 53 | 27 |
| [Эскизы и рабочие чертежи](../skills/construction-drawing-sketching/references/text-review.md) | 1 | 0 | 4 | 0 | 0 | 5 | 3 |
| [График и организация стройки](../skills/construction-scheduling-site/references/text-review.md) | 13 | 13 | 6 | 3 | 0 | 35 | 21 |
| [Как выбрать раздел проекта](../skills/construction-skills-router/references/text-review.md) | 0 | 0 | 1 | 0 | 0 | 1 | 1 |
| [Смета и сравнение предложений](../skills/cost-management-ru/references/text-review.md) | 3 | 0 | 8 | 1 | 0 | 12 | 6 |
| [Электроснабжение дома](../skills/electrical-installations/references/text-review.md) | 11 | 37 | 29 | 26 | 0 | 103 | 56 |
| [Обследование и усиление](../skills/existing-structures-retrofit/references/text-review.md) | 9 | 18 | 41 | 29 | 7 | 104 | 40 |
| [Пожарная безопасность](../skills/fire-protection-building/references/text-review.md) | 7 | 18 | 64 | 22 | 0 | 111 | 44 |
| [Основания и фундаменты](../skills/geotechnics-foundations/references/text-review.md) | 14 | 32 | 28 | 11 | 0 | 85 | 50 |
| [Подготовка обменной модели IFC](../skills/ifc-bim-authoring/references/text-review.md) | 12 | 21 | 15 | 11 | 0 | 59 | 27 |
| [Проверка модели IFC](../skills/ifc-model-validation/references/text-review.md) | 6 | 4 | 1 | 2 | 2 | 15 | 8 |
| [Каменные и армокаменные конструкции](../skills/masonry-construction/references/text-review.md) | 3 | 3 | 18 | 4 | 0 | 28 | 23 |
| [Окна, двери и перемычки](../skills/openings-windows-doors/references/text-review.md) | 13 | 27 | 9 | 20 | 0 | 69 | 36 |
| [Кровля и гидроизоляция](../skills/roofing-waterproofing/references/text-review.md) | 5 | 10 | 11 | 7 | 0 | 33 | 18 |
| [Сейсмостойкость](../skills/seismic-design/references/text-review.md) | 12 | 26 | 40 | 10 | 0 | 88 | 43 |
| [Выбор простого проектного решения](../skills/simple-first-building/references/text-review.md) | 0 | 0 | 1 | 1 | 0 | 2 | 2 |
| [Лестницы и вертикальные связи](../skills/stairs-vertical-circulation/references/text-review.md) | 8 | 5 | 7 | 7 | 0 | 27 | 14 |
| [Нагрузки и расчёт конструкций](../skills/structural-analysis/references/text-review.md) | 58 | 108 | 153 | 63 | 3 | 385 | 175 |
| [Несущая схема дома](../skills/structural-systems/references/text-review.md) | 7 | 19 | 34 | 15 | 0 | 75 | 42 |
| [Ресурсы и жизненный цикл](../skills/sustainable-construction/references/text-review.md) | 3 | 4 | 8 | 15 | 0 | 30 | 16 |
| [Ремонт деревянных конструкций](../skills/timber-building-renovation/references/text-review.md) | 8 | 0 | 7 | 4 | 0 | 19 | 10 |
| [Деревянные и стальные конструкции](../skills/timber-steel-design/references/text-review.md) | 42 | 50 | 119 | 67 | 4 | 282 | 116 |
| Итого | 351 | 587 | 889 | 515 | 16 | 2358 | 1138 |

## Ограничения по строкам

В столбце оригинала указаны только отмеченные строки. Ссылка открывает окружающий фрагмент от первой до последней из них. Дополнительные ограничения по нормативной базе и исходным данным остаются в [общем отчёте](README.md). См. также [проверки и выгрузку TSV](../tests/README.md).

| Раздел | Оригинал | Что не подтверждено и что проверить |
|---|---|---|
| [existing-structures-retrofit](../skills/existing-structures-retrofit/references/text-review.md#глава-8) | [498, 500, 502, 504, 514](../archive/existing-structures-retrofit.txt#L498-L514) | Найдены способы связи и метод испытания после старения. Перевод результата образца в расчётное сопротивление конкретного шва остаётся неподтверждённым. См. [проверку 076](../skills/existing-structures-retrofit/references/limits.md#проверка-076). |
| [existing-structures-retrofit](../skills/existing-structures-retrofit/references/text-review.md#глава-8) | [620, 651](../archive/existing-structures-retrofit.txt#L620-L651) | Для композита установлена проверка анкеровки. Для приклеенной стальной полосы нет подтверждённого перехода от испытания клея к долговременной прочности узла. См. [проверку 080](../skills/existing-structures-retrofit/references/limits.md#проверка-080). |
| [ifc-model-validation](../skills/ifc-model-validation/references/text-review.md#глава-7) | [419, 422](../archive/ifc-model-validation.txt#L419-L422) | Проверены числовые пары выпуска 1.0 и рабочей ветки. Строгие границы в документации расходятся с ожидаемыми результатами на границе. См. [проверку 101](../skills/ifc-model-validation/references/limits.md#проверка-101). |
| [structural-analysis](../skills/structural-analysis/references/text-review.md#глава-17) | [1311, 1312, 1313](../archive/structural-analysis.txt#L1311-L1313) | Доказано, что округление напечатанных величин не объясняет первую невязку. Для воспроизведения сил нужны схема и исходные коэффициенты совместности. См. [проверку 157](../skills/structural-analysis/references/limits.md#проверка-157). |
| [timber-steel-design](../skills/timber-steel-design/references/text-review.md#глава-11) | [1560, 1561, 1562, 1563](../archive/timber-steel-design.txt#L1560-L1563) | Найдены формула взаимодействия и момент, объясняющий 0,749. Для подтверждения 0,064 не хватает критических напряжений исходного отсека. См. [проверку 203](../skills/timber-steel-design/references/limits.md#проверка-203). |
