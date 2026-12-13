# ApiaryHub — Інтерактивний веб-портал для бджолярів

Курсовий веб-проєкт з дисципліни **«Веб-програмування (HTML, CSS, JavaScript, React, REST API)»**.  
**Виконав:** студент групи КМ-42 **Нагнойний Єгор**.

## Структура репозиторію

* **`/lab-1`** — Ієрархічна структура веб-сайту, схема навігації (`nav_diagram.png`), ескіз головної сторінки (`wireframe_home.png`) та звіт (`Lab_1_Nahnoynyi_Yehor_KM-42.docx`).
* **`/lab-2`** — Семантична розмітка HTML5 та CSS3 (без фреймворків): 4 сторінки, таблиця сортів меду, форми з різними типами полів, списки, SVG-графіка, інтерактивна карта вулика `<map>`, 3 типи позиціонування, Box Model, Flexbox, CSS Grid, ARIA та адаптивність.
* **`/lab-3`** — Клієнтський JavaScript (`app.js`): маніпуляції DOM, події (`blur`, `submit`, `change`), валідація без перезавантаження сторінки, калькулятор сиропу та диспетчеризація функцій події `click` без умовних операторів.
* **`/lab-4`** — React-компоненти, Virtual DOM, AJAX (`fetch` до Open-Meteo API), лоадер блокування інтерфейсу, обробка таймаутів (`AbortController`) та Geolocation API.
* **`/lab-5-6-fullstack`** — Сервер на Node.js + Express, реєстрація/авторизація з хешуванням паролів (`PBKDF2-SHA256`), динамічна зміна теми залежно від часу доби та `cookies`, порційне завантаження коментарів із файлової системи (`data/comments.json`), клієнтський роутинг React SPA та документація **Swagger UI** (`/api-docs`).

## Запуск сервера (Лаб №5–6)
```bash
cd lab-5-6-fullstack
npm install
npm start
```
* Веб-застосунок: `http://localhost:3000`
* Документація REST API (Swagger): `http://localhost:3000/api-docs`
* Тестові дані: `beekeeper@apiaryhub.ua` / `honey2026` або `admin@apiaryhub.ua` / `admin2026`
