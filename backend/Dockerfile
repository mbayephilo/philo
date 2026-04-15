FROM node:20-alpine

WORKDIR /app

# Dépendances
COPY package*.json ./
RUN npm ci --only=production

# Code source
COPY src/ ./src/

# Utilisateur non-root
RUN addgroup -S cogefor && adduser -S cogefor -G cogefor
USER cogefor

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s \
  CMD wget -qO- http://localhost:3001/health || exit 1

CMD ["node", "src/app.js"]
