#!/bin/bash
# ============================================================
# COGEFOR Numérique — Script de déploiement OVH VPS
# Usage : bash deploy.sh [--ssl] [--update]
# Pré-requis : Ubuntu 22.04 LTS, accès root/sudo
# ============================================================

set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()    { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

DOMAIN=""
SSL=false
UPDATE=false

# ── Parsing des arguments ────────────────────────────────────
for arg in "$@"; do
  case $arg in
    --ssl)    SSL=true ;;
    --update) UPDATE=true ;;
    --domain=*) DOMAIN="${arg#*=}" ;;
  esac
done

# ============================================================
# ÉTAPE 1 : Installation des dépendances système
# ============================================================
install_system_deps() {
  info "Mise à jour du système..."
  apt-get update -q && apt-get upgrade -yq

  info "Installation de Docker..."
  if ! command -v docker &>/dev/null; then
    curl -fsSL https://get.docker.com | sh
    systemctl enable --now docker
    usermod -aG docker "$USER" || true
    info "Docker installé : $(docker --version)"
  else
    info "Docker déjà présent : $(docker --version)"
  fi

  info "Installation de Docker Compose..."
  if ! docker compose version &>/dev/null; then
    apt-get install -yq docker-compose-plugin
  fi
  info "Docker Compose : $(docker compose version)"

  info "Installation de certbot (Let's Encrypt)..."
  apt-get install -yq certbot python3-certbot-nginx || true
}

# ============================================================
# ÉTAPE 2 : Configuration de l'environnement
# ============================================================
setup_env() {
  if [[ ! -f .env ]]; then
    info "Création du fichier .env depuis .env.example..."
    cp .env.example .env

    # Générer un JWT secret fort automatiquement
    JWT_SECRET=$(openssl rand -hex 64)
    sed -i "s|CHANGE_ME_VERY_LONG_RANDOM_SECRET_AT_LEAST_64_CHARS|${JWT_SECRET}|g" .env

    # Générer un mot de passe DB fort
    DB_PASS=$(openssl rand -base64 24 | tr -d '/')
    sed -i "s|CHANGE_ME_DB_PASSWORD|${DB_PASS}|g" .env
    sed -i "s|CHANGE_ME_ROOT_PASSWORD|$(openssl rand -base64 24 | tr -d '/')|g" .env

    if [[ -n "$DOMAIN" ]]; then
      sed -i "s|cogefor.votre-domaine.cm|${DOMAIN}|g" .env
    fi

    warn "IMPORTANT : Vérifiez et complétez le fichier .env avant de continuer !"
    warn "Fichier : $(pwd)/.env"
  else
    info ".env déjà présent"
  fi
}

# ============================================================
# ÉTAPE 3 : Configuration SSL (Let's Encrypt)
# ============================================================
setup_ssl() {
  if [[ "$SSL" != "true" || -z "$DOMAIN" ]]; then
    warn "SSL ignoré (utilisez --ssl --domain=votre-domaine.cm pour activer)"
    # Utiliser nginx en HTTP simple pour le dev/test
    sed -i "s|VOTRE_DOMAINE|${DOMAIN:-localhost}|g" nginx/nginx.conf || true
    return
  fi

  info "Configuration SSL pour le domaine : $DOMAIN"

  # Mettre à jour la config nginx avec le vrai domaine
  sed -i "s|VOTRE_DOMAINE|${DOMAIN}|g" nginx/nginx.conf

  # Obtenir le certificat (nécessite que le DNS pointe vers ce serveur)
  certbot certonly \
    --standalone \
    --non-interactive \
    --agree-tos \
    --email "admin@${DOMAIN}" \
    -d "$DOMAIN" \
    -d "www.${DOMAIN}" || warn "Certbot a échoué — vérifiez que le DNS pointe vers ce serveur"

  info "SSL configuré pour $DOMAIN"
}

# ============================================================
# ÉTAPE 4 : Construction et démarrage des conteneurs
# ============================================================
deploy_containers() {
  info "Construction des images Docker..."

  if [[ "$UPDATE" == "true" ]]; then
    info "Mise à jour : arrêt des conteneurs existants..."
    docker compose -f docker-compose.prod.yml down --remove-orphans || true

    info "Sauvegarde de la base de données avant mise à jour..."
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    docker compose -f docker-compose.prod.yml exec -T mysql \
      mysqldump -u root -p"${MYSQL_ROOT_PASSWORD:-root}" cogefor \
      > "backups/${BACKUP_FILE}" 2>/dev/null || warn "Sauvegarde échouée (première installation ?)"
    info "Sauvegarde : backups/${BACKUP_FILE}"
  fi

  info "Construction des images..."
  docker compose -f docker-compose.prod.yml build --no-cache

  info "Démarrage des services..."
  docker compose -f docker-compose.prod.yml up -d

  info "Attente de la disponibilité des services..."
  sleep 15

  info "Statut des conteneurs :"
  docker compose -f docker-compose.prod.yml ps
}

# ============================================================
# ÉTAPE 5 : Vérification du déploiement
# ============================================================
verify_deployment() {
  info "Vérification du health check..."

  MAX_RETRIES=10
  RETRY=0
  while ! curl -sf http://localhost/health > /dev/null 2>&1; do
    RETRY=$((RETRY + 1))
    if [[ $RETRY -ge $MAX_RETRIES ]]; then
      error "L'API ne répond pas après ${MAX_RETRIES} tentatives. Vérifiez les logs :"
    fi
    warn "Tentative $RETRY/$MAX_RETRIES — API pas encore prête, attente 10s..."
    sleep 10
  done

  info "L'application COGEFOR est opérationnelle !"
  info "URL : http${SSL:+s}://${DOMAIN:-localhost}"
  info ""
  info "Identifiants par défaut :"
  info "  Email    : admin@cogefor.cm"
  info "  Password : Admin@123456"
  warn "CHANGEZ le mot de passe après la première connexion !"
}

# ============================================================
# ÉTAPE 6 : Configuration du firewall (UFW)
# ============================================================
setup_firewall() {
  if command -v ufw &>/dev/null; then
    info "Configuration du firewall UFW..."
    ufw allow ssh   comment "SSH"
    ufw allow 80/tcp comment "HTTP COGEFOR"
    ufw allow 443/tcp comment "HTTPS COGEFOR"
    ufw --force enable
    info "Firewall activé (ports 22, 80, 443 ouverts)"
  fi
}

# ============================================================
# ÉTAPE 7 : Cron backup automatique
# ============================================================
setup_cron_backup() {
  mkdir -p backups

  CRON_JOB="0 2 * * * cd $(pwd) && docker compose -f docker-compose.prod.yml exec -T mysql mysqldump -u root -p\${MYSQL_ROOT_PASSWORD} cogefor > backups/backup_\$(date +\%Y\%m\%d).sql 2>/dev/null && find backups -name 'backup_*.sql' -mtime +30 -delete"

  (crontab -l 2>/dev/null | grep -v 'cogefor_backup'; echo "$CRON_JOB") | crontab -
  info "Sauvegarde automatique planifiée (tous les jours à 02h00)"
}

# ============================================================
# EXÉCUTION PRINCIPALE
# ============================================================
info "========================================"
info "  COGEFOR Numérique — Déploiement OVH"
info "========================================"

[[ "$UPDATE" == "false" ]] && install_system_deps
setup_env
setup_ssl
deploy_containers
verify_deployment
[[ "$UPDATE" == "false" ]] && setup_firewall
[[ "$UPDATE" == "false" ]] && setup_cron_backup

info ""
info "========================================"
info "  Déploiement terminé avec succès !"
info "========================================"
