/* OriLing : Front-end EdTech (60fps Motion, Dark/Light, Catalogue, Pratique, WhatsApp, GA4) */
(() => {
  'use strict';
  const WHATSAPP_URL = 'https://wa.me/22943377431';
  const STORAGE_KEYS = { lang: 'oriling_prod_lang', theme: 'oriling_prod_theme', user: 'oriling_prod_user', orientations: 'oriling_prod_orientations', completedDays: 'oriling_prod_days', completedPractice: 'oriling_prod_practice', videos: 'oriling_prod_videos', history: 'oriling_prod_history', oriQuota: 'oriling_prod_ori_quota' };
  const Store = {
    read(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } },
    write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const DATA = window.ORILING_DATA || { partners: [], directory: [], certifications: [] };
  const CONFIG = window.ORILING_CONFIG || {};
  const A = window.OriLingAnalytics || { track() {}, pageView() {} };
  const publishedSorted = (arr) => (arr || []).map((x, i) => ({ x, i })).filter(({ x }) => x && x.published !== false).sort((a, b) => ((a.x.order ?? 1e6 + a.i) - (b.x.order ?? 1e6 + b.i)) || a.i - b.i).map(({ x }) => x);

  const SHOWCASE_PARTNERS = [];

  const RAW_PARTNERS = publishedSorted(DATA.partners);
  const USING_SHOWCASE = RAW_PARTNERS.length === 0;
  const OFFICIAL_PARTNERS = USING_SHOWCASE ? SHOWCASE_PARTNERS : RAW_PARTNERS;
  const DIRECTORY_ITEMS = publishedSorted(DATA.directory);
  const OFFICIAL_CERTIFICATIONS = DATA.certifications || [];
  const CONTACT_EMAIL = CONFIG.CONTACT_EMAIL || 'oriling.contact@gmail.com';

  const CURR = {
    Anglais: { speechCode: 'en-US', focus: 'Vocabulaire professionnel, grammaire de l’action et communication claire.', vocab: [{ w: 'Milestone', tr: 'Étape clé', ex: 'My first milestone is speaking clearly in meetings.', pr: 'myl-stohn' }, { w: 'Could you clarify…?', tr: 'Pourriez-vous préciser… ?', ex: 'Could you clarify the application deadline?', pr: 'kood yoo klar-uh-fy' }], grammar: { rule: 'Present Simple vs Continuous', explain: 'Present Simple pour les routines ; be + -ing pour l’action en cours.', q: 'Complétez : "Every Monday, Ori ___ English."', opts: ['practice', 'practices', 'practicing'], ans: 1 }, reading: { txt: 'Hello! My name is Ori. Every morning, I spend fifteen minutes reading short articles aloud before work.', q: 'How long does Ori read each morning?', opts: ['5 minutes', '15 minutes', '1 hour'], ans: 1 }, listening: { dlg: 'Ori: "Good morning! When does the English club meet?" Partner: "We meet every Wednesday from 3 p.m. to 5 p.m."', q: 'When does the club meet?', opts: ['Monday morning', 'Wednesday from 3 p.m. to 5 p.m.', 'Saturday evening'], ans: 1 }, write: 'Rédigez 3 phrases en anglais pour présenter votre objectif linguistique.', speak: 'Présentez à voix haute votre parcours en 45 secondes.' },
    Français: { speechCode: 'fr-FR', focus: 'Grammaire essentielle, conjugaison et expression structurée.', vocab: [{ w: 'Se présenter', tr: 'To introduce oneself', ex: 'Bonjour, je m’appelle Ori.', pr: 'suh pray-zahn-tay' }, { w: 'Prendre rendez-vous', tr: 'To book an appointment', ex: 'Je souhaite prendre rendez-vous.', pr: 'prahn-druh rahn-day-voo' }], grammar: { rule: 'Être vs Avoir', explain: 'Être pour l’identité/situation ; avoir pour l’âge ou un besoin.', q: 'Choisissez la phrase correcte :', opts: ['Je suis 24 ans.', 'J’ai 24 ans.', 'J’ai étudiant.'], ans: 1 }, reading: { txt: 'Ori habite à Accra et pratique le français trois fois par semaine.', q: 'Combien de fois par semaine ?', opts: ['1 fois', '3 fois', '7 fois'], ans: 1 }, listening: { dlg: 'Ori : « Bonjour, le club commence à 15 heures ? » Accueil : « Oui, soyez les bienvenus ! »', q: 'À quelle heure ?', opts: ['À 10h', 'À 15h', 'À 18h'], ans: 1 }, write: 'Rédigez 3 phrases avec être et avoir.', speak: 'Lisez le dialogue avec des liaisons nettes.' },
    Mandarin: { speechCode: 'zh-CN', focus: 'Caractères hanzi, pinyin, 4 tons et structure Sujet + Verbe + Objet.', vocab: [{ w: '你好 (nǐ hǎo)', tr: 'Bonjour', ex: '你好，我是 Ori。', pr: 'ni hao (3e+3e → 2e+3e ton)' }, { w: '谢谢 (xièxie)', tr: 'Merci', ex: '谢谢你的帮助！', pr: 'syè-sye' }], grammar: { rule: 'Les 4 tons du mandarin', explain: 'mā (1er), má (2e), mǎ (3e = cheval), mà (4e).', q: 'Quel mot signifie cheval ?', opts: ['mā', 'mǎ', 'mà'], ans: 1 }, reading: { txt: '你好！我叫 Ori。每天我练习四个声调和五个汉字。', q: 'Que pratique Ori ?', opts: ['4 tons et 5 caractères', '100 verbes', 'Calligraphie'], ans: 0 }, listening: { dlg: 'Ori: "你好，请问中文角在哪里？"', q: 'Que demande 在哪里 ?', opts: ['Combien', 'Où cela se trouve', 'Quelle heure'], ans: 1 }, write: 'Écrivez en pinyin : Nǐ hǎo, wǒ jiào ___.', speak: 'Prononcez mā, má, mǎ, mà.' },
    Allemand: { speechCode: 'de-DE', focus: 'Articles (der/die/das), déclinaisons et verbe en V2.', vocab: [{ w: 'der / die / das', tr: 'le / la / neutre', ex: 'der Kurs, die Sprache, das Ziel', pr: 'dèr / di / dass' }, { w: 'Guten Tag', tr: 'Bonjour', ex: 'Guten Tag, ich heiße Ori.', pr: 'gou-ten tak' }], grammar: { rule: 'Verbe en 2e position (V2)', explain: 'Heute lerne ich Deutsch.', q: 'Phrase correcte :', opts: ['Heute ich lerne Deutsch.', 'Heute lerne ich Deutsch.', 'Deutsch heute ich lerne.'], ans: 1 }, reading: { txt: 'Hallo! Ich bin Ori. Ich lerne Deutsch für mein Studium.', q: 'Pourquoi ?', opts: ['Pour ses études', 'Pour le sport', 'Pour dormir'], ans: 0 }, listening: { dlg: 'Ori: "Sprechen Sie langsam?"', q: 'Que demande Ori ?', opts: ['De parler lentement', 'Fermer la porte', 'Noter l’adresse'], ans: 0 }, write: 'Écrivez 2 phrases en commençant la seconde par Heute...', speak: 'Prononcez : der Kurs, die Sprache, das Ziel.' },
    Russe: { speechCode: 'ru-RU', focus: 'Alphabet cyrillique, prononciation et bases grammaticales.', vocab: [{ w: 'Здравствуйте', tr: 'Bonjour (formel)', ex: 'Здравствуйте! Меня зовут Ori.', pr: 'zdra-stvouy-tyé' }, { w: 'Спасибо', tr: 'Merci', ex: 'Большое спасибо!', pr: 'spa-si-ba' }], grammar: { rule: 'Omission de « être » au présent', explain: 'Я студент = Je suis étudiant. Le О non accentué sonne a.', q: 'Prononciation de Спасибо :', opts: ['Spasib-O', 'Spasib-A', 'Spasib-É'], ans: 1 }, reading: { txt: 'Привет! Меня зовут Ori.', q: 'Signification ?', opts: ['Je m’appelle Ori', 'J’habite à Cotonou', 'À demain'], ans: 0 }, listening: { dlg: 'Ori: "Здравствуйте! Вы говорите по-русски?"', q: 'Question ?', opts: ['Parlez-vous russe ?', 'Où est l’université ?', 'Quel âge ?'], ans: 0 }, write: 'Écrivez : Меня зовут…', speak: 'Prononcez lentement Здравствуйте et Спасибо.' },
    Espagnol: { speechCode: 'es-ES', focus: 'Conjugaison, ser / estar et expressions courantes.', vocab: [{ w: '¡Hola! Mucho gusto', tr: 'Salut ! Enchanté(e)', ex: 'Soy Ori, mucho gusto.', pr: 'oh-la / mou-tcho gous-to' }], grammar: { rule: 'Ser (identité) vs Estar (lieu/état)', explain: 'Soy de Benín / Estoy en Cotonou.', q: 'Hoy ___ en Cotonou.', opts: ['soy', 'estoy', 'eres'], ans: 1 }, reading: { txt: '¡Hola! Me llamo Ori. Estudio español para viajar.', q: 'Pourquoi ?', opts: ['Pour voyager', 'Pour cuisiner', 'Sans raison'], ans: 0 }, listening: { dlg: 'Ori: "¿Puedes hablar más despacio?"', q: 'Signification ?', opts: ['Plus lentement', 'Plus fort', 'En anglais'], ans: 0 }, write: 'Rédigez une phrase avec soy et une avec estoy.', speak: 'Dites : ¡Hola! Me llamo…, estoy aprendiendo español.' },
    Italien: { speechCode: 'it-IT', focus: 'Conjugaison au présent et formules courantes.', vocab: [{ w: 'Buongiorno / Ciao', tr: 'Bonjour / Salut', ex: 'Buongiorno, mi chiamo Ori!', pr: 'bwon-djor-no' }], grammar: { rule: 'Terminaison verbale sans pronom obligatoire', explain: 'Parlo italiano.', q: 'Je m’appelle Ori :', opts: ['Mi chiamo Ori', 'Tu chiami Ori', 'Si chiama Ori'], ans: 0 }, reading: { txt: 'Ciao! Sono Ori. Studio italiano per motivi di studio.', q: 'Motif ?', opts: ['Études', 'Sport', 'Musique'], ans: 0 }, listening: { dlg: 'Ori: "Scusi, può ripetere, per favore?"', q: 'Demande ?', opts: ['Répéter', 'L’addition', 'Le bus'], ans: 0 }, write: 'Écrivez 3 phrases de salutation.', speak: 'Prononcez : Buongiorno, mi chiamo…' },
    Portugais: { speechCode: 'pt-PT', focus: 'Prononciation nasale (-ão) et conjugaison usuelle.', vocab: [{ w: 'Olá / Bom dia', tr: 'Salut / Bonjour', ex: 'Bom dia! O meu nome é Ori.', pr: 'o-la / bohn dji-a' }, { w: 'Obrigado / Obrigada', tr: 'Merci', ex: 'Muito obrigado!', pr: 'o-bri-ga-dou' }], grammar: { rule: 'Voyelles nasales (-ão) & ser / estar', explain: 'Não compreendo.', q: 'Bonjour le matin :', opts: ['Boa noite', 'Bom dia', 'Até logo'], ans: 1 }, reading: { txt: 'Estou a aprender português para comunicar.', q: 'Objectif ?', opts: ['Communiquer', 'Cuisiner', 'Dormir'], ans: 0 }, listening: { dlg: 'Ori: "Bom dia! Fala português?"', q: 'Question ?', opts: ['Parlez-vous portugais ?', 'Quelle heure ?', 'Où ?'], ans: 0 }, write: 'Rédigez 2 phrases avec Bom dia et Não compreendo.', speak: 'Exercez-vous : não, informação, comunicação.' }
  };

  const DAYS_PRESET = [
    { day: 1, title: 'Introduce yourself', goal: 'Prénom, ville, activité et motivation.', expressions: ['Hello, my name is…', 'I live in…'], sample: 'Hello, my name is Ori. I practice daily.' },
    { day: 2, title: 'Daily routine', goal: 'Décrire 4 actions habituelles.', expressions: ['Usually, I wake up at…'], sample: 'Usually, I wake up at 6 a.m.' },
    { day: 3, title: 'Describe your circle', goal: 'Présenter ses proches ou collègues.', expressions: ['In my circle, there are…'], sample: 'My colleagues encourage me.' },
    { day: 4, title: 'Profession or studies', goal: 'Expliquer son domaine.', expressions: ['I work / study in…'], sample: 'I study science.' },
    { day: 5, title: 'Describe your hometown', goal: 'Décrire sa ville.', expressions: ['My city is known for…'], sample: 'Cotonou is lively and welcoming.' },
    { day: 6, title: 'Talk about ambitions', goal: 'Exprimer un projet futur.', expressions: ['Next year, I plan to…'], sample: 'Next year, I plan to apply for a fellowship.' },
    { day: 7, title: 'Weekly progress', goal: 'Bilan de la semaine.', expressions: ['This week, I practiced…'], sample: 'This week, I completed seven sessions.' }
  ];
  const getDay = (d) => DAYS_PRESET.find((x) => x.day === d) || { day: d, title: `Daily Speaking : Day ${d}`, goal: 'Parler pendant 60 à 90 secondes sur un thème concret.', expressions: ['From my perspective…'], sample: `Today is Day ${d}.` };

  const I18N = {
    fr: { navHome: 'Accueil', navGroupOrient: 'S’orienter', navOrientation: 'Orientation personnalisée', navPartners: 'Trouver un centre & Partenaires', navDirectory: 'Clubs & Espaces culturels', navGroupLearn: 'Pratiquer', navPractice: 'Pratique gratuite (8 langues)', navChallenges: 'Challenges 7 / 14 / 30 jours', navCoaching: 'Offres & Coaching', navGroupExplore: 'Écosystème', navOpportunities: 'Opportunités & Certifications', navCommunity: 'Communauté OriLing', navPassport: 'My Language Passport', navCollab: 'Collaborer', btnProfile: 'Mon profil', signatureText: 'Boussole pour un parcours linguistique réussi.', heroTitle: 'Une langue peut ouvrir des portes. Trouvons ensemble celle qui vous mènera plus loin.', heroSubtitle: 'La bonne langue, le bon centre, le bon parcours : faites-vous orienter vers un centre, des clubs, des espaces culturels ou pratiquez gratuitement sur OriLing.', impactHeadline: '5+ ans d’expérience. Plus de 500 personnes déjà orientées vers des solutions linguistiques adaptées à leurs objectifs.', ctaOrientation: 'Trouver mon parcours', ctaPractice: 'Pratiquer gratuitement (8 langues)', heroBadgeOverlay: 'Bénin • Ghana • Afrique de l’Ouest', marqueeEyebrow: 'Réseau & Language Partners', marqueeTitle: 'Structures & partenaires de référence au Bénin et au Ghana', marqueeCta: 'Trouver un centre ou voir les partenaires', cityBandEyebrow: 'Orientation locale', cityBandTitle: 'Trouvez votre centre linguistique au Bénin ou au Ghana', cityBandSub: 'Sélectionnez votre ville pour préparer votre fiche d’orientation sans perdre de temps.', cityBandCta: 'Trouver mon centre', pillarsEyebrow: 'Les six piliers d’OriLing', pillarsTitle: 'Une plateforme complète pour votre parcours linguistique', pillar1Title: 'OriLing Orientation', pillar1Desc: 'Identifiez le centre linguistique ou le club qui correspond à votre projet : langue, objectif, ville, budget et niveau.', pillar1Cta: 'Trouver mon parcours', pillar2Title: 'OriLing Practice', pillar2Desc: 'Pratiquez gratuitement en 8 langues et progressez grâce aux défis, au English Immersion Kit et au French Learning Guide.', pillar2Cta: 'Pratiquer', pillar3Title: 'OriLing Coaching', pillar3Desc: 'Un accompagnement personnalisé VIP, sur 3 ou 6 mois, pour avancer avec un suivi individuel.', pillar3Cta: 'Découvrir le coaching', pillar4Title: 'OriLing Opportunities', pillar4Desc: 'Certifications officielles, ressources pour évaluer son niveau et veille sur les opportunités internationales.', pillar4Cta: 'Voir les opportunités', pillar5Title: 'OriLing Community', pillar5Desc: 'Clubs, échanges et espaces culturels pour pratiquer avec d’autres personnes à Cotonou, Abomey-Calavi, Porto-Novo, Parakou et Accra.', pillar5Cta: 'Rejoindre la communauté', pillar6Title: 'My Language Passport', pillar6Desc: 'Gardez la trace de vos objectifs et de votre progression, enregistrés sur votre appareil.', pillar6Cta: 'Ouvrir mon passeport', aboutEyebrow: 'À propos d’OriLing', aboutTitle: 'Boussole pour un parcours linguistique réussi', aboutBody1: 'OriLing est une plateforme d’orientation linguistique, de pratique multilingue et d’accompagnement. Depuis plus de cinq ans, nous aidons les personnes à identifier les formations, les centres, les clubs et les ressources linguistiques correspondant à leurs objectifs.', aboutBody2: 'Forts de plus de 500 personnes orientées, nous poursuivons notre ambition : faciliter l’accès aux langues et permettre à chacun de construire un parcours adapté à ses projets académiques, professionnels et personnels.', followFb: 'Suivre OriLing sur Facebook', joinWaChannel: 'Rejoindre notre chaîne WhatsApp', kpiOriented: 'Personnes déjà orientées vers des solutions adaptées', kpiLanguages: 'Langues disponibles en pratique gratuite sur OriLing', kpiExperience: 'Années d’expérience en orientation linguistique' },
    en: { navHome: 'Home', navGroupOrient: 'Orientation', navOrientation: 'Personalised Orientation', navPartners: 'Find a centre & Partners', navDirectory: 'Clubs & Cultural Spaces', navGroupLearn: 'Practice', navPractice: 'Free Practice (8 languages)', navChallenges: 'Challenges 7 / 14 / 30 days', navCoaching: 'Plans & Coaching', navGroupExplore: 'Ecosystem', navOpportunities: 'Opportunities & Certifications', navCommunity: 'OriLing Community', navPassport: 'My Language Passport', navCollab: 'Collaborate', btnProfile: 'My Profile', signatureText: 'A compass for a successful language journey.', heroTitle: 'A language can open doors. Let us find the one that takes you further.', heroSubtitle: 'The right language, the right centre, the right pathway: get oriented toward a centre, clubs, cultural spaces, or practice for free on OriLing.', impactHeadline: '5+ years of experience. Over 500 people already oriented toward language solutions suited to their goals.', ctaOrientation: 'Find my pathway', ctaPractice: 'Practice for free (8 languages)', heroBadgeOverlay: 'Benin • Ghana • West Africa', marqueeEyebrow: 'Network & Language Partners', marqueeTitle: 'Reference language centres and partners in Benin and Ghana', marqueeCta: 'Find a centre or explore partners', cityBandEyebrow: 'Local orientation', cityBandTitle: 'Find your language centre in Benin or Ghana', cityBandSub: 'Select your city to prepare your orientation profile quickly.', cityBandCta: 'Find my centre', pillarsEyebrow: 'The six pillars of OriLing', pillarsTitle: 'A complete platform for your language journey', pillar1Title: 'OriLing Orientation', pillar1Desc: 'Find the language centre or club that fits your project: language, goal, city, budget and level.', pillar1Cta: 'Find my pathway', pillar2Title: 'OriLing Practice', pillar2Desc: 'Practice for free in 8 languages and go further with challenges, the English Immersion Kit and the French Learning Guide.', pillar2Cta: 'Practice', pillar3Title: 'OriLing Coaching', pillar3Desc: 'Personalised VIP coaching over 3 or 6 months, with one-to-one follow-up.', pillar3Cta: 'Discover coaching', pillar4Title: 'OriLing Opportunities', pillar4Desc: 'Official certifications, resources to assess your level and a watch on international opportunities.', pillar4Cta: 'See opportunities', pillar5Title: 'OriLing Community', pillar5Desc: 'Clubs, exchanges and cultural spaces to practice with others in Cotonou, Abomey-Calavi, Porto-Novo, Parakou and Accra.', pillar5Cta: 'Join the community', pillar6Title: 'My Language Passport', pillar6Desc: 'Keep track of your goals and progress, saved on your device.', pillar6Cta: 'Open my passport', aboutEyebrow: 'About OriLing', aboutTitle: 'A compass for a successful language journey', aboutBody1: 'OriLing is a language orientation, multilingual practice and guidance platform. For more than five years, we have helped people identify the training courses, centres, clubs and language resources that match their goals.', aboutBody2: 'With more than 500 people oriented, we continue to pursue our ambition: making languages easier to access and enabling everyone to build a pathway suited to their academic, professional and personal projects.', followFb: 'Follow OriLing on Facebook', joinWaChannel: 'Join our WhatsApp Channel', kpiOriented: 'People already oriented toward adapted language solutions', kpiLanguages: 'Languages available for free practice on OriLing', kpiExperience: 'Years of experience in language orientation' }
  };

  const state = {
    uiLang: Store.read(STORAGE_KEYS.lang, 'fr'),
    theme: Store.read(STORAGE_KEYS.theme, 'light'),
    dirCategory: 'all', challengeDuration: 30, selectedDay: 1, videoFile: null, videoUrl: '', miniScores: {}, estLevel: '',
    oriMessages: [{ role: 'assistant', text: 'Bonjour ! Je suis Ori, votre assistant linguistique. Je peux t’aider à choisir une langue, trouver l’un de nos Language Partners, explorer un club ou démarrer un exercice gratuit.' }]
  };

  const esc = (v = '') => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const norm = (s = '') => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:)/i.test(String(u || '').trim()) ? String(u).trim() : '');
  const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
  const logHistory = (l) => { if (/^(Exercice|Expression|Challenge|Vidéo)/.test(l)) window.OriLingDay?.add(l); const list = Store.read(STORAGE_KEYS.history, []); list.unshift({ label: l, date: new Date().toLocaleDateString('fr-FR') }); Store.write(STORAGE_KEYS.history, list.slice(0, 20)); };
  const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateCounter = (el) => {
    if (!el || el.dataset.counted) return;
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;
    el.dataset.counted = '1';
    const suffix = el.dataset.countSuffix || '';
    if (prefersReducedMotion()) { el.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 900);
      el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
      if (p < 1) requestAnimationFrame(tick); else el.textContent = `${target}${suffix}`;
    };
    requestAnimationFrame(tick);
  };

  let revealObserver = null;
  const setupScrollReveals = (root = document) => {
    const els = [...root.querySelectorAll('[data-reveal]')];
    if (!els.length) return;
    root.querySelectorAll('[data-reveal-group]').forEach((g) => [...g.querySelectorAll(':scope > [data-reveal]')].forEach((c, i) => { c.style.transitionDelay = `${Math.min(i * 65, 320)}ms`; }));
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-revealed'));
      root.querySelectorAll('[data-count-to]').forEach(animateCounter);
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-revealed');
          e.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
          if (e.target.hasAttribute('data-count-to')) animateCounter(e.target);
          revealObserver.unobserve(e.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    }
    els.forEach((el) => { if (!el.classList.contains('is-revealed')) revealObserver.observe(el); });
    root.querySelectorAll('[data-count-to]').forEach((el) => { if (!el.closest('[data-reveal]')) revealObserver.observe(el); });
  };

  const initScrollProgress = () => {
    const bar = document.getElementById('scroll-progress-bar'), header = document.getElementById('site-header');
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = `${(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0).toFixed(1)}%`;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  };

  const applyTheme = () => {
    const dark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelector('.theme-icon-sun')?.classList.toggle('hidden', dark);
    document.querySelector('.theme-icon-moon')?.classList.toggle('hidden', !dark);
  };

  const VALID_ROUTES = ['accueil', 'orientation', 'partenaires', 'centres', 'practice', 'challenges', 'coaching', 'opportunites', 'communaute', 'passeport', 'collaborer'];
  const ROUTE_LABELS = { orientation: 'Orientation linguistique', partenaires: 'Trouver un centre & Partenaires', centres: 'Clubs & Espaces', practice: 'Pratique gratuite', challenges: 'Challenges', coaching: 'Offres & Coaching', opportunites: 'Opportunités', communaute: 'Communauté', passeport: 'My Language Passport', collaborer: 'Collaborer avec OriLing' };
  const DEFAULT_TITLE = document.title;
  let currentRoute = null;

  const closeAllDropdowns = () => document.querySelectorAll('.nav-dropdown.open').forEach((d) => { d.classList.remove('open'); d.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false'); });

  const navigateTo = (r, scrollId) => {
    if (String(r).replace('#', '') === 'partenaires') r = 'orientation';
    if (r !== 'practice' && window.OriLingPractice) window.OriLingPractice.stop();
    const clean = VALID_ROUTES.includes(r) ? r : 'accueil';
    currentRoute = clean;
    if (window.location.hash !== `#${clean}`) window.location.hash = `#${clean}`;
    document.querySelectorAll('.view-section').forEach((s) => {
      const m = s.id === `view-${clean}`;
      s.classList.toggle('hidden', !m);
      s.classList.remove('is-entering');
      if (m) { void s.offsetWidth; s.classList.add('is-entering'); setupScrollReveals(s); }
    });
    document.querySelectorAll('[data-route]').forEach((el) => { if (el.classList.contains('nav-item') || el.classList.contains('mobile-nav-item')) el.classList.toggle('active', el.dataset.route === clean); });
    document.querySelectorAll('.nav-dropdown').forEach((dd) => dd.querySelector('.nav-dropdown-trigger')?.classList.toggle('active', Boolean(dd.querySelector(`.nav-subitem[data-route="${clean}"]`))));
    closeAllDropdowns();
    document.getElementById('mobile-drawer')?.classList.add('hidden');
    document.getElementById('mobile-toggle-btn')?.setAttribute('aria-expanded', 'false');
    document.title = clean === 'accueil' ? DEFAULT_TITLE : `${ROUTE_LABELS[clean]} : OriLing`;
    if (scrollId && document.getElementById(scrollId)) setTimeout(() => document.getElementById(scrollId).scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    if (clean === 'passeport') renderPassport();
    A.pageView(clean, document.title);
  };

  const applyLang = () => {
    const d = I18N[state.uiLang] || I18N.fr;
    document.documentElement.lang = state.uiLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = d[el.dataset.i18n];
      if (val) el.innerHTML = val.includes('OriLing') ? esc(val).replace(/OriLing/g, 'Ori<span class="accent-coral">L</span>ing') : esc(val);
    });
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.uiLang === state.uiLang));
    updateAboutStats();
  };

  const initImageFallbacks = (root = document) => {
    const heroSvg = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6f3ff"/><stop offset="100%" stop-color="#FFF1F2"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="400" cy="210" r="56" fill="#2a0f7a"/><polygon points="424,186 408,218 376,234 392,202" fill="#f4640c"/><text x="400" y="320" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#1a0855">OriLing</text></svg>')}`;
    const logoSvg = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="24" fill="#f1edfd"/><circle cx="60" cy="60" r="28" fill="none" stroke="#2a0f7a" stroke-width="6"/><polygon points="73,47 64,64 47,73 56,56" fill="#f4640c"/></svg>')}`;
    root.querySelectorAll('img[data-fallback]').forEach((img) => img.addEventListener('error', () => { if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = img.dataset.fallback === 'logo' ? logoSvg : heroSvg; } }));
  };

  const checkStylesheetLoaded = () => {
    const probe = document.querySelector('.view-section.hidden');
    if (probe && window.getComputedStyle(probe).display !== 'none') {
      const warn = document.createElement('div');
      warn.style.cssText = 'background:#fff1f2;color:#9f1239;border:2px solid #f4640c;padding:12px 16px;font-family:sans-serif;font-size:14px;margin:12px;border-radius:10px;';
      warn.innerHTML = '<strong>OriLing : style.css non détecté :</strong> vérifie que <code>style.css</code> est bien enregistré dans le même dossier que <code>index.html</code>.';
      document.body.prepend(warn);
    }
  };

  const modal = document.getElementById('oriling-modal');
  const openModal = (t, h) => { document.getElementById('modal-heading').innerHTML = t; document.getElementById('modal-content').innerHTML = h; modal.classList.remove('hidden'); initImageFallbacks(modal); };
  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeAllDropdowns(); } });

  const openReportModal = (targetTitle) => {
    openModal('Signaler une information incorrecte', `<form id="rep-form" class="form-stack"><p class="small-muted">Structure : <strong>${esc(targetTitle)}</strong></p><div class="field"><textarea id="rep-desc" rows="3" required placeholder="Correction à apporter…"></textarea></div><label class="consent-row"><input type="checkbox" id="rep-consent" /> <span>Transmettre cette correction à Ori<span class="accent-coral">L</span>ing via WhatsApp.</span></label><div id="rep-fb" class="feedback-box hidden"></div><button type="submit" class="btn btn-accent btn-full">Transmettre sur WhatsApp</button></form>`);
    document.getElementById('rep-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = document.getElementById('rep-desc').value.trim(), fb = document.getElementById('rep-fb');
      if (!desc || !document.getElementById('rep-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Décrivez la correction et cochez la case.'; fb.classList.remove('hidden'); return; }
      window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(`Signalement OriLing\nStructure : ${targetTitle}\nDétail : ${desc}`)}`, '_blank', 'noopener,noreferrer');
      fb.className = 'feedback-box ok'; fb.textContent = 'Fenêtre WhatsApp ouverte pour transmettre la correction.'; fb.classList.remove('hidden');
    });
  };

  const SERVICE_LABELS = { formation: 'Formation linguistique', traduction: 'Traduction', interpretation: 'Interprétation', formationTI: 'Formation en traduction et interprétation' };
  const MODE_LABELS = { presentiel: 'Présentiel', en_ligne: 'En ligne', hybride: 'Hybride' };
  const SOCIAL_LABELS = { facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', youtube: 'YouTube', tiktok: 'TikTok', linkedin: 'LinkedIn', x: 'X', autre: 'Autre lien' };
  const logoImg = (item) => (item.logo ? `<img src="${esc(item.logo)}" alt="Logo de ${esc(item.name)}" class="structure-logo" loading="lazy" width="56" height="56" data-fallback="logo" />` : '');
  const idBanner = (item, label, badge) => `<div class="neutral-visual-banner"><span class="banner-id">${logoImg(item)}<span>${esc(label)}</span></span><span class="badge badge-indigo">${esc(badge)}</span></div>`;
  const modesOf = (item) => { const m = [...(item.modalities || [])]; if (item.modality && !m.includes(item.modality)) m.push(item.modality); return m; };
  const modeBadges = (item) => modesOf(item).map((m) => `<span class="badge badge-verified">${esc(MODE_LABELS[m] || m)}</span>`).join('');
  const socialLinks = (item, extra = '') => Object.entries(item.social || {}).filter(([, u]) => safeUrl(u)).map(([k, u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" ${extra}>${esc(SOCIAL_LABELS[k] || k)}</a>`).join('');
  const showContacts = CONFIG.SHOW_CLUB_CONTACTS !== false;
  const trk = (ev, item, extra) => `data-track="${ev}" data-t-structure-id="${esc(item.id)}" data-t-structure-name="${esc(item.name)}"${extra ? ` data-t-method="${extra}"` : ''}`;
  const contactButtons = (item) => (!showContacts ? '' : `${item.phone ? `<a href="tel:${esc(String(item.phone).replace(/\s+/g, ''))}" class="btn btn-outline btn-sm" ${trk('structure_contact_click', item, 'phone')}>Appeler</a>` : ''}${item.email ? `<a href="mailto:${esc(item.email)}" class="btn btn-outline btn-sm" ${trk('structure_contact_click', item, 'email')}>E-mail</a>` : ''}${safeUrl(item.website) ? `<a href="${esc(safeUrl(item.website))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" ${trk('structure_contact_click', item, 'website')}>Site / page</a>` : ''}${socialLinks(item, trk('structure_contact_click', item, 'social'))}`);
  const orientLabel = (item) => (item.category === 'club' ? 'Être orienté vers ce club' : 'Être orienté vers cet espace');
  const orientTo = (item) => { navigateTo('orientation'); document.getElementById('ori-availability').value = `Orientation souhaitée vers : ${item.name}`; };
  const catLabel = (item) => (item.category === 'club' ? 'Club de langues' : 'Espace culturel & institutionnel');
  const isTwinDup = (r) => Boolean(r.sameAs) && DIRECTORY_ITEMS.some((x) => x.id === r.sameAs);
  const uniqueStructures = () => DIRECTORY_ITEMS.filter((r) => !isTwinDup(r));
  const COUNTRY_EN = { Bénin: 'Benin' };
  const joinList = (arr, and) => (arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} ${and} ${arr[arr.length - 1]}`);

  const updateAboutStats = () => {
    const en = state.uiLang === 'en', nP = OFFICIAL_PARTNERS.length, nS = uniqueStructures().length;
    const countries = uniq(OFFICIAL_PARTNERS.map((p) => p.country)).map((c) => (en ? COUNTRY_EN[c] || c : c));
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('stat-partners-count', String(nP)); set('stat-structures-count', String(nS)); set('halo-structures-count', String(nS));
    const haloEl = document.getElementById('halo-structures-count'); if (haloEl) haloEl.dataset.countTo = String(nS);
    set('club-count', String(DIRECTORY_ITEMS.filter((x) => x.category === 'club').length));
    const where = countries.length ? ` : ${joinList(countries, en ? 'and' : 'et')}` : '';
    set('stat-partners-label', en ? `${nP === 1 ? 'Partner centre' : 'Partner centres'}${where}` : `${nP === 1 ? 'Centre partenaire' : 'Centres partenaires'}${where}`);
    const structLabel = en ? (nS === 1 ? 'Language club or cultural space listed' : 'Language clubs and cultural spaces listed') : (nS === 1 ? 'Club de langues ou espace culturel référencé' : 'Clubs de langues et espaces culturels référencés');
    set('stat-structures-label', structLabel); set('halo-structures-label', structLabel);
  };

  const servicesHtml = (p) => {
    const groups = Object.keys(SERVICE_LABELS).filter((k) => p.services && Array.isArray(p.services[k]) && p.services[k].length);
    return groups.length ? `<div class="service-groups">${groups.map((k) => `<div class="service-group"><strong>${esc(SERVICE_LABELS[k])}</strong><span>${esc(p.services[k].join(' · '))}</span></div>`).join('')}</div>` : '';
  };

  const partnerCardHtml = (p) => `<article class="partner-card" data-partner-id="${esc(p.id)}">
    <div class="partner-top">${p.logo ? `<img src="${esc(p.logo)}" alt="Logo ${esc(p.name)}" class="partner-logo" loading="lazy" data-fallback="logo" />` : ''}</div>
    <div class="partner-body">
      <h3>${esc(p.name)}</h3>
      <p class="partner-place"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg><span>${esc([p.city, p.country].filter(Boolean).join(', '))}</span></p>
      <p class="partner-pitch">${esc(p.pitch || p.presentation || '')}</p>
      <ul class="partner-points">${(p.strengths || p.adaptedIf || []).slice(0, 3).map((s) => `<li><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>${esc(s)}</span></li>`).join('')}</ul>
      <div class="partner-langs">${(p.languages || []).map((l) => `<span>${esc(l)}</span>`).join('')}</div>
      <button type="button" class="btn btn-accent btn-full partner-orient-btn" data-name="${esc(p.name)}">Être orienté vers ce centre</button>
    </div></article>`;

  const bindPartnerCards = (grid) => {
    initImageFallbacks(grid);
    grid.querySelectorAll('.partner-orient-btn').forEach((b) => b.addEventListener('click', () => { navigateTo('orientation'); document.getElementById('ori-availability').value = `Orientation souhaitée vers : ${b.dataset.name}`; }));
  };

  const renderPartnerCardsInto = (id) => { const g = document.getElementById(id); if (!g) return; g.innerHTML = OFFICIAL_PARTNERS.map(partnerCardHtml).join(''); bindPartnerCards(g); };
  const fillSelect = (id, values, firstLabel) => { const el = document.getElementById(id); if (!el) return; const prev = el.value; el.innerHTML = `<option value="">${esc(firstLabel)}</option>${values.map((v) => `<option>${esc(v)}</option>`).join('')}`; if (values.includes(prev)) el.value = prev; };

  const renderPartnersPage = () => {
    const countryEl = document.getElementById('pf-country'), cityEl = document.getElementById('pf-city'), langEl = document.getElementById('pf-lang'), serviceEl = document.getElementById('pf-service'), modeEl = document.getElementById('pf-mode'), grid = document.getElementById('official-partners-grid');
    if (!grid || !countryEl) return;
    fillSelect('pf-country', uniq(OFFICIAL_PARTNERS.map((p) => p.country)), 'Tous les pays');
    fillSelect('pf-city', uniq(OFFICIAL_PARTNERS.filter((p) => !countryEl.value || p.country === countryEl.value).map((p) => p.city)), 'Toutes les villes');
    fillSelect('pf-lang', uniq(OFFICIAL_PARTNERS.flatMap((p) => p.languages || [])), 'Toutes les langues');
    const c = countryEl.value, ci = cityEl.value, la = langEl.value, s = serviceEl.value, m = modeEl.value;
    const list = OFFICIAL_PARTNERS.filter((p) => (!c || p.country === c) && (!ci || p.city === ci) && (!la || (p.languages || []).includes(la)) && (!s || (p.services && Array.isArray(p.services[s]) && p.services[s].length)) && (!m || modesOf(p).includes(m)));
    grid.innerHTML = list.length ? list.map(partnerCardHtml).join('') : '<div class="soft-box">Aucun centre ne correspond à ces critères. Modifiez ou réinitialisez les filtres.</div>';
    bindPartnerCards(grid);
    const cnt = document.getElementById('pf-count'); if (cnt) cnt.textContent = `${list.length} centre${list.length > 1 ? 's' : ''} affiché${list.length > 1 ? 's' : ''} sur ${OFFICIAL_PARTNERS.length}`;
  };

  const syncPartnersMarquee = () => {
    const track = document.getElementById('partners-marquee-track');
    if (!track || USING_SHOWCASE || !RAW_PARTNERS.length) return;
    const cards = RAW_PARTNERS.map((p) => `<a href="#partenaires" class="marquee-card" data-route="partenaires">${p.logo ? `<img src="${esc(p.logo)}" alt="Logo ${esc(p.name)}" class="marquee-logo" loading="lazy" width="56" height="56" data-fallback="logo" />` : '<span class="marquee-badge-icon" aria-hidden="true"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 21v-3a2 2 0 0 0-4 0v3" /><path d="M18 4.933V21" /><path d="m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6" /><path d="m6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11" /><path d="M6 4.933V21" /><circle cx="12" cy="9" r="2" /></svg></span>'}<div class="marquee-meta"><strong>${esc(p.name)}</strong></div></a>`).join('');
    const unit = cards + '<a href="#centres" class="marquee-card marquee-card-accent" data-route="centres"><span class="marquee-badge-icon" aria-hidden="true"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 18v-7" /><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" /><path d="M14 18v-7" /><path d="M18 18v-7" /><path d="M3 22h18" /><path d="M6 18v-7" /></svg></span><div class="marquee-meta"><strong>American Spaces & CCC</strong><span>Cotonou • Abomey-Calavi • Porto-Novo • Parakou</span></div></a>';
    track.innerHTML = unit + unit;
    initImageFallbacks(track);
    track.querySelectorAll('[data-route]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(el.dataset.route); }));
  };

  const openStructureModal = (item) => {
    A.track('structure_view', { structure_id: item.id, structure_name: item.name, category: item.category, city: item.city });
    const rows = [['Catégorie', catLabel(item)], ['Localisation', [item.city, item.country].filter(Boolean).join(', ')], ['Adresse', item.address], ['Langues', (item.languages || []).join(', ')], ['Activités', item.activities], ['Public concerné', item.audience], ['Conditions d’adhésion', item.membership], ['Horaires', item.schedule], ['Modalités', modesOf(item).map((m) => MODE_LABELS[m] || m).join(', ')], ['Devise', item.motto], ['Téléphone', showContacts && item.phone], ['Téléphone secondaire', showContacts && item.phoneAlt], ['E-mail', showContacts && item.email]].filter(([, val]) => Boolean(val));
    openModal(esc(item.name), `<div class="form-stack">${idBanner(item, catLabel(item), item.city)}<p>${esc(item.presentation)}</p><div class="soft-box"><ul class="clean-list">${rows.map(([k, v]) => `<li><strong>${esc(k)} :</strong> ${esc(v)}</li>`).join('')}</ul></div><div class="action-row">${contactButtons(item)}<button type="button" class="btn btn-accent btn-sm" id="modal-item-orient" ${trk('structure_orient_click', item)}>${esc(orientLabel(item))}</button><button type="button" class="btn btn-outline btn-sm" id="modal-item-report">Signaler une erreur</button></div></div>`);
    document.getElementById('modal-item-report').addEventListener('click', () => openReportModal(item.name));
    document.getElementById('modal-item-orient').addEventListener('click', () => { closeModal(); orientTo(item); });
  };

  const ACTIVITY_KEYWORDS = [['pratique', 'Pratique orale'], ['debat', 'Débats'], ['excursion', 'Excursions'], ['echange', 'Échanges'], ['challenge', 'Challenges'], ['cultur', 'Activités culturelles']];
  const activityTags = (item) => (Array.isArray(item.activityTags) && item.activityTags.length ? item.activityTags : ACTIVITY_KEYWORDS.filter(([k]) => norm(item.activities || '').includes(k)).map(([, label]) => label));

  const renderDirectory = () => {
    const pool = DIRECTORY_ITEMS, countrySel = document.getElementById('filter-dir-country');
    fillSelect('filter-dir-country', uniq(pool.map((x) => x.country)), 'Tous les pays');
    fillSelect('filter-dir-city', uniq(pool.filter((x) => !countrySel.value || x.country === countrySel.value).map((x) => x.city)), 'Toutes les villes');
    fillSelect('filter-dir-lang', uniq(pool.flatMap((x) => x.languages || [])), 'Toutes les langues');
    fillSelect('filter-dir-activity', uniq(pool.flatMap(activityTags)), 'Toutes les activités');
    const modeSel = document.getElementById('filter-dir-mode');
    modeSel.classList.toggle('hidden', !pool.some((x) => modesOf(x).length));
    const q = norm(document.getElementById('filter-dir-search').value.trim()), country = countrySel.value, city = document.getElementById('filter-dir-city').value, lang = document.getElementById('filter-dir-lang').value, act = document.getElementById('filter-dir-activity').value, mode = modeSel.classList.contains('hidden') ? '' : modeSel.value;
    const list = pool.filter((r) => (state.dirCategory === 'all' ? !isTwinDup(r) : r.category === state.dirCategory) && (!country || r.country === country) && (!city || r.city === city) && (!lang || (r.languages || []).includes(lang)) && (!act || activityTags(r).includes(act)) && (!mode || modesOf(r).includes(mode)) && (!q || norm(`${r.name} ${r.city || ''} ${r.address || ''} ${r.presentation || ''}`).includes(q)));
    const grid = document.getElementById('directory-grid');
    document.getElementById('dir-count').textContent = `${list.length} structure${list.length > 1 ? 's' : ''} affichée${list.length > 1 ? 's' : ''}`;
    if (!list.length) { grid.innerHTML = '<div class="soft-box">Aucune structure ne correspond à ces critères.</div>'; return; }
    grid.innerHTML = list.map((item) => `<article class="card-surface card-flex-col" data-structure-id="${esc(item.id)}"><div>${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.name)}" class="structure-photo" loading="lazy" data-fallback="hero" />` : ''}${idBanner(item, catLabel(item), [item.city, item.country].filter(Boolean).join(', '))}<h3>${esc(item.name)}</h3>${item.address ? `<p class="small-muted">${esc(item.address)}</p>` : ''}<p>${esc(item.presentation || '')}</p><ul class="clean-list mb-md"><li><strong>Langues :</strong> ${esc((item.languages || []).join(', '))}</li>${item.schedule ? `<li><strong>Horaires :</strong> ${esc(item.schedule)}</li>` : ''}${item.activities ? `<li><strong>Activités :</strong> ${esc(item.activities)}</li>` : ''}${item.audience ? `<li><strong>Public :</strong> ${esc(item.audience)}</li>` : ''}${item.membership ? `<li><strong>Adhésion :</strong> ${esc(item.membership)}</li>` : ''}</ul>${modesOf(item).length ? `<div class="badges-row badges-left">${modeBadges(item)}</div>` : ''}</div><div><div class="action-row"><button type="button" class="btn btn-accent btn-sm dir-orient-btn" data-id="${esc(item.id)}" ${trk('structure_orient_click', item)}>${esc(orientLabel(item))}</button><button type="button" class="btn btn-outline btn-sm dir-detail-btn" data-id="${esc(item.id)}">Voir la fiche complète</button>${contactButtons(item)}</div><div class="meta-footer"><span>${esc(item.city || '')}</span><button type="button" class="btn btn-outline btn-sm dir-rep-btn" data-title="${esc(item.name)}">Signaler une erreur</button></div></div></article>`).join('');
    initImageFallbacks(grid);
    grid.querySelectorAll('.dir-detail-btn').forEach((b) => b.addEventListener('click', () => { const f = DIRECTORY_ITEMS.find((x) => x.id === b.dataset.id); if (f) openStructureModal(f); }));
    grid.querySelectorAll('.dir-orient-btn').forEach((b) => b.addEventListener('click', () => { const f = DIRECTORY_ITEMS.find((x) => x.id === b.dataset.id); if (f) orientTo(f); }));
    grid.querySelectorAll('.dir-rep-btn').forEach((b) => b.addEventListener('click', () => openReportModal(b.dataset.title)));
  };

  const matchStructures = (lang, type, loc) => {
    const pool = [...OFFICIAL_PARTNERS.map((p) => ({ kind: 'centre', ref: p, name: p.name, city: p.city, country: p.country, languages: p.languages || [] })), ...uniqueStructures().map((d) => ({ kind: d.category === 'club' ? 'club' : 'espace', ref: d, name: d.name, city: d.city, country: d.country, languages: d.languages || [] }))];
    const l = norm(loc);
    return pool.filter((x) => x.languages.includes(lang) && (!type || x.kind === type)).map((x) => ({ ...x, near: Boolean(x.city) && l.includes(norm(x.city)) })).sort((a, b) => Number(b.near) - Number(a.near));
  };

  const renderPractice = () => {
    const lang = document.getElementById('pr-lang-select').value, lvl = document.getElementById('pr-level-select').value, goal = document.getElementById('pr-goal-select').value, skill = document.getElementById('pr-skill-select').value, c = CURR[lang], ws = document.getElementById('practice-workspace'), P = window.OriLingPractice;
    if (P) { P.stop(); if (P.render(skill, lang, lvl, ws)) { P.cta(skill, lang, ws); return; } }
    if (skill === 'defis') { ws.innerHTML = `<div class="card-surface"><h3>Défis linguistiques (7 / 14 / 30 jours) : ${esc(lang)}</h3><p>Objectif : <strong>${esc(goal)}</strong> • Niveau : <strong>${esc(lvl)}</strong></p><a href="#challenges" class="btn btn-accent" id="go-ch-btn">Ouvrir les défis 7 / 14 / 30 jours</a></div>`; document.getElementById('go-ch-btn').addEventListener('click', (e) => { e.preventDefault(); navigateTo('challenges'); }); return; }
    let body = '';
    if (skill === 'vocabulaire') body = `<h3>Vocabulaire essentiel : ${esc(lang)}</h3><p class="small-muted">${esc(c.focus)}</p><div class="table-scroll"><table class="vocab-table"><thead><tr><th>Expression</th><th>Traduction</th><th>Exemple & Prononciation</th><th>Audio</th></tr></thead><tbody>${c.vocab.map((v) => `<tr><td><strong>${esc(v.w)}</strong></td><td>${esc(v.tr)}</td><td><div>${esc(v.ex)}</div><div class="small-muted">${esc(v.pr)}</div></td><td><button type="button" class="btn btn-outline btn-sm sp-btn" data-t="${esc(v.w)}"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> Écouter</button></td></tr>`).join('')}</tbody></table></div>`;
    else if (skill === 'grammaire') body = `<h3>Grammaire adaptée : ${esc(lang)}</h3><div class="soft-box"><strong>${esc(c.grammar.rule)}</strong><p class="mt-xs">${esc(c.grammar.explain)}</p></div><p class="mt-sm"><strong>Exercice corrigé :</strong> ${esc(c.grammar.q)}</p><div class="pill-tabs">${c.grammar.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div>`;
    else if (skill === 'comprehension_ecrite') body = `<h3>Compréhension écrite : ${esc(lang)}</h3><div class="soft-box decor-gradient">${esc(c.reading.txt)}</div><p class="mt-sm"><strong>${esc(c.reading.q)}</strong></p><div class="pill-tabs">${c.reading.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div>`;
    else if (skill === 'comprehension_orale') body = `<h3>Compréhension orale : ${esc(lang)}</h3><div class="soft-box"><div class="action-row"><button type="button" class="btn btn-primary btn-sm sp-btn" data-t="${esc(c.listening.dlg)}"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> Écouter le dialogue (${esc(c.speechCode)})</button><button type="button" class="btn btn-outline btn-sm sp-btn" data-t="${esc(c.listening.dlg)}"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg> Réécouter</button></div><p class="mt-sm"><em>${esc(c.listening.dlg)}</em></p></div><p class="mt-sm"><strong>${esc(c.listening.q)}</strong></p><div class="pill-tabs">${c.listening.opts.map((o, i) => `<button type="button" class="tab-pill q-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="q-fb" class="feedback-box hidden mt-sm"></div><div id="voice-status" class="small-muted mt-xs"></div>`;
    else if (skill === 'expression_ecrite') body = `<h3>Expression écrite : ${esc(lang)}</h3><p>${esc(c.write)}</p><textarea id="pr-wa" class="input" rows="4" placeholder="Saisissez votre texte en ${esc(lang)}…"></textarea><button type="button" id="pr-sw" class="btn btn-accent btn-sm mt-sm">Valider dans mon Passeport</button><div id="pr-wf" class="feedback-box hidden mt-sm"></div>`;
    else body = `<h3>Expression orale : ${esc(lang)}</h3><div class="soft-box decor-gradient"><strong>Consigne :</strong> ${esc(c.speak)}</div><div class="action-row"><button type="button" class="btn btn-primary btn-sm sp-btn" data-t="${esc(c.vocab[0].ex)}"><svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg> Écouter un modèle (${esc(c.speechCode)})</button><a href="#challenges" class="btn btn-accent btn-sm" id="pr-oral-ch">Enregistrer dans Challenges</a></div>`;
    ws.innerHTML = `<div class="card-surface"><div class="badges-row"><span class="badge badge-indigo">${esc(lang)} • Niveau : ${esc(lvl)}</span><span class="badge badge-accent">Objectif : ${esc(goal)}</span></div>${body}</div>`;
    if (P) P.cta(skill, lang, ws);
    ws.querySelectorAll('.sp-btn').forEach((b) => b.addEventListener('click', () => {
      if (!window.speechSynthesis) { const vs = document.getElementById('voice-status'); if (vs) vs.textContent = 'Synthèse vocale non prise en charge sur ce navigateur.'; return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(b.dataset.t); u.lang = c.speechCode; u.rate = 0.92;
      const m = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(c.speechCode.slice(0, 2)));
      if (m) u.voice = m;
      window.speechSynthesis.speak(u);
    }));
    const ans = skill === 'grammaire' ? c.grammar.ans : skill === 'comprehension_ecrite' ? c.reading.ans : skill === 'comprehension_orale' ? c.listening.ans : -1;
    ws.querySelectorAll('.q-opt').forEach((b) => b.addEventListener('click', () => {
      const fb = document.getElementById('q-fb');
      if (Number(b.dataset.i) === ans) { fb.className = 'feedback-box ok'; fb.textContent = 'Exact ! Réponse validée et ajoutée à votre Passeport.'; const d = Store.read(STORAGE_KEYS.completedPractice, []), k = `${lang}-${skill}`; if (!d.includes(k)) { d.push(k); Store.write(STORAGE_KEYS.completedPractice, d); } logHistory(`Exercice réussi : ${lang} (${skill})`); }
      else { fb.className = 'feedback-box err'; fb.textContent = 'Pas tout à fait. Relisez l’explication puis réessayez.'; }
      fb.classList.remove('hidden');
    }));
    document.getElementById('pr-sw')?.addEventListener('click', () => {
      const fb = document.getElementById('pr-wf');
      if (!document.getElementById('pr-wa').value.trim()) { fb.className = 'feedback-box err'; fb.textContent = 'Rédigez au moins une phrase.'; fb.classList.remove('hidden'); return; }
      const d = Store.read(STORAGE_KEYS.completedPractice, []), k = `${lang}-expression_ecrite`;
      if (!d.includes(k)) { d.push(k); Store.write(STORAGE_KEYS.completedPractice, d); }
      logHistory(`Expression écrite en ${lang}`); fb.className = 'feedback-box ok'; fb.textContent = 'Production enregistrée dans votre Passeport !'; fb.classList.remove('hidden');
    });
    document.getElementById('pr-oral-ch')?.addEventListener('click', (e) => { e.preventDefault(); navigateTo('challenges'); });
  };

  const renderChallenges = () => {
    const sel = document.getElementById('challenge-lang-select'), lang = sel.value, total = state.challengeDuration;
    sel.onchange = renderChallenges;
    const set = (window.ORILING_CHALLENGES || {})[lang]?.days || [];
    const dayOf = (d) => ({ ...(set[(d - 1) % set.length] || {}), day: d });
    const id = (d) => (lang === 'Anglais' ? d : `${lang}:${d}`);
    const done = Array.from({ length: total }, (_, i) => i + 1).filter((d) => Store.read(STORAGE_KEYS.completedDays, []).includes(id(d)));
    if (state.selectedDay > total) state.selectedDay = 1;
    const cnt = done.filter((d) => d <= total).length, pct = Math.round((cnt / total) * 100);
    document.getElementById('challenge-progress-label').textContent = `${cnt} / ${total} jours (${pct}%)`;
    document.getElementById('challenge-progress-bar').style.width = `${pct}%`;
    const grid = document.getElementById('challenge-days-grid');
    grid.innerHTML = Array.from({ length: total }).map((_, i) => `<button type="button" class="day-btn ${done.includes(i + 1) ? 'done' : ''} ${state.selectedDay === i + 1 ? 'active' : ''}" data-d="${i + 1}">J${i + 1}</button>`).join('');
    grid.querySelectorAll('.day-btn').forEach((b) => b.addEventListener('click', () => { state.selectedDay = Number(b.dataset.d); renderChallenges(); }));
    const info = dayOf(state.selectedDay);
    document.getElementById('challenge-day-detail').innerHTML = `<div class="card-top-row"><span class="badge badge-indigo">Jour ${info.day} / ${total}</span><span class="badge ${done.includes(info.day) ? 'badge-verified' : 'badge-indigo'}">${done.includes(info.day) ? 'Terminé' : 'À réaliser'}</span></div><h2>Jour ${info.day} : ${esc(info.title)}</h2><p>${esc(info.goal)}</p><div class="soft-box mb-md"><strong>Expressions utiles :</strong><ul class="clean-list mt-xs">${info.expressions.map((e) => `<li>• ${esc(e)}</li>`).join('')}</ul></div><div class="soft-box decor-gradient mb-md"><strong>Modèle :</strong> "${esc(info.sample)}"</div><button type="button" class="btn btn-accent" id="done-day-btn">${done.includes(info.day) ? 'Terminé <svg class="lu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>' : 'Valider le jour'}</button>`;
    document.getElementById('done-day-btn').addEventListener('click', () => { const cur = Store.read(STORAGE_KEYS.completedDays, []); if (!cur.includes(id(info.day))) { cur.push(id(info.day)); Store.write(STORAGE_KEYS.completedDays, cur); logHistory(`Challenge ${lang} : jour ${info.day}`); } renderChallenges(); });
    document.getElementById('video-day-select').innerHTML = Array.from({ length: total }).map((_, i) => `<option value="${i + 1}">Jour ${i + 1} : ${esc(dayOf(i + 1).title)}</option>`).join('');
    const vids = Store.read(STORAGE_KEYS.videos, []); document.getElementById('video-count-badge').textContent = `${vids.length} vidéo(s)`;
    document.getElementById('video-history-list').innerHTML = vids.length ? vids.map((v) => `<div class="soft-box"><strong>Jour ${esc(v.day)} : ${esc(v.fileName)}</strong><div class="small-muted">${esc(v.dateLabel)}</div></div>`).join('') : '<div class="soft-box">Aucune vidéo enregistrée pour le moment.</div>';
  };

  const renderOpportunities = () => {
    const langs = [...new Set(OFFICIAL_CERTIFICATIONS.map((c) => c.language))];
    fillSelect('filter-opp-lang', langs, 'Toutes langues');
    const q = norm(document.getElementById('filter-opp-search').value.trim()), la = document.getElementById('filter-opp-lang').value;
    const list = OFFICIAL_CERTIFICATIONS.filter((c) => (!la || c.language === la) && (!q || norm(`${c.title} ${c.language} ${c.usage} ${c.description}`).includes(q)));
    const grid = document.getElementById('opportunities-grid');
    grid.innerHTML = list.length ? langs.filter((l) => list.some((c) => c.language === l)).map((l) => `<section class="cert-group"><h3>${esc(l)}</h3><div class="grid-3">${list.filter((c) => c.language === l).map((c) => `<article class="card-surface card-flex-col"><div><h4>${esc(c.title)}</h4><p class="small-muted">${esc(c.usage)}</p><p>${esc(c.description)}</p></div><div class="action-row"><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" data-track="opportunity_click" data-t-item="${esc(c.id)}">Portail officiel</a><button type="button" class="btn btn-outline btn-sm opp-help-btn" data-id="${esc(c.id)}">Me faire accompagner</button></div></article>`).join('')}</div></section>`).join('') : '<div class="soft-box">Aucune certification correspondante.</div>';
    grid.querySelectorAll('.opp-help-btn').forEach((b) => b.addEventListener('click', () => { document.getElementById('cp-cert').value = b.dataset.id; document.getElementById('cert-prep').scrollIntoView({ behavior: 'smooth' }); }));
  };

  const renderPassport = () => {
    const u = Store.read(STORAGE_KEYS.user, null), d = Store.read(STORAGE_KEYS.completedDays, []), p = Store.read(STORAGE_KEYS.completedPractice, []), v = Store.read(STORAGE_KEYS.videos, []), o = Store.read(STORAGE_KEYS.orientations, []), h = Store.read(STORAGE_KEYS.history, []);
    document.getElementById('passport-user-name').innerHTML = u ? esc(u.fullName) : 'Apprenant Ori<span class="accent-coral">L</span>ing';
    document.getElementById('passport-user-meta').textContent = u ? `Langue prioritaire : ${u.language || 'Anglais'}${u.goal ? ` • Objectif : ${u.goal}` : ''} • Données enregistrées sur cet appareil` : 'Configurez votre profil pour personnaliser votre suivi.';
    document.getElementById('passport-avatar').innerHTML = u?.photo ? `<img src="${esc(u.photo)}" alt="Ma photo" />` : esc(u ? u.fullName.slice(0, 2).toUpperCase() : 'OL');
    document.getElementById('stat-days').textContent = String(d.length); document.getElementById('stat-exercises').textContent = String(d.length + p.length); document.getElementById('stat-videos').textContent = String(v.length); document.getElementById('stat-orientations').textContent = String(o.length);
    const ch = Math.min(100, Math.round((d.length / 30) * 100)), vid = Math.min(100, Math.round((v.length / 10) * 100)), pr = Math.min(100, Math.round((p.length / 8) * 100));
    document.getElementById('pp-challenge-pct').textContent = `${ch}%`; document.getElementById('pp-challenge-bar').style.width = `${ch}%`;
    document.getElementById('pp-video-pct').textContent = `${vid}%`; document.getElementById('pp-video-bar').style.width = `${vid}%`;
    document.getElementById('pp-practice-pct').textContent = `${pr}%`; document.getElementById('pp-practice-bar').style.width = `${pr}%`;
    document.getElementById('passport-history-list').innerHTML = h.length ? h.map((x) => `<div class="soft-box"><strong>${esc(x.label)}</strong> <span class="small-muted">${esc(x.date)}</span></div>`).join('') : '<div class="soft-box">Aucune activité enregistrée pour le moment.</div>';
  };

  const renderOriMessages = () => {
    const today = new Date().toISOString().slice(0, 10), qObj = Store.read(STORAGE_KEYS.oriQuota, { date: today, count: 0 }), used = qObj.date === today ? qObj.count : 0;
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
    if (has(['centre', 'ecole', 'institut', 'formation', 'trouver un centre', 'inscrire'])) return `OriLing sélectionne pour vous le meilleur centre${mCity ? ` à ${mCity}` : ''}${mLang ? ` en ${mLang}` : ''}.\n👉 Remplissez la fiche sur « Trouver un centre ».`;
    const hits = DIRECTORY_ITEMS.filter((d) => {
      const hay = norm(`${d.name} ${d.city} ${d.country} ${(d.languages || []).join(' ')} ${d.activities || ''}`);
      if (mCity && mLang) return norm(d.city).includes(norm(mCity)) && (d.languages || []).some((l) => norm(l) === norm(mLang));
      if (mLang) return (d.languages || []).some((l) => norm(l) === norm(mLang));
      if (mCity) return norm(d.city).includes(norm(mCity));
      return words.some((w) => w.length >= 4 && hay.includes(w));
    });
    if ((has(['club', 'espace', 'american', 'kennedy', 'caihong', 'excellence', 'dogbe', 'yee', 'rainbow']) || mCity) && hits.length) return `Voici ce que je trouve :\n${hits.slice(0, 4).map((h) => `• ${h.name} (${h.city}) — ${(h.languages || []).join(', ')}`).join('\n')}\n👉 Voir tous les filtres sur « Clubs & Espaces ».`;
    if (mCity) return `À ${mCity}, remplissez le formulaire « Trouver un centre » (« Trouver un centre ») pour recevoir votre orientation personnalisée sur WhatsApp.`;
    if (has(['prix', 'tarif', 'cout', 'combien', 'fcfa', 'kit', 'coaching', 'vip', 'chariow', 'payer'])) return 'Nos offres :\n• FREE : 0 FCFA (pratique 8 langues + défis)\n• PRACTICE PLUS : English Immersion Kit (20 000 FCFA) ou French Learning Guide (30 000 FCFA)\n• VIP COACHING : 20 000 FCFA/mois (+ kit 20 000 FCFA obligatoire) ou packs 3 mois (80 000 FCFA) / 6 mois (140 000 FCFA).\n👉 Détails sur « Offres & Coaching ».';
    if (has(['defi', 'challenge', 'speaking', 'video', '7 jour', '14 jour', '30 jour'])) return `Les défis 7, 14 et 30 jours fonctionnent pour toutes les 8 langues${mLang && mLang !== 'Fon' ? ` (dont ${mLang})` : ''} !\n👉 Voir « Challenges ».`;
    if (has(['niveau', 'test', 'ef set', 'efset', 'certif', 'ielts', 'toefl', 'delf', 'tcf', 'hsk', 'goethe', 'dele', 'bourse', 'opportunite'])) return 'Retrouvez les portails officiels et le test gratuit EF SET sur « Opportunités ».';
    if (has(['passeport', 'photo', 'profil'])) return 'Ajoutez votre photo et suivez vos progrès dans My Language Passport (« Mon profil »).';
    if (has(['avis', 'temoignage', 'commentaire', 'note'])) return 'Consultez et publiez votre avis directement sur la page d’accueil, section Avis.';
    if (mLang) return mLang === 'Fon' ? 'Le Fon se pratique au Club de langue de la bibliothèque Bénin Excellence (« Clubs & Espaces »).' : `Pratiquez ${mLang} gratuitement sur « Pratiquer » ou via un défi sur « Challenges » !`;
    return `Posez une question plus précise ou explorez :\n• « Trouver un centre » (Trouver un centre)\n• « Clubs & Espaces » (Clubs & Espaces)\n• « Pratiquer » (8 langues)\n• WhatsApp : ${WHATSAPP_URL}`;
  };

  document.addEventListener('DOMContentLoaded', () => {
    checkStylesheetLoaded(); applyTheme(); initImageFallbacks(); initScrollProgress(); setupScrollReveals();
    document.getElementById('current-year').textContent = String(new Date().getFullYear());
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; Store.write(STORAGE_KEYS.theme, state.theme); applyTheme(); });

    document.querySelectorAll('.nav-dropdown-trigger').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = btn.closest('.nav-dropdown'), open = !parent.classList.contains('open');
      closeAllDropdowns(); parent.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
    }));
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav-dropdown')) closeAllDropdowns(); });

    document.querySelectorAll('[data-route]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(el.dataset.route, el.dataset.scroll); }));
    document.querySelectorAll('.cert-jump').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: 'smooth' })));
    document.querySelectorAll('.scroll-to-plus').forEach((b) => b.addEventListener('click', () => document.getElementById('practice-plus')?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
    document.querySelectorAll('.jump-directory').forEach((b) => b.addEventListener('click', () => { state.dirCategory = b.dataset.cat; document.querySelectorAll('#directory-category-tabs .tab-pill').forEach((t) => t.classList.toggle('active', t.dataset.dirCat === state.dirCategory)); renderDirectory(); navigateTo('centres'); }));
    window.addEventListener('hashchange', () => { const r = (window.location.hash || '#accueil').replace('#', ''); if (r !== currentRoute) navigateTo(r); });
    document.getElementById('mobile-toggle-btn').addEventListener('click', () => { const h = document.getElementById('mobile-drawer').classList.toggle('hidden'); document.getElementById('mobile-toggle-btn').setAttribute('aria-expanded', String(!h)); });
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => { state.uiLang = b.dataset.uiLang; Store.write(STORAGE_KEYS.lang, state.uiLang); applyLang(); }));

    const shrink = (file) => new Promise((ok, ko) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = 256; c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 256, 256); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85)); };
      img.onerror = ko; img.src = url;
    });
    const openProfileModal = () => {
      const u = Store.read(STORAGE_KEYS.user, null) || {};
      let photo = u.photo || '';
      const opts = (list, cur) => list.map((o) => `<option ${o === cur ? 'selected' : ''}>${esc(o)}</option>`).join('');
      openModal('Mon profil Ori<span class="accent-coral">L</span>ing', `<form id="au-f" class="form-stack"><div class="field"><label for="au-photo">Ma photo</label><input type="file" id="au-photo" accept="image/*" /></div><div class="field"><label for="au-n">Nom et prénom *</label><input id="au-n" required value="${esc(u.fullName || '')}" /></div><div class="field"><label for="au-e">E-mail *</label><input type="email" id="au-e" required value="${esc(u.email || '')}" /></div><div class="field"><label for="au-l">Langue prioritaire</label><select id="au-l">${opts(['Anglais', 'Français', 'Mandarin', 'Allemand', 'Espagnol', 'Portugais', 'Italien', 'Russe'], u.language)}</select></div><div class="field"><label for="au-g">Mon objectif</label><select id="au-g">${opts(['Non précisé', 'Étudier à l’étranger', 'Obtenir une bourse', 'Travailler à l’international', 'Développer son activité', 'Voyager', 'Communiquer avec d’autres pays', 'Apprendre par passion'], u.goal)}</select></div><label class="consent-row"><input type="checkbox" id="au-c" ${u.fullName ? 'checked' : ''} /> <span>J’accepte que mon profil (nom, e-mail, langue, objectif) soit transmis à OriLing. Ma photo reste sur cet appareil.</span></label><button type="submit" class="btn btn-accent btn-full">Enregistrer</button>${u.fullName ? '<button type="button" id="lo-b" class="btn btn-outline btn-full">Réinitialiser mon profil</button>' : ''}</form>`);
      document.getElementById('lo-b')?.addEventListener('click', () => { localStorage.removeItem(STORAGE_KEYS.user); closeModal(); renderPassport(); });
      document.getElementById('au-photo').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { try { photo = await shrink(f); } catch (err) { e.target.value = ''; } } });
      document.getElementById('au-f').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!document.getElementById('au-c').checked) return;
        const v = (i) => document.getElementById(i).value.trim();
        Store.write(STORAGE_KEYS.user, { fullName: v('au-n'), email: v('au-e'), language: v('au-l'), goal: v('au-g') === 'Non précisé' ? '' : v('au-g'), photo });
        const p = Store.read(STORAGE_KEYS.user, {});
        postSheet({ type: 'profile', fullName: p.fullName, email: p.email, language: p.language, goal: p.goal }).catch(() => { /* le profil reste sur l'appareil */ });
        closeModal(); renderPassport();
      });
    };
    document.getElementById('auth-header-btn').addEventListener('click', openProfileModal);
    document.getElementById('auth-mobile-btn').addEventListener('click', openProfileModal);
    document.getElementById('passport-edit-btn').addEventListener('click', openProfileModal);
    document.getElementById('passport-print-btn')?.addEventListener('click', () => window.print());
    document.getElementById('passport-share-wa-btn')?.addEventListener('click', () => {
      const u = Store.read(STORAGE_KEYS.user, null), d = Store.read(STORAGE_KEYS.completedDays, []).length, p = Store.read(STORAGE_KEYS.completedPractice, []).length, v = Store.read(STORAGE_KEYS.videos, []).length;
      window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(`*Mon Passeport Linguistique OriLing*\n${u ? `Profil : ${u.fullName} (${u.language})\n` : ''}• Jours Challenge validés : ${d}/30\n• Exercices validés : ${d + p}\n• Vidéos locales : ${v}`)}`, '_blank', 'noopener,noreferrer');
    });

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
      e.preventDefault();
      const fb = document.getElementById('ori-feedback'), typeVal = document.getElementById('ori-type').value, typeLabel = { centre: 'Centre linguistique', club: 'Club de langues', espace: 'Espace culturel' }[typeVal] || '';
      const name = document.getElementById('ori-name').value.trim(), email = document.getElementById('ori-email').value.trim(), wa = document.getElementById('ori-whatsapp').value.trim(), loc = document.getElementById('ori-location').value.trim(), lang = document.getElementById('ori-language').value, goal = document.getElementById('ori-goal').value, format = document.getElementById('ori-format').value, budget = document.getElementById('ori-budget').value, avail = document.getElementById('ori-availability').value.trim(), lr = document.getElementById('ori-level').value, level = lr === 'Non déterminé' && state.estLevel ? state.estLevel : lr;
      if (!name || !email || !wa || !loc || !lang || !goal) { fb.className = 'feedback-box err'; fb.textContent = 'Merci de remplir tous les champs obligatoires (*).'; fb.classList.remove('hidden'); return; }
      if (!document.getElementById('ori-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Cochez la case d’envoi avant de continuer.'; fb.classList.remove('hidden'); return; }
      const list = Store.read(STORAGE_KEYS.orientations, []); list.unshift({ name, lang, goal, loc, level, createdAt: new Date().toISOString() }); Store.write(STORAGE_KEYS.orientations, list); logHistory(`Orientation (${lang} : ${goal})`);
      const waHref = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, voici ma demande d'orientation :\n- Nom : ${name}\n- Email : ${email}\n- WhatsApp : ${wa}\n- Lieu : ${loc}\n- Langue : ${lang}\n- Objectif : ${goal}\n- Niveau : ${level}\n- Format : ${format}\n- Budget : ${budget}${typeLabel ? `\n- Type de structure : ${typeLabel}` : ''}${avail ? `\n- Précision : ${avail}` : ''}`)}`;
      window.open(waHref, '_blank', 'noopener,noreferrer');
      fb.className = 'feedback-box ok'; fb.innerHTML = `Message préparé pour WhatsApp. <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-link">Envoyer à OriLing sur WhatsApp</a>.`; fb.classList.remove('hidden');
      const matches = matchStructures(lang, typeVal, loc).slice(0, 6), out = document.getElementById('ori-pathway-output');
      A.track('orientation_request_prepared', { language: lang, goal, structure_type: typeVal || 'indifferent' });
      const matchHtml = matches.length ? `<ul class="clean-list mt-xs mb-md">${matches.map((m) => `<li>• <strong>${esc(m.name)}</strong> <span class="small-muted">(${esc(m.city)}, ${esc(m.country)})${m.near ? ' : proche de votre zone' : ''}</span></li>`).join('')}</ul>` : '<p class="small-muted">Aucune structure du catalogue ne correspond encore à ces critères : l’équipe OriLing étudiera votre demande. Vous pouvez aussi pratiquer gratuitement.</p>';
      out.className = 'card-surface decor-gradient'; out.innerHTML = `<h3>Récapitulatif Ori<span class="accent-coral">L</span>ing</h3><p><strong>Langue :</strong> ${esc(lang)} • <strong>Objectif :</strong> ${esc(goal)} • <strong>Niveau :</strong> ${esc(level)}${typeLabel ? ` • <strong>Type :</strong> ${esc(typeLabel)}` : ''}</p><p class="small-muted mb-0"><strong>Structures pour cette langue :</strong></p>${matchHtml}<div class="action-row"><a href="#centres" class="btn btn-outline btn-sm" data-route="centres" id="ori-see-dir">Parcourir le catalogue</a><button type="button" class="btn btn-primary btn-sm" id="ori-print-btn">Imprimer / PDF</button><a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">Ouvrir WhatsApp</a></div>`; out.classList.remove('hidden');
      document.getElementById('ori-see-dir').addEventListener('click', (ev) => { ev.preventDefault(); navigateTo('centres'); });
      document.getElementById('ori-print-btn').addEventListener('click', () => window.print());
    });

    document.querySelectorAll('.coaching-select-btn').forEach((b) => b.addEventListener('click', () => document.getElementById('coaching-form').scrollIntoView({ behavior: 'smooth' })));
    document.getElementById('coaching-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fb = document.getElementById('coach-feedback'), name = document.getElementById('coach-name').value.trim(), contact = document.getElementById('coach-contact').value.trim(), plan = document.getElementById('coach-plan').value, lang = document.getElementById('coach-lang').value.trim();
      if (!name || !contact || !document.getElementById('coach-kit-check').checked || !document.getElementById('coach-consent').checked) { fb.className = 'feedback-box err'; fb.textContent = 'Renseignez vos coordonnées et cochez les deux cases.'; fb.classList.remove('hidden'); return; }
      const waHref = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, demande VIP Coaching :\n- Nom : ${name}\n- Contact : ${contact}\n- Formule : ${plan}${lang ? `\n- Langue/Niveau : ${lang}` : ''}\n- Kit numérique (20 000 FCFA) : prérequis compris`)}`;
      window.open(waHref, '_blank', 'noopener,noreferrer'); logHistory(`Demande ${plan}`);
      fb.className = 'feedback-box ok'; fb.innerHTML = `Message prêt pour WhatsApp. <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-link">Envoyer sur WhatsApp</a>.`; fb.classList.remove('hidden');
    });

    ['pf-country', 'pf-city', 'pf-lang', 'pf-service', 'pf-mode'].forEach((id) => document.getElementById(id)?.addEventListener('change', renderPartnersPage));
    document.getElementById('pf-reset')?.addEventListener('click', () => { ['pf-country', 'pf-city', 'pf-lang', 'pf-service', 'pf-mode'].forEach((id) => { const el = document.getElementById(id); if (el) el.value = ''; }); renderPartnersPage(); });
    document.getElementById('directory-category-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-dir-cat]'); if (!b) return; state.dirCategory = b.dataset.dirCat; document.querySelectorAll('#directory-category-tabs .tab-pill').forEach((p) => p.classList.toggle('active', p === b)); renderDirectory(); });
    ['filter-dir-search', 'filter-dir-country', 'filter-dir-city', 'filter-dir-lang', 'filter-dir-activity', 'filter-dir-mode'].forEach((id) => { const el = document.getElementById(id); el.addEventListener('input', renderDirectory); if (el.tagName === 'SELECT') el.addEventListener('change', renderDirectory); });
    document.getElementById('reset-dir-filters').addEventListener('click', () => { ['filter-dir-search', 'filter-dir-country', 'filter-dir-city', 'filter-dir-lang', 'filter-dir-activity', 'filter-dir-mode'].forEach((id) => { document.getElementById(id).value = ''; }); renderDirectory(); });
    ['pr-lang-select', 'pr-level-select', 'pr-goal-select', 'pr-skill-select'].forEach((id) => document.getElementById(id).addEventListener('change', renderPractice));
    document.getElementById('challenge-duration-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-duration]'); if (!b) return; state.challengeDuration = Number(b.dataset.duration); document.querySelectorAll('#challenge-duration-tabs .tab-pill').forEach((p) => p.classList.toggle('active', p === b)); renderChallenges(); });

    const fi = document.getElementById('video-file-input'), dz = document.getElementById('video-drop-zone');
    const pickVideo = (f) => { if (!f || !f.type.startsWith('video/')) return; if (state.videoUrl) URL.revokeObjectURL(state.videoUrl); state.videoFile = f; state.videoUrl = URL.createObjectURL(f); document.getElementById('video-file-name').textContent = f.name; document.getElementById('video-preview-player').src = state.videoUrl; document.getElementById('video-preview-container').classList.remove('hidden'); };
    document.getElementById('video-pick-btn').addEventListener('click', () => fi.click());
    fi.addEventListener('change', () => pickVideo(fi.files?.[0]));
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag-over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
    dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('drag-over'); pickVideo(e.dataTransfer?.files?.[0]); });
    document.getElementById('video-submit-form').addEventListener('submit', (e) => { e.preventDefault(); const fb = document.getElementById('video-feedback'); if (!state.videoFile) { fb.className = 'feedback-box err'; fb.textContent = 'Sélectionnez d’abord une vidéo.'; fb.classList.remove('hidden'); return; } const vids = Store.read(STORAGE_KEYS.videos, []); vids.unshift({ day: document.getElementById('video-day-select').value, fileName: state.videoFile.name, dateLabel: new Date().toLocaleDateString('fr-FR') }); Store.write(STORAGE_KEYS.videos, vids); logHistory(`Vidéo locale Jour ${vids[0].day}`); fb.className = 'feedback-box ok'; fb.textContent = 'Vidéo enregistrée dans votre suivi local.'; fb.classList.remove('hidden'); renderChallenges(); });

    ['filter-opp-search', 'filter-opp-lang'].forEach((id) => { const el = document.getElementById(id); el.addEventListener('input', renderOpportunities); if (el.tagName === 'SELECT') el.addEventListener('change', renderOpportunities); });
    document.getElementById('open-global-report').addEventListener('click', () => openReportModal('Plateforme OriLing'));
    document.getElementById('open-legal-modal').addEventListener('click', () => {
      const gaOn = Boolean(window.OriLingAnalytics && window.OriLingAnalytics.enabled);
      openModal('Mentions légales & Confidentialité', `<div class="form-stack small-muted legal-text"><p><strong>OriLing</strong> : Plateforme d’orientation linguistique, d’accompagnement à l’apprentissage des langues et d’accès aux opportunités internationales (Bénin, Ghana & Afrique de l’Ouest). Contact : <a class="inline-link" href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.</p><p><strong>Données du Passeport.</strong> Vos progrès, votre profil et vos historiques restent dans votre navigateur, sur votre appareil. Ils ne sont pas envoyés à OriLing.</p><p><strong>Demandes d’orientation, de coaching et signalements.</strong> Ces formulaires préparent un message WhatsApp que vous envoyez vous-même au +229 43 37 74 31.</p><p><strong>Formulaire « Collaborer avec OriLing ».</strong> Les informations saisies sont transmises par un service d’envoi de formulaires à l’adresse ${esc(CONTACT_EMAIL)}, uniquement pour traiter votre demande, avec votre consentement.</p><p><strong>Mesure d’audience.</strong> ${gaOn ? 'Avec votre accord uniquement, OriLing utilise Google Analytics 4 pour obtenir des statistiques anonymes d’audience (pages consultées, provenance, clics sur les boutons et liens). Aucun nom, e-mail, téléphone, mot de passe ni contenu de formulaire n’est transmis. Vous pouvez modifier votre choix à tout moment via « Gérer mes préférences de mesure d’audience » en bas de page.' : 'Aucun outil de mesure d’audience n’est actif sur ce site pour le moment.'}</p><p><strong>Liens externes.</strong> Chariow, EF SET, WhatsApp, Facebook et les sites des structures sont des services tiers soumis à leurs propres conditions.</p></div>`);
    });

    document.getElementById('assistant-toggle').addEventListener('click', () => { document.getElementById('assistant-box').classList.toggle('hidden'); renderOriMessages(); });
    document.getElementById('assistant-close').addEventListener('click', () => document.getElementById('assistant-box').classList.add('hidden'));
    document.getElementById('assistant-form').addEventListener('submit', (e) => {
      e.preventDefault(); const inp = document.getElementById('assistant-input'), q = inp.value.trim(); if (!q) return;
      const today = new Date().toISOString().slice(0, 10), qObj = Store.read(STORAGE_KEYS.oriQuota, { date: today, count: 0 }), count = qObj.date === today ? qObj.count : 0;
      if (count >= 10) { state.oriMessages.push({ role: 'assistant', text: `Limite quotidienne atteinte. Contacte-nous sur WhatsApp : ${WHATSAPP_URL}` }); renderOriMessages(); return; }
      state.oriMessages.push({ role: 'user', text: q }); inp.value = ''; Store.write(STORAGE_KEYS.oriQuota, { date: today, count: count + 1 });
      state.oriMessages.push({ role: 'assistant', text: buildOriReply(q) }); renderOriMessages();
    });

    window.OriLingGo = (route, anchor) => navigateTo(route, anchor);

    const certSel = document.getElementById('cp-cert');
    certSel.innerHTML = '<option value="">Choisir</option>' + uniq(OFFICIAL_CERTIFICATIONS.map((c) => c.language)).map((l) => `<optgroup label="${esc(l)}">${OFFICIAL_CERTIFICATIONS.filter((c) => c.language === l).map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</optgroup>`).join('');
    document.getElementById('cert-prep-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (id) => document.getElementById(id).value.trim(), fb = document.getElementById('cp-feedback'), show = (cls, html) => { fb.className = `feedback-box ${cls}`; fb.innerHTML = html; fb.classList.remove('hidden'); };
      const cert = OFFICIAL_CERTIFICATIONS.find((c) => c.id === v('cp-cert'));
      if (!v('cp-name') || !v('cp-phone') || !cert || !v('cp-level') || !v('cp-city')) return show('err', 'Merci de remplir tous les champs obligatoires (*).');
      if (v('cp-phone').replace(/\D/g, '').length < 8) return show('err', 'Indiquez un numéro WhatsApp valide.');
      if (!document.getElementById('cp-consent').checked) return show('err', 'Cochez la case de consentement pour continuer.');
      const href = `${WHATSAPP_URL}?text=${encodeURIComponent(`Bonjour OriLing, je souhaite être mis(e) en relation avec un centre de préparation.\n- Nom : ${v('cp-name')}\n- WhatsApp : ${v('cp-phone')}\n- Certification : ${cert.title} (${cert.language})\n- Niveau actuel : ${v('cp-level')}\n- Ville : ${v('cp-city')}\n- Format souhaité : ${v('cp-format')}${v('cp-date') ? `\n- Date d’examen visée : ${v('cp-date')}` : ''}`)}`;
      window.open(href, '_blank', 'noopener,noreferrer');
      A.track('certification_prep_request_prepared', { certification: cert.title, language: cert.language });
      show('ok', `Votre message est prêt. La demande n’est transmise que lorsque vous l’envoyez dans WhatsApp. <a class="inline-link" href="${href}" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>`);
    });

    const collabForm = document.getElementById('collab-form'), collabFb = document.getElementById('collab-feedback'), showCollab = (cls, html) => { collabFb.className = `feedback-box ${cls}`; collabFb.innerHTML = html; collabFb.classList.remove('hidden'); };
    collabForm.addEventListener('submit', (e) => {
      e.preventDefault(); if (document.getElementById('collab-honey').value) return;
      const v = (id) => document.getElementById(id).value.trim(), data = { nom_prenom: v('collab-name'), email: v('collab-email'), telephone_whatsapp: v('collab-phone'), organisation: v('collab-org'), type_structure: v('collab-type'), pays: v('collab-country'), ville: v('collab-city'), langues: v('collab-langs'), site_ou_reseaux: v('collab-web') || 'Non renseigné', type_collaboration: v('collab-kind'), message: v('collab-message') };
      if (['nom_prenom', 'email', 'telephone_whatsapp', 'organisation', 'type_structure', 'pays', 'ville', 'langues', 'type_collaboration', 'message'].some((k) => !data[k])) return showCollab('err', 'Merci de remplir tous les champs obligatoires (*).');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return showCollab('err', 'L’adresse e-mail saisie ne semble pas valide.');
      if (!document.getElementById('collab-consent').checked) return showCollab('err', 'Cochez la case de consentement pour envoyer votre demande.');
      const url = `${WHATSAPP_URL}?text=${encodeURIComponent(['*DEMANDE DE COLLABORATION ORILING*', '', ...Object.entries(data).map(([k, val]) => `${k.replace(/_/g, ' ')} : ${val}`)].join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      showCollab('ok', `WhatsApp s’ouvre avec votre demande : appuyez sur « Envoyer » pour la transmettre. <a class="inline-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>`);
      postSheet({ type: 'collaboration', ...data }).catch(() => { /* la demande part aussi par WhatsApp */ });
      A.track('collaboration_form_submitted', { structure_type: data.type_structure, country: data.pays, collaboration_type: data.type_collaboration });
    });

    document.getElementById('centre-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (id) => document.getElementById(id).value.trim() || '-', d = new Date(), ref = `OL-${d.toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`, checkedCity = document.querySelector('input[name="cf-city"]:checked');
      if (!checkedCity) return;
      const url = `${WHATSAPP_URL}?text=${encodeURIComponent(['*FICHE D’ORIENTATION ORILING*', `Réf : ${ref}`, `Date : ${d.toLocaleDateString('fr-FR')}`, '', '*Contact*', `Nom : ${v('cf-name')}`, `WhatsApp : ${v('cf-phone')}`, `Ville : ${checkedCity.value}`, `Quartier : ${v('cf-area')}`, '', '*Projet*', `Langue : ${v('cf-lang')}`, `Objectif : ${v('cf-goal')}`, `Niveau : ${v('cf-level')}`, `Pour : ${v('cf-who')}`, '', '*Organisation*', `Début : ${v('cf-start')}`, `Disponibilités : ${v('cf-time')}`, `Budget : ${v('cf-budget')}`].join('\n'))}`;
      document.getElementById('cf-link').href = url; document.getElementById('cf-done').classList.remove('hidden'); window.open(url, '_blank', 'noopener,noreferrer');
    });
    document.querySelectorAll('input[name="cf-city"]').forEach((r) => r.addEventListener('change', () => { document.getElementById('cf-title').textContent = `Trouvez votre centre linguistique à ${r.value}, ${r.value === 'Accra' ? 'Ghana' : 'Bénin'}`; }));
    document.querySelectorAll('[data-city]').forEach((a) => a.addEventListener('click', () => { const r = document.querySelector(`input[name="cf-city"][value="${a.dataset.city}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } }));

    const SCRIPT_URL = String((window.ORILING_CONFIG || {}).GOOGLE_SCRIPT_URL || '').trim(), KEYS = { localReviews: 'oriling_prod_reviews' };
    state.reviewRating = 5;
    const postSheet = async (payload) => {
    if (!SCRIPT_URL) throw new Error('no-url');
    const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || 'failed');
    return out;
  };
    const renderReviews = (reviews) => {
    const grid = document.getElementById('reviews-grid'); if (!grid) return;
    grid.innerHTML = reviews.length ? reviews.map((r) => `<article class="review-card"><div><div class="review-stars" aria-label="${r.rating}/5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div><p class="review-quote">« ${esc(r.message)} »</p></div><div class="review-author"><div class="review-avatar-dot">${esc(r.name.slice(0, 2).toUpperCase())}</div><div><strong>${esc(r.name)}</strong><div class="small-muted">${esc([r.role, r.date].filter(Boolean).join(' • '))}</div></div></div></article>`).join('') : '<div class="soft-box">Soyez la première personne à partager votre avis sur OriLing !</div>';
  };

  const initReviews = async () => {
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
    initReviews();
    applyLang(); syncPartnersMarquee(); renderPartnersPage(); renderPartnerCardsInto('community-partners-grid'); renderDirectory(); renderPractice(); renderChallenges(); renderOpportunities(); renderPassport(); renderOriMessages();
    navigateTo((window.location.hash || '#accueil').replace('#', ''));
  });
})();