/* OriLing — décor animé du héros et menu superposé. Purement visuel, désactivé si l'utilisateur réduit les animations. */
(() => {
  'use strict';
  const hero = document.querySelector('.hero-band');
  if (hero) {
    const dots = [[12, 18], [28, 78], [46, 12], [58, 66], [72, 30], [88, 72], [38, 42], [94, 22]]
      .map(([x, y], i) => `<i class="dot" style="left:${x}%;top:${y}%;animation-delay:-${i * 0.6}s"></i>`).join('');
    hero.insertAdjacentHTML('afterbegin', `<div class="fx" aria-hidden="true"><i class="blob b1"></i><i class="blob b2"></i><i class="ring r1"></i><i class="ring r2"></i>${dots}
      <svg class="fx-plane" viewBox="0 0 48 48"><path fill="#f4640c" d="M44 6 4 24l15 7 8 13Z"/><path fill="#c94f04" d="M44 6 19 31l8 13Z"/></svg></div>`);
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
