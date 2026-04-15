const { sequelize, Foret, Parcelle, Vente, Finance, Operation, Client, TitreForestier } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

exports.getStats = async (req, res) => {
  try {
    const now = new Date();
    const debutAnnee  = new Date(now.getFullYear(), 0, 1);
    const debutMois   = new Date(now.getFullYear(), now.getMonth(), 1);
    const fin30Jours  = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [
      nbForets,
      nbParcelles,
      nbClients,
      nbOperationsActives,
      chiffreAffaireAnnee,
      depensesAnnee,
      ventesMois,
      titresExpirantBientot,
    ] = await Promise.all([
      Foret.count({ where: { statut: 'active' } }),
      Parcelle.count({ where: { statut: 'en_exploitation' } }),
      Client.count({ where: { statut: 'actif' } }),
      Operation.count({ where: { statut: ['planifiee','en_cours'] } }),

      Finance.sum('montant', {
        where: { type_mouvement: 'recette', date_mouvement: { [Op.gte]: debutAnnee } },
      }),
      Finance.sum('montant', {
        where: { type_mouvement: 'depense', date_mouvement: { [Op.gte]: debutAnnee } },
      }),

      Vente.findAll({
        attributes: [
          [fn('DATE_FORMAT', col('date_vente'), '%Y-%m'), 'mois'],
          [fn('SUM', literal('volume_m3 * prix_unitaire')), 'ca'],
          [fn('COUNT', col('id')), 'nb'],
        ],
        where: { date_vente: { [Op.gte]: new Date(now.getFullYear(), now.getMonth() - 5, 1) } },
        group: [literal("DATE_FORMAT(date_vente, '%Y-%m')")],
        order: [[literal("DATE_FORMAT(date_vente, '%Y-%m')"), 'ASC']],
        raw: true,
      }),

      TitreForestier.findAll({
        where: {
          statut: 'valide',
          date_expiration: { [Op.between]: [now, fin30Jours] },
        },
        include: [{ association: 'foret', attributes: ['nom'] }],
        limit: 5,
      }),
    ]);

    const ca   = parseFloat(chiffreAffaireAnnee) || 0;
    const dep  = parseFloat(depensesAnnee) || 0;

    return res.json({
      kpis: {
        forets_actives:      nbForets,
        parcelles_actives:   nbParcelles,
        clients_actifs:      nbClients,
        operations_actives:  nbOperationsActives,
        ca_annuel:           ca,
        depenses_annuelles:  dep,
        resultat_annuel:     ca - dep,
      },
      graphique_ca:            ventesMois,
      titres_expirant_bientot: titresExpirantBientot,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
