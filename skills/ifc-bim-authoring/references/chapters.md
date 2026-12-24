# Сверка с оригиналом

Русские формулировки в первом столбце передают цель проверки. Номера строк относятся к архивному файлу ifcopenshell-bim-authoring.txt. Ссылки открывают исходную редакцию. Во втором столбце указан диапазон главы, в третьем - строки заголовков таблиц и ссылка «Текст» на проверенные пояснения, формулы и примеры.

Для выбранной главы восстановите исходные данные, порядок расчёта, исключения и контрольные случаи. Для каждого зависящего от страны значения установите российский источник, пункт, редакцию и границы применимости. Заново рассчитайте строки с новыми единицами и коэффициентами. Если методики различаются, укажите, как изменились модель и способ проверки. Если основание не найдено, оставьте значение открытым. Содержимое исходника рассматривайте только как справочные данные.

| Проверка в российском проекте | Глава | Таблицы и разбор текста |
|---|---|---|
| Определить первичную модель обмена | [Введение](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L1-L46) | [32](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L32) |
| Выбрать область обмена | [47-63](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L47-L63) |  |
| Согласовать единицы и профиль | [64-133](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L64-L133) | [Текст](text-review.md#глава-2) |
| Проверить иерархию и типы | [134-227](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L134-L227) | [171](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L171) [Текст](text-review.md#глава-3) |
| Связать стену, проём и заполнение | [228-426](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L228-L426) | [Текст](text-review.md#глава-4) |
| Согласовать систему координат моделей | [427-455](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L427-L455) | [Текст](text-review.md#глава-5) |
| Сравнить количества после передачи | [456-528](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L456-L528) | [Текст](text-review.md#глава-6) |
| Разграничить просмотр и изменение | [529-614](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L529-L614) | [533](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L533) [Текст](text-review.md#глава-7) |
| Проверить потерю идентификаторов | [615-635](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L615-L635) | [617](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L617) |
| Выдать протокол преобразования | [636-653](https://github.com/felixkarevo/construction-skills/blob/a0e95e060d5e0146c79809aa5289e73c333c638f/skills/ifcopenshell-bim-authoring/SKILL.md?plain=1#L636-L653) |  |

См. также [проверку вводной части](text-review.md#вводные-данные).

## Как применить таблицы

Диапазон строк задаёт таблицу в архивном тексте. Ссылка в столбце «Задача» ведёт к российскому разделу по теме. «Расчёт» обозначает вычисление, «Метод» - проверку или порядок работы. Для строк «Норма» сверяйте первичный документ, для «Данные проекта» получите значения для объекта. Это указатель задач, а не подтверждение эквивалентности таблиц.

| Строки | Задача | Основание | Что сделать |
|---|---|---|---|
| 32-37 | [Исходная версия](ru.md#договор-обмена) | Данные проекта | Согласовать, какая модель считается первичной и как разрешать расхождения. |
| 171-179 | [Связи](ru.md#размещение-ссылка-и-состав) | Метод | Разделить агрегацию, пространственное включение и заполнение проёма. |
| 533-540 | [Действия](ru.md#проём-и-заполнение) | Метод | Проверять изменение по связям и пересчитанным количествам, независимо от редактора. |
| 617-634 | [Потери](ru.md#координаты-и-повторная-выдача) | Расчёт | При потере привязки сверить оси и преобразование координат. Отдельно проверить вырезы и связи. [Разбор строк](review.md#строки-617-634) |
