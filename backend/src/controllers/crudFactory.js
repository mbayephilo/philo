/**
 * Factory de contrôleurs CRUD génériques
 * Réutilisé par tous les modules COGEFOR
 */
const { Op } = require('sequelize');

const paginate = (query) => {
  const page  = Math.max(parseInt(query.page  || 1), 1);
  const limit = Math.min(parseInt(query.limit || 20), 100);
  return { limit, offset: (page - 1) * limit, page };
};

exports.createCRUD = (Model, includes = [], searchFields = []) => ({

  getAll: async (req, res) => {
    try {
      const { limit, offset, page } = paginate(req.query);
      const where = {};

      // Recherche textuelle
      if (req.query.search && searchFields.length) {
        where[Op.or] = searchFields.map((f) => ({
          [f]: { [Op.like]: `%${req.query.search}%` },
        }));
      }
      // Filtre par statut
      if (req.query.statut) where.statut = req.query.statut;

      const { count, rows } = await Model.findAndCountAll({
        where,
        include: includes,
        limit,
        offset,
        order: [['created_at', 'DESC']],
      });

      return res.json({
        total: count,
        pages: Math.ceil(count / limit),
        page,
        data: rows,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  },

  getOne: async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id, { include: includes });
      if (!item) return res.status(404).json({ error: 'Ressource introuvable' });
      return res.json(item);
    } catch (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  },

  create: async (req, res) => {
    try {
      const item = await Model.create(req.body);
      return res.status(201).json(item);
    } catch (err) {
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ error: 'Doublon détecté : valeur déjà existante' });
      }
      if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({ error: err.errors.map((e) => e.message).join(', ') });
      }
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  },

  update: async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) return res.status(404).json({ error: 'Ressource introuvable' });
      await item.update(req.body);
      return res.json(item);
    } catch (err) {
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ error: 'Doublon détecté' });
      }
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  },

  remove: async (req, res) => {
    try {
      const item = await Model.findByPk(req.params.id);
      if (!item) return res.status(404).json({ error: 'Ressource introuvable' });
      await item.destroy();
      return res.status(204).send();
    } catch (err) {
      if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(409).json({ error: 'Impossible de supprimer : données liées existantes' });
      }
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  },
});
