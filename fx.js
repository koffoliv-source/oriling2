/* OriLing — décor animé du héros et menu superposé. Purement visuel, désactivé si l'utilisateur réduit les animations. */
(() => {
  'use strict';
  const hero = document.querySelector('.hero-band');
  if (hero) {
    hero.insertAdjacentHTML('afterbegin', `<div class="fx" aria-hidden="true"><svg class="fx-plane" viewBox="0 0 48 48"><path fill="#f4640c" d="M44 6 4 24l15 7 8 13Z"/><path fill="#c94f04" d="M44 6 19 31l8 13Z"/></svg></div>`);
    const visual = hero.querySelector('.hero-visual-card');
    if (visual) visual.insertAdjacentHTML('beforeend', [['Bonjour !', '8%', '-2%', ''], ['Hello!', '34%', 'auto', 'o'], ['你好', '64%', '-1%', 'c']]
      .map(([t, top, left, c]) => `<span class="fx-bubble ${c}" aria-hidden="true" lang="${t === '你好' ? 'zh-CN' : 'mul'}" style="top:${top};${left === 'auto' ? 'right:-1%' : `left:${left}`}">${t}</span>`).join(''));
  }

  const drawer = document.getElementById('mobile-drawer'), scrim = document.getElementById('drawer-scrim'), toggle = document.getElementById('mobile-toggle-btn');
  if (!drawer || !scrim || !toggle) return;
  const close = () => { drawer.classList.add('hidden'); toggle.setAttribute('aria-expanded', 'false'); };
  const sync = () => {
    const open = !drawer.classList.contains('hidden') && window.innerWidth < 1024;
    scrim.classList.toggle('on', open);
    document.body.classList.toggle('drawer-open', open);
  };
  new MutationObserver(sync).observe(drawer, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', sync);
  scrim.addEventListener('click', close);
  drawer.querySelector('.drawer-close').addEventListener('click', () => { close(); toggle.focus(); });
  drawer.querySelector('.btn-full')?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();

/* Carrousel du héro : une idée à la fois */
(() => {
  'use strict';
  const root = document.querySelector('.hero-band');
  const slides = [...document.querySelectorAll('.hero-band .slide')];
  if (!root || !slides.length) return;
  const dots = root.querySelector('.hc-dots');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null, held = false, startX = null;
  dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="${i + 1} / ${slides.length}"><i></i></button>`).join('');
  const buttons = [...dots.children];
  const show = (n) => {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { const on = i === current; s.classList.toggle('is-on', on); s.inert = !on; s.setAttribute('aria-hidden', String(!on)); });
    buttons.forEach((b, i) => { b.classList.remove('is-on'); if (i === current) { void b.offsetWidth; b.classList.add('is-on'); b.setAttribute('aria-current', 'true'); } else b.removeAttribute('aria-current'); });
    plan();
  };
  const plan = () => {
    clearTimeout(timer);
    root.classList.toggle('paused', held || still);
    if (!held && !still) timer = setTimeout(() => (document.hidden || !root.offsetParent ? plan() : show(current + 1)), 6500);
  };
  const hold = (v) => { held = v; show(current); };
  buttons.forEach((b, i) => b.addEventListener('click', () => show(i)));
  root.querySelectorAll('.hc-arrow').forEach((b) => b.addEventListener('click', () => show(current + Number(b.dataset.dir))));
  root.addEventListener('mouseenter', () => hold(true));
  root.addEventListener('mouseleave', () => hold(false));
  root.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(current + 1); if (e.key === 'ArrowLeft') show(current - 1); });
  root.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', (e) => { if (startX === null) return; const dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1)); }, { passive: true });
  show(0);
})();

/* Menu déroulant : un clic sur une entrée le referme aussitôt */
(() => {
  'use strict';
  document.querySelectorAll('.nav-dropdown').forEach((dd) => {
    const release = () => dd.classList.remove('shut');
    dd.querySelectorAll('.nav-subitem').forEach((item) => item.addEventListener('click', () => {
      dd.classList.add('shut'); dd.classList.remove('open');
      dd.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      item.blur();
    }));
    dd.addEventListener('mouseleave', release);
    const trigger = dd.querySelector('.nav-dropdown-trigger');
    ['pointerdown', 'keydown'].forEach((ev) => trigger?.addEventListener(ev, release));
  });
})();

/* Passeport : identité, bande de lecture et tampons à partir des données de l'appareil */
(() => {
  'use strict';
  const book = document.querySelector('.passport-book');
  if (!book) return;
  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem('oriling_prod_' + k)) || fb; } catch (e) { return fb; } };
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const set = (id, v) => { document.getElementById(id).textContent = v; };
  const paint = () => {
    const user = read('user', null), days = read('days', []), done = read('practice', []), videos = read('videos', []);
    const name = user && user.fullName ? user.fullName : 'Apprenant OriLing';
    const code = String([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000000, 7)).padStart(6, '0');
    const mrz = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '<').padEnd(36, '<').slice(0, 36);
    set('pp-number', `OL-${code}`);
    set('pp-lang', user ? user.language || 'Anglais' : 'À choisir');
    set('pp-goal', (user && user.goal) || 'À définir');
    const score = days.length + done.length;
    set('pp-rank', score >= 20 ? 'Ambassadeur' : score >= 5 ? 'Voyageur' : 'Explorateur');
    set('pp-mrz', `${mrz('P<ORL' + name)}\n${mrz(`OL${code} ORILING ${days.length}J ${done.length}EX`)}`);
    const practised = [...new Set(done.map((k) => k.split('-')[0]))];
    const stamps = [
      ...['Anglais', 'Français', 'Mandarin', 'Allemand', 'Espagnol', 'Portugais', 'Italien', 'Russe'].map((l) => [l, practised.includes(l)]),
      ...[7, 14, 30].map((n) => [`Défi ${n} jours`, days.length >= n]),
      ['Vidéo', videos.length > 0]
    ];
    document.getElementById('pp-stamps').innerHTML = stamps.map(([label, ok]) => `<div class="stamp ${ok ? 'won' : ''}"><strong>${esc(label)}</strong><span>${ok ? 'Validé' : 'À obtenir'}</span></div>`).join('');
  };
  new MutationObserver(paint).observe(document.getElementById('passport-history-list'), { childList: true });
  window.addEventListener('hashchange', paint);
  paint();
})();

/* Symboles de langues animés, reflets au défilement et barre mobile */
(() => {
  'use strict';
  const SPOTS = [[91, 39], [2, 41], [87, 53], [92, 66], [3, 60], [2, 51]];
  const SETS = [['A', 'é', '你', 'ñ', 'Я', '?'], ['ß', 'ç', '好', 'A', '¿', 'é'], ['Я', 'ã', 'A', '语', 'ü', '!']];
  document.querySelectorAll('.hero-band .slide, .view-section .page-header').forEach((host, n) => {
    host.insertAdjacentHTML('beforeend', `<span class="glyphs" aria-hidden="true">${SETS[n % 3].map((g, i) => `<b lang="mul" style="left:${SPOTS[i][0]}%;top:${SPOTS[i][1]}%;animation-delay:-${i * 1.3}s">${g}</b>`).join('')}</span>`);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { threshold: 0.35 });
    document.querySelectorAll('.halo-stats-grid, .pillars-grid .feature-card, .centre-band, .passport-book, .view-section .page-header, .pricing-card').forEach((el) => io.observe(el));
    const lists = ['official-partners-grid', 'community-partners-grid'].map((id) => document.getElementById(id)).filter(Boolean);
    const watch = (g) => g.querySelectorAll('.partner-card').forEach((c) => io.observe(c));
    lists.forEach((g) => { watch(g); new MutationObserver(() => watch(g)).observe(g, { childList: true }); });
  }

  const bar = document.querySelector('.tabbar');
  if (!bar) return;
  const mark = () => {
    const route = location.hash.slice(1) || 'accueil';
    bar.querySelectorAll('[data-tab]').forEach((a) => { const on = a.dataset.tab === route; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  };
  window.addEventListener('hashchange', mark);
  bar.addEventListener('click', () => setTimeout(mark, 0));
  bar.querySelector('#tab-menu').addEventListener('click', (e) => { e.stopPropagation(); document.getElementById('mobile-toggle-btn').click(); });
  mark();
})();
