const fs = require('fs');
// server/server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();

const { verificarToken, verificarAdmin } = require('./middleware/auth');
const { securityHeaders } = require('./middleware/security');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'https://financas-facil-i3zn.vercel.app',
  'https://meu-bolso.vercel.app',
  'https://meu-bolso-beige.vercel.app',
  'https://meubolso.capital',
  'https://www.meubolso.capital',
  'http://meubolso.capital',
  'http://www.meubolso.capital'
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const isAllowed =
      allowedOrigins.indexOf(origin) !== -1 ||
      origin.endsWith('.vercel.app') ||
      origin.includes('meubolso.capital') ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1');

    if (isAllowed) {
      return callback(null, true);
    }

    console.warn(`[CORS] Origem não permitida: ${origin}`);
    var msg = 'The CORS policy for this site does not allow access from the specified Origin.';
    return callback(new Error(msg), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
const uploadsDir = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  try { fs.mkdirSync(uploadsDir, { recursive: true }); } catch (e) {}
}
app.use('/uploads', express.static(uploadsDir));

// Importa as rotas
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const debugRoutes = require('./routes/debug');
const db = require('./utils/database');

// Configuração de rotas flexível (para funcionar com ou sem rewrite do Vercel)
const router = express.Router();

// Endpoint Keep-Alive / Health Check para evitar hibernação do Supabase por inatividade
router.get('/health/keep-alive', async (req, res) => {
  try {
    const status = db.pingDB ? await db.pingDB() : { ok: true };
    res.json({
      success: true,
      status: 'ACTIVE_HEALTHY',
      database: status,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Erro no health check / keep-alive:', err.message);
    res.status(503).json({
      success: false,
      status: 'DB_UNAVAILABLE',
      message: 'Banco de dados em recuperação ou temporariamente indisponível'
    });
  }
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/user', userRoutes);
if (process.env.NODE_ENV !== 'production') {
  router.use('/debug', verificarToken, verificarAdmin, debugRoutes);
}

// Monta as rotas tanto em /api quanto na raiz para garantir compatibilidade
app.use('/api', router);
app.use('/', router);

// Rota de teste
app.get('/', (req, res) => {
  res.json({
    message: 'API Meu Bolso está rodando!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      admin: '/api/admin',
      user: '/api/user'
    }
  });
});

// Rota 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada'
  });
});

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor'
  });
});

// Inicia o servidor
// Inicia o servidor apenas se não estiver em produção (Vercel exporta o app)
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`\n✅ Servidor rodando na porta ${PORT}`);
    console.log(`🌐 API: http://localhost:${PORT}`);
    console.log(`📚 Endpoints disponíveis:`);
    console.log(`   - POST http://localhost:${PORT}/api/auth/registrar`);
    console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
    console.log(`   - POST http://localhost:${PORT}/api/auth/alterar-senha`);
    console.log(`\n✨ Banco de dados carregado com sucesso!\n`);
  });
}

module.exports = app;
