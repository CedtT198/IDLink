# idlink-auth

Front-end public de connexion / inscription pour IDLink (distinct du
repo Dashboard). C'est cette app qui est affichée à l'utilisateur final
après redirection depuis Hydra (`login_challenge`).

## Démarrage

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL si besoin
npm run dev
```

## Générer les hooks API (Orval)

Le backend Nest doit tourner et exposer son Swagger JSON (généralement
`/api-json`). Une fois lancé :

```bash
npm run generate:api
```

Voir `src/api/generated/README.md` pour le détail de ce qui est généré.

## Ce qui est déjà en place

- **Login / Register** (`src/pages/auth/`) : reprennent le formulaire fourni,
  branchés sur `login_challenge` (et `id_tenant` pour le thème).
- **Branding** (`src/pages/branding/`) :
  - `branding-theme.model.ts` — même schéma que le Dashboard (colors/fonts/borders).
  - `theme-to-css-vars.ts` — thème → variables CSS `--lp-*`.
  - `auth-theme.css` — fait lire ces variables aux classes Bootstrap déjà
    utilisées par Login/Register, sans changer leur markup.
  - `use-public-login-design.ts` — charge le thème via un endpoint **public**
    (`GET /login-design/:idTenant`), avec repli sur `DEFAULT_THEME`.
- **Toasts, PasswordInput, GoogleSignin, IDLinkLogo, TextDivider** : stubs
  fonctionnels, à ajuster à l'identité visuelle réelle.

## À vérifier / brancher côté backend

1. `GET /login-design/:idTenant` doit être accessible **sans authentification**.
2. `getLogin()` doit rediriger vers cette app (pas vers le Dashboard) et
   inclure `id_tenant` résolu à partir du `client_id` Hydra — voir échange
   précédent sur `AppService.findTenantIdByClientId`.
3. Les noms des hooks générés (`useAuthControllerPostLogin`,
   `useUsersControllerCreateDev`, `useLoginDesignControllerFindByTenant`,
   ...) dépendent des tags Swagger réels côté Nest — à ajuster après le
   premier `npm run generate:api`.
4. `GoogleSignin` suppose un endpoint `GET /oauth2/google/start` — à
   confirmer ou remplacer.
5. Le endpoint d'inscription (`useUsersControllerCreateDev`) doit résoudre
   le tenant destinataire à partir de `login_challenge`, jamais d'un
   paramètre d'URL côté front.

## Ce qui manque encore

- Page "mot de passe oublié" (`Login.tsx` y pointe déjà un lien).
- Gestion de l'expiration / invalidité du `login_challenge` en dehors du
  cas déjà géré (`login_challenge_expired`).
