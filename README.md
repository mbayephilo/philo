# COGEFOR Numérique

Application web de **Gestion Forestière Intégrée** — Réplique de COGEFOR Numérique (Base44) déployable sur OVH VPS.

## Stack Technologique

| Couche        | Technologie                  | Version |
|---------------|------------------------------|---------|
| Frontend      | React + Vite + Tailwind CSS  | 18 / 5  |
| Backend API   | Node.js + Express + Sequelize| 20 / 4  |
| Base de données | MySQL                      | 8.0     |
| Reverse Proxy | Nginx                        | 1.27    |
| Conteneurs    | Docker + Docker Compose      | 27+     |

## Modules Applicatifs

1. **Authentification** — JWT, rôles (admin, directeur, gestionnaire, agent, comptable, lecteur)
2. **Tableau de bord** — KPIs en temps réel, graphiques CA, alertes titres expirant
3. **Forêts & Massifs** — Gestion des unités forestières
4. **Parcelles** — Suivi par parcelle (statut, superficie, géolocalisation)
5. **Essences Forestières** — Catalogue des espèces (DMEC, prix, classification)
6. **Titres Forestiers** — Permis (CFAD, CFC, VC, PE, PTE), alertes d'expiration
7. **Opérations Terrain** — Abattage, débardage, reboisement, patrouille
8. **Clients & Acheteurs** — Répertoire des acheteurs de bois
9. **Contrats** — Gestion des contrats de vente
10. **Ventes de Bois** — Suivi des volumes, prix, paiements
11. **Finances** — Recettes, dépenses, bilan annuel
12. **Utilisateurs** — Gestion des accès et rôles

## Prérequis OVH VPS

- **VPS-1** : 4 vCores, 8 Go RAM, 75 Go SSD
- Ubuntu 22.04 LTS
- Accès root SSH
- Un nom de domaine pointant vers l'IP du VPS

## Installation Rapide (OVH)

### 1. Cloner le dépôt sur le VPS

```bash
ssh root@VOTRE_IP_VPS
git clone https://github.com/mbayephilo/philo.git /opt/cogefor
cd /opt/cogefor
```

### 2. Déployer sans SSL (test initial)

```bash
bash deploy.sh
```

### 3. Déployer avec SSL (production)

```bash
bash deploy.sh --ssl --domain=cogefor.votre-domaine.cm
```

### 4. Mettre à jour l'application

```bash
git pull origin main
bash deploy.sh --update --domain=cogefor.votre-domaine.cm
```

## Configuration Manuelle

### Variables d'environnement

```bash
cp .env.example .env
nano .env   # Remplir les valeurs
```

Variables importantes :
- `DB_PASSWORD` : Mot de passe MySQL (fort)
- `JWT_SECRET` : Clé secrète JWT (min. 64 caractères)
- `CORS_ORIGIN` : URL de votre domaine

### Démarrage manuel

```bash
# Développement
docker compose up -d

# Production
docker compose -f docker-compose.prod.yml up -d
```

## Accès Initial

| Champ        | Valeur             |
|--------------|--------------------|
| Email        | admin@cogefor.cm   |
| Mot de passe | Admin@123456       |

> **IMPORTANT** : Changez le mot de passe dès la première connexion.

## Commandes Utiles

```bash
# Voir les logs
docker compose -f docker-compose.prod.yml logs -f

# Sauvegarde manuelle de la base de données
docker compose -f docker-compose.prod.yml exec mysql \
  mysqldump -u root -p${MYSQL_ROOT_PASSWORD} cogefor > backup.sql

# Restaurer une sauvegarde
docker compose -f docker-compose.prod.yml exec -T mysql \
  mysql -u root -p${MYSQL_ROOT_PASSWORD} cogefor < backup.sql

# Redémarrer un service
docker compose -f docker-compose.prod.yml restart backend

# Vérifier le statut
docker compose -f docker-compose.prod.yml ps
```

## Architecture de déploiement OVH

```
Internet
    |
    v
[OVH VPS - IP Publique]
    |
    +-- Nginx:443 (HTTPS / Let's Encrypt)
    |       +-- /api/*  --> Backend Node.js:3001
    |       +-- /*      --> Frontend React:80
    |
    +-- Backend Node.js (Express + Sequelize)
    |       +-- MySQL:3306 (reseau interne Docker)
    |
    +-- MySQL 8.0 (volume Docker persistant)
```

## Securite

- HTTPS obligatoire (redirection HTTP vers HTTPS)
- JWT expiration 8h
- Rate limiting API (30 req/min)
- Headers securite Nginx (HSTS, X-Frame-Options, etc.)
- Mots de passe bcrypt (12 rounds)
- Firewall UFW (ports 22, 80, 443 uniquement)
- Sauvegarde automatique MySQL quotidienne

## License

Proprietaire - COGEFOR 2026