// Обрабатывает issue с меткой `post` или `like` и обновляет data/posts.json.
// Запускается из .github/workflows/social.yml. Без внешних зависимостей (Node 20+).
import fs from 'node:fs';

const DB = 'data/posts.json';
const MAX_TEXT = 500;

const {
  ISSUE_BODY = '',
  ISSUE_TITLE = '',
  ISSUE_AUTHOR = '',
  ISSUE_NUMBER = '',
  ISSUE_LABELS = '',
} = process.env;

const labels = ISSUE_LABELS.split(',').map((s) => s.trim());
const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

function fail(msg) {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

// Достаёт значение поля из тела issue-формы: "### Заголовок\n\nзначение\n\n### ..."
function formField(body, heading) {
  const re = new RegExp(`### ${heading}\\s*\\n+([\\s\\S]*?)(?=\\n### |$)`);
  const m = body.match(re);
  const value = m ? m[1].trim() : '';
  return value === '_No response_' ? '' : value;
}

if (!/^[A-Za-z0-9-]{1,39}$/.test(ISSUE_AUTHOR)) fail(`Некорректный логин автора: ${ISSUE_AUTHOR}`);

if (labels.includes('post')) {
  const text = formField(ISSUE_BODY, 'Текст поста');
  if (!text) fail('Пустой текст поста');
  if (text.length > MAX_TEXT) fail(`Текст длиннее ${MAX_TEXT} символов`);

  const id = db.posts.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  db.posts.unshift({ id, author: ISSUE_AUTHOR, text, created_at: now, likes: [] });
  console.log(`✔ Добавлен пост #${id} от ${ISSUE_AUTHOR}`);
} else if (labels.includes('like')) {
  // Заголовок вида "like:12"
  const m = ISSUE_TITLE.match(/like:\s*(\d+)/);
  if (!m) fail(`Не могу найти id поста в заголовке: "${ISSUE_TITLE}"`);
  const post = db.posts.find((p) => p.id === Number(m[1]));
  if (!post) fail(`Поста с id ${m[1]} нет`);
  if (post.likes.includes(ISSUE_AUTHOR)) {
    console.log(`• ${ISSUE_AUTHOR} уже лайкал пост #${post.id}`);
  } else {
    post.likes.push(ISSUE_AUTHOR);
    console.log(`✔ ${ISSUE_AUTHOR} лайкнул пост #${post.id}`);
  }
} else {
  fail('Issue без меток post/like — пропускаю');
}

fs.writeFileSync(DB, JSON.stringify(db, null, 2) + '\n');
