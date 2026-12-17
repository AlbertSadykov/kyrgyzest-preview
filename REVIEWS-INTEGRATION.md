# Kyrgyzest Tours — импорт отзывов

## Google Maps без ключей

1. Откройте chrome://extensions, включите режим разработчика и выберите «Загрузить распакованное расширение». Укажите папку tools/review-collector в проекте.
2. Перейдите на [публичную карточку компании](https://www.google.com/maps?cid=10562401014678227842). Откройте отзывы и прокрутите список до конца. Версия 1.2.0 раскрывает оригиналы и длинные тексты в загруженных карточках при нажатии на значок. Страница управления компанией не подходит.
3. Нажмите на значок Kyrgyzest Tours, проверьте результат и сохраните JSON. Проверяйте имена, переводы, обрезанные тексты и разрешение на публикацию. При необходимости отредактируйте выгрузку до импорта. Файл содержит только название компании и массив reviews с полями id, author, rating (1–5) и text. Если есть аватар или снимки, добавляется поле media со ссылками на публичные изображения. Такой файл можно составить вручную.
4. Из корня проекта выполните в PowerShell команду с фактическим путём к файлу.

~~~powershell
node tools/get-review-media.mjs "$HOME\Downloads\kyrgyzest-reviews.json"
npm.cmd run reviews:import -- reviews-import.json
npm.cmd run build
~~~

5. Проверьте изменения src/data/googleReviews.json и опубликуйте обновлённую сборку обычным способом. Сайт показывает оценки отдельных авторов. Общий рейтинг по неполной выборке не вычисляется.

Можно передать несколько файлов через пробел. Последняя запись с тем же id заменяет предыдущую. Отсутствующие записи остаются в базе. Для удаления отзыва удалите запись из src/data/googleReviews.json и пересоберите сайт. Автоматической синхронизации нет. При изменении разметки Карт проверьте селекторы в tools/review-collector/collect.js. Тесты запускаются командой node --test tools/reviews.test.mjs.

## Tripadvisor

**Самый простой официальный способ — widget для бизнеса:**
1. Откройте ваш профиль https://www.tripadvisor.co.uk/Attraction_Review-g293948-d34449965-Reviews-Kyrgyzest_Tours-Bishkek.html
2. Получите подходящий виджет `Display Reviews` через Tripadvisor Widget Center (https://www.tripadvisor.com/Widgets).
3. Вставьте выданный Tripadvisor HTML/JS **без изменения** в отдельный `TripadvisorWidget` React-компонент, загрузив внешний скрипт в useEffect при монтировании компонента и удаляя слушатели при демонтировании. Лучше подключать виджет на отдельном контейнере, чем вручную встраивать в Swiper — элементы виджета контролирует Tripadvisor.
4. Не создавать самостоятельно скопированные фейковые цитаты или пузыри рейтинга; учитывайте требования логотипа и атрибуции.

Другой способ — официальная Tripadvisor Content API (при соответствующем доступе и соглашении), интегрируется через сервер.

Документы Tripadvisor:
- https://www.tripadvisor.com/business/insights/hotels/resources/display-rating-and-latest-tripadvisor-review-on-website/
- https://www.tripadvisor.com/business/solutions/hotels/content-api
- https://tripadvisor-content-api.readme.io/reference/display-requirements

## В этой сборке

- Вкладка Guest stories использует данные собственного сайта, свайпер удерживается внутри контейнера и не перекрывает заголовки.
- Вкладка Google использует локальный JSON и содержит ссылки на профиль.
- Вкладка Tripadvisor временно скрыта. На сайте доступны Guest Stories и Google Reviews с общей каруселью.
- Логотипы Google и Tripadvisor лежат локально: `public/brands/*.svg`.
- Google Maps SDK и платные API для отзывов не нужны.
