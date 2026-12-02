# 🚀 Déploiement sur Hostinger (Node.js)

Ce guide explique comment héberger **babana-partner-web** sur un hébergement Hostinger
qui prend en charge les applications Node.js (« Web App » dans hPanel).

> L'application est une app **React Router 7 en SSR** : elle a besoin d'un serveur
> Node.js qui tourne en permanence. Ce n'est **pas** un site statique : il ne suffit
> pas de déposer des fichiers dans `public_html`.

---

## 1. Ce qui a été adapté dans le projet

| Élément | Avant (Vercel) | Maintenant |
|---|---|---|
| Démarrage | `react-router-serve` | `server.js` (Express, fichier unique et autonome) |
| Compression | gérée par Vercel | gzip par Express |
| Cache des assets | géré par Vercel | `/assets/*` en cache 1 an (fichiers hashés) |
| Proxy HTTPS | — | `trust proxy` activé (URLs en `https://` correctes) |
| `@vercel/speed-insights` | présent | **supprimé** (ne marche que sur Vercel) |
| URL `babana-mobile.vercel.app` en dur | présente | remplacée par le domaine courant |
| `SESSION_SECRET` | **jamais lu** (secret par défaut utilisé !) | lu au démarrage via `process.env` |
| `NODE_ENV` | — | forcé à `production` par `server.js` |

Commandes utiles en local :

```bash
npm ci
```

```bash
npm run build
```

```bash
npm start
```

L'app répond alors sur <http://localhost:3000>.

---

## 2. Prérequis côté Hostinger

1. Un plan qui propose **« Web App » / Node.js** dans hPanel
   (*Sites web → Ajouter un site web / Créer un site → Web App*).
   Si cette option n'apparaît pas, le plan ne prend pas en charge Node.js.
2. Le nom de domaine (ou sous-domaine) qui hébergera l'app, par ex. `partner.babana.com`.
3. Les valeurs des variables d'environnement (voir §4).

---

## 3. Déploiement — méthode recommandée : import GitHub

> ⚠️ Préférez GitHub à l'upload ZIP : le dossier `public/videos` pèse ~52 Mo,
> au-delà de la limite d'upload ZIP (50 Mo) annoncée par Hostinger.

1. hPanel → **Sites web** → **Ajouter / Créer un site** → **Web App**.
2. Choisir **Importer depuis GitHub**, autoriser Hostinger, puis sélectionner le dépôt
   `babana-partner-web` et la branche à déployer (`main`).
3. Écran de configuration du build :

   | Champ | Valeur |
   |---|---|
   | Framework | **React Router** s'il est détecté, sinon **Other** |
   | Version de Node.js | **22** (minimum 20) |
   | Commande d'installation (si demandée) | `npm ci` |
   | Commande de build | `npm run build` |
   | Dossier de sortie (si demandé) | `build` |
   | Fichier d'entrée / Entry file | `server.js` |
   | Commande de démarrage (si demandée) | `npm start` |

4. Section **Variables d'environnement** : saisir les variables du §4
   (ou utiliser « Importer .env »).
5. Lancer le déploiement et suivre les logs de build (onglet **Déploiements**).
6. Une fois en ligne, tester l'adresse temporaire `*.hostingersite.com` fournie.

Ensuite, chaque `git push` sur la branche choisie peut redéclencher un déploiement
(selon l'option activée dans hPanel), sinon cliquer sur **Redéployer**.

### Alternative : upload d'une archive ZIP

Si vous ne pouvez pas utiliser GitHub :

- Zipper le projet **sans** `node_modules`, `build`, `.react-router`, `.git` et `.env`.
- Si l'archive dépasse la limite (à cause des vidéos), héberger les vidéos de
  `public/videos` ailleurs (ex. sur l'API, un CDN ou YouTube) et retirer ce dossier.
- Mêmes réglages de build que ci-dessus.

---

## 4. Variables d'environnement

| Variable | Obligatoire | Exemple | Remarque |
|---|---|---|---|
| `VITE_APP_API_URL` | ✅ | `https://api.babana.com/api` | URL de l'API Laravel |
| `VITE_APP_API_KEY` | ✅ | `xxxxxxxx` | Clé `X-API-Key` |
| `VITE_APP_API_TIMEOUT` | | `30000` | ms |
| `VITE_APP_MODE` | | `production` | `development` = logs HTTP navigateur |
| `VITE_REVERB_APP_KEY` | ✅ (messagerie) | `xxxxxxxx` | Temps réel |
| `VITE_REVERB_HOST` | ✅ (messagerie) | `api.babana.com` | |
| `VITE_REVERB_PORT` | ✅ (messagerie) | `443` | |
| `VITE_REVERB_SCHEME` | ✅ (messagerie) | `https` | |
| `SESSION_SECRET` | ✅ | 96 caractères aléatoires | Signe le cookie de session |

Générer un `SESSION_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**À savoir :**

- Les variables `VITE_*` sont **figées au moment du build** dans le code envoyé au
  navigateur. Après les avoir modifiées, il faut **redéployer** (rebuild).
  Elles sont publiques : n'y mettez jamais de secret serveur.
- `SESSION_SECRET` est lu au démarrage du serveur. Si vous le changez, les
  utilisateurs devront se reconnecter.
- **Ne définissez pas `NODE_ENV`** chez Hostinger : `server.js` le force déjà à
  `production`, et le définir pendant l'installation empêcherait d'installer Vite
  (le build échouerait).
- `PORT` est fourni automatiquement par Hostinger.
- En secours, si les variables du panneau ne sont pas transmises à l'exécution,
  un fichier `.env` placé à la racine de l'app (via le gestionnaire de fichiers)
  est chargé automatiquement par `server.js`.

---

## 5. Domaine, DNS et SSL

1. Dans la Web App : **Domaines → Connecter un domaine** (ou sous-domaine).
2. Si le domaine pointait vers Vercel, **supprimer chez votre registrar / DNS les
   enregistrements Vercel** (`A 76.76.21.21`, `CNAME cname.vercel-dns.com`) et mettre
   ceux indiqués par Hostinger (ou passer les nameservers sur Hostinger).
3. Attendre la propagation DNS (quelques minutes à quelques heures).
4. Le certificat SSL gratuit est émis automatiquement : attendre qu'il soit actif
   avant de tester en `https://`.
5. Sur Vercel, retirer le domaine du projet (ou supprimer le projet) pour éviter
   tout conflit.

---

## 6. ⚠️ À mettre à jour côté backend (API Laravel)

Le navigateur appelle directement l'API et Reverb : le **nouveau domaine** doit être
autorisé côté serveur, sinon erreurs CORS / déconnexions :

- `config/cors.php` → `allowed_origins` : ajouter `https://partner.babana.com`
  (et l'adresse temporaire `*.hostingersite.com` pour les tests).
- `.env` Laravel → `SANCTUM_STATEFUL_DOMAINS` / `SESSION_DOMAIN` si utilisés.
- `config/reverb.php` → `allowed_origins` des apps Reverb.
- Toute URL `*.vercel.app` utilisée dans les e-mails (vérification d'e-mail,
  réinitialisation de mot de passe) : remplacer par le nouveau domaine
  (souvent `FRONTEND_URL` / `APP_FRONTEND_URL` dans le `.env` Laravel).

---

## 7. Vérifications après mise en ligne

- [ ] `https://votre-domaine/` s'affiche, le cadenas SSL est présent
- [ ] Connexion / déconnexion fonctionnent (cookie de session)
- [ ] Navigation entre pages et rechargement (F5) sur une page interne
- [ ] Changement de langue FR/EN et de thème
- [ ] Messagerie temps réel (Reverb) connectée
- [ ] `https://votre-domaine/robots.txt` et `/sitemap.xml` affichent le bon domaine
- [ ] Les vidéos tutoriels se lancent
- [ ] Aucun message `SESSION_SECRET n'est pas défini` dans les logs

---

## 8. Dépannage

| Symptôme | Cause probable / solution |
|---|---|
| Build : `react-router: not found` / `vite: not found` | Les devDependencies n'ont pas été installées : retirer `NODE_ENV=production` des variables, utiliser `npm ci` ou `npm install`. |
| `Cannot find module .../build/server/index.js` | Le build n'a pas été exécuté : vérifier la commande de build `npm run build`. |
| Erreur 503 / 502 au démarrage | Vérifier le fichier d'entrée `server.js`, la version Node (≥ 20) et les logs de l'app. |
| Pages OK mais appels API en erreur | `VITE_APP_API_URL` absente au moment du build (redéployer) ou CORS backend (§6). |
| Déconnecté à chaque requête | Le site n'est pas en HTTPS (cookie `secure`) : attendre l'activation du SSL. |
| Mauvais domaine dans sitemap / liens | Vérifier que le domaine est bien connecté à la Web App. |
| Build trop long (> 15 min) | Relancer ; vérifier que `node_modules` n'est pas inclus dans le ZIP. |

---

## 9. Autres hébergements (VPS, Docker)

Le même `server.js` fonctionne partout :

```bash
npm ci && npm run build && npm start
```

Ou avec Docker (le `Dockerfile` est à jour) :

```bash
docker build -t babana-partner-web .
```

```bash
docker run -p 3000:3000 --env-file .env babana-partner-web
```

> Avec Docker, les variables `VITE_*` doivent être présentes dans le `.env` du projet
> **au moment du `docker build`** (elles sont intégrées au build).
