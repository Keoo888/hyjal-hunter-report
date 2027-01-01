<p align="center">
  <img src="docs/logo.svg" alt="Hyjal Hunter Report" width="120">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/World%20of%20Warcraft-3.3.5a-ff8800?style=for-the-badge">
  <img src="https://img.shields.io/badge/Hyjal%20Summit-raid-6f42c1?style=for-the-badge">
  <img src="https://img.shields.io/badge/Warcraft%20Logs-report-3e63dd?style=for-the-badge">
  <img src="https://img.shields.io/badge/wowsimcli-v1.0.181-3dd68c?style=for-the-badge">
  <img src="https://img.shields.io/badge/status-live-brightgreen?style=for-the-badge">
</p>

<h1 align="center">Hyjal Hunter Report</h1>

<p align="center">
  <b>Interactive Hunter performance report for Hyjal Summit in World of Warcraft 3.3.5a — WoW Forever.</b><br>
  <i>Warcraft Logs facts, wowsimcli simulations, WCL top comparisons and a human-readable action plan.</i>
</p>

<p align="center">
  <a href="#english">English</a> ·
  <a href="#russian">Русский</a>
</p>

<p align="center">
  <a href="https://keoo888.github.io/hyjal-hunter-report/reports/">Report generator</a> ·
  <a href="https://keoo888.github.io/hyjal-hunter-report/">Example report</a> ·
  <a href="backend/README.md">Backend docs</a>
</p>

---

<a name="english"></a>
## English

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#local-backend">Local backend</a> ·
  <a href="#credits">Credits</a>
</p>

### About

**Hyjal Hunter Report** turns a Warcraft Logs report from Hyjal Summit in
**World of Warcraft 3.3.5a — WoW Forever** into a self-contained HTML report
for a Hunter. It reads the fights, casts, buffs,
debuffs and combatant info from WCL, runs `wowsimcli` on the player's own gear
and APL, compares the result with the top Hunter / Marksmanship rankings on
Warcraft Logs, and explains what to improve first.

The report is generated automatically from a WCL link via the
[generator page](https://keoo888.github.io/hyjal-hunter-report/reports/) or a
GitHub issue; the backend also runs locally as a small HTTP server and CLI.
Every report is a standalone HTML file: no external scripts, no database.

<a name="features"></a>
### Features

#### Summary

<img src="docs/screenshots/overview.png" alt="Report overview: grade, top fixes, external factors and preparation" width="880" />

A short human summary instead of a wall of numbers: grade and DPS against the
personal simulation, the main fix to make first, a numbered action list with
ability icons, external factors (deaths, raid buffs, Wisdom) and preparation
notes. Boss names link straight to the fight timeline.

#### Bosses and timeline

<img src="docs/screenshots/bosses.png" alt="Boss table and interactive fight timeline" width="880" />

A per-boss table with DPS, targets, grade, rotation notes, trinket and pre-pot
reminders. Clicking a boss opens the interactive timeline with casts, target
phases, cooldowns, Feign Death markers, simulation reference and ghost markers
for missed actions.

#### Top WCL comparison

<img src="docs/screenshots/top.png" alt="Top WCL comparison: you, simulation and top-1 per boss" width="880" />

For every boss: your DPS, the simulation on your gear without mistakes, and the
top-1 WCL result on the same scale. The detail panel shows the top-3 cards, DPS
bars, what differs in casts and cooldowns, cast-per-minute comparison and the
top-10 WCL rankings.

#### Build

<img src="docs/screenshots/build.png" alt="Build comparison: Focused Fire vs Lone Wolf" width="880" />

Focused Fire vs Lone Wolf simulated on your gear for 1 target, 2 targets and
4+ targets; top-3 WCL builds and gear per boss; simulation check of the top-1
build; gear upgrades and Hunter Raid BiS.

#### Preparation

<img src="docs/screenshots/prep.png" alt="Preparation: buffs, enchants, consumables and spend" width="880" />

What was present at the pull, what was used during the raid and what was left
unused: flasks, elixirs, food, weapon buffs, enchants, raid buffs, potions and
runes. Blessing of Might is intentionally not required because the simulation
shows no DPS gain for the Hunter or the pet.

<a name="how-it-works"></a>
### How it works

1. Paste a Warcraft Logs report link into the
   [generator](https://keoo888.github.io/hyjal-hunter-report/reports/) (or open
   a GitHub issue with the report link).
2. The backend resolves the Hunter, downloads the Hyjal Summit kills and parses
   damage, casts, debuffs, buffs, deaths and combatant info.
3. It enriches the report with WCL top rankings, build/gear data and
   `wowsimcli` simulations on the player's gear.
4. A single self-contained HTML report is written to `reports/<slug>/` and
   published on GitHub Pages.

Compatibility: built and tested on **World of Warcraft 3.3.5a — WoW Forever**
(game version 3.3.5a, not 3.3.5; Interface 30300).

The original static Egor Mashina report is still available at the
[repository root](https://keoo888.github.io/hyjal-hunter-report/); new reports
are published under `/reports/`.

<a name="local-backend"></a>
### Local backend

Requires **Node.js 20+** and, for simulations, `wowsimcli` (see
[`backend/README.md`](backend/README.md)).

```bash
node backend/bootstrap-sim.js
node backend/server.js
# open http://127.0.0.1:8787
```

CLI mode:

```bash
node backend/generate.js \
  --url "https://www.warcraftlogs.com/reports/CODE" \
  --player "Hunter Name"
```

Environment variables:

- `WCL_TOKEN` — Warcraft Logs API token or `client_id:client_secret` pairs
  separated by commas/spaces (never commit it).
- `REPORT_DATA_DIR` — cache, simulation cache and local jobs directory.
- `REPORTS_DIR` — output directory for CLI reports.
- `WOWSIMCLI` — path to the `wowsimcli` binary.
- `HOST` — local server bind address (default `127.0.0.1`; set `0.0.0.0` explicitly only if you need network access).
- `MAX_PENDING_JOBS` / `API_RATE_LIMIT` — local queue limit and POST rate limit per minute (defaults: `10` / `20`).
- `WCL_REQUEST_GAP_MS` / `WCL_REQUEST_CONCURRENCY` — WCL pacing (defaults:
  `300` ms, `3` concurrent requests).
- `WCL_FETCH_CONCURRENCY` / `WCL_TOP_BOSS_CONCURRENCY` — parallel fight and
  top-comparison downloads (defaults: `3`).
- `SIM_ITERATIONS` / `SIM_APL_ITERATIONS` — simulation iterations (defaults:
  `2000` / `200`).

Run the backend tests:

```bash
npm test
```

#### Speed and WCL API usage

- Persistent WCL caches for report metadata, fight events, rankings, top-fight
  stats and player details; simulation results are cached by input hash.
- Rankings cache TTL is 6 hours (`WCL_RANKINGS_TTL_MS`); stale rankings are used
  as a fallback when WCL is rate-limited.
- Requests are paced by start time while allowing several in-flight calls, so
  network latency overlaps without increasing request rate.
- Independent fights and bosses are downloaded with bounded concurrency;
  in-flight deduplication prevents duplicate top/player-detail requests.
- Removed the redundant sleep between event pages (pacing already covers it).
- Cache writes are atomic with unique temporary files, and interrupted local
  jobs are marked as errors on server restart.

#### Security notes

- `WCL_TOKEN` is read only from the environment or the GitHub Actions secret and is never written to reports, job files or caches; the `wowsimcli` child process gets a filtered environment without tokens, passwords or keys. `.env*`, `backend/data/` and `backend/bin/` are ignored by git.
- The local server binds to `127.0.0.1` by default (`SERVER_PORT` does not change the bind address). It has no built-in authentication or TLS: do not expose it to the internet without a reverse proxy and auth.
- `POST /api/reports` requires `Content-Type: application/json`, a matching `Origin` when present and a loopback `Host` for the default bind; it also enforces `MAX_PENDING_JOBS` and `API_RATE_LIMIT`. Duplicate active requests for the same hunter and report return the running job.
- WCL data is treated as untrusted: strings are HTML-escaped in reports, inline report JSON escapes `<`, U+2028 and U+2029, responses carry CSP and `nosniff`, and report/fight IDs are validated before use in cache paths.
- `bootstrap-sim.js` verifies the SHA-256 of the downloaded `wowsimcli` binary; `WOWSIMCLI_SKIP_VERIFY=1` is for local debugging only.
- The GitHub Actions workflow uses `secrets.WCL_TOKEN` and passes issue input through environment variables. Any GitHub user can open a report issue by design; monitor Actions/WCL limits or restrict requesters if needed.

<a name="credits"></a>
### Credits

- Warcraft Logs API — report data, rankings and events.
- [wowsimcli](https://github.com/wowsims/forever) — Hunter simulations and APL.
- Report design and backend — **Keoo**.

---

<a name="russian"></a>
## Русский

<p align="center">
  <a href="#возможности">Возможности</a> ·
  <a href="#как-это-работает">Как это работает</a> ·
  <a href="#локальный-backend">Локальный backend</a> ·
  <a href="#благодарности">Благодарности</a>
</p>

### Об отчёте

**Hyjal Hunter Report** превращает отчёт Warcraft Logs с Hyjal Summit в
**World of Warcraft 3.3.5a — WoW Forever** в самостоятельный HTML-отчёт по
охотнику. Backend читает бои, касты, баффы,
дебаффы и combatant info из WCL, запускает `wowsimcli` на гире и APL игрока,
сравнивает результат с топами WCL (Hunter / Marksmanship) и объясняет, что
исправить в первую очередь.

Отчёт собирается автоматически по ссылке WCL через
[страницу генератора](https://keoo888.github.io/hyjal-hunter-report/reports/)
или GitHub issue; backend также работает локально как HTTP-сервер и CLI.
Готовый отчёт — один HTML-файл без внешних скриптов и базы данных.

<a name="возможности"></a>
### Возможности

#### Итог

<img src="docs/screenshots/overview.png" alt="Итог отчёта: оценка, главные исправления, внешние факторы и подготовка" width="880" />

Короткая человеческая сводка вместо стены цифр: оценка и DPS относительно
персонального сима, главное исправление, нумерованный список действий с
иконками способностей, внешние факторы (смерти, рейд-баффы, Wisdom) и заметки
по подготовке. Названия боссов кликабельны и открывают таймлайн боя.

#### Боссы и таймлайн

<img src="docs/screenshots/bosses.png" alt="Таблица боссов и интерактивный таймлайн боя" width="880" />

Таблица по боссам: DPS, цели, оценка, замечания по ротации, тринкет и
пре-пот. Клик по боссу открывает интерактивный таймлайн с кастами, фазами
целей, кулдаунами, маркерами Feign Death, эталоном сима и призраками
пропущенных действий.

#### Топы WCL

<img src="docs/screenshots/top.png" alt="Сравнение с топами WCL: ты, сим и топ-1 на каждом боссе" width="880" />

Для каждого босса: твой DPS, сим на твоём гире без ошибок и топ-1 WCL в одном
масштабе. В разборе ниже — карточки топ-3, полосы DPS, отличия в кастах и
кулдаунах, сравнение каст/мин и топ-10 рейтинга WCL.

#### Билд

<img src="docs/screenshots/build.png" alt="Сравнение билдов Focused Fire и Lone Wolf" width="880" />

Focused Fire против Lone Wolf на твоём гире для 1 цели, 2 целей и 4+ целей;
топ-3 WCL и их гир по боссам; сим-проверка билда топ-1; апгрейды гира и
Hunter Raid BiS.

#### Подготовка

<img src="docs/screenshots/prep.png" alt="Подготовка: баффы, энчанты, расходники и траты" width="880" />

Что было на пуле, что нажато за рейд и что осталось неиспользованным: фляги,
эликсиры, еда, баффы на оружие, энчанты, рейд-баффы, зелья и руны. Blessing of
Might намеренно не требуется: сим показывает отсутствие прироста DPS у
охотника и пета.

<a name="как-это-работает"></a>
### Как это работает

1. Вставь ссылку на отчёт Warcraft Logs в
   [генератор](https://keoo888.github.io/hyjal-hunter-report/reports/) или
   создай GitHub issue со ссылкой на лог.
2. Backend находит охотника, скачивает киллы Hyjal Summit и разбирает урон,
   касты, дебаффы, баффы, смерти и combatant info.
3. Отчёт обогащается топами WCL, билдом/гиром и симами `wowsimcli` на гире
   игрока.
4. Самостоятельный HTML-отчёт складывается в `reports/<slug>/` и публикуется
   на GitHub Pages.

Совместимость: собрано и протестировано на **World of Warcraft 3.3.5a — WoW
Forever** (версия игры 3.3.5a, не 3.3.5; Interface 30300).

Исходный статический отчёт Egor Mashina по-прежнему доступен в
[корне репозитория](https://keoo888.github.io/hyjal-hunter-report/); новые
отчёты публикуются в `/reports/`.

<a name="локальный-backend"></a>
### Локальный backend

Нужен **Node.js 20+**, а для симов — `wowsimcli` (подробнее в
[`backend/README.md`](backend/README.md)).

```bash
node backend/bootstrap-sim.js
node backend/server.js
# открыть http://127.0.0.1:8787
```

CLI:

```bash
node backend/generate.js \
  --url "https://www.warcraftlogs.com/reports/CODE" \
  --player "Имя охотника"
```

Переменные окружения:

- `WCL_TOKEN` — токен Warcraft Logs API или пары `client_id:client_secret`
  через запятую/пробел (не коммитить).
- `REPORT_DATA_DIR` — кэш, кэш симов и локальные задачи.
- `REPORTS_DIR` — папка для отчётов CLI.
- `WOWSIMCLI` — путь к бинарю `wowsimcli`.
- `HOST` — адрес привязки локального сервера (по умолчанию `127.0.0.1`; `0.0.0.0` задавай явно, только если нужен доступ по сети).
- `MAX_PENDING_JOBS` / `API_RATE_LIMIT` — лимит очереди и лимит POST-запросов в минуту (по умолчанию `10` / `20`).
- `WCL_REQUEST_GAP_MS` / `WCL_REQUEST_CONCURRENCY` — темп запросов к WCL
  (по умолчанию `300` мс и `3` одновременных запроса).
- `WCL_FETCH_CONCURRENCY` / `WCL_TOP_BOSS_CONCURRENCY` — параллельная загрузка
  боёв и сравнения с топами (по умолчанию `3`).
- `SIM_ITERATIONS` / `SIM_APL_ITERATIONS` — итерации симов (по умолчанию
  `2000` / `200`).

Запуск тестов backend:

```bash
npm test
```

#### Скорость и расход WCL API

- Постоянные кэши WCL: мета отчёта, события боёв, рейтинги, статистика топов
  и player details; результаты симов кэшируются по хэшу входных данных.
- TTL кэша рейтингов — 6 часов (`WCL_RANKINGS_TTL_MS`); при лимите WCL
  используется устаревший кэш как запасной вариант.
- Запросы пейсятся по времени старта, но несколько запросов могут лететь
  одновременно — сетевая задержка перекрывается без роста частоты запросов.
- Независимые бои и боссы скачиваются с ограниченной параллельностью;
  in-flight дедупликация не даёт дважды запросить топов и player details.
- Убран лишний `sleep` между страницами событий (пейсинг уже выдерживает
  интервал).
- Запись кэша атомарная с уникальными временными файлами; прерванные задачи
  локального сервера помечаются ошибкой при перезапуске.

#### Безопасность

- `WCL_TOKEN` читается только из окружения или секрета GitHub Actions и не попадает в отчёты, файлы задач или кэш; дочерний `wowsimcli` получает очищенное окружение без токенов, паролей и ключей. `.env*`, `backend/data/` и `backend/bin/` игнорируются git.
- Локальный сервер по умолчанию слушает `127.0.0.1` (`SERVER_PORT` не меняет адрес привязки). Встроенной авторизации и HTTPS нет: не выставляй его в интернет без reverse proxy и авторизации.
- `POST /api/reports` требует `Content-Type: application/json`, совпадающий `Origin` (если он есть) и loopback `Host` при привязке по умолчанию; действуют `MAX_PENDING_JOBS` и `API_RATE_LIMIT`. Повторная активная заявка на того же охотника и отчёт возвращает уже идущую задачу.
- Данные WCL считаются недоверенными: строки экранируются в HTML-отчётах, JSON внутри отчёта экранирует `<`, U+2028 и U+2029, ответы получают CSP и `nosniff`, а коды отчётов и id боёв проверяются перед использованием в путях кэша.
- `bootstrap-sim.js` проверяет SHA-256 скачанного `wowsimcli`; `WOWSIMCLI_SKIP_VERIFY=1` — только для локальной отладки.
- Workflow GitHub Actions использует `secrets.WCL_TOKEN` и передаёт ввод issue через переменные окружения. Любой пользователь GitHub может открыть issue-заявку (так задумано); следи за лимитами Actions/WCL или ограничь заявителей при необходимости.

<a name="благодарности"></a>
### Благодарности

- Warcraft Logs API — данные отчётов, рейтинги и события.
- [wowsimcli](https://github.com/wowsims/forever) — симы охотника и APL.
- Дизайн отчёта и backend — **Keoo**.
