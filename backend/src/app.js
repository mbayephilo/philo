require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');
const sequelize   = require('./config/database');
const routes      = require('./routes');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Sécurité ──────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { error: 'Trop de requêtes, réessayez plus tard.' },
}));

// ── Middlewares ───────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────
app.use('/api', routes);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Route introuvable' }));

// ── Erreurs globales ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// ── Démarrage ─────────────────────────────────────────────────
async function start() {
  try {
    await sequelize.authenticate();
    console.log('✓ Connexion MySQL établie');
    // sync uniquement en dev (la production utilise init.sql)
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: false });
    }
    app.listen(PORT, () => console.log(`✓ API COGEFOR démarrée sur le port ${PORT}`));
  } catch (err) {
    console.error('✗ Impossible de démarrer :', err);
    process.exit(1);
  }
}

start();
