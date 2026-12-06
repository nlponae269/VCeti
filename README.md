# VCeti 🐙 — соцсеть на GitHub

Соцсеть, которая живёт прямо в репозитории:

- **Посты** — GitHub Issues с меткой `post` (через форму «Новый пост»).
- **Лайки** — Issues с меткой `like` (заголовок `like:<id поста>`).
- **База** — `data/posts.json`, её обновляет GitHub Action `social.yml`.
- **Фронт** — статичный сайт (`index.html`, `app.js`, `style.css`) на GitHub Pages.
- Аватарки и профили берутся из GitHub: `github.com/<логин>.png`.

Никаких серверов и баз данных: всё на GitHub.

## Как это работает

```
Пользователь → форма Issue (post.yml) → Action social.yml
            → scripts/ingest.mjs обновляет data/posts.json
            → commit + push → Pages отдаёт свежую ленту
```

Авторизация — это сам GitHub: чтобы написать пост или лайкнуть, нужен аккаунт.
Автор поста определяется по логину того, кто открыл Issue, его нельзя подделать из формы.

## Настройка (один раз)

1. **Запушить код в `main`** (или поменять `REPO` в `app.js`, если репо другое).
2. **Создать метки** `post` и `like`:
   ```bash
   gh label create post --color 1f883d --description "Пост в ленте" --repo nlponae269/VCeti
   gh label create like --color cf222e --description "Лайк поста" --repo nlponae269/VCeti
   ```
3. **Включить Pages**: Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
4. **Разрешить Actions писать в репо**: Settings → Actions → General → Workflow permissions → *Read and write permissions*.

Готово: лента будет по адресу `https://nlponae269.github.io/VCeti/`.

## Ограничения

- Текст поста до 500 символов.
- Лента обновляется через ~1 минуту после того, как Action отработает.
- Лайки и посты — только через GitHub (без комментариев и подписок пока).
- Параллельные записи выстраиваются в очередь (`concurrency: social-db`).

## Идеи на потом

- Комментарии — тоже Issues/Discussions с меткой `comment`.
- Подписки: `data/follows.json` и лента «только тех, на кого подписан».
- Картинки: прикреплять к Issue, а Action копирует их в `media/`.
