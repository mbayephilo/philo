const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

// ── Utilisateurs ──────────────────────────────────────────────
const Utilisateur = sequelize.define('Utilisateur', {
  nom:               { type: DataTypes.STRING(100), allowNull: false },
  prenom:            { type: DataTypes.STRING(100), allowNull: false },
  email:             { type: DataTypes.STRING(150), allowNull: false, unique: true },
  mot_de_passe:      { type: DataTypes.STRING(255), allowNull: false },
  role:              { type: DataTypes.ENUM('admin','directeur','gestionnaire','agent','comptable','lecteur'), defaultValue: 'lecteur' },
  telephone:         { type: DataTypes.STRING(20) },
  actif:             { type: DataTypes.BOOLEAN, defaultValue: true },
  derniere_connexion:{ type: DataTypes.DATE },
}, { tableName: 'utilisateurs' });

// ── Forêts ────────────────────────────────────────────────────
const Foret = sequelize.define('Foret', {
  code:          { type: DataTypes.STRING(20), allowNull: false, unique: true },
  nom:           { type: DataTypes.STRING(150), allowNull: false },
  region:        { type: DataTypes.STRING(100) },
  departement:   { type: DataTypes.STRING(100) },
  superficie_ha: { type: DataTypes.DECIMAL(12,2) },
  type_foret:    { type: DataTypes.ENUM('naturelle','plantee','mixte','mangrove'), defaultValue: 'naturelle' },
  statut:        { type: DataTypes.ENUM('active','suspendue','expiree','en_cours_renouvellement'), defaultValue: 'active' },
  latitude:      { type: DataTypes.DECIMAL(10,7) },
  longitude:     { type: DataTypes.DECIMAL(10,7) },
  description:   { type: DataTypes.TEXT },
}, { tableName: 'forets' });

// ── Parcelles ─────────────────────────────────────────────────
const Parcelle = sequelize.define('Parcelle', {
  foret_id:       { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  code:           { type: DataTypes.STRING(30), allowNull: false, unique: true },
  nom:            { type: DataTypes.STRING(150) },
  superficie_ha:  { type: DataTypes.DECIMAL(10,2) },
  statut:         { type: DataTypes.ENUM('disponible','en_exploitation','exploitee','en_regeneration','protegee'), defaultValue: 'disponible' },
  annee_ouverture:{ type: DataTypes.INTEGER },
  annee_fermeture:{ type: DataTypes.INTEGER },
  latitude:       { type: DataTypes.DECIMAL(10,7) },
  longitude:      { type: DataTypes.DECIMAL(10,7) },
  notes:          { type: DataTypes.TEXT },
}, { tableName: 'parcelles' });

// ── Essences ──────────────────────────────────────────────────
const Essence = sequelize.define('Essence', {
  nom_commercial:  { type: DataTypes.STRING(100), allowNull: false },
  nom_scientifique:{ type: DataTypes.STRING(120) },
  nom_local:       { type: DataTypes.STRING(100) },
  famille:         { type: DataTypes.STRING(100) },
  categorie:       { type: DataTypes.ENUM('principale','secondaire','protegee','rare'), defaultValue: 'secondaire' },
  dmec_cm:         { type: DataTypes.INTEGER },
  densite_kg_m3:   { type: DataTypes.INTEGER },
  valeur_marchande:{ type: DataTypes.DECIMAL(10,2) },
  description:     { type: DataTypes.TEXT },
}, { tableName: 'essences' });

// ── Inventaires ───────────────────────────────────────────────
const Inventaire = sequelize.define('Inventaire', {
  parcelle_id:     { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  essence_id:      { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  date_inventaire: { type: DataTypes.DATEONLY, allowNull: false },
  nombre_tiges:    { type: DataTypes.INTEGER, defaultValue: 0 },
  volume_m3:       { type: DataTypes.DECIMAL(12,2) },
  diametre_moy_cm: { type: DataTypes.DECIMAL(6,2) },
  hauteur_moy_m:   { type: DataTypes.DECIMAL(6,2) },
  agent_id:        { type: DataTypes.INTEGER.UNSIGNED },
  notes:           { type: DataTypes.TEXT },
}, { tableName: 'inventaires' });

// ── Titres Forestiers ─────────────────────────────────────────
const TitreForestier = sequelize.define('TitreForestier', {
  foret_id:           { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  numero_titre:       { type: DataTypes.STRING(60), allowNull: false, unique: true },
  type_titre:         { type: DataTypes.ENUM('CFAD','CFC','VC','PE','PTE','autorisation'), allowNull: false },
  titulaire:          { type: DataTypes.STRING(200) },
  date_attribution:   { type: DataTypes.DATEONLY },
  date_expiration:    { type: DataTypes.DATEONLY },
  superficie_ha:      { type: DataTypes.DECIMAL(12,2) },
  statut:             { type: DataTypes.ENUM('valide','expire','suspendu','en_renouvellement','annule'), defaultValue: 'valide' },
  autorite_delivrance:{ type: DataTypes.STRING(150) },
  observations:       { type: DataTypes.TEXT },
}, { tableName: 'titres_forestiers' });

// ── Clients ───────────────────────────────────────────────────
const Client = sequelize.define('Client', {
  code_client:   { type: DataTypes.STRING(20), allowNull: false, unique: true },
  raison_sociale:{ type: DataTypes.STRING(200), allowNull: false },
  type_client:   { type: DataTypes.ENUM('entreprise','particulier','etat','cooperative'), defaultValue: 'entreprise' },
  pays:          { type: DataTypes.STRING(100), defaultValue: 'Cameroun' },
  ville:         { type: DataTypes.STRING(100) },
  adresse:       { type: DataTypes.TEXT },
  telephone:     { type: DataTypes.STRING(30) },
  email:         { type: DataTypes.STRING(150) },
  contact_nom:   { type: DataTypes.STRING(150) },
  num_registre:  { type: DataTypes.STRING(60) },
  statut:        { type: DataTypes.ENUM('actif','inactif','suspendu'), defaultValue: 'actif' },
  notes:         { type: DataTypes.TEXT },
}, { tableName: 'clients' });

// ── Contrats ──────────────────────────────────────────────────
const Contrat = sequelize.define('Contrat', {
  numero_contrat: { type: DataTypes.STRING(60), allowNull: false, unique: true },
  client_id:      { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  foret_id:       { type: DataTypes.INTEGER.UNSIGNED },
  type_contrat:   { type: DataTypes.ENUM('vente_bois','prestation','approvisionnement','autre'), defaultValue: 'vente_bois' },
  date_signature: { type: DataTypes.DATEONLY, allowNull: false },
  date_debut:     { type: DataTypes.DATEONLY },
  date_fin:       { type: DataTypes.DATEONLY },
  montant_total:  { type: DataTypes.DECIMAL(15,2), defaultValue: 0 },
  devise:         { type: DataTypes.STRING(10), defaultValue: 'FCFA' },
  statut:         { type: DataTypes.ENUM('en_cours','termine','suspendu','annule','en_attente'), defaultValue: 'en_attente' },
  description:    { type: DataTypes.TEXT },
  gestionnaire_id:{ type: DataTypes.INTEGER.UNSIGNED },
}, { tableName: 'contrats' });

// ── Opérations ────────────────────────────────────────────────
const Operation = sequelize.define('Operation', {
  parcelle_id:       { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  type_operation:    { type: DataTypes.ENUM('abattage','debardage','reboisement','entretien','inventaire','patrouille','autre'), allowNull: false },
  date_debut:        { type: DataTypes.DATEONLY, allowNull: false },
  date_fin:          { type: DataTypes.DATEONLY },
  responsable_id:    { type: DataTypes.INTEGER.UNSIGNED },
  statut:            { type: DataTypes.ENUM('planifiee','en_cours','terminee','suspendue','annulee'), defaultValue: 'planifiee' },
  volume_prevu_m3:   { type: DataTypes.DECIMAL(12,2) },
  volume_realise_m3: { type: DataTypes.DECIMAL(12,2) },
  cout_estime:       { type: DataTypes.DECIMAL(15,2) },
  cout_reel:         { type: DataTypes.DECIMAL(15,2) },
  nombre_agents:     { type: DataTypes.INTEGER, defaultValue: 0 },
  observations:      { type: DataTypes.TEXT },
}, { tableName: 'operations' });

// ── Ventes ────────────────────────────────────────────────────
const Vente = sequelize.define('Vente', {
  numero_vente:    { type: DataTypes.STRING(40), allowNull: false, unique: true },
  contrat_id:      { type: DataTypes.INTEGER.UNSIGNED },
  client_id:       { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  essence_id:      { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  operation_id:    { type: DataTypes.INTEGER.UNSIGNED },
  date_vente:      { type: DataTypes.DATEONLY, allowNull: false },
  volume_m3:       { type: DataTypes.DECIMAL(12,2), allowNull: false },
  prix_unitaire:   { type: DataTypes.DECIMAL(10,2), allowNull: false },
  statut_paiement: { type: DataTypes.ENUM('impaye','partiellement_paye','paye'), defaultValue: 'impaye' },
  montant_paye:    { type: DataTypes.DECIMAL(15,2), defaultValue: 0 },
  date_livraison:  { type: DataTypes.DATEONLY },
  numero_bon:      { type: DataTypes.STRING(60) },
  notes:           { type: DataTypes.TEXT },
}, { tableName: 'ventes' });

// ── Finances ──────────────────────────────────────────────────
const Finance = sequelize.define('Finance', {
  type_mouvement:  { type: DataTypes.ENUM('recette','depense'), allowNull: false },
  categorie:       { type: DataTypes.STRING(100), allowNull: false },
  sous_categorie:  { type: DataTypes.STRING(100) },
  montant:         { type: DataTypes.DECIMAL(15,2), allowNull: false },
  devise:          { type: DataTypes.STRING(10), defaultValue: 'FCFA' },
  date_mouvement:  { type: DataTypes.DATEONLY, allowNull: false },
  reference:       { type: DataTypes.STRING(100) },
  vente_id:        { type: DataTypes.INTEGER.UNSIGNED },
  foret_id:        { type: DataTypes.INTEGER.UNSIGNED },
  description:     { type: DataTypes.TEXT },
  validee:         { type: DataTypes.BOOLEAN, defaultValue: false },
  validee_par:     { type: DataTypes.INTEGER.UNSIGNED },
  saisie_par:      { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, { tableName: 'finances' });

// ── Associations ──────────────────────────────────────────────
Parcelle.belongsTo(Foret,   { foreignKey: 'foret_id', as: 'foret' });
Foret.hasMany(Parcelle,     { foreignKey: 'foret_id', as: 'parcelles' });

Inventaire.belongsTo(Parcelle,    { foreignKey: 'parcelle_id', as: 'parcelle' });
Inventaire.belongsTo(Essence,     { foreignKey: 'essence_id',  as: 'essence' });
Inventaire.belongsTo(Utilisateur, { foreignKey: 'agent_id',    as: 'agent' });

TitreForestier.belongsTo(Foret, { foreignKey: 'foret_id', as: 'foret' });
Foret.hasMany(TitreForestier,   { foreignKey: 'foret_id', as: 'titres' });

Contrat.belongsTo(Client,      { foreignKey: 'client_id',       as: 'client' });
Contrat.belongsTo(Foret,       { foreignKey: 'foret_id',        as: 'foret' });
Contrat.belongsTo(Utilisateur, { foreignKey: 'gestionnaire_id', as: 'gestionnaire' });

Operation.belongsTo(Parcelle,    { foreignKey: 'parcelle_id',   as: 'parcelle' });
Operation.belongsTo(Utilisateur, { foreignKey: 'responsable_id',as: 'responsable' });

Vente.belongsTo(Client,    { foreignKey: 'client_id',    as: 'client' });
Vente.belongsTo(Essence,   { foreignKey: 'essence_id',   as: 'essence' });
Vente.belongsTo(Contrat,   { foreignKey: 'contrat_id',   as: 'contrat' });
Vente.belongsTo(Operation, { foreignKey: 'operation_id', as: 'operation' });

Finance.belongsTo(Vente,       { foreignKey: 'vente_id',    as: 'vente' });
Finance.belongsTo(Foret,       { foreignKey: 'foret_id',    as: 'foret' });
Finance.belongsTo(Utilisateur, { foreignKey: 'saisie_par',  as: 'saisie_par_user' });
Finance.belongsTo(Utilisateur, { foreignKey: 'validee_par', as: 'validee_par_user' });

module.exports = {
  sequelize,
  Utilisateur,
  Foret,
  Parcelle,
  Essence,
  Inventaire,
  TitreForestier,
  Client,
  Contrat,
  Operation,
  Vente,
  Finance,
};
