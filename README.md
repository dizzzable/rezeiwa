# Rezeis / Reiwa — rezeiwa.rest

[Документация](https://rezeiwa.rest/docs/) · [Установка](https://rezeiwa.rest/docs/getting-started/installation/) · [Справочник модулей](https://rezeiwa.rest/docs/modules/)

[English documentation](https://rezeiwa.rest/en/docs/) · [Installation](https://rezeiwa.rest/en/docs/getting-started/installation/) · [Module directory](https://rezeiwa.rest/en/docs/modules/)

[Rezeis](https://github.com/dizzzable/rezeis) — панель оператора / operator panel.

[Reiwa](https://github.com/dizzzable/reiwa) — кабинет подписчика и Telegram-бот / subscriber cabinet and Telegram bot.

## Локальная сборка / Local build

Vite 8, React Router 8 (framework mode), Fumadocs 16, Tailwind 4, Node 26.
Корень сайта — `/`, русский без префикса, английский под `/en/`.

```sh
npm ci
npm run dev
```

Проверка статики:

```sh
npm run typecheck
npm run build
npm run check:pages
npm start
```

Для GitHub Pages публикуется только `build/client`. `react-router.config.ts`
собирает адреса из `content/docs` и создаёт HTML, данные переходов и
`/api/search.json`. Не удалять файлы `.data`. Внутренние ссылки React Router
на статьи писать без завершающего слеша: `/docs` запрашивает `docs.data`,
а `/docs/` — `docs/_.data`. При прямом открытии `/docs/` отдаётся HTML.

Статьи добавлять парами `page.mdx` и `page.en.mdx`, обновлять оба `meta.json`.
Для справочника добавлять пару в `content/docs/modules/how-to/` с `moduleGroup`
(имя файла обзора без расширения, например `growth`). Добавить ссылки из
обоих обзоров под соответствующими заголовками, не меняя старые заголовки:
на них ведут ссылки с `#`. В инструкции нужны снимок на языке статьи, поля,
шаги, пример, проверка и предупреждение. Поиск берёт текст из MDX.
Сверять с кодом обоих проектов. Не публиковать внутренние материалы, секреты,
данные пользователей и неподтверждённые результаты боевых интеграций.
Макет — `rezeiwa.pen`, монохром, изображения интерфейса сохраняют свои цвета.
Кнопки GitHub открывают репозитории; пользователь ставит звезду сам.

## Публикация

Workflow рассчитан на отдельный репозиторий с содержимым `docs-site/` в корне.
До публикации проверить домен через GitHub → Settings → Pages (TXT в Cloudflare).
В репозитории выбрать Pages → GitHub Actions и Custom domain `rezeiwa.rest`.
Только после привязки домена и проверки существующих записей настроить DNS
корня в Cloudflare по [инструкции GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
На время проверки использовать DNS only. После выпуска сертификата включить
Enforce HTTPS. Файл CNAME не меняет настройки Pages при публикации через Actions.
