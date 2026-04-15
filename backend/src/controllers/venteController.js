const { Vente, Client, Essence, Contrat, Finance, sequelize } = require('../models');
const { createCRUD } = require('./crudFactory');

const includes = [
  { association: 'client',  attributes: ['code_client','raison_sociale'] },
  { association: 'essence', attributes: ['nom_commercial','nom_scientifique'] },
];

const base = createCRUD(Vente, includes, ['numero_vente','numero_bon']);

exports.getAll = base.getAll;
exports.getOne = base.getOne;
exports.remove = base.remove;

exports.create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const vente = await Vente.create(req.body, { transaction: t });
    const montant = parseFloat(vente.volume_m3) * parseFloat(vente.prix_unitaire);

    // Créer automatiquement une recette dans les finances
    await Finance.create({
      type_mouvement: 'recette',
      categorie:      'Vente de bois',
      montant,
      date_mouvement: vente.date_vente,
      reference:      vente.numero_vente,
      vente_id:       vente.id,
      description:    `Vente bois n° ${vente.numero_vente}`,
      saisie_par:     req.user.id,
    }, { transaction: t });

    await t.commit();
    return res.status(201).json(vente);
  } catch (err) {
    await t.rollback();
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Numéro de vente déjà existant' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.update = async (req, res) => {
  try {
    const vente = await Vente.findByPk(req.params.id);
    if (!vente) return res.status(404).json({ error: 'Vente introuvable' });
    await vente.update(req.body);
    return res.json(vente);
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
