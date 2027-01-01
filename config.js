/* ==========================================================================
   OriLing — CONFIGURATION (seul fichier à modifier pour brancher les services)
   --------------------------------------------------------------------------
   ⚠ Ne JAMAIS écrire ici de mot de passe ni de clé secrète : ce fichier est
   public (visible par tous les visiteurs). Un identifiant de mesure GA4 et une
   adresse d'envoi de formulaire sont publics par nature : aucun risque.
   ========================================================================== */
window.ORILING_CONFIG = {
  GOOGLE_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbylXv2OGCsHuYRbpjdxnQIHrEjoeGWip84TiY-n3dtr6Dwi7egwBgjbEjrxxzpN35Pm/exec',


  /* 1) GOOGLE ANALYTICS 4 ------------------------------------------------
     Collez ici votre identifiant de mesure, de la forme "G-XXXXXXXXXX"
     (GA4 > Admin > Flux de données > votre flux Web > « ID de mesure »).
     Tant que ce champ est vide : AUCUN traceur n'est chargé, AUCUN bandeau
     de cookies n'est affiché. Voir GUIDE_GA4.md. */
  GA4_MEASUREMENT_ID: '',

  /* 3) CONTACT OFFICIEL --------------------------------------------------- */
  CONTACT_EMAIL: 'oriling.contact@gmail.com'
};
