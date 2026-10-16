
FROM node:22.20.0-alpine AS build

WORKDIR /app

# Outils nécessaires à la compilation des modules natifs, notamment argon2
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


FROM node:22.20.0-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# argon2 peut nécessiter une compilation native dans cette étape également
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/src/main.js"]
