const bcrypt = require('bcryptjs');
const { Utilisateur } = require('../models');
const { createCRUD } = require('./crudFactory');

const base = createCRUD(Utilisateur, [], ['nom', 'prenom', 'email']);

exports.getAll  = base.getAll;
exports.getOne  = base.getOne;
exports.remove  = base.remove;

exports.create = async (req, res) => {
  try {
    const { mot_de_passe, ...rest } = req.body;
    if (!mot_de_passe) return res.status(400).json({ error: 'Mot de passe requis' });
    const hash = await bcrypt.hash(mot_de_passe, 12);
    const user = await Utilisateur.create({ ...rest, mot_de_passe: hash });
    const { mot_de_passe: _p, ...safe } = user.toJSON();
    return res.status(201).json(safe);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Email déjà utilisé' });
    }
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.update = async (req, res) => {
  try {
    const user = await Utilisateur.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    const { mot_de_passe, ...rest } = req.body;
    const updates = { ...rest };
    if (mot_de_passe) updates.mot_de_passe = await bcrypt.hash(mot_de_passe, 12);
    await user.update(updates);
    const { mot_de_passe: _p, ...safe } = user.toJSON();
    return res.json(safe);
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
