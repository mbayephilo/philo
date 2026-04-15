const { Finance, Utilisateur } = require('../models');
const { createCRUD } = require('./crudFactory');
const { Op, fn, col, literal } = require('sequelize');

const includes = [
  { association: 'saisie_par_user', attributes: ['nom','prenom'] },
];

const base = createCRUD(Finance, includes, ['categorie','reference']);

exports.getAll = base.getAll;
exports.getOne = base.getOne;
exports.remove = base.remove;

exports.create = async (req, res) => {
  try {
    const fin = await Finance.create({ ...req.body, saisie_par: req.user.id });
    return res.status(201).json(fin);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.update = async (req, res) => {
  try {
    const fin = await Finance.findByPk(req.params.id);
    if (!fin) return res.status(404).json({ error: 'Mouvement introuvable' });
    await fin.update(req.body);
    return res.json(fin);
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.valider = async (req, res) => {
  try {
    const fin = await Finance.findByPk(req.params.id);
    if (!fin) return res.status(404).json({ error: 'Mouvement introuvable' });
    await fin.update({ validee: true, validee_par: req.user.id });
    return res.json(fin);
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.bilan = async (req, res) => {
  try {
    const { annee, mois } = req.query;
    const where = {};
    if (annee) where[Op.and] = [literal(`YEAR(date_mouvement) = ${parseInt(annee)}`)];
    if (mois)  where[Op.and] = [...(where[Op.and] || []), literal(`MONTH(date_mouvement) = ${parseInt(mois)}`)];

    const [recettes, depenses, parCategorie] = await Promise.all([
      Finance.sum('montant', { where: { ...where, type_mouvement: 'recette' } }),
      Finance.sum('montant', { where: { ...where, type_mouvement: 'depense' } }),
      Finance.findAll({
        attributes: ['type_mouvement','categorie', [fn('SUM', col('montant')), 'total']],
        where,
        group: ['type_mouvement','categorie'],
        raw: true,
      }),
    ]);

    return res.json({
      recettes:    parseFloat(recettes)  || 0,
      depenses:    parseFloat(depenses)  || 0,
      resultat:    (parseFloat(recettes) || 0) - (parseFloat(depenses) || 0),
      par_categorie: parCategorie,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
