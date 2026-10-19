<div align="center">

# IDLink

### Plateforme IAM / SSO multi-tenant

Offrez à vos applications une authentification sécurisée, un contrôle d'accès basé sur les rôles, des connexions à des fournisseurs d'identité et des pistes d'audit, sans avoir à tout construire de zéro.

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ory Hydra](https://img.shields.io/badge/Ory_Hydra-v2.2-5528FF?logo=ory&logoColor=white)](https://www.ory.sh/hydra)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![OAuth 2.0](https://img.shields.io/badge/OAuth_2.0-OIDC_·_PKCE-2E7D32)](https://oauth.net/2/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

[Fonctionnalités](#fonctionnalités-clés) · [Architecture](#architecture) · [Flux d'authentification](#flux-dauthentification) · [Modèle de données](#modèle-de-données) · [Sécurité](#sécurité-dès-la-conception) · [Démarrage rapide](#démarrage-rapide) · [API](#aperçu-de-lapi)

</div>

---

## Stack technique

| Couche | Technologie |
|---|---|
| Langage et framework | TypeScript 5 · NestJS 11 |
| Moteur d'identité | Ory Hydra v2.2 · `@ory/client` |
| Base de données et ORM | PostgreSQL · Drizzle ORM · Drizzle Kit |
| Cache et état temporaire | Redis 7 · ioredis |
| Bibliothèques d'authentification | Passport · Argon2 · bcrypt · outils JWT/JWKS |
| Validation | class-validator · class-transformer · Zod · drizzle-zod · nestjs-zod |
| Documentation de l'API | OpenAPI / Swagger · `@nestjs/swagger` |
| Infrastructure | Docker · Docker Compose |
| Outils de qualité et de test | ESLint · Prettier · Jest · Supertest · collections Postman |

### Quelques précisions
Tout le code source utilise le camelCase, alors que la base de données et toutes les sections qui s'y rapportent utilisent le snake_case.

---

## Aperçu

**IDLink** est un backend d'Identity-as-a-Service (IDaaS) inspiré de plateformes telles qu'Auth0 et Okta. Les développeurs gèrent des espaces de travail appelés **tenants**, configurent des applications à l'intérieur de ceux-ci et s'appuient sur IDLink pour prendre en charge les fonctionnalités liées à l'identité de leurs utilisateurs finaux, notamment l'authentification, la connexion via les réseaux sociaux, les rôles applicatifs, l'émission de jetons et la journalisation des activités.

IDLink délègue les opérations des protocoles OAuth 2.0 et OpenID Connect à [Ory Hydra](https://www.ory.sh/hydra). L'API NestJS implémente la logique propre à l'application autour de ce moteur : gestion des identités des développeurs et des utilisateurs finaux, appartenance aux tenants, configuration des applications, identifiants, autorisation, sessions et audit.

Le modèle de données comprend également les bases pour les **plans d'abonnement et définitions de fonctionnalités**, la **personnalisation de l'interface de connexion et des e-mails par tenant**, ainsi que des **options de MFA configurables**.

> **Principe de conception :** déléguer la gestion des protocoles à un serveur OAuth 2.0 / OIDC dédié tout en conservant la logique produit et le domaine d'identité dans une application NestJS modulaire.

## Fonctionnalités clés

| Capacité | Détails |
|---|---|
| **SSO OAuth 2.0 / OpenID Connect** | Flux Authorization Code avec PKCE, échange de jetons, flux de rafraîchissement et de révocation orchestrés avec Ory Hydra. |
| **Multi-tenancy** | Les tenants sont associés à un environnement et peuvent contenir plusieurs applications. |
| **Domaines d'identité séparés** | Les comptes développeurs utilisés pour gérer IDLink et les utilisateurs finaux qui s'authentifient auprès des applications clientes sont stockés séparément. |
| **Appartenance à l'équipe d'un tenant** | Les développeurs peuvent appartenir à des tenants via une relation d'appartenance avec les rôles `owner`, `admin` ou `member`. |
| **RBAC au niveau de l'application** | Les applications définissent leurs propres rôles ; les utilisateurs peuvent être associés à des applications et se voir attribuer ces rôles. |
| **Fournisseurs d'identité externes** | Les connexions aux fournisseurs peuvent être associées aux applications. Les identités externes des développeurs et des utilisateurs finaux sont représentées séparément, avec les identifiants des fournisseurs et les métadonnées de profil. |
| **Configuration des applications** | Les applications comprennent des identifiants et secrets client, des URI de redirection, un type d'application, un domaine et des indicateurs de fonctionnalités pour la MFA, la connexion sans mot de passe et les connexions sociales. |
| **Interface d'authentification personnalisable** | Les paramètres de design de connexion propres à chaque tenant stockent les couleurs, les polices et les bordures. |
| **Configuration des modèles d'e-mail** | Le contenu, les couleurs et le style des modèles d'e-mail propres à chaque tenant sont stockés sous forme de JSON structuré. |
| **Plans et catalogue de fonctionnalités** | Les plans, les sections de fonctionnalités, les définitions de fonctionnalités, les valeurs de fonctionnalités propres à chaque plan et les inclusions de plans sont représentés dans le schéma. |
| **Abonnements** | Les abonnements des développeurs référencent un plan et suivent le statut, la date de début, la fin de la période en cours et l'état d'annulation à la fin de la période. |
| **Bases de la configuration MFA** | Les tenants exposent des indicateurs MFA par e-mail et par SMS, et le schéma contient un catalogue de méthodes MFA. Ces champs décrivent une configuration ; ils ne confirment pas à eux seuls que chaque méthode MFA est entièrement implémentée. |
| **Journaux d'audit structurés** | Les journaux prennent en charge le statut, la catégorie, l'acteur, l'entité, l'application, l'utilisateur, le tenant, le développeur, les détails de la requête, la durée, l'adresse IP et des métadonnées JSON. |
| **Documentation de l'API** | La documentation OpenAPI / Swagger est générée à partir du code de l'API. |
| **Validation des entrées** | La validation des requêtes repose sur des DTO typés et des schémas de validation. |

---

## Architecture

IDLink se place entre les applications clientes et Ory Hydra. Il joue le rôle de fournisseur de connexion et de consentement pour Hydra tout en maintenant le domaine d'identité de l'application, les frontières entre tenants, les rôles applicatifs et les enregistrements d'audit.

```mermaid
flowchart LR
    subgraph Clients["Application cliente"]
        FE["Frontend"]
        BE["Backend client"]
        FE <--> BE
    end

    subgraph IDLink["API IDLink · NestJS"]
        AUTH["Authentification · OAuth2 · Consentement"]
        CORE["Développeurs · Tenants · Applications"]
        IDENT["Utilisateurs finaux · Identifiants · Rôles"]
        CONFIG["Design de connexion · Modèles d'e-mail · Plans"]
        AUDIT["Journaux d'audit"]
    end

    HYDRA["Ory Hydra · OAuth2 / OIDC"]
    PG[("PostgreSQL · données IDLink")]
    HPG[("PostgreSQL · données Hydra")]
    REDIS[("Redis · état éphémère")]
    PROVIDERS["Fournisseurs d'identité externes"]

    BE <--> AUTH
    FE <--> AUTH
    AUTH <--> HYDRA
    AUTH <--> PROVIDERS
    AUTH <--> REDIS
    CORE --> PG
    IDENT --> PG
    CONFIG --> PG
    AUDIT --> PG
    HYDRA --> HPG
    CORE -. "enregistre l'activité" .-> AUDIT
    IDENT -. "enregistre l'activité" .-> AUDIT
```

## Flux d'authentification

Le schéma suivant illustre le flux OAuth 2.0 Authorization Code décrit par la conception existante de l'API.

```mermaid
sequenceDiagram
    autonumber
    participant F as Frontend client
    participant B as Backend client
    participant I as API IDLink
    participant R as Redis
    participant H as Ory Hydra

    F->>B: Démarrer la connexion
    B->>I: GET /oauth2/authorize
    I->>I: Valider le client et créer l'état PKCE
    I->>R: Stocker l'état éphémère du flux
    I->>H: Démarrer l'autorisation Hydra
    H->>I: Challenge de connexion
    I->>F: Redirection vers l'interface de connexion

    F->>I: Envoyer les identifiants de connexion
    I->>I: Valider les identifiants
    I->>H: Accepter la demande de connexion

    H->>I: Challenge de consentement
    I->>I: Résoudre l'identité et les rôles applicatifs
    I->>H: Accepter le consentement avec les claims
    H->>I: Callback interne avec le code Hydra

    I->>H: Échanger le code Hydra
    I->>R: Stocker le résultat des jetons sous un code IDLink à usage unique
    I->>F: Redirection vers le client avec le code IDLink
    B->>I: POST /oauth2/token
    I-->>B: Retourner les jetons
```

La conception du callback interne et de l'échange de jetons garde le code d'autorisation d'Hydra du côté d'IDLink et utilise un code IDLink distinct, de courte durée, pour l'échange côté client.

---

## Sécurité dès la conception

| Domaine | Approche |
|---|---|
| **Stockage des mots de passe** | Hachage des mots de passe avec Argon2id pour les identifiants locaux. |
| **Sécurité OAuth** | Flux Authorization Code avec PKCE (`S256`) dans le flux documenté. |
| **Identifiants client** | Les identifiants client des applications sont gérés par l'intégration OAuth ; les secrets ne doivent jamais être exposés dans le code côté client. |
| **Codes de courte durée** | Des codes à usage unique stockés dans Redis sont utilisés dans la conception documentée de l'échange de jetons. |
| **Jetons de rafraîchissement** | Le flux documenté utilise un cookie `HttpOnly` pour la gestion du jeton de rafraîchissement. Les paramètres du cookie doivent être configurés de manière appropriée pour l'environnement de déploiement. |
| **Validation des jetons** | L'introspection des jetons Hydra est utilisée par l'intégration d'authentification de l'API. |
| **Liaison d'identités sociales** | Les enregistrements d'identité des fournisseurs sont distincts des identifiants locaux, ce qui permet une logique explicite de liaison de comptes. |
| **Autorisation** | L'appartenance aux tenants et les rôles applicatifs séparent l'accès à l'espace de travail des permissions des utilisateurs finaux au sein de l'application. |
| **Validation des entrées** | La validation des DTO/schémas rejette les entrées invalides aux frontières de l'API. |
| **Auditabilité** | Les enregistrements de journaux peuvent associer l'activité à des acteurs, des entités concernées, des tenants, des applications et des métadonnées de requête. |
| **Intégrité référentielle** | Les clés étrangères et les règles de suppression contribuent à préserver la cohérence entre les enregistrements liés. |

Les propriétés de sécurité dépendent de l'implémentation et de la configuration du déploiement. Examinez le code et les paramètres d'environnement concernés avant de considérer un déploiement comme prêt pour la production.

---

## Modèle de données

La migration actuelle définit les principales entités et relations suivantes.

```mermaid
erDiagram
    ENVIRONMENT ||--o{ TENANTS : "classe"
    TENANTS ||--o{ DEVELOPERS_TENANT : "possède"
    DEVELOPERS ||--o{ DEVELOPERS_TENANT : "rejoint"
    DEVELOPERS ||--|| DEV_CREDENTIALS : "s'authentifie"
    TENANTS ||--o{ APPLICATIONS : "détient"
    APPLICATION_TYPE ||--o{ APPLICATIONS : "classe"
    APPLICATIONS ||--o{ ROLES : "définit"
    USERS ||--o{ USERS_APPLICATION : "rejoint"
    APPLICATIONS ||--o{ USERS_APPLICATION : "enregistre"
    USERS ||--o{ ROLES_USER : "reçoit"
    ROLES ||--o{ ROLES_USER : "attribué"
    USERS ||--|| USER_CREDENTIALS : "s'authentifie"
    USERS ||--o{ USERS_CONNECTION : "lie"
    DEVELOPERS ||--o{ DEVELOPERS_CONNECTION : "lie"
    APPLICATIONS ||--o{ APPLICATION_CONNECTIONS : "active"
    EXTERNAL_PROVIDERS ||--o{ APPLICATION_CONNECTIONS : "disponible_pour"
    TENANTS ||--o{ LOGIN_DESIGNS : "configure"
    TENANTS ||--o{ EMAIL_TEMPLATE : "configure"
    PLANS ||--o{ PLAN_FEATURES : "définit"
    FEATURES ||--o{ PLAN_FEATURES : "inclus_comme"
    PLANS ||--o{ PLAN_INCLUDES : "liste"
    DEVELOPERS ||--o| SUBSCRIPTIONS : "possède"
    PLANS ||--o{ SUBSCRIPTIONS : "choisi_pour"
    APPLICATIONS o|--o{ LOGS : "référencé_par"
    USERS o|--o{ LOGS : "référencé_par"
    TENANTS o|--o{ LOGS : "référencé_par"
    DEVELOPERS o|--o{ LOGS : "référencé_par"
```

### Tables par domaine

| Domaine | Tables | Rôle |
|---|---|---|
| **Environnements et tenants** | `environment`, `tenants` | Classer les tenants par environnement et stocker les paramètres au niveau du tenant. |
| **Comptes développeurs et équipes** | `developers`, `dev_credentials`, `developers_tenant`, `developers_connection` | Stocker les identités des développeurs, les identifiants locaux, l'appartenance aux tenants et les liens d'identités externes. Les rôles d'appartenance sont `owner`, `admin` et `member`. |
| **Applications** | `applications`, `application_type`, `application_connections`, `external_providers` | Configurer les applications, classer leur type et définir quels fournisseurs externes sont connectés à chaque application. |
| **Identités des utilisateurs finaux** | `users`, `user_credentials`, `users_application`, `users_connection` | Stocker les utilisateurs finaux, les identifiants locaux, l'appartenance aux applications et les liens d'identités externes. |
| **Autorisation** | `roles`, `roles_user` | Définir les rôles par application et attribuer les rôles aux utilisateurs. |
| **Présentation de la connexion et des e-mails** | `login_designs`, `email_template` | Stocker le style de connexion propre à chaque tenant et la configuration des modèles d'e-mail en JSONB. |
| **Catalogue et paramètres MFA** | `mfa`, champs liés à la MFA au niveau des tenants/applications | Représenter les méthodes MFA et les indicateurs de configuration. La seule présence dans le schéma n'implique pas que chaque méthode soit implémentée de bout en bout. |
| **Plans et abonnements** | `plans`, `features`, `feature_sections`, `plan_features`, `plan_includes`, `subscriptions` | Modéliser un catalogue de fonctionnalités, les valeurs et inclusions propres à chaque plan, et l'état des abonnements des développeurs. |
| **Observabilité et retours** | `logs`, `feedbacks` | Stocker les événements d'activité/audit structurés et les retours des développeurs. |

### Relations importantes

- Un **tenant** appartient à un environnement et peut détenir plusieurs applications.
- Un **développeur** peut appartenir à plusieurs tenants, avec un rôle attribué pour chaque tenant.
- Une **application** appartient à un seul tenant et à un seul type d'application.
- Les **rôles applicatifs** sont définis au sein d'une application et peuvent être attribués aux utilisateurs finaux.
- Les identités des développeurs et celles des utilisateurs finaux disposent de tables séparées pour les identifiants et les connexions externes.
- Les **fournisseurs externes** sont connectés aux applications via une table de jointure.
- Le **design de connexion** est unique par tenant dans le schéma actuel ; les enregistrements de modèles d'e-mail sont associés à un tenant.
- Un **abonnement** référence un développeur et un plan. Le schéma actuel impose un seul enregistrement d'abonnement par développeur.
- Les **journaux d'audit** peuvent référencer l'application, l'utilisateur, le tenant et le développeur concernés. Ces références sont mises à `NULL` lorsque l'enregistrement référencé est supprimé, ce qui préserve l'enregistrement du journal.

---

## Aperçu de l'API

La documentation interactive de l'API est servie sur **`/api-docs`** lorsque le serveur est en cours d'exécution.

Les routes ci-dessous résument l'API documentée dans le projet. Consultez les contrôleurs actuels et la sortie Swagger pour connaître les méthodes et formats de requête exacts.

<details>
<summary><b>Authentification et OAuth2</b></summary>

| Méthode | Endpoint | Rôle |
|---|---|---|
| `GET` | `/oauth2/authorize` | Démarrer le flux d'autorisation. |
| `GET` | `/oauth2/internal-callback` | Gérer le callback interne d'autorisation d'Hydra. |
| `POST` | `/oauth2/token` | Échanger le code à usage unique d'IDLink contre des jetons. |
| `GET` / `POST` | `/auth` | Gérer le challenge de connexion Hydra et la soumission des identifiants. |
| `GET` | `/consent` | Gérer le consentement et les claims des jetons. |
| `POST` | `/auth/token` | Échanger un code contre des jetons. |
| `POST` | `/auth/token/refresh` | Rafraîchir les jetons à l'aide du cookie de rafraîchissement. |
| `POST` | `/auth/token/revoke` | Révoquer un jeton. |
| `GET` | `/auth/logout` | Gérer la déconnexion. |
| `GET` | `/auth/google` · `/auth/google/callback` | Flux de connexion Google. |

</details>

<details>
<summary><b>Tenants et applications</b></summary>

| Endpoint | Rôle |
|---|---|
| `/tenants` | Créer et lister les tenants. |
| `/tenants/:id` | Lire, mettre à jour ou supprimer un tenant. |
| `/tenants/:id/applications` | Accéder aux applications d'un tenant. |
| `/tenants/:id/users` | Accéder aux utilisateurs associés aux applications d'un tenant. |
| `/tenants/current` | Récupérer le tenant actuellement sélectionné. |
| `/tenants/environments` | Lister les environnements disponibles. |
| `/applications` | Créer et lister les applications. |
| `/applications/:id` | Lire, mettre à jour ou supprimer une application. |
| `/applications/types` | Lister les types d'application. |

</details>

<details>
<summary><b>Utilisateurs, développeurs, rôles et identités</b></summary>

| Endpoint | Rôle |
|---|---|
| `/users/me` | Récupérer l'identité authentifiée. |
| `/users` · `/users/:id` | Lister et gérer les utilisateurs. |
| `/applications/:id/user` | Créer un utilisateur final pour une application. |
| `/developers` · `/developers/:id` | Gérer les comptes développeurs. |
| `/applications/:id/roles` | Créer ou lister les rôles d'une application. |
| `/tenants/:id/roles` | Lister les rôles d'un tenant. |
| `/applications/:id/users/:userId/roles/assign` | Attribuer un rôle à un utilisateur. |
| `/me/identities` · `/me/identities/:provider` | Consulter ou délier les connexions d'identités externes. |

</details>

<details>
<summary><b>Journaux d'audit et retours</b></summary>

| Endpoint | Rôle |
|---|---|
| `/logs` | Interroger les journaux avec les filtres et la pagination disponibles. |
| `/logs/:id` | Récupérer un enregistrement de journal et ses métadonnées. |
| `/feedbacks` | Soumettre un retour. |

</details>

---

## Structure du projet

```text
idlink-api/
├── src/
│   ├── applications/       # Gestion des applications et des clients OAuth
│   ├── auth/               # Connexion, consentement, flux OAuth2, guards et stratégies
│   ├── connections/        # Configuration des fournisseurs externes
│   ├── credentials/        # Hachage des mots de passe et validation des identifiants
│   ├── database/           # Connexion et schéma Drizzle
│   ├── feedbacks/          # Retours des développeurs
│   ├── hydra/              # Clients des API admin et publique d'Ory Hydra
│   ├── init/               # Scripts de seed et d'initialisation
│   ├── logs/               # Journaux d'audit et filtrage
│   ├── roles/              # RBAC au niveau de l'application
│   ├── tenants/            # Tenants, environnements et appartenances
│   ├── users/              # Utilisateurs finaux et comptes développeurs
│   ├── users-connection/   # Identités externes et liaison de comptes
│   └── utils/              # PKCE, hachage, pagination et utilitaires partagés
├── drizzle/                # Migrations SQL versionnées
├── tests_postman/          # Collections Postman
├── docker-compose.yml      # Hydra, sa base de données et Redis
└── swimlanes-flow-auth.png
```

> L'arborescence est indicative ; mettez-la à jour si les noms de modules ou de dossiers changent réellement.

---

## Ce que ce projet démontre

- La conception de flux de connexion et de jetons OAuth 2.0 / OIDC avec un serveur d'autorisation dédié.
- La modélisation de l'accès multi-tenant, des rôles d'équipe par tenant, de la propriété des applications et du RBAC au niveau des applications.
- La séparation des identités des développeurs de celles des utilisateurs finaux, ainsi que de leurs identifiants.
- La conception de schémas relationnels, de tables de jointure, de contraintes de clés étrangères et de migrations versionnées.
- La construction d'un backend NestJS modulaire avec injection de dépendances, guards, validation et documentation d'API.
- La représentation de la configuration produit : plans, fonctionnalités, abonnements, design de connexion par tenant et modèles d'e-mail.
- La création de journaux d'audit structurés avec des champs d'acteur, d'entité, de requête et de métadonnées.
- L'intégration de connexions à des fournisseurs d'identité externes dans une plateforme d'identité orientée application.

---

## 👤 Auteur

**Cedric Tivaina** — Développeur full-stack

📍 Antananarivo, Madagascar · 🌍 Ouvert aux missions freelance et aux opportunités internationales

[![Email](https://img.shields.io/badge/Email-contact-EA4335?logo=gmail&logoColor=white)](mailto:cedrictiavina426@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-follow-181717?logo=github&logoColor=white)](https://github.com/CedtT198)

---

## 📄 Licence

Distribué sous la **licence MIT** — voir [`LICENSE`](LICENSE) pour plus de détails.

<div align="center">

⭐ Si ce projet vous intéresse, n'hésitez pas à mettre une étoile au dépôt.

</div>
