# Hyjal Hunter Report — backend

Backend собирает отчёт по ссылке на Warcraft Logs (Hyjal Summit): находит охотника, скачивает бои, считает метрики, запускает `wowsimcli` и собирает самостоятельный HTML-отчёт в формате основного отчёта. Если данных нет (сим, топы WCL, билд), на их месте остаётся «-».

## Состав

- `generate.js` — CLI для сборки отчёта и обновления `reports/index.html` / `reports/index.json`.
- `bootstrap-sim.js` — подготовка Linux-версии `wowsimcli` для запуска симуляций.
- `lib/` — WCL GraphQL, анализ боёв, топы, билд и гир, симуляции, рендер HTML, очередь задач.
- `templates/` — шаблон отчёта, иконки и `.siml`-шаблоны для симуляций.
- `public/index.html` — локальная веб-форма для сборки отчёта.
- `server.js` — локальный HTTP-сервер и API.

## Запуск

Нужен Node.js 20+.

```bash
node backend/bootstrap-sim.js
node backend/generate.js --url "https://www.warcraftlogs.com/reports/CODE" --player "Имя охотника"
```

Локальный сервер: `node backend/server.js`, форма — `http://127.0.0.1:8787`.

Готовые отчёты складываются в `reports/<slug>/` и публикуются через GitHub Pages.
