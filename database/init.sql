-- ============================================================
-- COGEFOR Numérique - Schéma MySQL
-- Version 1.0 - 2026
-- Déploiement OVH VPS (MySQL 8.0)
-- ============================================================

CREATE DATABASE IF NOT EXISTS cogefor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cogefor;

-- ============================================================
-- UTILISATEURS & AUTHENTIFICATION
-- ============================================================

CREATE TABLE utilisateurs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(100) NOT NULL,
  prenom      VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  role        ENUM('admin','directeur','gestionnaire','agent','comptable','lecteur') NOT NULL DEFAULT 'lecteur',
  telephone   VARCHAR(20),
  actif       TINYINT(1) NOT NULL DEFAULT 1,
  derniere_connexion DATETIME,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- FORÊTS & MASSIFS
-- ============================================================

CREATE TABLE forets (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(20) NOT NULL UNIQUE,
  nom           VARCHAR(150) NOT NULL,
  region        VARCHAR(100),
  departement   VARCHAR(100),
  superficie_ha DECIMAL(12,2),
  type_foret    ENUM('naturelle','plantee','mixte','mangrove') DEFAULT 'naturelle',
  statut        ENUM('active','suspendue','expiree','en_cours_renouvellement') DEFAULT 'active',
  latitude      DECIMAL(10,7),
  longitude     DECIMAL(10,7),
  description   TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- PARCELLES
-- ============================================================

CREATE TABLE parcelles (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  foret_id      INT UNSIGNED NOT NULL,
  code          VARCHAR(30) NOT NULL UNIQUE,
  nom           VARCHAR(150),
  superficie_ha DECIMAL(10,2),
  statut        ENUM('disponible','en_exploitation','exploitee','en_regeneration','protegee') DEFAULT 'disponible',
  annee_ouverture YEAR,
  annee_fermeture YEAR,
  latitude      DECIMAL(10,7),
  longitude     DECIMAL(10,7),
  notes         TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (foret_id) REFERENCES forets(id) ON DELETE CASCADE
);

-- ============================================================
-- ESSENCES (ESPÈCES D'ARBRES)
-- ============================================================

CREATE TABLE essences (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom_commercial  VARCHAR(100) NOT NULL,
  nom_scientifique VARCHAR(120),
  nom_local       VARCHAR(100),
  famille         VARCHAR(100),
  categorie       ENUM('principale','secondaire','protegee','rare') DEFAULT 'secondaire',
  dmec_cm         INT COMMENT 'Diamètre Minimum d Exploitabilité Commerciale en cm',
  densite_kg_m3   INT,
  valeur_marchande DECIMAL(10,2) COMMENT 'Prix moyen par m3 en FCFA',
  description     TEXT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- INVENTAIRE FORESTIER
-- ============================================================

CREATE TABLE inventaires (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  parcelle_id   INT UNSIGNED NOT NULL,
  essence_id    INT UNSIGNED NOT NULL,
  date_inventaire DATE NOT NULL,
  nombre_tiges  INT NOT NULL DEFAULT 0,
  volume_m3     DECIMAL(12,2),
  diametre_moy_cm DECIMAL(6,2),
  hauteur_moy_m DECIMAL(6,2),
  agent_id      INT UNSIGNED,
  notes         TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parcelle_id) REFERENCES parcelles(id),
  FOREIGN KEY (essence_id)  REFERENCES essences(id),
  FOREIGN KEY (agent_id)    REFERENCES utilisateurs(id)
);

-- ============================================================
-- TITRES FORESTIERS (PERMIS, CONCESSIONS)
-- ============================================================

CREATE TABLE titres_forestiers (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  foret_id      INT UNSIGNED NOT NULL,
  numero_titre  VARCHAR(60) NOT NULL UNIQUE,
  type_titre    ENUM('CFAD','CFC','VC','PE','PTE','autorisation') NOT NULL COMMENT 'CFAD=Concession Forestière sous Aménagement Durable',
  titulaire     VARCHAR(200),
  date_attribution DATE,
  date_expiration  DATE,
  superficie_ha DECIMAL(12,2),
  statut        ENUM('valide','expire','suspendu','en_renouvellement','annule') DEFAULT 'valide',
  autorite_delivrance VARCHAR(150),
  observations  TEXT,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (foret_id) REFERENCES forets(id)
);

-- ============================================================
-- CLIENTS & ACHETEURS
-- ============================================================

CREATE TABLE clients (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code_client     VARCHAR(20) NOT NULL UNIQUE,
  raison_sociale  VARCHAR(200) NOT NULL,
  type_client     ENUM('entreprise','particulier','etat','cooperative') DEFAULT 'entreprise',
  pays            VARCHAR(100) DEFAULT 'Cameroun',
  ville           VARCHAR(100),
  adresse         TEXT,
  telephone       VARCHAR(30),
  email           VARCHAR(150),
  contact_nom     VARCHAR(150),
  num_registre    VARCHAR(60) COMMENT 'Numéro registre de commerce',
  statut          ENUM('actif','inactif','suspendu') DEFAULT 'actif',
  notes           TEXT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- CONTRATS
-- ============================================================

CREATE TABLE contrats (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  numero_contrat  VARCHAR(60) NOT NULL UNIQUE,
  client_id       INT UNSIGNED NOT NULL,
  foret_id        INT UNSIGNED,
  type_contrat    ENUM('vente_bois','prestation','approvisionnement','autre') DEFAULT 'vente_bois',
  date_signature  DATE NOT NULL,
  date_debut      DATE,
  date_fin        DATE,
  montant_total   DECIMAL(15,2) NOT NULL DEFAULT 0,
  devise          VARCHAR(10) DEFAULT 'FCFA',
  statut          ENUM('en_cours','termine','suspendu','annule','en_attente') DEFAULT 'en_attente',
  description     TEXT,
  gestionnaire_id INT UNSIGNED,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id)       REFERENCES clients(id),
  FOREIGN KEY (foret_id)        REFERENCES forets(id),
  FOREIGN KEY (gestionnaire_id) REFERENCES utilisateurs(id)
);

-- ============================================================
-- OPERATIONS TERRAIN
-- ============================================================

CREATE TABLE operations (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  parcelle_id     INT UNSIGNED NOT NULL,
  type_operation  ENUM('abattage','debardage','reboisement','entretien','inventaire','patrouille','autre') NOT NULL,
  date_debut      DATE NOT NULL,
  date_fin        DATE,
  responsable_id  INT UNSIGNED,
  statut          ENUM('planifiee','en_cours','terminee','suspendue','annulee') DEFAULT 'planifiee',
  volume_prevu_m3 DECIMAL(12,2),
  volume_realise_m3 DECIMAL(12,2),
  cout_estime     DECIMAL(15,2),
  cout_reel       DECIMAL(15,2),
  nombre_agents   INT DEFAULT 0,
  observations    TEXT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (parcelle_id)   REFERENCES parcelles(id),
  FOREIGN KEY (responsable_id) REFERENCES utilisateurs(id)
);

-- ============================================================
-- VENTES DE BOIS
-- ============================================================

CREATE TABLE ventes (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  numero_vente    VARCHAR(40) NOT NULL UNIQUE,
  contrat_id      INT UNSIGNED,
  client_id       INT UNSIGNED NOT NULL,
  essence_id      INT UNSIGNED NOT NULL,
  operation_id    INT UNSIGNED,
  date_vente      DATE NOT NULL,
  volume_m3       DECIMAL(12,2) NOT NULL,
  prix_unitaire   DECIMAL(10,2) NOT NULL COMMENT 'Prix par m3',
  montant_total   DECIMAL(15,2) GENERATED ALWAYS AS (volume_m3 * prix_unitaire) STORED,
  statut_paiement ENUM('impaye','partiellement_paye','paye') DEFAULT 'impaye',
  montant_paye    DECIMAL(15,2) DEFAULT 0,
  date_livraison  DATE,
  numero_bon      VARCHAR(60) COMMENT 'Numéro bon de livraison',
  notes           TEXT,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id)   REFERENCES clients(id),
  FOREIGN KEY (essence_id)  REFERENCES essences(id),
  FOREIGN KEY (contrat_id)  REFERENCES contrats(id),
  FOREIGN KEY (operation_id) REFERENCES operations(id)
);

-- ============================================================
-- FINANCES (RECETTES & DÉPENSES)
-- ============================================================

CREATE TABLE finances (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type_mouvement  ENUM('recette','depense') NOT NULL,
  categorie       VARCHAR(100) NOT NULL,
  sous_categorie  VARCHAR(100),
  montant         DECIMAL(15,2) NOT NULL,
  devise          VARCHAR(10) DEFAULT 'FCFA',
  date_mouvement  DATE NOT NULL,
  reference       VARCHAR(100) COMMENT 'N° facture, reçu, etc.',
  vente_id        INT UNSIGNED,
  foret_id        INT UNSIGNED,
  description     TEXT,
  validee         TINYINT(1) DEFAULT 0,
  validee_par     INT UNSIGNED,
  saisie_par      INT UNSIGNED NOT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vente_id)    REFERENCES ventes(id),
  FOREIGN KEY (foret_id)    REFERENCES forets(id),
  FOREIGN KEY (validee_par) REFERENCES utilisateurs(id),
  FOREIGN KEY (saisie_par)  REFERENCES utilisateurs(id)
);

-- ============================================================
-- DOCUMENTS
-- ============================================================

CREATE TABLE documents (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entite_type     VARCHAR(50) NOT NULL COMMENT 'foret, parcelle, titre, contrat, vente',
  entite_id       INT UNSIGNED NOT NULL,
  nom_fichier     VARCHAR(255) NOT NULL,
  type_document   VARCHAR(100),
  chemin_fichier  VARCHAR(500),
  taille_octets   INT,
  upload_par      INT UNSIGNED,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (upload_par) REFERENCES utilisateurs(id)
);

-- ============================================================
-- JOURNAL D'AUDIT
-- ============================================================

CREATE TABLE audit_logs (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED,
  action      VARCHAR(50) NOT NULL COMMENT 'CREATE, UPDATE, DELETE, LOGIN, etc.',
  entite      VARCHAR(50),
  entite_id   INT UNSIGNED,
  details     JSON,
  ip_address  VARCHAR(45),
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES utilisateurs(id)
);

-- ============================================================
-- INDEX DE PERFORMANCE
-- ============================================================

CREATE INDEX idx_parcelles_foret       ON parcelles(foret_id);
CREATE INDEX idx_inventaires_parcelle  ON inventaires(parcelle_id);
CREATE INDEX idx_inventaires_essence   ON inventaires(essence_id);
CREATE INDEX idx_titres_foret          ON titres_forestiers(foret_id);
CREATE INDEX idx_titres_expiration     ON titres_forestiers(date_expiration);
CREATE INDEX idx_contrats_client       ON contrats(client_id);
CREATE INDEX idx_ventes_client         ON ventes(client_id);
CREATE INDEX idx_ventes_date           ON ventes(date_vente);
CREATE INDEX idx_finances_date         ON finances(date_mouvement);
CREATE INDEX idx_finances_type         ON finances(type_mouvement);
CREATE INDEX idx_operations_parcelle   ON operations(parcelle_id);
CREATE INDEX idx_audit_user            ON audit_logs(user_id);
CREATE INDEX idx_audit_date            ON audit_logs(created_at);

-- ============================================================
-- DONNÉES INITIALES
-- ============================================================

-- Administrateur par défaut (mot de passe: Admin@123456 - à changer immédiatement)
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role)
VALUES ('COGEFOR', 'Admin', 'admin@cogefor.cm',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TqvqJmg4Y3GKXJ7Ux7X8QwZ9dHi', 'admin');

-- Essences forestières courantes (Afrique Centrale)
INSERT INTO essences (nom_commercial, nom_scientifique, nom_local, famille, categorie, dmec_cm, densite_kg_m3, valeur_marchande) VALUES
('Sapelli',       'Entandrophragma cylindricum', 'Liboyo',    'Meliaceae',      'principale',   60, 640, 180000),
('Ayous',         'Triplochiton scleroxylon',    'Wawa',      'Sterculiaceae',  'principale',   80, 360, 85000),
('Iroko',         'Milicia excelsa',             'Kambala',   'Moraceae',       'principale',   100,660, 220000),
('Padouk',        'Pterocarpus soyauxii',        'Camwood',   'Fabaceae',       'principale',   60, 740, 200000),
('Moabi',         'Baillonella toxisperma',      'Moabi',     'Sapotaceae',     'protegee',     120,850, 250000),
('Azobé',         'Lophira alata',               'Bongossi',  'Ochnaceae',      'principale',   60, 1050,190000),
('Tali',          'Erythrophleum ivorense',      'Sasswood',  'Fabaceae',       'secondaire',   60, 870, 130000),
('Bilinga',       'Nauclea diderrichii',          'Opepe',     'Rubiaceae',      'principale',   60, 750, 150000),
('Fraké/Limba',   'Terminalia superba',           'Fraké',     'Combretaceae',   'secondaire',   50, 500, 95000),
('Dibetou',       'Lovoa trichilioides',          'Bibolo',    'Meliaceae',      'principale',   60, 570, 160000);
