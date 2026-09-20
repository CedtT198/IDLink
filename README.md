<div align="center">

# 🔐 IDLink

### Multi-tenant Identity & Access Management (IAM) and Single Sign-On (SSO) platform

*Give any application secure authentication, role-based access control and full audit trails — without building it from scratch.*

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ory Hydra](https://img.shields.io/badge/Ory_Hydra-v2.2-5528FF?logo=ory&logoColor=white)](https://www.ory.sh/hydra)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![OAuth 2.0](https://img.shields.io/badge/OAuth_2.0-OIDC_·_PKCE-2E7D32)](https://oauth.net/2/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

🇫🇷 [Version française](README.fr.md)

[Features](#-key-features) · [Architecture](#-architecture) · [Auth flow](#-authentication-flow) · [Security](#-security-by-design) · [Quick start](#-quick-start) · [API](#-api-overview) · [Roadmap](#-roadmap)

</div>

---

## 📖 Overview

**IDLink** is the backend of an **Identity-as-a-Service platform**, in the spirit of Auth0 or Okta. Developers sign up to a console, create **tenants** and **applications**, and IDLink takes care of everything identity-related for their end-users: login, social sign-in, token issuance, roles and permissions, and a complete activity log.

The project is built around a clear architectural choice: **IDLink does not reinvent the OAuth 2.0 / OpenID Connect engine.** It delegates protocol compliance to [Ory Hydra](https://www.ory.sh/hydra) — a certified, battle-tested OAuth2 server — and implements everything *around* it: the login & consent providers, multi-tenancy, RBAC, credential management, session orchestration and auditing.

> 💡 **The result:** a production-minded identity backend where protocol security is handled by a specialised server, and business logic stays in a clean, modular NestJS codebase.

---

## ✨ Key features

| | Capability | Details |
|---|---|---|
| 🔑 | **OAuth 2.0 / OpenID Connect SSO** | Authorization Code flow with **PKCE (S256)**, refresh tokens, token revocation and RP-initiated logout, all orchestrated through Hydra's login / consent / logout challenges |
| 🏢 | **Multi-tenancy** | Tenants with environments (*Development / Staging / Production*), each holding its own applications, users and roles |
| 👥 | **Two identity realms** | *Developers* (console users managing tenants) and *end-users* (users of client applications) are stored, authenticated and authorised separately |
| 🛡️ | **Role-Based Access Control** | Roles are defined **per application**, assigned to users, and embedded as claims in the **ID and access tokens** at consent time |
| 🌐 | **Social login** | Google sign-in with safe account linking (only merges accounts when the provider confirms the email is verified) |
| 🧩 | **Application management** | Register web apps, SPAs and machine-to-machine clients — OAuth clients are created in Hydra automatically and secrets are shown **only once** |
| 📜 | **Structured audit logs** | Every sensitive action is recorded (who, what, when, outcome) and can be queried with filters, full-text search, date ranges and pagination |
| 📚 | **Self-documented API** | Interactive **OpenAPI / Swagger** documentation generated from the code |
| ✅ | **Strict validation** | Whitelisted, typed and transformed inputs on every route (`class-validator` + Zod schemas derived from the database) |

---

## 🏗 Architecture

IDLink sits between the client applications and Ory Hydra. It plays the role of Hydra's **login provider** and **consent provider**, and adds a second, IDLink-owned authorization code on top of Hydra's so that tokens are never exposed in browser redirects.

```mermaid
flowchart LR
    subgraph Clients["Client application (built by a developer)"]
        FE["Frontend (SPA / Web)"]
        BE["Client backend"]
    end

    subgraph IDLink["IDLink API (NestJS)"]
        direction TB
        AUTH["Auth · OAuth2 · Consent"]
        CORE["Tenants · Applications · Users · Roles"]
        AUDIT["Audit logs"]
    end

    HYDRA["Ory Hydra<br/>OAuth2 / OIDC server"]
    PG[("PostgreSQL<br/>(app data)")]
    HPG[("PostgreSQL<br/>(Hydra data)")]
    REDIS[("Redis<br/>short-lived sessions")]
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
    AUTH -.uses.-> CORE
    CORE -.writes.-> AUDIT
```

### Design decisions worth highlighting

- **Separation of concerns** — the protocol engine (Hydra) and the business domain (IDLink) are independent. Swapping or upgrading one does not affect the other.
- **Stateless API, stateful where it matters** — the API holds no in-memory sessions; short-lived state (PKCE verifiers, one-time codes) lives in **Redis with TTLs**.
- **Modular monolith** — a dozen NestJS feature modules with explicit boundaries (`auth`, `hydra`, `tenants`, `applications`, `users`, `roles`, `credentials`, `logs`, …), ready to be split if the platform grows.
- **Type safety end to end** — the Drizzle schema is the single source of truth: SQL migrations, TypeScript types, Zod validators and Swagger models all derive from it.

---

## 🔄 Authentication flow

The full journey of a login, from the client application to the issued tokens:

```mermaid
sequenceDiagram
    autonumber
    participant F as Client frontend
    participant B as Client backend
    participant I as IDLink API
    participant R as Redis
    participant H as Ory Hydra

    Note over F,H: 1 · Authorization request
    F->>B: Start login
    B->>I: GET /oauth2/authorize (client_id, redirect_uri, state)
    I->>I: Validate client · generate PKCE verifier + challenge
    I->>R: Store session (verifier, client, state) — TTL 10 min
    I->>H: Redirect to /oauth2/auth (code_challenge, S256)
    H->>I: GET /auth?login_challenge=…
    I->>F: Redirect to login UI with login_challenge

    Note over F,H: 2 · Authentication
    F->>I: POST /auth?login_challenge=… (credentials)
    I->>I: Verify password (Argon2id) · write audit log
    I->>H: Accept login request (subject, identity type)

    Note over F,H: 3 · Consent & claims
    H->>I: GET /consent?consent_challenge=…
    I->>I: Load user roles for this application
    I->>H: Accept consent — inject roles & identity claims into tokens
    H->>I: Redirect /oauth2/internal-callback?code=hydra_code

    Note over F,H: 4 · Code exchange
    I->>H: Exchange hydra_code + PKCE verifier for tokens
    I->>R: Store tokens under a NEW one-time idlink_code — TTL 60 s
    I->>F: Redirect to client redirect_uri?code=idlink_code&state=…
    B->>I: POST /oauth2/token (client_id + client_secret + idlink_code)
    I->>I: Verify client secret (bcrypt) · consume the code (single use)
    I-->>F: access_token + id_token · refresh_token in HttpOnly cookie
```

**Why a second code?** Hydra's authorization code is consumed by IDLink itself and never reaches the client application. The client's redirect only carries an **IDLink-generated, single-use, 60-second code**, redeemable solely with the client's secret — a defence-in-depth layer on top of standard OAuth2.

---

## 🛡 Security by design

Security is treated as a core feature, not an afterthought.

| Area | Implementation |
|---|---|
| **Password storage** | **Argon2id** (64 MiB memory, 3 iterations) — the current OWASP-recommended algorithm |
| **Client secrets** | Generated by Hydra, returned **once** at creation, stored **bcrypt-hashed** |
| **PKCE** | Mandatory `S256` code challenge between IDLink and Hydra, with cryptographically random verifiers |
| **One-time codes** | Redis-backed, **60-second TTL, single use**, bound to the requesting `client_id` |
| **Refresh tokens** | Delivered in an **`HttpOnly`, `Secure`, `SameSite=Strict`** cookie scoped to the refresh endpoint only — unreachable from JavaScript |
| **Token validation** | Bearer tokens are checked through Hydra's **introspection endpoint**, so revoked tokens are rejected immediately |
| **Account enumeration** | Uniform `Invalid credentials` error; a dummy hash is computed for unknown emails to reduce timing differences |
| **Social account linking** | Existing accounts are linked only if the identity provider reports a **verified email** — preventing account takeover via unverified emails |
| **Authorization** | Guard-based RBAC (`HydraIntrospectionGuard` + `RolesGuard` + `@Roles()`), with identity-type separation between developers and end-users |
| **Input validation** | Global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted` — unknown fields are rejected, not silently ignored |
| **Password policy** | Enforced server-side: digit, lower & upper case, special character, no whitespace |
| **Ownership checks** | Cross-tenant access is verified (e.g. an application must belong to the tenant it is addressed through) |
| **Auditability** | Failed logins, invalid client credentials and password changes are logged under a dedicated `SECURITY` category |
| **Pagination limits** | Page size is capped server-side to prevent expensive queries |

---

## 🗄 Data model

Fifteen tables managed through versioned **Drizzle migrations**.

```mermaid
erDiagram
    ENVIRONMENT ||--o{ TENANTS : "classifies"
    TENANTS ||--o{ DEVELOPERS_TENANT : "has members"
    DEVELOPERS ||--o{ DEVELOPERS_TENANT : "belongs to"
    DEVELOPERS ||--|| DEV_CREDENTIALS : "authenticates with"
    TENANTS ||--o{ APPLICATIONS : "owns"
    APPLICATION_TYPE ||--o{ APPLICATIONS : "typed as"
    APPLICATIONS ||--o{ ROLES : "defines"
    APPLICATIONS ||--o{ USERS_APPLICATION : "registers"
    USERS ||--o{ USERS_APPLICATION : "joins"
    USERS ||--o{ ROLES_USER : "is granted"
    ROLES ||--o{ ROLES_USER : "assigned via"
    USERS ||--|| USER_CREDENTIALS : "authenticates with"
    USERS ||--o{ USERS_CONNECTION : "linked identities (Google, local…)"
    LOGS }o--o| USERS : "about"
    LOGS }o--o| APPLICATIONS : "about"
    LOGS }o--o| TENANTS : "about"
```

| Group | Tables |
|---|---|
| **Console side** (developers) | `developers`, `dev_credentials`, `tenants`, `developers_tenant` *(owner / admin / member)*, `environment` |
| **Application layer** | `applications`, `application_type`, `roles` |
| **End-user side** | `users`, `user_credentials`, `users_application`, `roles_user`, `users_connection` |
| **Observability** | `logs`, `feedbacks` |

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| **Language & framework** | TypeScript 5 · NestJS 11 (Express) |
| **Identity engine** | Ory Hydra v2.2 (OAuth 2.0 & OpenID Connect) via `@ory/client` |
| **Database & ORM** | PostgreSQL · Drizzle ORM · Drizzle Kit (migrations) |
| **Cache & sessions** | Redis 7 · ioredis |
| **Auth libraries** | Passport (Google OAuth 2.0, JWT/JWKS) · argon2 · bcrypt |
| **Validation** | class-validator · class-transformer · Zod · drizzle-zod · nestjs-zod |
| **API documentation** | OpenAPI / Swagger (`@nestjs/swagger`) |
| **Infrastructure** | Docker & Docker Compose |
| **Quality** | ESLint · Prettier · Jest · Supertest · Postman collections |

---

## 🔌 API overview

Interactive documentation is served by Swagger at **`/api-docs`** once the server is running.

<details>
<summary><b>🔐 Authentication & OAuth2</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/oauth2/authorize` | Start the authorization flow (PKCE generated server-side) |
| `GET` | `/oauth2/internal-callback` | Receive Hydra's code and issue the IDLink one-time code |
| `POST` | `/oauth2/token` | Exchange the one-time code for tokens (client authentication) |
| `GET` | `/auth` | Hydra login challenge handler |
| `POST` | `/auth` | Validate credentials and accept the login |
| `GET` | `/consent` | Hydra consent handler — builds ID / access token claims |
| `POST` | `/auth/token` | Code → access token + `HttpOnly` refresh cookie |
| `POST` | `/auth/token/refresh` | Renew the access token from the refresh cookie |
| `POST` | `/auth/token/revoke` | Revoke an access or refresh token |
| `GET` | `/auth/logout` | Hydra logout challenge + token revocation |
| `GET` | `/auth/google` · `/auth/google/callback` | Google social login |

</details>

<details>
<summary><b>🏢 Tenants & applications</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` `GET` | `/tenants` | Create / list tenants (paginated, searchable) |
| `GET` `PATCH` `DELETE` | `/tenants/:id` | Read / update / delete a tenant |
| `GET` | `/tenants/:id/applications` · `/tenants/:id/users` | Tenant resources |
| `GET` `POST` | `/tenants/current` · `/tenants/user/:id` | Current-tenant selection per developer |
| `GET` | `/tenants/environments` | Available environments |
| `POST` `GET` | `/applications` | Create (returns the client secret once) / list |
| `GET` `PATCH` `DELETE` | `/applications/:id` | Manage an application |
| `GET` | `/applications/types` | Application types |

</details>

<details>
<summary><b>👥 Users, roles & identities</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/users/me` | Current authenticated identity (developer or end-user) |
| `GET` | `/users` | List users (paginated, filter by email) |
| `GET` `PATCH` `DELETE` | `/users/:id` | Manage a user |
| `POST` | `/applications/:id/user` | Create an end-user inside an application |
| `POST` `PATCH` | `/developers` · `/developers/:id` | Manage developer accounts |
| `POST` `GET` | `/applications/:id/roles` | Define / list roles of an application |
| `GET` | `/tenants/:id/roles` | List roles across a tenant |
| `POST` | `/applications/:id/users/:userId/roles/assign` | Assign a role to a user |
| `GET` `DELETE` | `/me/identities` · `/me/identities/:provider` | View / unlink social connections |

</details>

<details>
<summary><b>📜 Audit logs & feedback</b></summary>

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/logs` | Filter by status, type, actor, entity, tenant, application, date range, free text |
| `GET` | `/logs/:id` | Log details (with JSON metadata) |
| `POST` | `/feedbacks` | Collect ratings and comments |

</details>

---

## 📁 Project structure

```
idlink-api/
├── src/
│   ├── auth/              # Login, consent, OAuth2 flow, guards, strategies, Redis session store
│   ├── hydra/             # Typed client for Ory Hydra's admin & public APIs
│   ├── tenants/           # Multi-tenancy & environments
│   ├── applications/      # OAuth client lifecycle (create, secrets, redirect URIs)
│   ├── users/             # End-users and developers
│   ├── roles/             # Per-application RBAC
│   ├── credentials/       # Password hashing & validation
│   ├── users-connection/  # Social identities & account linking
│   ├── logs/              # Audit trail with advanced filtering
│   ├── feedbacks/         # User feedback
│   ├── database/          # Drizzle connection & schema barrel
│   ├── init/              # System seed script
│   └── utils/             # PKCE, password hashing, pagination, helpers
├── drizzle/               # Versioned SQL migrations
├── tests_postman/         # End-to-end flow collections (local & Google login)
├── docker-compose.yml     # Hydra + its database + Redis
└── swimlanes-flow-auth.png
```

---

## 🚀 Quick start

### Prerequisites

- **Node.js** 20+ and **npm**
- **Docker** & **Docker Compose**
- A **PostgreSQL** database for the application data (separate from Hydra's)
- *(Optional)* a Google OAuth client, to try social login

### 1 · Install

```bash
git clone https://github.com/<your-username>/idlink-api.git
cd idlink-api
npm install
```

### 2 · Configure the environment

Create a `.env` file at the project root (see [Configuration](#️-configuration)):

```env
PORT=3000
FRONT_URL=http://localhost:5173
NEST_URL=http://localhost:3000
DATABASE_URL=postgres://<user>:<password>@localhost:5432/idlink
HYDRA_ADMIN_URL=http://localhost:4445
HYDRA_PUBLIC_URL=http://localhost:4444
HYDRA_INTERNAL_REDIRECT_URI=http://localhost:3000/oauth2/internal-callback
REDIS_URL=redis://localhost:6379
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
NODE_ENV=dev
# HYDRA_CLIENT_ID / HYDRA_CLIENT_SECRET are generated in step 5
```

### 3 · Start the infrastructure

```bash
docker compose up -d      # Ory Hydra, Hydra's Postgres, Redis
```

### 4 · Create the database schema

```bash
npm run db:migrate
```

### 5 · Seed the system data

```bash
npm run init:system-data
```

This inserts the reference data (environments, application types), creates the first **administrator**, an **admin tenant**, and registers IDLink's own OAuth client in Hydra. **Copy the printed `client_id` and `client_secret`** into `HYDRA_CLIENT_ID` and `HYDRA_CLIENT_SECRET` in your `.env`.

### 6 · Run

```bash
npm run start:dev
```

| Service | URL |
|---|---|
| API | http://localhost:3000 |
| **Swagger UI** | http://localhost:3000/api-docs |
| Hydra public / admin | http://localhost:4444 · http://localhost:4445 |

> ⚠️ The Docker Compose file and seed script are **for local development only** (Hydra runs with `--dev`, placeholder secrets, default seed credentials). Change all of them before any real deployment.

---

## ⚙️ Configuration

| Variable | Description |
|---|---|
| `PORT` | HTTP port of the API |
| `FRONT_URL` | Frontend origin (CORS and login-UI redirects) |
| `NEST_URL` | Public URL of this API |
| `DATABASE_URL` | PostgreSQL connection string for application data |
| `HYDRA_ADMIN_URL` | Hydra **admin** API — internal only, never expose publicly |
| `HYDRA_PUBLIC_URL` | Hydra **public** API (token, authorize, revoke) |
| `HYDRA_CLIENT_ID` / `HYDRA_CLIENT_SECRET` | IDLink's own OAuth client, produced by the seed script |
| `HYDRA_INTERNAL_REDIRECT_URI` | Callback used for the Hydra ↔ IDLink code exchange |
| `REDIS_URL` | Redis connection string |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | Google social login |
| `NODE_ENV` | Environment (enables `Secure` cookies in production) |

---

## 🧪 Testing

```bash
npm run test        # unit tests
npm run test:e2e    # end-to-end tests
npm run test:cov    # coverage report
```

The `tests_postman/` folder contains ready-to-import **Postman collections** that replay the complete login flows (local credentials and Google) step by step, including the PKCE exchange — a fast way to see the whole system in action.

---

## 🎯 What this project demonstrates

- **Designing and implementing OAuth 2.0 / OIDC flows** end to end (Authorization Code + PKCE, refresh, revocation, RP-initiated logout) and integrating a standards-compliant authorization server.
- **Applying security best practices**: modern password hashing, hashed client secrets, HttpOnly cookies, one-time codes, token introspection, enumeration-resistant errors, safe account linking.
- **Modelling a multi-tenant domain** with a relational schema, referential integrity and versioned migrations.
- **Clean, modular back-end architecture** with NestJS: dependency injection, guards, decorators, DTOs, global pipes and filters.
- **Type-safe data layer** where one schema drives the database, the validators and the API docs.
- **Operational thinking**: structured audit logging, pagination limits, containerised infrastructure, seed scripts and API documentation.

---

## 🗺 Roadmap

- [ ] Multi-factor authentication (TOTP) — groundwork started with an `mfa_type` model
- [ ] Rate limiting and account lockout against brute force
- [ ] Email verification and password-reset flows
- [ ] Additional social providers (GitHub, Microsoft, Apple)
- [ ] Machine-to-machine (client credentials) flow
- [ ] Unit / integration test coverage and CI pipeline (GitHub Actions)
- [ ] Production Dockerfile and Kubernetes manifests
- [ ] Webhooks and log export
- [ ] Admin dashboard (frontend) — *in progress / planned*

---

## 👤 Author

**\<Your Name\>** — Full-stack / Back-end developer

📍 Antananarivo, Madagascar · 🌍 Open to freelance missions and international opportunities

[![Portfolio](https://img.shields.io/badge/Portfolio-visit-0A66C2?logo=googlechrome&logoColor=white)](https://your-portfolio.example)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-connect-0A66C2?logo=linkedin&logoColor=white)](https://linkedin.com/in/your-handle)
[![Email](https://img.shields.io/badge/Email-contact-EA4335?logo=gmail&logoColor=white)](mailto:you@example.com)
[![GitHub](https://img.shields.io/badge/GitHub-follow-181717?logo=github&logoColor=white)](https://github.com/your-username)

---

## 📄 License

Distributed under the **MIT License** — see `LICENSE` for details. *(Adjust to your preference.)*

<div align="center">

⭐ *If you find this project interesting, feel free to star the repository.*

</div>
