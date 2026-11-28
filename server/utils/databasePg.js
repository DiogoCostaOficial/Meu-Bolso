const { Pool } = require('pg');
const crypto = require('crypto');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

let dbInitPromise = null;

const inicializarDB = async () => {
    if (!dbInitPromise) {
        dbInitPromise = (async () => {
            let client;
            try {
                client = await pool.connect();
                console.log('🐘 Conectado ao Supabase Postgres - Verificando migrações de schema...');
                try {
                    await client.query(`
                        CREATE TABLE IF NOT EXISTS users (
                            id TEXT PRIMARY KEY,
                            nome TEXT,
                            email TEXT UNIQUE,
                            senha TEXT,
                            tipo TEXT DEFAULT 'usuario',
                            avatar TEXT,
                            verificado BOOLEAN DEFAULT false,
                            primeiro_acesso BOOLEAN DEFAULT false,
                            otp_codigo TEXT,
                            otp_expiracao TIMESTAMP WITH TIME ZONE,
                            reset_token TEXT,
                            reset_token_expiracao TIMESTAMP WITH TIME ZONE,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                            ultimo_acesso TIMESTAMP WITH TIME ZONE
                        );

                        ALTER TABLE users
                        ADD COLUMN IF NOT EXISTS avatar TEXT,
                        ADD COLUMN IF NOT EXISTS verificado BOOLEAN DEFAULT false,
                        ADD COLUMN IF NOT EXISTS primeiro_acesso BOOLEAN DEFAULT false,
                        ADD COLUMN IF NOT EXISTS otp_codigo TEXT,
                        ADD COLUMN IF NOT EXISTS otp_expiracao TIMESTAMP WITH TIME ZONE,
                        ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                        ADD COLUMN IF NOT EXISTS ultimo_acesso TIMESTAMP WITH TIME ZONE,
                        ADD COLUMN IF NOT EXISTS pais TEXT DEFAULT 'Brasil',
                        ADD COLUMN IF NOT EXISTS idioma TEXT DEFAULT 'pt-BR',
                        ADD COLUMN IF NOT EXISTS moeda TEXT DEFAULT 'BRL',
                        ADD COLUMN IF NOT EXISTS plano TEXT DEFAULT 'Gratuito',
                        ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Ativo',
                        ADD COLUMN IF NOT EXISTS ativo BOOLEAN DEFAULT true;

                        CREATE TABLE IF NOT EXISTS feedbacks (
                            id TEXT PRIMARY KEY,
                            usuario TEXT,
                            usuario_id TEXT,
                            data TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                            pais TEXT,
                            funcionalidade TEXT,
                            tipo TEXT,
                            facilidade_uso INT,
                            organizacao_financeira INT,
                            tomada_decisao INT,
                            intencao_uso INT,
                            recomendacao INT,
                            comentario TEXT
                        );

                        CREATE TABLE IF NOT EXISTS backlog_pm (
                            id TEXT PRIMARY KEY,
                            sugestao TEXT,
                            usuario_sugeriu TEXT,
                            impacto TEXT,
                            esforco TEXT,
                            prioridade TEXT,
                            status TEXT,
                            motivo_priorizacao TEXT,
                            data_melhoria TIMESTAMP WITH TIME ZONE,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );

                        CREATE TABLE IF NOT EXISTS cards (
                            id TEXT PRIMARY KEY,
                            user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                            nome TEXT,
                            valores JSONB DEFAULT '{}'::jsonb,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );

                        CREATE TABLE IF NOT EXISTS trips (
                            id TEXT PRIMARY KEY,
                            user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                            dados JSONB DEFAULT '{}'::jsonb,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );
                        ALTER TABLE trips ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
                        ALTER TABLE categories 
                        ADD COLUMN IF NOT EXISTS tipo_meta VARCHAR(20),
                        ADD COLUMN IF NOT EXISTS valor_meta NUMERIC(15, 2),
                        ADD COLUMN IF NOT EXISTS metas_subcategorias JSONB DEFAULT '{}'::jsonb,
                        ADD COLUMN IF NOT EXISTS ordem INTEGER DEFAULT 0;

                        ALTER TABLE transactions 
                        ADD COLUMN IF NOT EXISTS cartao TEXT,
                        ADD COLUMN IF NOT EXISTS cartao_id TEXT,
                        ADD COLUMN IF NOT EXISTS mes_fatura VARCHAR(20),
                        ADD COLUMN IF NOT EXISTS somar_no_orcamento BOOLEAN DEFAULT true,
                        ADD COLUMN IF NOT EXISTS competencia_mes VARCHAR(20);
                    `);
                    await client.query(`
                        CREATE TABLE IF NOT EXISTS lgpd_consents (
                            id TEXT PRIMARY KEY,
                            user_id TEXT,
                            finalidade TEXT NOT NULL,
                            versao_documento TEXT,
                            concedido BOOLEAN NOT NULL,
                            ip TEXT,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );
                        CREATE INDEX IF NOT EXISTS idx_lgpd_consents_user ON lgpd_consents(user_id);

                        CREATE TABLE IF NOT EXISTS audit_log (
                            id TEXT PRIMARY KEY,
                            ator_id TEXT,
                            ator_tipo TEXT,
                            acao TEXT NOT NULL,
                            alvo_id TEXT,
                            ip TEXT,
                            detalhes JSONB DEFAULT '{}'::jsonb,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );
                        CREATE INDEX IF NOT EXISTS idx_audit_log_created ON audit_log(created_at DESC);

                        CREATE TABLE IF NOT EXISTS user_data_backups (
                            id TEXT PRIMARY KEY,
                            user_id TEXT NOT NULL,
                            motivo TEXT,
                            dados JSONB NOT NULL,
                            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                        );
                        CREATE INDEX IF NOT EXISTS idx_user_data_backups_user ON user_data_backups(user_id, created_at DESC);
                    `);
                    console.log('✅ Migração de colunas e tabelas concluída com sucesso no PostgreSQL!');
                } catch (colErr) {
                    console.warn('Nota: Aviso ao aplicar colunas no Postgres:', colErr.message);
                }
            } catch (err) {
                console.error('Erro ao conectar ao DB na inicialização:', err);
                dbInitPromise = null;
            } finally {
                if (client) client.release();
            }
        })();
    }
    return dbInitPromise;
};

// Executa automaticamente na carga do módulo
inicializarDB().catch(() => {});

const getUsuarios = async () => {
    await inicializarDB();
    try {
        const res = await pool.query('SELECT * FROM users');
        return res.rows.map(u => ({
            id: u.id,
            nome: u.nome,
            email: u.email,
            senha: u.senha,
            tipo: u.tipo,
            avatar: u.avatar,
            verificado: u.verificado,
            primeiroAcesso: u.primeiro_acesso,
            otpCodigo: u.otp_codigo,
            otpExpira: u.otp_expiracao ? new Date(u.otp_expiracao).toISOString() : null,
            dataCriacao: u.created_at ? new Date(u.created_at).toISOString() : null,
            ultimoAcesso: u.ultimo_acesso ? new Date(u.ultimo_acesso).toISOString() : null,
            pais: u.pais || 'Brasil',
            idioma: u.idioma || 'pt-BR',
            moeda: u.moeda || 'BRL',
            plano: u.plano || 'Gratuito',
            status: u.status || (u.ativo !== false ? 'Ativo' : 'Inativo'),
            ativo: u.ativo !== false && u.status !== 'Inativo'
        }));
    } catch (err) {
        console.error('Erro crítico ao buscar usuários no PostgreSQL (Fail-Closed):', err.message);
        const dbError = new Error('Banco de dados temporariamente indisponível ao consultar usuários.');
        dbError.isDatabaseUnavailable = true;
        dbError.cause = err;
        throw dbError;
    }
};

// Helper function to sync database.json user list local backup
const syncLocalUsersJson = async () => {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
        return;
    }
    try {
        const fs = require('fs');
        const path = require('path');
        const dataDir = path.join(__dirname, '..', 'data');
        const databasePath = path.join(dataDir, 'database.json');

        const res = await pool.query('SELECT * FROM users');
        const usuarios = res.rows.map(u => ({
            id: u.id,
            nome: u.nome,
            email: u.email,
            senha: u.senha,
            tipo: u.tipo,
            avatar: u.avatar,
            verificado: u.verificado,
            primeiroAcesso: u.primeiro_acesso,
            otpCodigo: null,
            otpExpira: null,
            dataCriacao: u.created_at ? new Date(u.created_at).toISOString() : null,
            ultimoAcesso: u.ultimo_acesso ? new Date(u.ultimo_acesso).toISOString() : null,
            pais: u.pais || 'Brasil',
            idioma: u.idioma || 'pt-BR',
            moeda: u.moeda || 'BRL',
            plano: u.plano || 'Gratuito',
            status: u.status || (u.ativo !== false ? 'Ativo' : 'Inativo'),
            ativo: u.ativo !== false && u.status !== 'Inativo'
        }));

        const databaseObj = { usuarios };
        
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        fs.writeFileSync(databasePath, JSON.stringify(databaseObj, null, 2), 'utf8');
        console.log('💾 Contas de usuários sincronizadas com sucesso no database.json local!');
    } catch (err) {
        console.error('⚠️ Falha ao sincronizar database.json local:', err);
    }
};

const adicionarUsuario = async (usuario) => {
    await inicializarDB();
    try {
        await pool.query(`
      INSERT INTO users (id, nome, email, senha, tipo, avatar, verificado, primeiro_acesso, otp_codigo, otp_expiracao, created_at, ultimo_acesso, pais, idioma, moeda, plano, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `, [
            usuario.id, usuario.nome, usuario.email, usuario.senha, usuario.tipo, 
            usuario.avatar || usuario.foto || null, usuario.verificado, usuario.primeiroAcesso, usuario.otpCodigo, 
            usuario.otpExpira, usuario.dataCriacao || new Date().toISOString(), usuario.ultimoAcesso || null,
            usuario.pais || 'Brasil', usuario.idioma || 'pt-BR', usuario.moeda || 'BRL',
            usuario.plano || 'Gratuito', usuario.status || 'Ativo'
        ]);
        
        // Sincroniza localmente
        await syncLocalUsersJson();
        
        return true;
    } catch (err) {
        console.error('Erro ao adicionar usuário no PostgreSQL:', err.message);
        return false;
    }
};

const atualizarUsuario = async (usuario) => {
    await inicializarDB();
    try {
        await pool.query(`
      UPDATE users SET
        nome = $1,
        email = $2,
        senha = $3,
        avatar = $4,
        verificado = $5,
        primeiro_acesso = $6,
        otp_codigo = $7,
        otp_expiracao = $8,
        ultimo_acesso = $9,
        tipo = $10,
        pais = $11,
        idioma = $12,
        moeda = $13,
        plano = $14,
        status = $15
      WHERE id = $16
    `, [
            usuario.nome, usuario.email, usuario.senha, usuario.avatar || usuario.foto || null, 
            usuario.verificado, usuario.primeiroAcesso, usuario.otpCodigo, 
            usuario.otpExpira, usuario.ultimoAcesso || null, usuario.tipo || 'usuario',
            usuario.pais || 'Brasil', usuario.idioma || 'pt-BR', usuario.moeda || 'BRL',
            usuario.plano || 'Gratuito', usuario.status || 'Ativo', usuario.id
        ]);
        
        // Sincroniza localmente
        await syncLocalUsersJson();
        
        return true;
    } catch (err) {
        console.error('Erro ao atualizar usuário no PostgreSQL:', err.message);
        return false;
    }
};

const buscarDadosUsuario = async (userId) => {
    await inicializarDB();
    const client = await pool.connect();
    try {
        const receitasRes = await client.query("SELECT * FROM transactions WHERE user_id = $1 AND tipo = 'receita'", [userId]);
        const despesasRes = await client.query("SELECT * FROM transactions WHERE user_id = $1 AND tipo = 'despesa'", [userId]);
        const transferenciasRes = await client.query("SELECT * FROM transactions WHERE user_id = $1 AND tipo = 'transferencia'", [userId]).catch(() => ({ rows: [] }));
        const categoriasRes = await client.query("SELECT * FROM categories WHERE user_id = $1 ORDER BY COALESCE(ordem, 999999) ASC, created_at ASC, id ASC", [userId]);
        const orcamentosRes = await client.query("SELECT * FROM budgets WHERE user_id = $1", [userId]);
        const cartoesRes = await client.query("SELECT * FROM cards WHERE user_id = $1", [userId]);
        const tripsRes = await client.query("SELECT * FROM trips WHERE user_id = $1", [userId]).catch(() => ({ rows: [] }));

        // Reconstruct Budgets from flat SQL rows
        const rawBudgets = orcamentosRes.rows;
        const budgetsByMonth = {};
        const ajustesCaixa = {};

        // Create a map of category colors and user-defined order
        const categoryColors = {};
        const categoryOrderMap = {};
        categoriasRes.rows.forEach((c, idx) => {
            categoryColors[c.nome] = c.cor;
            categoryOrderMap[String(c.nome || '').trim().toLowerCase()] = c.ordem !== null && c.ordem !== undefined ? Number(c.ordem) : idx;
        });

        rawBudgets.forEach(row => {
            if (!row.periodo) return;

            if (row.categoria === 'META_SALDO_ANTERIOR') {
                ajustesCaixa[row.periodo] = parseFloat(row.valor_limite);
                return;
            }

            if (!budgetsByMonth[row.periodo]) {
                budgetsByMonth[row.periodo] = {
                    mes: row.periodo,
                    rendaPrevista: 0,
                    dividas: 0,
                    rendaReal: 0,
                    categorias: []
                };
            }

            const monthData = budgetsByMonth[row.periodo];
            const valor = parseFloat(row.valor_limite);

            if (row.categoria === 'META_RENDA_PREVISTA') {
                monthData.rendaPrevista = valor;
            } else if (row.categoria === 'META_DIVIDAS') {
                monthData.dividas = valor;
            } else if (row.categoria === 'META_RENDA_REAL') {
                monthData.rendaReal = valor;
            } else if (row.categoria.startsWith('META_PERCENT_')) {
                const catNome = row.categoria.replace('META_PERCENT_', '');
                monthData.metaPercentuais = monthData.metaPercentuais || {};
                monthData.metaPercentuais[catNome] = valor;
            } else if (row.categoria.startsWith('META_TIPO_')) {
                const catNome = row.categoria.replace('META_TIPO_', '');
                monthData.metaTipos = monthData.metaTipos || {};
                monthData.metaTipos[catNome] = valor === 1 ? 'valor' : 'percentual';
            } else if (row.categoria.startsWith('SUBMETA_VAL_')) {
                const [catNome, subNome] = row.categoria.replace('SUBMETA_VAL_', '').split('::');
                if (catNome && subNome) {
                    monthData.subMetas = monthData.subMetas || {};
                    monthData.subMetas[catNome] = monthData.subMetas[catNome] || {};
                    monthData.subMetas[catNome][subNome] = monthData.subMetas[catNome][subNome] || { tipoMeta: 'percentual', valorPlanejado: 0, percentual: 0 };
                    monthData.subMetas[catNome][subNome].valorPlanejado = valor;
                }
            } else if (row.categoria.startsWith('SUBMETA_PERC_')) {
                const [catNome, subNome] = row.categoria.replace('SUBMETA_PERC_', '').split('::');
                if (catNome && subNome) {
                    monthData.subMetas = monthData.subMetas || {};
                    monthData.subMetas[catNome] = monthData.subMetas[catNome] || {};
                    monthData.subMetas[catNome][subNome] = monthData.subMetas[catNome][subNome] || { tipoMeta: 'percentual', valorPlanejado: 0, percentual: 0 };
                    monthData.subMetas[catNome][subNome].percentual = valor;
                }
            } else if (row.categoria.startsWith('SUBMETA_TIPO_')) {
                const [catNome, subNome] = row.categoria.replace('SUBMETA_TIPO_', '').split('::');
                if (catNome && subNome) {
                    monthData.subMetas = monthData.subMetas || {};
                    monthData.subMetas[catNome] = monthData.subMetas[catNome] || {};
                    monthData.subMetas[catNome][subNome] = monthData.subMetas[catNome][subNome] || { tipoMeta: 'percentual', valorPlanejado: 0, percentual: 0 };
                    monthData.subMetas[catNome][subNome].tipoMeta = valor === 1 ? 'valor' : 'percentual';
                }
            } else {
                // Regular category
                monthData.categorias.push({
                    nome: row.categoria,
                    valorPlanejado: valor,
                    percentual: 0,
                    cor: categoryColors[row.categoria] || '#CCCCCC'
                });
            }
        });

        // Calculate percentages and finalize structure
        const finalOrcamentos = Object.values(budgetsByMonth).map(orc => {
            if (orc.rendaReal > 0) {
                orc.categorias = orc.categorias.map(cat => ({
                    ...cat,
                    tipoMeta: (orc.metaTipos && orc.metaTipos[cat.nome]) ? orc.metaTipos[cat.nome] : 'percentual',
                    // Use explicit meta percentual if available, otherwise fallback to calculation
                    percentual: (orc.metaPercentuais && orc.metaPercentuais[cat.nome] !== undefined) 
                        ? orc.metaPercentuais[cat.nome] 
                        : parseFloat(((cat.valorPlanejado / orc.rendaReal) * 100).toFixed(2))
                }));
            } else if (orc.metaPercentuais) {
                orc.categorias = orc.categorias.map(cat => ({
                    ...cat,
                    tipoMeta: (orc.metaTipos && orc.metaTipos[cat.nome]) ? orc.metaTipos[cat.nome] : 'percentual',
                    percentual: orc.metaPercentuais[cat.nome] !== undefined ? orc.metaPercentuais[cat.nome] : 0
                }));
            } else {
                orc.categorias = orc.categorias.map(cat => ({
                    ...cat,
                    tipoMeta: (orc.metaTipos && orc.metaTipos[cat.nome]) ? orc.metaTipos[cat.nome] : 'percentual'
                }));
            }
            orc.categorias = orc.categorias
                .map(cat => ({
                    ...cat,
                    ordem: categoryOrderMap[String(cat.nome || '').trim().toLowerCase()] ?? 9999,
                    metasSubcategorias: (orc.subMetas && orc.subMetas[cat.nome]) ? orc.subMetas[cat.nome] : {}
                }))
                .sort((a, b) => (a.ordem ?? 9999) - (b.ordem ?? 9999));
            // Cleanup internal meta field
            delete orc.metaPercentuais;
            delete orc.metaTipos;
            delete orc.subMetas;
            return orc;
        });

        return {
            receitas: receitasRes.rows.map(r => ({
                id: r.id,
                descricao: r.descricao,
                valor: parseFloat(r.valor),
                data: r.data instanceof Date ? r.data.toISOString().split('T')[0] : r.data,
                dataCompra: r.data_compra instanceof Date ? r.data_compra.toISOString().split('T')[0] : r.data_compra,
                categoria: r.categoria,
                subcategoria: r.subcategoria,
                status: r.status,
                statusPagamento: r.status_pagamento,
                parcelado: r.parcelado,
                parcelas: r.parcelas_total,
                parcelaAtual: r.parcela_atual,
                observacao: r.observacao,
                somarNoOrcamento: r.somar_no_orcamento !== false,
                competenciaMes: r.competencia_mes || null
            })),
            despesas: despesasRes.rows.map(r => {
                const dataVenc = r.data_vencimento instanceof Date ? r.data_vencimento.toISOString().split('T')[0] : r.data_vencimento;
                const dataDesp = r.data instanceof Date ? r.data.toISOString().split('T')[0] : r.data;
                return {
                    id: r.id,
                    descricao: r.descricao,
                    valor: parseFloat(r.valor),
                    data: dataVenc || dataDesp, // Prioritize due date for organization/reports
                    dataLancamento: dataDesp, // launch/expense date
                    dataCompra: r.data_compra instanceof Date ? r.data_compra.toISOString().split('T')[0] : r.data_compra,
                    categoria: r.categoria,
                    subcategoria: r.subcategoria,
                    status: r.status,
                    statusPagamento: r.status_pagamento,
                    parcelado: r.parcelado,
                    parcelas: r.parcelas_total,
                    parcelaAtual: r.parcela_atual,
                    observacao: r.observacao,
                    dataVencimento: dataVenc || '',
                    cartao: r.cartao || null,
                    cartaoId: r.cartao_id || null,
                    mesFatura: r.mes_fatura || null,
                    somarNoOrcamento: r.somar_no_orcamento !== false,
                    competenciaMes: r.competencia_mes || null
                };
            }),
            categorias: categoriasRes.rows.length > 0
                ? categoriasRes.rows.map((c, idx) => ({
                    id: c.id,
                    nome: c.nome,
                    tipo: c.tipo,
                    subcategorias: c.subcategorias,
                    cor: c.cor,
                    icone: c.icone,
                    ordem: c.ordem !== null && c.ordem !== undefined ? Number(c.ordem) : idx,
                    tipoMeta: c.tipo_meta || null,
                    valorMeta: c.valor_meta !== null && c.valor_meta !== undefined ? parseFloat(c.valor_meta) : null,
                    metasSubcategorias: typeof c.metas_subcategorias === 'string' ? JSON.parse(c.metas_subcategorias) : (c.metas_subcategorias || {})
                }))
                : [
                    { id: `cat-${userId}-fixas`, nome: 'Despesas Fixas', cor: '#3B82F6', ordem: 0, tipoMeta: 'percentual', valorMeta: 50, subcategorias: ['Moradia', 'Mercado', 'Saúde', 'Carro', 'Transporte', 'Bichos', 'Diversos Fixos'] },
                    { id: `cat-${userId}-lazer`, nome: 'Lazer', cor: '#10B981', ordem: 1, tipoMeta: 'percentual', valorMeta: 20, subcategorias: ['Junkie Food', 'Assinaturas', 'Rolês e Passeios', 'Datas especiais', 'Presentes', 'Diversos Lazer'] },
                    { id: `cat-${userId}-educacao`, nome: 'Educação', cor: '#F59E0B', ordem: 2, tipoMeta: 'percentual', valorMeta: 20, subcategorias: ['Cursos', 'Livros', 'Workshops', 'Material Escolar', 'Faculdade', 'Idiomas', 'Pós-graduação', 'Diversos Educação'] },
                    { id: `cat-${userId}-invest`, nome: 'Investimentos', cor: '#EF4444', ordem: 3, tipoMeta: 'percentual', valorMeta: 0, subcategorias: ['Investimentos BR', 'Investimentos US', 'Cripto', 'Diversos Investimentos'] },
                    { id: `cat-${userId}-reserva`, nome: 'Reserva de Emergência', cor: '#EC4899', ordem: 4, tipoMeta: 'percentual', valorMeta: 10, subcategorias: ['Fundo de Emergência', 'Fundo de Oportunidade', 'Diversos Reserva'] }
                ],
            orcamentos: finalOrcamentos,
            cartoes: cartoesRes.rows.map(c => {
                const valoresObj = typeof c.valores === 'string' ? JSON.parse(c.valores) : (c.valores || {});
                return {
                    id: c.id,
                    nome: c.nome,
                    diaVencimento: valoresObj._diaVencimento || null,
                    valores: valoresObj
                };
            }),
            viagens: tripsRes.rows.map(t => (typeof t.dados === 'string' ? JSON.parse(t.dados) : (t.dados || {}))),
            transferencias: transferenciasRes.rows.map(t => ({
                id: t.id,
                descricao: t.descricao,
                valor: parseFloat(t.valor),
                data: t.data instanceof Date ? t.data.toISOString().split('T')[0] : t.data,
                origem: t.categoria || 'Conta Corrente (Giro)',
                destino: t.subcategoria || 'Reserva de Emergência',
                observacao: t.observacao || ''
            })),
            ajustesCaixa
        };
    } catch (err) {
        console.error('Erro crítico ao buscar dados do usuário no PostgreSQL (Fail-Closed ativado):', err.message);
        const dbError = new Error('Banco de dados temporariamente indisponível. Seus dados estão seguros e protegidos contra sobrescrita.');
        dbError.isDatabaseUnavailable = true;
        dbError.cause = err;
        throw dbError;
    } finally {
        client.release();
    }
};

const criarSnapshotAutomaticoPg = async (client, userId, motivo = 'pre_delete_guard') => {
    try {
        const txRes = await client.query('SELECT * FROM transactions WHERE user_id = $1', [userId]);
        if (txRes.rows.length === 0) return;
        const snapId = `snap-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        await client.query(
            `INSERT INTO user_data_backups (id, user_id, motivo, dados) VALUES ($1, $2, $3, $4::jsonb)`,
            [snapId, userId, motivo, JSON.stringify({ transactions: txRes.rows, timestamp: new Date().toISOString() })]
        );
        await client.query(
            `DELETE FROM user_data_backups WHERE user_id = $1 AND id NOT IN (
                SELECT id FROM user_data_backups WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10
            )`,
            [userId]
        );
    } catch (snapErr) {
        console.warn('Aviso ao criar snapshot automático no Postgres:', snapErr.message);
    }
};

const salvarDadosUsuario = async (userId, dados) => {
    await inicializarDB();
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // =========================================================================
        // 0. PROTEÇÃO CONTRA PERDA ACIDENTAL DE DADOS (ANTI-WIPE & SNAPSHOT)
        // =========================================================================
        const existingCountsRes = await client.query(
            'SELECT tipo, COUNT(*)::int AS cnt FROM transactions WHERE user_id = $1 GROUP BY tipo',
            [userId]
        );
        const existingCounts = { receita: 0, despesa: 0, transferencia: 0 };
        existingCountsRes.rows.forEach(r => {
            existingCounts[r.tipo] = r.cnt;
        });
        const confirmMassDelete = Boolean(dados.confirmMassDelete);

        if (Array.isArray(dados.despesas)) {
            const incomingDespCount = dados.despesas.length;
            if (existingCounts.despesa >= 5 && incomingDespCount <= 1 && !confirmMassDelete) {
                const blockErr = new Error(
                    `Proteção de Dados Ativada: tentativa de substituir ${existingCounts.despesa} despesas por ${incomingDespCount} bloqueada para evitar perda acidental.`
                );
                blockErr.isDataProtectionBlock = true;
                throw blockErr;
            }
        }

        if (Array.isArray(dados.receitas)) {
            const incomingRecCount = dados.receitas.length;
            if (existingCounts.receita >= 3 && incomingRecCount === 0 && !confirmMassDelete) {
                const blockErr = new Error(
                    `Proteção de Dados Ativada: tentativa de remover todas as ${existingCounts.receita} receitas bloqueada para evitar perda acidental.`
                );
                blockErr.isDataProtectionBlock = true;
                throw blockErr;
            }
        }

        const isDeletingItems =
            (Array.isArray(dados.despesas) && dados.despesas.length < existingCounts.despesa) ||
            (Array.isArray(dados.receitas) && dados.receitas.length < existingCounts.receita) ||
            confirmMassDelete;

        if (isDeletingItems) {
            await criarSnapshotAutomaticoPg(client, userId, confirmMassDelete ? 'bulk_delete_or_restore' : 'item_delete');
        }

        // =========================================================================
        // 1. TRANSAÇÕES (RECEITAS E DESPESAS) - BATCH UPSERT
        // =========================================================================

        const incomingTransactions = [];

        // 1.1 TRATAMENTO DE RECEITAS
        if (dados.receitas && Array.isArray(dados.receitas)) {
            const receitaIds = dados.receitas.map(r => String(r.id)).filter(id => id && id !== 'undefined' && id !== 'null');
            if (receitaIds.length > 0) {
                await client.query(`
          DELETE FROM transactions 
          WHERE user_id = $1 AND tipo = 'receita' AND id NOT IN (SELECT unnest($2::text[]))
        `, [userId, receitaIds]);
            } else {
                await client.query(`DELETE FROM transactions WHERE user_id = $1 AND tipo = 'receita'`, [userId]);
            }
            dados.receitas.forEach(r => incomingTransactions.push({ ...r, tipo: 'receita' }));
        }

        // 1.2 TRATAMENTO DE DESPESAS
        if (dados.despesas && Array.isArray(dados.despesas)) {
            const despesaIds = dados.despesas.map(d => String(d.id)).filter(id => id && id !== 'undefined' && id !== 'null');
            if (despesaIds.length > 0) {
                await client.query(`
          DELETE FROM transactions 
          WHERE user_id = $1 AND tipo = 'despesa' AND id NOT IN (SELECT unnest($2::text[]))
        `, [userId, despesaIds]);
            } else {
                await client.query(`DELETE FROM transactions WHERE user_id = $1 AND tipo = 'despesa'`, [userId]);
            }
            dados.despesas.forEach(d => incomingTransactions.push({ ...d, tipo: 'despesa' }));
        }

        // 1.2b TRATAMENTO DE TRANSFERÊNCIAS INTERNAS
        if (dados.transferencias && Array.isArray(dados.transferencias)) {
            const transfIds = dados.transferencias.map(t => String(t.id)).filter(id => id && id !== 'undefined' && id !== 'null');
            if (transfIds.length > 0) {
                await client.query(`
          DELETE FROM transactions 
          WHERE user_id = $1 AND tipo = 'transferencia' AND id NOT IN (SELECT unnest($2::text[]))
        `, [userId, transfIds]);
            } else {
                await client.query(`DELETE FROM transactions WHERE user_id = $1 AND tipo = 'transferencia'`, [userId]);
            }
            dados.transferencias.forEach(t => incomingTransactions.push({
                ...t,
                tipo: 'transferencia',
                categoria: t.origem || t.categoria || 'Conta Corrente (Giro)',
                subcategoria: t.destino || t.subcategoria || 'Reserva de Emergência',
                somarNoOrcamento: false
            }));
        }

        // 1.3 BATCH INSERT/UPDATE TRANSACTIONS
        if (incomingTransactions.length > 0) {
            const tIds = incomingTransactions.map(t => String(t.id));
            const tUserIds = incomingTransactions.map(() => String(userId));
            const tDescs = incomingTransactions.map(t => String(t.descricao || ''));
            const tVals = incomingTransactions.map(t => parseFloat(t.valor) || 0);
            const tDatas = incomingTransactions.map(t => {
                const d = t.dataLancamento || t.data;
                if (!d) return new Date().toISOString().split('T')[0];
                return String(d).split('T')[0];
            });
            const tDatasCompra = incomingTransactions.map(t => {
                if (!t.dataCompra || t.dataCompra === '') return null;
                return String(t.dataCompra).split('T')[0];
            });
            const tDatasVencimento = incomingTransactions.map(t => {
                if (!t.dataVencimento || t.dataVencimento === '') return null;
                return String(t.dataVencimento).split('T')[0];
            });
            const tCats = incomingTransactions.map(t => String(t.categoria || 'Geral'));
            const tSubcats = incomingTransactions.map(t => t.subcategoria ? String(t.subcategoria) : null);
            const tTipos = incomingTransactions.map(t => String(t.tipo));
            const tStatus = incomingTransactions.map(t => t.status ? String(t.status) : null);
            const tStatusPg = incomingTransactions.map(t => t.statusPagamento ? String(t.statusPagamento) : null);
            const tParcelado = incomingTransactions.map(t => Boolean(t.parcelado));
            const tParcelas = incomingTransactions.map(t => {
                const val = t.parcelas || t.parcelas_total;
                return val ? parseInt(val, 10) : null;
            });
            const tParcelaAtual = incomingTransactions.map(t => {
                const val = t.parcelaAtual || t.parcela_atual;
                return val ? parseInt(val, 10) : null;
            });
            const tObs = incomingTransactions.map(t => {
                const val = t.observacao || t.observacoes;
                return val ? String(val) : null;
            });
            const tCartao = incomingTransactions.map(t => t.cartao ? String(t.cartao) : null);
            const tCartaoId = incomingTransactions.map(t => {
                const cid = t.cartaoId || t.cartao_id;
                return cid ? String(cid) : null;
            });
            const tMesFatura = incomingTransactions.map(t => {
                const mf = t.mesFatura || t.mes_fatura;
                return mf ? String(mf) : null;
            });
            const tSomarNoOrcamento = incomingTransactions.map(t => t.somarNoOrcamento !== false);
            const tCompetenciaMes = incomingTransactions.map(t => t.competenciaMes ? String(t.competenciaMes) : null);

            await client.query(`
        INSERT INTO transactions (
          id, user_id, descricao, valor, data, data_compra, data_vencimento, categoria, subcategoria, 
          tipo, status, status_pagamento, parcelado, parcelas_total, 
          parcela_atual, observacao, cartao, cartao_id, mes_fatura, somar_no_orcamento, competencia_mes
        )
        SELECT * FROM UNNEST(
          $1::text[], $2::text[], $3::text[], $4::numeric[], $5::date[], $6::date[], $7::date[], $8::text[], $9::text[],
          $10::text[], $11::text[], $12::text[], $13::boolean[], $14::integer[],
          $15::integer[], $16::text[], $17::text[], $18::text[], $19::text[], $20::boolean[], $21::text[]
        )
        ON CONFLICT (id) DO UPDATE SET
          descricao = EXCLUDED.descricao,
          valor = EXCLUDED.valor,
          data = EXCLUDED.data,
          data_compra = EXCLUDED.data_compra,
          data_vencimento = EXCLUDED.data_vencimento,
          categoria = EXCLUDED.categoria,
          subcategoria = EXCLUDED.subcategoria,
          tipo = EXCLUDED.tipo,
          status = EXCLUDED.status,
          status_pagamento = EXCLUDED.status_pagamento,
          parcelado = EXCLUDED.parcelado,
          parcelas_total = EXCLUDED.parcelas_total,
          parcela_atual = EXCLUDED.parcela_atual,
          observacao = EXCLUDED.observacao,
          cartao = EXCLUDED.cartao,
          cartao_id = EXCLUDED.cartao_id,
          mes_fatura = EXCLUDED.mes_fatura,
          somar_no_orcamento = EXCLUDED.somar_no_orcamento,
          competencia_mes = EXCLUDED.competencia_mes
      `, [
                tIds, tUserIds, tDescs, tVals, tDatas, tDatasCompra, tDatasVencimento, tCats, tSubcats,
                tTipos, tStatus, tStatusPg, tParcelado, tParcelas,
                tParcelaAtual, tObs, tCartao, tCartaoId, tMesFatura, tSomarNoOrcamento, tCompetenciaMes
            ]);
        }

        // =========================================================================
        // 2. CATEGORIAS - UPSERT
        // =========================================================================
        if (dados.categorias && Array.isArray(dados.categorias)) {
            // Guarantee all categories have IDs before saving
            dados.categorias = dados.categorias.map(c => {
                if (!c.id) {
                    return { ...c, id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` };
                }
                return c;
            });

            const catIds = dados.categorias.map(c => c.id).filter(id => id);
            
            if (catIds.length > 0) {
                await client.query(`
          DELETE FROM categories 
          WHERE user_id = $1 AND id NOT IN (SELECT unnest($2::text[]))
        `, [userId, catIds]);
            } else {
                await client.query('DELETE FROM categories WHERE user_id = $1', [userId]);
            }

            for (let idx = 0; idx < dados.categorias.length; idx++) {
                const c = dados.categorias[idx];
                const ordemFinal = c.ordem !== undefined && c.ordem !== null ? parseInt(c.ordem, 10) : idx;
                await client.query(`
                    INSERT INTO categories (id, user_id, nome, tipo, subcategorias, cor, icone, is_custom, tipo_meta, valor_meta, metas_subcategorias, ordem)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                    ON CONFLICT (id) DO UPDATE SET
                        nome = EXCLUDED.nome,
                        tipo = EXCLUDED.tipo,
                        subcategorias = EXCLUDED.subcategorias,
                        cor = EXCLUDED.cor,
                        icone = EXCLUDED.icone,
                        tipo_meta = EXCLUDED.tipo_meta,
                        valor_meta = EXCLUDED.valor_meta,
                        metas_subcategorias = EXCLUDED.metas_subcategorias,
                        ordem = EXCLUDED.ordem
                `, [
                    c.id,
                    userId,
                    c.nome,
                    c.tipo || null,
                    c.subcategorias || [],
                    c.cor || '#000000',
                    c.icone || null,
                    true,
                    c.tipoMeta || null,
                    c.valorMeta !== undefined && c.valorMeta !== null && c.valorMeta !== '' ? parseFloat(c.valorMeta) : null,
                    JSON.stringify(c.metasSubcategorias || {}),
                    isNaN(ordemFinal) ? idx : ordemFinal
                ]);
            }
        }

        // =========================================================================
        // 3. ORÇAMENTOS - BATCH INSERT
        // =========================================================================
        if (dados.orcamentos && Array.isArray(dados.orcamentos)) {
            const periodos = [...new Set(dados.orcamentos.map(o => o.mes))].filter(p => p);
            if (periodos.length > 0) {
                await client.query(`
          DELETE FROM budgets 
          WHERE user_id = $1 AND periodo = ANY($2::text[])
        `, [userId, periodos]);
            }

            const budgetRows = [];

            for (const orcamento of dados.orcamentos) {
                // Meta Data
                const metaItems = [
                    { key: 'META_RENDA_PREVISTA', value: orcamento.rendaPrevista },
                    { key: 'META_DIVIDAS', value: orcamento.dividas },
                    { key: 'META_RENDA_REAL', value: orcamento.rendaReal }
                ];

                metaItems.forEach(item => {
                    const metaId = `budget-meta-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    budgetRows.push({
                        id: metaId,
                        categoria: item.key,
                        valor: parseFloat(item.value || 0),
                        periodo: orcamento.mes
                    });
                });

                // Categories
                if (orcamento.categorias && Array.isArray(orcamento.categorias)) {
                    for (const cat of orcamento.categorias) {
                        let valorCalculado = 0;
                        if (cat.valorPlanejado !== undefined && cat.valorPlanejado !== null && cat.valorPlanejado !== '') {
                            valorCalculado = parseFloat(cat.valorPlanejado);
                        } else if (cat.percentual && orcamento.rendaReal) {
                            valorCalculado = (parseFloat(orcamento.rendaReal) * parseFloat(cat.percentual)) / 100;
                        }
                        const catId = `budget-cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                        budgetRows.push({
                            id: catId,
                            categoria: cat.nome,
                            valor: valorCalculado,
                            periodo: orcamento.mes
                        });
                        
                        if (cat.percentual !== undefined) {
                            budgetRows.push({
                                id: `budget-perc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                categoria: `META_PERCENT_${cat.nome}`,
                                valor: parseFloat(cat.percentual),
                                periodo: orcamento.mes
                            });
                        }

                        if (cat.tipoMeta) {
                            budgetRows.push({
                                id: `budget-tipometa-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                categoria: `META_TIPO_${cat.nome}`,
                                valor: cat.tipoMeta === 'valor' ? 1 : 2,
                                periodo: orcamento.mes
                            });
                        }

                        if (cat.metasSubcategorias && typeof cat.metasSubcategorias === 'object') {
                            Object.entries(cat.metasSubcategorias).forEach(([subNome, subMeta]) => {
                                if (!subMeta) return;
                                const valSub = parseFloat(subMeta.valorPlanejado ?? subMeta.valorMeta ?? 0) || 0;
                                const percSub = parseFloat(subMeta.percentual ?? 0) || 0;
                                const tipoSub = subMeta.tipoMeta === 'valor' ? 1 : 2;
                                if (valSub > 0 || percSub > 0) {
                                    budgetRows.push({
                                        id: `budget-subval-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                        categoria: `SUBMETA_VAL_${cat.nome}::${subNome}`,
                                        valor: valSub,
                                        periodo: orcamento.mes
                                    });
                                    budgetRows.push({
                                        id: `budget-subperc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                        categoria: `SUBMETA_PERC_${cat.nome}::${subNome}`,
                                        valor: percSub,
                                        periodo: orcamento.mes
                                    });
                                    budgetRows.push({
                                        id: `budget-subtipo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                        categoria: `SUBMETA_TIPO_${cat.nome}::${subNome}`,
                                        valor: tipoSub,
                                        periodo: orcamento.mes
                                    });
                                }
                            });
                        }
                    }
                }
            }

            if (budgetRows.length > 0) {
                const bIds = budgetRows.map(b => b.id);
                const bUserIds = budgetRows.map(() => userId);
                const bCats = budgetRows.map(b => b.categoria);
                const bVals = budgetRows.map(b => b.valor);
                const bPeriodos = budgetRows.map(b => b.periodo);

                await client.query(`
          INSERT INTO budgets (id, user_id, categoria, valor_limite, periodo)
          SELECT * FROM UNNEST(
            $1::text[], $2::text[], $3::text[], $4::numeric[], $5::text[]
          )
        `, [bIds, bUserIds, bCats, bVals, bPeriodos]);
            }
        }

        // 3.1 AJUSTES DE CAIXA (SALDO ANTERIOR MANUAL POR MÊS)
        if (dados.ajustesCaixa && typeof dados.ajustesCaixa === 'object') {
            const mesesAjuste = Object.keys(dados.ajustesCaixa);
            for (const mesKey of mesesAjuste) {
                const valAjuste = dados.ajustesCaixa[mesKey];
                await client.query(`DELETE FROM budgets WHERE user_id = $1 AND periodo = $2 AND categoria = 'META_SALDO_ANTERIOR'`, [userId, mesKey]);
                if (valAjuste !== null && valAjuste !== undefined && valAjuste !== '') {
                    const ajId = `budget-saldoant-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    await client.query(
                        `INSERT INTO budgets (id, user_id, categoria, valor_limite, periodo) VALUES ($1, $2, 'META_SALDO_ANTERIOR', $3, $4)`,
                        [ajId, userId, parseFloat(valAjuste) || 0, mesKey]
                    );
                }
            }
        }

        // =========================================================================
        // 4. CARTÕES - BATCH UPSERT
        // =========================================================================
        if (dados.cartoes && Array.isArray(dados.cartoes)) {
            const cardIds = dados.cartoes.map(c => String(c.id)).filter(id => id && id !== 'undefined' && id !== 'null');
            if (cardIds.length > 0) {
                await client.query(`
          DELETE FROM cards 
          WHERE user_id = $1 AND id NOT IN (SELECT unnest($2::text[]))
        `, [userId, cardIds]);
            } else {
                await client.query('DELETE FROM cards WHERE user_id = $1', [userId]);
            }

            if (dados.cartoes.length > 0) {
                const cIds = dados.cartoes.map(c => String(c.id));
                const cUserIds = dados.cartoes.map(() => String(userId));
                const cNomes = dados.cartoes.map(c => String(c.nome || 'Cartão'));
                const cValores = dados.cartoes.map(c => {
                    const valObj = (typeof c.valores === 'object' && c.valores !== null) ? { ...c.valores } : {};
                    if (c.diaVencimento !== undefined) {
                        valObj._diaVencimento = c.diaVencimento;
                    }
                    return JSON.stringify(valObj);
                });

                await client.query(`
          INSERT INTO cards (id, user_id, nome, valores)
          SELECT id, user_id, nome, valores::jsonb
          FROM UNNEST(
            $1::text[], $2::text[], $3::text[], $4::text[]
          ) AS x(id, user_id, nome, valores)
          ON CONFLICT (id) DO UPDATE SET
            nome = EXCLUDED.nome,
            valores = EXCLUDED.valores
        `, [cIds, cUserIds, cNomes, cValores]);
            }
        }

        // =========================================================================
        // 4.1 TRIPS / VIAGENS
        // =========================================================================
        if (dados.viagens && Array.isArray(dados.viagens)) {
            await client.query(`CREATE TABLE IF NOT EXISTS trips (id TEXT PRIMARY KEY, user_id TEXT, dados JSONB DEFAULT '{}'::jsonb, created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`);
            await client.query(`ALTER TABLE trips ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP`);
            const tripIds = dados.viagens.map(v => String(v.id)).filter(id => id && id !== 'undefined' && id !== 'null');
            if (tripIds.length > 0) {
                await client.query(`
                    DELETE FROM trips 
                    WHERE user_id = $1 AND NOT (id = ANY($2::text[]))
                `, [userId, tripIds]);
            } else {
                await client.query(`DELETE FROM trips WHERE user_id = $1`, [userId]);
            }

            if (dados.viagens.length > 0) {
                const tIds = dados.viagens.map(v => String(v.id));
                const tUserIds = dados.viagens.map(() => String(userId));
                const tDados = dados.viagens.map(v => JSON.stringify(v));

                await client.query(`
                    INSERT INTO trips (id, user_id, dados)
                    SELECT id, user_id, dados::jsonb
                    FROM UNNEST($1::text[], $2::text[], $3::text[]) AS x(id, user_id, dados)
                    ON CONFLICT (id) DO UPDATE SET
                        user_id = EXCLUDED.user_id,
                        dados = EXCLUDED.dados

                `, [tIds, tUserIds, tDados]);
            }
        }

        await client.query('COMMIT');

        // =========================================================================
        // 5. BACKUP LOCAL AUTOMÁTICO EM JSON (MERGE SEGURO SEM APAGAR CHAVES OMITIDAS)
        // =========================================================================
        if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') try {
            const fs = require('fs');
            const path = require('path');
            const dataDir = path.join(__dirname, '..', 'data');
            
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
            }

            const backupFilePath = path.join(dataDir, `USER_DATA_${userId}.json`);
            let existingLocal = {};
            if (fs.existsSync(backupFilePath)) {
                try {
                    existingLocal = JSON.parse(fs.readFileSync(backupFilePath, 'utf8')) || {};
                } catch (_) {
                    existingLocal = {};
                }
            }
            const mergedBackup = {
                ...existingLocal,
                ...(Array.isArray(dados.receitas) ? { receitas: dados.receitas } : {}),
                ...(Array.isArray(dados.despesas) ? { despesas: dados.despesas } : {}),
                ...(Array.isArray(dados.categorias) ? { categorias: dados.categorias } : {}),
                ...(Array.isArray(dados.orcamentos) ? { orcamentos: dados.orcamentos } : {}),
                ...(Array.isArray(dados.cartoes) ? { cartoes: dados.cartoes } : {}),
                ...(Array.isArray(dados.viagens) ? { viagens: dados.viagens } : {}),
                ...(Array.isArray(dados.transferencias) ? { transferencias: dados.transferencias } : {}),
                ...(dados.ajustesCaixa ? { ajustesCaixa: { ...(existingLocal.ajustesCaixa || {}), ...dados.ajustesCaixa } } : {}),
                _lastSyncedAt: new Date().toISOString()
            };
            fs.writeFileSync(backupFilePath, JSON.stringify(mergedBackup, null, 2), 'utf8');
            console.log(`💾 Cópia de segurança JSON salva automaticamente para o usuário: ${userId}`);
        } catch (backupError) {
            console.error('⚠️ Falha ao salvar cópia de segurança JSON:', backupError);
        }

        return true;
    } catch (err) {
        try {
            await client.query('ROLLBACK');
        } catch (_) {}
        console.error('Erro ao salvar dados do usuário no Postgres:', err);
        throw err;
    } finally {
        client.release();
    }
};

const anonimizarId = (id) => 'excluido:' + crypto.createHash('sha256').update(String(id)).digest('hex').slice(0, 16);

const removerBackupLocalUsuario = (userId) => {
    try {
        const fs = require('fs');
        const path = require('path');
        const file = path.join(__dirname, '..', 'data', `USER_DATA_${userId}.json`);
        if (fs.existsSync(file)) fs.unlinkSync(file);
    } catch (e) {
        console.warn('Aviso: não foi possível remover cópia local do usuário excluído.');
    }
};

const deletarUsuario = async (userId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query('DELETE FROM transactions WHERE user_id = $1', [userId]);
        await client.query('DELETE FROM budgets WHERE user_id = $1', [userId]);
        await client.query('DELETE FROM categories WHERE user_id = $1', [userId]);
        await client.query('DELETE FROM cards WHERE user_id = $1', [userId]);
        await client.query('DELETE FROM trips WHERE user_id = $1', [userId]).catch(() => {});
        await client.query('DELETE FROM feedbacks WHERE usuario_id = $1', [userId]).catch(() => {});
        await client.query('UPDATE lgpd_consents SET user_id = $2 WHERE user_id = $1', [userId, anonimizarId(userId)]).catch(() => {});
        await client.query('DELETE FROM users WHERE id = $1', [userId]);
        await client.query('COMMIT');
        removerBackupLocalUsuario(userId);
        return true;
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Erro ao deletar usuário:', err);
        return false;
    } finally {
        client.release();
    }
};

const adicionarTransacao = async (userId, transacao) => {
    await inicializarDB();
    try {
        await pool.query(`
            INSERT INTO transactions (
                id, user_id, descricao, valor, data, data_compra, data_vencimento, categoria, subcategoria, 
                tipo, status, status_pagamento, parcelado, parcelas_total, 
                parcela_atual, observacao, cartao, cartao_id, mes_fatura
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        `, [
            transacao.id,
            userId,
            transacao.descricao,
            transacao.valor,
            transacao.dataLancamento || transacao.data,
            transacao.dataCompra || null,
            transacao.dataVencimento || null,
            transacao.categoria,
            transacao.subcategoria || null,
            transacao.tipo,
            transacao.status || null,
            transacao.statusPagamento || transacao.status_pagamento || null,
            transacao.parcelado || false,
            transacao.parcelas || transacao.parcelas_total || null,
            transacao.parcelaAtual || transacao.parcela_atual || null,
            transacao.observacao || transacao.observacoes || null,
            transacao.cartao || null,
            transacao.cartaoId || transacao.cartao_id || null,
            transacao.mesFatura || transacao.mes_fatura || null
        ]);
        return true;
    } catch (err) {
        console.error('Erro ao adicionar transação no PostgreSQL:', err);
        return false;
    }
};

const atualizarTransacao = async (userId, transacaoId, transacao) => {
    await inicializarDB();
    try {
        await pool.query(`
            UPDATE transactions SET
                descricao = $1,
                valor = $2,
                data = $3,
                data_compra = $4,
                data_vencimento = $5,
                categoria = $6,
                subcategoria = $7,
                tipo = $8,
                status = $9,
                status_pagamento = $10,
                parcelado = $11,
                parcelas_total = $12,
                parcela_atual = $13,
                observacao = $14,
                cartao = $15,
                cartao_id = $16,
                mes_fatura = $17
            WHERE id = $18 AND user_id = $19
        `, [
            transacao.descricao,
            transacao.valor,
            transacao.dataLancamento || transacao.data,
            transacao.dataCompra || null,
            transacao.dataVencimento || null,
            transacao.categoria,
            transacao.subcategoria || null,
            transacao.tipo,
            transacao.status || null,
            transacao.statusPagamento || transacao.status_pagamento || null,
            transacao.parcelado || false,
            transacao.parcelas || transacao.parcelas_total || null,
            transacao.parcelaAtual || transacao.parcela_atual || null,
            transacao.observacao || transacao.observacoes || null,
            transacao.cartao !== undefined ? transacao.cartao : null,
            transacao.cartaoId !== undefined ? transacao.cartaoId : (transacao.cartao_id !== undefined ? transacao.cartao_id : null),
            transacao.mesFatura !== undefined ? transacao.mesFatura : (transacao.mes_fatura !== undefined ? transacao.mes_fatura : null),
            transacaoId,
            userId
        ]);
        return true;
    } catch (err) {
        console.error('Erro ao atualizar transação no PostgreSQL:', err);
        return false;
    }
};

const deletarTransacao = async (userId, transacaoId) => {
    try {
        await pool.query('DELETE FROM transactions WHERE id = $1 AND user_id = $2', [transacaoId, userId]);
        return true;
    } catch (err) {
        console.error('Erro ao deletar transação no PostgreSQL:', err);
        return false;
    }
};

const getFeedbacks = async () => {
    await inicializarDB();
    try {
        const res = await pool.query('SELECT * FROM feedbacks ORDER BY data DESC');
        return res.rows.map(f => ({
            id: f.id,
            usuario: f.usuario,
            usuarioId: f.usuario_id,
            data: f.data ? new Date(f.data).toISOString() : new Date().toISOString(),
            pais: f.pais || 'Brasil',
            funcionalidade: f.funcionalidade,
            tipo: f.tipo,
            facilidadeUso: f.facilidade_uso,
            organizacaoFinanceira: f.organizacao_financeira,
            tomadaDecisao: f.tomada_decisao,
            intencaoUso: f.intencao_uso,
            recomendacao: f.recomendacao,
            comentario: f.comentario
        }));
    } catch (err) {
        console.error('Erro ao buscar feedbacks no PostgreSQL:', err);
        return [];
    }
};

const salvarFeedback = async (feedback) => {
    await inicializarDB();
    try {
        await pool.query(`
            INSERT INTO feedbacks (id, usuario, usuario_id, data, pais, funcionalidade, tipo, facilidade_uso, organizacao_financeira, tomada_decisao, intencao_uso, recomendacao, comentario)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        `, [
            feedback.id || String(Date.now()),
            feedback.usuario || 'Anônimo',
            feedback.usuarioId || null,
            feedback.data || new Date().toISOString(),
            feedback.pais || 'Brasil',
            feedback.funcionalidade || 'Geral',
            feedback.tipo || 'Sugestão',
            feedback.facilidadeUso || 10,
            feedback.organizacaoFinanceira || 10,
            feedback.tomadaDecisao || 10,
            feedback.intencaoUso || 10,
            feedback.recomendacao || 10,
            feedback.comentario || ''
        ]);
        return feedback;
    } catch (err) {
        console.error('Erro ao salvar feedback no PostgreSQL:', err);
        return null;
    }
};

const getBacklogPM = async () => {
    await inicializarDB();
    try {
        const res = await pool.query('SELECT * FROM backlog_pm ORDER BY created_at DESC');
        return res.rows.map(b => ({
            id: b.id,
            sugestao: b.sugestao,
            usuarioSugeriu: b.usuario_sugeriu,
            impacto: b.impacto,
            esforco: b.esforco,
            prioridade: b.prioridade,
            status: b.status,
            motivoPriorizacao: b.motivo_priorizacao,
            dataMelhoria: b.data_melhoria ? new Date(b.data_melhoria).toISOString() : null,
            data: b.created_at ? new Date(b.created_at).toISOString() : new Date().toISOString()
        }));
    } catch (err) {
        console.error('Erro ao buscar backlog_pm no PostgreSQL:', err);
        return [];
    }
};

const salvarBacklogPM = async (item) => {
    await inicializarDB();
    try {
        const check = await pool.query('SELECT id FROM backlog_pm WHERE id = $1', [item.id]);
        if (check.rows.length > 0) {
            await pool.query(`
                UPDATE backlog_pm SET
                    sugestao = $1,
                    usuario_sugeriu = $2,
                    impacto = $3,
                    esforco = $4,
                    prioridade = $5,
                    status = $6,
                    motivo_priorizacao = $7,
                    data_melhoria = $8
                WHERE id = $9
            `, [
                item.sugestao, item.usuarioSugeriu, item.impacto, item.esforco,
                item.prioridade, item.status, item.motivoPriorizacao, item.dataMelhoria, item.id
            ]);
        } else {
            await pool.query(`
                INSERT INTO backlog_pm (id, sugestao, usuario_sugeriu, impacto, esforco, prioridade, status, motivo_priorizacao, data_melhoria)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `, [
                item.id || String(Date.now()),
                item.sugestao, item.usuarioSugeriu, item.impacto, item.esforco,
                item.prioridade, item.status, item.motivoPriorizacao, item.dataMelhoria
            ]);
        }
        return item;
    } catch (err) {
        console.error('Erro ao salvar backlog_pm no PostgreSQL:', err);
        return null;
    }
};

const novoId = () => crypto.randomUUID();

const registrarConsentimento = async ({ userId, finalidade, versao, concedido, ip }) => {
    await inicializarDB();
    try {
        await pool.query(
            `INSERT INTO lgpd_consents (id, user_id, finalidade, versao_documento, concedido, ip)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [novoId(), userId, finalidade, versao || null, Boolean(concedido), ip || null]
        );
        return true;
    } catch (err) {
        console.error('Erro ao registrar consentimento:', err.message);
        return false;
    }
};

const listarConsentimentos = async (userId) => {
    await inicializarDB();
    try {
        const res = await pool.query(
            'SELECT id, finalidade, versao_documento, concedido, ip, created_at FROM lgpd_consents WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        return res.rows.map(r => ({
            id: r.id,
            finalidade: r.finalidade,
            versao: r.versao_documento,
            concedido: r.concedido,
            ip: r.ip,
            data: new Date(r.created_at).toISOString()
        }));
    } catch (err) {
        console.error('Erro ao listar consentimentos:', err.message);
        return [];
    }
};

const registrarAuditoria = async ({ atorId, atorTipo, acao, alvoId, ip, detalhes }) => {
    await inicializarDB();
    try {
        await pool.query(
            `INSERT INTO audit_log (id, ator_id, ator_tipo, acao, alvo_id, ip, detalhes)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [novoId(), atorId || null, atorTipo || null, acao, alvoId || null, ip || null, JSON.stringify(detalhes || {})]
        );
        return true;
    } catch (err) {
        console.error('Erro ao registrar auditoria:', err.message);
        return false;
    }
};

const listarAuditoria = async (limite = 200) => {
    await inicializarDB();
    try {
        const res = await pool.query(
            'SELECT * FROM audit_log ORDER BY created_at DESC LIMIT $1',
            [Math.min(Math.max(parseInt(limite, 10) || 200, 1), 1000)]
        );
        return res.rows.map(r => ({
            id: r.id,
            atorId: r.ator_id,
            atorTipo: r.ator_tipo,
            acao: r.acao,
            alvoId: r.alvo_id,
            ip: r.ip,
            detalhes: r.detalhes || {},
            data: new Date(r.created_at).toISOString()
        }));
    } catch (err) {
        console.error('Erro ao listar auditoria:', err.message);
        return [];
    }
};

const pingDB = async () => {
    await inicializarDB();
    const res = await pool.query('SELECT 1 AS ok, NOW() AS server_time');
    return { ok: res.rows[0]?.ok === 1, timestamp: res.rows[0]?.server_time };
};

const listarBackupsUsuario = async (userId) => {
    await inicializarDB();
    try {
        const res = await pool.query(
            'SELECT id, motivo, created_at, jsonb_array_length(COALESCE(dados->\'transactions\', \'[]\'::jsonb)) AS total_transacoes FROM user_data_backups WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
            [userId]
        );
        return res.rows.map(r => ({
            id: r.id,
            motivo: r.motivo,
            totalTransacoes: r.total_transacoes || 0,
            data: new Date(r.created_at).toISOString()
        }));
    } catch (err) {
        console.error('Erro ao listar backups do usuário:', err.message);
        return [];
    }
};

const criarBackupManualUsuario = async (userId, motivo = 'manual_user_snapshot') => {
    await inicializarDB();
    const client = await pool.connect();
    try {
        await criarSnapshotAutomaticoPg(client, userId, motivo);
        return true;
    } finally {
        client.release();
    }
};

const restaurarBackupUsuario = async (userId, backupId) => {
    await inicializarDB();
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const res = await client.query(
            'SELECT id, dados FROM user_data_backups WHERE id = $1 AND user_id = $2',
            [backupId, userId]
        );
        if (res.rows.length === 0) {
            throw new Error('Ponto de restauração não encontrado para este usuário.');
        }

        const snapshotDados = res.rows[0].dados || {};
        const txRows = Array.isArray(snapshotDados.transactions) ? snapshotDados.transactions : [];
        if (txRows.length === 0) {
            throw new Error('Este snapshot não contém transações para restaurar.');
        }

        // Salva um snapshot preventivo do estado atual antes de restaurar
        await criarSnapshotAutomaticoPg(client, userId, 'pre_restore_safety_guard');

        // Restaura as transações do usuário
        await client.query('DELETE FROM transactions WHERE user_id = $1', [userId]);

        for (const t of txRows) {
            await client.query(
                `INSERT INTO transactions (
                    id, user_id, descricao, valor, data, data_compra, data_vencimento, categoria, subcategoria,
                    tipo, status, status_pagamento, parcelado, parcelas_total,
                    parcela_atual, observacao, cartao, cartao_id, mes_fatura, somar_no_orcamento, competencia_mes
                ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
                ON CONFLICT (id) DO UPDATE SET
                    descricao = EXCLUDED.descricao,
                    valor = EXCLUDED.valor,
                    data = EXCLUDED.data,
                    data_compra = EXCLUDED.data_compra,
                    data_vencimento = EXCLUDED.data_vencimento,
                    categoria = EXCLUDED.categoria,
                    subcategoria = EXCLUDED.subcategoria,
                    tipo = EXCLUDED.tipo,
                    status = EXCLUDED.status,
                    status_pagamento = EXCLUDED.status_pagamento,
                    parcelado = EXCLUDED.parcelado,
                    parcelas_total = EXCLUDED.parcelas_total,
                    parcela_atual = EXCLUDED.parcela_atual,
                    observacao = EXCLUDED.observacao,
                    cartao = EXCLUDED.cartao,
                    cartao_id = EXCLUDED.cartao_id,
                    mes_fatura = EXCLUDED.mes_fatura,
                    somar_no_orcamento = EXCLUDED.somar_no_orcamento,
                    competencia_mes = EXCLUDED.competencia_mes`,
                [
                    t.id,
                    userId,
                    t.descricao,
                    t.valor,
                    t.data,
                    t.data_compra || null,
                    t.data_vencimento || null,
                    t.categoria,
                    t.subcategoria || null,
                    t.tipo,
                    t.status || null,
                    t.status_pagamento || null,
                    Boolean(t.parcelado),
                    t.parcelas_total || null,
                    t.parcela_atual || null,
                    t.observacao || null,
                    t.cartao || null,
                    t.cartao_id || null,
                    t.mes_fatura || null,
                    t.somar_no_orcamento !== false,
                    t.competencia_mes || null
                ]
            );
        }

        await client.query('COMMIT');
        return { restoredCount: txRows.length };
    } catch (err) {
        try { await client.query('ROLLBACK'); } catch (_) {}
        throw err;
    } finally {
        client.release();
    }
};

module.exports = {
    pingDB,
    listarBackupsUsuario,
    criarBackupManualUsuario,
    restaurarBackupUsuario,
    registrarConsentimento,
    listarConsentimentos,
    registrarAuditoria,
    listarAuditoria,
    inicializarDB,
    getUsuarios,
    adicionarUsuario,
    atualizarUsuario,
    deletarUsuario,
    buscarDadosUsuario,
    salvarDadosUsuario,
    adicionarTransacao,
    atualizarTransacao,
    deletarTransacao,
    getFeedbacks,
    salvarFeedback,
    getBacklogPM,
    salvarBacklogPM
};
