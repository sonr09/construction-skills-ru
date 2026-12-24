# Электроснабжение дома

## Сверка отдельных строк

Номера относятся к electrical-installations.txt в [карте оригинала](chapters.md). В таблицах дан пересказ и вывод по каждой отмеченной строке. «Замена» указывает на другой способ проверки в РФ. «Уточнение» исправляет или дополняет метод. «Сверено» относится к указанному свойству или арифметике. Для «Данных объекта» запросите документы или измерения. При «Ограничении» не используйте неподтверждённое значение.

Числа примеров не задают проектные требования. Для применения нормы проверьте её область, редакцию и пункт.

### Падение напряжения, отключение и обмен

Для симметричной трёхфазной цепи при учёте только активного сопротивления жилы линейное падение напряжения ΔU = √3 I L cos φ/(κ S) в вольтах. L - длина в одну сторону, м. Для проводимости κ в м/(Ом·мм²) сечение S берите в мм². При 16 А, 30 м, cos φ = 1, κ = 56 и 4 мм² получится 3,712 В. От 400 В это 0,928 %. Если реактивное сопротивление существенно, используйте полную модель линии с рабочей температурой. Для однофазной цепи сверяйте прямой и обратный проводники.

В [ГОСТ Р 50571.4.41-2022, п. 411.4.4](https://meganorm.ru/mega_doc/norm/gost-r_gosudarstvennyj-standart/0/gost_r_50571_4_41-2022_mek_60364-4-41_2017_natsionalnyy.html) для системы TN приведено условие «Zₛ·Iₐ ≤ U₀». При проверке исходных уставок напряжение 230 В и токи 5In и 10In заданы только для сверки арифметики исходной таблицы. Для выбора защиты определите время, его соответствие виду цепи и гарантированное срабатывание по характеристике аппарата. При Zs = 2,89 Ом и Ia = 80 А произведение 231,2 В превышает 230 В. Округление предела вверх до 2,9 Ом скрывает отказ.

Для TT и УДТ разберите [п. 411.5.3 того же стандарта](https://meganorm.ru/mega_doc/norm/gost-r_gosudarstvennyj-standart/0/gost_r_50571_4_41-2022_mek_60364-4-41_2017_natsionalnyy.html), включая оба условия и определение RA как «сумма сопротивлений заземляющего устройства и защитного проводника». Для проверки нужны данные сети и измерения. Не переносите на TT критерий таблицы TN. Не назначайте уставки только по паспорту модели IFC.

Проверка обозначений IFC 4.3.2.0 по перечислениям buildingSMART. Атрибут модели не подтверждает работоспособность электрической защиты.

- В [IfcProtectiveDeviceTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcProtectiveDeviceTypeEnum.htm) у RESIDUALCURRENTSWITCH нет встроенной защиты от перегрузки или короткого замыкания. У RESIDUALCURRENTCIRCUITBREAKER есть обе функции. Сверьте с фактическим изделием.
- В [IfcOutletTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcOutletTypeEnum.htm) для силовой розетки есть «POWEROUTLET». У [IfcJunctionBoxTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcJunctionBoxTypeEnum.htm) силовой коробке соответствует «POWER». Коды не взаимозаменяемы.
- Для инвертора проверьте «INVERTER» у [IfcTransformerTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcTransformerTypeEnum.htm). Для времени используйте [IfcElectricTimeControlTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcElectricTimeControlTypeEnum.htm), для обычной коммутации [IfcSwitchingDeviceTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcSwitchingDeviceTypeEnum.htm).
- Дополнительно сверены [IfcFlowMeterTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcFlowMeterTypeEnum.htm), [IfcCableCarrierSegmentTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcCableCarrierSegmentTypeEnum.htm), [IfcCableSegmentTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcCableSegmentTypeEnum.htm), [IfcSensorTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcSensorTypeEnum.htm), [IfcActuatorTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcActuatorTypeEnum.htm), [IfcElectricApplianceTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcElectricApplianceTypeEnum.htm), [IfcSolarDeviceTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcSolarDeviceTypeEnum.htm), [IfcElectricFlowStorageDeviceTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcElectricFlowStorageDeviceTypeEnum.htm) и [IfcElectricGeneratorTypeEnum](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcElectricGeneratorTypeEnum.htm). Для другого выпуска повторите сверку до импорта.

### Строки 157-178

Тема сверки - [Защита](ru.md#подбор-цепи).

| Строка | Решение | Как применить результат |
|---:|---|---|
| 163 | Уточнение | В исходнике падение напряжения в вольтах подписано как проценты. Для доли умножьте ΔU/Uном на 100. Проверьте фазность и реактивную составляющую. |
| 175 | Замена | Не принимайте единые пороги изоляции и испытательные токи для всех цепей. Нужен протокол с типом цепи, аппаратом и режимом измерения. |
| 178 | Замена | Ссылка на версию IFC не подтверждает перечень свойств. Сверьте каждое перечисление по согласованному выпуску схемы. |

### Строки 287-292

Тема сверки - [Заземление](ru.md#контур-отключения-и-пределы-проверки).

| Строка | Решение | Как применить результат |
|---:|---|---|
| 291 | Уточнение | Для TT при защите УДТ проверьте время отключения и RA с учётом защитного проводника. Не назначайте 1,67 кОм или 25 Ом как универсальный предел. |

### Строки 477-483

Тема сверки - [Петля повреждения](ru.md#контур-отключения-и-пределы-проверки).

| Строка | Решение | Как применить результат |
|---:|---|---|
| 479 | Уточнение | При условных Ia = 50 и 100 А получаем 4,6 и 2,3 Ом. Проверяйте ток по характеристике аппарата, а не только по маркировке 10 А. |
| 480 | Уточнение | При Ia = 80 А граница 2,875 Ом. Округление до 2,9 Ом может дать ложный допуск. При 160 А граница 1,4375 Ом. |
| 481 | Уточнение | Для 20 А при условных Ia = 100 и 200 А значения 2,30 и 1,15 Ом воспроизводятся. Это не проверка фактической петли. |
| 482 | Уточнение | Для 25 А при Ia = 125 и 250 А границы 1,84 и 0,92 Ом. Не округляйте до сравнения. |
| 483 | Уточнение | Для 32 А при Ia = 160 и 320 А получаем 1,4375 и 0,71875 Ом. Время отключения надо определить по конкретной цепи. |

### Строки 932-967

Тема сверки - [Информационная модель](ru.md#проверки-по-исходным-главам).

| Строка | Решение | Как применить результат |
|---:|---|---|
| 934 | Данные объекта | Для щита различайте IfcElectricDistributionBoard и IfcDistributionBoard. Тип CONSUMERUNIT не определяет границу собственности ввода. |
| 935 | Уточнение | Для электросчётчика проверьте IfcFlowMeter с ENERGYMETER. Направление учёта и единицу энергии передайте отдельно. |
| 936 | Уточнение | Для выключателя-разъединителя проверьте IfcSwitchingDevice с SWITCHDISCONNECTOR. Функция отключения не доказывает защиту от сверхтока. |
| 937 | Уточнение | Для аппарата с предохранителем проверьте IfcProtectiveDevice с FUSEDISCONNECTOR. Отдельно укажите сменную вставку и её характеристику. |
| 938 | Уточнение | Для автомата проверьте CIRCUITBREAKER, ток, полюса и характеристику. Не подменяйте отключающую способность номиналом. |
| 939 | Уточнение | Для УДТ без защиты от сверхтоков используйте ветвь RESIDUALCURRENTSWITCH при соответствии функции аппарата. |
| 940 | Уточнение | RCCB без защиты от сверхтоков не объединяйте с RCBO. Для совмещённого аппарата проверьте RESIDUALCURRENTCIRCUITBREAKER. |
| 941 | Уточнение | Для защиты от импульсных перенапряжений проверьте VARISTOR, SPARKGAP или VOLTAGELIMITER по устройству. EARTHLEAKAGECIRCUITBREAKER не обозначает такую защиту. |
| 942 | Сверено | Для фиксируемого настенного выключателя проверьте TOGGLESWITCH и цепь управляемого света. |
| 943 | Сверено | Кнопку без фиксации отличайте по MOMENTARYSWITCH. Передайте назначение входа. |
| 944 | Сверено | Для DIMMERSWITCH сверьте вид нагрузки и совместимость регулятора с источником света. |
| 945 | Данные объекта | Для RELAY передайте управляющую цепь и режим контактов. Признак импульсной работы задайте отдельно. |
| 946 | Данные объекта | Для CONTACTOR согласуйте главные контакты и питание катушки. Не учитывайте катушку как второй аппарат. |
| 947 | Уточнение | В [IFC4X3_ADD2](https://github.com/buildingSMART/Standards-builds/blob/610ee3f95db9d0380b1eb8de4dc6e17833531518/IFC/RELEASE/IFC4_3/HTML/IFC4X3_ADD2.exp) EMERGENCYSTOP входит в IfcSwitchingDeviceTypeEnum. Проверьте PredefinedType самого IfcSwitchingDevice и связанного типа. Термин Not-Aus требует уточнения функции. Разделите аварийное отключение питания и аварийный останов механизма. В ведомости свяжите орган управления, цепь, исполнительное устройство и проверяемую реакцию. Наличие значения в перечислении не подтверждает срабатывание. |
| 948 | Уточнение | У силовой розетки IfcOutlet выбирайте POWEROUTLET. Исходная строка не даёт действительного значения перечисления. |
| 949 | Уточнение | Для IfcOutlet различайте DATAOUTLET, TELEPHONEOUTLET, COMMUNICATIONSOUTLET и AUDIOVISUALOUTLET. Свойства кабеля не переносите на розетку. |
| 950 | Уточнение | В IFC 4.3.2.0 есть IfcJunctionBox с POWER. Не удаляйте силовую коробку из ведомости из-за ошибочного утверждения об отсутствии класса. |
| 951 | Уточнение | Для IfcCableCarrierSegment разделите трубу, короб, лоток и лестницу. Учитывайте фасонные части отдельно. |
| 952 | Уточнение | У IfcCableSegment различайте целый кабель, жилу, проводник и шину. Длина кабеля не равна сумме длин жил. |
| 953 | Уточнение | Разведите IfcLightFixture и источник IfcLamp. Укажите, входит ли лампа в поставляемый комплект. |
| 954 | Данные объекта | Для IfcSensor выберите фактически измеряемую величину. Датчик движения сам по себе не подтверждает распознавание присутствия. |
| 955 | Сверено | Вариант ELECTRICACTUATOR у IfcActuator сопоставьте с паспортом привода и его потреблением. |
| 956 | Данные объекта | Логику регулятора и физический блок управления разделите в задании. Имя шины не определяет класс контроллера. |
| 957 | Уточнение | У IfcElectricTimeControl различайте TIMECLOCK и TIMEDELAY. TIMECONTACT отсутствует в проверенном перечислении. |
| 958 | Уточнение | Для электрической плиты предусмотрен ELECTRICCOOKER. Обязательные электрические свойства задайте по цели обмена. |
| 959 | Уточнение | Для фотоэлектрической панели проверьте IfcSolarDevice с SOLARPANEL. Не смешивайте с тепловым коллектором. |
| 960 | Уточнение | Инвертор постоянного тока в переменный представлен IfcTransformer с INVERTER. Не назначайте генератор только из-за отсутствия отдельного класса инвертора. |
| 961 | Данные объекта | Для IfcElectricFlowStorageDevice разделите BATTERY и UPS. Ёмкость и доступная энергия при заданном режиме требуют паспорта. |
| 962 | Данные объекта | Для резерва с двигателем проверьте IfcElectricGenerator с ENGINEGENERATOR. Укажите режим запуска и узел переключения питания. |
| 963 | Данные объекта | Для IfcTransformer проверьте реальную функцию преобразования. Напряжение короткого замыкания и единицу получите у изготовителя. |
| 964 | Уточнение | В [IFC4X3_ADD2](https://github.com/buildingSMART/Standards-builds/blob/610ee3f95db9d0380b1eb8de4dc6e17833531518/IFC/RELEASE/IFC4_3/HTML/IFC4X3_ADD2.exp) есть IfcElectricFlowStorageDevice с [RECHARGER](https://ifc43-docs.standards.buildingsmart.org/IFC/RELEASE/IFC4x3/HTML/lexical/IfcElectricFlowStorageDeviceTypeEnum.htm). Он подходит для функции зарядного устройства. Станцию, которая только управляет подачей энергии на бортовое зарядное устройство, так автоматически не маркируйте. Согласуйте узел, розетку, распределительный щит и порты. В [Pset_ElectricalDeviceCommon](https://github.com/buildingSMART/Standards-builds/blob/610ee3f95db9d0380b1eb8de4dc6e17833531518/IFC/RELEASE/IFC4_3/HTML/annex-a-psd.zip) RatedCurrent и RatedVoltage заданы как диапазоны. Поля типа УДТ там нет. Проверьте связь с IfcProtectiveDevice и отдельно согласуйте свойство типа защиты. |
| 965 | Данные объекта | Для заземлителя условный линейный проводник не заменяет геометрию контакта с грунтом. Сопротивление отметьте как расчёт или измерение. |
| 966 | Данные объекта | Для главной заземляющей шины согласуйте класс и перечислите присоединённые проводники. Не присваивайте произвольный тип щита. |
| 967 | Данные объекта | Для токоотвода укажите назначение, маршрут, соединения и заземление. Не учитывайте его в арматуре без подтверждения двойной функции. |
