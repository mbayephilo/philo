const jwt = require('jsonwebtoken');
const { Utilisateur } = require('../models');

const SECRET = process.env.JWT_SECRET || 'cogefor_jwt_secret_change_in_production';

exports.authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant ou invalide' });
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    const user = await Utilisateur.findByPk(payload.id, {
      attributes: { exclude: ['mot_de_passe'] },
    });
    if (!user || !user.actif) {
      return res.status(401).json({ error: 'Utilisateur inactif ou introuvable' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Token expiré ou invalide' });
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès refusé : rôle insuffisant' });
  }
  next();
};
