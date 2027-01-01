# Hyjal Summit — разбор охотника Egor Mashina

Интерактивный отчёт: https://keoo888.github.io/hyjal-hunter-report/

- `index.html` — интерактивный отчёт (открывается напрямую)
- `REPORT.md` — полный текстовый отчёт
- `report-data.json` — данные отчёта

Источник: WCL `J7ZAMWnXVdNzQCPq`, wowsimcli v1.0.181.

## Генератор отчётов по любой ссылке WCL

- Страница генератора: https://keoo888.github.io/hyjal-hunter-report/reports/
- Workflow: `.github/workflows/generate-report.yml` — запускается вручную (`Actions → Generate hunter report → Run workflow`) или через issue с ссылкой WCL.
- Workflow собирает отчёт и публикует его в `reports/<slug>/`.
- Исходники backend лежат в `backend/`; локальный запуск — `node backend/server.js`, CLI — `node backend/generate.js --url ... --player ...`.
