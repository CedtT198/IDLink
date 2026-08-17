#!/bin/bash
# À exécuter une fois Hydra démarré (docker compose -f docker-compose.hydra.yml up -d)
# Enregistre ton frontend React comme client OAuth2 auprès de Hydra.

curl -s -X POST http://localhost:4445/admin/clients \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "mon-app-web",
    "client_name": "Mon App React",
    "grant_types": ["authorization_code", "refresh_token"],
    "response_types": ["code"],
    "redirect_uris": ["http://localhost:3000/callback"],
    "scope": "openid offline profile email",
    "token_endpoint_auth_method": "client_secret_post"
  }' | jq

echo ""
echo "Le client_secret généré n'apparaît qu'à la création — copie-le maintenant."
