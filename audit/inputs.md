# Исходные данные для проекта дома

Все 612 строк со статусом «Данные объекта» из [версии 3122e52](https://github.com/sonr09/construction-skills-ru/tree/3122e527d3c9b4e85294927d49e48ae27106fda6) сопоставлены с карточками в 32 разделах. [Срез](scope-612.tsv) сохраняет исходную группировку. 515 строк [вне таблиц](text-review.md) составляют 267 записей. Ещё 97 строк [таблиц](review.md) проверяются по отдельности. Каждая строка имеет одну основную карточку.

В указателе 233 карточки и 800 пунктов ввода. Один пункт может содержать несколько связанных величин. Это перечень для выбора по задаче. Не отправляйте его целиком заказчику.

## Как начать

1. Определите этап и [объедините общие запросы](../skills/construction-skills-router/references/inputs.md).
2. Выберите карточки из указателя ниже. Ссылки на номера внутри карточки открывают исходное решение в том же навыке.
3. Сверьте уже полученные документы. При необходимости используйте [форму для заполнения или построчную ведомость](../tests/README.md#исходные-данные-для-проекта).
4. Отделите предварительный результат от решения, которое зависит от недостающих данных. Не меняйте статус аудита при заполнении отдельного проекта.

Примеры в маршрутизаторе показывают, как [сопоставить границу и забор](../skills/construction-skills-router/references/inputs.md#пример-по-участку) и [проверить реакции на фундамент](../skills/construction-skills-router/references/inputs.md#пример-по-основанию).

## Охват

| Раздел | Вне таблиц | В таблицах | Всего строк | Карточек | Пунктов ввода |
|---|---:|---:|---:|---:|---:|
| [Доступность дома](../skills/accessibility-universal-design/references/inputs.md) | 1 | 0 | 1 | 1 | 4 |
| [Управление информационной моделью](../skills/bim-management/references/inputs.md) | 4 | 3 | 7 | 6 | 21 |
| [Защита от шума](../skills/building-acoustics/references/inputs.md) | 27 | 7 | 34 | 9 | 34 |
| [Строительные материалы](../skills/building-materials/references/inputs.md) | 30 | 3 | 33 | 12 | 41 |
| [Тепловая защита и влага](../skills/building-physics-thermal-moisture/references/inputs.md) | 36 | 3 | 39 | 15 | 51 |
| [Планировка участка и дома](../skills/building-planning-spatial/references/inputs.md) | 2 | 0 | 2 | 2 | 6 |
| [Ограничения участка и порядок строительства](../skills/building-regulations-permits/references/inputs.md) | 4 | 0 | 4 | 3 | 10 |
| [Ремонт и реконструкция дома](../skills/building-renovation-refurbishment/references/inputs.md) | 4 | 0 | 4 | 3 | 12 |
| [Инженерные системы дома](../skills/building-services-tga/references/inputs.md) | 24 | 8 | 32 | 14 | 51 |
| [Выбор типа дома](../skills/building-typology/references/inputs.md) | 1 | 0 | 1 | 1 | 3 |
| [Железобетон и армирование](../skills/concrete-detailing/references/inputs.md) | 42 | 6 | 48 | 17 | 55 |
| [Построение модели здания](../skills/construction-bim/references/inputs.md) | 10 | 0 | 10 | 4 | 15 |
| [Строительные узлы](../skills/construction-detailing/references/inputs.md) | 12 | 5 | 17 | 7 | 21 |
| [График и организация стройки](../skills/construction-scheduling-site/references/inputs.md) | 3 | 1 | 4 | 3 | 11 |
| [Смета и сравнение предложений](../skills/cost-management-ru/references/inputs.md) | 1 | 0 | 1 | 1 | 3 |
| [Электроснабжение дома](../skills/electrical-installations/references/inputs.md) | 26 | 11 | 37 | 16 | 53 |
| [Обследование и усиление](../skills/existing-structures-retrofit/references/inputs.md) | 29 | 0 | 29 | 7 | 24 |
| [Пожарная безопасность](../skills/fire-protection-building/references/inputs.md) | 22 | 3 | 25 | 6 | 22 |
| [Основания и фундаменты](../skills/geotechnics-foundations/references/inputs.md) | 11 | 6 | 17 | 10 | 38 |
| [Подготовка обменной модели IFC](../skills/ifc-bim-authoring/references/inputs.md) | 11 | 0 | 11 | 4 | 12 |
| [Проверка модели IFC](../skills/ifc-model-validation/references/inputs.md) | 2 | 2 | 4 | 1 | 4 |
| [Каменные и армокаменные конструкции](../skills/masonry-construction/references/inputs.md) | 4 | 9 | 13 | 8 | 26 |
| [Окна, двери и перемычки](../skills/openings-windows-doors/references/inputs.md) | 20 | 2 | 22 | 8 | 26 |
| [Кровля и гидроизоляция](../skills/roofing-waterproofing/references/inputs.md) | 7 | 1 | 8 | 5 | 17 |
| [Сейсмостойкость](../skills/seismic-design/references/inputs.md) | 10 | 1 | 11 | 6 | 20 |
| [Выбор простого проектного решения](../skills/simple-first-building/references/inputs.md) | 1 | 0 | 1 | 1 | 3 |
| [Лестницы и вертикальные связи](../skills/stairs-vertical-circulation/references/inputs.md) | 7 | 1 | 8 | 4 | 13 |
| [Нагрузки и расчёт конструкций](../skills/structural-analysis/references/inputs.md) | 63 | 1 | 64 | 20 | 71 |
| [Несущая схема дома](../skills/structural-systems/references/inputs.md) | 15 | 2 | 17 | 8 | 26 |
| [Ресурсы и жизненный цикл](../skills/sustainable-construction/references/inputs.md) | 15 | 0 | 15 | 5 | 17 |
| [Ремонт деревянных конструкций](../skills/timber-building-renovation/references/inputs.md) | 4 | 2 | 6 | 3 | 9 |
| [Деревянные и стальные конструкции](../skills/timber-steel-design/references/inputs.md) | 67 | 20 | 87 | 23 | 81 |
| Итого | 515 | 97 | 612 | 233 | 800 |

## Ограничения

Значения конкретного дома не заполнялись. Не проверялись подлинность паспортов, состояние конструкций и доступность исходных документов. Состав карточек и объединение полей являются рабочим решением библиотеки. Дополнительные параметры зависят от метода, стадии и условий объекта. Это не нормативный перечень документов.

Строки со статусом «Ограничение» остаются в [ведомости таблиц](review.md#ограничения-по-строкам) и [ведомости текста](limits.md#неподтверждённые-случаи). Одна тема может встречаться в обеих. В разделе чертежей и в маршрутизаторе нет строк из этого среза. Маршрутизатор содержит общий порядок работы.

## Указатель задач

Числа справа указывают строки архивного файла соответствующего раздела. Знак «нет» означает отсутствие строк этого вида. Для поиска номера сначала выберите раздел.

### Доступность дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Пороги на маршруте](../skills/accessibility-universal-design/references/inputs.md#пороги-на-маршруте) | 926 | нет |

### Управление информационной моделью

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Обмерная модель](../skills/bim-management/references/inputs.md#обмерная-модель) | 472 | нет |
| [Обмен между участниками](../skills/bim-management/references/inputs.md#обмен-между-участниками) | 533 | нет |
| [Обозначение Reference](../skills/bim-management/references/inputs.md#обозначение-reference) | 678 | нет |
| [Плита или лист](../skills/bim-management/references/inputs.md#плита-или-лист) | нет | 688, 692 |
| [Ограждение в модели](../skills/bim-management/references/inputs.md#ограждение-в-модели) | нет | 700 |
| [Комплект связанных документов](../skills/bim-management/references/inputs.md#комплект-связанных-документов) | 1595 | нет |

### Защита от шума

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Масса отделки](../skills/building-acoustics/references/inputs.md#масса-отделки) | 237 | нет |
| [Двойная стена и общий подвал](../skills/building-acoustics/references/inputs.md#двойная-стена-и-общий-подвал) | 306, 313, 325, 332, 340, 1029, 1031, 1037, 1038, 1114 | нет |
| [Крепёж акустической системы фасада](../skills/building-acoustics/references/inputs.md#крепёж-акустической-системы-фасада) | 355, 360 | нет |
| [Однослойная обшивка по стойкам](../skills/building-acoustics/references/inputs.md#однослойная-обшивка-по-стойкам) | нет | 375, 376, 377 |
| [Многослойная обшивка](../skills/building-acoustics/references/inputs.md#многослойная-обшивка) | 384, 385 | 378, 379 |
| [Два каркаса перегородки](../skills/building-acoustics/references/inputs.md#два-каркаса-перегородки) | нет | 380, 381 |
| [Пол и перекрытие](../skills/building-acoustics/references/inputs.md#пол-и-перекрытие) | 454, 457, 482, 711, 743, 747 | нет |
| [Упругая вставка](../skills/building-acoustics/references/inputs.md#упругая-вставка) | 518, 519, 523, 526 | нет |
| [Шум снаружи помещения](../skills/building-acoustics/references/inputs.md#шум-снаружи-помещения) | 1011, 1014 | нет |

### Строительные материалы

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Выбросы при производстве материала](../skills/building-materials/references/inputs.md#выбросы-при-производстве-материала) | 236, 237, 238, 240, 743, 777 | нет |
| [Изделия на гипсовом вяжущем](../skills/building-materials/references/inputs.md#изделия-на-гипсовом-вяжущем) | 273, 291, 293 | 281, 282 |
| [Длительная работа бетона](../skills/building-materials/references/inputs.md#длительная-работа-бетона) | 515 | нет |
| [Облицовка и деформационный шов](../skills/building-materials/references/inputs.md#облицовка-и-деформационный-шов) | 735, 738 | нет |
| [Размеры древесины](../skills/building-materials/references/inputs.md#размеры-древесины) | 847, 908, 909, 910 | нет |
| [Масса клеёной балки](../skills/building-materials/references/inputs.md#масса-клеёной-балки) | нет | 885 |
| [Мембраны, мастика и асфальт](../skills/building-materials/references/inputs.md#мембраны-мастика-и-асфальт) | 994, 1000, 1002 | нет |
| [Морозное повреждение](../skills/building-materials/references/inputs.md#морозное-повреждение) | 1132 | нет |
| [Химическая среда](../skills/building-materials/references/inputs.md#химическая-среда) | 1136, 1138, 1139 | нет |
| [Повреждение древесины](../skills/building-materials/references/inputs.md#повреждение-древесины) | 1155, 1160, 1161 | нет |
| [Альтернативное вяжущее](../skills/building-materials/references/inputs.md#альтернативное-вяжущее) | 1232 | нет |
| [Стоимость и воздействие замены](../skills/building-materials/references/inputs.md#стоимость-и-воздействие-замены) | 1281, 1283, 1286 | нет |

### Тепловая защита и влага

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Пустотный блок в стене](../skills/building-physics-thermal-moisture/references/inputs.md#пустотный-блок-в-стене) | нет | 177 |
| [Переменная мембрана и высыхание](../skills/building-physics-thermal-moisture/references/inputs.md#переменная-мембрана-и-высыхание) | 219, 1275 | нет |
| [Воздушные прослойки и чердак](../skills/building-physics-thermal-moisture/references/inputs.md#воздушные-прослойки-и-чердак) | 249, 294, 303 | нет |
| [Вода в инверсионной кровле](../skills/building-physics-thermal-moisture/references/inputs.md#вода-в-инверсионной-кровле) | 272, 273, 275 | нет |
| [Толщина утепления](../skills/building-physics-thermal-moisture/references/inputs.md#толщина-утепления) | 381 | нет |
| [Температура поверхности](../skills/building-physics-thermal-moisture/references/inputs.md#температура-поверхности) | 412, 1126, 1252, 1253 | нет |
| [Термограмма](../skills/building-physics-thermal-moisture/references/inputs.md#термограмма) | 457, 458 | нет |
| [Подвал и грунт](../skills/building-physics-thermal-moisture/references/inputs.md#подвал-и-грунт) | 480, 481 | нет |
| [Стеклопакет](../skills/building-physics-thermal-moisture/references/inputs.md#стеклопакет) | 533 | 542, 545 |
| [Витраж и подвижная защита](../skills/building-physics-thermal-moisture/references/inputs.md#витраж-и-подвижная-защита) | 535, 559, 562, 564, 565, 583, 584 | нет |
| [Внутренняя влажность](../skills/building-physics-thermal-moisture/references/inputs.md#внутренняя-влажность) | 621, 622, 623 | нет |
| [Влажностное расширение](../skills/building-physics-thermal-moisture/references/inputs.md#влажностное-расширение) | 650 | нет |
| [Ночное охлаждение](../skills/building-physics-thermal-moisture/references/inputs.md#ночное-охлаждение) | 886, 888 | нет |
| [Геометрия солнцезащиты](../skills/building-physics-thermal-moisture/references/inputs.md#геометрия-солнцезащиты) | 939, 940 | нет |
| [Замена листовой обшивки](../skills/building-physics-thermal-moisture/references/inputs.md#замена-листовой-обшивки) | 1075, 1079, 1084 | нет |

### Планировка участка и дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Посадка дома по солнцу](../skills/building-planning-spatial/references/inputs.md#посадка-дома-по-солнцу) | 141 | нет |
| [Баланс площади](../skills/building-planning-spatial/references/inputs.md#баланс-площади) | 639 | нет |

### Ограничения участка и порядок строительства

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Отступ и высота фасада](../skills/building-regulations-permits/references/inputs.md#отступ-и-высота-фасада) | 599, 643 | нет |
| [Договорная выдача модели](../skills/building-regulations-permits/references/inputs.md#договорная-выдача-модели) | 800 | нет |
| [Вынос осей](../skills/building-regulations-permits/references/inputs.md#вынос-осей) | 1015 | нет |

### Ремонт и реконструкция дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Утепление существующего фасада](../skills/building-renovation-refurbishment/references/inputs.md#утепление-существующего-фасада) | 567, 587 | нет |
| [Тяга после герметизации](../skills/building-renovation-refurbishment/references/inputs.md#тяга-после-герметизации) | 762 | нет |
| [Конденсат после ремонта](../skills/building-renovation-refurbishment/references/inputs.md#конденсат-после-ремонта) | 846 | нет |

### Инженерные системы дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Воздухообмен и рекуперация](../skills/building-services-tga/references/inputs.md#воздухообмен-и-рекуперация) | 83 | нет |
| [Проходка в перекрытии](../skills/building-services-tga/references/inputs.md#проходка-в-перекрытии) | нет | 272 |
| [Короб и инсталляция санузла](../skills/building-services-tga/references/inputs.md#короб-и-инсталляция-санузла) | 1134, 1135 | 302, 1094 |
| [Источник тепла и стоимость энергии](../skills/building-services-tga/references/inputs.md#источник-тепла-и-стоимость-энергии) | 390, 1282, 1289 | нет |
| [Тёплый пол и подводки](../skills/building-services-tga/references/inputs.md#тёплый-пол-и-подводки) | 520, 534 | нет |
| [Воздуховоды и клапаны](../skills/building-services-tga/references/inputs.md#воздуховоды-и-клапаны) | 642, 653, 654, 656, 1536 | нет |
| [Наружная камера и выпуск](../skills/building-services-tga/references/inputs.md#наружная-камера-и-выпуск) | 735 | нет |
| [Отвод и насос канализации](../skills/building-services-tga/references/inputs.md#отвод-и-насос-канализации) | 750, 770 | 845 |
| [Панели и накопитель](../skills/building-services-tga/references/inputs.md#панели-и-накопитель) | 987 | нет |
| [Шахты по этажам](../skills/building-services-tga/references/inputs.md#шахты-по-этажам) | нет | 1096, 1097, 1098 |
| [Шум трубопровода](../skills/building-services-tga/references/inputs.md#шум-трубопровода) | 1195 | нет |
| [Изоляция труб и кожух](../skills/building-services-tga/references/inputs.md#изоляция-труб-и-кожух) | 1222, 1234 | 1230 |
| [Ведомость ввода и оборудования](../skills/building-services-tga/references/inputs.md#ведомость-ввода-и-оборудования) | 1328, 1344, 1349 | нет |
| [Классы оборудования в модели](../skills/building-services-tga/references/inputs.md#классы-оборудования-в-модели) | 1423 | нет |

### Выбор типа дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Внутренний двор](../skills/building-typology/references/inputs.md#внутренний-двор) | 456 | нет |

### Железобетон и армирование

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Сейсмическое обжатие узла](../skills/concrete-detailing/references/inputs.md#сейсмическое-обжатие-узла) | 86 | нет |
| [Арматура при поставке и сварке](../skills/concrete-detailing/references/inputs.md#арматура-при-поставке-и-сварке) | 202, 208, 1223, 1231, 1232 | нет |
| [Защитный слой и ось арматуры](../skills/concrete-detailing/references/inputs.md#защитный-слой-и-ось-арматуры) | 284, 291, 305 | 295, 297 |
| [Балкон и наружный пандус](../skills/concrete-detailing/references/inputs.md#балкон-и-наружный-пандус) | нет | 296, 300 |
| [Подземная стена и резервуар](../skills/concrete-detailing/references/inputs.md#подземная-стена-и-резервуар) | нет | 298, 301 |
| [Крупные стержни и плотный каркас](../skills/concrete-detailing/references/inputs.md#крупные-стержни-и-плотный-каркас) | 433, 958, 961, 982 | нет |
| [Перепуски стержней и сеток](../skills/concrete-detailing/references/inputs.md#перепуски-стержней-и-сеток) | 471, 476, 478, 1129, 1130 | нет |
| [Муфты](../skills/concrete-detailing/references/inputs.md#муфты) | 495, 502, 503 | нет |
| [Балка между фундаментами](../skills/concrete-detailing/references/inputs.md#балка-между-фундаментами) | 713, 714 | нет |
| [Бетонная подошва без рабочей арматуры](../skills/concrete-detailing/references/inputs.md#бетонная-подошва-без-рабочей-арматуры) | 717, 718 | нет |
| [Стакан колонны](../skills/concrete-detailing/references/inputs.md#стакан-колонны) | 720, 730 | нет |
| [Сравнение сеток по граням](../skills/concrete-detailing/references/inputs.md#сравнение-сеток-по-граням) | 814, 815, 816 | нет |
| [Стеснение и ползучесть](../skills/concrete-detailing/references/inputs.md#стеснение-и-ползучесть) | 822, 828, 830, 865, 883 | нет |
| [Трещины при напоре](../skills/concrete-detailing/references/inputs.md#трещины-при-напоре) | 850, 851, 852 | нет |
| [Покрытие стоянки](../skills/concrete-detailing/references/inputs.md#покрытие-стоянки) | 854 | нет |
| [Изготовление хомутов](../skills/concrete-detailing/references/inputs.md#изготовление-хомутов) | 1007, 1016 | нет |
| [Подвешенный узел](../skills/concrete-detailing/references/inputs.md#подвешенный-узел) | 1153 | нет |

### Построение модели здания

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Класс и функция объекта](../skills/construction-bim/references/inputs.md#класс-и-функция-объекта) | 409, 414, 419, 857 | нет |
| [Проёмы и расчётные вырезы](../skills/construction-bim/references/inputs.md#проёмы-и-расчётные-вырезы) | 448, 1175 | нет |
| [Состав обмена по уровням](../skills/construction-bim/references/inputs.md#состав-обмена-по-уровням) | 1337, 1338 | нет |
| [Модель для расчёта](../skills/construction-bim/references/inputs.md#модель-для-расчёта) | 1671, 1697 | нет |

### Строительные узлы

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Тепловая и акустическая изоляция](../skills/construction-detailing/references/inputs.md#тепловая-и-акустическая-изоляция) | нет | 161 |
| [Металлические и полимерные связи](../skills/construction-detailing/references/inputs.md#металлические-и-полимерные-связи) | 418, 432 | 980 |
| [Линейные и точечные включения](../skills/construction-detailing/references/inputs.md#линейные-и-точечные-включения) | 669, 680, 687 | 982, 983 |
| [Балконный соединитель](../skills/construction-detailing/references/inputs.md#балконный-соединитель) | 805, 806 | нет |
| [Разность удлинений](../skills/construction-detailing/references/inputs.md#разность-удлинений) | нет | 977 |
| [Откосы и непрерывность слоёв](../skills/construction-detailing/references/inputs.md#откосы-и-непрерывность-слоёв) | 1068, 1078, 1110 | нет |
| [Передача линейной теплопотери](../skills/construction-detailing/references/inputs.md#передача-линейной-теплопотери) | 1264, 1265 | нет |

### График и организация стройки

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Передача высоты](../skills/construction-scheduling-site/references/inputs.md#передача-высоты) | 690, 695 | нет |
| [Производительность экскаватора](../skills/construction-scheduling-site/references/inputs.md#производительность-экскаватора) | 786 | нет |
| [Противофильтрационное дно](../skills/construction-scheduling-site/references/inputs.md#противофильтрационное-дно) | нет | 928 |

### Смета и сравнение предложений

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Три оценки стоимости](../skills/cost-management-ru/references/inputs.md#три-оценки-стоимости) | 1160 | нет |

### Электроснабжение дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Расчёт спроса](../skills/electrical-installations/references/inputs.md#расчёт-спроса) | 216, 391 | нет |
| [Компоновка щита](../skills/electrical-installations/references/inputs.md#компоновка-щита) | 430 | нет |
| [Линии связи и телевидения](../skills/electrical-installations/references/inputs.md#линии-связи-и-телевидения) | 537, 822 | нет |
| [Подвал и прачечная](../skills/electrical-installations/references/inputs.md#подвал-и-прачечная) | 610, 619, 620 | нет |
| [Батарея и источник бесперебойного питания](../skills/electrical-installations/references/inputs.md#батарея-и-источник-бесперебойного-питания) | 715 | 961 |
| [Адресная линия](../skills/electrical-installations/references/inputs.md#адресная-линия) | 797 | нет |
| [Управляемый замок](../skills/electrical-installations/references/inputs.md#управляемый-замок) | 870 | нет |
| [Щит и учёт в модели](../skills/electrical-installations/references/inputs.md#щит-и-учёт-в-модели) | 1054, 1056, 1184, 1185 | 934 |
| [Реле и контактор](../skills/electrical-installations/references/inputs.md#реле-и-контактор) | нет | 945, 946 |
| [Датчик, привод и регулятор](../skills/electrical-installations/references/inputs.md#датчик-привод-и-регулятор) | 1090, 1092 | 954, 956 |
| [Генератор и переключение](../skills/electrical-installations/references/inputs.md#генератор-и-переключение) | нет | 962 |
| [Трансформатор](../skills/electrical-installations/references/inputs.md#трансформатор) | нет | 963 |
| [Заземление и токоотводы](../skills/electrical-installations/references/inputs.md#заземление-и-токоотводы) | нет | 965, 966, 967 |
| [Кабель и защитный аппарат](../skills/electrical-installations/references/inputs.md#кабель-и-защитный-аппарат) | 971, 1001, 1007, 1058, 1064 | нет |
| [Светильник и фотометрия](../skills/electrical-installations/references/inputs.md#светильник-и-фотометрия) | 1015, 1099 | нет |
| [Зарядная станция и генерация](../skills/electrical-installations/references/inputs.md#зарядная-станция-и-генерация) | 1163, 1181 | нет |

### Обследование и усиление

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Обследование несущего элемента](../skills/existing-structures-retrofit/references/inputs.md#обследование-несущего-элемента) | 331, 334, 423, 426, 428 | нет |
| [Прочность по кернам](../skills/existing-structures-retrofit/references/inputs.md#прочность-по-кернам) | 431, 434, 435 | нет |
| [Обойма колонны](../skills/existing-structures-retrofit/references/inputs.md#обойма-колонны) | 575, 576, 578, 579, 583 | нет |
| [Приклеенная полоса или ламинат](../skills/existing-structures-retrofit/references/inputs.md#приклеенная-полоса-или-ламинат) | 592, 600, 601, 602, 604, 605, 606, 607 | нет |
| [Утепление над подвалом](../skills/existing-structures-retrofit/references/inputs.md#утепление-над-подвалом) | 949, 958, 977 | нет |
| [Программа наблюдений](../skills/existing-structures-retrofit/references/inputs.md#программа-наблюдений) | 1103 | нет |
| [Повторное применение элемента](../skills/existing-structures-retrofit/references/inputs.md#повторное-применение-элемента) | 1182, 1187, 1188, 1192 | нет |

### Пожарная безопасность

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Кладка при пожаре](../skills/fire-protection-building/references/inputs.md#кладка-при-пожаре) | 670, 671 | 377 |
| [Защита древесины обшивкой](../skills/fire-protection-building/references/inputs.md#защита-древесины-обшивкой) | 563, 565, 566 | 550 |
| [Стальной профиль при нагреве](../skills/fire-protection-building/references/inputs.md#стальной-профиль-при-нагреве) | 575, 581, 582, 583, 584, 887, 889 | нет |
| [Покрытие стали](../skills/fire-protection-building/references/inputs.md#покрытие-стали) | 610, 611, 612, 828, 829, 830 | 1004 |
| [Нагрев тяги и потеря связи](../skills/fire-protection-building/references/inputs.md#нагрев-тяги-и-потеря-связи) | 614, 615 | нет |
| [Балкон и фасад при пожаре](../skills/fire-protection-building/references/inputs.md#балкон-и-фасад-при-пожаре) | 893, 906 | нет |

### Основания и фундаменты

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Модель грунта по слоям](../skills/geotechnics-foundations/references/inputs.md#модель-грунта-по-слоям) | 164, 1138, 1139 | нет |
| [Стык частей разной этажности](../skills/geotechnics-foundations/references/inputs.md#стык-частей-разной-этажности) | 459 | нет |
| [Технология свай и соседние опоры](../skills/geotechnics-foundations/references/inputs.md#технология-свай-и-соседние-опоры) | нет | 595, 596 |
| [Сопротивление одиночной сваи](../skills/geotechnics-foundations/references/inputs.md#сопротивление-одиночной-сваи) | 667 | 597 |
| [Скольжение подошвы](../skills/geotechnics-foundations/references/inputs.md#скольжение-подошвы) | 745 | нет |
| [Водоотсечение при устройстве ограждения](../skills/geotechnics-foundations/references/inputs.md#водоотсечение-при-устройстве-ограждения) | нет | 808 |
| [Стена и этапы выемки](../skills/geotechnics-foundations/references/inputs.md#стена-и-этапы-выемки) | 811, 1044, 1048, 1053 | нет |
| [Водопонижение](../skills/geotechnics-foundations/references/inputs.md#водопонижение) | 819 | нет |
| [Улучшение основания](../skills/geotechnics-foundations/references/inputs.md#улучшение-основания) | нет | 940 |
| [Объём подпорной стены](../skills/geotechnics-foundations/references/inputs.md#объём-подпорной-стены) | нет | 1162 |

### Подготовка обменной модели IFC

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Выпуск и представление IFC](../skills/ifc-bim-authoring/references/inputs.md#выпуск-и-представление-ifc) | 80, 81, 82 | нет |
| [Типы, экземпляры и слои](../skills/ifc-bim-authoring/references/inputs.md#типы-экземпляры-и-слои) | 197, 284, 289, 291, 297 | нет |
| [Заполнение оконного проёма](../skills/ifc-bim-authoring/references/inputs.md#заполнение-оконного-проёма) | 330 | нет |
| [Объект без полноценного представления](../skills/ifc-bim-authoring/references/inputs.md#объект-без-полноценного-представления) | 424, 478 | нет |

### Проверка модели IFC

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Проверка файла в целевой версии](../skills/ifc-model-validation/references/inputs.md#проверка-файла-в-целевой-версии) | 472, 516 | 206, 209 |

### Каменные и армокаменные конструкции

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Камень, блок и раствор](../skills/masonry-construction/references/inputs.md#камень-блок-и-раствор) | 244 | 1340 |
| [Опирание перемычки](../skills/masonry-construction/references/inputs.md#опирание-перемычки) | 545 | нет |
| [Связи слоёв стены](../skills/masonry-construction/references/inputs.md#связи-слоёв-стены) | 960 | нет |
| [Клинкер и силикатные изделия](../skills/masonry-construction/references/inputs.md#клинкер-и-силикатные-изделия) | нет | 1030, 1034 |
| [Керамическая кладка](../skills/masonry-construction/references/inputs.md#керамическая-кладка) | нет | 1031, 1032 |
| [Кладка из газобетона](../skills/masonry-construction/references/inputs.md#кладка-из-газобетона) | нет | 1035 |
| [Лёгкие и другие бетонные камни](../skills/masonry-construction/references/inputs.md#лёгкие-и-другие-бетонные-камни) | нет | 1036, 1039, 1041 |
| [Пояс и заполненные ячейки](../skills/masonry-construction/references/inputs.md#пояс-и-заполненные-ячейки) | 1210 | нет |

### Окна, двери и перемычки

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Перемычка над проёмом](../skills/openings-windows-doors/references/inputs.md#перемычка-над-проёмом) | 458, 460 | нет |
| [Сопряжение пояса со стойкой](../skills/openings-windows-doors/references/inputs.md#сопряжение-пояса-со-стойкой) | 520, 527 | нет |
| [Потери через край стеклопакета](../skills/openings-windows-doors/references/inputs.md#потери-через-край-стеклопакета) | 656, 657, 1132, 1340, 1352 | нет |
| [Ставни и покрытие](../skills/openings-windows-doors/references/inputs.md#ставни-и-покрытие) | 661, 683 | нет |
| [Давление в герметичных камерах](../skills/openings-windows-doors/references/inputs.md#давление-в-герметичных-камерах) | 730, 741 | 736 |
| [Работа листов стекла](../skills/openings-windows-doors/references/inputs.md#работа-листов-стекла) | 778, 779, 780, 1354, 1377 | нет |
| [Откос и перемещения каркаса](../skills/openings-windows-doors/references/inputs.md#откос-и-перемещения-каркаса) | 889, 1042 | нет |
| [Открывание и крепление блока](../skills/openings-windows-doors/references/inputs.md#открывание-и-крепление-блока) | нет | 1113 |

### Кровля и гидроизоляция

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Инверсионное покрытие](../skills/roofing-waterproofing/references/inputs.md#инверсионное-покрытие) | 485, 491 | нет |
| [Опоры террасы](../skills/roofing-waterproofing/references/inputs.md#опоры-террасы) | 627 | нет |
| [Зелёная кровля и ливень](../skills/roofing-waterproofing/references/inputs.md#зелёная-кровля-и-ливень) | 819 | нет |
| [Высыхание деревянной крыши](../skills/roofing-waterproofing/references/inputs.md#высыхание-деревянной-крыши) | 975 | нет |
| [Уклон, утепление и локальный снег](../skills/roofing-waterproofing/references/inputs.md#уклон-утепление-и-локальный-снег) | 1199, 1216 | 1134 |

### Сейсмостойкость

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Короткая колонна](../skills/seismic-design/references/inputs.md#короткая-колонна) | 328 | нет |
| [Нерегулярность и передача усилий диском](../skills/seismic-design/references/inputs.md#нерегулярность-и-передача-усилий-диском) | 348, 488 | нет |
| [Сейсмичность площадки](../skills/seismic-design/references/inputs.md#сейсмичность-площадки) | 576, 1087 | нет |
| [Связь кладки с обрамлением](../skills/seismic-design/references/inputs.md#связь-кладки-с-обрамлением) | 908 | 708 |
| [Подпорная стена при сейсмике](../skills/seismic-design/references/inputs.md#подпорная-стена-при-сейсмике) | 1029 | нет |
| [Сдвиг простенка](../skills/seismic-design/references/inputs.md#сдвиг-простенка) | 1229, 1230, 1231 | нет |

### Выбор простого проектного решения

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Цена усложнения](../skills/simple-first-building/references/inputs.md#цена-усложнения) | 643 | нет |

### Лестницы и вертикальные связи

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Дополнительная лестница](../skills/stairs-vertical-circulation/references/inputs.md#дополнительная-лестница) | 388 | нет |
| [Армирование марша](../skills/stairs-vertical-circulation/references/inputs.md#армирование-марша) | 573, 574, 575, 576, 630 | нет |
| [Ударный шум лестницы](../skills/stairs-vertical-circulation/references/inputs.md#ударный-шум-лестницы) | 668 | нет |
| [Площадка и опорная балка](../skills/stairs-vertical-circulation/references/inputs.md#площадка-и-опорная-балка) | нет | 980 |

### Нагрузки и расчёт конструкций

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Вес древесины и плит](../skills/structural-analysis/references/inputs.md#вес-древесины-и-плит) | нет | 119 |
| [Передвижная техника](../skills/structural-analysis/references/inputs.md#передвижная-техника) | 185, 186, 192, 193, 194 | нет |
| [Снегозадержатель](../skills/structural-analysis/references/inputs.md#снегозадержатель) | 258, 260 | нет |
| [Ветер на стену и парапет](../skills/structural-analysis/references/inputs.md#ветер-на-стену-и-парапет) | 296 | нет |
| [Температурная несовместимость](../skills/structural-analysis/references/inputs.md#температурная-несовместимость) | 347 | нет |
| [Особая ситуация и состояние системы](../skills/structural-analysis/references/inputs.md#особая-ситуация-и-состояние-системы) | 432, 433, 1181, 1183 | нет |
| [Передача реакции перекрытия на стену](../skills/structural-analysis/references/inputs.md#передача-реакции-перекрытия-на-стену) | 453, 459 | нет |
| [Устойчивость сжатого элемента](../skills/structural-analysis/references/inputs.md#устойчивость-сжатого-элемента) | 526, 1135, 1136 | нет |
| [Открытый профиль и раскрепление плитой](../skills/structural-analysis/references/inputs.md#открытый-профиль-и-раскрепление-плитой) | 546, 547, 548, 1155, 1157, 1158 | нет |
| [Трещины при стеснении](../skills/structural-analysis/references/inputs.md#трещины-при-стеснении) | 690 | нет |
| [Сдвиг и опрокидывание стены](../skills/structural-analysis/references/inputs.md#сдвиг-и-опрокидывание-стены) | 743, 745, 774, 775, 777 | нет |
| [Свая или грунтовый анкер](../skills/structural-analysis/references/inputs.md#свая-или-грунтовый-анкер) | 751, 752, 753, 754 | нет |
| [Распорная стена и полоса нагрузки](../skills/structural-analysis/references/inputs.md#распорная-стена-и-полоса-нагрузки) | 790, 792, 793, 799, 800, 804 | нет |
| [Тавровое сечение](../skills/structural-analysis/references/inputs.md#тавровое-сечение) | 966, 987, 988, 989, 990 | нет |
| [Стыковка продольных стержней](../skills/structural-analysis/references/inputs.md#стыковка-продольных-стержней) | 1019, 1020, 1021 | нет |
| [Колонна при реконструкции](../skills/structural-analysis/references/inputs.md#колонна-при-реконструкции) | 1029, 1030, 1031 | нет |
| [Нагрузки по полосам и консоли](../skills/structural-analysis/references/inputs.md#нагрузки-по-полосам-и-консоли) | 1102, 1237, 1242, 1243, 1244 | нет |
| [Передача расчётной модели](../skills/structural-analysis/references/inputs.md#передача-расчётной-модели) | 1120, 1122, 1123 | нет |
| [Критические сечения](../skills/structural-analysis/references/inputs.md#критические-сечения) | 1175, 1176 | нет |
| [База рамы по стадиям](../skills/structural-analysis/references/inputs.md#база-рамы-по-стадиям) | 1365, 1366 | нет |

### Несущая схема дома

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Кладка в системе здания](../skills/structural-systems/references/inputs.md#кладка-в-системе-здания) | 229, 860 | нет |
| [Перекрытие и продавливание](../skills/structural-systems/references/inputs.md#перекрытие-и-продавливание) | 499, 500, 838 | нет |
| [Горизонтальные силы и ядро](../skills/structural-systems/references/inputs.md#горизонтальные-силы-и-ядро) | 586, 1360 | нет |
| [Деформационный стык](../skills/structural-systems/references/inputs.md#деформационный-стык) | нет | 789 |
| [Сейсмическая работа кладки](../skills/structural-systems/references/inputs.md#сейсмическая-работа-кладки) | 865, 883 | нет |
| [Основание и статус исходных значений](../skills/structural-systems/references/inputs.md#основание-и-статус-исходных-значений) | 1071, 1088, 1322, 1333, 1434 | нет |
| [Лёгкое покрытие и фонари](../skills/structural-systems/references/inputs.md#лёгкое-покрытие-и-фонари) | 1309 | нет |
| [Колонна в обменной модели](../skills/structural-systems/references/inputs.md#колонна-в-обменной-модели) | нет | 1417 |

### Ресурсы и жизненный цикл

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Углеродный и энергетический баланс](../skills/sustainable-construction/references/inputs.md#углеродный-и-энергетический-баланс) | 10, 11, 13, 17, 1315, 1332 | нет |
| [Вяжущее с пониженной долей клинкера](../skills/sustainable-construction/references/inputs.md#вяжущее-с-пониженной-долей-клинкера) | 368, 377 | нет |
| [Сравнение утеплителей](../skills/sustainable-construction/references/inputs.md#сравнение-утеплителей) | 494, 524, 527, 575, 598 | нет |
| [Отходы и получатель](../skills/sustainable-construction/references/inputs.md#отходы-и-получатель) | 797 | нет |
| [Повторное использование стыка](../skills/sustainable-construction/references/inputs.md#повторное-использование-стыка) | 848 | нет |

### Ремонт деревянных конструкций

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Опора подкоса и врубка](../skills/timber-building-renovation/references/inputs.md#опора-подкоса-и-врубка) | 197, 227, 565, 571 | нет |
| [Признаки биоповреждения](../skills/timber-building-renovation/references/inputs.md#признаки-биоповреждения) | нет | 410 |
| [Прочность древесины по образцам](../skills/timber-building-renovation/references/inputs.md#прочность-древесины-по-образцам) | нет | 416 |

### Деревянные и стальные конструкции

| Карточка | Вне таблиц | В таблицах |
|---|---|---|
| [Свойства и идентификация древесины](../skills/timber-steel-design/references/inputs.md#свойства-и-идентификация-древесины) | 296, 314, 316, 317, 318, 319, 1125, 1126, 1127, 1128 | нет |
| [Комбинированная клеёная балка](../skills/timber-steel-design/references/inputs.md#комбинированная-клеёная-балка) | нет | 303, 304, 305, 306 |
| [Однородная клеёная балка](../skills/timber-steel-design/references/inputs.md#однородная-клеёная-балка) | нет | 307, 308, 309, 310 |
| [Фанера, ОСП и LVL](../skills/timber-steel-design/references/inputs.md#фанера-осп-и-lvl) | 371, 372, 373, 402, 404 | нет |
| [Стружечные плиты P4 и P6](../skills/timber-steel-design/references/inputs.md#стружечные-плиты-p4-и-p6) | нет | 390, 392 |
| [Волокнистые плиты MBH.LA2 и HB.HLA2](../skills/timber-steel-design/references/inputs.md#волокнистые-плиты-mbhla2-и-hbhla2) | нет | 395, 396 |
| [Строгание и рабочее сечение](../skills/timber-steel-design/references/inputs.md#строгание-и-рабочее-сечение) | 419, 429 | нет |
| [Ламели, клей и зубчатый стык](../skills/timber-steel-design/references/inputs.md#ламели-клей-и-зубчатый-стык) | 454, 455, 458, 463, 464 | 445 |
| [Опоры и раскрепление древесины](../skills/timber-steel-design/references/inputs.md#опоры-и-раскрепление-древесины) | 532, 533, 537, 593 | нет |
| [Врубка и усиление трещины](../skills/timber-steel-design/references/inputs.md#врубка-и-усиление-трещины) | 724, 727, 731, 761 | нет |
| [Гвоздь или шуруп на выдёргивание](../skills/timber-steel-design/references/inputs.md#гвоздь-или-шуруп-на-выдёргивание) | 850, 852, 884, 886 | нет |
| [Смятие под шайбой](../skills/timber-steel-design/references/inputs.md#смятие-под-шайбой) | 929, 930 | нет |
| [Шпонки и растянутый стык](../skills/timber-steel-design/references/inputs.md#шпонки-и-растянутый-стык) | 976, 977, 978, 1012 | нет |
| [Металлические зубчатые пластины](../skills/timber-steel-design/references/inputs.md#металлические-зубчатые-пластины) | 1034 | нет |
| [Деревянная и гипсовая огнезащита](../skills/timber-steel-design/references/inputs.md#деревянная-и-гипсовая-огнезащита) | 1228, 1233, 1234 | 1210, 1211 |
| [Прокат, класс сечения и болты](../skills/timber-steel-design/references/inputs.md#прокат-класс-сечения-и-болты) | 1323, 1445, 1446, 1858, 1862, 1863, 1864 | нет |
| [Составная стойка и несовершенства](../skills/timber-steel-design/references/inputs.md#составная-стойка-и-несовершенства) | 1455, 1464 | нет |
| [Кручение и депланация профиля](../skills/timber-steel-design/references/inputs.md#кручение-и-депланация-профиля) | 1479, 1482, 1483, 1484, 1485, 1486, 1489, 1500, 1502, 1503, 1588, 1590 | нет |
| [Фрикционный стык](../skills/timber-steel-design/references/inputs.md#фрикционный-стык) | нет | 1611 |
| [Тяга и связи при пожаре](../skills/timber-steel-design/references/inputs.md#тяга-и-связи-при-пожаре) | 1708, 1709 | нет |
| [Связи и тяги IfcMember](../skills/timber-steel-design/references/inputs.md#связи-и-тяги-ifcmember) | нет | 1823, 1824 |
| [Слои панели CLT](../skills/timber-steel-design/references/inputs.md#слои-панели-clt) | нет | 1827 |
| [Анкер IfcMechanicalFastener](../skills/timber-steel-design/references/inputs.md#анкер-ifcmechanicalfastener) | нет | 1829 |
