/**
 * Point d'entrée de production — Babana Partner
 *
 * À indiquer comme « Entry file » sur Hostinger (ou lancer `npm start`).
 * Prérequis : `npm run build` doit avoir été exécuté.
 *
 * Ce fichier ne fait volontairement aucun import statique :
 *  1. il charge un éventuel fichier .env (les variables définies dans le panneau
 *     de l'hébergeur restent prioritaires) ;
 *  2. il force NODE_ENV=production AVANT que React ne soit chargé. Sans cela,
 *     React utilise sa version de développement côté serveur (beaucoup plus
 *     lente et gourmande en CPU). Inutile donc de définir NODE_ENV chez
 *     l'hébergeur — ce qui casserait l'installation des outils de build ;
 *  3. il démarre l'application Express (server/app.js).
 *
 * Pas de top-level await : le fichier reste chargeable par les lanceurs qui
 * font require() du point d'entrée (Passenger / LiteSpeed).
 */
import("dotenv/config")
  .then(() => {
    process.env.NODE_ENV = process.env.NODE_ENV || "production";
    return import("./server/app.js");
  })
  .catch((error) => {
    console.error("[babana-partner-web] Échec du démarrage :", error);
    process.exit(1);
  });
