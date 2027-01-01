# Разбор охотника Egor Mashina — Hyjal Summit (WCL `J7ZAMWnXVdNzQCPq`)

Сравнение фактической ротации с эталонной ротацией wowsimsforever (`wowsims.siml`), расчёты через `wowsimcli v1.0.181`, логи WCL по 13 киллам Hyjal Summit.

Все артефакты (симуляции, WCL-данные, скрипты, этот отчёт) лежат в `C:\Games\forever\parse`. Удобная веб-версия для чтения — `C:\Games\forever\parse\index.html` (открывается как локальный сайт `http://127.0.0.1:8765` или двойным кликом по файлу).

---

## 1. Коротко: главное

1. **Одноцелевые бои (Decay, Anara, Stillwind) — ротация почти эталонная**: 945 DPS против 992.6 в симе на его же гире (95%). Aimed Shot 6.9/мин (сим 6.8), но проседает связка Hawk/Arcane на общем 6-секундном КД: Hawk 5.75/мин против 6.5 (−12%), Arcane 2.30 против 3.03 (−24%), вместе 8.05 против 9.53 каста/мин (−15.5%); также Sniper Shot (−11%), Auto Shot (−12%, в основном из-за меньшего аптайма Quick Shots). Лишние ранние обновления Serpent Sting (штраф в симе всего −0.7%).
2. **Двухцелевые бои — главный провал по ротации**: на всех семи боссах с 2 целями (Bandalar, Gloomlurker, Gharalis, Kathris, Sylvestris, Nythus, Wild King) **Multi-Shot = 0 кастов**, Volley всего 4 (3 на Nythus, 1 на Wild King). В симе Multi-Shot на 2 целях даёт +14.4% DPS над одноцелевой ротацией (1135.9 против 992.6), а вариант «без Multi-Shot» теряет 6.8%, «без Multi-Shot и без второго Serpent» — 14.0%. Использование Volley вместо Multi-Shot на 2 целях — 1032 DPS (−9.1% от 2t_base).
3. **Мультидот Serpent Sting недоделан**: Bandalar и Gloomlurker — второй таргет не дотнут ни разу (maxConcurrent = 1); Kathris — только босс; Nythus — Crushing Bramble дотнут 1 раз (5.9 с из 109 с); Wild King — Wild Spirit 49.7 с из ~125 с. На Sylvestris и Gharalis мультидот был.
4. **Бои с 3–5 целями (Time-Lost, Minderel, Council) — ротация ближе к одноцелевой, чем к AoE**:
   - Time-Lost (2.6 цели в среднем, 4 и более целей 29 с): Multi-Shot 1, Volley 1, DPS 711.
   - Minderel (3.5 цели, 4 и более целей 68 с): Multi-Shot 2, Volley 0, ястребы 4 каста (Hawk не активен 128 с из 176; 0 Wisdom на боссе), DPS 836.
   - Council (4 цели весь бой): Multi-Shot 16 (интервалы 6.3–8.4 с, практически на каждом КД — даже чаще сима, т.к. пропущены Volley/ястребы/Aimed), но Volley 0, ястребы 0, Aimed Shot 0; мультидот 1.86 цели в среднем (сим ~1.98) — нормально. DPS 1136 против 1309.8 в симе 4t.
   - Фактический DPS на 3–5 целях (881) **ниже**, чем на чистых одноцелевых боях (945), тогда как сим даёт +14% на 2 целях и +32% на 4 целях.
5. **Кулдауны и расходники**: Rapid Fire/Blood Fury/Blackhand's Breadth **вообще не использованы на Gharalis**; Major Frenzy Potion отсутствует на Time-Lost, Minderel и Council; на Minderel кулдауны запущены на 14.2 с, на Nythus — на 19.4 с, на Decay/Stillwind — на ~12 с. Полный пакет кулдаунов в симе стоит 88.8 DPS (−8.9%, вариант `st_no_autocast`).
6. **Опенер**: в логах нет предкаста Sniper Shot (сим начинает каст за 3.48 с до пула), первый Sniper Shot на 1.6–16.7 с, первый Serpent Sting на 1.0–10.5 с, Track в бою 7 раз (Time-Lost 3, Sylvestris 2, Minderel 1, Nythus 1), тогда как APL делает Track/Aspect до пула (HM — если на цели нет метки; её может повесить другой охотник).
7. **Смерти**: реальных смертей на киллах две — Kathris (87.4 с, Malady от адда) и Sylvestris (87.1 с, Rain of Arrows / Storm Leap; 53 с боя мёртв, без урона). На Ancient of Decay (25.4 с) и Time-Lost (59.9 с) был **Feign Death**, а не смерть. На Minderel 130.4–139.7 с игрок в Cyclonic Winds (механика, не ошибка ротации). Смерти — не ошибка ротации, а недолеченный урон (ошибка хила); смерть на Sylvestris занижает DPS за бой, по времени жизни ~913 DPS.
8. **Hunter's Mark**: метку может вешать любой охотник — в логе её держат Egor (13 кастов) и Heiwit Xrw (9 кастов плюс препул). Считается наличие на текущей цели, а не автор каста: 8 из 13 боёв ≥90%. Переводы Gharalis → Kathris (43.8 с), Sylvestris → Stormwraith (30.2 с) и Minderel → Huntress Sylandris (6.2 с) были по текущей цели, это не ошибки. Дыры: Old Gloomlurker 77.7–98.5 с, Nythus 0–32.1 с, Wild King 118.3–156.5 с, Elder Minderel 45.5–84.8 с (после Sylandris), Sylvestris 91.1–116.1 с (Egor мёртв, Heiwit не перевесил). HM даёт +110 AP всем атакующим в рейде.
9. **HHA-связка и общее КД Hawk/Arcane**: Summon Hawk и Arcane Shot делят 6-секундное КД (GCD 1.5 с), поэтому HHA — это Hawk → Hawk → Arcane с шагом 6 с, а не три каста подряд. Корректная связка зафиксирована 1 раз за 13 киллов (Stillwind); Arcane Shot обычно идёт сразу после Aimed Shot, а не в HHA. На одноцелевом бою Hawk 5.75/мин + Arcane 2.30/мин = 8.05 против 9.53 у сима (−15.5% на общем КД); по отдельности Hawk −12%, Arcane −24%. В симе без Hawk Arcane занимает тот же слот (28.5 кастов за 180 с = 9.5/мин), поэтому потеря всего 27.7 DPS (−2.8%), а без Arcane — 17.0 DPS (−1.7%); на Council ястребов нет вообще. Важно: в топовых логах WCL Marksmanship Hawk/HHA почти не используется — Summon Hawk 0 CPM у топ-1 на 9 из 13 боссов и у всех топ-3 на 6 из 13; HHA — ориентир сима, а не топ-мета.
10. **Quick Shots (6150)**: аптайм в среднем 31.5% против 37.9% в симе, проков 1.33/мин против 2.43/мин; на Gharalis и Anara — 0 проков. Это RNG/крит-рейт (зависит от баффов/талантов/гира), не ошибка ротации; но именно этим в основном объясняется дефицит Auto Shot (−12% на одноцелевом бою). Auto Shot — 45% урона игрока в симе на Hyjal-гире.
11. **Seal of Wisdom (Judgement of Wisdom) и мана**: Wisdom возвращает ману при ударах; без него ротация упирается в ману. В 11 из 13 боёв он был на текущей цели 96–100%; на Elder Minderel — 0 проков и 0 маны от Wisdom (дебафф только на аддах, 9%), на Council of Thorns — 79% (метка с 25.6 с). На Minderel Egor выжал 2 Mana Potion + Demonic Rune, но Hawk не активен 128 с; это рейд-проблема, а не ошибка ротации.

---

## 2. Исходные данные и методика

- **WCL-отчёт**: `J7ZAMWnXVdNzQCPq`, Hyjal Summit. Egor Mashina — actor 20. Питомцы: 23 Squirtonite (кот), 24 Hawk (ястреб), 32 Skilled Bonesmith, 117 Mire Runestag, 152 Field Repair Bot 74A.
- **Бои**: 13 киллов — Bandalar, Old Gloomlurker, Gharalis, Kathris, Ancient of Decay, Time-Lost Battalion, Sylvestris, Anara, Elder Minderel, Tracker Stillwind, Council of Thorns, Nythus, The Wild King. Плюс 7 вайпов — они выгружены, но в разбор ротации не входят.
- **Симулятор**: `C:\Games\forever\parse\wowsimcli\wowsimcli.exe` v1.0.181 (старый бинарник v0.1.92 в `C:\Games\backport\sim` не умеет `.siml` и не использовался).
- **Настройки**: приложенный `wowsims.siml` (сохранён в `sim\wowsims.siml`). APL вытащен в `sim\hunter_hyjal.apl.siml`. Базовый сим — 12 500 итераций, варианты — 4 000 итераций.
- **Проблема гира**: приложенный `wowsims.siml` — это **Hunter Raid BiS**-сет, а не гир Egor из логов WCL:
  - Hunter Raid BiS (`sim/wowsims.siml`): Wildstalker's Helm/Spaulders/Breastplate/Gauntlets/Greaves, Locket of Forbidden Love, Omenfur Pelt, Kindred Bands, Moonsplitter Cord, Leggings of Borrowed Flesh, Loop of Lingering Echoes, Gloomrunner's Ring, Blackhand's Breadth, Rune of the Guard Captain, Blackmaw Chopper, **Premier High Warlord's Recurve (1.8 скорости)**;
  - фактический гир в WCL: Black Dragonscale Helm, Mark of Fordring, Bone Golem Shoulders, Phantom Commander Cloak, Dawn Armor, Beastmaster's Bindings, Devilsaur Gauntlets, Ranger's Belt, Devilsaur Leggings, Windreaver Greaves, Don Julio's Band, Gloomrunner's Ring, Heart of Wyrmthalak, Blackhand's Breadth, Beastslayer's Trident, **Bloodseeker (3.3 скорости)**.
  - Поэтому абсолютный DPS приложенного симла (1156.7 ST) несопоставим с логом. Для честного сравнения сделан сим на **фактическом гире из WCL** (`sim\v_hyjal_gear.siml`, 992.6 ST). Гир берётся из событий `combatantinfo` (sourceID 20) в JSON каждого боя — это снапшот экипировки на старте боя; названия предметов — маппинг item ID на ключи базы wowsims. По всем 13 киллам набор одинаков, кроме trinket1: на Gharalis, Kathris и Ancient of Decay надет Seal of the Dawn (13209) вместо Heart of Wyrmthalak (22321); в Hyjal-симе везде Heart of Wyrmthalak. Оговорки: `beastmasters_bindings` (226885) в базе симла маппится на отсутствующий item 22011, поэтому в Hyjal-симе на запястьях оставлены `kindred_bands`; зачарования, патроны, колчан, раса/таланты/профессии взяты из приложенного `wowsims.siml` (ID зачарований из WCL поштучно не сверялись).
- **Допущения сима**: 180 с, один манекен (Raid Target id 31146, 63 лвл, броня 3731, 1 428 900 HP), полный набор рейд-баффов/дебаффов, стояние на 12 ярдах (APL `Shoot spot = 12`), без движения и механик, все цели живы. Поэтому сравнение с логом — по частоте кастов и относительным вариантам, а не по абсолютным цифрам.
- **Таланты**: в WCL spec ID 1485; talentTree не декодировался. Сим считает с талантами из `wowsims.siml` (`50212005001-0053052001523051-3`). Возможное расхождение талантов — ещё одна причина различий в проке Quick Shots и абсолютном DPS.

---

## 3. Эталонная ротация из `wowsims.siml`

**Препул:**
- `-24s` — Track Beasts/Demons/Dragonkin/Elementals/Giants/Humanoids/Undead;
- `-22s` — Hunter's Mark;
- `-20s` — Aspect of the Hawk;
- `-19s` — подойти на 25 ярдов;
- `-3.48s` — начать каст Sniper Shot (чтобы выстрел пришёл на 0.0).

**Приоритет:**
1. `autocast_other_cooldowns` при `current_time >= 5s` (Rapid Fire, Blood Fury, Blackhand's Breadth, Major Frenzy Potion, мана-пот / руны — всё на 5 с);
2. Hunter's Mark, если на цели нет;
3. **Volley** (channel до конца), если целей ≥ 4;
4. **Multi-Shot**, если целей ≥ 2 (или если включён Use Multi-Shot и выключен Use Aimed Shot);
5. **multidot Serpent Sting** до 3 целей, `max_overlap=0ms` (обновление строго после спада/последнего тика, а не до конца);
6. Serpent Sting rank 4, если на цели нет яда (экономия маны);
7. **HHA-связка**: Hawk → Hawk → Arcane с шагом 6 с (Summon Hawk и Arcane Shot делят 6-секундное КД, поэтому это не три каста подряд; если включены и ястребы, и Arcane);
8. иначе Summon Hawk / Arcane Shot по отдельности (то же общее 6-секундное КД);
9. Aimed Shot, если мана не ниже `remaining_time_percent − 20%`;
10. Aimed Shot rank 1 (дешёвый фолбэк);
11. Sniper Shot (самый низкий DPS-приоритет);
12. `Walk in` — поддержание дистанции 12 ярдов без потери Auto Shot.

**Базовый сим на Hyjal-гире (180 с, 1 цель): 992.6 ± 32.3 DPS.**

| Способность | Кастов / 180 с | В минуту |
|---|---:|---:|
| Auto Shot | 73.3 | 24.43 |
| Aimed Shot (в т.ч. rank 1 — 5.6) | 20.4 | 6.80 |
| Serpent Sting | 11.2 | 3.73 |
| Sniper Shot | 10.1 | 3.37 |
| Arcane Shot | 9.1 | 3.03 |
| Summon Hawk | 19.5 | 6.50 |
| Hunter's Mark | 2.0 | 0.67 |
| Rapid Fire | 1.0 | 0.33 |
| Blood Fury | 2.0 | 0.67 |
| Blackhand's Breadth | 1.0 | 0.33 |
| Major Frenzy Potion | 1.0 | 0.33 |
| Demonic Rune | 2.0 | 0.67 |
| Major Mana Potion | 1.0 | 0.33 |
| Aspect of the Hawk | 1.0 (препул) | — |

Arcane Shot и Summon Hawk делят **6-секундное КД** (GCD 1.5 с): в базовом симе 19.5 Hawk + 9.1 Arcane = 28.6 каста за 180 с = **9.53/мин**; в связке HHA касты идут с шагом 6 с (Hawk → Hawk → Arcane), а не три подряд.

Buff-аптайм в симе: Quick Shots (6150) — 68.2 с / 180 (37.9%), 7.3 прока (2.43/мин); Rapid Recuperation (1242512) — 162.7 с (90.4%), 11.3 прока.

**Базовые многоконтурные симы (Hyjal-гир):**
- 2 цели: **1135.9 ± 35.3** (+14.4% к ST). Касты: Multi-Shot 21.9, Serpent 20.9, Aimed 3.7, Arcane 7.9, Hawk 16.7, Sniper 8.0, Auto 70.5, Volley 0.
- 4 цели: **1309.8 ± 39.1** (+32.0% к ST). Касты: Multi-Shot 15.6, Volley 5.0, Serpent 23.7, Aimed 6.8, Arcane 5.6, Hawk 12.2, Sniper 5.6, Auto 60.4.

---

## 4. Фактические результаты по киллам

Средний DPS по 13 киллам: **908.7** (игрок 701.2 + питомцы 207.6). Суммарная длительность 1579 с.

| Босс | Длит., с | DPS | Игрок | Пет | Целей ср/макс | Время 1 / 2–3 / 4 и более целей, с |
|---|---:|---:|---:|---:|---|---|
| Bandalar, Summit Guardian | 101 | 984 | 762 | 222 | 1.8 / 2 | 25 / 77 / 0 |
| Old Gloomlurker | 99 | 833 | 610 | 223 | 2.0 / 2 | 6 / 93 / 0 |
| Gharalis the Abyssal | 82 | 684 | 517 | 167 | 1.3 / 2 | 52 / 30 / 0 |
| Kathris the Haunted | 96 | 1002 | 776 | 227 | 1.6 / 2 | 52 / 45 / 0 |
| Ancient of Decay | 65 | 1050 | 819 | 231 | 1.0 / 1 | 66 / 0 / 0 |
| Time-Lost Battalion | 136 | 711 | 535 | 176 | 2.6 / 5 | 51 / 56 / 29 |
| Sylvestris Dusksong | 140 | 568 | 449 | 119 | 1.9 / 2 | 26 / 114 / 0 |
| Anara Chillwind | 85 | 948 | 717 | 231 | 1.0 / 1 | 85 / 0 / 0 |
| Elder Minderel | 176 | 836 | 642 | 195 | 3.5 / 5 | 9 / 100 / 68 |
| Tracker Stillwind | 111 | 882 | 630 | 252 | 1.0 / 1 | 111 / 0 / 0 |
| Council of Thorns | 123 | 1136 | 961 | 174 | 4.0 / 4 | 0 / 0 / 123 |
| Nythus the Dreambound | 164 | 1204 | 942 | 262 | 1.4 / 2 | 108 / 57 / 0 |
| The Wild King | 202 | 962 | 734 | 228 | 1.8 / 3 | 72 / 130 / 0 |
| **Итого / среднее** | **1579** | **909** | **701** | **208** | | |

**Структура урона (все киллы, DPS / доля):**

| Источник | DPS | Доля |
|---|---:|---:|
| Auto Shot | 281.0 | 30.9% |
| Питомец: Melee (кот + ястреб) | 161.7 | 17.8% |
| Aimed Shot | 127.1 | 14.0% |
| Serpent Sting | 115.9 | 12.8% |
| Sniper Shot | 58.2 | 6.4% |
| Питомец: Claw | 41.3 | 4.5% |
| Multi-Shot | 26.2 | 2.9% |
| Volley | 22.9 | 2.5% |
| Arcane Shot | 20.4 | 2.2% |
| Summon Hawk (dive) | 12.0 | 1.3% |
| Flame Lash (ястреб) | 9.3 | 1.0% |
| Explosive Trap | 7.9 | 0.9% |
| Dark Rune | 6.4 | 0.7% |
| Питомец: Bite | 4.6 | 0.5% |
| Goblin Sapper Charge / Mycosis / Assimilation / Dynamite / Raptor / Immolation / Demonic Rune / Melee | ~22 | ~2.4% |

Вклад ястребов целиком (Melee + dive + Flame Lash): **66.2 DPS (7.3%)**; кот: 162.7 DPS (17.9%). На Council ястребов не было вообще (0 DPS от них).

**Смерти и механики на киллах:**
- Kathris: реальная смерть на 87.4 с (Malady от адда 89), 8.6 с без урона.
- Sylvestris: реальная смерть на 87.1 с (Rain of Arrows / Storm Leap), **53 с мёртв** (до конца боя 140 с), без урона. DPS по времени жизни ~913 против 568 в таблице. Смерти — не ошибка ротации, а недолеченный урон (ошибка хила).
- Ancient of Decay: Feign Death на 25.4 с (не смерть; простой ~1.5 с).
- Смерти на киллах не считаются ошибкой Egor: это недолеченный урон; для Sylvestris и Kathris оценка должна смотреть на игру по времени жизни.
- Time-Lost: Feign Death на 59.9 с (простой ~4.9 с).
- Minderel: 119.9–130.4 с — только Auto Shot (10.5 с без выстрелов/инстантов), затем Cyclonic Winds 130.4–139.7 с (механика, ~9.5 с без действий).
- Time-Lost: 36–44 с — только Auto Shot (≈8 с без выстрелов/инстантов).

---

## 5. Сравнение частоты кастов

### 5.1. Все 13 киллов (взвешенно по времени, 1579 с)

| Способность | Факт (кастов / в мин) | Сим Hyjal-гир (в мин) | Комментарий |
|---|---:|---:|---|
| Auto Shot | 517 / 19.65 | 24.43 | −20% в среднем; на ST −12% |
| Aimed Shot | 149 / 5.66 | 6.80 | на ST 6.90 — совпадает; rank 1 не используется |
| Serpent Sting | 135 / 5.13 | 3.73 | больше из-за мультидота и ранних обновлений |
| Sniper Shot | 68 / 2.58 | 3.37 | −11% на ST |
| Arcane Shot | 49 / 1.86 | 3.03 | −24% на ST; HHA-связка почти не используется |
| Summon Hawk | 94 / 3.57 | 6.50 | −12% на ST; 0 на Council |
| Multi-Shot | 19 / 0.72 | 0 (ST) / 7.3 (2t) | **0 на всех 2-целевых боссах** |
| Volley | 5 / 0.19 | 0 (ST/2t) / 1.67 (4t) | 0 на Council и Minderel |
| Hunter's Mark | 13 / 0.49 | 0.67 | метку также держит Heiwit Xrw; 8 из 13 боёв ≥90% на текущей цели |
| Rapid Fire | 13 / 0.49 | 0.33 | 0 на Gharalis; задержки 5.9–19.4 с |
| Blood Fury | 16 / 0.61 | 0.67 | 0 на Gharalis; 2 на боях ≥136 с |
| Blackhand's Breadth | 12 / 0.46 | 0.33 | 0 на Gharalis |
| Major Frenzy Potion | 11 / 0.42 | 0.33 | 0 на Time-Lost, Minderel, Council |
| Dark Rune + Demonic Rune | 14 / 0.53 | 0.67 | на ST 0.69 — норма |
| Major Mana Potion (Restore Mana) | 5 / 0.19 | 0.33 | |

### 5.2. Чистый одноцелевой бой (Decay + Anara + Stillwind, 261 с): DPS 945 против 992.6 в симе (95%)

| Способность | Факт / мин | Сим / мин | Разница |
|---|---:|---:|---:|
| Auto Shot | 21.39 | 24.43 | −12% |
| Aimed Shot | 6.90 | 6.80 | +1% (все rank 6; в симе 4.93 rank 6 + 1.87 rank 1) |
| Serpent Sting | 4.37 | 3.73 | +17% (ранние обновления) |
| Sniper Shot | 2.99 | 3.37 | −11% |
| Arcane Shot | 2.30 | 3.03 | −24% (общее 6 с КД с Hawk) |
| Summon Hawk | 5.75 | 6.50 | −12% (общее 6 с КД с Arcane) |
| **Hawk + Arcane (общий слот)** | **8.05** | **9.53** | **−15.5%** |
| Rapid Fire / Blood Fury / BH / Frenzy / Dark Rune | 0.69 каждое | 0.33–0.67 | норма (1 каст за бой) |
| Multi-Shot / Volley | 0 | 0 | — |
| Quick Shots (аптайм) | 60 с / 261 с = 23% (Decay 24 с, Anara 0 с, Stillwind 36 с) | 37.9% | 5 проков / 261 с = 1.15/мин против 2.43/мин |
| Rapid Recuperation | 245.8 с / 261 с = 94% | 90.4% | совпадает |

Arcane Shot и Summon Hawk делят **6-секундное КД**: HHA — это Hawk → Hawk → Arcane с шагом 6 с, а не три каста подряд. Суммарно на ST у Egor 8.05 каста/мин против 9.53 у сима (−15.5%); без Hawk сим добирает 28.5 Arcane за 180 с (9.5/мин, тот же слот), поэтому потеря Hawk всего −2.8%.

**Вывод по ST**: ротация выдержана; основные потери — не в приоритете Aimed/Serpent, а в (а) меньшем числе Auto Shot (связано с Quick Shots/крит-рейтом и, возможно, клиппингом), (б) недоборе Hawk/Arcane на общем 6-секундном КД (8.05 против 9.53 каста/мин, −15.5%) и Sniper Shot (−11%), (в) раннем обновлении Serpent (интервалы 10.7–14.5 с вместо 15 с; обновлять только после спада/последнего тика; штраф в симе `st_serpent_overlap2s` — 6.7 DPS, −0.7%), (г) отсутствии rank 1 Aimed как мана-фолбэка (но фактически он кастует полный Aimed с той же частотой — это скорее плюс по урону, чем минус).

### 5.3. Двухцелевые бои (Bandalar, Gloomlurker, Gharalis, Kathris, Sylvestris, Nythus, Wild King; 883 с): DPS 911 против 1135.9 в симе 2t_base (80%)

| Способность | Факт / мин | Сим 2t_base / мин |
|---|---:|---:|
| Auto Shot | 19.57 | 23.50 |
| Aimed Shot | 6.32 | 1.23 |
| Serpent Sting | 4.89 | 6.97 |
| Sniper Shot | 2.58 | 2.67 |
| Arcane Shot | 1.70 | 2.63 |
| Summon Hawk | 3.94 | 5.57 |
| **Multi-Shot** | **0.00** | **7.30** |
| Volley | 0.27 (4 каста: Nythus 3, Wild King 1) | 0 |
| Hunter's Mark | 0.27 | 0.67 |
| Rapid Fire / Blood Fury / BH / Frenzy | 0.48 / 0.54 / 0.41 / 0.54 | 0.33 / 0.67 / 0.33 / 0.33 |

Arcane Shot и Summon Hawk делят 6-секундное КД: на 2 целях суммарно 5.64/мин у Egor против 8.20/мин у сима 2t_base.

Ключевое: **Multi-Shot не нажат ни разу на 7 боссах, где 2 цели были от 30 до 130 с**. Aimed Shot при этом зажат чаще сима (6.32 против 1.23/мин) — то есть на 2 целях продолжалась одноцелевая ротация.

По вариантам сима:
- `2t_base` — 1135.9;
- `2t_no_multishot` (Aimed вместо MS, мультидот остаётся) — 1058.8 (**−77.1, −6.8%**);
- `2t_volley2` (Volley вместо MS на 2 целях) — 1032.0 (**−103.9, −9.1%**);
- `2t_no_ms_no_multidot` (одноцелевая ротация: ни MS, ни второго Serpent) — 977.2 (**−158.7, −14.0%**).

Мультидот:
- Bandalar (2 цели 77 с): Serpent только на боссе, maxConcurrent 1, 7 кастов.
- Gloomlurker (2 цели 93 с): только босс, 7 кастов.
- Gharalis (2 цели 30 с): босс 41.1 с / 3 каста, Kathris 27 с / 2 каста.
- Kathris (2 цели 45 с): только босс, 7 кастов.
- Sylvestris (2 цели 114 с): босс 56 с / 4 каста, Stormwraith 66 с / 5 кастов — мультидот есть.
- Nythus (2 цели 57 с): босс 154.3 с / 12 кастов, Crushing Bramble **5.9 с / 1 каст** из 109 с жизни.
- Wild King (2 цели 130 с): Valdrus 172.5 с / 13 кастов, Wild Spirit 49.7 с / 10 кастов (6 ранних обновлений) из ~125 с.

Hunter's Mark: на Gharalis Egor на 43.8 с перевёл метку с босса на Kathris; на Sylvestris на 30.2 с — с Sylvestris на Stormwraith; на Wild King метка на Valdrus упала на 118.3 с и обновлена только на 156.5 с (38 с без метки). На Nythus метка от Heiwit (32.1 с, refresh 149.4 с) — 132 с из 164 с.

### 5.4. Бои с 3–5 целями (Time-Lost, Minderel, Council; 435 с): DPS 881 против 992.6–1309.8 в симе

| Способность | Факт / мин | Сим 4t_base / мин | Сим 2t_base / мин |
|---|---:|---:|---:|
| Auto Shot | 18.78 | 20.13 | 23.50 |
| Aimed Shot | 3.59 | 2.27 | 1.23 |
| Serpent Sting | 6.07 | 7.90 | 6.97 |
| Sniper Shot | 2.35 | 1.87 | 2.67 |
| Arcane Shot | 1.93 | 1.87 | 2.63 |
| Summon Hawk | 1.52 | 4.07 | 5.57 |
| **Multi-Shot** | **2.62** | **5.20** | **7.30** |
| **Volley** | **0.14** | **1.67** | 0 |
| Hunter's Mark | 1.24 | 0.67 | 0.67 |
| Major Frenzy Potion | 0.00 | 0.33 | 0.33 |

На 3–5 целях Arcane Shot и Hawk также делят 6-секундное КД: 3.45/мин у Egor против 5.94/мин у сима 4t_base.

По боям:
- **Time-Lost Battalion** (136 с; 1 цель 51 с, 2–3 цели 56 с, 4 и более целей 29 с): Multi-Shot 1, Volley 1, HM 5 (ротация меток по 3 боссам), Serpent 11, Aimed 11, Hawk 7, Arcane 2; Track Giants 2 + Track Dragonkin 1 в бою; Major Frenzy Potion 0; Feign Death 59.9 с; провал 36–44 с (только Auto Shot). DPS 711 — худший результат.
- **Elder Minderel** (176 с; 1 цель 9 с, 2–3 цели 100 с, 4 и более целей 68 с): **0 Judgement of Wisdom на боссе (0 проков, 0 маны у Egor)** — мана-голод; Multi-Shot 2, Volley 0, Hawk 4 (Hawk не активен 127.8 с из 176 с!), Aimed 15, Arcane 8, Serpent 16 (356 с суммарно = 2.0 цели в среднем, но босс только 63 с из 176 с), HM 2 (Egor ставит на Huntress Sylandris 6.2 с; босс получает метку от Heiwit только на 84.8 с, Egor обновляет на 100.4 с; итого 91.5 с из 176 с с меткой), Major Frenzy Potion 0, Dark Rune 1, Cyclonic Winds 130.4–139.7 с. DPS 836.
- **Council of Thorns** (123 с; 4 цели весь бой): Multi-Shot 16 (интервалы 6.3–8.4 с, т.е. практически на каждом КД; в симе 4t_base 15.6 кастов/180 с = 5.2/мин, потому что GCD заняты Volley/ястребами/Aimed), Volley 0, Hawk 0, Aimed 0, Arcane 4, Sniper 4, Serpent 17 (228.5 с = 1.86 цели в среднем; Mave 106.2 с, Baelin 60 с, Lady Starsong 47.4 с, Elder Sendariel 15 с), HM 2 (Baelin 2.5 с → Mave 8.9 с; Heiwit ставит Lady Starsong 71.7 с; Sendariel без метки; на Mave метка с 8.9 с), Judgement of Wisdom на Mave с 25.6 с (79%), Explosive Trap 3, Raptor Strike 1, melee 1, Major Frenzy Potion 0, Dark Rune 1. Aspect of the Hawk снялся на 26.3 с и перекастован на 29.0 с. DPS 1136 — лучший фактический, но всё равно 87% от 1309.8 сима 4t.

---

## 6. Варианты симуляций (Hyjal-гир, 4000 итераций)

| Вариант | DPS | Δ к базе | Δ % | Что моделирует |
|---|---:|---:|---:|---|
| `st_base` | 992.6 ± 32.3 | — | — | эталон ST |
| `st_no_hawk` | 964.9 | −27.7 | −2.8% | нет ястребов |
| `st_no_arcane` | 975.6 | −17.0 | −1.7% | нет Arcane |
| `st_no_hawk_arcane` | 867.6 | −125.0 | −12.6% | нет ястребов и Arcane |
| `st_no_sniper` | 948.5 | −44.1 | −4.4% | нет Sniper |
| `st_no_aimed` | 860.6 | −132.0 | −13.3% | нет Aimed |
| `st_no_aimed_hawk` | 832.5 | −160.1 | −16.1% | нет Aimed и ястребов |
| `st_serpent_overlap2s` | 985.9 | −6.7 | −0.7% | обновление Serpent за 2 с до тика |
| `st_no_autocast` | 903.8 | −88.8 | −8.9% | нет пакета кулдаунов/расходников (RF, BF, BH, Frenzy, руны, мана-пот) |
| `2t_base` | 1135.9 ± 35.3 | +143.3 к ST | +14.4% | эталон 2 цели |
| `2t_no_multishot` | 1058.8 | −77.1 | −6.8% | нет Multi-Shot на 2 целях |
| `2t_no_hawk` | 1112.3 | −23.6 | −2.1% | нет ястребов на 2 целях |
| `2t_volley2` | 1032.0 | −103.9 | −9.1% | Volley вместо Multi-Shot на 2 целях |
| `2t_no_ms_no_multidot` | 977.2 | −158.7 | −14.0% | одноцелевая ротация на 2 целях |
| `4t_base` | 1309.8 ± 39.1 | +317.2 к ST | +32.0% | эталон 4 цели |
| `4t_no_volley` | 1286.8 | −23.0 | −1.8% | нет Volley на 4 целях |
| `4t_no_multishot` | 1176.7 | −133.1 | −10.2% | нет Multi-Shot на 4 целях |
| `4t_no_volley_ms` | 1109.5 | −200.3 | −15.3% | нет ни Volley, ни Multi-Shot |
| `4t_no_volley_hawk_aimed` | 1263.6 | −46.2 | −3.5% | нет Volley, ястребов и Aimed (похоже на Council) |

Приложенный гир (для справки, 4000 итераций): `st_base` 1156.7; `st_no_hawk` 1119.4 (−3.2%); `st_no_arcane` 1140.0 (−1.4%); `st_no_hawk_arcane` 1031.5 (−10.8%); `st_no_sniper` 1097.5 (−5.1%); `st_no_aimed` 981.2 (−15.2%); `st_no_aimed_hawk` 942.9 (−18.5%); `st_serpent_overlap2s` 1151.3 (−0.5%); `2t_base` 1291.1; `2t_no_multishot` 1211.4 (−6.2%); `2t_no_hawk` 1263.8 (−2.1%); `4t_base` 1563.9; `4t_no_volley` 1538.5 (−1.6%); `4t_no_multishot` 1384.8 (−11.5%); `4t_no_volley_ms` 1272.4 (−18.6%).

Вывод по вариантам: на **одной цели** основные способности взаимозаменяемы (потеря 10–20% кастов Hawk/Arcane/Sniper даёт ~1–2% DPS), а при **2 и более целях** Multi-Shot и мультидот дают кратно больше, чем микро-оптимизация ST-цикла; на 4 целях отсутствие Volley+ястребов+Aimed стоит ~3.5%, а отсутствие Multi-Shot — 10–15%.

---

## 7. Детальный разбор отклонений

### 7.1. Multi-Shot и Volley
- 19 кастов Multi-Shot за все 20 боёв: Time-Lost — 1, Minderel — 2, Council — 16. На всех 2-целевых киллах — **0**.
- 6 кастов Volley за все 20 боёв: вайп (Kathris) 1, Time-Lost 1, Nythus 3, Wild King 1; на киллах — 5. На Council (4 цели весь бой) — 0, на Minderel (4 и более целей 68 с) — 0, на Time-Lost (4 и более целей 29 с) — 1.
- На Nythus (2 цели 57 с) Volley использовался 3 раза вместо Multi-Shot: `2t_volley2` показывает −9.1% к `2t_base` (и всего +4% к одноцелевой ротации), тогда как Multi-Shot даёт +14.4%.
- На Wild King (2 цели 130 с) — 1 Volley и 0 Multi-Shot; на Bandalar (2 цели 77 с), Gloomlurker (93 с), Kathris (45 с), Sylvestris (114 с) — ни Multi-Shot, ни Volley.

### 7.2. Мультидот Serpent Sting
- Не дотнуты вторые цели: Bandalar (Treant), Gloomlurker (Foglurker), Kathris (адд), Nythus (Crushing Bramble почти всё время). Частично Wild King (Wild Spirit 49.7 с из ~125 с).
- Ранние обновления: интервалы 10.7–14.5 с при длительности 15 с; особенно много на Wild King (10 ранних обновлений из 23 кастов), Stillwind (6 из 9), Gloomlurker (3 из 7), Anara (3 из 6), Sylvestris (4 из 9). Serpent Sting висит 15 с и тикает каждые 3 с; обновлять его нужно только после спада/последнего тика (15 с), а не за 1–4 с до конца — раннее обновление обрезает последний тик. Штраф в симе за `max_overlap=2s` — 6.7 DPS (−0.7%), т.е. это вторично по сравнению с отсутствием мультидота.

### 7.3. Ястребы, HHA и Arcane Shot (общее 6-секундное КД)
- Summon Hawk и Arcane Shot делят **6-секундное КД** (GCD 1.5 с): HHA — это **Hawk → Hawk → Arcane** с шагом 6 с, а не три каста подряд. В симе на ST база 19.5 Hawk + 9.0 Arcane за 180 с = **9.5 каста/мин**; без Hawk Arcane занимает тот же слот — 28.5 Arcane (9.5/мин), поэтому потеря всего 27.7 DPS (−2.8%); без Arcane — 17.0 DPS (−1.7%). У Lone Wolf Improved Arcane Shot 5/5 снижает КД Arcane до 4.5 с: 37.5 Arcane за 180 с (12.5/мин), Hawk нет.
- У Egor на ST: Hawk 5.75/мин + Arcane 2.30/мин = **8.05/мин** против 9.53 у сима (−15.5% на общем КД). По отдельности Hawk −12%, Arcane −24%, но это один слот: Arcane обычно кастуется сразу после Aimed Shot (тот же таймстамп или +0.15–0.4 с), а не в связке с Hawk.
- Summon Hawk на ST: 5.75/мин против 6.5/мин в симе (−12%); на 2 целях 3.94 против 5.57; на 3–5 целях 1.52 против 4.07–5.57. На Council — 0 кастов, Hawk не активен весь бой (123 с); на Minderel — 4 каста, Hawk не активен 128 с из 176 (без Wisdom на боссе); на Time-Lost — 7 кастов, Hawk не активен 43 с из 136.
- Корректная HHA-связка (Hawk → Hawk → Arcane с шагом 6 с) зафиксирована 1 раз за все киллы (Stillwind).
- В симе на ST отсутствие Hawk стоит 27.7 DPS (−2.8%), отсутствие Arcane — 17.0 DPS (−1.7%), а отсутствие обоих — 125 DPS (−12.6%): без одного второй занимает общий 6-секундный слот, без обоих слот простаивает. Поскольку Arcane всё же кастуется (2.3/мин на ST против 3.03), а ястребы — 5.75 против 6.5, фактическая потеря меньше, но на Council (0 ястребов) и Minderel/Time-Lost (мало ястребов) она существеннее.
- **Сравнение с топами WCL**: топы почти не играют через Hawk/HHA — у топ-1 Summon Hawk 0 на 9 из 13 боссов, у всех топ-3 — на 6 из 13. У топов 16/32/3 Hawk 4.8 + Arcane 3.4 = 8.2/мин на общем 6 с КД; у Lone Wolf Hawk 0, Arcane 9.4 CPM за счёт Improved Arcane Shot 5/5 (КД 4.5 с). Их преимущество в Multi-Shot/Volley, Arcane Shot, Auto Shot, Serpent Sting и кулдаунах. Поэтому Hawk/HHA — вторичный sim-ориентир, а не главная причина отставания от топов.

### 7.4. Кулдауны и расходники
- **Gharalis**: нет Rapid Fire, Blood Fury и Blackhand's Breadth вообще (только Major Frenzy Potion на 6.1 с и Dark Rune на 27.7 с). Потеря пакета кулдаунов в симе — 8.9% DPS; на этом бою фактический DPS 684 — второй худший.
- **Time-Lost, Minderel, Council**: нет Major Frenzy Potion (0 кастов).
- Задержки старта кулдаунов относительно 5 с в симе: Bandalar 0.3 с (рано/норм), Time-Lost 2.8 с, Sylvestris 2.3 с, Anara 2.4–5.8 с, Gloomlurker 5.9 с, Council 6.0 с, Kathris 7.7 с, Wild King 8.6 с, Stillwind 11.8–11.9 с, Decay 11.8–12.0 с, Minderel 14.2 с, Nythus 19.4–19.6 с.
- Rapid Fire: 1 каст на бой (на Wild King 2 — бой 202 с), на Gharalis 0. Blood Fury: 1–2 на бой, на Gharalis 0. Blackhand's Breadth: 1 на бой, на Gharalis 0. Dark Rune: 1 на бой на ST (норма), 1–2 на длинных боях; Major Mana Potion: 5 кастов (Time-Lost 1, Minderel 2, Council 1, Wild King 1).

### 7.5. Опенер и Track
- Сим: Track за 24 с, HM за 22 с, Aspect за 20 с, Sniper Shot начат за 3.48 с до пула, кулдауны на 5 с.
- Факт: предкаста Sniper Shot в логах нет; первый Sniper Shot — 1.6 с (Stillwind), 2.8 с (Decay), 3.4 с (Kathris), 4.5 с (Bandalar), 4.7 с (Sylvestris), 5.7 с (Anara), 6.0 с (Gharalis), 7.4 с (Time-Lost), 8.6 с (Wild King), 8.9 с (Gloomlurker), 10.8 с (Nythus), 16.4 с (Council), 16.7 с (Minderel).
- Первый Serpent Sting: 1.0–10.5 с (в симе яд применяется сразу после пула). Первый Aimed Shot: 1.7–14.2 с (Minderel 14.2 с; на Council Aimed Shot не кастовался вообще).
- Track в бою: Time-Lost — Track Giants ×2 + Track Dragonkin ×1; Sylvestris — Track Beasts + Track Humanoids; Minderel — Track Humanoids; Nythus — Track Dragonkin на 4.2 с. Итого 7 лишних GCD; в APL все Track делаются до пула.
- Aspect of the Hawk: в логах отдельный каст только на Council (снялся на 26.3 с, перекастован 29.0 с); на остальных боях, судя по отсутствию событий, висел с препула.

### 7.6. Hunter's Mark
- Метку может вешать любой охотник в рейде; в логе её держат Egor (13 кастов) и Heiwit Xrw (9 кастов плюс препул). Считается наличие дебаффа на текущей цели, а не автор каста. Препул-метки (Bandalar, Kathris, Ancient of Decay, Anara, Stillwind, Wild King и др.) в событиях боя видны только по снятию/обновлению — это учтено.
- Итог: **8 из 13 боёв ≥90%** на текущей цели (Bandalar 97%, Gharalis 100%, Kathris 94%, Ancient of Decay 100%, Time-Lost 95%, Anara 100%, Stillwind 100%, Council 98%). Провалы: Old Gloomlurker 78%, Sylvestris 82%, Elder Minderel 74%, Nythus 80%, Wild King 81%.
- Переводы по текущей цели — не ошибки: Gharalis → Kathris на 43.8 с (рейд переключился на Kathris), Sylvestris → Stormwraith на 30.2 с (Stormwraith — основная цель после 30 с), Minderel → Huntress Sylandris на 6.2 с (Sylandris — цель до 45.5 с). Ошибка — не перевести метку, когда цель сменилась.
- Дыры: Old Gloomlurker 77.7–98.5 с (20.8 с; Heiwit умер на 75.4 с, Egor не перевесил), Nythus 0–32.1 с (32.1 с), Wild King 118.3–156.5 с (38.2 с), Elder Minderel 45.5–84.8 с (39.3 с после Sylandris до перехода на босса) и 0–6.2 с, Sylvestris 91.1–116.1 с (25 с; Egor мёртв с 87.1 с, Heiwit не перевесил до 116.1 с). Мелкие: Bandalar 97.7–101.2 с, Council 0–2.5 с и Baelin 2.5–8.9 с вместо Mave, Time-Lost 117.4–120.2 и 130.9–135.6 с, Kathris 90.7–96.2 с (оба охотника мертвы).
- HM даёт +110 AP всем физическим атакующим в рейде; потеря метки на текущей цели — потеря для рейда.

### 7.7. Seal of Wisdom и мана
- Judgement of Wisdom (дебафф от Seal of Wisdom) возвращает ману при ударах и является основным источником маны; Blessing of Wisdom даёт лишь ~36 маны раз в 5 с. Без Wisdom мана кончается и ротация невозможна.
- В 11 из 13 боёв Wisdom был на текущей цели 96–100% (20–64 прока, 1.2–3.8 тыс. маны у Egor).
- **Elder Minderel**: Wisdom только на аддах (9% боя, Druid of the Talon / Blackthorne Sentinel), на боссе 0 с; у Egor **0 проков и 0 маны от Wisdom**. Он выжал 2 Mana Potion (3504 маны) и Demonic Rune (1077), но этого не хватило: Hawk не активен 128 с, мало Multi-Shot/Volley. Это рейд-проблема (паладин не держал Wisdom на боссе), а не ошибка ротации Egor.
- **Council of Thorns**: Wisdom на Mave с 25.6 с (79%, 20 проков = 1180 маны), первые 25.6 с без Wisdom; Egor дополнительно пил Mana Potion (1852) и Dark Rune (1282).
- Вывод: перед разбором кастов на Minderel и Council сначала проверять Wisdom; без него не хватает маны на Hawk, Multi-Shot и Volley.

### 7.8. Auto Shot и Quick Shots
- Факт: 19.65/мин по всем киллам, 21.39/мин на ST против 24.43/мин в симе (−12% на ST). В симе Hyjal-гира Auto Shot — 44.8% урона игрока (758.6 DPS игрока + ~234 DPS пета = 992.6).
- Quick Shots: 35 проков за 1579 с = 1.33/мин против 2.43/мин в симе; аптайм 31.5% против 37.9%. На Gharalis и Anara — 0 проков; на Minderel 88.5 с (50%), на Time-Lost 63.7 с (47%), на Sylvestris 24 с (17%).
- Часть дефицита Auto Shot объясняется именно аптаймом Quick Shots и крит-рейтом (RNG/баффы/таланты), часть — возможным клиппингом автоатак кастующимися выстрелами и движением на механиках. В симе на 180 с 73.3 автоатаки; на 65 с Decay — 24 (21.4/мин), на 111 с Stillwind — 41 (22.2/мин).

---

## 8. Что чинить в первую очередь

1. **Multi-Shot при 2 и более целях** — нажимать на КД всегда, когда целей ≥ 2; не заменять его Volley на 2 целях. Ожидаемый эффект: +7% на 2-целевых боях (при сохранении мультидота), +14% если сейчас там фактически одноцелевая ротация. Это Bandalar, Gloomlurker, Gharalis, Kathris, Sylvestris, Nythus, Wild King.
2. **Мультидот Serpent Sting на 2–3 цели** (max 3, обновление только после спада/последнего тика, `max_overlap=0ms`): в первую очередь Bandalar, Gloomlurker, Kathris, Nythus (Crushing Bramble), Wild King (Wild Spirit). Даёт ~+8% на 2 целях (разница `2t_no_multishot` 1058.8 и `2t_no_ms_no_multidot` 977.2).
3. **AoE-пакет на 3–5 целях**:
   - Time-Lost (2.6 цели, 4 и более целей 29 с): Multi-Shot на КД, Volley при 4 и более целях, не забывать HM на боссе, не терять 8 с на автоатаках.
   - Minderel (3.5 цели, 4 и более целей 68 с): сначала Wisdom на боссе (0 проков, 0 маны), затем Multi-Shot/Volley, ястребы (не активен 128 с), мультидот; HM на текущей цели.
   - Council (4 цели): попросить Wisdom на Mave с пула (сейчас 79%, первые 25.6 с без него), добавить Volley при 4 и более целях (сейчас 0), ястребов (0) и Aimed Shot в окна без Multi-Shot/Volley; мультидот и Multi-Shot уже близки к симу.
   - Ориентир: `4t_base` 1309.8 против `4t_no_volley_hawk_aimed` 1263.6 (−3.5%) и `4t_no_multishot` 1176.7 (−10.2%).
4. **Кулдауны и расходники**: вынести Rapid Fire / Blood Fury / Blackhand's Breadth / Major Frenzy Potion / Dark Rune на 5 с (или макросом на пул), не пропускать на Gharalis (RF/BF/BH), Time-Lost/Minderel/Council (Frenzy Potion). Пакет кулдаунов в симе = 88.8 DPS (−8.9%).
5. **Опенер**: Track + Aspect до пула; HM — если на цели нет метки (её может повесить другой хант); предкаст Sniper Shot за 3.48 с (макрос/таймер); первый Serpent Sting и Aimed Shot — сразу после пула, а не на 4–10 с. Не кастовать Track в бою (7 лишних GCD).
6. **Seal of Wisdom (Judgement of Wisdom) на цели**: без него мана кончается и урон падает. Elder Minderel — Wisdom только на аддах, 0 проков и 0 маны у Egor (Hawk не активен 128 с); Council of Thorns — 79%, первые 25.6 с без Wisdom. Попросить паладина держать Wisdom на текущей цели. Смерти — не ошибка ротации, а недолеченный урон (ошибка хила).
7. **Hunter's Mark на текущей цели**: метку может держать любой хант (Egor и Heiwit Xrw); важно наличие на цели, а не автор каста. Закрыть дыры: Old Gloomlurker 77.7–98.5 с, Nythus 0–32.1 с, Wild King 118.3–156.5 с, Elder Minderel 45.5–84.8 с, Sylvestris 91.1–116.1 с (Egor мёртв, Heiwit не перевесил). Переводы Gharalis → Kathris, Sylvestris → Stormwraith и Minderel → Sylandris были по текущей цели — не ошибки.
8. **Serpent Sting без ранних обновлений**: обновлять только после спада/последнего тика (15 с), а не за 1–4 с до конца; сейчас интервалы 10.7–14.5 с, на Wild King 10 ранних обновлений. Штраф небольшой (−0.7%), но GCD-ы можно потратить на Multi-Shot/Volley/ястребов.
9. **HHA-связка: Hawk → Hawk → Arcane — ориентир для FF+Hawk**: Summon Hawk и Arcane Shot делят 6-секундное КД, поэтому HHA — это Hawk → Hawk → Arcane с шагом 6 с (2 Hawk + 1 Arcane за 18 с), а не три каста подряд. В FF+Hawk-билде слот должен быть занят: без Hawk сим теряет 2.8% ST (Arcane занимает тот же слот), без Arcane — 1.7%, без обоих — 12.6%. На ST у Egor 5.75 Hawk + 2.30 Arcane = 8.05/мин против 9.53 у сима (−15.5%), причём Arcane чаще идёт после Aimed Shot, а не в HHA. Топы WCL почти не играют через Hawk: 28 из 39 записей — Lone Wolf без Hawk, Summon Hawk 0 у топ-1 на 9 из 13 боссов. В FF+Hawk держи Hawk и HHA как ориентир сима, но не жертвуй Multi-Shot/Volley/Aimed Shot/Auto Shot ради связки; на Council of Thorns сначала верни самих ястребов, а на Elder Minderel сначала попроси Wisdom на боссе: без маны Hawk не активен 128 с и HHA не выполнить.
10. **Auto Shot**: не клиппить автоатаки кастами (Aimed/Sniper) и по возможности держать Quick Shots (крит-рейт/баффы); на ST 21.4 автоатаки/мин против 24.4 в симе.

---

## 8.1. Билд и мета WCL (топы Hyjal Summit)

По 39 топ-записям WCL (топ-3 на каждом из 13 боссов), их `playerDetails` / `combatantinfo` и симу `wowsimcli` (4000 итераций, один APL и полный набор баффов):

- **Таланты:** 28 из 39 записей — **Lone Wolf 5 BM / 43 MM / 3 SV** (без пета и Hawk); 10 — **Focused Fire** (9 — тот же **16 BM / 32 MM / 3 SV Pet + Hawk**, что у Egor: Haylando Asd, Giggidy Goober, Tree Ranger, Rulero Hunterr; 1 — Happiestman Euw 7/41/3); 1 — гибрид Hantur Berru 7/41/3 (Lone Wolf + Focused Fire, без Hawk).
- **Механика и сим:** Lone Wolf даёт **+15% ко всему урону, пока нет активного пета**; Focused Fire 2/2 — **+2% тебе и пету, пока пет активен**. На твоём гире (62 ilvl, 0 T1):
  - **Focused Fire 16/32/3, пет + Hawk:** 992.2 ST / 1135.2 2T / 1310.5 4T.
  - **Focused Fire без пета:** 808.0 ST (−18.6%), 949.7 2T (−16.3%), 1120.6 4T (−14.5%).
  - **Focused Fire без Hawk:** 965.3 ST (−2.7%, Arcane занимает общий 6 с КД), 1112.9 2T (−2.0%), 1296.0 4T (−1.1%).
  - **Focused Fire без пета и Hawk:** 782.6 ST (−21.1%), 925.6 2T (−18.5%), 1105.6 4T (−15.6%).
  - **Lone Wolf 5/43/3 на том же гире:** 944.7 ST (−4.8% к Focused Fire), 1127.6 2T (−0.7%), 1422.1 4T (**+8.5%**); Hawk нет, Improved Arcane Shot 5/5 снижает КД Arcane до 4.5 с.
  - **На топ-гире Haylando Asd (65 ilvl, 2 T1):** Focused Fire 1075.8 ST / 1242.9 2T / 1431.5 4T (+8.4% ST к твоему гиру); Lone Wolf на том же гире 1022.0 ST (−5.0% к FF).
  - **На топ-гире Jennifer Bøwpez (65 ilvl, 3 T1):** Lone Wolf 1028.3 ST / 1250.2 2T / 1578.3 4T — +10.3% к FF Haylando на 4T, −4.4% на ST, паритет на 2T (+0.6%).
  - **Hunter Raid BiS (приложенный сим):** Focused Fire 1155.7 ST (+16.5% к твоему гиру), Lone Wolf 1054.2 ST (−8.8% к Focused Fire на том же гире).
  - Вывод: на 1–2 целях сильнее **Focused Fire**, при 4 и более целях — **Lone Wolf**. Поэтому имеет смысл держать **два спека**: Focused Fire по умолчанию, Lone Wolf при 4 и более целях (Council, Time-Lost, Minderel) и тяжёлом AoE. Топ-логи: средний ranking DPS 9 записей 16/32/3 — 1226.7 против 1162.6 у Lone Wolf; pet-билд берёт #1 на Anara (Giggidy Goober), Minderel (Haylando Asd), Nythus (Rulero Hunterr) и Wild King (Tree Ranger), Lone Wolf — на 9 боссах.
- **Проверка топов: факт против сима (13 боссов, топ-1, 4000 итераций):** WCL-рейтинг считается только по бою с боссом, треш в него не входит. На чистом ST (Decay, Anara, Stillwind) у топ-1 1200 / 1313 / 1059 DPS при доле AoE/бомб 1.0% / 0% / 2.8% — это не паддинг. На боссах с аддами AoE/бомбы дают: Council 52.9%, Bandalar 42.9%, Minderel 22.4%, Gloomlurker 18.9%, Sylvestris 17.3%. Сим на том же гире и билде совпал с фактом у 6 из 13 боссов в пределах ±6%; средний факт 1197 против 1227 у сима. Факт выше сима: Anara +20.1%, Bandalar +12.9%, Decay +12.1% (короткие бои 74–122 с, фулбафы/зелья и AoE/бомбы на Bandalar); сим выше факта: Minderel, Time-Lost, Gharalis, Kathris (в бою фазы одной цели и механики). У топ-1 в среднем 63.7 ilvl и 1.3 T1 против 62 ilvl и 0 T1 у Egor.
- **Гир и статы Egor vs топы:** Egor — 62 ilvl, 506 Agility, 84 Crit, 203 Intellect, 0 предметов Tier 1 (set 2101). Топы 16/32/3 — 64.7 ilvl, 661 Agility, 92 Crit, 245 Intellect, у всех 9 записей 2+ предмета Tier 1. Lone Wolf — 63.4 ilvl, 624 Agility, 101 Crit, 239 Intellect, 7 из 28 записей с 2+ Tier 1. Всего 16 из 39 записей (10 игроков) носят 2+ предмета Tier 1 (3P — 3 записи, 4P — 1). Средний ilvl лука у топов 68.2 против Bloodseeker (63); плечи 66.8 против 62, руки 63.8 против 58, ступни 67.2 против 61, ноги 64.3 против 60. Частые апгрейды: Wildstalker's Spaulders/Gauntlets/Greaves/Legguards, Featherstorm Longbow / Crystalstring Hornbow / Buriza-Do Kyanon, Cutthroat's Signet, Onyxia Tooth Pendant. **Hunter Raid BiS** (из приложенного сима): Wildstalker's Helm / Spaulders / Breastplate / Gauntlets / Greaves, Locket of Forbidden Love, Omenfur Pelt, Kindred Bands, Moonsplitter Cord, Leggings of Borrowed Flesh, Loop of Lingering Echoes, Gloomrunner's Ring, Blackhand's Breadth, Rune of the Guard Captain, Blackmaw Chopper, Premier High Warlord's Recurve.
- **Ротация по билдам (CPM):** Egor vs топы того же 16/32/3 vs Lone Wolf: Auto 19.9 / 28.6 / 24.5; Aimed 5.8 / 5.3 / 3.8; Multi-Shot 0.69 / 1.79 / 3.07; Volley 0.14 / 0.39 / 0.51; Serpent 4.9 / 5.0 / 5.6; Arcane 1.9 / 3.4 / 9.4; Sniper 2.7 / 2.4 / 2.3; Hawk 3.9 / 4.8 / 0. Разница Arcane объясняется билдом и общим КД: Summon Hawk и Arcane Shot делят 6-секундное КД, поэтому в 16/32/3 HHA — это Hawk → Hawk → Arcane с шагом 6 с (не три каста подряд), а Arcane без Hawk занимает тот же слот. Lone Wolf берёт Improved Arcane Shot 5/5 и Efficiency 5/5, не тратит общее 6-секундное КД на Hawk, а Improved Arcane Shot снижает КД Arcane до 4.5 с — отсюда 9.4 CPM Arcane и 0 Hawk. У топов 16/32/3 Hawk 4.8 + Arcane 3.4 = 8.2/мин на общем КД; у Egor 3.9 + 1.9 = 5.8/мин. Egor не должен копировать Arcane-спам Lone Wolf; ему нужно добить Auto Shot, Hawk/HHA, Multi-Shot/Volley.
- **Пет и Hawk:** в 13 киллах пет Egor не умирал; кот даёт 128–204 DPS, Hawk — 28–76 DPS, вместе 15–29% общего DPS. В текущем 16/32/3 убирать пета или Hawk нельзя: без Hawk сим теряет 2.7% на ST (Arcane занимает тот же слот общего 6 с КД), 2.1% на 2 целях и 1.0% на 4 целях; без пета — 18.5% / 16.4% / 14.5%. Нужно добить Hawk: Council — 0 кастов (ошибка для pet-билда), Minderel — 127.8 с без ястребов (4 каста; сначала нужен Wisdom на боссе, иначе маны нет), Time-Lost — 42.8 с, Sylvestris — 59.3 с, Wild King — 60.5 с. В билде Lone Wolf, наоборот, пета и Hawk быть не должно на всех боссах: все 28 Lone Wolf-записей играют с 0 Summon Hawk.
- **Вывод:** билд Egor не «неправильный» — это конкурентоспособный 16/32/3 Pet + Hawk, но он играется без T1-гира (0 предметов против 2+ у всех 9 топов того же билда) и с просадкой по Hawk/HHA (8.05 против 9.53 каста/мин на ST на общем 6 с КД), Auto Shot, Multi-Shot/Volley. Приоритет: гир (Tier 1, лук 70, плечи/руки/ступни/ноги, Agility/Crit/Int) → Hawk/HHA и Multi-Shot/Volley → Auto Shot; второй спек Lone Wolf 5/43/3 держать для 4 и более целей и тяжёлого AoE, но не заменять им Focused Fire на 1–2 целях.

## 8.2. Заметки по боссам

**Типы боссов — обязательно:** **Undead** (Gharalis, Kathris) — надеть **Seal of the Dawn** (+78 AP vs Undead, пассивный тринкет) до пула; **Beast** (Sylvestris) — выпить **Potion of Beast Slaying** за **120 секунд до пула** (+180 AP vs Beasts, 5 мин); **Demon** (Time-Lost Battalion — Vaelorian в Metamorphosis) — **Potion of Demon Slaying** так же за 120 секунд до пула (+180 AP vs Demons, 5 мин). У зелий общий КД 2 мин, поэтому к пулу он уже готов под Major Frenzy Potion.

13 боссов Hyjal Summit; Time-Lost Battalion добавлен по логу Egor (Vaelorian — Demon в Metamorphosis, Basaltus — Giant, Astraea — Dragonkin).

| Босс | Моды / Track | Длительность (заметка / Egor) | Билд | Что делать Hunter |
|---|---|---|---|---|
| Bandalar, Summit Guardian | Humanoid / Forest & Grassland / Mountains · Track Humanoids | 1:40–2:30 / Egor 101 с | Focused Fire / Lone Wolf | 2 цели: Multi-Shot при 2 и более целях, Serpent на 2 цели; Sapper/Dynamite по аддам (Sapper — если подойдёшь на радиус); Major Frenzy Potion на пуле; Volley при 3 и более аддах. |
| Old Gloomlurker | Elemental / Forest & Grassland · Track Elementals | 1:40–2:30 / Egor 99 с | Lone Wolf (топ-3) / Focused Fire ок | 2 цели: Multi-Shot при 2 и более целях, Serpent на 2 цели; Sapper/Dynamite по аддам; Major Frenzy Potion на пуле; не терять Auto Shot. |
| Gharalis the Abyssal | Undead / Forest & Grassland / Dinosaur · Track Undead (+ Track Beasts, если динозавр — Beast) | 1:40–2:30 / Egor 82 с | Lone Wolf (топ-1/2; гибрид #3) | Undead → Seal of the Dawn надеть до пула; если Dinosaur считается Beast — можно Potion of Beast Slaying за 120 с до пула; Sapper на пуле, Dynamite по КД; Major Frenzy Potion на пуле; Multi-Shot/Serpent по аддам; не пропускать Rapid Fire / Blood Fury / Blackhand's Breadth (в логе Egor их не было). |
| Kathris the Haunted | Undead / Forest & Grassland · Track Undead | 1:20–2:30 / Egor 96 с | Lone Wolf (топ-3) | Undead → Seal of the Dawn надеть до пула; Sapper на пуле или в аддов, Dynamite по КД / в аддов; Major Frenzy Potion на пуле; Multi-Shot по аддам. В логе Egor смерть на 87.4 с (Malady от адда) — не прохил, не ошибка ротации. |
| Ancient of Decay | Elemental / Forest & Grassland · Track Elementals | 1:20–2:30 / Egor 65 с | Lone Wolf / Focused Fire (ST сим +5%) | Sapper на пуле, Dynamite по КД; Major Frenzy Potion на пуле; на быстром килле 60–80 с Blackhand's Breadth особенно ценен; чистый ST — держать Aimed/Serpent. |
| Sylvestris Dusksong | Humanoid / Beast / Forest & Grassland / Snow / Mountains · Track Humanoids / Track Beasts | 2:30–3:40 / Egor 140 с | Любой (LW #1/#3, FF #2; разница 1.2 DPS) | Beast → Potion of Beast Slaying за 120 с до пула (мод Beast); Sapper на пуле, Dynamite по КД; Major Frenzy Potion по КД. В логе Egor смерть на 87.1 с (53 с без урона) — не прохил, не ошибка ротации; по времени жизни ~913 DPS. HM на Stormwraith (текущая цель) с 30.2 с — ок, дыра 91.1–116.1 с (Egor мёртв, Heiwit не перевесил). |
| Anara Chillwind | Humanoid / Forest & Grassland / Snow / Mountains · Track Humanoids | 1:30–2:30 / Egor 85 с | Focused Fire (топ-1/2 pet) | Sapper на пуле, Dynamite по КД, Major Frenzy Potion по КД; Multi-Shot при 2 и более целях, Serpent на 2 цели; не забывать Hawk/HHA. |
| Elder Minderel | Humanoid / Forest & Grassland / Snow / Mountains · Track Humanoids | 1:30–2:30 / Egor 176 с | Focused Fire (топ-1) / Lone Wolf (4 и более целей) | Sapper на пуле, когда Huntresses сведены с боссом; Dynamite по КД; Major Frenzy Potion по КД; Multi-Shot и Volley при 4 и более целях. В логе Egor 0 Judgement of Wisdom на боссе (0 проков, 0 маны) — сначала попроси Wisdom на боссе; без маны Hawk не активен 128 с и не хватает на MS/Volley. |
| Tracker Stillwind | Humanoid / Forest & Grassland / Snow / Mountains · Track Humanoids | 2:10–3:20 / Egor 111 с | Lone Wolf (топ-1/2) / Focused Fire (2T паритет) | Sapper на пуле, когда Huntresses сведены с боссом; Dynamite по КД; Major Frenzy Potion по КД; Multi-Shot при 2 и более целях, Serpent на 2 цели; Sniper Shot — предкаст. |
| Council of Thorns | Humanoid / Forest & Grassland · Track Humanoids | 2:10–3:20 / Egor 123 с | Lone Wolf (4 и более целей; сим +8.5%) | 4 цели: Volley при 4 и более целях, Multi-Shot при 2 и более целях, Serpent на 3 цели; Sapper в Treants (если padding) или в боссов; Dynamite по КД; Major Frenzy Potion по КД. Judgement of Wisdom на Mave с 25.6 с (79%) — попроси паладина повесить сразу на пуле. В логе Egor 0 Hawk — для Focused Fire починить, с Lone Wolf проще. |
| Nythus The Dreambound | Humanoid / Forest & Grassland · Track Humanoids | 2:10–3:20 / Egor 164 с | Focused Fire (топ-1/2 pet) | Sapper во время бурст-фазы (burn phase), затем Dynamite по КД; Major Frenzy Potion во время бурст-фазы; Multi-Shot при 2 и более целях, Serpent на Crushing Bramble; HM на боссе с 32.1 с (дыра 0–32.1 с); не терять Hawk. |
| Wild King | Humanoid / Forest & Grassland · Track Humanoids | 3:40–4:40 / Egor 202 с | Focused Fire (топ-1 pet) | Sapper в Treants на корнях; Dynamite по КД; Major Frenzy Potion по КД; Multi-Shot/Serpent на Wild Spirit; в логе Egor метка упала 118.3→156.5 с — обновить; Hawk не активен 61 с. |
| Time-Lost Battalion | Humanoid / Demon (Vaelorian в Metamorphosis) / Giant / Dragonkin · Forest & Grassland / Mountains · Track Humanoids / Giants / Dragonkin | нет в заметках / Egor 136 с | Lone Wolf (топ-3; 4 и более целей) | Demon → Potion of Demon Slaying за 120 с до пула (Vaelorian в Metamorphosis, +180 AP vs Demons, 5 мин); 4 и более целей 29 с; Volley при 4 и более целях, Multi-Shot при 2 и более целях, Serpent на 3 цели; Sapper/Dynamite по аддам; Major Frenzy Potion по КД; Hawk не активен 43 с; в топ-3 WCL — Lone Wolf. |

## 9. Ограничения анализа

- Сравнение абсолютного DPS с симом некорректно: сим на 180 с с полным набором баффов/дебаффов, без движения и механик; фактические бои 65–202 с, с аддами, смертями, Feign Death, Cyclonic Winds, сменой целей и потерями на перемещение. Поэтому в отчёте основной упор — на частоту кастов и варианты сима с одинаковыми условиями.
- Hyjal-сим собран по гиру из WCL, но `beastmasters_bindings` заменён на `kindred_bands` из-за отсутствия item 22011 в базе симла; таланты 16/32/3 взяты из приложенного `wowsims.siml`, Lone Wolf 5/43/3 в симе — билд `5-0053552511523051-3` (5 BM / 43 MM / 3 SV, Imp Arcane Shot 5/5, Efficiency 5/5).
- Реальные рейд-баффы/дебаффы в логе не сверялись поштучно; часть разницы в Quick Shots/Auto Shot может быть из-за них.
- Разбивка целей по времени приблизительная (окно ±3 с по активности урона рейда).
- `Rapid Recuperation` (1242512) в WCL и симе — почти постоянно висящий бафф (~90% в обоих); на ротацию не влияет.
- 7 вайпов выгружены в `wcl\hyjal`, но детально не разбирались.

---

## 10. Файлы в `C:\Games\forever\parse`

- `REPORT.md` — этот отчёт.
- `wowsimcli\wowsimcli.exe`, `wowsimcli\wowsimcli.zip` — CLI v1.0.181.
- `sim\wowsims.siml` — исходный приложенный симл; `sim\hunter_hyjal.apl.siml` — вытащенный APL.
- `sim\hunter_hyjal_sim.json` — базовый сим на приложенном гире (12 500 итераций, 1155.8 DPS); `sim\apl_sim_result.json` — результат `siml sim` с таймлайном.
- `sim\v_hyjal_gear.siml`, `sim\out_hyjal_gear_4k.json` — сим на фактическом гире из WCL (992.6 DPS).
- `sim\variants\` — варианты для приложенного гира (`summary.json`); `sim\variants_hyjal\` — варианты для Hyjal-гира (`summary_hyjal.json`, 19 вариантов); `sim\build_variants\` — варианты билда (пет / Hawk / Lone Wolf, топ-гир и Hunter Raid BiS, `summary_build_variants.json`, 4000 итераций); `sim\upgrade_variants\` — апгрейд-путь по слотам и Tier 1 (`summary_upgrades.json`); `sim\top_sims\` — симы топ-1 на 13 боссах и топ-гира (Jennifer Bøwpez LW / Haylando Asd FF, `summary_top_sims.json`, 4000 итераций).
- `wcl\hyjal\f*.json` — события всех 20 боёв Hyjal (13 киллов + 7 вайпов), `wcl\hyjal\_meta.json` — акторы/способности.
- `wcl\hyjal_analysis.json`, `hyjal_multitarget.json`, `hyjal_details.json`, `hyjal_uptimes.json`, `hyjal_raid_utils.json` — агрегаты по DPS, кастам, целям, ястребам/коту, Serpent, баффам, HM (с препулом) и Seal/Judgement of Wisdom.
- `scripts\fetch_hyjal.js` — выгрузка боёв из WCL (использует `scripts\wcl_token.txt`, токен не публиковать).
- `scripts\analyze_hyjal.js`, `analyze_multitarget.js`, `analyze_details.js`, `analyze_uptimes.js`, `analyze_raid_utils.js` — генерация агрегатов.
- `scripts\run_variants.js`, `run_variants_hyjal.js`, `run_variants_extra.js`, `run_build_variants.js`, `run_upgrade_variants.js`, `run_top_sims.js` — генерация и запуск вариантов симов и топ-билдов.
- `scripts\report.template.html`, `build_report_data.js`, `build_report_html.js`, `serve.js` — шаблон, сборка и локальный сервер интерактивного отчёта.
- `scripts\wcl_token.txt` — секрет WCL, не передавать и не коммитить.
- `wcl\WCL_LOG_ANALYSIS.md`, `wcl\wcl_rotation_report.md` — прежние (не симовые) заметки, оставлены для истории.

**Перезапуск сима вручную:**

```
C:\Games\forever\parse\wowsimcli\wowsimcli.exe sim --infile C:/Games/forever/parse/sim/v_hyjal_gear.siml --outfile C:/Games/forever/parse/sim/out_hyjal_gear_4k.json
```

**Перезапуск анализа логов:**

```
cd C:\Games\forever\parse\scripts
node analyze_hyjal.js
node analyze_multitarget.js
node analyze_details.js
node analyze_uptimes.js
node run_variants_hyjal.js
node run_variants_extra.js
```

---

## Приложение: приложенный гир (`wowsims.siml`) — основные цифры

Базовый ST-сим: **1155.8 ± 35.2** (12 500 итераций); 4000 итераций: **1155.7 ± 35.8**. 2 цели: **1292.0 ± 36.0**; 4 цели: **1562.5 ± 44.2**.
Касты ST (180 с): Auto Shot 143.2, Aimed Shot 25.1, Serpent Sting 11.6, Sniper Shot 10.0, Arcane Shot 9.0, Summon Hawk 19.0, Hunter's Mark 2, Rapid Fire 1, Blood Fury 2, Blackhand's Breadth 1, Major Frenzy Potion 1, Major Mana Potion 1, Demonic Rune 2, Aspect 1.
DPS-разбивка ST: Auto 420, Aimed 187, кот 132.5, Serpent 129.5, Sniper 83.4, Claw 47, Hawk1 44.8, Hawk2 43.2, Arcane 36, Summon Hawk dive 24.5, Bite 3.6, Aimed rank1 2.6, item 12662 9.4.

Этот сим оставлен как референс эталонной ротации из приложенного файла; для сравнения с логом используются Hyjal-варианты выше.
