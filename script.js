/* OriLing — Moteur Multi-Pages (dépend de config.js, layout.js, catalogue.js, challenges.js) */
(() => {
  'use strict';
  const WHATSAPP_URL = 'https://wa.me/22943377431';
  const KEYS = { lang: 'oriling_prod_lang', theme: 'oriling_prod_theme', user: 'oriling_prod_user', orientations: 'oriling_prod_orientations', completedDays: 'oriling_prod_days_v2', completedPractice: 'oriling_prod_practice', videos: 'oriling_prod_videos', history: 'oriling_prod_history', oriQuota: 'oriling_prod_ori_quota', localReviews: 'oriling_prod_local_reviews' };
  const Store = { read(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }, write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const PAGE = document.body.dataset.page || 'accueil';
  const DATA = window.ORILING_DATA || { directory: [], certifications: [] };
  const CONFIG = window.ORILING_CONFIG || {};
  const A = window.OriLingAnalytics || { track() {}, pageView() {} };
  const CHALLENGE_DATA = window.ORILING_CHALLENGES || {};
  const CURR = window.ORILING_CURR || {};
  const I18N = window.ORILING_I18N || { fr: {}, en: {} };
  const publishedSorted = (arr) => (arr || []).map((x, i) => ({ x, i })).filter(({ x }) => x && x.published !== false).sort((a, b) => ((a.x.order ?? 1e6 + a.i) - (b.x.order ?? 1e6 + b.i)) || a.i - b.i).map(({ x }) => x);
  const DIRECTORY_ITEMS = publishedSorted(DATA.directory);
  const OFFICIAL_CERTIFICATIONS = DATA.certifications || [];
  const CONTACT_EMAIL = CONFIG.CONTACT_EMAIL || 'oriling.contact@gmail.com';
  const SCRIPT_URL = String(CONFIG.GOOGLE_SCRIPT_URL || '').trim();

  const esc = (v = '') => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const norm = (s = '') => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:)/i.test(String(u || '').trim()) ? String(u).trim() : '');
  const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
  const logHistory = (l) => { const list = Store.read(KEYS.history, []); list.unshift({ label: l, date: new Date().toLocaleDateString('fr-FR') }); Store.write(KEYS.history, list.slice(0, 20)); };

  const postSheet = async (payload) => {
    if (!SCRIPT_URL) throw new Error('no-url');
    const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || 'failed');
    return out;
  };

  const ROUTE_MAP = { accueil: 'index.html', orientation: 'orientation.html', partenaires: 'centres.html', centres: 'clubs.html', practice: 'pratique.html', challenges: 'challenges.html', coaching: 'offres.html', opportunites: 'opportunites.html', communaute: 'communaute.html', passeport: 'passeport.html', collaborer: 'collaborer.html' };
  window.OriLingGo = (route, anchor) => { const f = ROUTE_MAP[route] || `${route}.html`; window.location.href = anchor ? `${f}#${anchor}` : f; };
  const getChallengeDay = (lang, d) => { const p = CHALLENGE_DATA[lang] || CHALLENGE_DATA.Anglais; return d <= 7 ? { day: d, ...p.days[d - 1] } : { day: d, ...p.tpl(p.themes[d - 8] || p.themes[0], d) }; };

  const state = {
    uiLang: Store.read(KEYS.lang, 'fr'), theme: Store.read(KEYS.theme, 'light'),
    dirCategory: 'all', challengeLang: 'Anglais', challengeDuration: 30, selectedDay: 1,
    videoFile: null, videoUrl: '', miniScores: {}, estLevel: '', reviewRating: 5,
    oriMessages: [{ role: 'assistant', text: 'Bonjour ! Je suis Ori – Votre assistant linguistique. Pose-moi une question sur une langue, une ville (Cotonou, Akpakpa, Calavi, Parakou, Accra…), un club, un défi ou nos tarifs.' }]
  };

  const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animateCounter = (el) => {
    if (!el || el.dataset.counted) return;
    const t = Number(el.dataset.countTo); if (!Number.isFinite(t)) return;
    el.dataset.counted = '1'; const sfx = el.dataset.countSuffix || '';
    if (prefersReducedMotion()) { el.textContent = `${t}${sfx}`; return; }
    const s = performance.now();
    const tick = (n) => { const p = Math.min(1, (n - s) / 850); el.textContent = `${Math.round(t * (1 - Math.pow(1 - p, 3)))}${sfx}`; if (p < 1) requestAnimationFrame(tick); else el.textContent = `${t}${sfx}`; };
    requestAnimationFrame(tick);
  };

  let revealObserver = null;
  const setupScrollReveals = (root = document) => {
    const els = [...root.querySelectorAll('[data-reveal]')]; if (!els.length) return;
    root.querySelectorAll('[data-reveal-group]').forEach((g) => [...g.querySelectorAll(':scope > [data-reveal]')].forEach((c, i) => { c.style.transitionDelay = `${Math.min(i * 60, 300)}ms`; }));
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-revealed')); root.querySelectorAll('[data-count-to]').forEach(animateCounter); return; }
    if (!revealObserver) revealObserver = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('is-revealed'); e.target.querySelectorAll('[data-count-to]').forEach(animateCounter); if (e.target.hasAttribute('data-count-to')) animateCounter(e.target); revealObserver.unobserve(e.target); }), { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
    els.forEach((e) => revealObserver.observe(e));
    root.querySelectorAll('[data-count-to]').forEach((e) => { if (!e.closest('[data-reveal]')) revealObserver.observe(e); });
  };

  const applyTheme = () => {
    const dark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelector('.theme-icon-sun')?.classList.toggle('hidden', dark);
    document.querySelector('.theme-icon-moon')?.classList.toggle('hidden', !dark);
  };

  const isTwinDup = (r) => Boolean(r.sameAs) && DIRECTORY_ITEMS.some((x) => x.id === r.sameAs);
  const uniqueStructures = () => DIRECTORY_ITEMS.filter((r) => !isTwinDup(r));
  const updateAboutStats = () => {
    const en = state.uiLang === 'en', nS = uniqueStructures().length, set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('stat-structures-count', String(nS)); set('halo-structures-count', String(nS));
    const h = document.getElementById('halo-structures-count'); if (h) h.dataset.countTo = String(nS);
    set('club-count', String(DIRECTORY_ITEMS.filter((x) => x.category === 'club').length));
    const lbl = en ? 'Language clubs and cultural spaces listed' : 'Clubs de langues et espaces culturels référencés';
    set('stat-structures-label', lbl); set('halo-structures-label', lbl);
  };

  const applyLang = () => {
    const d = I18N[state.uiLang] || I18N.fr;
    document.documentElement.lang = state.uiLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { const val = d[el.dataset.i18n]; if (val) el.innerHTML = val.includes('OriLing') ? esc(val).replace(/OriLing/g, 'Ori<span class="accent-coral">L</span>ing') : esc(val); });
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.uiLang === state.uiLang));
    updateAboutStats();
  };

  const initImageFallbacks = (root = document) => {
    const svg = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEFCE8"/><stop offset="100%" stop-color="#FFF1F2"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="400" cy="210" r="56" fill="#3730A3"/><polygon points="424,186 408,218 376,234 392,202" fill="#FB7D63"/><text x="400" y="320" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#1E1B4B">OriLing</text></svg>')}`;
    root.querySelectorAll('img[data-fallback]').forEach((img) => img.addEventListener('error', () => { if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = svg; } }));
  };

  const modal = document.getElementById('oriling-modal');
  const openModal = (t, h) => { document.getElementById('modal-heading').innerHTML = t; document.getElementById('modal-content').innerHTML = h; modal.classList.remove('hidden'); };
  const closeModal = () => modal?.classList.add('hidden');

  const compressPhoto = (file) => new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => {
      const img = new Image(); img.onerror = rej;
      img.onload = () => {
        const s = 180, c = document.createElement('canvas'); c.width = s; c.height = s;
        const m = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
        res(c.toDataURL('image/jpeg', 0.8));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });

  const openReportModal = (targetTitle) => {
    openModal('Signaler une information incorrecte', `<form id="rep-form" class="form-stack"><p class="small-muted">Page / Structure : <strong>${esc(targetTitle)}</strong></p><div class="field"><textarea id="rep-desc" rows="3" required placeholder="Correction à apporter…"></textarea></div><label class="consent-row"><input type="checkbox" id="rep-consent" /> <span>Transmettre cette correction à Ori<span class="accent-coral">L</span>ing via WhatsApp.</span></label><div id="rep-fb" class="feedback-box hidden"></div><button type="submit" class="btn btn-accent btn-full">Transmettre sur WhatsApp</button></form>`);
    document.getElementById('rep-form').addEventListener('submit', (e) => {
      e.preventDefault(); const desc = document.getElementById('rep-desc').value.trim(), fb = document.getElementById('rep-fb');
      if (!desc || !document.getElementById('rep-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Décrivez la correction et cochez la case.'; fb.classList.remove('hidden'); return; }
      window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(`Signalement OriLing\nCible : ${targetTitle}\nDétail : ${desc}`)}`, '_blank', 'noopener,noreferrer');
      fb.className = 'feedback-box ok'; fb.textContent = 'Fenêtre WhatsApp ouverte.'; fb.classList.remove('hidden');
    });
  };

  const openProfileModal = () => {
    const u = Store.read(KEYS.user, null); let pendingPhoto = u?.photo || '';
    const av = pendingPhoto ? `<img src="${pendingPhoto}" alt="Aperçu photo" />` : esc((u?.fullName || 'OL').slice(0, 2).toUpperCase());
    openModal(u ? 'Modifier mon profil Ori<span class="accent-coral">L</span>ing' : 'Configurer mon profil', `<form id="au-f" class="form-stack"><div class="photo-upload-wrap"><div class="avatar-circle" id="au-photo-preview">${av}</div><div class="form-stack stack-tight"><label for="au-photo" class="btn btn-outline btn-sm btn-fit">Choisir une photo</label><input type="file" id="au-photo" accept="image/*" class="hidden-file-input" />${pendingPhoto ? '<button type="button" id="au-photo-del" class="link-btn small-muted">Retirer la photo</button>' : '<span class="small-muted">Optionnel (affichée dans votre Passeport)</span>'}</div></div><div class="field"><label for="au-n">Nom et prénom *</label><input id="au-n" required value="${esc(u?.fullName || '')}" /></div><div class="field"><label for="au-e">E-mail *</label><input type="email" id="au-e" required value="${esc(u?.email || '')}" /></div><div class="field"><label for="au-l">Langue prioritaire</label><select id="au-l">${['Anglais', 'Français', 'Mandarin', 'Allemand', 'Espagnol', 'Portugais', 'Italien', 'Russe'].map((l) => `<option ${u?.language === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field"><label for="au-g">Mon objectif</label><select id="au-g">${['', "Étudier à l'étranger", 'Obtenir une bourse', "Travailler à l'international", 'Développer son activité', 'Voyager', "Communiquer avec d'autres pays", 'Apprendre par passion'].map((g) => `<option value="${esc(g)}" ${u?.goal === g ? 'selected' : ''}>${esc(g || 'Non précisé')}</option>`).join('')}</select></div><label class="consent-row"><input type="checkbox" id="au-c" ${u ? 'checked' : ''} /> <span>J’accepte d’enregistrer ce profil auprès d’Ori<span class="accent-coral">L</span>ing et sur cet appareil. *</span></label><div id="au-fb" class="feedback-box hidden"></div><div class="action-row"><button type="submit" id="au-submit" class="btn btn-accent">Enregistrer mon profil</button>${u ? '<button type="button" id="lo-b" class="btn btn-outline btn-sm">Réinitialiser</button>' : ''}</div></form>`);
    document.getElementById('au-photo').addEventListener('change', async (e) => { const f = e.target.files?.[0]; if (!f || !f.type.startsWith('image/')) return; try { pendingPhoto = await compressPhoto(f); document.getElementById('au-photo-preview').innerHTML = `<img src="${pendingPhoto}" alt="Photo" />`; } catch (err) {} });
    document.getElementById('au-photo-del')?.addEventListener('click', () => { pendingPhoto = ''; document.getElementById('au-photo-preview').textContent = (document.getElementById('au-n').value.trim() || 'OL').slice(0, 2).toUpperCase(); });
    document.getElementById('lo-b')?.addEventListener('click', () => { localStorage.removeItem(KEYS.user); closeModal(); if (PAGE === 'passeport') renderPassport(); });
    document.getElementById('au-f').addEventListener('submit', async (e) => {
      e.preventDefault(); const fb = document.getElementById('au-fb'), fullName = document.getElementById('au-n').value.trim(), email = document.getElementById('au-e').value.trim(), language = document.getElementById('au-l').value, goal = document.getElementById('au-g').value;
      if (!fullName || !email || !document.getElementById('au-c').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Remplissez votre nom, votre e-mail et cochez la case.'; fb.classList.remove('hidden'); return; }
      const btn = document.getElementById('au-submit'); btn.disabled = true;
      Store.write(KEYS.user, { fullName, email, language, goal, photo: pendingPhoto }); logHistory(`Profil enregistré (${language})`);
      try { if (SCRIPT_URL) await postSheet({ type: 'profile', fullName, email, language, goal }); } catch (err) {}
      btn.disabled = false; closeModal(); if (PAGE === 'passeport') renderPassport();
    });
  };

  const renderOriMessages = () => {
    const today = new Date().toISOString().slice(0, 10), qObj = Store.read(KEYS.oriQuota, { date: today, count: 0 }), used = qObj.date === today ? qObj.count : 0;
    document.getElementById('assistant-quota').textContent = `${Math.max(0, 10 - used)}/10 échanges restants aujourd’hui`;
    const box = document.getElementById('assistant-messages');
    box.innerHTML = state.oriMessages.map((m) => `<div class="msg ${m.role === 'user' ? 'msg-user' : 'msg-bot'}">${esc(m.text)}</div>`).join('');
    box.scrollTop = box.scrollHeight;
  };

  const buildOriReply = (query) => {
    const q = norm(query), words = q.split(/[^a-z0-9]+/).filter((w) => w.length >= 2), has = (arr) => arr.some((k) => q.includes(k));
    if (/^(bonjour|bonsoir|salut|coucou|hello|hi|hey)\b/.test(q) && words.length <= 3) return 'Bonjour ! Comment puis-je vous aider ? Je peux vous orienter vers un centre, un club (anglais, mandarin, fon…), les défis 7/14/30 jours ou nos tarifs coaching.';
    if (/comment (ca|ça) va|comment vas|how are you/.test(q)) return 'Très bien, merci ! Quelle langue souhaitez-vous apprendre, et dans quelle ville ?';
    if (/\b(merci|thanks)\b/.test(q)) return 'Avec plaisir ! Avez-vous une autre question sur une langue, un club ou un tarif ?';
    if (/horaire|heure|contact|numero|telephone|whatsapp|email|e-mail|joindre/.test(q)) return `Pour les horaires ou toute demande directe, écrivez à l’équipe OriLing sur WhatsApp : ${WHATSAPP_URL}\nE-mail : oriling.contact@gmail.com`;
    const langs = [['anglais', 'Anglais'], ['english', 'Anglais'], ['francais', 'Français'], ['french', 'Français'], ['mandarin', 'Mandarin'], ['chinois', 'Mandarin'], ['allemand', 'Allemand'], ['espagnol', 'Espagnol'], ['portugais', 'Portugais'], ['italien', 'Italien'], ['russe', 'Russe'], ['fon', 'Fon']];
    const cities = [['cotonou', 'Cotonou'], ['akpakpa', 'Akpakpa'], ['calavi', 'Abomey-Calavi'], ['godomey', 'Godomey'], ['porto', 'Porto-Novo'], ['parakou', 'Parakou'], ['accra', 'Accra']];
    const mLang = langs.find(([k]) => q.includes(k))?.[1], mCity = cities.find(([k]) => q.includes(k))?.[1];
    if (has(['centre', 'ecole', 'institut', 'formation', 'trouver un centre', 'inscrire'])) return `OriLing sélectionne pour vous le meilleur centre${mCity ? ` à ${mCity}` : ''}${mLang ? ` en ${mLang}` : ''}.\n👉 Remplissez la fiche sur centres.html.`;
    const hits = DIRECTORY_ITEMS.filter((d) => {
      const hay = norm(`${d.name} ${d.city} ${d.country} ${(d.languages || []).join(' ')} ${d.activities || ''}`);
      if (mCity && mLang) return norm(d.city).includes(norm(mCity)) && (d.languages || []).some((l) => norm(l) === norm(mLang));
      if (mLang) return (d.languages || []).some((l) => norm(l) === norm(mLang));
      if (mCity) return norm(d.city).includes(norm(mCity));
      return words.some((w) => w.length >= 4 && hay.includes(w));
    });
    if ((has(['club', 'espace', 'american', 'kennedy', 'caihong', 'excellence', 'dogbe', 'yee', 'rainbow']) || mCity) && hits.length) return `Voici ce que je trouve :\n${hits.slice(0, 4).map((h) => `• ${h.name} (${h.city}) — ${(h.languages || []).join(', ')}`).join('\n')}\n👉 Voir tous les filtres sur clubs.html.`;
    if (mCity) return `À ${mCity}, remplissez le formulaire « Trouver un centre » (centres.html) pour recevoir votre orientation personnalisée sur WhatsApp.`;
    if (has(['prix', 'tarif', 'cout', 'combien', 'fcfa', 'kit', 'coaching', 'vip', 'chariow', 'payer'])) return 'Nos offres :\n• FREE : 0 FCFA (pratique 8 langues + défis)\n• PRACTICE PLUS : English Immersion Kit (20 000 FCFA) ou French Learning Guide (30 000 FCFA)\n• VIP COACHING : 20 000 FCFA/mois (+ kit 20 000 FCFA obligatoire) ou packs 3 mois (80 000 FCFA) / 6 mois (140 000 FCFA).\n👉 Détails sur offres.html.';
    if (has(['defi', 'challenge', 'speaking', 'video', '7 jour', '14 jour', '30 jour'])) return `Les défis 7, 14 et 30 jours fonctionnent pour toutes les 8 langues${mLang && mLang !== 'Fon' ? ` (dont ${mLang})` : ''} !\n👉 Voir challenges.html.`;
    if (has(['niveau', 'test', 'ef set', 'efset', 'certif', 'ielts', 'toefl', 'delf', 'tcf', 'hsk', 'goethe', 'dele', 'bourse', 'opportunite'])) return 'Retrouvez les portails officiels et le test gratuit EF SET sur opportunites.html.';
    if (has(['passeport', 'photo', 'profil'])) return 'Ajoutez votre photo et suivez vos progrès dans My Language Passport (passeport.html).';
    if (has(['avis', 'temoignage', 'commentaire', 'note'])) return 'Consultez et publiez votre avis directement sur index.html#avis.';
    if (mLang) return mLang === 'Fon' ? 'Le Fon se pratique au Club de langue de la bibliothèque Bénin Excellence (clubs.html).' : `Pratiquez ${mLang} gratuitement sur pratique.html ou via un défi sur challenges.html !`;
    return `Posez une question plus précise ou explorez :\n• centres.html (Trouver un centre)\n• clubs.html (Clubs & Espaces)\n• pratique.html (8 langues)\n• WhatsApp : ${WHATSAPP_URL}`;
  };

  const renderReviews = (reviews) => {
    const grid = document.getElementById('reviews-grid'); if (!grid) return;
    grid.innerHTML = reviews.length ? reviews.map((r) => `<article class="review-card"><div><div class="review-stars" aria-label="${r.rating}/5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div><p class="review-quote">« ${esc(r.message)} »</p></div><div class="review-author"><div class="review-avatar-dot">${esc(r.name.slice(0, 2).toUpperCase())}</div><div><strong>${esc(r.name)}</strong><div class="small-muted">${esc([r.role, r.date].filter(Boolean).join(' • '))}</div></div></div></article>`).join('') : '<div class="soft-box">Soyez la première personne à partager votre avis sur OriLing !</div>';
  };

  const initAccueil = async () => {
    const grid = document.getElementById('reviews-grid');
    if (grid && SCRIPT_URL) {
      try { const res = await fetch(`${SCRIPT_URL}?t=${Date.now()}`); const out = await res.json(); if (out.ok && Array.isArray(out.reviews)) { Store.write(KEYS.localReviews, out.reviews); renderReviews(out.reviews); } }
      catch (e) { renderReviews(Store.read(KEYS.localReviews, [])); }
    } else if (grid) renderReviews(Store.read(KEYS.localReviews, []));
    document.querySelectorAll('.star-btn').forEach((b) => b.addEventListener('click', () => { state.reviewRating = Number(b.dataset.rate); document.querySelectorAll('.star-btn').forEach((x) => x.classList.toggle('active', Number(x.dataset.rate) <= state.reviewRating)); }));
    document.getElementById('review-form')?.addEventListener('submit', async (e) => {
      e.preventDefault(); if (document.getElementById('rev-honey')?.value) return;
      const name = document.getElementById('rev-name').value.trim(), role = document.getElementById('rev-role').value.trim(), message = document.getElementById('rev-message').value.trim(), fb = document.getElementById('rev-feedback');
      const show = (c, m) => { fb.className = `feedback-box ${c}`; fb.textContent = m; fb.classList.remove('hidden'); };
      if (!name || !message) return show('err', 'Indiquez votre nom et votre avis.');
      if (!document.getElementById('rev-consent').checked) return show('err', 'Cochez la case pour publier votre avis.');
      const btn = document.getElementById('rev-submit'); btn.disabled = true; show('ok', 'Publication en cours…');
      try {
        await postSheet({ type: 'review', name, role, rating: state.reviewRating, message });
        const cur = Store.read(KEYS.localReviews, []); cur.unshift({ name, role, rating: state.reviewRating, message, date: new Date().toLocaleDateString('fr-FR') });
        Store.write(KEYS.localReviews, cur.slice(0, 30)); renderReviews(cur); e.target.reset(); state.reviewRating = 5;
        document.querySelectorAll('.star-btn').forEach((x) => x.classList.add('active')); show('ok', 'Merci ! Votre avis est publié sur OriLing.');
      } catch (err) { show('err', 'Impossible de publier pour le moment.'); } finally { btn.disabled = false; }
    });
  };

  const initOrientation = () => {
    const t = new URLSearchParams(window.location.search).get('target');
    if (t) document.getElementById('ori-availability').value = `Orientation souhaitée vers : ${t}`;
    document.getElementById('ori-level').addEventListener('change', () => {
      const box = document.getElementById('ori-minitest-box');
      if (document.getElementById('ori-level').value !== 'Non déterminé') { box.classList.add('hidden'); return; }
      const qs = ['1. Peux-tu te présenter simplement ?', '2. Comprends-tu un message simple ?', '3. Peux-tu parler de ton activité ?', '4. Peux-tu rédiger un court e-mail ?', '5. Peux-tu suivre une réunion ?'];
      const draw = () => {
        box.innerHTML = `<strong>Auto-évaluation (5 questions)</strong>${qs.map((q, i) => `<div class="mt-xs"><div>${q}</div><div class="action-row">${[['Non', 0], ['Un peu', 1], ['Oui', 2]].map(([l, s]) => `<button type="button" class="btn btn-sm ${state.miniScores[i] === s ? 'btn-primary' : 'btn-outline'} mq" data-q="${i}" data-s="${s}">${l}</button>`).join('')}</div></div>`).join('')}<div class="small-muted mt-xs">${state.estLevel ? `Estimation : <strong>${esc(state.estLevel)}</strong>` : ''}</div>`;
        box.querySelectorAll('.mq').forEach((b) => b.addEventListener('click', () => { state.miniScores[b.dataset.q] = Number(b.dataset.s); const tot = Object.values(state.miniScores).reduce((a, v) => a + v, 0); state.estLevel = tot >= 8 ? 'Avancé (auto-évalué)' : tot >= 4 ? 'Intermédiaire (auto-évalué)' : 'Débutant (auto-évalué)'; draw(); }));
      };
      draw(); box.classList.remove('hidden');
    });
    document.getElementById('orientation-form').addEventListener('submit', (e) => {
      e.preventDefault(); const fb = document.getElementById('ori-feedback'), tv = document.getElementById('ori-type').value, tl = { centre: 'Centre linguistique', club: 'Club de langues', espace: 'Espace culturel' }[tv] || '';
      const name = document.getElementById('ori-name').value.trim(), email = document.getElementById('ori-email').value.trim(), wa = document.getElementById('ori-whatsapp').value.trim(), loc = document.getElementById('ori-location').value.trim(), lang = document.getElementById('ori-language').value, goal = document.getElementById('ori-goal').value, format = document.getElementById('ori-format').value, budget = document.getElementById('ori-budget').value, avail = document.getElementById('ori-availability').value.trim(), lr = document.getElementById('ori-level').value, level = lr === 'Non déterminé' && state.estLevel ? state.estLevel : lr;
      if (!name || !email || !wa || !loc || !lang || !goal) { fb.className = 'feedback-box err'; fb.textContent = 'Merci de remplir tous les champs obligatoires (*).'; fb.classList.remove('hidden'); return; }
      if (!document.getElementById('ori-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Cochez la case d’envoi avant de continuer.'; fb.classList.remove('hidden'); return; }
      const list = Store.read(KEYS.orientations, []); list.unshift({ name, lang, goal, loc, level, createdAt: new Date().toISOString() }); Store.write(KEYS.orientations, list); logHistory(`Orientation (${lang} — ${goal})`);
      const waHref = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, voici ma demande d'orientation :\n- Nom : ${name}\n- Email : ${email}\n- WhatsApp : ${wa}\n- Lieu : ${loc}\n- Langue : ${lang}\n- Objectif : ${goal}\n- Niveau : ${level}\n- Format : ${format}\n- Budget : ${budget}${tl ? `\n- Type : ${tl}` : ''}${avail ? `\n- Précision : ${avail}` : ''}`)}`;
      window.open(waHref, '_blank', 'noopener,noreferrer');
      fb.className = 'feedback-box ok'; fb.innerHTML = `Message préparé. <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-link">Envoyer sur WhatsApp</a>.`; fb.classList.remove('hidden');
      A.track('orientation_request_prepared', { language: lang, goal, structure_type: tv || 'indifferent' });
      const out = document.getElementById('ori-pathway-output');
      out.className = 'card-surface decor-gradient'; out.innerHTML = `<h3>Récapitulatif Ori<span class="accent-coral">L</span>ing</h3><p><strong>Langue :</strong> ${esc(lang)} • <strong>Objectif :</strong> ${esc(goal)} • <strong>Niveau :</strong> ${esc(level)}</p><div class="action-row"><a href="clubs.html" class="btn btn-outline btn-sm">Voir les clubs</a><button type="button" class="btn btn-primary btn-sm" id="ori-print-btn">Imprimer / PDF</button><a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">Ouvrir WhatsApp</a></div>`; out.classList.remove('hidden');
      document.getElementById('ori-print-btn').addEventListener('click', () => window.print());
    });
  };

  const initCentres = () => {
    const c = new URLSearchParams(window.location.search).get('city');
    if (c) { const r = document.querySelector(`input[name="cf-city"][value="${c}"]`); if (r) { r.checked = true; document.getElementById('cf-title').textContent = `Trouvez votre centre linguistique à ${r.value}, ${r.value === 'Accra' ? 'Ghana' : 'Bénin'}`; } }
    document.querySelectorAll('input[name="cf-city"]').forEach((r) => r.addEventListener('change', () => { document.getElementById('cf-title').textContent = `Trouvez votre centre linguistique à ${r.value}, ${r.value === 'Accra' ? 'Ghana' : 'Bénin'}`; }));
    document.getElementById('centre-form').addEventListener('submit', (e) => {
      e.preventDefault(); const v = (id) => document.getElementById(id).value.trim() || '-', d = new Date(), ref = `OL-${d.toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`, cc = document.querySelector('input[name="cf-city"]:checked');
      if (!cc) return;
      const url = `${WHATSAPP_URL}?text=${encodeURIComponent(['*FICHE D’ORIENTATION ORILING*', `Réf : ${ref}`, `Date : ${d.toLocaleDateString('fr-FR')}`, '', '*Contact*', `Nom : ${v('cf-name')}`, `WhatsApp : ${v('cf-phone')}`, `Ville : ${cc.value}`, `Quartier : ${v('cf-area')}`, '', '*Projet*', `Langue : ${v('cf-lang')}`, `Objectif : ${v('cf-goal')}`, `Niveau : ${v('cf-level')}`, `Pour : ${v('cf-who')}`, '', '*Organisation*', `Début : ${v('cf-start')}`, `Disponibilités : ${v('cf-time')}`, `Budget : ${v('cf-budget')}`].join('\n'))}`;
      document.getElementById('cf-link').href = url; document.getElementById('cf-done').classList.remove('hidden'); window.open(url, '_blank', 'noopener,noreferrer');
    });
  };

  const initClubs = () => {
    const MODE_LABELS = { presentiel: 'Présentiel', en_ligne: 'En ligne', hybride: 'Hybride' }, SOC = { facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', youtube: 'YouTube', tiktok: 'TikTok', linkedin: 'LinkedIn', x: 'X', autre: 'Autre lien' }, showC = CONFIG.SHOW_CLUB_CONTACTS !== false;
    const trk = (ev, it, ex) => `data-track="${ev}" data-t-structure-id="${esc(it.id)}" data-t-structure-name="${esc(it.name)}"${ex ? ` data-t-method="${ex}"` : ''}`;
    const modesOf = (it) => { const m = [...(it.modalities || [])]; if (it.modality && !m.includes(it.modality)) m.push(it.modality); return m; };
    const cBtns = (it) => (!showC ? '' : `${it.phone ? `<a href="tel:${esc(String(it.phone).replace(/\s+/g, ''))}" class="btn btn-outline btn-sm" ${trk('structure_contact_click', it, 'phone')}>Appeler</a>` : ''}${it.email ? `<a href="mailto:${esc(it.email)}" class="btn btn-outline btn-sm" ${trk('structure_contact_click', it, 'email')}>E-mail</a>` : ''}${safeUrl(it.website) ? `<a href="${esc(safeUrl(it.website))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" ${trk('structure_contact_click', it, 'website')}>Site / page</a>` : ''}${Object.entries(it.social || {}).filter(([, u]) => safeUrl(u)).map(([k, u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">${esc(SOC[k] || k)}</a>`).join('')}`);
    const catL = (it) => (it.category === 'club' ? 'Club de langues' : 'Espace culturel & institutionnel'), oriL = (it) => (it.category === 'club' ? 'Être orienté vers ce club' : 'Être orienté vers cet espace');
    const fill = (id, vals, fst) => { const el = document.getElementById(id); if (!el) return; const p = el.value; el.innerHTML = `<option value="">${esc(fst)}</option>${vals.map((v) => `<option>${esc(v)}</option>`).join('')}`; if (vals.includes(p)) el.value = p; };
    const ACT_KW = [['pratique', 'Pratique orale'], ['debat', 'Débats'], ['excursion', 'Excursions'], ['echange', 'Échanges'], ['challenge', 'Challenges'], ['cultur', 'Activités culturelles']];
    const tags = (it) => (Array.isArray(it.activityTags) && it.activityTags.length ? it.activityTags : ACT_KW.filter(([k]) => norm(it.activities || '').includes(k)).map(([, l]) => l));
    const openStruct = (it) => {
      A.track('structure_view', { structure_id: it.id, structure_name: it.name, category: it.category, city: it.city });
      const rows = [['Catégorie', catL(it)], ['Localisation', [it.city, it.country].filter(Boolean).join(', ')], ['Adresse', it.address], ['Langues', (it.languages || []).join(', ')], ['Activités', it.activities], ['Public', it.audience], ['Adhésion', it.membership], ['Horaires', it.schedule], ['Devise', it.motto], ['Téléphone', showC && it.phone], ['E-mail', showC && it.email]].filter(([, v]) => Boolean(v));
      openModal(esc(it.name), `<div class="form-stack"><div class="neutral-visual-banner"><span>${esc(catL(it))}</span><span class="badge badge-indigo">${esc(it.city)}</span></div><p>${esc(it.presentation)}</p><div class="soft-box"><ul class="clean-list">${rows.map(([k, v]) => `<li><strong>${esc(k)} :</strong> ${esc(v)}</li>`).join('')}</ul></div><div class="action-row">${cBtns(it)}<a href="orientation.html?target=${encodeURIComponent(it.name)}" class="btn btn-accent btn-sm">${esc(oriL(it))}</a><button type="button" class="btn btn-outline btn-sm" id="modal-item-report">Signaler une erreur</button></div></div>`);
      document.getElementById('modal-item-report').addEventListener('click', () => openReportModal(it.name));
    };
    const renderDir = () => {
      const pool = DIRECTORY_ITEMS, cs = document.getElementById('filter-dir-country');
      fill('filter-dir-country', uniq(pool.map((x) => x.country)), 'Tous les pays');
      fill('filter-dir-city', uniq(pool.filter((x) => !cs.value || x.country === cs.value).map((x) => x.city)), 'Toutes les villes');
      fill('filter-dir-lang', uniq(pool.flatMap((x) => x.languages || [])), 'Toutes les langues');
      fill('filter-dir-activity', uniq(pool.flatMap(tags)), 'Toutes les activités');
      const ms = document.getElementById('filter-dir-mode'); ms.classList.toggle('hidden', !pool.some((x) => modesOf(x).length));
      const q = norm(document.getElementById('filter-dir-search').value.trim()), c = cs.value, ci = document.getElementById('filter-dir-city').value, la = document.getElementById('filter-dir-lang').value, act = document.getElementById('filter-dir-activity').value, mo = ms.classList.contains('hidden') ? '' : ms.value;
      const list = pool.filter((r) => (state.dirCategory === 'all' ? !isTwinDup(r) : r.category === state.dirCategory) && (!c || r.country === c) && (!ci || r.city === ci) && (!la || (r.languages || []).includes(la)) && (!act || tags(r).includes(act)) && (!mo || modesOf(r).includes(mo)) && (!q || norm(`${r.name} ${r.city || ''} ${r.address || ''} ${r.presentation || ''}`).includes(q)));
      const grid = document.getElementById('directory-grid'); document.getElementById('dir-count').textContent = `${list.length} structure${list.length > 1 ? 's' : ''} affichée${list.length > 1 ? 's' : ''}`;
      if (!list.length) { grid.innerHTML = '<div class="soft-box">Aucune structure ne correspond à ces critères.</div>'; return; }
      grid.innerHTML = list.map((it) => `<article class="card-surface card-flex-col"><div><div class="neutral-visual-banner"><span>${esc(catL(it))}</span><span class="badge badge-indigo">${esc([it.city, it.country].filter(Boolean).join(', '))}</span></div><h3>${esc(it.name)}</h3>${it.address ? `<p class="small-muted">${esc(it.address)}</p>` : ''}<p>${esc(it.presentation || '')}</p><ul class="clean-list mb-md"><li><strong>Langues :</strong> ${esc((it.languages || []).join(', '))}</li>${it.schedule ? `<li><strong>Horaires :</strong> ${esc(it.schedule)}</li>` : ''}${it.activities ? `<li><strong>Activités :</strong> ${esc(it.activities)}</li>` : ''}</ul>${modesOf(it).length ? `<div class="badges-row badges-left">${modesOf(it).map((m) => `<span class="badge badge-verified">${esc(MODE_LABELS[m] || m)}</span>`).join('')}</div>` : ''}</div><div><div class="action-row"><a href="orientation.html?target=${encodeURIComponent(it.name)}" class="btn btn-accent btn-sm">${esc(oriL(it))}</a><button type="button" class="btn btn-outline btn-sm dir-detail-btn" data-id="${esc(it.id)}">Voir la fiche complète</button>${cBtns(it)}</div><div class="meta-footer"><span>${esc(it.city || '')}</span><button type="button" class="btn btn-outline btn-sm dir-rep-btn" data-title="${esc(it.name)}">Signaler une erreur</button></div></div></article>`).join('');
      grid.querySelectorAll('.dir-detail-btn').forEach((b) => b.addEventListener('click', () => { const f = DIRECTORY_ITEMS.find((x) => x.id === b.dataset.id); if (f) openStruct(f); }));
      grid.querySelectorAll('.dir-rep-btn').forEach((b) => b.addEventListener('click', () => openReportModal(b.dataset.title)));
    };
    const cp = new URLSearchParams(window.location.search).get('cat');
    if (cp && ['all', 'club', 'espace_culturel'].includes(cp)) { state.dirCategory = cp; document.querySelectorAll('#directory-category-tabs .tab-pill').forEach((p) => p.classList.toggle('active', p.dataset.dirCat === cp)); }
    document.getElementById('directory-category-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-dir-cat]'); if (!b) return; state.dirCategory = b.dataset.dirCat; document.querySelectorAll('#directory-category-tabs .tab-pill').forEach((p) => p.classList.toggle('active', p === b)); renderDir(); });
    ['filter-dir-search', 'filter-dir-country', 'filter-dir-city', 'filter-dir-lang', 'filter-dir-activity', 'filter-dir-mode'].forEach((id) => { const el = document.getElementById(id); el.addEventListener('input', renderDir); if (el.tagName === 'SELECT') el.addEventListener('change', renderDir); });
    document.getElementById('reset-dir-filters').addEventListener('click', () => { ['filter-dir-search', 'filter-dir-country', 'filter-dir-city', 'filter-dir-lang', 'filter-dir-activity', 'filter-dir-mode'].forEach((id) => { document.getElementById(id).value = ''; }); renderDir(); });
    renderDir();
  };

  const initPratique = () => {
    const ls = document.getElementById('pr-lang-select'), lp = new URLSearchParams(window.location.search).get('lang');
    if (lp && [...ls.options].some((o) => o.value === lp)) ls.value = lp;
    const renderP = () => {
      const lang = ls.value, lvl = document.getElementById('pr-level-select').value, goal = document.getElementById('pr-goal-select').value, skill = document.getElementById('pr-skill-select').value, c = CURR[lang], ws = document.getElementById('practice-workspace'), P = window.OriLingPractice;
      if (P) { P.stop(); if (P.render(skill, lang, lvl, ws)) { P.cta(skill, lang, ws); return; } }
      if (skill === 'defis') { ws.innerHTML = `<div class="card-surface"><h3>Défis 7 / 14 / 30 jours — ${esc(lang)}</h3><p>Objectif : <strong>${esc(goal)}</strong> • Niveau : <strong>${esc(lvl)}</strong></p><a href="challenges.html?lang=${encodeURIComponent(lang)}" class="btn btn-accent">Ouvrir les défis en ${esc(lang)}</a></div>`; return; }
      let body = '';
      if (skill === 'vocabulaire') body = `<h3>Vocabulaire — ${esc(lang)}</h3><p class="small-muted">${esc(c.focus)}</p><div class="table-scroll"><table class="vocab-table"><thead><tr><th>Expression</th><th>Traduction</th><th>Exemple</th><th>Audio</th></tr></thead><tbody>${c.vocab.map((v) => `<tr><td><strong>${esc(v.w)}</strong></td><td>${esc(v.tr)}</td><td><div>${esc(v.ex)}</div><div class="small-muted">${esc(v.pr)}</div></td><td><button type="button" class="btn btn-outline btn-sm sp-btn" data-t="${esc(v.w)}">▶ Écouter</button></td></tr>`).join('')}</tbody></table></div>`;
      else if (skill === 'grammaire') body = `<h3>Grammaire — ${esc(lang)}</h3><div class="soft-box"><strong>${esc(c.grammar.rule)}</strong><p class="mt-xs">${esc(c.grammar.explain)}</p></div><p class="mt-sm"><strong>Exercice :</strong> ${esc(c.grammar.q)}</p><div class="pill-tabs">${c.grammar.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div>`;
      else if (skill === 'comprehension_ecrite') body = `<h3>Compréhension écrite — ${esc(lang)}</h3><div class="soft-box decor-gradient">${esc(c.reading.txt)}</div><p class="mt-sm"><strong>${esc(c.reading.q)}</strong></p><div class="pill-tabs">${c.reading.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div>`;
      else if (skill === 'comprehension_orale') body = `<h3>Compréhension orale — ${esc(lang)}</h3><div class="soft-box"><div class="action-row"><button type="button" class="btn btn-primary btn-sm sp-btn" data-t="${esc(c.listening.dlg)}">▶ Écouter</button></div><p class="mt-sm"><em>${esc(c.listening.dlg)}</em></p></div><p class="mt-sm"><strong>${esc(c.listening.q)}</strong></p><div class="pill-tabs">${c.listening.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div>`;
      else if (skill === 'expression_ecrite') body = `<h3>Expression écrite — ${esc(lang)}</h3><p>${esc(c.write)}</p><textarea id="pr-wa" class="input" rows="4" placeholder="Saisissez votre texte en ${esc(lang)}…"></textarea><button type="button" id="pr-sw" class="btn btn-accent btn-sm mt-sm">Valider dans mon Passeport</button><div id="pr-wf" class="feedback-box hidden mt-sm"></div>`;
      else body = `<h3>Expression orale — ${esc(lang)}</h3><div class="soft-box decor-gradient"><strong>Consigne :</strong> ${esc(c.speak)}</div><div class="action-row"><button type="button" class="btn btn-primary btn-sm sp-btn" data-t="${esc(c.vocab[0].ex)}">▶ Écouter un modèle</button><a href="challenges.html?lang=${encodeURIComponent(lang)}" class="btn btn-accent btn-sm">Enregistrer dans Challenges</a></div>`;
      ws.innerHTML = `<div class="card-surface"><div class="badges-row"><span class="badge badge-indigo">${esc(lang)} • ${esc(lvl)}</span><span class="badge badge-accent">${esc(goal)}</span></div>${body}</div>`;
      if (P) P.cta(skill, lang, ws);
      ws.querySelectorAll('.sp-btn').forEach((b) => b.addEventListener('click', () => { if (!window.speechSynthesis) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.dataset.t); u.lang = c.speechCode; u.rate = 0.92; const m = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(c.speechCode.slice(0, 2))); if (m) u.voice = m; window.speechSynthesis.speak(u); }));
      const ans = skill === 'grammaire' ? c.grammar.ans : skill === 'comprehension_ecrite' ? c.reading.ans : skill === 'comprehension_orale' ? c.listening.ans : -1;
      ws.querySelectorAll('.q-opt').forEach((b) => b.addEventListener('click', () => { const fb = document.getElementById('q-fb'); if (Number(b.dataset.i) === ans) { fb.className = 'feedback-box ok'; fb.textContent = 'Exact ! Validé dans votre Passeport.'; const d = Store.read(KEYS.completedPractice, []), k = `${lang}-${skill}`; if (!d.includes(k)) { d.push(k); Store.write(KEYS.completedPractice, d); } logHistory(`Exercice : ${lang} (${skill})`); } else { fb.className = 'feedback-box err'; fb.textContent = 'Pas tout à fait. Réessayez.'; } fb.classList.remove('hidden'); }));
      document.getElementById('pr-sw')?.addEventListener('click', () => { const fb = document.getElementById('pr-wf'); if (!document.getElementById('pr-wa').value.trim()) { fb.className = 'feedback-box err'; fb.textContent = 'Rédigez au moins une phrase.'; fb.classList.remove('hidden'); return; } const d = Store.read(KEYS.completedPractice, []), k = `${lang}-expression_ecrite`; if (!d.includes(k)) { d.push(k); Store.write(KEYS.completedPractice, d); } logHistory(`Expression écrite en ${lang}`); fb.className = 'feedback-box ok'; fb.textContent = 'Enregistré dans votre Passeport !'; fb.classList.remove('hidden'); });
    };
    ['pr-lang-select', 'pr-level-select', 'pr-goal-select', 'pr-skill-select'].forEach((id) => document.getElementById(id).addEventListener('change', renderP));
    renderP();
  };

  const initChallenges = () => {
    const ls = document.getElementById('challenge-lang-select'), lp = new URLSearchParams(window.location.search).get('lang');
    if (lp && CHALLENGE_DATA[lp]) { state.challengeLang = lp; ls.value = lp; }
    const getMap = () => Store.read(KEYS.completedDays, {});
    const renderC = () => {
      const lang = state.challengeLang, map = getMap(), done = map[lang] || [], total = state.challengeDuration;
      if (state.selectedDay > total) state.selectedDay = 1;
      const cnt = done.filter((d) => d <= total).length, pct = Math.round((cnt / total) * 100);
      document.getElementById('challenge-progress-label').textContent = `${lang} : ${cnt} / ${total} jours (${pct}%)`;
      document.getElementById('challenge-progress-bar').style.width = `${pct}%`;
      const grid = document.getElementById('challenge-days-grid');
      grid.innerHTML = Array.from({ length: total }).map((_, i) => `<button type="button" class="day-btn ${done.includes(i + 1) ? 'done' : ''} ${state.selectedDay === i + 1 ? 'active' : ''}" data-d="${i + 1}">J${i + 1}</button>`).join('');
      grid.querySelectorAll('.day-btn').forEach((b) => b.addEventListener('click', () => { state.selectedDay = Number(b.dataset.d); renderC(); }));
      const info = getChallengeDay(lang, state.selectedDay);
      document.getElementById('challenge-day-detail').innerHTML = `<div class="card-top-row"><span class="badge badge-indigo">${esc(lang)} — Jour ${info.day} / ${total}</span><span class="badge ${done.includes(info.day) ? 'badge-verified' : 'badge-indigo'}">${done.includes(info.day) ? 'Terminé' : 'À réaliser'}</span></div><h2>Jour ${info.day} : ${esc(info.title)}</h2><p>${esc(info.goal)}</p><div class="soft-box mb-md"><strong>Expressions utiles :</strong><ul class="clean-list mt-xs">${info.expressions.map((e) => `<li>• ${esc(e)}</li>`).join('')}</ul></div><div class="soft-box decor-gradient mb-md"><strong>Modèle :</strong> « ${esc(info.sample)} »</div><button type="button" class="btn btn-accent" id="done-day-btn">${done.includes(info.day) ? 'Terminé ✓' : 'Valider le jour'}</button>`;
      document.getElementById('done-day-btn').addEventListener('click', () => { const cur = getMap(), arr = cur[lang] || []; if (!arr.includes(info.day)) { arr.push(info.day); cur[lang] = arr; Store.write(KEYS.completedDays, cur); logHistory(`Challenge ${lang} — Jour ${info.day}`); } renderC(); });
      document.getElementById('video-day-select').innerHTML = Array.from({ length: total }).map((_, i) => `<option value="${i + 1}">Jour ${i + 1} — ${esc(getChallengeDay(lang, i + 1).title)}</option>`).join('');
      const vids = Store.read(KEYS.videos, []); document.getElementById('video-count-badge').textContent = `${vids.length} vidéo(s)`;
      document.getElementById('video-history-list').innerHTML = vids.length ? vids.map((v) => `<div class="soft-box"><strong>${esc(v.lang || '')} • Jour ${esc(v.day)} — ${esc(v.fileName)}</strong><div class="small-muted">${esc(v.dateLabel)}</div></div>`).join('') : '<div class="soft-box">Aucune vidéo enregistrée.</div>';
    };
    ls.addEventListener('change', () => { state.challengeLang = ls.value; renderC(); });
    document.getElementById('challenge-duration-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-duration]'); if (!b) return; state.challengeDuration = Number(b.dataset.duration); document.querySelectorAll('#challenge-duration-tabs .tab-pill').forEach((p) => p.classList.toggle('active', p === b)); renderC(); });
    const fi = document.getElementById('video-file-input'), dz = document.getElementById('video-drop-zone'), pick = (f) => { if (!f || !f.type.startsWith('video/')) return; if (state.videoUrl) URL.revokeObjectURL(state.videoUrl); state.videoFile = f; state.videoUrl = URL.createObjectURL(f); document.getElementById('video-file-name').textContent = f.name; document.getElementById('video-preview-player').src = state.videoUrl; document.getElementById('video-preview-container').classList.remove('hidden'); };
    document.getElementById('video-pick-btn').addEventListener('click', () => fi.click()); fi.addEventListener('change', () => pick(fi.files?.[0]));
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag-over'); }); dz.addEventListener('dragleave', () => dz.classList.remove('drag-over')); dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('drag-over'); pick(e.dataTransfer?.files?.[0]); });
    document.getElementById('video-submit-form').addEventListener('submit', (e) => { e.preventDefault(); const fb = document.getElementById('video-feedback'); if (!state.videoFile) { fb.className = 'feedback-box err'; fb.textContent = 'Sélectionnez d’abord une vidéo.'; fb.classList.remove('hidden'); return; } const vids = Store.read(KEYS.videos, []); vids.unshift({ lang: state.challengeLang, day: document.getElementById('video-day-select').value, fileName: state.videoFile.name, dateLabel: new Date().toLocaleDateString('fr-FR') }); Store.write(KEYS.videos, vids); logHistory(`Vidéo ${state.challengeLang} Jour ${vids[0].day}`); fb.className = 'feedback-box ok'; fb.textContent = 'Vidéo enregistrée localement.'; fb.classList.remove('hidden'); renderC(); });
    renderC();
  };

  const initOffres = () => {
    document.querySelectorAll('.scroll-to-plus').forEach((b) => b.addEventListener('click', () => document.getElementById('practice-plus')?.scrollIntoView({ behavior: 'smooth' })));
    document.querySelectorAll('.coaching-select-btn').forEach((b) => b.addEventListener('click', () => document.getElementById('coaching-form').scrollIntoView({ behavior: 'smooth' })));
    document.getElementById('coaching-form').addEventListener('submit', (e) => {
      e.preventDefault(); const fb = document.getElementById('coach-feedback'), name = document.getElementById('coach-name').value.trim(), contact = document.getElementById('coach-contact').value.trim(), plan = document.getElementById('coach-plan').value, lang = document.getElementById('coach-lang').value.trim();
      if (!name || !contact || !document.getElementById('coach-kit-check').checked || !document.getElementById('coach-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Renseignez vos coordonnées et cochez les deux cases.'; fb.classList.remove('hidden'); return; }
      const waHref = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, demande VIP Coaching :\n- Nom : ${name}\n- Contact : ${contact}\n- Formule : ${plan}${lang ? `\n- Langue/Niveau : ${lang}` : ''}\n- Kit numérique (20 000 FCFA) : prérequis compris`)}`;
      window.open(waHref, '_blank', 'noopener,noreferrer'); logHistory(`Demande ${plan}`);
      fb.className = 'feedback-box ok'; fb.innerHTML = `Message prêt. <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-link">Envoyer sur WhatsApp</a>.`; fb.classList.remove('hidden');
    });
  };

  const initOpportunites = () => {
    const langs = [...new Set(OFFICIAL_CERTIFICATIONS.map((c) => c.language))], ls = document.getElementById('filter-opp-lang');
    ls.innerHTML = `<option value="">Toutes langues</option>${langs.map((l) => `<option>${esc(l)}</option>`).join('')}`;
    const renderO = () => {
      const q = norm(document.getElementById('filter-opp-search').value.trim()), la = ls.value, list = OFFICIAL_CERTIFICATIONS.filter((c) => (!la || c.language === la) && (!q || norm(`${c.title} ${c.language} ${c.usage} ${c.description}`).includes(q)));
      const grid = document.getElementById('opportunities-grid');
      grid.innerHTML = list.length ? langs.filter((l) => list.some((c) => c.language === l)).map((l) => `<section class="cert-group"><h3>${esc(l)}</h3><div class="grid-3">${list.filter((c) => c.language === l).map((c) => `<article class="card-surface card-flex-col"><div><h4>${esc(c.title)}</h4><p class="small-muted">${esc(c.usage)}</p><p>${esc(c.description)}</p></div><div class="action-row"><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" data-track="opportunity_click" data-t-item="${esc(c.id)}">Portail officiel</a><button type="button" class="btn btn-outline btn-sm opp-help-btn" data-id="${esc(c.id)}">Me faire accompagner</button></div></article>`).join('')}</div></section>`).join('') : '<div class="soft-box">Aucune certification correspondante.</div>';
      grid.querySelectorAll('.opp-help-btn').forEach((b) => b.addEventListener('click', () => { document.getElementById('cp-cert').value = b.dataset.id; document.getElementById('cert-prep').scrollIntoView({ behavior: 'smooth' }); }));
    };
    ['filter-opp-search', 'filter-opp-lang'].forEach((id) => { const el = document.getElementById(id); el.addEventListener('input', renderO); if (el.tagName === 'SELECT') el.addEventListener('change', renderO); });
    document.querySelectorAll('.cert-jump').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: 'smooth' })));
    document.getElementById('cp-cert').innerHTML = '<option value="">Choisir</option>' + uniq(OFFICIAL_CERTIFICATIONS.map((c) => c.language)).map((l) => `<optgroup label="${esc(l)}">${OFFICIAL_CERTIFICATIONS.filter((c) => c.language === l).map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</optgroup>`).join('');
    document.getElementById('cert-prep-form').addEventListener('submit', (e) => {
      e.preventDefault(); const v = (id) => document.getElementById(id).value.trim(), fb = document.getElementById('cp-feedback'), show = (c, h) => { fb.className = `feedback-box ${c}`; fb.innerHTML = h; fb.classList.remove('hidden'); };
      const cert = OFFICIAL_CERTIFICATIONS.find((c) => c.id === v('cp-cert'));
      if (!v('cp-name') || !v('cp-phone') || !cert || !v('cp-level') || !v('cp-city')) return show('err', 'Remplissez tous les champs obligatoires (*).');
      if (v('cp-phone').replace(/\D/g, '').length < 8) return show('err', 'Numéro WhatsApp invalide.');
      if (!document.getElementById('cp-consent').checked) return show('err', 'Cochez la case de consentement.');
      const href = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, demande de préparation :\n- Nom : ${v('cp-name')}\n- WhatsApp : ${v('cp-phone')}\n- Certification : ${cert.title} (${cert.language})\n- Niveau : ${v('cp-level')}\n- Ville : ${v('cp-city')}\n- Format : ${v('cp-format')}${v('cp-date') ? `\n- Date visée : ${v('cp-date')}` : ''}`)}`;
      window.open(href, '_blank', 'noopener,noreferrer'); A.track('certification_prep_request_prepared', { certification: cert.title, language: cert.language });
      show('ok', `Message prêt. <a class="inline-link" href="${href}" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>`);
    });
    renderO();
  };

  function renderPassport() {
    const u = Store.read(KEYS.user, null), map = Store.read(KEYS.completedDays, {}), allD = Object.values(map).flat().length, p = Store.read(KEYS.completedPractice, []), v = Store.read(KEYS.videos, []), o = Store.read(KEYS.orientations, []), h = Store.read(KEYS.history, []);
    document.getElementById('passport-user-name').innerHTML = u ? esc(u.fullName) : 'Apprenant Ori<span class="accent-coral">L</span>ing';
    document.getElementById('passport-user-meta').textContent = u ? `Langue prioritaire : ${u.language || 'Anglais'}${u.goal ? ` • Objectif : ${u.goal}` : ''}` : 'Configurez votre profil (avec photo) pour personnaliser votre suivi.';
    document.getElementById('passport-avatar').innerHTML = u?.photo ? `<img src="${u.photo}" alt="Photo de ${esc(u.fullName)}" />` : esc(u ? u.fullName.slice(0, 2).toUpperCase() : 'OL');
    document.getElementById('stat-days').textContent = String(allD); document.getElementById('stat-exercises').textContent = String(allD + p.length); document.getElementById('stat-videos').textContent = String(v.length); document.getElementById('stat-orientations').textContent = String(o.length);
    const ch = Math.min(100, Math.round((allD / 30) * 100)), vid = Math.min(100, Math.round((v.length / 10) * 100)), pr = Math.min(100, Math.round((p.length / 8) * 100));
    document.getElementById('pp-challenge-pct').textContent = `${ch}%`; document.getElementById('pp-challenge-bar').style.width = `${ch}%`;
    document.getElementById('pp-video-pct').textContent = `${vid}%`; document.getElementById('pp-video-bar').style.width = `${vid}%`;
    document.getElementById('pp-practice-pct').textContent = `${pr}%`; document.getElementById('pp-practice-bar').style.width = `${pr}%`;
    document.getElementById('passport-history-list').innerHTML = h.length ? h.map((x) => `<div class="soft-box"><strong>${esc(x.label)}</strong> <span class="small-muted">${esc(x.date)}</span></div>`).join('') : '<div class="soft-box">Aucune activité enregistrée.</div>';
  }

  const initPasseport = () => {
    renderPassport();
    document.getElementById('passport-edit-btn')?.addEventListener('click', openProfileModal);
    document.getElementById('passport-print-btn')?.addEventListener('click', () => window.print());
    document.getElementById('passport-share-wa-btn')?.addEventListener('click', () => {
      const u = Store.read(KEYS.user, null), d = Object.values(Store.read(KEYS.completedDays, {})).flat().length, p = Store.read(KEYS.completedPractice, []).length, v = Store.read(KEYS.videos, []).length;
      window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(`*Mon Passeport Linguistique OriLing*\n${u ? `Profil : ${u.fullName} (${u.language})\n` : ''}• Jours Challenge : ${d}\n• Exercices : ${d + p}\n• Vidéos : ${v}`)}`, '_blank', 'noopener,noreferrer');
    });
  };

  const initCollaborer = () => {
    const form = document.getElementById('collab-form'), fb = document.getElementById('collab-feedback'), show = (c, h) => { fb.className = `feedback-box ${c}`; fb.innerHTML = h; fb.classList.remove('hidden'); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (document.getElementById('collab-honey').value) return;
      const v = (id) => document.getElementById(id).value.trim(), data = { nom_prenom: v('collab-name'), email: v('collab-email'), telephone_whatsapp: v('collab-phone'), organisation: v('collab-org'), type_structure: v('collab-type'), pays: v('collab-country'), ville: v('collab-city'), langues: v('collab-langs'), site_ou_reseaux: v('collab-web') || 'Non renseigné', type_collaboration: v('collab-kind'), message: v('collab-message') };
      if (['nom_prenom', 'email', 'telephone_whatsapp', 'organisation', 'type_structure', 'pays', 'ville', 'langues', 'type_collaboration', 'message'].some((k) => !data[k])) return show('err', 'Merci de remplir tous les champs obligatoires (*).');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return show('err', 'Adresse e-mail invalide.');
      if (!document.getElementById('collab-consent').checked) return show('err', 'Cochez la case de consentement.');
      const wa = `${WHATSAPP_URL}?text=${encodeURIComponent(['*DEMANDE DE COLLABORATION ORILING*', '', ...Object.entries(data).map(([k, val]) => `${k.replace(/_/g, ' ')} : ${val}`)].join('\n'))}`;
      window.open(wa, '_blank', 'noopener,noreferrer');
      show('ok', `WhatsApp s’ouvre avec votre demande : appuyez sur « Envoyer ». <a class="inline-link" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>`);
      A.track('collaboration_form_submitted', { structure_type: data.type_structure, country: data.pays, collaboration_type: data.type_collaboration });
      try { await postSheet({ type: 'collaboration', ...data }); } catch (err) { /* la demande part de toute façon par WhatsApp */ } finally { btn.disabled = false; }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(); applyLang(); initImageFallbacks(); setupScrollReveals();
    const yr = document.getElementById('current-year'); if (yr) yr.textContent = String(new Date().getFullYear());
    window.addEventListener('scroll', () => document.getElementById('site-header')?.classList.toggle('is-scrolled', window.scrollY > 12), { passive: true });
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; Store.write(KEYS.theme, state.theme); applyTheme(); });
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => { state.uiLang = b.dataset.uiLang; Store.write(KEYS.lang, state.uiLang); applyLang(); }));
    document.getElementById('mobile-toggle-btn')?.addEventListener('click', () => { const h = document.getElementById('mobile-drawer').classList.toggle('hidden'); document.getElementById('mobile-toggle-btn').setAttribute('aria-expanded', String(!h)); });
    document.querySelectorAll('.nav-dropdown-trigger').forEach((btn) => btn.addEventListener('click', (e) => { e.stopPropagation(); const p = btn.closest('.nav-dropdown'), o = !p.classList.contains('open'); document.querySelectorAll('.nav-dropdown.open').forEach((d) => d.classList.remove('open')); p.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); }));
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav-dropdown')) document.querySelectorAll('.nav-dropdown.open').forEach((d) => d.classList.remove('open')); });
    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal); modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.getElementById('auth-header-btn')?.addEventListener('click', openProfileModal); document.getElementById('auth-mobile-btn')?.addEventListener('click', openProfileModal);
    document.getElementById('open-global-report')?.addEventListener('click', () => openReportModal(document.title));
    document.getElementById('open-legal-modal')?.addEventListener('click', () => { const gaOn = Boolean(window.OriLingAnalytics && window.OriLingAnalytics.enabled); openModal('Mentions légales & Confidentialité', `<div class="form-stack small-muted legal-text"><p><strong>OriLing</strong> — Plateforme d’orientation linguistique (Bénin, Ghana & Afrique de l’Ouest). Contact : <a class="inline-link" href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.</p><p><strong>Profils, Avis & Collaborations.</strong> Vos avis publics, profils enregistrés et demandes de partenariat sont transmis vers le Google Sheet officiel OriLing. Votre photo de Passeport reste comprimée localement sur votre appareil.</p><p><strong>Mesure d’audience.</strong> ${gaOn ? 'Google Analytics 4 est activé uniquement après votre consentement.' : 'Aucun traceur statistique actif pour le moment.'}</p></div>`); });

    const sendOri = (q) => {
      const today = new Date().toISOString().slice(0, 10), qObj = Store.read(KEYS.oriQuota, { date: today, count: 0 }), count = qObj.date === today ? qObj.count : 0;
      if (count >= 10) { state.oriMessages.push({ role: 'assistant', text: `Limite quotidienne atteinte. Contacte-nous sur WhatsApp : ${WHATSAPP_URL}` }); renderOriMessages(); return; }
      state.oriMessages.push({ role: 'user', text: q }); Store.write(KEYS.oriQuota, { date: today, count: count + 1 });
      state.oriMessages.push({ role: 'assistant', text: buildOriReply(q) }); renderOriMessages();
    };
    document.getElementById('assistant-toggle')?.addEventListener('click', () => { document.getElementById('assistant-box').classList.toggle('hidden'); renderOriMessages(); });
    document.getElementById('assistant-close')?.addEventListener('click', () => document.getElementById('assistant-box').classList.add('hidden'));
    document.getElementById('assistant-form')?.addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('assistant-input'), q = inp.value.trim(); if (!q) return; inp.value = ''; sendOri(q); });
    document.querySelectorAll('.ori-chip').forEach((c) => c.addEventListener('click', () => sendOri(c.dataset.oriQ)));
    renderOriMessages();

    if (PAGE === 'accueil') initAccueil(); else if (PAGE === 'orientation') initOrientation(); else if (PAGE === 'centres') initCentres(); else if (PAGE === 'clubs') initClubs(); else if (PAGE === 'pratique') initPratique(); else if (PAGE === 'challenges') initChallenges(); else if (PAGE === 'offres') initOffres(); else if (PAGE === 'opportunites') initOpportunites(); else if (PAGE === 'passeport') initPasseport(); else if (PAGE === 'collaborer') initCollaborer();
    A.pageView(PAGE, document.title);
  });
})();
