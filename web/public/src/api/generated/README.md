# Dossier généré par Orval

Ce dossier est intentionnellement vide dans le repo de base.

Une fois le backend démarré (et son Swagger exposé sur `/api-json`), lance :

```bash
npm run generate:api
```

Orval va lire `orval.config.ts` et générer ici, par tag Swagger, un dossier
contenant les hooks React Query correspondants, par ex. :

```
src/api/generated/
  auth/
    auth.ts          # useAuthControllerPostLogin, ...
  users/
    users.ts         # useUsersControllerCreateDev, ...
  login-design/
    login-design.ts  # useLoginDesignControllerFindByTenant, useLoginDesignControllerUpsert, ...
  models/
    ...               # tous les DTOs (LoginDto, SignupDto, ...)
```

Les imports dans `src/pages/**` (ex. `@/api/generated/auth/auth`) supposent
ces noms de tags côté backend. Si tes tags Swagger sont nommés différemment,
adapte soit les décorateurs `@ApiTags(...)` côté Nest, soit les chemins
d'import ici.

Ce dossier doit être ajouté à `.gitignore` si tu préfères le régénérer à
chaque install plutôt que de le committer — les deux approches sont valables.
