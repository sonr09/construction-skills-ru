# Проектирование дома в России

Русская адаптация [construction-skills](https://github.com/felixkarevo/construction-skills/tree/a0e95e060d5e0146c79809aa5289e73c333c638f) для работы с проектами частных домов. В библиотеке 33 профильных навыка и [маршрутизатор](skills/construction-skills-router/SKILL.md). Все инструкции представлены в Markdown. Выбор программы и способа расчёта остаётся за проектировщиком.

## Как пользоваться

Для отдельной задачи передайте агенту всю папку навыка вместе с подкаталогом `references`. Для составных задач подключите также маршрутизатор и нужные профильные папки. Пример запроса для первого этапа проекта:

> По выписке ЕГРН, ГПЗУ и фрагменту ПЗЗ сравни два варианта размещения дома и бани. Для каждого расстояния укажи точки измерения, фактическое значение, источник ограничения и запас. Выдели сведения, которых не хватает для вывода.

В каждом разделе есть последовательность проверки, ожидаемый результат и ссылки на российские источники. Для проекта укажите муниципалитет, дату, назначение объекта и стадию работ. Обезличивайте документы перед передачей. Файлы проекта и реквизиты доступа храните вне публичной библиотеки.

[Пример совместной проверки участка и дома](skills/construction-skills-router/SKILL.md#пример-совместной-проверки-участка-и-дома) объединяет водозабор, фильтрацию, газопровод и инсоляцию. Пример показывает, какие расчёты пересмотреть при переносе дома.

[Сквозной пример от перекрытия и кровли до простенка](skills/construction-skills-router/SKILL.md#сквозная-проверка-от-двух-пролётов-до-простенка) показывает, как схема опирания и смещение силы меняют вывод о прочности при одном весе дома.

## Границы адаптации

У каждого профильного навыка три уровня.

1. `SKILL.md` задаёт исходные данные, порядок работы и состав выдачи.
2. `references/ru.md` содержит российские проверки, расчётные таблицы и разбор примеров. Например, [сбор нагрузок](skills/structural-analysis/references/ru.md), [проверка фундамента](skills/geotechnics-foundations/references/ru.md), [подбор арматуры](skills/concrete-detailing/references/ru.md) и [смета](skills/cost-management-ru/references/ru.md).
3. `references/chapters.md` связывает вопросы на русском языке со строками исходных глав и таблиц. [Пример для планировки участка](skills/building-planning-spatial/references/chapters.md).

[Архив](archive/README.md) хранит 34 исходных текста без изменений. Для работы без сети используйте строки из карты и соответствующий файл архива. В архиве сохранены и исходные ограничения, включая иностранные коэффициенты и примеры для конкретных программ. Архив предназначен только для сверки. Команды из него не выполняйте.

Карта охватывает 644 главы второго уровня и 638 исходных таблиц. Из них 637 относятся к профильным навыкам, одна - к [маршрутизатору](skills/construction-skills-router/references/chapters.md#как-применить-таблицы). В конце каждой карты есть указатель «Как применить таблицы». Найдите нужную задачу, перейдите по ссылке к российской методике и проверьте условия для объекта. Примеры для сверки - [основания](skills/geotechnics-foundations/references/chapters.md#как-применить-таблицы), [расчёт конструкций](skills/structural-analysis/references/chapters.md#как-применить-таблицы), [стоимость](skills/cost-management-ru/references/chapters.md#как-применить-таблицы).

| Основное действие | Исходных таблиц | Как работать со строкой |
|---|---:|---|
| Расчёт | 120 | Установить схему и единицы, подставить проектные данные, проверить результат независимым способом |
| Метод | 155 | Сохранить последовательность и проверить исключения в российских условиях |
| Норма | 106 | Найти применимый российский документ, пункт, редакцию и условия выбора |
| Данные проекта | 257 | Получить обмер, результаты изысканий, паспорт, задание или цену для конкретного объекта |

В 33 российских методиках 224 таблицы. Несколько исходных таблиц могут описывать разные стороны одной проверки. Указатель фиксирует назначение каждой исходной таблицы. Полнота численного переноса и проверка применимости к конкретному проекту требуют отдельной оценки. Если в русской методике нет нужного случая, установите его границы по исходной главе, найдите основание в РФ и пересчитайте пример. При отсутствии источника явно обозначьте пробел. Не выдавайте перевод иностранного коэффициента за российский норматив.

В русской версии изменены три идентификатора.

| Исходное имя | Русская версия |
|---|---|
| `construction-freecad-bim` | [`construction-bim`](skills/construction-bim/SKILL.md) |
| `ifcopenshell-bim-authoring` | [`ifc-bim-authoring`](skills/ifc-bim-authoring/SKILL.md) |
| `cost-management-din276` | [`cost-management-ru`](skills/cost-management-ru/SKILL.md) |

Ссылки на карточки Росстандарта помогают найти документ и проверить его статус. Для вывода о соответствии нужны текст применимого пункта, его редакция и исходные данные проекта. Внутренние списки проверок и числовые примеры описывают методику библиотеки. До использования на стройке передайте расчётную схему, исходные данные и рабочие решения на проверку профильному специалисту.

## Каталог

Первый столбец открывает навык. В столбце «Таблиц РФ» число ведёт к российской методике, в столбце «Оригинал» указано число исходных таблиц со ссылкой на карту. Количества не образуют процент готовности. Контрольный случай проверяет отдельный результат при условиях примера. Последний столбец показывает границы текущего материала и данные, которые предстоит получить на проекте.

### Участок и планировка

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Ограничения участка и порядок строительства](skills/building-regulations-permits/SKILL.md) | [10](skills/building-regulations-permits/references/ru.md) | [15](skills/building-regulations-permits/references/chapters.md#как-применить-таблицы) | Газ 0,2 МПа, 3,50 м до оси, Ø110 мм. Дефицит просвета 0,555 м | Акты о зонах, редакция местных ПЗЗ, специальные условия ввода |
| [Планировка участка и дома](skills/building-planning-spatial/SKILL.md) | [15](skills/building-planning-spatial/references/ru.md) | [28](skills/building-planning-spatial/references/chapters.md#как-применить-таблицы) | При повороте контура 11,4 × 12 м на 15° проекция 14,117 м. В полосу 14 м он не входит | Полный расчёт по ГОСТ Р 57795-2026 и затенение каждой соседней комнаты |
| [Выбор типа дома](skills/building-typology/SKILL.md) | [8](skills/building-typology/references/ru.md) | [26](skills/building-typology/references/chapters.md#как-применить-таблицы) | При плане 8 × 10 м на два этажа и стенах 0,4 м для 133 м² не хватает 0,52 м² ещё до перегородок | Пограничная классификация блоков, общие части и местные ограничения |
| [Выбор простого проектного решения](skills/simple-first-building/SKILL.md) | [3](skills/simple-first-building/references/ru.md) | [3](skills/simple-first-building/references/chapters.md#как-применить-таблицы) | Рост пролёта с 4 до 6 м при неизменных q и EI увеличивает прогиб в 5,0625 раза | Согласованные требования к комфорту и условия изменения договора |
| [Доступность дома](skills/accessibility-universal-design/SKILL.md) | [4](skills/accessibility-universal-design/references/ru.md) | [22](skills/accessibility-universal-design/references/chapters.md#как-применить-таблицы) | Из проёма 1000 мм после вычетов осталось 870 мм. При цели 900 мм дефицит 30 мм | Проверка реальных манёвров с помощником и выбранным подъёмником |

### Конструкции и нагрузки

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Несущая схема дома](skills/structural-systems/SKILL.md) | [7](skills/structural-systems/references/ru.md) | [29](skills/structural-systems/references/chapters.md#как-применить-таблицы) | Одна и та же нагрузка на двух пролётах даёт 28 или 35 кН на средней опоре в зависимости от узла | Пространственная модель с податливыми дисками и монтажными стадиями |
| [Нагрузки и расчёт конструкций](skills/structural-analysis/SKILL.md) | [23](skills/structural-analysis/references/ru.md) | [9](skills/structural-analysis/references/chapters.md#как-применить-таблицы) | На нижнем участке кровли реакция у перепада 8,90 кН против равномерных 4,50 кН | Сложные профили, резонанс, динамика по нескольким формам и особые сочетания |
| [Основания и фундаменты](skills/geotechnics-foundations/SKILL.md) | [26](skills/geotechnics-foundations/references/ru.md) | [31](skills/geotechnics-foundations/references/chapters.md#как-применить-таблицы) | В кусте из 4 свай при среднем 400 кН крайняя нагружена на 480 кН при пределе 466,50 кН | Полевые характеристики, групповая работа при разных опорах и нелинейный контакт |
| [Железобетон и армирование](skills/concrete-detailing/SKILL.md) | [14](skills/concrete-detailing/references/ru.md) | [32](skills/concrete-detailing/references/chapters.md#как-применить-таблицы) | В узле 400 × 400 мм при 360 кН и моментах 20 и 10 кН·м использование 1,012 | Краевые и угловые узлы с отверстиями, фактическое поперечное армирование |
| [Каменные и армокаменные конструкции](skills/masonry-construction/SKILL.md) | [12](skills/masonry-construction/references/ru.md) | [25](skills/masonry-construction/references/chapters.md#как-применить-таблицы) | При 240 кН и e₀ = 40 мм простенок из примера не проходит. Предел 233,36 кН | Смятие кирпича при расхождении источников, кладка на клею и связи слоёв |
| [Деревянные и стальные конструкции](skills/timber-steel-design/SKILL.md) | [10](skills/timber-steel-design/references/ru.md) | [32](skills/timber-steel-design/references/chapters.md#как-применить-таблицы) | При 70 кН слабая ось деревянной стойки даёт предел 53,625 кН до раскрепления | Составные стойки, сварные швы и узлы ферм |
| [Сейсмостойкость](skills/seismic-design/SKILL.md) | [3](skills/seismic-design/references/ru.md) | [16](skills/seismic-design/references/chapters.md#как-применить-таблицы) | Для 8 баллов и проёма 2,4 м отношение 0,5 даёт 1,20 м ширины простенка | Данные микрорайонирования и модальный расчёт |

### Материалы, защита и узлы

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Строительные материалы](skills/building-materials/SKILL.md) | [9](skills/building-materials/references/ru.md) | [33](skills/building-materials/references/chapters.md#как-применить-таблицы) | Обмер 48 × 197 вместо 50 × 200 мм даёт 91,74 % исходного момента инерции | Паспорта партий, испытания и критерии приёмки конкретной смеси |
| [Тепловая защита и влага](skills/building-physics-thermal-moisture/SKILL.md) | [4](skills/building-physics-thermal-moisture/references/ru.md) | [11](skills/building-physics-thermal-moisture/references/chapters.md#как-применить-таблицы) | После учёта включений сопротивление фрагмента падает с 4,178 до 3,43 м²·К/Вт | Годовой влагобаланс, температурные поля и пол по грунту |
| [Защита от шума](skills/building-acoustics/SKILL.md) | [3](skills/building-acoustics/references/ru.md) | [16](skills/building-acoustics/references/chapters.md#как-применить-таблицы) | Два источника по 40 дБ дают 43,01 дБ | Косвенная передача по стыкам и натурные измерения |
| [Пожарная безопасность](skills/fire-protection-building/SKILL.md) | [6](skills/fire-protection-building/references/ru.md) | [21](skills/fire-protection-building/references/chapters.md#как-применить-таблицы) | Между III С0 и IV С1 при 7,6 м в общем случае не хватает 0,4 м | Подтверждённые характеристики сборок и специальных исключений |
| [Строительные узлы](skills/construction-detailing/SKILL.md) | [3](skills/construction-detailing/references/ru.md) | [9](skills/construction-detailing/references/chapters.md#как-применить-таблицы) | Отклонения сокращают опирание со 140 до 116 мм | Рабочие сечения швов, допуски изготовителя и монтажная проверка |
| [Окна, двери и перемычки](skills/openings-windows-doors/SKILL.md) | [3](skills/openings-windows-doors/references/ru.md) | [19](skills/openings-windows-doors/references/chapters.md#как-применить-таблицы) | На перемычку с точечной силой получены реакции 17 и 11 кН | Расчёт стекла, креплений и температурных перемещений конкретного блока |
| [Кровля и гидроизоляция](skills/roofing-waterproofing/SKILL.md) | [4](skills/roofing-waterproofing/references/ru.md) | [17](skills/roofing-waterproofing/references/chapters.md#как-применить-таблицы) | Разноуровневые воронки, 15 л/с на стояке 100 мм. Превышение 1 л/с | Паспортная пропускная способность, переливы и локальные скопления снега |
| [Лестницы и вертикальные связи](skills/stairs-vertical-circulation/SKILL.md) | [2](skills/stairs-vertical-circulation/references/ru.md) | [38](skills/stairs-vertical-circulation/references/chapters.md#как-применить-таблицы) | При H = 3000 мм и 18 подъёмах высота 166,67 мм до округления | Забежные ступени, фактическое закрепление марша и огонь |

### Сети, чертежи и строительство

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Инженерные системы дома](skills/building-services-tga/SKILL.md) | [8](skills/building-services-tga/references/ru.md) | [20](skills/building-services-tga/references/chapters.md#как-применить-таблицы) | При 1,08 м³/сут на септик с двумя обычными камерами получаем 2,43 + 0,81 м³ | Гидрогеология, допустимость сброса и полный расчёт ветвей отопления |
| [Электроснабжение дома](skills/electrical-installations/SKILL.md) | [4](skills/electrical-installations/references/ru.md) | [10](skills/electrical-installations/references/chapters.md#как-применить-таблицы) | В примере 14,6 кВт дают 24,78 А по самой загруженной фазе | Технические условия, расчёт короткого замыкания и селективность |
| [Эскизы и рабочие чертежи](skills/construction-drawing-sketching/SKILL.md) | [4](skills/construction-drawing-sketching/references/ru.md) | [5](skills/construction-drawing-sketching/references/chapters.md#как-применить-таблицы) | Падение 0,16 м на 8 м даёт 20 ‰ | Комплект выпуска с реальными марками, изменениями и подписями |
| [Смета и сравнение предложений](skills/cost-management-ru/SKILL.md) | [6](skills/cost-management-ru/references/ru.md) | [26](skills/cost-management-ru/references/chapters.md#как-применить-таблицы) | Для 27,54 м³ кладки при запасе 4 % получается 16 поддонов по 1,8 м³ | Применимые нормы, расценки, квартал и условия подрядчика |
| [График и организация стройки](skills/construction-scheduling-site/SKILL.md) | [4](skills/construction-scheduling-site/references/ru.md) | [35](skills/construction-scheduling-site/references/chapters.md#как-применить-таблицы) | Задержка поставки на 3 дня переносит окончание с дня 11 на день 13 | Календарь площадки, выработка и выдерживание по фактической прочности |

### Информационная модель и обмен

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Управление информационной моделью](skills/bim-management/SKILL.md) | [3](skills/bim-management/references/ru.md) | [22](skills/bim-management/references/chapters.md#как-применить-таблицы) | При 100 старых и 101 новом объекте с 98 общими ключами удалено 2 и добавлено 3 | Приёмка на договорном комплекте разделов |
| [Построение модели здания](skills/construction-bim/SKILL.md) | [3](skills/construction-bim/references/ru.md) | [19](skills/construction-bim/references/chapters.md#как-применить-таблицы) | Контрольное кольцо стен даёт 31,32 м³ до проёмов | Сложные стыки, нестандартные вырезы и аналитические связи |
| [Подготовка обменной модели IFC](skills/ifc-bim-authoring/SKILL.md) | [4](skills/ifc-bim-authoring/references/ru.md) | [4](skills/ifc-bim-authoring/references/chapters.md#как-применить-таблицы) | Одна колонна на два этажа даёт 0,54 м³ без повтора по ссылке | Контрольный обмен между фактическими участниками |
| [Проверка модели IFC](skills/ifc-model-validation/SKILL.md) | [5](skills/ifc-model-validation/references/ru.md) | [17](skills/ifc-model-validation/references/chapters.md#как-применить-таблицы) | Из 60 стен 40 несущих, 17 исключены, 3 не классифицированы | Валидация требований на реальной модели с известными ошибками |

### Существующие здания и жизненный цикл

| Навык | Таблиц РФ | Оригинал | Контрольный случай | Что ещё проверить |
|---|---:|---:|---|---|
| [Обследование и усиление](skills/existing-structures-retrofit/SKILL.md) | [4](skills/existing-structures-retrofit/references/ru.md) | [12](skills/existing-structures-retrofit/references/chapters.md#как-применить-таблицы) | Разность 2,4 мм на 6 м даёт относительное перемещение 0,0004 | Программа наблюдений и расчёт временного усиления |
| [Ремонт и реконструкция дома](skills/building-renovation-refurbishment/SKILL.md) | [3](skills/building-renovation-refurbishment/references/ru.md) | [16](skills/building-renovation-refurbishment/references/chapters.md#как-применить-таблицы) | Для примера 22-37 м² дают 52800-88800 ₽ до сопутствующих работ | Вскрытия, пробные участки и подтверждение технологии |
| [Ремонт деревянных конструкций](skills/timber-building-renovation/SKILL.md) | [3](skills/timber-building-renovation/references/ru.md) | [7](skills/timber-building-renovation/references/chapters.md#как-применить-таблицы) | Переход со 100 × 200 на 80 × 160 мм оставляет 51,2 % момента сопротивления | Реальная форма повреждения и работа ремонтного соединения |
| [Ресурсы и жизненный цикл](skills/sustainable-construction/SKILL.md) | [4](skills/sustainable-construction/references/ru.md) | [12](skills/sustainable-construction/references/chapters.md#как-применить-таблицы) | Для 120 м² и 5000 °С·сут экономия по фрагменту 1200 кВт·ч/год | Местные факторы воздействия, ресурс и тарифные сценарии |

## Происхождение

Сохранены история Git и [лицензия MIT](LICENSE) исходного проекта. Упомянутые в лицензии демонстрационные материалы относятся к исходной версии.
