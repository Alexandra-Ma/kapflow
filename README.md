# Kapflow

> **À propos de ce dépôt**
>
> Ce dépôt est une **copie anonymisée** d'une application qui **n'est plus en production**.
> Kapflow était publiée par **GDD**, une entité qui n'existe plus depuis 2025.
> J'en ai été l'une des **principales contributrices**, et je publie ce code à titre de référence technique.
>
> Les secrets, clés d'API et identifiants ont été retirés et remplacés par des valeurs d'exemple. Le projet n'est ni maintenu ni destiné à être redéployé tel quel.

## Qu'est-ce que Kapflow ?

Kapflow est un **générateur de leads** proposé en SaaS. Le principe : échanger une ressource (PDF, image, lien) contre les coordonnées d'un visiteur.

Un client Kapflow crée un **Kap**, c'est-à-dire un formulaire de capture associé à une ressource. Il l'intègre à son site, et chaque visiteur qui le remplit devient un **contact** (un lead) qui reçoit la ressource par SMS.

### Parcours d'un lead

1. Le client crée un Kap dans l'application : ressource à offrir, logo, image de fond, e-mails à notifier.
2. Il intègre le formulaire sur son site avec une simple balise `<script>` ([kapform.js](app/public/assets/script/kapform.js)), ou utilise la page hébergée par Kapflow (`/kap/[id]`).
3. Un visiteur renseigne prénom, nom, e-mail et téléphone.
4. L'API enregistre le contact, puis :
   - envoie au visiteur un **SMS** contenant le lien vers la ressource (le numéro est ainsi vérifié de fait) ;
   - notifie le client par **e-mail** ;
   - pousse le contact vers un **webhook** si le client en a configuré un ;
   - met à jour le tableau de bord du client **en temps réel**.
5. Quand le visiteur ouvre le lien, Kapflow comptabilise la consultation et le redirige vers la ressource.

Les leads peuvent aussi provenir de **Facebook Lead Ads** : le client connecte sa page, associe un formulaire Facebook à un Kap, et les leads reçus par webhook suivent le même parcours.

### Fonctionnalités

- **Kaps** : création en plusieurs étapes, compteur de vues, nom d'expéditeur SMS personnalisable.
- **Contacts** : liste des leads par Kap, origine (formulaire ou Facebook), nombre de consultations de la ressource, export CSV.
- **Abonnements (« Paks »)** : offre gratuite (1 Kap, 3 contacts par mois) et offres payantes par paliers de contacts mensuels (10 à 500). Certaines fonctionnalités dépendent de l'offre : expéditeur SMS, webhook, formulaires Facebook, variables dans les liens.
- **Facturation** : paiement par carte via Stripe, factures, renouvellement mensuel automatique, gestion des impayés et des résiliations.
- **Comptes** : inscription, connexion par JWT, réinitialisation du mot de passe, e-mails transactionnels.
- **Back-office (« Cockpit »)** : interface d'administration pour gérer les offres, leurs variantes et leurs fonctionnalités.

## Architecture

| Dossier | Rôle | Stack |
| --- | --- | --- |
| [app/](app/) | Application client : tableau de bord, création de Kaps, abonnement, pages publiques | Next.js 14, React 18, Stripe Elements |
| [api/](api/) | API REST | Node.js, Express, Mongoose, Stripe, Nodemailer + Handlebars |
| [app_su/](app_su/) | Cockpit, le back-office d'administration | React 18, Vite |
| [html/](html/) | Pages d'erreur statiques (404, 502) servies par Nginx | HTML |
| [script/](script/) | Sauvegarde et restauration de la base, surveillance des conteneurs | Bash |

L'ensemble est orchestré par [docker-compose.yml](docker-compose.yml) :

- **Traefik** : reverse proxy, routage par nom de domaine et certificats Let's Encrypt ;
- **MongoDB 5** : base de données ;
- **Mercure** : diffusion temps réel des nouveaux contacts vers le tableau de bord ;
- **Nginx** : pages d'erreur.

Services externes : **Stripe** (paiement), **Spot-Hit** (SMS), **Facebook Graph API** (Lead Ads) et un serveur **SMTP** (e-mails).

### Modèle de données

| Modèle | Description |
| --- | --- |
| `User` | Utilisateur, avec les rôles `user`, `admin` ou `kapmaster` (super-administrateur) |
| `Account` | Compte client : utilisateurs rattachés, offre souscrite, informations de facturation, compteur de contacts du mois |
| `Kap` | Formulaire de capture et sa ressource, ses connecteurs et ses statistiques |
| `Contact` | Lead capté, rattaché à un Kap et à un compte |
| `Pak`, `PakVariation`, `PakFeature` | Offres d'abonnement, leurs paliers (prix, quotas) et leurs fonctionnalités |

### API

Les routes sont exposées sous `/api` : `auth`, `user`, `account`, `kap`, `contact`, `pak`, `subscription`, `stripe`, `facebook`, `mail`, `dashboard` (routes du Cockpit) et `kapmaster`.

Une collection [Bruno](https://www.usebruno.com/) couvrant ces routes se trouve dans [api/KAPFLOW API TESTING/](api/KAPFLOW%20API%20TESTING/).

## Lancer le projet en local

Le projet est fourni à titre de référence. Il dépend de comptes tiers (Stripe, Spot-Hit, Facebook, SMTP) qu'il faut fournir soi-même pour le faire fonctionner entièrement.

1. Créer les fichiers d'environnement à partir des modèles, en décommentant et en renseignant les variables :
   - [.env-exemple](.env-exemple) → `.env`
   - [api/.env.example](api/.env.example) → `api/.env`
   - [app/.env.example](app/.env.example) → `app/.env`
   - [app_su/.env.example](app_su/.env.example) → `app_su/.env`
2. Faire pointer les domaines locaux vers la machine, dans `/etc/hosts` :
   ```
   127.0.0.1 app.kapflow.local api.kapflow.local cockpit.kapflow.local
   ```
3. Démarrer les services :
   ```bash
   docker compose up --build
   ```

Au premier démarrage, l'API crée les offres par défaut et le compte super-administrateur.

La facturation mensuelle se lance avec `npm run charge` dans le conteneur de l'API (prévu pour une tâche planifiée).

## Statut

Projet archivé, sans maintenance ni support. Les dépendances n'ont pas été mises à jour depuis l'arrêt du service.
