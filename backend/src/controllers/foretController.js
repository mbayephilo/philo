const { Foret, Parcelle, TitreForestier } = require('../models');
const { createCRUD } = require('./crudFactory');

const base = createCRUD(Foret, [], ['code', 'nom', 'region', 'departement']);

exports.getAll  = base.getAll;
exports.getOne  = base.getOne;
exports.create  = base.create;
exports.update  = base.update;
exports.remove  = base.remove;

exports.getParcelles = async (req, res) => {
  const parcelles = await Parcelle.findAll({ where: { foret_id: req.params.id } });
  return res.json(parcelles);
};

exports.getTitres = async (req, res) => {
  const titres = await TitreForestier.findAll({ where: { foret_id: req.params.id } });
  return res.json(titres);
};
