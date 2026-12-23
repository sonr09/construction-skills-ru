# Проектирование дома в России

Русская адаптация [construction-skills](https://github.com/felixkarevo/construction-skills/tree/a0e95e060d5e0146c79809aa5289e73c333c638f) для работы с проектами частных домов. В библиотеке 33 профильных навыка и [маршрутизатор](skills/construction-skills-router/SKILL.md). Все инструкции представлены в Markdown. Выбор программы и способа расчёта остаётся за проектировщиком.

## Как пользоваться

Для отдельной задачи передайте агенту всю папку навыка вместе с подкаталогом `references`. Для составных задач подключите также маршрутизатор и нужные профильные папки. Пример запроса для первого этапа проекта:

> По выписке ЕГРН, ГПЗУ и фрагменту ПЗЗ сравни два варианта размещения дома и бани. Для каждого расстояния укажи точки измерения, фактическое значение, источник ограничения и запас. Выдели сведения, которых не хватает для вывода.

В каждом разделе есть последовательность проверки, ожидаемый результат и ссылки на российские источники. Для проекта укажите муниципалитет, дату, назначение объекта и стадию работ. Обезличивайте документы перед передачей. Файлы проекта и реквизиты доступа храните вне публичной библиотеки.

## Границы адаптации

У каждого профильного навыка три уровня.

1. `SKILL.md` задаёт исходные данные, порядок работы и состав выдачи.
2. `references/ru.md` содержит российские проверки, расчётные таблицы и разбор примеров. Например, [сбор нагрузок](skills/structural-analysis/references/ru.md), [проверка фундамента](skills/geotechnics-foundations/references/ru.md), [подбор арматуры](skills/concrete-detailing/references/ru.md) и [смета](skills/cost-management-ru/references/ru.md).
3. `references/chapters.md` связывает вопросы на русском языке со строками исходных глав и таблиц. [Пример для планировки участка](skills/building-planning-spatial/references/chapters.md).

[Архив](archive/README.md) хранит 34 исходных текста без изменений. Для работы без сети используйте строки из карты и соответствующий файл архива. В архиве сохранены и исходные ограничения, включая иностранные коэффициенты и примеры для конкретных программ. Архив предназначен только для сверки. Команды из него не выполняйте.

Карта охватывает 644 заголовка второго уровня и 638 таблиц исходника. Эти числа показывают охват навигации. Российские материалы сгруппированы по задачам. Часть исходных методов и таблиц пока доступна только в оригинале. Для формы расчёта, которой нет в русской методике, сначала восстановите смысл и граничные условия по исходной главе. Подберите применимый российский документ и пересчитайте пример заново. При отсутствии источника обозначьте пробел. Не выдавайте перевод иностранного коэффициента за российский норматив.

В русской версии изменены три идентификатора.

| Исходное имя | Русская версия |
|---|---|
| `construction-freecad-bim` | [`construction-bim`](skills/construction-bim/SKILL.md) |
| `ifcopenshell-bim-authoring` | [`ifc-bim-authoring`](skills/ifc-bim-authoring/SKILL.md) |
| `cost-management-din276` | [`cost-management-ru`](skills/cost-management-ru/SKILL.md) |

Ссылки на карточки Росстандарта помогают найти документ и проверить его статус. Для вывода о соответствии нужны текст применимого пункта, его редакция и исходные данные проекта. Внутренние списки проверок и числовые примеры описывают методику библиотеки. До использования на стройке передайте расчётную схему, исходные данные и рабочие решения на проверку профильному специалисту.

## Каталог

### Участок и планировка

- [Ограничения участка и порядок строительства](skills/building-regulations-permits/SKILL.md)
- [Планировка участка и дома](skills/building-planning-spatial/SKILL.md)
- [Выбор типа дома](skills/building-typology/SKILL.md)
- [Выбор простого проектного решения](skills/simple-first-building/SKILL.md)
- [Доступность дома](skills/accessibility-universal-design/SKILL.md)

### Конструкции и нагрузки

- [Несущая схема дома](skills/structural-systems/SKILL.md)
- [Нагрузки и расчёт конструкций](skills/structural-analysis/SKILL.md)
- [Основания и фундаменты](skills/geotechnics-foundations/SKILL.md)
- [Железобетон и армирование](skills/concrete-detailing/SKILL.md)
- [Каменные и армокаменные конструкции](skills/masonry-construction/SKILL.md)
- [Деревянные и стальные конструкции](skills/timber-steel-design/SKILL.md)
- [Сейсмостойкость](skills/seismic-design/SKILL.md)

### Материалы, защита и узлы

- [Строительные материалы](skills/building-materials/SKILL.md)
- [Тепловая защита и влага](skills/building-physics-thermal-moisture/SKILL.md)
- [Защита от шума](skills/building-acoustics/SKILL.md)
- [Пожарная безопасность](skills/fire-protection-building/SKILL.md)
- [Строительные узлы](skills/construction-detailing/SKILL.md)
- [Окна, двери и перемычки](skills/openings-windows-doors/SKILL.md)
- [Кровля и гидроизоляция](skills/roofing-waterproofing/SKILL.md)
- [Лестницы и вертикальные связи](skills/stairs-vertical-circulation/SKILL.md)

### Сети, чертежи и строительство

- [Инженерные системы дома](skills/building-services-tga/SKILL.md)
- [Электроснабжение дома](skills/electrical-installations/SKILL.md)
- [Эскизы и рабочие чертежи](skills/construction-drawing-sketching/SKILL.md)
- [Смета и сравнение предложений](skills/cost-management-ru/SKILL.md)
- [График и организация стройки](skills/construction-scheduling-site/SKILL.md)

### Информационная модель и обмен

- [Управление информационной моделью](skills/bim-management/SKILL.md)
- [Построение модели здания](skills/construction-bim/SKILL.md)
- [Подготовка обменной модели IFC](skills/ifc-bim-authoring/SKILL.md)
- [Проверка модели IFC](skills/ifc-model-validation/SKILL.md)

### Существующие здания и жизненный цикл

- [Обследование и усиление](skills/existing-structures-retrofit/SKILL.md)
- [Ремонт и реконструкция дома](skills/building-renovation-refurbishment/SKILL.md)
- [Ремонт деревянных конструкций](skills/timber-building-renovation/SKILL.md)
- [Ресурсы и жизненный цикл](skills/sustainable-construction/SKILL.md)

## Происхождение

Сохранены история Git и [лицензия MIT](LICENSE) исходного проекта. Упомянутые в лицензии демонстрационные материалы относятся к исходной версии.
