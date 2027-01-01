/* OriLing : bilan du jour et envoi par WhatsApp.
   Les activités et les audios restent sur l'appareil (localStorage + IndexedDB) jusqu'à ce que la personne les envoie elle-même. */
(() => {
  'use strict';
  const NUMBER = '22943377431'; // numéro WhatsApp officiel OriLing
  const KEY = 'oriling_prod_today';
  const today = () => new Date().toLocaleDateString('fr-CA');
  const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) || fb; } catch (e) { return fb; } };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const state = () => { const d = read(KEY, null); return d && d.date === today() ? d : { date: today(), items: {}, sent: false }; };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* stockage plein ou bloqué */ } };
  let audios = [];

  const db = () => new Promise((ok, ko) => {
    const r = indexedDB.open('oriling_audio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('a', { keyPath: 'key' });
    r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  });
  const keep = async (rec) => { try { (await db()).transaction('a', 'readwrite').objectStore('a').put(rec); } catch (e) { /* gardé en mémoire seulement */ } };
  const load = async () => {
    try {
      const store = (await db()).transaction('a', 'readwrite').objectStore('a'), all = store.getAll();
      all.onsuccess = () => {
        all.result.filter((a) => a.date !== today()).forEach((a) => store.delete(a.key));
        const fresh = all.result.filter((a) => a.date === today() && !audios.some((m) => m.key === a.key));
        audios = audios.concat(fresh); paint();
      };
    } catch (e) { /* IndexedDB indisponible */ }
  };

  const add = (label, key = label) => { const d = state(); if (d.items[key] === label) return; d.items[key] = label; d.sent = false; write(d); paint(); };
  const audio = (label, blob) => {
    const rec = { key: `${today()}|${label}`, date: today(), label, blob };
    audios = audios.filter((a) => a.key !== rec.key).concat(rec);
    keep(rec); add(`Enregistrement vocal : ${label}`);
  };

  /* Suppression d'un audio raté : mémoire, stockage de l'appareil et ligne du bilan */
  const removeAudio = async (label) => {
    const key = `${today()}|${label}`;
    audios = audios.filter((a) => a.key !== key);
    const d = state(); delete d.items[`Enregistrement vocal : ${label}`]; write(d);
    document.querySelectorAll('[data-take]').forEach((el) => { if (el.dataset.take === label) el.remove(); });
    paint();
    try { (await db()).transaction('a', 'readwrite').objectStore('a').delete(key); } catch (e) { /* IndexedDB indisponible */ }
  };

  const files = () => audios.filter((a) => a.date === today()).map((a, i) => {
    const mp4 = /mp4|aac/.test(a.blob.type), ogg = /ogg/.test(a.blob.type);
    const ext = mp4 ? 'm4a' : ogg ? 'ogg' : 'weba', type = mp4 ? 'audio/mp4' : ogg ? 'audio/ogg' : 'audio/webm';
    const slug = a.label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'audio';
    return new File([a.blob], `OriLing-${a.date}-${i + 1}-${slug}.${ext}`, { type });
  });

  const CLOSING = {
    'Étudier à l\'étranger': 'Je prépare un projet d’études à l’étranger : quels points dois-je renforcer ?',
    'Obtenir une bourse': 'Je vise une bourse : que dois-je améliorer en priorité ?',
    'Travailler à l\'international': 'Je veux travailler à l’international : merci pour vos conseils.',
    'Développer son activité': 'J’apprends pour développer mon activité : merci pour vos conseils.',
    'Voyager': 'Je prépare mes voyages : merci pour vos conseils.'
  };
  const message = (note) => {
    const u = read('oriling_prod_user', null), d = state();
    const level = document.getElementById('pr-level-select')?.selectedOptions[0]?.textContent.trim();
    const days = read('oriling_prod_days', []).length;
    return [
      'Bonjour OriLing, voici mon travail du jour.',
      '',
      `*Bilan du ${new Date().toLocaleDateString('fr-FR')}*`,
      u ? `Nom : ${u.fullName}` : '',
      u?.language ? `Langue : ${u.language}` : '',
      level ? `Niveau choisi : ${level}` : '',
      u?.goal ? `Objectif : ${u.goal}` : '',
      '',
      '*Aujourd’hui*',
      ...Object.values(d.items).map((l) => `• ${l}`),
      '',
      `Jours de challenge validés : ${days}/30`,
      note ? `\nMon message : ${note}` : '',
      '',
      (u && CLOSING[u.goal]) || 'Merci pour vos retours.'
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  };

  const WA = '<svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>';
  const boxes = ['view-practice', 'view-challenges', 'view-passeport'].map((id) => {
    const view = document.getElementById(id);
    if (!view) return null;
    const box = document.createElement('section');
    box.className = 'day-report card-surface';
    box.innerHTML = `<div class="dr-head"><h3>Mon bilan du jour</h3><span class="badge badge-indigo dr-count"></span></div>
      <p class="small-muted dr-who"></p>
      <ul class="dr-list"></ul>
      <div class="dr-takes"></div>
      <label class="dr-note">Un mot à ajouter (facultatif)<textarea rows="2" maxlength="400"></textarea></label>
      <div class="action-row"><button type="button" class="btn btn-accent dr-send">${WA} Envoyer sur WhatsApp</button><button type="button" class="btn btn-outline dr-audio"></button><button type="button" class="btn btn-outline dr-profile">Compléter mon profil</button></div>
      <p class="small-muted dr-help"></p>`;
    (view.querySelector('.page-wrap') || view.querySelector('.container') || view).appendChild(box);
    box.querySelector('.dr-send').addEventListener('click', () => {
      window.open(`https://wa.me/${NUMBER}?text=${encodeURIComponent(message(box.querySelector('textarea').value.trim()))}`, '_blank', 'noopener,noreferrer');
      const d = state(); d.sent = true; write(d); paint();
    });
    box.querySelector('.dr-audio').addEventListener('click', async () => {
      const list = files(), help = box.querySelector('.dr-help');
      if (navigator.canShare && navigator.canShare({ files: list })) {
        try { await navigator.share({ files: list, title: 'Mes audios OriLing' }); } catch (e) { /* partage annulé */ }
        return;
      }
      help.innerHTML = 'Votre navigateur ne permet pas le partage direct. Téléchargez vos audios puis joignez-les dans WhatsApp : <span class="dr-files"></span>';
      list.forEach((f) => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.textContent = f.name; help.querySelector('.dr-files').appendChild(a); });
    });
    box.querySelector('.dr-profile').addEventListener('click', () => document.getElementById('auth-header-btn').click());
    return box;
  }).filter(Boolean);

  function paint() {
    const d = state(), items = Object.values(d.items), u = read('oriling_prod_user', null), n = audios.filter((a) => a.date === today()).length;
    boxes.forEach((box) => {
      box.querySelector('.dr-count').textContent = `${items.length} activité(s)`;
      box.querySelector('.dr-who').textContent = u ? `Préparé pour ${u.fullName}, ${u.language || 'Anglais'}.` : 'Complétez votre profil pour que le message porte votre nom et votre objectif.';
      box.querySelector('.dr-list').innerHTML = items.length ? items.map((l) => `<li>${esc(l)}</li>`).join('') : '<li class="dr-empty">Faites un exercice, un quiz ou un enregistrement : il apparaîtra ici.</li>';
      box.querySelector('.dr-send').disabled = !items.length;
      const takes = box.querySelector('.dr-takes');
      takes.querySelectorAll('audio').forEach((p) => URL.revokeObjectURL(p.src));
      takes.replaceChildren(...audios.filter((a) => a.date === today()).map((a) => {
        const row = document.createElement('div');
        row.className = 'say-take';
        row.innerHTML = `<strong>${esc(a.label)}</strong><audio controls src="${URL.createObjectURL(a.blob)}"></audio><button type="button" class="btn btn-outline">Supprimer</button>`;
        row.querySelector('button').addEventListener('click', () => removeAudio(a.label));
        return row;
      }));
      const audioBtn = box.querySelector('.dr-audio');
      audioBtn.hidden = !n; audioBtn.textContent = `Envoyer mes audios (${n})`;
      box.querySelector('.dr-profile').hidden = !!u;
      box.querySelector('.dr-help').textContent = d.sent ? 'Message préparé : appuyez sur « Envoyer » dans WhatsApp.' : n ? 'Les audios s’envoient à part : choisissez WhatsApp puis le contact OriLing (+229 43 37 74 31). Ils sont effacés de cet appareil le lendemain.' : '';
    });
  }

  window.OriLingDay = { add, audio, removeAudio };
  window.addEventListener('hashchange', paint);
  document.addEventListener('submit', (e) => { if (e.target.id === 'au-f') setTimeout(paint, 0); });
  document.addEventListener('click', (e) => { if (e.target.id === 'lo-b') setTimeout(paint, 0); });
  paint(); load();
})();
