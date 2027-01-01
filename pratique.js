/* OriLing : moteur de la pratique gratuite (contenu : data/practice.js).
   Expose window.OriLingPractice = { render, cta, stop }. Les audios restent sur l'appareil : seule la personne peut les envoyer (bilan.js). */
(() => {
  'use strict';
  const DATA = window.ORILING_PRACTICE || {};
  const LEVELS = { debutant: 'Débutant', intermediaire: 'Intermédiaire', avance: 'Avancé' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const synth = window.speechSynthesis;
  let recorder = null, stream = null, urls = [], session = 0;

  const speak = (text, code, rate = 0.95) => {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code; u.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase() === code.toLowerCase());
    if (voice) u.voice = voice;
    synth.speak(u);
  };

  const releaseMic = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
  const stop = () => {
    session += 1;
    if (synth) synth.cancel();
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null; releaseMic();
    urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
  };

  const listen = (text, label = '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> Écouter', rate = '') => `<button type="button" class="btn btn-outline btn-sm" data-say="${esc(text)}" ${rate ? `data-rate="${rate}"` : ''}>${label}</button>`;

  const save = (lang, skill) => {
    try {
      const key = 'oriling_prod_practice', d = JSON.parse(localStorage.getItem(key) || '[]'), k = `${lang}-${skill}`;
      if (!d.includes(k)) { d.push(k); localStorage.setItem(key, JSON.stringify(d)); }
    } catch (e) { /* stockage indisponible : l'exercice reste utilisable */ }
  };

  const pronunciation = (L, lvl) => `
    <h4>Mots et expressions à répéter</h4>
    <div class="say-grid">${(L.words[lvl] || []).map(([w, ipa, help, tr, ex]) => `
      <div class="soft-box say-item">
        <strong class="say-word" lang="${L.code}">${esc(w)}</strong>
        <span class="say-ipa">${esc(ipa)}</span>
        ${help ? `<span class="small-muted">À lire : ${esc(help)}</span>` : ''}
        <span>${esc(tr)}</span><em class="say-ex" lang="${L.code}">${esc(ex)}</em>
        <div class="action-row">${listen(w)}${listen(w, '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4z" /><path d="M4.82 7.9 8 10" /><path d="M15.18 7.9 12 10" /><path d="M16.93 10H20a2 2 0 0 1 0 4H2" /></svg> Lentement', '0.6')}<button type="button" class="btn btn-accent btn-sm" data-record><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="12" r="10" /></svg> M’enregistrer</button></div>
      </div>`).join('')}</div>
    ${L.tones ? `<h4>Les tons : écoutez et comparez</h4><div class="pill-tabs">${L.tones.map(([c, p, t]) => `<button type="button" class="tab-pill" data-say="${esc(c)}">${esc(c)} ${esc(p)} · ton ${t}</button>`).join('')}</div>` : ''}
    <h4>Sons à maîtriser</h4>
    <div class="say-grid">${(L.sounds || []).map(([t, x, ws]) => `<div class="soft-box"><strong>${esc(t)}</strong><span>${esc(x)}</span><div class="pill-tabs">${ws.map((w) => `<button type="button" class="tab-pill" data-say="${esc(w)}"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> ${esc(w)}</button>`).join('')}</div></div>`).join('')}</div>
    ${L.pairs ? `<h4>Paires à ne pas confondre</h4><div class="say-grid say-grid-small">${L.pairs.map(([a, b, d]) => `<div class="soft-box"><div class="action-row">${listen(a, esc(a))}${listen(b, esc(b))}</div><span class="small-muted">${esc(d)}</span></div>`).join('')}</div>` : ''}
    ${L.stress ? `<h4>Accent tonique</h4><div class="say-grid say-grid-small">${L.stress.map(([w, syl, i]) => `<div class="soft-box"><span class="say-word">${syl.map((s, k) => (k === i ? `<strong class="accent-coral">${esc(s.toUpperCase())}</strong>` : esc(s))).join('·')}</span>${listen(w)}</div>`).join('')}</div>` : ''}
    ${L.rhythm ? `<h4>Rythme et intonation</h4><div class="say-grid">${L.rhythm.map(([p, tip]) => `<div class="soft-box"><strong lang="${L.code}">${esc(p)}</strong><span class="small-muted">${esc(tip)}</span>${listen(p)}</div>`).join('')}</div>` : ''}`;

  const themes = (L) => Object.entries(L.themes || {}).map(([name, words]) => `
    <h4>${esc(name)}</h4>
    <div class="say-grid say-grid-small">${words.map(([w, tr]) => `<div class="soft-box"><strong class="say-word">${esc(w)}</strong><span>${esc(tr)}</span>${listen(w.split(' ').length > 1 && L.code === 'zh-CN' ? w.split(' ')[0] : w)}</div>`).join('')}</div>`).join('');

  const dialogues = (L) => (L.dialogues || []).map(([title, lines]) => `
    <section class="dialogue">
      <h4>${esc(title)}</h4>
      <div class="action-row">${listen(lines.map((l) => l[0]).join(' … '), '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> Écouter tout le dialogue')}</div>
      ${lines.map(([p, tr], i) => `<div class="dlg-line"><span class="badge ${i % 2 ? 'badge-accent' : 'badge-indigo'}">${i % 2 ? 'B' : 'A'}</span><div><strong lang="${L.code}">${esc(p)}</strong><div class="small-muted">${esc(tr)}</div></div>${listen(p, '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg>')}</div>`).join('')}
    </section>`).join('');

  const quiz = (L) => `<div class="quiz-list">${(L.quiz || []).map(([q, opts, ans, why], n) => `
    <div class="soft-box quiz-item" data-answer="${ans}" data-why="${esc(why)}">
      <p><strong>${n + 1}. ${esc(q)}</strong></p>
      <div class="pill-tabs">${opts.map((o, i) => `<button type="button" class="tab-pill" data-choice="${i}">${esc(o)}</button>`).join('')}</div>
      <div class="feedback-box hidden mt-sm" role="status"></div>
    </div>`).join('')}</div><p class="mt-sm" data-score role="status"></p>`;

  async function toggleRecording(button, lang) {
    const box = button.closest('.say-item');
    if (recorder && recorder.state === 'recording') { const same = recorder.button === button; recorder.stop(); if (same) return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { button.textContent = 'Micro non disponible'; button.disabled = true; return; }
    const mine = session;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mine !== session) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s;
      const mp4 = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
      const chunks = [], rec = new MediaRecorder(s, { audioBitsPerSecond: 48000, ...(mp4 ? { mimeType: mp4 } : {}) });
      rec.button = button;
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        button.innerHTML = '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="12" r="10" /></svg> M’enregistrer';
        if (mine !== session) return;
        const blob = new Blob(chunks, { type: rec.mimeType });
        const label = `${lang} : ${box.querySelector('.say-word').textContent}`;
        window.OriLingDay?.audio(label, blob);
        const url = URL.createObjectURL(blob);
        urls.push(url);
        box.querySelector('.say-take')?.remove();
        box.insertAdjacentHTML('beforeend', `<div class="say-take"><audio controls src="${url}"></audio><button type="button" class="btn btn-outline">Supprimer cet audio</button></div>`);
        const take = box.querySelector('.say-take');
        take.dataset.take = label;
        take.querySelector('button').addEventListener('click', () => { window.OriLingDay?.removeAudio(label); take.remove(); });
      };
      recorder = rec; rec.start(); button.innerHTML = '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" /></svg> Arrêter';
    } catch (e) { button.textContent = 'Micro refusé'; }
  }

  const bind = (root, L, lang) => {
    root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say, L.code, Number(b.dataset.rate) || 0.95)));
    root.querySelectorAll('[data-record]').forEach((b) => b.addEventListener('click', () => toggleRecording(b, lang)));
    const items = [...root.querySelectorAll('.quiz-item')];
    items.forEach((item) => item.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => {
      if (item.dataset.done) return;
      item.dataset.done = '1';
      const good = b.dataset.choice === item.dataset.answer, fb = item.querySelector('.feedback-box');
      item.dataset.good = good ? '1' : '';
      b.classList.add('active');
      fb.className = `feedback-box mt-sm ${good ? 'ok' : 'err'}`;
      fb.textContent = `${good ? 'Exact !' : 'Pas tout à fait.'} ${item.dataset.why}`;
      if (items.every((x) => x.dataset.done)) {
        root.querySelector('[data-score]').textContent = `Score : ${items.filter((x) => x.dataset.good).length} / ${items.length}`;
        save(lang, 'quiz');
        window.OriLingDay?.add(`${lang} : quiz ${items.filter((x) => x.dataset.good).length}/${items.length}`, `quiz-${lang}`);
      }
    })));
  };

  const VIEWS = {
    prononciation: ['Prononciation', pronunciation],
    themes: ['Vocabulaire thématique', themes],
    dialogues: ['Dialogues et situations', dialogues],
    quiz: ['Quiz de connaissances', quiz]
  };

  const render = (skill, lang, lvl, ws) => {
    const L = DATA[lang], view = VIEWS[skill];
    if (!L || !view) return false;
    ws.innerHTML = `<div class="card-surface practice-card">
      <div class="badges-row"><span class="badge badge-indigo">${esc(lang)}</span>${skill === 'prononciation' ? `<span class="badge badge-accent">Niveau : ${esc(LEVELS[lvl] || lvl)}</span>` : ''}</div>
      <h3>${view[0]}</h3>
      ${synth ? '' : '<p class="small-muted">La lecture audio n’est pas disponible sur ce navigateur.</p>'}
      ${view[1](L, lvl)}</div>`;
    bind(ws, L, lang);
    window.OriLingDay?.add(`${lang} : séance « ${view[0]} »`);
    return true;
  };

  const cta = (skill, lang, ws) => {
    const product = lang === 'Anglais' ? 'English Immersion Kit' : lang === 'Français' ? 'French Learning Guide' : '';
    ws.insertAdjacentHTML('beforeend', `<div class="soft-box practice-cta"><div><strong>Aller plus loin</strong><p class="small-muted">${product ? `Progressez chaque jour avec le ${product}.` : 'Recevez une orientation vers un centre ou un club adapté.'}</p></div><button type="button" class="btn btn-accent btn-sm" data-go>${product ? 'Voir le programme' : 'Trouver mon parcours'}</button></div>`);
    ws.querySelector('[data-go]').addEventListener('click', () => { if (window.OriLingGo) window.OriLingGo(product ? 'coaching' : 'orientation', product ? 'practice-plus' : undefined); });
  };

  window.OriLingPractice = { render, cta, stop };
})();
