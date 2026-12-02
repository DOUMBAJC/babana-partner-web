/**
 * Application Express de production — Babana Partner
 *
 * Chargée par ../server.js (le point d'entrée), qui a déjà chargé .env et fixé
 * NODE_ENV avant que React ne soit importé.
 *
 * Prérequis : avoir lancé `npm run build` (génère ./build/client et ./build/server).
 */
import compression from "compression";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequestHandler } from "@react-router/express";
// Le build serveur React Router (généré par `npm run build`).
// Import statique (pas de top-level await) : le fichier reste chargeable par les
// lanceurs qui font require() du point d'entrée (Passenger / LiteSpeed).
import * as build from "../build/server/index.js";

// PORT est fourni par l'hébergeur. Il peut s'agir d'un numéro ou, sur certains
// lanceurs, d'un chemin de socket : on gère les deux cas.
const RAW_PORT = process.env.PORT || "3000";
const HOST = process.env.HOST || "0.0.0.0";

// Chemins absolus : le serveur fonctionne quel que soit le dossier de lancement
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLIENT_DIR = path.join(ROOT_DIR, "build", "client");

const app = express();

// Hostinger (comme tout hébergeur mutualisé) place l'app derrière un reverse proxy
// HTTPS : on fait confiance aux en-têtes X-Forwarded-* pour que request.url
// soit en https://votre-domaine (sitemap, robots.txt, redirections...).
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
app.all(
  "*",
  createRequestHandler({
    build,
    mode: process.env.NODE_ENV,
  })
);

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
