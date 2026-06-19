# Сайт услуги экспертизы РИИ

Статический сайт без библиотек: HTML, CSS и JavaScript.

## Что внутри

- `index.html` — лендинг с семантической HTML-структурой, SEO-метатегами, Open Graph и JSON-LD.
- `styles.css` — адаптивный дизайн, sticky-секции, reveal-анимации, 3D/parallax, draggable carousel.
- `script.js` — меню, reveal, tabs, FAQ, форма, hover-parallax, draggable carousel.
- `assets/logo-full.png` и `assets/logo-icon.png` — логотипы компании.
- `assets/experts/*.webp` — оптимизированные фотографии экспертов.
- `robots.txt` и `sitemap.xml` — шаблоны для индексации.
- `site.webmanifest` — базовый manifest.

## Что заменить перед публикацией

1. Во всех SEO-блоках заменить `https://example.ru/` на реальный домен:
   - `index.html`: canonical, Open Graph, JSON-LD;
   - `robots.txt`: Sitemap;
   - `sitemap.xml`: loc.
2. Заменить тестовые контакты в подвале на реальные телефон и email.
3. Заменить временные имена экспертов на реальные.
4. Проверить актуальность реквизитов и юридических формулировок по ДВЭП.
5. Подключить реальный backend-endpoint для формы заявки.
6. После загрузки сайта проверить страницу в Яндекс Вебмастере: индексирование, robots.txt, sitemap.xml, микроразметка.

## Важное по форме

Форма работает как frontend-прототип: есть валидация, состояния ошибки, отправки и успеха. Реальная отправка на сервер не подключена.
