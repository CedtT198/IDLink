<div align="center">

# 🔐 IDLink

### Plateforme multi-tenant de gestion des identités et des accès (IAM) et de connexion unique (SSO)

*Offrez à n'importe quelle application une authentification sécurisée, un contrôle d'accès par rôles et une traçabilité complète — sans avoir à tout reconstruire.*

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ory Hydra](https://img.shields.io/badge/Ory_Hydra-v2.2-5528FF?logo=ory&logoColor=white)](https://www.ory.sh/hydra)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![OAuth 2.0](https://img.shields.io/badge/OAuth_2.0-OIDC_·_PKCE-2E7D32)](https://oauth.net/2/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

🇬🇧 [English version](README.md)

[Fonctionnalités](#-fonctionnalités-clés) · [Architecture](#-architecture) · [Flux d'authentification](#-flux-dauthentification) · [Sécurité](#-sécurité-dès-la-conception) · [Démarrage rapide](#-démarrage-rapide) · [API](#-aperçu-de-lapi) · [Feuille de route](#-feuille-de-route)

</div>

---

## 📖 Présentation

**IDLink** est le backend d'une **plateforme d'identité en tant que service (IDaaS)**, dans l'esprit d'Auth0 ou d'Okta. Les développeurs s'inscrivent sur une console, créent des **tenants** et des **applications**, et IDLink prend en charge tout ce qui touche à l'identité de leurs utilisateurs finaux : connexion, connexion sociale, émission de jetons, rôles et permissions, et journal d'activité complet.

Le projet repose sur un choix d'architecture clair : **IDLink ne réinvente pas le moteur OAuth 2.0 / OpenID Connect.** La conformité au protocole est déléguée à [Ory Hydra](https://www.ory.sh/hydra) — un serveur OAuth2 certifié et éprouvé — tandis qu'IDLink implémente tout ce qui l'entoure : fournisseurs de login et de consentement, multi-tenance, RBAC, gestion des identifiants, orchestration des sessions et audit.

> 💡 **Résultat :** un backend d'identité pensé pour la production, où la sécurité du protocole est confiée à un serveur spécialisé et où la logique métier reste dans un code NestJS propre et modulaire.

---

## ✨ Fonctionnalités clés

| | Capacité | Détails |
|---|---|---|
| 🔑 | **SSO OAuth 2.0 / OpenID Connect** | Flux Authorization Code avec **PKCE (S256)**, refresh tokens, révocation et déconnexion initiée par le client, orchestrés via les challenges login / consent / logout de Hydra |
| 🏢 | **Multi-tenance** | Tenants avec environnements (*Development / Staging / Production*), chacun possédant ses applications, utilisateurs et rôles |
| 👥 | **Deux univers d'identité** | Les *développeurs* (utilisateurs de la console) et les *utilisateurs finaux* (utilisateurs des applications clientes) sont stockés, authentifiés et autorisés séparément |
| 🛡️ | **Contrôle d'accès par rôles (RBAC)** | Rôles définis **par application**, attribués aux utilisateurs et injectés comme claims dans les **ID et access tokens** au moment du consentement |
| 🌐 | **Connexion sociale** | Connexion Google avec liaison de comptes sécurisée (fusion uniquement si le fournisseur confirme que l'email est vérifié) |
| 🧩 | **Gestion des applications** | Enregistrement d'apps web, SPA et machine-à-machine — les clients OAuth sont créés automatiquement dans Hydra et les secrets ne sont affichés **qu'une seule fois** |
| 📜 | **Journaux d'audit structurés** | Chaque action sensible est enregistrée (qui, quoi, quand, résultat) et consultable avec filtres, recherche texte, plages de dates et pagination |
| 📚 | **API auto-documentée** | Documentation interactive **OpenAPI / Swagger** générée depuis le code |
| ✅ | **Validation stricte** | Entrées typées, filtrées et transformées sur chaque route (`class-validator` + schémas Zod dérivés de la base) |

---

## 🏗 Architecture

IDLink se place entre les applications clientes et Ory Hydra. Il joue le rôle de **fournisseur de login** et de **fournisseur de consentement** pour Hydra, et ajoute par-dessus le code d'autorisation de Hydra un second code propre à IDLink, afin que les jetons ne transitent jamais par les redirections du navigateur.

```mermaid
flowchart LR
    subgraph Clients["Application cliente (créée par un développeur)"]
        FE["Frontend (SPA / Web)"]
        BE["Backend client"]
    end

    subgraph IDLink["API IDLink (NestJS)"]
        direction TB
        AUTH["Auth · OAuth2 · Consentement"]
        CORE["Tenants · Applications · Utilisateurs · Rôles"]
        AUDIT["Journaux d'audit"]
    end

    HYDRA["Ory Hydra<br/>Serveur OAuth2 / OIDC"]
    PG[("PostgreSQL<br/>(données applicatives)")]
    HPG[("PostgreSQL<br/>(données Hydra)")]
    REDIS[("Redis<br/>sessions éphémères")]
    GOOGLE["Google OAuth"]

    FE <--> BE
    BE <--> AUTH
    FE <--> AUTH
    AUTH <--> HYDRA
    AUTH <--> GOOGLE
    AUTH --> REDIS
    CORE --> PG
    AUDIT --> PG
    HYDRA --> HPG
    AUTH -.utilise.-> CORE
    CORE -.écrit.-> AUDIT
```

### Décisions de conception à retenir

- **Séparation des responsabilités** — le moteur de protocole (Hydra) et le domaine métier (IDLink) sont indépendants : l'un peut évoluer sans affecter l'autre.
- **API sans état, avec état là où c'est nécessaire** — aucune session en mémoire ; l'état éphémère (verifiers PKCE, codes à usage unique) vit dans **Redis avec des TTL**.
- **Monolithe modulaire** — une douzaine de modules NestJS aux frontières explicites (`auth`, `hydra`, `tenants`, `applications`, `users`, `roles`, `credentials`, `logs`, …), prêts à être découpés si la plateforme grandit.
- **Typage de bout en bout** — le schéma Drizzle est l'unique source de vérité : migrations SQL, types TypeScript, validateurs Zod et modèles Swagger en découlent.

---

## 🔄 Flux d'authentification

Le parcours complet d'une connexion, de l'application cliente jusqu'à l'émission des jetons :

```mermaid
sequenceDiagram
    autonumber
    participant F as Frontend client
    participant B as Backend client
    participant I as API IDLink
    participant R as Redis
    participant H as Ory Hydra

    Note over F,H: 1 · Demande d'autorisation
    F->>B: Démarrer la connexion
    B->>I: GET /oauth2/authorize (client_id, redirect_uri, state)
    I->>I: Valider le client · générer verifier + challenge PKCE
    I->>R: Stocker la session (verifier, client, state) — TTL 10 min
    I->>H: Redirection vers /oauth2/auth (code_challenge, S256)
    H->>I: GET /auth?login_challenge=…
    I->>F: Redirection vers l'UI de login avec le login_challenge

    Note over F,H: 2 · Authentification
    F->>I: POST /auth?login_challenge=… (identifiants)
    I->>I: Vérifier le mot de passe (Argon2id) · journal d'audit
    I->>H: Accepter la demande de login (subject, type d'identité)

    Note over F,H: 3 · Consentement et claims
    H->>I: GET /consent?consent_challenge=…
    I->>I: Charger les rôles de l'utilisateur pour cette application
    I->>H: Accepter le consentement — injecter rôles et identité dans les jetons
    H->>I: Redirection /oauth2/internal-callback?code=hydra_code

    Note over F,H: 4 · Échange du code
    I->>H: Échanger hydra_code + verifier PKCE contre les jetons
    I->>R: Stocker les jetons sous un NOUVEAU idlink_code à usage unique — TTL 60 s
    I->>F: Redirection vers redirect_uri?code=idlink_code&state=…
    B->>I: POST /oauth2/token (client_id + client_secret + idlink_code)
    I->>I: Vérifier le secret client (bcrypt) · consommer le code (usage unique)
    I-->>F: access_token + id_token · refresh_token dans un cookie HttpOnly
```

**Pourquoi un second code ?** Le code d'autorisation de Hydra est consommé par IDLink lui-même et n'atteint jamais l'application cliente. La redirection du client ne transporte qu'un **code généré par IDLink, à usage unique et valable 60 secondes**, échangeable uniquement avec le secret du client — une couche de défense en profondeur par-dessus OAuth2.

---

## 🛡 Sécurité dès la conception

La sécurité est une fonctionnalité centrale, pas une réflexion après coup.

| Domaine | Mise en œuvre |
|---|---|
| **Stockage des mots de passe** | **Argon2id** (64 Mio de mémoire, 3 itérations) — l'algorithme actuellement recommandé par l'OWASP |
| **Secrets clients** | Générés par Hydra, renvoyés **une seule fois** à la création, stockés **hachés en bcrypt** |
| **PKCE** | Challenge `S256` obligatoire entre IDLink et Hydra, avec des verifiers aléatoires cryptographiquement sûrs |
| **Codes à usage unique** | Stockés dans Redis, **TTL de 60 secondes, usage unique**, liés au `client_id` demandeur |
| **Refresh tokens** | Transmis dans un cookie **`HttpOnly`, `Secure`, `SameSite=Strict`** limité à l'endpoint de rafraîchissement — inaccessible depuis JavaScript |
| **Validation des jetons** | Les Bearer tokens sont vérifiés via l'**introspection de Hydra** : un jeton révoqué est rejeté immédiatement |
| **Énumération de comptes** | Message d'erreur uniforme `Invalid credentials` ; un hachage factice est calculé pour les emails inconnus afin de réduire les écarts de temps |
| **Liaison de comptes sociaux** | Un compte existant n'est lié que si le fournisseur d'identité indique un **email vérifié** — ce qui empêche la prise de contrôle via un email non vérifié |
| **Autorisation** | RBAC par guards (`HydraIntrospectionGuard` + `RolesGuard` + `@Roles()`), avec séparation des types d'identité développeur / utilisateur final |
| **Validation des entrées** | `ValidationPipe` global avec `whitelist` et `forbidNonWhitelisted` — les champs inconnus sont rejetés, pas ignorés |
| **Politique de mot de passe** | Appliquée côté serveur : chiffre, minuscule, majuscule, caractère spécial, sans espace |
| **Vérifications d'appartenance** | L'accès inter-tenants est contrôlé (ex. : une application doit appartenir au tenant par lequel on la sollicite) |
| **Auditabilité** | Connexions échouées, identifiants clients invalides et changements de mot de passe sont journalisés dans une catégorie `SECURITY` dédiée |
| **Limites de pagination** | Taille de page plafonnée côté serveur pour éviter les requêtes coûteuses |

---

## 🗄 Modèle de données

Quinze tables gérées par des **migrations Drizzle** versionnées.

```mermaid
erDiagram
    ENVIRONMENT ||--o{ TENANTS : "classe"
    TENANTS ||--o{ DEVELOPERS_TENANT : "a des membres"
    DEVELOPERS ||--o{ DEVELOPERS_TENANT : "appartient à"
    DEVELOPERS ||--|| DEV_CREDENTIALS : "s'authentifie avec"
    TENANTS ||--o{ APPLICATIONS : "possède"
    APPLICATION_TYPE ||--o{ APPLICATIONS : "type de"
    APPLICATIONS ||--o{ ROLES : "définit"
    APPLICATIONS ||--o{ USERS_APPLICATION : "enregistre"
    USERS ||--o{ USERS_APPLICATION : "rejoint"
    USERS ||--o{ ROLES_USER : "reçoit"
    ROLES ||--o{ ROLES_USER : "attribué via"
    USERS ||--|| USER_CREDENTIALS : "s'authentifie avec"
    USERS ||--o{ USERS_CONNECTION : "identités liées (Google, local…)"
    LOGS }o--o| USERS : "concerne"
    LOGS }o--o| APPLICATIONS : "concerne"
    LOGS }o--o| TENANTS : "concerne"
```

| Groupe | Tables |
|---|---|
| **Côté console** (développeurs) | `developers`, `dev_credentials`, `tenants`, `developers_tenant` *(owner / admin / member)*, `environment` |
| **Couche applicative** | `applications`, `application_type`, `roles` |
| **Côté utilisateurs finaux** | `users`, `user_credentials`, `users_application`, `roles_user`, `users_connection` |
| **Observabilité** | `logs`, `feedbacks` |

---

## 🧰 Stack technique

| Couche | Technologie |
|---|---|
| **Langage & framework** | TypeScript 5 · NestJS 11 (Express) |
| **Moteur d'identité** | Ory Hydra v2.2 (OAuth 2.0 & OpenID Connect) via `@ory/client` |
| **Base de données & ORM** | PostgreSQL · Drizzle ORM · Drizzle Kit (migrations) |
| **Cache & sessions** | Redis 7 · ioredis |
| **Bibliothèques d'auth** | Passport (Google OAuth 2.0, JWT/JWKS) · argon2 · bcrypt |
| **Validation** | class-validator · class-transformer · Zod · drizzle-zod · nestjs-zod |
| **Documentation d'API** | OpenAPI / Swagger (`@nestjs/swagger`) |
| **Infrastructure** | Docker & Docker Compose |
| **Qualité** | ESLint · Prettier · Jest · Supertest · collections Postman |

---

## 🔌 Aperçu de l'API

La documentation interactive est servie par Swagger sur **`/api-docs`** dès que le serveur tourne.

<details>
<summary><b>🔐 Authentification & OAuth2</b></summary>

| Méthode | Endpoint | Rôle |
|---|---|---|
| `GET` | `/oauth2/authorize` | Démarre le flux d'autorisation (PKCE généré côté serveur) |
| `GET` | `/oauth2/internal-callback` | Reçoit le code de Hydra et émet le code à usage unique IDLink |
| `POST` | `/oauth2/token` | Échange le code à usage unique contre les jetons (authentification du client) |
| `GET` | `/auth` | Gestion du login challenge Hydra |
| `POST` | `/auth` | Valide les identifiants et accepte le login |
| `GET` | `/consent` | Gestion du consentement Hydra — construit les claims des jetons |
| `POST` | `/auth/token` | Code → access token + cookie de refresh `HttpOnly` |
| `POST` | `/auth/token/refresh` | Renouvelle l'access token depuis le cookie de refresh |
| `POST` | `/auth/token/revoke` | Révoque un access ou refresh token |
| `GET` | `/auth/logout` | Logout challenge Hydra + révocation des jetons |
| `GET` | `/auth/google` · `/auth/google/callback` | Connexion sociale Google |

</details>

<details>
<summary><b>🏢 Tenants & applications</b></summary>

| Méthode | Endpoint | Rôle |
|---|---|---|
| `POST` `GET` | `/tenants` | Créer / lister les tenants (paginé, avec recherche) |
| `GET` `PATCH` `DELETE` | `/tenants/:id` | Lire / modifier / supprimer un tenant |
| `GET` | `/tenants/:id/applications` · `/tenants/:id/users` | Ressources d'un tenant |
| `GET` `POST` | `/tenants/current` · `/tenants/user/:id` | Sélection du tenant courant par développeur |
| `GET` | `/tenants/environments` | Environnements disponibles |
| `POST` `GET` | `/applications` | Créer (renvoie le secret client une seule fois) / lister |
| `GET` `PATCH` `DELETE` | `/applications/:id` | Gérer une application |
| `GET` | `/applications/types` | Types d'applications |

</details>

<details>
<summary><b>👥 Utilisateurs, rôles & identités</b></summary>

| Méthode | Endpoint | Rôle |
|---|---|---|
| `GET` | `/users/me` | Identité authentifiée courante (développeur ou utilisateur final) |
| `GET` | `/users` | Lister les utilisateurs (paginé, filtre par email) |
| `GET` `PATCH` `DELETE` | `/users/:id` | Gérer un utilisateur |
| `POST` | `/applications/:id/user` | Créer un utilisateur final dans une application |
| `POST` `PATCH` | `/developers` · `/developers/:id` | Gérer les comptes développeurs |
| `POST` `GET` | `/applications/:id/roles` | Définir / lister les rôles d'une application |
| `GET` | `/tenants/:id/roles` | Lister les rôles d'un tenant |
| `POST` | `/applications/:id/users/:userId/roles/assign` | Attribuer un rôle à un utilisateur |
| `GET` `DELETE` | `/me/identities` · `/me/identities/:provider` | Consulter / délier les connexions sociales |

</details>

<details>
<summary><b>📜 Journaux d'audit & feedback</b></summary>

| Méthode | Endpoint | Rôle |
|---|---|---|
| `GET` | `/logs` | Filtres : statut, type, acteur, entité, tenant, application, plage de dates, texte libre |
| `GET` | `/logs/:id` | Détail d'un log (avec métadonnées JSON) |
| `POST` | `/feedbacks` | Collecter notes et commentaires |

</details>

---

## 📁 Structure du projet

```
idlink-api/
├── src/
│   ├── auth/              # Login, consentement, flux OAuth2, guards, stratégies, store de sessions Redis
│   ├── hydra/             # Client typé pour les API admin et publique d'Ory Hydra
│   ├── tenants/           # Multi-tenance & environnements
│   ├── applications/      # Cycle de vie des clients OAuth (création, secrets, redirect URIs)
│   ├── users/             # Utilisateurs finaux et développeurs
│   ├── roles/             # RBAC par application
│   ├── credentials/       # Hachage et validation des mots de passe
│   ├── users-connection/  # Identités sociales & liaison de comptes
│   ├── logs/              # Piste d'audit avec filtrage avancé
│   ├── feedbacks/         # Retours utilisateurs
│   ├── database/          # Connexion Drizzle & schéma central
│   ├── init/              # Script d'initialisation système
│   └── utils/             # PKCE, hachage, pagination, helpers
├── drizzle/               # Migrations SQL versionnées
├── tests_postman/         # Collections de flux de bout en bout (local & Google)
├── docker-compose.yml     # Hydra + sa base + Redis
└── swimlanes-flow-auth.png
```

---

## 🚀 Démarrage rapide

### Prérequis

- **Node.js** 20+ et **npm**
- **Docker** & **Docker Compose**
- Une base **PostgreSQL** pour les données applicatives (distincte de celle de Hydra)
- *(Optionnel)* un client OAuth Google pour tester la connexion sociale

### 1 · Installation

```bash
git clone https://github.com/<votre-pseudo>/idlink-api.git
cd idlink-api
npm install
```

### 2 · Configurer l'environnement

Créez un fichier `.env` à la racine (voir [Configuration](#️-configuration)) :

```env
PORT=3000
FRONT_URL=http://localhost:5173
NEST_URL=http://localhost:3000
DATABASE_URL=postgres://<utilisateur>:<mot-de-passe>@localhost:5432/idlink
HYDRA_ADMIN_URL=http://localhost:4445
HYDRA_PUBLIC_URL=http://localhost:4444
HYDRA_INTERNAL_REDIRECT_URI=http://localhost:3000/oauth2/internal-callback
REDIS_URL=redis://localhost:6379
GOOGLE_CLIENT_ID=<votre-google-client-id>
GOOGLE_CLIENT_SECRET=<votre-google-client-secret>
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
NODE_ENV=dev
# HYDRA_CLIENT_ID / HYDRA_CLIENT_SECRET sont générés à l'étape 5
```

### 3 · Démarrer l'infrastructure

```bash
docker compose up -d      # Ory Hydra, Postgres de Hydra, Redis
```

### 4 · Créer le schéma de base de données

```bash
npm run db:migrate
```

### 5 · Initialiser les données système

```bash
npm run init:system-data
```

Ce script insère les données de référence (environnements, types d'applications), crée le premier **administrateur**, un **tenant d'administration**, et enregistre le client OAuth propre à IDLink dans Hydra. **Copiez le `client_id` et le `client_secret` affichés** dans `HYDRA_CLIENT_ID` et `HYDRA_CLIENT_SECRET` de votre `.env`.

### 6 · Lancer

```bash
npm run start:dev
```

| Service | URL |
|---|---|
| API | http://localhost:3000 |
| **Swagger UI** | http://localhost:3000/api-docs |
| Hydra public / admin | http://localhost:4444 · http://localhost:4445 |

> ⚠️ Le fichier Docker Compose et le script de seed sont **réservés au développement local** (Hydra tourne avec `--dev`, secrets factices, identifiants de seed par défaut). Modifiez-les tous avant tout déploiement réel.

---

## ⚙️ Configuration

| Variable | Description |
|---|---|
| `PORT` | Port HTTP de l'API |
| `FRONT_URL` | Origine du frontend (CORS et redirections vers l'UI de login) |
| `NEST_URL` | URL publique de cette API |
| `DATABASE_URL` | Chaîne de connexion PostgreSQL des données applicatives |
| `HYDRA_ADMIN_URL` | API **admin** de Hydra — interne uniquement, ne jamais l'exposer publiquement |
| `HYDRA_PUBLIC_URL` | API **publique** de Hydra (token, authorize, revoke) |
| `HYDRA_CLIENT_ID` / `HYDRA_CLIENT_SECRET` | Client OAuth d'IDLink, produit par le script de seed |
| `HYDRA_INTERNAL_REDIRECT_URI` | Callback utilisé pour l'échange de code Hydra ↔ IDLink |
| `REDIS_URL` | Chaîne de connexion Redis |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | Connexion sociale Google |
| `NODE_ENV` | Environnement (active les cookies `Secure` en production) |

---

## 🧪 Tests

```bash
npm run test        # tests unitaires
npm run test:e2e    # tests de bout en bout
npm run test:cov    # rapport de couverture
```

Le dossier `tests_postman/` contient des **collections Postman** prêtes à importer qui rejouent pas à pas les flux de connexion complets (identifiants locaux et Google), échange PKCE compris — un moyen rapide de voir tout le système en action.

---

## 🎯 Ce que ce projet démontre

- **Concevoir et implémenter des flux OAuth 2.0 / OIDC** de bout en bout (Authorization Code + PKCE, refresh, révocation, logout initié par le client) et intégrer un serveur d'autorisation conforme aux standards.
- **Appliquer les bonnes pratiques de sécurité** : hachage moderne des mots de passe, secrets clients hachés, cookies HttpOnly, codes à usage unique, introspection des jetons, erreurs résistantes à l'énumération, liaison de comptes sécurisée.
- **Modéliser un domaine multi-tenant** avec un schéma relationnel, intégrité référentielle et migrations versionnées.
- **Une architecture backend modulaire et propre** avec NestJS : injection de dépendances, guards, décorateurs, DTO, pipes et filtres globaux.
- **Une couche de données typée** où un seul schéma pilote la base, les validateurs et la documentation d'API.
- **Une approche opérationnelle** : journalisation d'audit structurée, limites de pagination, infrastructure conteneurisée, scripts de seed et documentation d'API.

---

## 🗺 Feuille de route

- [ ] Authentification multi-facteurs (TOTP) — travail préparatoire avec un modèle `mfa_type`
- [ ] Limitation de débit et verrouillage de compte contre la force brute
- [ ] Vérification d'email et réinitialisation de mot de passe
- [ ] Fournisseurs sociaux supplémentaires (GitHub, Microsoft, Apple)
- [ ] Flux machine-à-machine (client credentials)
- [ ] Couverture de tests unitaires / d'intégration et pipeline CI (GitHub Actions)
- [ ] Dockerfile de production et manifestes Kubernetes
- [ ] Webhooks et export des logs
- [ ] Tableau de bord d'administration (frontend) — *en cours / prévu*

---

## 👤 Auteur

**\<Votre nom\>** — Développeur Full-stack / Back-end

📍 Antananarivo, Madagascar · 🌍 Ouvert aux missions freelance et aux opportunités internationales

[![Portfolio](https://img.shields.io/badge/Portfolio-visiter-0A66C2?logo=googlechrome&logoColor=white)](https://votre-portfolio.example)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-me_contacter-0A66C2?logo=linkedin&logoColor=white)](https://linkedin.com/in/votre-profil)
[![Email](https://img.shields.io/badge/Email-écrire-EA4335?logo=gmail&logoColor=white)](mailto:vous@example.com)
[![GitHub](https://img.shields.io/badge/GitHub-suivre-181717?logo=github&logoColor=white)](https://github.com/votre-pseudo)

---

## 📄 Licence

Distribué sous **licence MIT** — voir `LICENSE` pour les détails. *(À adapter selon votre choix.)*

<div align="center">

⭐ *Si ce projet vous intéresse, n'hésitez pas à mettre une étoile au dépôt.*

</div>
