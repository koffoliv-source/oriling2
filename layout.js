/* OriLing — En-tête, Pied de page, Assistant Ori, Consentement et Modale partagés */
(() => {
  'use strict';
  const page = document.body.dataset.page || 'accueil';
  const act = (p) => (page === p ? ' active' : '');
  const grpAct = (arr) => (arr.includes(page) ? ' active' : '');

  const headerHost = document.getElementById('oriling-header');
  if (headerHost) {
    headerHost.innerHTML = `
      <header class="site-header" id="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand-logo" aria-label="OriLing Accueil">
            <span class="logo-emblem" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"></circle><polygon points="15 9 13 13 9 15 11 11 15 9" fill="#FB7D63" stroke="#FB7D63"></polygon></svg>
            </span>
            <span class="brand-wordmark">Ori<span class="accent-coral">L</span>ing</span>
          </a>

          <nav class="desktop-nav" aria-label="Navigation principale">
            <a href="index.html" class="nav-item${act('accueil')}" data-i18n="navHome">Accueil</a>
            <div class="nav-dropdown">
              <button type="button" class="nav-item nav-dropdown-trigger${grpAct(['orientation', 'centres', 'clubs'])}" aria-expanded="false">
                <span data-i18n="navGroupOrient">S’orienter</span> <span class="chevron" aria-hidden="true">▾</span>
              </button>
              <div class="nav-dropdown-menu">
                <a href="orientation.html" class="nav-item nav-subitem${act('orientation')}" data-i18n="navOrientation">Orientation personnalisée</a>
                <a href="centres.html" class="nav-item nav-subitem${act('centres')}" data-i18n="navPartners">Trouver un centre</a>
                <a href="clubs.html" class="nav-item nav-subitem${act('clubs')}" data-i18n="navDirectory">Clubs & Espaces culturels</a>
              </div>
            </div>
            <div class="nav-dropdown">
              <button type="button" class="nav-item nav-dropdown-trigger${grpAct(['pratique', 'challenges'])}" aria-expanded="false">
                <span data-i18n="navGroupLearn">Pratiquer</span> <span class="chevron" aria-hidden="true">▾</span>
              </button>
              <div class="nav-dropdown-menu">
                <a href="pratique.html" class="nav-item nav-subitem${act('pratique')}" data-i18n="navPractice">Pratique gratuite (8 langues)</a>
                <a href="challenges.html" class="nav-item nav-subitem${act('challenges')}" data-i18n="navChallenges">Challenges 7 / 14 / 30 jours</a>
              </div>
            </div>
            <a href="offres.html" class="nav-item${act('offres')}" data-i18n="navCoaching">Offres & Coaching</a>
            <div class="nav-dropdown">
              <button type="button" class="nav-item nav-dropdown-trigger${grpAct(['opportunites', 'communaute', 'passeport'])}" aria-expanded="false">
                <span data-i18n="navGroupExplore">Écosystème</span> <span class="chevron" aria-hidden="true">▾</span>
              </button>
              <div class="nav-dropdown-menu">
                <a href="opportunites.html" class="nav-item nav-subitem${act('opportunites')}" data-i18n="navOpportunities">Opportunités & Certifications</a>
                <a href="communaute.html" class="nav-item nav-subitem${act('communaute')}" data-i18n="navCommunity">Communauté OriLing</a>
                <a href="passeport.html" class="nav-item nav-subitem${act('passeport')}" data-i18n="navPassport">My Language Passport</a>
              </div>
            </div>
            <a href="collaborer.html" class="nav-item nav-item-cta${act('collaborer')}" data-i18n="navCollab">Collaborer</a>
          </nav>

          <div class="header-controls">
            <button type="button" class="icon-toggle-btn" id="theme-toggle-btn" aria-label="Basculer thème clair ou sombre" title="Mode clair / sombre">
              <span class="theme-icon-sun" aria-hidden="true">☀️</span>
              <span class="theme-icon-moon hidden" aria-hidden="true">🌙</span>
            </button>
            <div class="lang-toggle" role="group" aria-label="Langue d'interface">
              <button type="button" class="lang-btn active" data-ui-lang="fr">FR</button>
              <button type="button" class="lang-btn" data-ui-lang="en">EN</button>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="auth-header-btn" data-i18n="btnProfile">Mon profil</button>
            <button type="button" class="mobile-toggle-btn" id="mobile-toggle-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Menu">☰</button>
          </div>
        </div>

        <div class="mobile-drawer hidden" id="mobile-drawer">
          <a href="index.html" class="mobile-nav-item${act('accueil')}" data-i18n="navHome">Accueil</a>
          <a href="orientation.html" class="mobile-nav-item${act('orientation')}" data-i18n="navOrientation">Orientation</a>
          <a href="centres.html" class="mobile-nav-item${act('centres')}" data-i18n="navPartners">Trouver un centre</a>
          <a href="clubs.html" class="mobile-nav-item${act('clubs')}" data-i18n="navDirectory">Clubs & Espaces</a>
          <a href="pratique.html" class="mobile-nav-item${act('pratique')}" data-i18n="navPractice">Pratique gratuite</a>
          <a href="challenges.html" class="mobile-nav-item${act('challenges')}" data-i18n="navChallenges">Challenges</a>
          <a href="offres.html" class="mobile-nav-item${act('offres')}" data-i18n="navCoaching">Offres & Coaching</a>
          <a href="opportunites.html" class="mobile-nav-item${act('opportunites')}" data-i18n="navOpportunities">Opportunités</a>
          <a href="communaute.html" class="mobile-nav-item${act('communaute')}" data-i18n="navCommunity">Communauté</a>
          <a href="passeport.html" class="mobile-nav-item${act('passeport')}" data-i18n="navPassport">Passeport</a>
          <a href="collaborer.html" class="mobile-nav-item mobile-nav-cta${act('collaborer')}" data-i18n="navCollab">Collaborer</a>
          <button type="button" class="btn btn-primary btn-full" id="auth-mobile-btn" data-i18n="btnProfile">Mon profil</button>
        </div>
      </header>`;
  }

  const footerHost = document.getElementById('oriling-footer');
  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <span class="brand-wordmark footer-logo">Ori<span class="accent-coral">L</span>ing</span>
            <p class="footer-note">Boussole pour un parcours linguistique réussi.</p>
            <p class="footer-sub">Plus de 500 personnes déjà orientées — Bénin, Ghana & Afrique de l’Ouest.</p>
          </div>
          <div class="footer-col">
            <h4>Réseaux & Contact officiel</h4>
            <a href="mailto:oriling.contact@gmail.com" data-track="contact_click" data-t-method="email" data-t-location="footer">oriling.contact@gmail.com</a>
            <a href="https://wa.me/22943377431" target="_blank" rel="noopener noreferrer" data-track="contact_click" data-t-method="whatsapp" data-t-location="footer">WhatsApp : +229 43 37 74 31</a>
            <a href="https://whatsapp.com/channel/0029VbCtlY3HwXb8VerVnt0Y" target="_blank" rel="noopener noreferrer" data-track="social_click" data-t-network="whatsapp_channel" data-t-location="footer">Rejoindre notre chaîne WhatsApp</a>
            <a href="https://www.facebook.com/profile.php?id=61591457047743" target="_blank" rel="noopener noreferrer" data-track="social_click" data-t-network="facebook" data-t-location="footer">Suivre OriLing sur Facebook</a>
          </div>
          <div class="footer-col">
            <h4>Informations & Langue</h4>
            <a href="collaborer.html">Collaborer avec OriLing</a>
            <button type="button" class="footer-link-btn" id="open-legal-modal">Mentions légales & Confidentialité</button>
            <button type="button" class="footer-link-btn hidden" id="open-cookie-settings">Gérer mes préférences de mesure d’audience</button>
            <button type="button" class="footer-link-btn" id="open-global-report">Signaler une information incorrecte</button>
            <div class="lang-toggle mt-xs">
              <button type="button" class="lang-btn active" data-ui-lang="fr">Français</button>
              <button type="button" class="lang-btn" data-ui-lang="en">English</button>
            </div>
          </div>
        </div>
        <div class="footer-bottom">© <span id="current-year"></span> Ori<span class="accent-coral">L</span>ing — Boussole pour un parcours linguistique réussi.</div>
      </footer>

      <div class="assistant-wrapper">
        <button type="button" id="assistant-toggle" class="assistant-fab">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FB7D63" stroke-width="2.3" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polygon points="15 9 13 13 9 15 11 11 15 9" fill="#FB7D63"></polygon></svg>
          <span>Ori – Votre assistant linguistique</span>
        </button>
        <div id="assistant-box" class="assistant-box hidden">
          <div class="assistant-header">
            <div class="assistant-title-wrap">
              <span class="ori-avatar-neutral"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3730A3" stroke-width="2.2"><circle cx="12" cy="12" r="9"></circle><polygon points="15 9 13 13 9 15 11 11 15 9" fill="#FB7D63" stroke="#FB7D63"></polygon></svg></span>
              <div><strong>Ori – Votre assistant linguistique</strong><div id="assistant-quota" class="assistant-sub">10/10 échanges restants</div></div>
            </div>
            <button type="button" id="assistant-close" class="icon-btn-white" aria-label="Fermer l’assistant">✕</button>
          </div>
          <div id="assistant-messages" class="assistant-messages"></div>
          <div class="assistant-quick" id="assistant-quick">
            <button type="button" class="ori-chip" data-ori-q="Trouver un centre">Trouver un centre</button>
            <button type="button" class="ori-chip" data-ori-q="Clubs à Cotonou">Clubs à Cotonou</button>
            <button type="button" class="ori-chip" data-ori-q="Tarifs coaching">Tarifs coaching</button>
            <button type="button" class="ori-chip" data-ori-q="Défis 30 jours">Défis 30 jours</button>
          </div>
          <form id="assistant-form" class="assistant-form">
            <input type="text" id="assistant-input" maxlength="400" placeholder="Langue, ville, club, défi ou tarif…" />
            <button type="submit" class="btn btn-accent btn-sm">Envoyer</button>
          </form>
        </div>
      </div>

      <div id="consent-banner" class="consent-banner hidden" role="dialog" aria-modal="false" aria-labelledby="consent-title">
        <div class="consent-text">
          <strong id="consent-title">Mesure d’audience</strong>
          <p>Ori<span class="accent-coral">L</span>ing utilise Google Analytics 4 pour mesurer son audience statistique. <button type="button" class="link-btn" id="consent-more">En savoir plus</button></p>
        </div>
        <div class="consent-actions">
          <button type="button" class="btn btn-outline btn-sm" id="consent-refuse">Refuser</button>
          <button type="button" class="btn btn-primary btn-sm" id="consent-accept">Accepter</button>
        </div>
      </div>

      <div id="oriling-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <div class="modal-panel">
          <div class="modal-head"><h3 id="modal-heading">Ori<span class="accent-coral">L</span>ing</h3><button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Fermer">✕</button></div>
          <div id="modal-content"></div>
        </div>
      </div>`;
  }
})();
