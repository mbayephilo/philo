const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { createCRUD } = require('../controllers/crudFactory');
const {
  Parcelle, Essence, TitreForestier, Client, Contrat, Operation, Inventaire,
} = require('../models');

// Auth
const authCtrl    = require('../controllers/authController');
router.post('/auth/login',            authCtrl.login);
router.get ('/auth/me',               authenticate, authCtrl.me);
router.put ('/auth/change-password',  authenticate, authCtrl.changePassword);

// Dashboard
const dashCtrl = require('../controllers/dashboardController');
router.get('/dashboard/stats', authenticate, dashCtrl.getStats);

// Utilisateurs
const userCtrl = require('../controllers/userController');
router.get   ('/utilisateurs',      authenticate, authorize('admin','directeur'), userCtrl.getAll);
router.get   ('/utilisateurs/:id',  authenticate, authorize('admin','directeur'), userCtrl.getOne);
router.post  ('/utilisateurs',      authenticate, authorize('admin'),             userCtrl.create);
router.put   ('/utilisateurs/:id',  authenticate, authorize('admin'),             userCtrl.update);
router.delete('/utilisateurs/:id',  authenticate, authorize('admin'),             userCtrl.remove);

// Forêts
const foretCtrl = require('../controllers/foretController');
router.get   ('/forets',               authenticate, foretCtrl.getAll);
router.get   ('/forets/:id',           authenticate, foretCtrl.getOne);
router.get   ('/forets/:id/parcelles', authenticate, foretCtrl.getParcelles);
router.get   ('/forets/:id/titres',    authenticate, foretCtrl.getTitres);
router.post  ('/forets',              authenticate, authorize('admin','directeur','gestionnaire'), foretCtrl.create);
router.put   ('/forets/:id',          authenticate, authorize('admin','directeur','gestionnaire'), foretCtrl.update);
router.delete('/forets/:id',          authenticate, authorize('admin'),                            foretCtrl.remove);

// Parcelles
const parcelleCtrl = createCRUD(Parcelle, [{ association:'foret', attributes:['nom','code'] }], ['code','nom']);
router.get   ('/parcelles',      authenticate, parcelleCtrl.getAll);
router.get   ('/parcelles/:id',  authenticate, parcelleCtrl.getOne);
router.post  ('/parcelles',      authenticate, authorize('admin','directeur','gestionnaire'), parcelleCtrl.create);
router.put   ('/parcelles/:id',  authenticate, authorize('admin','directeur','gestionnaire'), parcelleCtrl.update);
router.delete('/parcelles/:id',  authenticate, authorize('admin'),                            parcelleCtrl.remove);

// Essences
const essenceCtrl = createCRUD(Essence, [], ['nom_commercial','nom_scientifique','nom_local']);
router.get   ('/essences',      authenticate, essenceCtrl.getAll);
router.get   ('/essences/:id',  authenticate, essenceCtrl.getOne);
router.post  ('/essences',      authenticate, authorize('admin','directeur','gestionnaire'), essenceCtrl.create);
router.put   ('/essences/:id',  authenticate, authorize('admin','directeur','gestionnaire'), essenceCtrl.update);
router.delete('/essences/:id',  authenticate, authorize('admin'),                            essenceCtrl.remove);

// Inventaires
const invCtrl = createCRUD(Inventaire,
  [{ association:'parcelle', attributes:['code','nom'] }, { association:'essence', attributes:['nom_commercial'] }],
  ['notes']
);
router.get   ('/inventaires',      authenticate, invCtrl.getAll);
router.get   ('/inventaires/:id',  authenticate, invCtrl.getOne);
router.post  ('/inventaires',      authenticate, authorize('admin','directeur','gestionnaire','agent'), invCtrl.create);
router.put   ('/inventaires/:id',  authenticate, authorize('admin','directeur','gestionnaire','agent'), invCtrl.update);
router.delete('/inventaires/:id',  authenticate, authorize('admin'), invCtrl.remove);

// Titres Forestiers
const titreCtrl = createCRUD(TitreForestier,
  [{ association:'foret', attributes:['nom','code'] }],
  ['numero_titre','titulaire']
);
router.get   ('/titres',      authenticate, titreCtrl.getAll);
router.get   ('/titres/:id',  authenticate, titreCtrl.getOne);
router.post  ('/titres',      authenticate, authorize('admin','directeur'), titreCtrl.create);
router.put   ('/titres/:id',  authenticate, authorize('admin','directeur'), titreCtrl.update);
router.delete('/titres/:id',  authenticate, authorize('admin'),             titreCtrl.remove);

// Clients
const clientCtrl = createCRUD(Client, [], ['code_client','raison_sociale','email','contact_nom']);
router.get   ('/clients',      authenticate, clientCtrl.getAll);
router.get   ('/clients/:id',  authenticate, clientCtrl.getOne);
router.post  ('/clients',      authenticate, authorize('admin','directeur','gestionnaire','comptable'), clientCtrl.create);
router.put   ('/clients/:id',  authenticate, authorize('admin','directeur','gestionnaire','comptable'), clientCtrl.update);
router.delete('/clients/:id',  authenticate, authorize('admin'),                                        clientCtrl.remove);

// Contrats
const contratCtrl = createCRUD(Contrat,
  [{ association:'client', attributes:['raison_sociale'] }, { association:'foret', attributes:['nom'] }],
  ['numero_contrat','titulaire']
);
router.get   ('/contrats',      authenticate, contratCtrl.getAll);
router.get   ('/contrats/:id',  authenticate, contratCtrl.getOne);
router.post  ('/contrats',      authenticate, authorize('admin','directeur','gestionnaire'), contratCtrl.create);
router.put   ('/contrats/:id',  authenticate, authorize('admin','directeur','gestionnaire'), contratCtrl.update);
router.delete('/contrats/:id',  authenticate, authorize('admin'),                            contratCtrl.remove);

// Opérations
const operationCtrl = createCRUD(Operation,
  [{ association:'parcelle', attributes:['code','nom'] }, { association:'responsable', attributes:['nom','prenom'] }],
  ['observations']
);
router.get   ('/operations',      authenticate, operationCtrl.getAll);
router.get   ('/operations/:id',  authenticate, operationCtrl.getOne);
router.post  ('/operations',      authenticate, authorize('admin','directeur','gestionnaire','agent'), operationCtrl.create);
router.put   ('/operations/:id',  authenticate, authorize('admin','directeur','gestionnaire','agent'), operationCtrl.update);
router.delete('/operations/:id',  authenticate, authorize('admin'),                                    operationCtrl.remove);

// Ventes
const venteCtrl = require('../controllers/venteController');
router.get   ('/ventes',      authenticate, venteCtrl.getAll);
router.get   ('/ventes/:id',  authenticate, venteCtrl.getOne);
router.post  ('/ventes',      authenticate, authorize('admin','directeur','gestionnaire','comptable'), venteCtrl.create);
router.put   ('/ventes/:id',  authenticate, authorize('admin','directeur','gestionnaire','comptable'), venteCtrl.update);
router.delete('/ventes/:id',  authenticate, authorize('admin'),                                        venteCtrl.remove);

// Finances
const finCtrl = require('../controllers/financeController');
router.get   ('/finances',          authenticate, finCtrl.getAll);
router.get   ('/finances/bilan',    authenticate, finCtrl.bilan);
router.get   ('/finances/:id',      authenticate, finCtrl.getOne);
router.post  ('/finances',          authenticate, authorize('admin','directeur','comptable'), finCtrl.create);
router.put   ('/finances/:id',      authenticate, authorize('admin','directeur','comptable'), finCtrl.update);
router.put   ('/finances/:id/valider', authenticate, authorize('admin','directeur'),          finCtrl.valider);
router.delete('/finances/:id',      authenticate, authorize('admin'),                         finCtrl.remove);

module.exports = router;
