<div align="center">

# 🔐 IDLink

### Multi-tenant IAM / SSO platform

Give applications secure authentication, role-based access control, identity-provider connections, and audit trails without building everything from scratch.

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ory Hydra](https://img.shields.io/badge/Ory_Hydra-v2.2-5528FF?logo=ory&logoColor=white)](https://www.ory.sh/hydra)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![OAuth 2.0](https://img.shields.io/badge/OAuth_2.0-OIDC_·_PKCE-2E7D32)](https://oauth.net/2/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

<!-- 🇫🇷 [French version](README.fr.md) -->

[Features](#-key-features) · [Architecture](#-architecture) · [Authentication flow](#-authentication-flow) · [Data model](#-data-model) · [Security](#-security-by-design) · [Quick start](#-quick-start) · [API](#-api-overview)

</div>

---

## 📖 Overview

**IDLink** is an Identity-as-a-Service (IDaaS) backend inspired by platforms such as Auth0 and Okta. Developers manage workspaces called **tenants**, configure applications inside them, and use IDLink to handle identity-related capabilities for their end-users, including authentication, social sign-in, application roles, token issuance, and activity logging.

IDLink delegates OAuth 2.0 and OpenID Connect protocol operations to [Ory Hydra](https://www.ory.sh/hydra). The NestJS API implements the application-specific logic around that engine: developer and end-user identity management, tenant membership, application configuration, credentials, authorization, sessions, and auditing.

The data model also includes foundations for **subscription plans and feature definitions**, **tenant-specific login and email presentation**, and **configurable MFA options**.

> **Design principle:** delegate protocol handling to a dedicated OAuth 2.0 / OIDC server while keeping product and identity-domain logic in a modular NestJS application.

## ✨ Key features

| Capability | Details |
|---|---|
| 🔑 **OAuth 2.0 / OpenID Connect SSO** | Authorization Code flow with PKCE, token exchange, refresh and revocation flows orchestrated with Ory Hydra. |
| 🏢 **Multi-tenancy** | Tenants are associated with an environment and can contain multiple applications. |
| 👥 **Separate identity domains** | Developer accounts used to manage IDLink and end-users who authenticate to client applications are stored separately. |
| 🤝 **Tenant team membership** | Developers can belong to tenants through a membership relationship with `owner`, `admin`, or `member` roles. |
| 🛡️ **Application-level RBAC** | Applications define their own roles; users can be associated with applications and assigned those roles. |
| 🌐 **External identity providers** | Provider connections can be associated with applications. Developer and end-user external identities are represented separately, with provider IDs and profile metadata. |
| 🧩 **Application configuration** | Applications include client identifiers and secrets, redirect URIs, application type, domain, and feature flags for MFA, passwordless login, and social connections. |
| 🎨 **Customizable authentication UI** | Tenant-specific login design settings store colors, fonts, and borders. |
| ✉️ **Email template configuration** | Tenant-specific email template content, colors, and style are stored as structured JSON. |
| 💳 **Plans and feature catalog** | Plans, feature sections, feature definitions, plan-specific feature values, and plan inclusions are represented in the schema. |
| 📋 **Subscriptions** | Developer subscriptions reference a plan and track status, start date, current period end, and cancellation-at-period-end state. |
| 🔐 **MFA configuration groundwork** | Tenants expose email and SMS MFA flags, and the schema contains an MFA method catalog. These fields describe configuration; they do not by themselves confirm that every MFA method is fully implemented. |
| 📜 **Structured audit logs** | Logs support status, category, actor, entity, application, user, tenant, developer, request details, duration, IP address, and JSON metadata. |
| 📚 **API documentation** | OpenAPI / Swagger documentation is generated from the API code. |
| ✅ **Input validation** | Request validation uses typed DTOs and validation schemas. |

---

## 🏗 Architecture

IDLink sits between client applications and Ory Hydra. It acts as Hydra's login and consent provider while maintaining the application's identity domain, tenant boundaries, application roles, and audit records.

```mermaid
flowchart LR
    subgraph Clients["Client application"]
        FE["Frontend"]
        BE["Client backend"]
        FE <--> BE
    end

    subgraph IDLink["IDLink API · NestJS"]
        AUTH["Authentication · OAuth2 · Consent"]
        CORE["Developers · Tenants · Applications"]
        IDENT["End-users · Credentials · Roles"]
        CONFIG["Login design · Email templates · Plans"]
        AUDIT["Audit logs"]
    end

    HYDRA["Ory Hydra · OAuth2 / OIDC"]
    PG[("PostgreSQL · IDLink data")]
    HPG[("PostgreSQL · Hydra data")]
    REDIS[("Redis · short-lived state")]
    PROVIDERS["External identity providers"]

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
    CORE -. records activity .-> AUDIT
    IDENT -. records activity .-> AUDIT
```

### Design decisions

- **Separation of concerns:** Ory Hydra handles OAuth 2.0 / OIDC protocol operations; IDLink handles the product-specific identity and tenant domain.
- **Short-lived authentication state:** Redis is used for temporary flow state where required, rather than relying on in-memory API sessions.
- **Modular monolith:** NestJS modules organize authentication, Hydra integration, tenants, applications, users, credentials, roles, logs, and related features.
- **Relational integrity:** PostgreSQL foreign keys define ownership and relationships across tenants, applications, identities, plans, subscriptions, and audit logs.
- **Structured configuration:** JSONB fields support flexible login-design, email-template, provider-profile, plan-feature, and log-metadata data.

---

## 🔄 Authentication flow

The following illustrates the OAuth 2.0 Authorization Code flow described by the existing API design.

```mermaid
sequenceDiagram
    autonumber
    participant F as Client frontend
    participant B as Client backend
    participant I as IDLink API
    participant R as Redis
    participant H as Ory Hydra

    F->>B: Start login
    B->>I: GET /oauth2/authorize
    I->>I: Validate client and create PKCE state
    I->>R: Store short-lived flow state
    I->>H: Start Hydra authorization
    H->>I: Login challenge
    I->>F: Redirect to login UI

    F->>I: Submit login credentials
    I->>I: Validate credentials
    I->>H: Accept login request

    H->>I: Consent challenge
    I->>I: Resolve identity and application roles
    I->>H: Accept consent with claims
    H->>I: Internal callback with Hydra code

    I->>H: Exchange Hydra code
    I->>R: Store token result under one-time IDLink code
    I->>F: Redirect to client with IDLink code
    B->>I: POST /oauth2/token
    I-->>B: Return tokens
```

The internal callback and token-exchange design keeps Hydra's authorization code on the IDLink side and uses a separate, short-lived IDLink code for the client exchange.

---

## 🛡 Security by design

| Area | Approach |
|---|---|
| **Password storage** | Argon2id password hashing for local credentials. |
| **OAuth security** | Authorization Code flow with PKCE (`S256`) in the documented flow. |
| **Client credentials** | Application client credentials are handled by the OAuth integration; secrets should never be exposed in client-side code. |
| **Short-lived codes** | Redis-backed, one-time codes are used in the documented token-exchange design. |
| **Refresh tokens** | The documented flow uses an `HttpOnly` cookie for refresh-token handling. Cookie settings must be configured appropriately for the deployment environment. |
| **Token validation** | Hydra token introspection is used by the API's authentication integration. |
| **Social identity linking** | Provider identity records are separate from local credentials, supporting explicit account-linking logic. |
| **Authorization** | Tenant membership and application roles separate workspace access from end-user application permissions. |
| **Input validation** | DTO/schema validation rejects invalid input at API boundaries. |
| **Auditability** | Log records can associate activity with actors, affected entities, tenants, applications, and request metadata. |
| **Referential integrity** | Foreign keys and deletion rules help preserve consistency between related records. |

Security properties depend on implementation and deployment configuration. Review the relevant code and environment settings before treating any deployment as production-ready.

---

## 🗄 Data model

The current migration defines the following main entities and relationships.

```mermaid
erDiagram
    ENVIRONMENT ||--o{ TENANTS : classifies
    TENANTS ||--o{ DEVELOPERS_TENANT : has
    DEVELOPERS ||--o{ DEVELOPERS_TENANT : joins
    DEVELOPERS ||--|| DEV_CREDENTIALS : authenticates
    TENANTS ||--o{ APPLICATIONS : owns
    APPLICATION_TYPE ||--o{ APPLICATIONS : classifies
    APPLICATIONS ||--o{ ROLES : defines
    USERS ||--o{ USERS_APPLICATION : joins
    APPLICATIONS ||--o{ USERS_APPLICATION : registers
    USERS ||--o{ ROLES_USER : receives
    ROLES ||--o{ ROLES_USER : assigned
    USERS ||--|| USER_CREDENTIALS : authenticates
    USERS ||--o{ USERS_CONNECTION : links
    DEVELOPERS ||--o{ DEVELOPERS_CONNECTION : links
    APPLICATIONS ||--o{ APPLICATION_CONNECTIONS : enables
    EXTERNAL_PROVIDERS ||--o{ APPLICATION_CONNECTIONS : available_to
    TENANTS ||--o{ LOGIN_DESIGNS : configures
    TENANTS ||--o{ EMAIL_TEMPLATE : configures
    PLANS ||--o{ PLAN_FEATURES : defines
    FEATURES ||--o{ PLAN_FEATURES : included_as
    PLANS ||--o{ PLAN_INCLUDES : lists
    DEVELOPERS ||--o| SUBSCRIPTIONS : has
    PLANS ||--o{ SUBSCRIPTIONS : selected_for
    APPLICATIONS o|--o{ LOGS : referenced_by
    USERS o|--o{ LOGS : referenced_by
    TENANTS o|--o{ LOGS : referenced_by
    DEVELOPERS o|--o{ LOGS : referenced_by
```

### Tables by domain

| Domain | Tables | Purpose |
|---|---|---|
| **Environments and tenants** | `environment`, `tenants` | Classify tenants by environment and store tenant-level settings. |
| **Developer accounts and teams** | `developers`, `dev_credentials`, `developers_tenant`, `developers_connection` | Store developer identities, local credentials, tenant membership and external identity links. Membership roles are `owner`, `admin`, and `member`. |
| **Applications** | `applications`, `application_type`, `application_connections`, `external_providers` | Configure applications, classify their type, and define which external providers are connected to each application. |
| **End-user identities** | `users`, `user_credentials`, `users_application`, `users_connection` | Store end-users, local credentials, application membership and external identity links. |
| **Authorization** | `roles`, `roles_user` | Define roles per application and assign roles to users. |
| **Login and email presentation** | `login_designs`, `email_template` | Store tenant-specific login styling and email-template configuration as JSONB. |
| **MFA catalog and settings** | `mfa`, MFA-related tenant/application fields | Represent MFA methods and configuration flags. Schema presence alone does not imply that every method is implemented end to end. |
| **Plans and subscriptions** | `plans`, `features`, `feature_sections`, `plan_features`, `plan_includes`, `subscriptions` | Model a feature catalog, plan-specific values and inclusions, and developer subscription state. |
| **Observability and feedback** | `logs`, `feedbacks` | Store structured activity/audit events and developer feedback. |

### Important relationships

- A **tenant** belongs to an environment and can own multiple applications.
- A **developer** can belong to multiple tenants, with a role assigned for each tenant.
- An **application** belongs to one tenant and one application type.
- **Application roles** are defined within an application and can be assigned to end-users.
- Developer identities and end-user identities have separate credential and external-connection tables.
- **External providers** are connected to applications through a join table.
- **Login design** is unique per tenant in the current schema; email-template records are tenant-associated.
- A **subscription** references a developer and a plan. The current schema enforces one subscription record per developer.
- **Audit logs** can reference the related application, user, tenant, and developer. Those references are set to `NULL` when the referenced record is deleted, preserving the log record.

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Language and framework | TypeScript 5 · NestJS 11 |
| Identity engine | Ory Hydra v2.2 · `@ory/client` |
| Database and ORM | PostgreSQL · Drizzle ORM · Drizzle Kit |
| Cache and temporary state | Redis 7 · ioredis |
| Authentication libraries | Passport · Argon2 · bcrypt · JWT/JWKS tooling |
| Validation | class-validator · class-transformer · Zod · drizzle-zod · nestjs-zod |
| API documentation | OpenAPI / Swagger · `@nestjs/swagger` |
| Infrastructure | Docker · Docker Compose |
| Quality and testing tools | ESLint · Prettier · Jest · Supertest · Postman collections |

---

## 🔌 API overview

Interactive API documentation is served at **`/api-docs`** when the server is running.

The routes below summarize the API documented in the project. Confirm the current controllers and Swagger output for the exact methods and request formats.

<details>
<summary><b>🔐 Authentication and OAuth2</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/oauth2/authorize` | Start the authorization flow. |
| `GET` | `/oauth2/internal-callback` | Handle Hydra's internal authorization callback. |
| `POST` | `/oauth2/token` | Exchange the IDLink one-time code for tokens. |
| `GET` / `POST` | `/auth` | Handle the Hydra login challenge and credential submission. |
| `GET` | `/consent` | Handle consent and token claims. |
| `POST` | `/auth/token` | Exchange a code for tokens. |
| `POST` | `/auth/token/refresh` | Refresh tokens using the refresh cookie. |
| `POST` | `/auth/token/revoke` | Revoke a token. |
| `GET` | `/auth/logout` | Handle logout. |
| `GET` | `/auth/google` · `/auth/google/callback` | Google sign-in flow. |

</details>

<details>
<summary><b>🏢 Tenants and applications</b></summary>

| Endpoint | Purpose |
|---|---|
| `/tenants` | Create and list tenants. |
| `/tenants/:id` | Read, update, or delete a tenant. |
| `/tenants/:id/applications` | Access a tenant's applications. |
| `/tenants/:id/users` | Access users associated with a tenant's applications. |
| `/tenants/current` | Retrieve the current tenant selection. |
| `/tenants/environments` | List available environments. |
| `/applications` | Create and list applications. |
| `/applications/:id` | Read, update, or delete an application. |
| `/applications/types` | List application types. |

</details>

<details>
<summary><b>👥 Users, developers, roles, and identities</b></summary>

| Endpoint | Purpose |
|---|---|
| `/users/me` | Retrieve the authenticated identity. |
| `/users` · `/users/:id` | List and manage users. |
| `/applications/:id/user` | Create an end-user for an application. |
| `/developers` · `/developers/:id` | Manage developer accounts. |
| `/applications/:id/roles` | Create or list application roles. |
| `/tenants/:id/roles` | List roles across a tenant. |
| `/applications/:id/users/:userId/roles/assign` | Assign a role to a user. |
| `/me/identities` · `/me/identities/:provider` | View or unlink external identity connections. |

</details>

<details>
<summary><b>📜 Audit logs and feedback</b></summary>

| Endpoint | Purpose |
|---|---|
| `/logs` | Query logs using available filters and pagination. |
| `/logs/:id` | Retrieve a log record and its metadata. |
| `/feedbacks` | Submit feedback. |

</details>

---

## 📁 Project structure

```text
idlink-api/
├── src/
│   ├── applications/       # Application and OAuth-client management
│   ├── auth/               # Login, consent, OAuth2 flow, guards and strategies
│   ├── connections/        # External provider configuration
│   ├── credentials/        # Password hashing and credential validation
│   ├── database/           # Drizzle connection and schema
│   ├── feedbacks/          # Developer feedback
│   ├── hydra/              # Ory Hydra admin and public API clients
│   ├── init/               # Seed and initialization scripts
│   ├── logs/               # Audit logs and filtering
│   ├── roles/              # Application-level RBAC
│   ├── tenants/            # Tenants, environments and memberships
│   ├── users/              # End-users and developer accounts
│   ├── users-connection/   # External identities and account linking
│   └── utils/              # PKCE, hashing, pagination and shared helpers
├── drizzle/                # Versioned SQL migrations
├── tests_postman/          # Postman collections
├── docker-compose.yml      # Hydra, its database and Redis
└── swimlanes-flow-auth.png
```

> The tree is representative; update it if the actual module names or folders change.

---

## ⚙️ Configuration

Set these values in your environment according to your deployment. Never commit real credentials or secrets.

| Variable | Description |
|---|---|
| `PORT` | HTTP port for the API. |
| `FRONT_URL` | Frontend origin for CORS and login-UI redirects. |
| `NEST_URL` | Public URL of the API. |
| `DATABASE_URL` | PostgreSQL connection string for IDLink application data. |
| `HYDRA_ADMIN_URL` | Internal Ory Hydra admin API URL; do not expose publicly. |
| `HYDRA_PUBLIC_URL` | Ory Hydra public API URL. |
| `HYDRA_CLIENT_ID` / `HYDRA_CLIENT_SECRET` | IDLink's OAuth client credentials, as configured by the initialization process. |
| `HYDRA_INTERNAL_REDIRECT_URI` | Callback URL for the Hydra-to-IDLink flow. |
| `REDIS_URL` | Redis connection string. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | Google OAuth configuration. |
| `NODE_ENV` | Runtime environment; used for environment-specific behavior such as secure cookies. |

Use the project's environment example file, if present, as the source of truth for required variables and defaults.

---

## 🚀 Quick start

Prerequisites: Node.js, npm, Docker, and Docker Compose, plus valid environment configuration.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
# Create/update your local .env file using the project's environment example.

# 3. Start infrastructure services
docker compose up -d

# 4. Run database migrations using the scripts configured in package.json
# 5. Start the API using the project's development script
```

The exact migration and development commands depend on the current `package.json` scripts. Check that file before running the final steps. Once the API is running, open `/api-docs` to inspect the available endpoints.

---

## 🎯 What this project demonstrates

- Designing OAuth 2.0 / OIDC login and token flows with a dedicated authorization server.
- Modelling multi-tenant access, per-tenant team roles, application ownership, and application-level RBAC.
- Separating developer identities from end-user identities and their credentials.
- Designing relational schemas, join tables, foreign-key constraints, and versioned migrations.
- Building a modular NestJS backend with dependency injection, guards, validation, and API documentation.
- Representing product configuration such as plans, features, subscriptions, tenant login design, and email templates.
- Creating structured audit logs with actor, entity, request, and metadata fields.
- Integrating external identity-provider connections into an application-oriented identity platform.

---

## 👤 Author

**Cedric Tivaina** — Full-stack developer

📍 Antananarivo, Madagascar · 🌍 Open to freelance missions and international opportunities

[![Email](https://img.shields.io/badge/Email-contact-EA4335?logo=gmail&logoColor=white)](mailto:cedrictiavina426@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-follow-181717?logo=github&logoColor=white)](https://github.com/CedtT198)

---

## 📄 License

Distributed under the **MIT License** — see [`LICENSE`](LICENSE) for details.

<div align="center">

⭐ If you find this project interesting, feel free to star the repository.

</div>
