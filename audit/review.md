# Ручная сверка 713 строк

Проверка 23.12.2026. Список зафиксирован по [версии fc0eb3a](https://github.com/sonr09/construction-skills-ru/tree/fc0eb3a105ffb8d718e390cb714dd633adfabde8) до внесения исправлений. В [выборке](scope-713.tsv) ключом служат раздел и номер строки в архивном файле. Учтены 223 исходные таблицы из 32 разделов. У двух других разделов отмеченных строк не было. Это не заключение о полноте этих двух разделов.

Прочитаны строки и заголовки таблиц. Сопоставлены смысл, единицы, исходная юрисдикция, назначение российского раздела и данные, без которых нельзя переносить значение. Формулировки в карточках являются пересказом и выводом проверки. Дословные фрагменты требований даны в кавычках рядом со ссылками. Оригиналы не изменялись.

## Как читать результат

- **Сверено** - совпадает проверенная арифметика, единица или назначение поля. Это не заключение обо всей конструкции.
- **Уточнение** - исправление или дополнение логики, единиц, модели либо правила проверки.
- **Замена** - исходный критерий не переносится напрямую. Приведено направление замены для РФ или согласованной схемы обмена.
- **Данные объекта** - нужен паспорт, обмер, результат испытаний или договорное решение.
- **Ограничение** - условия не восстановлены, данных недостаточно для метода либо специальная ветвь не подтверждена. Сводка ниже.

В основной методике после правок буквальный поиск по-прежнему выделяет 705 строк из исходных 713. Он не распознаёт смену символов, отказ от иностранного коэффициента и пояснения в отдельном файле. Число текстовых несовпадений не равно числу нерешённых задач. Все 713 решений хранятся в соответствующих папках навыков. Для выгрузки со всеми выводами см. [проверки](../tests/README.md).

## Повторная проверка 78 строк

На этапе [ef0111a](https://github.com/sonr09/construction-skills-ru/tree/ef0111abb184231ca3d4f6815edcdc0edcedb9e0) ограничения оставались по [78 строкам](scope-78.tsv) в 45 таблицах 20 разделов. Все они повторно проверены 24.12.2026 и входят в итог по 713 строкам. Для сравнения прежнего и нового решения доступна [выгрузка](../tests/README.md#повторная-проверка-строк-таблиц). См. [источники и границы расчётов](standards.md#повторная-проверка-строк-таблиц).

| Решение | Строк из 78 |
|---|---:|
| Сверено | 6 |
| Уточнение | 22 |
| Замена | 34 |
| Данные объекта | 12 |
| Ограничение | 4 |

Проверенные иностранные значения помогают воспроизвести пример. Их проверка не означает, что коэффициент применим к российскому проекту. Статус «Данные объекта» сохраняет запрос конкретного паспорта, испытания, геометрии или условий работы.

| Раздел | Номера пересмотренных строк, ссылки на расчёты |
|---|---|
| Управление информационной моделью | [608](../skills/bim-management/references/review.md#строки-606-610), [609](../skills/bim-management/references/review.md#строки-606-610), [610](../skills/bim-management/references/review.md#строки-606-610), [703](../skills/bim-management/references/review.md#строки-685-710), [764](../skills/bim-management/references/review.md#строки-759-767), [766](../skills/bim-management/references/review.md#строки-759-767), [795](../skills/bim-management/references/review.md#строки-792-800) |
| Защита от шума | [350](../skills/building-acoustics/references/review.md#строки-348-350), [376](../skills/building-acoustics/references/review.md#строки-373-381), [934](../skills/building-acoustics/references/review.md#строки-927-942) |
| Строительные материалы | [280](../skills/building-materials/references/review.md#строки-278-286), [283](../skills/building-materials/references/review.md#строки-278-286), [284](../skills/building-materials/references/review.md#строки-278-286), [286](../skills/building-materials/references/review.md#строки-278-286) |
| Тепловая защита и влага | [543](../skills/building-physics-thermal-moisture/references/review.md#строки-539-545), [544](../skills/building-physics-thermal-moisture/references/review.md#строки-539-545) |
| Инженерные системы дома | [714](../skills/building-services-tga/references/review.md#строки-707-715) |
| Железобетон и армирование | [561](../skills/concrete-detailing/references/review.md#строки-557-563), [606](../skills/concrete-detailing/references/review.md#строки-596-607), [653](../skills/concrete-detailing/references/review.md#строки-646-656), [672](../skills/concrete-detailing/references/review.md#строки-664-672), [690](../skills/concrete-detailing/references/review.md#строки-680-693), [762](../skills/concrete-detailing/references/review.md#строки-755-763), [1254](../skills/concrete-detailing/references/review.md#строки-1246-1272), [1259](../skills/concrete-detailing/references/review.md#строки-1246-1272), [1262](../skills/concrete-detailing/references/review.md#строки-1246-1272) |
| Электроснабжение дома | [947](../skills/electrical-installations/references/review.md#строки-932-967), [964](../skills/electrical-installations/references/review.md#строки-932-967) |
| Обследование и усиление | [507](../skills/existing-structures-retrofit/references/review.md#строки-507-512) |
| Пожарная безопасность | [374](../skills/fire-protection-building/references/review.md#строки-370-377), [377](../skills/fire-protection-building/references/review.md#строки-370-377), [548](../skills/fire-protection-building/references/review.md#строки-544-550), [549](../skills/fire-protection-building/references/review.md#строки-544-550), [550](../skills/fire-protection-building/references/review.md#строки-544-550), [998](../skills/fire-protection-building/references/review.md#строки-994-1007), [1001](../skills/fire-protection-building/references/review.md#строки-994-1007) |
| Основания и фундаменты | [808](../skills/geotechnics-foundations/references/review.md#строки-801-809), [862](../skills/geotechnics-foundations/references/review.md#строки-855-864), [864](../skills/geotechnics-foundations/references/review.md#строки-855-864) |
| Проверка модели IFC | [74](../skills/ifc-model-validation/references/review.md#строки-71-77), [205](../skills/ifc-model-validation/references/review.md#строки-202-215), [214](../skills/ifc-model-validation/references/review.md#строки-202-215), [446](../skills/ifc-model-validation/references/review.md#строки-437-447) |
| Каменные и армокаменные конструкции | [340](../skills/masonry-construction/references/review.md#строки-338-347), [345](../skills/masonry-construction/references/review.md#строки-338-347), [1040](../skills/masonry-construction/references/review.md#строки-1028-1041), [1340](../skills/masonry-construction/references/review.md#строки-1317-1342) |
| Окна, двери и перемычки | [490](../skills/openings-windows-doors/references/review.md#строки-488-494) |
| Кровля и гидроизоляция | [876](../skills/roofing-waterproofing/references/review.md#строки-876-880) |
| Сейсмостойкость | [1341](../skills/seismic-design/references/review.md#строки-1325-1359), [1355](../skills/seismic-design/references/review.md#строки-1325-1359) |
| Лестницы и вертикальные связи | [976](../skills/stairs-vertical-circulation/references/review.md#строки-974-983) |
| Нагрузки и расчёт конструкций | [787](../skills/structural-analysis/references/review.md#строки-784-788), [1202](../skills/structural-analysis/references/review.md#строки-1191-1219), [1209](../skills/structural-analysis/references/review.md#строки-1191-1219) |
| Несущая схема дома | [1194](../skills/structural-systems/references/review.md#строки-1190-1195) |
| Ремонт деревянных конструкций | [415](../skills/timber-building-renovation/references/review.md#строки-407-423), [416](../skills/timber-building-renovation/references/review.md#строки-407-423) |
| Деревянные и стальные конструкции | [385](../skills/timber-steel-design/references/review.md#строки-381-398), [388](../skills/timber-steel-design/references/review.md#строки-381-398), [390](../skills/timber-steel-design/references/review.md#строки-381-398), [392](../skills/timber-steel-design/references/review.md#строки-381-398), [395](../skills/timber-steel-design/references/review.md#строки-381-398), [396](../skills/timber-steel-design/references/review.md#строки-381-398), [447](../skills/timber-steel-design/references/review.md#строки-440-449), [449](../skills/timber-steel-design/references/review.md#строки-440-449), [1207](../skills/timber-steel-design/references/review.md#строки-1203-1212), [1208](../skills/timber-steel-design/references/review.md#строки-1203-1212), [1210](../skills/timber-steel-design/references/review.md#строки-1203-1212), [1211](../skills/timber-steel-design/references/review.md#строки-1203-1212), [1212](../skills/timber-steel-design/references/review.md#строки-1203-1212), [1350](../skills/timber-steel-design/references/review.md#строки-1344-1356), [1368](../skills/timber-steel-design/references/review.md#строки-1365-1370), [1370](../skills/timber-steel-design/references/review.md#строки-1365-1370), [1612](../skills/timber-steel-design/references/review.md#строки-1601-1613), [1613](../skills/timber-steel-design/references/review.md#строки-1601-1613), [1648](../skills/timber-steel-design/references/review.md#строки-1641-1661), [1661](../skills/timber-steel-design/references/review.md#строки-1641-1661) |

## Разделы

| Раздел | Сверено | Уточнение | Замена | Данные объекта | Ограничение | Всего |
|---|---:|---:|---:|---:|---:|---:|
| [Доступность дома](../skills/accessibility-universal-design/references/review.md) | 0 | 0 | 1 | 0 | 0 | 1 |
| [Управление информационной моделью](../skills/bim-management/references/review.md) | 9 | 69 | 17 | 3 | 0 | 98 |
| [Защита от шума](../skills/building-acoustics/references/review.md) | 1 | 3 | 4 | 7 | 0 | 15 |
| [Строительные материалы](../skills/building-materials/references/review.md) | 2 | 11 | 37 | 3 | 0 | 53 |
| [Тепловая защита и влага](../skills/building-physics-thermal-moisture/references/review.md) | 1 | 4 | 4 | 3 | 0 | 12 |
| [Планировка участка и дома](../skills/building-planning-spatial/references/review.md) | 1 | 2 | 2 | 0 | 0 | 5 |
| [Ограничения участка и порядок строительства](../skills/building-regulations-permits/references/review.md) | 0 | 0 | 4 | 0 | 0 | 4 |
| [Инженерные системы дома](../skills/building-services-tga/references/review.md) | 1 | 4 | 10 | 8 | 0 | 23 |
| [Выбор типа дома](../skills/building-typology/references/review.md) | 1 | 2 | 4 | 0 | 0 | 7 |
| [Железобетон и армирование](../skills/concrete-detailing/references/review.md) | 4 | 6 | 71 | 6 | 0 | 87 |
| [Построение модели здания](../skills/construction-bim/references/review.md) | 2 | 6 | 3 | 0 | 0 | 11 |
| [Строительные узлы](../skills/construction-detailing/references/review.md) | 0 | 5 | 2 | 5 | 0 | 12 |
| [График и организация стройки](../skills/construction-scheduling-site/references/review.md) | 1 | 1 | 4 | 1 | 0 | 7 |
| [Как выбрать раздел проекта](../skills/construction-skills-router/references/review.md) | 0 | 2 | 4 | 0 | 0 | 6 |
| [Смета и сравнение предложений](../skills/cost-management-ru/references/review.md) | 1 | 0 | 2 | 0 | 0 | 3 |
| [Электроснабжение дома](../skills/electrical-installations/references/review.md) | 4 | 26 | 2 | 11 | 0 | 43 |
| [Обследование и усиление](../skills/existing-structures-retrofit/references/review.md) | 0 | 0 | 2 | 0 | 1 | 3 |
| [Пожарная безопасность](../skills/fire-protection-building/references/review.md) | 1 | 3 | 38 | 3 | 0 | 45 |
| [Основания и фундаменты](../skills/geotechnics-foundations/references/review.md) | 1 | 7 | 13 | 6 | 0 | 27 |
| [Подготовка обменной модели IFC](../skills/ifc-bim-authoring/references/review.md) | 0 | 1 | 0 | 0 | 0 | 1 |
| [Проверка модели IFC](../skills/ifc-model-validation/references/review.md) | 3 | 19 | 5 | 2 | 0 | 29 |
| [Каменные и армокаменные конструкции](../skills/masonry-construction/references/review.md) | 3 | 2 | 7 | 9 | 0 | 21 |
| [Окна, двери и перемычки](../skills/openings-windows-doors/references/review.md) | 1 | 2 | 8 | 2 | 0 | 13 |
| [Кровля и гидроизоляция](../skills/roofing-waterproofing/references/review.md) | 1 | 3 | 3 | 1 | 0 | 8 |
| [Сейсмостойкость](../skills/seismic-design/references/review.md) | 0 | 3 | 17 | 1 | 0 | 21 |
| [Выбор простого проектного решения](../skills/simple-first-building/references/review.md) | 0 | 0 | 2 | 0 | 0 | 2 |
| [Лестницы и вертикальные связи](../skills/stairs-vertical-circulation/references/review.md) | 2 | 6 | 11 | 1 | 0 | 20 |
| [Нагрузки и расчёт конструкций](../skills/structural-analysis/references/review.md) | 0 | 0 | 32 | 1 | 0 | 33 |
| [Несущая схема дома](../skills/structural-systems/references/review.md) | 1 | 2 | 8 | 2 | 0 | 13 |
| [Ресурсы и жизненный цикл](../skills/sustainable-construction/references/review.md) | 0 | 1 | 1 | 0 | 0 | 2 |
| [Ремонт деревянных конструкций](../skills/timber-building-renovation/references/review.md) | 0 | 0 | 2 | 2 | 0 | 4 |
| [Деревянные и стальные конструкции](../skills/timber-steel-design/references/review.md) | 6 | 17 | 38 | 20 | 3 | 84 |
| Итого | 47 | 207 | 358 | 97 | 4 | 713 |

## Ограничения по строкам

Здесь перечислены только строки со статусом «Ограничение». Для остальных строк см. соответствующий раздел выше. Общие границы, включая доступ к ГОСТ Р 57795-2026, сохранены в [отчёте](README.md).

| Оригинал | Разбор | Причина или необходимая проверка |
|---|---|---|
| [507](../archive/existing-structures-retrofit.txt#L507-L507) | [existing-structures-retrofit](../skills/existing-structures-retrofit/references/review.md#строки-507-512) | Для шва старого и нового бетона российская проверка разделена на усилие в конструкции и испытание. При изменении силы на 48 кН за 0,60 м и ширине 0,40 м среднее напряжение 0,20 МПа. По [ГОСТ 32943, В.2.3 и В.6](https://meganorm.ru/mega_doc/norm_update_26042025/gost_gosudarstvennyy_standart/0/gost_32943-2014_mezhgosudarstvennyy_standart_materialy_i.html) результат прямого сдвига зависит от образца и места разрушения. Коэффициенты по одной шероховатости и перенос на реальный шов не подтверждены. До обоснования не учитывайте совместную жёсткость. [Проверка 076](../skills/existing-structures-retrofit/references/limits.md#проверка-076). |
| [1207](../archive/timber-steel-design.txt#L1207-L1207) | [timber-steel-design](../skills/timber-steel-design/references/review.md#строки-1203-1212) | В [EN 1995-1-2:2004, п. 3.4.2 и табл. 3.1](https://www.phd.eng.br/wp-content/uploads/2015/12/en.1995.1.2.2004.pdf#page=25) при характеристической плотности 290 кг/м³ для соответствующей лиственной древесины, кроме бука, за 30 мин без защиты получаются 0,65 × 30 = 19,5 мм одномерно и 0,70 × 30 = 21,0 мм условно. [СП 64, п. 10.4](https://36krov.ru/upload/iblock/c26/bi7atlt0h7zoynb1eu5goyb9ml6u336s.pdf#page=74) указывает 0,7 для хвойных. Российский коэффициент для произвольной лиственной породы по одной плотности не установлен. Запросите испытание или обоснованный метод для неё. |
| [1208](../archive/timber-steel-design.txt#L1208-L1208) | [timber-steel-design](../skills/timber-steel-design/references/review.md#строки-1203-1212) | В архивной модели между 290 и 450 кг/м³ при 370 кг/м³ доля интервала 0,5. Для лиственной древесины, кроме бука, получаются β₀ = 0,575 и βn = 0,625 мм/мин. При плотности выше 450 кг/м³ не продолжайте линейное снижение. См. [EN 1995-1-2:2004, п. 3.4.2(6)](https://www.phd.eng.br/wp-content/uploads/2015/12/en.1995.1.2.2004.pdf#page=24). Перенос интерполяции в СП 64 не подтверждён. Для российской проверки нужны порода, исходная влажность, условия обогрева и подтверждённая скорость. |
| [1613](../archive/timber-steel-design.txt#L1613-L1613) | [timber-steel-design](../skills/timber-steel-design/references/review.md#строки-1601-1613) | По [EN 1993-1-8:2005, табл. 6.2](https://www.phd.eng.br/wp-content/uploads/2015/12/en.1993.1.8.2005-1.pdf#page=70) для схемы с рычажными силами, без накладок, метод 1 даёт минимум из 4M₁/m, (2M₂ + nΣFt)/(m + n) и ΣFt. При условных M₁ = M₂ = 6 кН·м, m = 40 мм, n = 30 мм и сумме сопротивлений болтов 400 кН пределы 600, 342,86 и 400 кН. Архивные 667 кН без эффективных длин для обоих механизмов, плеч и состава ряда не подтверждены. Для РФ классифицируйте фланец по [СП 16, пп. 15.9.3-15.9.7](https://steel-development.ru/files/51/%D0%9D%D0%A2%D0%94/42/stalnye-konstruktsii.pdf#page=121) и проверьте пространственную работу соединения. |
