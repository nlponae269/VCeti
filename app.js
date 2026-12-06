// VCeti: соцсеть на GitHub.
// Читаем data/posts.json, пишем через GitHub Issues (см. .github/workflows/social.yml).

const REPO = 'nlponae269/VCeti';
const app = document.getElementById('app');

const newPostUrl = `https://github.com/${REPO}/issues/new?template=post.yml`;
document.getElementById('composeBtn').href = newPostUrl;

let state = { posts: [] };

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Превращаем #тег в ссылку на поиск по ленте
function renderText(text) {
  return esc(text).replace(/#(\w{1,50})/g, '<a href="#/tag/$1">#$1</a>');
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'только что';
  if (diff < 3600) return `${Math.floor(diff / 60)} мин назад`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ч назад`;
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function likeUrl(post) {
  const title = encodeURIComponent(`like:${post.id}`);
  return `https://github.com/${REPO}/issues/new?title=${title}&labels=like`;
}

function postCard(post) {
  const author = esc(post.author);
  return `
    <article class="card">
      <div class="post-head">
        <img class="avatar" src="https://github.com/${author}.png?size=80" alt="" loading="lazy" />
        <div>
          <a class="author" href="#/u/${author}">@${author}</a>
          <div class="time">${timeAgo(post.created_at)}</div>
        </div>
      </div>
      <div class="post-text">${renderText(post.text)}</div>
      <div class="actions">
        <a class="like-btn" href="${likeUrl(post)}" target="_blank" rel="noopener">❤️ Лайк</a>
        <span class="like-count">${post.likes.length}</span>
      </div>
    </article>`;
}

function renderFeed(posts, title = null) {
  const header = title ? `<h2>${esc(title)}</h2>` : '';
  if (!posts.length) {
    app.innerHTML = `${header}<div class="empty muted">Пока пусто. Будь первым! ✍️</div>`;
    return;
  }
  app.innerHTML = header + posts.map(postCard).join('');
}

function renderProfile(login) {
  const posts = state.posts.filter((p) => p.author.toLowerCase() === login.toLowerCase());
  const l = esc(login);
  app.innerHTML = `
    <div class="profile-head">
      <img class="avatar" src="https://github.com/${l}.png?size=160" alt="" />
      <div>
        <h2>@${l}</h2>
        <div class="muted">${posts.length} постов · <a href="https://github.com/${l}" target="_blank" rel="noopener">GitHub-профиль ↗</a></div>
      </div>
    </div>`;
  if (!posts.length) {
    app.insertAdjacentHTML('beforeend', '<div class="empty muted">У этого пользователя ещё нет постов.</div>');
    return;
  }
  app.insertAdjacentHTML('beforeend', posts.map(postCard).join(''));
}

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  if (hash.startsWith('/u/')) return renderProfile(decodeURIComponent(hash.slice(3)));
  if (hash.startsWith('/tag/')) {
    const tag = decodeURIComponent(hash.slice(5)).toLowerCase();
    const posts = state.posts.filter((p) => p.text.toLowerCase().includes('#' + tag));
    return renderFeed(posts, `#${tag}`);
  }
  renderFeed(state.posts);
}

async function load() {
  try {
    const res = await fetch(`data/posts.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    // Новые сверху
    state.posts = data.posts.slice().sort((a, b) => b.id - a.id);
  } catch (e) {
    app.innerHTML = `<div class="empty muted">Не удалось загрузить ленту (${esc(e.message)}).</div>`;
    return;
  }
  route();
}

window.addEventListener('hashchange', route);
load();
// Обновляем ленту раз в минуту: новые посты появляются после обработки Action
setInterval(load, 60_000);
