const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { Utilisateur } = require('../models');

const SECRET  = process.env.JWT_SECRET  || 'cogefor_jwt_secret_change_in_production';
const EXPIRES = process.env.JWT_EXPIRES || '8h';

exports.login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    if (!email || !mot_de_passe) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const user = await Utilisateur.findOne({ where: { email } });
    if (!user || !user.actif) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    await user.update({ derniere_connexion: new Date() });

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      SECRET,
      { expiresIn: EXPIRES }
    );

    return res.json({
      token,
      user: {
        id:     user.id,
        nom:    user.nom,
        prenom: user.prenom,
        email:  user.email,
        role:   user.role,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.me = async (req, res) => {
  return res.json({
    id:     req.user.id,
    nom:    req.user.nom,
    prenom: req.user.prenom,
    email:  req.user.email,
    role:   req.user.role,
  });
};

exports.changePassword = async (req, res) => {
  try {
    const { ancien_mdp, nouveau_mdp } = req.body;
    const user = await Utilisateur.findByPk(req.user.id);
    const valid = await bcrypt.compare(ancien_mdp, user.mot_de_passe);
    if (!valid) return res.status(400).json({ error: 'Ancien mot de passe incorrect' });

    const hash = await bcrypt.hash(nouveau_mdp, 12);
    await user.update({ mot_de_passe: hash });
    return res.json({ message: 'Mot de passe modifié avec succès' });
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
