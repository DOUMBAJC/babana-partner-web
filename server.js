/**
 * Serveur de production — Babana Partner
 *
 * À indiquer comme « Entry file » sur Hostinger (ou lancer `npm start`).
 * Prérequis : `npm run build` doit avoir été exécuté.
 *
 * ⚠️ Ce fichier doit rester AUTONOME (aucun import d'un autre fichier du projet
 * hormis ./build/...) : le preset « React Router » de Hostinger ne copie sur le
 * serveur que ce fichier d'entrée, le dossier build/ et node_modules.
 *
 * Tout est chargé dynamiquement, dans cet ordre :
 *  1. un éventuel fichier .env (les variables définies chez l'hébergeur restent
 *     prioritaires) ;
 *  2. NODE_ENV est forcé à "production" AVANT que React ne soit chargé. Sans
 *     cela, React utilise sa version de développement côté serveur (beaucoup
 *     plus lente et gourmande en CPU). Inutile de définir NODE_ENV chez
 *     l'hébergeur — ce qui casserait l'installation des outils de build ;
 *  3. Express et le build React Router, puis démarrage du serveur.
 *
 * Pas de top-level await : le fichier reste chargeable par les lanceurs qui
 * font require() du point d'entrée (Passenger / LiteSpeed).
 */
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Chemins absolus : le serveur fonctionne quel que soit le dossier de lancement
const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.join(ROOT_DIR, "build", "client");
const SERVER_BUILD = path.join(ROOT_DIR, "build", "server", "index.js");

// PORT est fourni par l'hébergeur. Il peut s'agir d'un numéro ou, sur certains
// lanceurs, d'un chemin de socket : on gère les deux cas.
const RAW_PORT = process.env.PORT || "3000";
const HOST = process.env.HOST || "0.0.0.0";

async function main() {
  await import("dotenv/config");
  process.env.NODE_ENV = process.env.NODE_ENV || "production";

  const [{ default: express }, { default: compression }, { createRequestHandler }, build] =
    await Promise.all([
      import("express"),
      import("compression"),
      import("@react-router/express"),
      import(pathToFileURL(SERVER_BUILD).href),
    ]);

  const app = express();

  // Hostinger place l'app derrière un reverse proxy HTTPS : on fait confiance aux
  // en-têtes X-Forwarded-* pour que request.url soit en https://votre-domaine
  // (sitemap, robots.txt, redirections...).
  app.set("trust proxy", true);
  app.disable("x-powered-by");

  // Compression gzip des réponses HTML/JS/CSS/JSON
  app.use(compression());

  // Fichiers générés par Vite (nom avec hash) : cache navigateur long et immuable
  app.use(
    "/assets",
    express.static(path.join(CLIENT_DIR, "assets"), { immutable: true, maxAge: "1y" })
  );

  // Autres fichiers publics (favicon, images, vidéos...) : cache 1 heure
  app.use(express.static(CLIENT_DIR, { maxAge: "1h" }));

  // Toutes les autres requêtes sont rendues par React Router (SSR)
  app.all("*", createRequestHandler({ build, mode: process.env.NODE_ENV }));

  const onListen = () =>
    console.log(`[babana-partner-web] Serveur démarré (PORT=${RAW_PORT})`);

  const server = /^\d+$/.test(RAW_PORT)
    ? app.listen(Number(RAW_PORT), HOST, onListen)
    : app.listen(RAW_PORT, onListen);

  // Arrêt propre lors d'un redémarrage de l'application par l'hébergeur
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => {
      console.log(`[babana-partner-web] ${signal} reçu, arrêt du serveur...`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 10_000).unref();
    });
  }
}

main().catch((error) => {
  console.error("[babana-partner-web] Échec du démarrage :", error);
  process.exit(1);
});
