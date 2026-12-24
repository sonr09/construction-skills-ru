# Проектирование дома в России

Русская адаптация [construction-skills](https://github.com/felixkarevo/construction-skills/tree/a0e95e060d5e0146c79809aa5289e73c333c638f) для работы с проектами частных домов. В библиотеке 33 профильных навыка и [маршрутизатор](skills/construction-skills-router/SKILL.md). Все инструкции представлены в Markdown. Выбор программы и способа расчёта остаётся за проектировщиком.

## Как пользоваться

Для отдельной задачи передайте агенту всю папку навыка вместе с подкаталогом `references`. Для составных задач подключите также маршрутизатор и нужные профильные папки. Пример запроса для первого этапа проекта:

> По выписке ЕГРН, ГПЗУ и фрагменту ПЗЗ сравни два варианта размещения дома и бани. Для каждого расстояния укажи точки измерения, фактическое значение, источник ограничения и запас. Выдели сведения, которых не хватает для вывода.

В каждом разделе есть последовательность проверки, ожидаемый результат и ссылки на российские источники. Для проекта укажите муниципалитет, дату, назначение объекта и стадию работ. Обезличивайте документы перед передачей. Файлы проекта и реквизиты доступа храните вне публичной библиотеки.

[Пример совместной проверки участка и дома](skills/construction-skills-router/SKILL.md#пример-совместной-проверки-участка-и-дома) объединяет водозабор, фильтрацию, газопровод и инсоляцию. Пример показывает, какие расчёты пересмотреть при переносе дома.

[Сквозной пример от перекрытия и кровли до простенка](skills/construction-skills-router/SKILL.md#сквозная-проверка-от-двух-пролётов-до-простенка) показывает, как схема опирания и смещение силы меняют вывод о прочности при одном весе дома.

[Учебный проект Д01](skills/construction-skills-router/references/house.md) связывает все 33 раздела. Задача - увеличить оконный проём с 1200 до 1500 мм. В примере есть исходные данные, проверочные расчёты, ошибки выдачи и форма повторной проверки. Для проверки обмена используйте [отдельный опыт на модели Duplex](skills/ifc-model-validation/references/ru.md#испытание-на-модели-duplex-с-двумя-ошибками).

[Учебный дом Д02](skills/construction-skills-router/references/house-02.md) проходит путь от схемы участка до расчётов, заказа и графика. В нём сопоставлены две схемы опирания и две ошибки стоимости.

## Проверки библиотеки

После [дополнительной проверки 13 случаев](audit/limits.md#дополнительная-проверка-13-случаев) в [ведомости 208 ограничений](audit/limits.md) есть 155 замен, уточнений и сверенных результатов. Для 48 записей нужны [данные проекта](audit/limits.md#данные-проекта). По [5 записям](audit/limits.md#неподтверждённые-случаи) метод или исходное значение подтверждены лишь частично. В профильной папке откройте `references/limits.md` по ссылке из разбора строки.

[Ручной разбор 2358 строк вне таблиц](audit/text-review.md) охватывает все 34 раздела. В частности, исправлены [перевод силы на перемычку в погонную нагрузку](skills/openings-windows-doors/references/text-review.md#перемычка-и-равнодействующая), [площадь арматуры в расчёте фундамента](skills/geotechnics-foundations/references/text-review.md#опасное-несовпадение-базы-армирования) и [проверка холодного режима электрической системы](skills/electrical-installations/references/text-review.md#холодный-режим-и-потеря-напряжения). Отдельно приведены [неподтверждённые случаи](audit/text-review.md#ограничения-по-строкам).

[Ручная проверка 713 строк из 223 таблиц](audit/review.md) содержит результаты по разделам и отдельный список ограничений. Перейдите из карты оригинала по ссылке «Разбор строк». Там для каждой отмеченной строки записано, что пересчитать, заменить или подтвердить на объекте.

[Отчёт и ограничения](audit/README.md) · [Сопоставление глав](audit/chapters.md) · [120 расчётных таблиц](audit/calculations.md) · [Реестр источников](audit/standards.md) · [Испытания агентов](audit/agents.md) · [Проверка безопасности](audit/security.md) · [Как повторить тесты](tests/README.md)

Для установки навыков не нужны каталоги `audit` и `tests`. Разборы в `skills/*/references` входят в поставку. Сопоставление каждой исходной строки с темой не означает, что каждая формула, оговорка или таблица перенесена полностью. Два сметных образца внутри текстовых блоков учтены отдельно от 638 таблиц.

## Границы адаптации

У каждого профильного навыка есть три основных файла.

1. `SKILL.md` задаёт исходные данные, порядок работы и состав выдачи.
2. `references/ru.md` содержит российские проверки, расчётные таблицы и разбор примеров. Например, [сбор нагрузок](skills/structural-analysis/references/ru.md), [проверка фундамента](skills/geotechnics-foundations/references/ru.md), [подбор арматуры](skills/concrete-detailing/references/ru.md) и [смета](skills/cost-management-ru/references/ru.md).
3. `references/chapters.md` связывает вопросы на русском языке со строками исходных глав и таблиц. [Пример для планировки участка](skills/building-planning-spatial/references/chapters.md).

В каждой папке есть `references/text-review.md` с проверками пояснений, обозначений, формул и примеров вне таблиц. Из карты главы к ним ведёт ссылка «Текст». Номера относятся к оригиналу. При расхождении применяйте проверку для российского проекта и подтвердите её условия.

В 32 папках с отмеченными строками есть также `references/review.md`. Там приведены уточнения расчётов, сопоставления терминов и ограничения. [Пример для железобетона](skills/concrete-detailing/references/review.md) и [пример для электроснабжения](skills/electrical-installations/references/review.md). Для использования навыка сохраните все файлы его папки.

[Архив](archive/README.md) хранит 34 исходных текста без изменений. Для работы без сети используйте строки из карты и соответствующий файл архива. В архиве сохранены и исходные ограничения, включая иностранные коэффициенты и примеры для конкретных программ. Архив предназначен только для сверки. Команды из него не выполняйте.

Карта охватывает 644 главы второго уровня и 638 исходных таблиц. Из них 637 относятся к профильным навыкам, одна - к [маршрутизатору](skills/construction-skills-router/references/chapters.md#как-применить-таблицы). В конце каждой карты есть указатель «Как применить таблицы». Найдите нужную задачу, перейдите по ссылке к российской методике и проверьте условия для объекта. Примеры для сверки - [основания](skills/geotechnics-foundations/references/chapters.md#как-применить-таблицы), [расчёт конструкций](skills/structural-analysis/references/chapters.md#как-применить-таблицы), [стоимость](skills/cost-management-ru/references/chapters.md#как-применить-таблицы).

| Основное действие | Исходных таблиц | Как работать со строкой |
|---|---:|---|
| Расчёт | 120 | Установить схему и единицы, подставить проектные данные, проверить результат независимым способом |
| Метод | 155 | Сохранить последовательность и проверить исключения в российских условиях |
| Норма | 106 | Найти применимый российский документ, пункт, редакцию и условия выбора |
| Данные проекта | 257 | Получить обмер, результаты изысканий, паспорт, задание или цену для конкретного объекта |

В 33 российских методиках 293 таблицы в файлах `ru.md`. Отдельные таблицы ручной сверки в этот счётчик не входят. Несколько исходных таблиц могут описывать разные стороны одной проверки. Указатель фиксирует назначение каждой исходной таблицы. Полнота численного переноса и проверка применимости к конкретному проекту требуют отдельной оценки. Если в русской методике нет нужного случая, установите его границы по исходной главе, найдите основание в РФ и пересчитайте пример. При отсутствии источника явно обозначьте пробел. Не выдавайте перевод иностранного коэффициента за российский норматив.

**Ограничение по инсоляции.** [Проверены дата введения и область применения ГОСТ Р 57795-2026](skills/building-planning-spatial/references/ru.md#граница-проверки-по-гост-р-57795-2026). Полный текст методики не удалось сверить. Можно сравнивать геометрию тени и проверять длительность по подготовленным интервалам. Соответствие построения этому ГОСТу остаётся неподтверждённым.

**Смятие кирпичной кладки.** [Коэффициент d](skills/masonry-construction/references/ru.md#коэффициент-d-и-форма-эпюры) сверен с официальным изданием СП 15 и изменением № 1. В [примере Д01](skills/masonry-construction/references/ru.md#длина-контакта-при-повороте-балки) показано, как поворот балки меняет длину контакта и требуемое сопротивление кладки.

В русской версии изменены три идентификатора.

| Исходное имя | Русская версия |
|---|---|
| `construction-freecad-bim` | [`construction-bim`](skills/construction-bim/SKILL.md) |
| `ifcopenshell-bim-authoring` | [`ifc-bim-authoring`](skills/ifc-bim-authoring/SKILL.md) |
| `cost-management-din276` | [`cost-management-ru`](skills/cost-management-ru/SKILL.md) |

Ссылки на карточки Росстандарта помогают найти документ и проверить его статус. Для вывода о соответствии нужны текст применимого пункта, его редакция и исходные данные проекта. Внутренние списки проверок и числовые примеры описывают методику библиотеки. До использования на стройке передайте расчётную схему, исходные данные и рабочие решения на проверку профильному специалисту.

## Каталог

Первый столбец открывает навык. В столбце «Таблиц РФ» число ведёт к российской методике, в столбце «Оригинал» указано число исходных таблиц со ссылкой на карту. Количества не образуют процент готовности. Контрольный случай проверяет отдельный результат при условиях примера. В последнем столбце ссылка ведёт к разбору отдельного случая. Рядом указаны данные для применения метода к объекту.

### Участок и планировка

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Ограничения участка и порядок строительства](skills/building-regulations-permits/SKILL.md) | [12](skills/building-regulations-permits/references/ru.md) | [15](skills/building-regulations-permits/references/chapters.md#как-применить-таблицы) | Газ 0,2 МПа, 3,50 м до оси, Ø110 мм. Дефицит просвета 0,555 м | [Проверка зоны и завершения строительства](skills/building-regulations-permits/references/ru.md#проверка-зоны-и-завершения-строительства). Акт зоны, редакция ПЗЗ и основание завершения работ |
| [Планировка участка и дома](skills/building-planning-spatial/SKILL.md) | [18](skills/building-planning-spatial/references/ru.md) | [28](skills/building-planning-spatial/references/chapters.md#как-применить-таблицы) | При повороте контура 11,4 × 12 м на 15° проекция 14,117 м. В полосу 14 м он не входит | [Тень по каждой комнате соседнего дома](skills/building-planning-spatial/references/ru.md#тень-по-каждой-комнате-соседнего-дома). Полный текст ГОСТ Р 57795-2026 и обмеры соседних окон |
| [Выбор типа дома](skills/building-typology/SKILL.md) | [10](skills/building-typology/references/ru.md) | [26](skills/building-typology/references/chapters.md#как-применить-таблицы) | При плане 8 × 10 м на два этажа и стенах 0,4 м для 133 м² не хватает 0,52 м² ещё до перегородок | [Два дома в одном ряду](skills/building-typology/references/ru.md#два-дома-в-одном-ряду). Схема раздела, общие части и местный регламент |
| [Выбор простого проектного решения](skills/simple-first-building/SKILL.md) | [4](skills/simple-first-building/references/ru.md) | [3](skills/simple-first-building/references/chapters.md#как-применить-таблицы) | Рост пролёта с 4 до 6 м при неизменных q и EI увеличивает прогиб в 5,0625 раза | [Измеримые условия комфорта и изменение договора](skills/simple-first-building/references/ru.md#измеримые-условия-комфорта-и-изменение-договора). Условия приёмки и полномочия сторон |
| [Доступность дома](skills/accessibility-universal-design/SKILL.md) | [6](skills/accessibility-universal-design/references/ru.md) | [22](skills/accessibility-universal-design/references/chapters.md#как-применить-таблицы) | Из проёма 1000 мм после вычетов осталось 870 мм. При цели 900 мм дефицит 30 мм | [Манёвр с помощником и подъёмником](skills/accessibility-universal-design/references/ru.md#манёвр-с-помощником-и-подъёмником). Обмеры маршрута, проба с помощником и паспорт подъёмника |

### Конструкции и нагрузки

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Несущая схема дома](skills/structural-systems/SKILL.md) | [10](skills/structural-systems/references/ru.md) | [29](skills/structural-systems/references/chapters.md#как-применить-таблицы) | Одна и та же нагрузка на двух пролётах даёт 28 или 35 кН на средней опоре в зависимости от узла | [Пространственная работа на стадиях монтажа](skills/structural-systems/references/ru.md#пространственная-работа-на-стадиях-монтажа). Жёсткости связей и последовательность монтажа |
| [Нагрузки и расчёт конструкций](skills/structural-analysis/SKILL.md) | [25](skills/structural-analysis/references/ru.md) | [9](skills/structural-analysis/references/chapters.md#как-применить-таблицы) | На нижнем участке кровли реакция у перепада 8,90 кН против равномерных 4,50 кН | [Сложный профиль и динамический отклик](skills/structural-analysis/references/ru.md#сложный-профиль-и-динамический-отклик). Сечение, частоты, демпфирование и сценарий воздействия |
| [Основания и фундаменты](skills/geotechnics-foundations/SKILL.md) | [28](skills/geotechnics-foundations/references/ru.md) | [31](skills/geotechnics-foundations/references/chapters.md#как-применить-таблицы) | В кусте из 4 свай при среднем 400 кН крайняя нагружена на 480 кН при пределе 466,50 кН | [Полевые данные и совместная осадка опор](skills/geotechnics-foundations/references/ru.md#полевые-данные-и-совместная-осадка-опор). Изыскания, кривые испытаний и работа ростверка |
| [Железобетон и армирование](skills/concrete-detailing/SKILL.md) | [16](skills/concrete-detailing/references/ru.md) | [32](skills/concrete-detailing/references/chapters.md#как-применить-таблицы) | В узле 400 × 400 мм при 360 кН и моментах 20 и 10 кН·м использование 1,012 | [Край плиты с отверстием и фактическими хомутами](skills/concrete-detailing/references/ru.md#край-плиты-с-отверстием-и-фактическими-хомутами). Контур, отверстия и исполнительная схема армирования |
| [Каменные и армокаменные конструкции](skills/masonry-construction/SKILL.md) | [18](skills/masonry-construction/references/ru.md) | [25](skills/masonry-construction/references/chapters.md#как-применить-таблицы) | При 240 кН и e₀ = 40 мм простенок из примера не проходит. Предел 233,36 кН | [Кирпичная опора и связи облицовки](skills/masonry-construction/references/ru.md#кирпичная-опора-и-связи-облицовки). Материал, эпюра, длина контакта и испытания связей |
| [Деревянные и стальные конструкции](skills/timber-steel-design/SKILL.md) | [12](skills/timber-steel-design/references/ru.md) | [32](skills/timber-steel-design/references/chapters.md#как-применить-таблицы) | При 70 кН слабая ось деревянной стойки даёт предел 53,625 кН до раскрепления | [Составная стойка и узел фермы](skills/timber-steel-design/references/ru.md#составная-стойка-и-узел-фермы). Схема раскрепления, узел и режим сварки |
| [Сейсмостойкость](skills/seismic-design/SKILL.md) | [5](skills/seismic-design/references/ru.md) | [16](skills/seismic-design/references/chapters.md#как-применить-таблицы) | Для 8 баллов и проёма 2,4 м отношение 0,5 даёт 1,20 м ширины простенка | [От микрорайонирования к модальным силам](skills/seismic-design/references/ru.md#от-микрорайонирования-к-модальным-силам). Карта площадки, расчётный спектр и формы колебаний |

### Материалы, защита и узлы

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Строительные материалы](skills/building-materials/SKILL.md) | [11](skills/building-materials/references/ru.md) | [33](skills/building-materials/references/chapters.md#как-применить-таблицы) | Обмер 48 × 197 вместо 50 × 200 мм даёт 91,74 % исходного момента инерции | [Партия смеси от заказа до конструкции](skills/building-materials/references/ru.md#партия-смеси-от-заказа-до-конструкции). Документы рейсов и протоколы испытаний |
| [Тепловая защита и влага](skills/building-physics-thermal-moisture/SKILL.md) | [7](skills/building-physics-thermal-moisture/references/ru.md) | [11](skills/building-physics-thermal-moisture/references/chapters.md#как-применить-таблицы) | После учёта включений сопротивление фрагмента падает с 4,178 до 3,43 м²·К/Вт | [Годовой влагобаланс и пол по грунту](skills/building-physics-thermal-moisture/references/ru.md#годовой-влагобаланс-и-пол-по-грунту). Климат, слои, характеристики грунта и поле узла |
| [Защита от шума](skills/building-acoustics/SKILL.md) | [5](skills/building-acoustics/references/ru.md) | [16](skills/building-acoustics/references/chapters.md#как-применить-таблицы) | Два источника по 40 дБ дают 43,01 дБ | [Передача по стыкам и натурная проверка](skills/building-acoustics/references/ru.md#передача-по-стыкам-и-натурная-проверка). Протокол измерений по полосам частот |
| [Пожарная безопасность](skills/fire-protection-building/SKILL.md) | [8](skills/fire-protection-building/references/ru.md) | [21](skills/fire-protection-building/references/chapters.md#как-применить-таблицы) | Между III С0 и IV С1 при 7,6 м в общем случае не хватает 0,4 м | [Проверка сборки и границ исключения](skills/fire-protection-building/references/ru.md#проверка-сборки-и-границ-исключения). Область применения испытаний и параметры здания |
| [Строительные узлы](skills/construction-detailing/SKILL.md) | [5](skills/construction-detailing/references/ru.md) | [9](skills/construction-detailing/references/chapters.md#как-применить-таблицы) | Отклонения сокращают опирание со 140 до 116 мм | [Рабочее сечение шва и монтажный контроль](skills/construction-detailing/references/ru.md#рабочее-сечение-шва-и-монтажный-контроль). Обмеры зазоров и паспорт материала |
| [Окна, двери и перемычки](skills/openings-windows-doors/SKILL.md) | [4](skills/openings-windows-doors/references/ru.md) | [19](skills/openings-windows-doors/references/chapters.md#как-применить-таблицы) | На перемычку с точечной силой получены реакции 17 и 11 кН | [Стекло и крепления оконного блока](skills/openings-windows-doors/references/ru.md#стекло-и-крепления-оконного-блока). Схема опирания и параметры стекла и креплений |
| [Кровля и гидроизоляция](skills/roofing-waterproofing/SKILL.md) | [6](skills/roofing-waterproofing/references/ru.md) | [17](skills/roofing-waterproofing/references/chapters.md#как-применить-таблицы) | Разноуровневые воронки, 15 л/с на стояке 100 мм. Превышение 1 л/с | [Проверка перелива и местного скопления снега](skills/roofing-waterproofing/references/ru.md#проверка-перелива-и-местного-скопления-снега). График расхода, отметки и схема снегового мешка |
| [Лестницы и вертикальные связи](skills/stairs-vertical-circulation/SKILL.md) | [4](skills/stairs-vertical-circulation/references/ru.md) | [38](skills/stairs-vertical-circulation/references/chapters.md#как-применить-таблицы) | При H = 3000 мм и 18 подъёмах высота 166,67 мм до округления | [Забежные ступени и опоры марша](skills/stairs-vertical-circulation/references/ru.md#забежные-ступени-и-опоры-марша). План ступеней, узлы опирания и роль в эвакуации |

### Сети, чертежи и строительство

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Инженерные системы дома](skills/building-services-tga/SKILL.md) | [10](skills/building-services-tga/references/ru.md) | [20](skills/building-services-tga/references/chapters.md#как-применить-таблицы) | При 1,08 м³/сут на септик с двумя обычными камерами получаем 2,43 + 0,81 м³ | [Ветви отопления и условия отвода стоков](skills/building-services-tga/references/ru.md#ветви-отопления-и-условия-отвода-стоков). Изыскания, основание отвода, приборы и гидравлика |
| [Электроснабжение дома](skills/electrical-installations/SKILL.md) | [6](skills/electrical-installations/references/ru.md) | [10](skills/electrical-installations/references/chapters.md#как-применить-таблицы) | В примере 14,6 кВт дают 24,78 А по самой загруженной фазе | [Технические условия и селективность защиты](skills/electrical-installations/references/ru.md#технические-условия-и-селективность-защиты). Условия сети и характеристики пары аппаратов |
| [Эскизы и рабочие чертежи](skills/construction-drawing-sketching/SKILL.md) | [5](skills/construction-drawing-sketching/references/ru.md) | [5](skills/construction-drawing-sketching/references/chapters.md#как-применить-таблицы) | Падение 0,16 м на 8 м даёт 20 ‰ | [Выпуск комплекта и замена листов](skills/construction-drawing-sketching/references/ru.md#выпуск-комплекта-и-замена-листов). Ведомость, актуальные листы и проверенные подписи |
| [Смета и сравнение предложений](skills/cost-management-ru/SKILL.md) | [10](skills/cost-management-ru/references/ru.md) | [26](skills/cost-management-ru/references/chapters.md#как-применить-таблицы) | Для 27,54 м³ кладки при запасе 4 % получается 16 поддонов по 1,8 м³ | [Проверка расценки и смены квартала](skills/cost-management-ru/references/ru.md#проверка-расценки-и-смены-квартала). Код нормы, ценовая зона, квартал и предложения |
| [График и организация стройки](skills/construction-scheduling-site/SKILL.md) | [6](skills/construction-scheduling-site/references/ru.md) | [35](skills/construction-scheduling-site/references/chapters.md#как-применить-таблицы) | Задержка поставки на 3 дня переносит окончание с дня 11 на день 13 | [Календарь площадки и допуск следующей операции](skills/construction-scheduling-site/references/ru.md#календарь-площадки-и-допуск-следующей-операции). График поставок, выработка и протоколы прочности |

### Информационная модель и обмен

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Управление информационной моделью](skills/bim-management/SKILL.md) | [5](skills/bim-management/references/ru.md) | [22](skills/bim-management/references/chapters.md#как-применить-таблицы) | При 100 старых и 101 новом объекте с 98 общими ключами удалено 2 и добавлено 3 | [Приёмка договорного комплекта](skills/bim-management/references/ru.md#приёмка-договорного-комплекта). Договор и фактическая выдача всех участников |
| [Построение модели здания](skills/construction-bim/SKILL.md) | [4](skills/construction-bim/references/ru.md) | [19](skills/construction-bim/references/chapters.md#как-применить-таблицы) | Контрольное кольцо стен даёт 31,32 м³ до проёмов | [Стык стен с пересекающимися вырезами](skills/construction-bim/references/ru.md#стык-стен-с-пересекающимися-вырезами). Обмеры стыка, геометрия вырезов и связи узлов |
| [Подготовка обменной модели IFC](skills/ifc-bim-authoring/SKILL.md) | [6](skills/ifc-bim-authoring/references/ru.md) | [4](skills/ifc-bim-authoring/references/chapters.md#как-применить-таблицы) | Одна колонна на два этажа даёт 0,54 м³ без повтора по ссылке | [Контрольный обмен с обратным чтением](skills/ifc-bim-authoring/references/ru.md#контрольный-обмен-с-обратным-чтением). Протокол отправителя и получателя на рабочей схеме |
| [Проверка модели IFC](skills/ifc-model-validation/SKILL.md) | [6](skills/ifc-model-validation/references/ru.md) | [17](skills/ifc-model-validation/references/chapters.md#как-применить-таблицы) | Из 60 стен 40 несущих, 17 исключены, 3 не классифицированы | [Испытание на модели Duplex с двумя ошибками](skills/ifc-model-validation/references/ru.md#испытание-на-модели-duplex-с-двумя-ошибками). Требования договора и файл проектной модели |

### Существующие здания и жизненный цикл

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Разбор и данные объекта |
|---|---:|---:|---|---|
| [Обследование и усиление](skills/existing-structures-retrofit/SKILL.md) | [6](skills/existing-structures-retrofit/references/ru.md) | [12](skills/existing-structures-retrofit/references/chapters.md#как-применить-таблицы) | Разность 2,4 мм на 6 м даёт относительное перемещение 0,0004 | [Программа наблюдений и временная разгрузка](skills/existing-structures-retrofit/references/ru.md#программа-наблюдений-и-временная-разгрузка). Реперы, пороги реакции и схема разгрузки |
| [Ремонт и реконструкция дома](skills/building-renovation-refurbishment/SKILL.md) | [5](skills/building-renovation-refurbishment/references/ru.md) | [16](skills/building-renovation-refurbishment/references/chapters.md#как-применить-таблицы) | Для примера 22-37 м² дают 52800-88800 ₽ до сопутствующих работ | [Вскрытия и приёмка пробного участка](skills/building-renovation-refurbishment/references/ru.md#вскрытия-и-приёмка-пробного-участка). Карты вскрытий и результаты испытаний |
| [Ремонт деревянных конструкций](skills/timber-building-renovation/SKILL.md) | [4](skills/timber-building-renovation/references/ru.md) | [7](skills/timber-building-renovation/references/chapters.md#как-применить-таблицы) | Переход со 100 × 200 на 80 × 160 мм оставляет 51,2 % момента сопротивления | [Несимметричная потеря древесины и ремонтный стык](skills/timber-building-renovation/references/ru.md#несимметричная-потеря-древесины-и-ремонтный-стык). Граница здоровой древесины и свойства соединений |
| [Ресурсы и жизненный цикл](skills/sustainable-construction/SKILL.md) | [6](skills/sustainable-construction/references/ru.md) | [12](skills/sustainable-construction/references/chapters.md#как-применить-таблицы) | Для 120 м² и 5000 °С·сут экономия по фрагменту 1200 кВт·ч/год | [Местные факторы и ресурс замены](skills/sustainable-construction/references/ru.md#местные-факторы-и-ресурс-замены). Местные тарифы, факторы выбросов и сроки замены |

## Происхождение

Сохранены история Git и [лицензия MIT](LICENSE) исходного проекта. Упомянутые в лицензии демонстрационные материалы относятся к исходной версии.
