const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// Simple UUID generator since 'uuid' package is missing
const uuidv4 = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isVercel ? '/tmp/meu-bolso-data' : path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'database.json');
const SEED_DATA_FILE = path.join(__dirname, '../data/database.json');

// Ensure data directory exists
const ensureDataDir = async () => {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
};

const readData = async () => {
    try {
        await ensureDataDir();

        // Se estiver na Vercel e o arquivo no /tmp ainda não existir, tenta carregar o seed empacotado
        if (isVercel) {
            try {
                await fs.access(DATA_FILE);
            } catch {
                try {
                    const seedData = await fs.readFile(SEED_DATA_FILE, 'utf8');
                    await fs.writeFile(DATA_FILE, seedData);
                } catch {
                    // Seed não encontrado, cria vazio
                    await fs.writeFile(DATA_FILE, JSON.stringify({ usuarios: [] }, null, 2));
                }
            }
        }

        const data = await fs.readFile(DATA_FILE, 'utf8');
        const parsed = JSON.parse(data);

        // MIGRATION/COMPATIBILITY FIX:
        // If file uses 'users' (old) or 'usuarios' (new), normalize to 'usuarios'
        if (parsed.users && !parsed.usuarios) {
            parsed.usuarios = parsed.users;
            delete parsed.users;
            // Optionally write back immediately, but writeData will handle it on next save
        }

        if (!parsed.usuarios) parsed.usuarios = [];
        return parsed;
    } catch (error) {
        if (error.code === 'ENOENT') {
            const initialData = { usuarios: [] };
            await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
            return initialData;
        }
        throw error;
    }
};

const writeData = async (data) => {
    await ensureDataDir();
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

const inicializarDB = async () => {
    console.log('✅ Conectado ao sistema de arquivos (JSON)');
    await readData();
};

const getUsuarios = async () => {
    const data = await readData();
    return (data.usuarios || []).map(u => ({
        ...u,
        pais: u.pais || 'Brasil',
        whatsapp: u.whatsapp || u.telefone || '',
        telefone: u.telefone || u.whatsapp || '',
        idioma: u.idioma || 'pt-BR',
        moeda: u.moeda || 'BRL',
        plano: u.plano || 'Gratuito',
        status: u.status || (u.ativo !== false ? 'Ativo' : 'Inativo'),
        ativo: u.ativo !== false && u.status !== 'Inativo'
    }));
};

const getFeedbacks = async () => {
    const data = await readData();
    return data.feedbacks || [];
};

const salvarFeedback = async (feedback) => {
    const data = await readData();
    if (!data.feedbacks) data.feedbacks = [];
    data.feedbacks.unshift(feedback);
    await writeData(data);
    return feedback;
};

const getBacklogPM = async () => {
    const data = await readData();
    return data.backlogPM || [];
};

const salvarBacklogPM = async (item) => {
    const data = await readData();
    if (!data.backlogPM) data.backlogPM = [];
    const index = data.backlogPM.findIndex(b => b.id === item.id);
    if (index >= 0) {
        data.backlogPM[index] = { ...data.backlogPM[index], ...item };
    } else {
        data.backlogPM.push(item);
    }
    await writeData(data);
    return item;
};

const adicionarUsuario = async (usuario) => {
    const data = await readData();
    if (!data.usuarios) data.usuarios = [];
    data.usuarios.push(usuario);
    await writeData(data);
    return true;
};

const atualizarUsuario = async (usuario) => {
    const data = await readData();
    if (!data.usuarios) return false;
    const index = data.usuarios.findIndex(u => u.id === usuario.id);
    if (index !== -1) {
        data.usuarios[index] = { ...data.usuarios[index], ...usuario };
        await writeData(data);
        return true;
    }
    return false;
};

const deletarUsuario = async (userId) => {
    const data = await readData();
    if (!data.usuarios) return false;
    const initialLength = data.usuarios.length;
    data.usuarios = data.usuarios.filter(u => u.id !== userId);

    // LGPD: remove feedbacks do titular e anonimiza o histórico de consentimentos
    if (Array.isArray(data.feedbacks)) {
        data.feedbacks = data.feedbacks.filter(f => f.usuarioId !== userId && f.usuario_id !== userId);
    }
    if (Array.isArray(data.consentimentos)) {
        const anon = 'excluido:' + crypto.createHash('sha256').update(String(userId)).digest('hex').slice(0, 16);
        data.consentimentos = data.consentimentos.map(c => (c.userId === userId ? { ...c, userId: anon } : c));
    }

    // Also delete user specific data file if exists
    const userFile = path.join(DATA_DIR, `USER_DATA_${userId}.json`);
    try {
        await fs.unlink(userFile);
    } catch (e) {
        // Ignore if file doesn't exist
    }

    await writeData(data);
    return data.usuarios.length < initialLength;
};

// USER DATA SPECIFIC FUNCTIONS (Princípio Inicial 50-20-20-0-10)
const CATEGORIAS_INICIAIS_PADRAO = [
    {
        id: 'cat-default-fixas',
        nome: 'Despesas Fixas',
        cor: '#3B82F6',
        tipoMeta: 'percentual',
        valorMeta: 50,
        subcategorias: ['Moradia', 'Mercado', 'Saúde', 'Carro', 'Transporte', 'Bichos', 'Diversos Fixos']
    },
    {
        id: 'cat-default-lazer',
        nome: 'Lazer',
        cor: '#10B981',
        tipoMeta: 'percentual',
        valorMeta: 20,
        subcategorias: ['Junkie Food', 'Assinaturas', 'Rolês e Passeios', 'Datas especiais', 'Presentes', 'Diversos Lazer']
    },
    {
        id: 'cat-default-educacao',
        nome: 'Educação',
        cor: '#F59E0B',
        tipoMeta: 'percentual',
        valorMeta: 20,
        subcategorias: ['Cursos', 'Livros', 'Workshops', 'Material Escolar', 'Faculdade', 'Idiomas', 'Pós-graduação', 'Diversos Educação']
    },
    {
        id: 'cat-default-investimentos',
        nome: 'Investimentos',
        cor: '#EF4444',
        tipoMeta: 'percentual',
        valorMeta: 0,
        subcategorias: ['Investimentos BR', 'Investimentos US', 'Cripto', 'Diversos Investimentos']
    },
    {
        id: 'cat-default-reserva',
        nome: 'Reserva de Emergência',
        cor: '#EC4899',
        tipoMeta: 'percentual',
        valorMeta: 10,
        subcategorias: ['Fundo de Emergência', 'Fundo de Oportunidade', 'Diversos Reserva']
    }
];

const getUserDataFile = (userId) => path.join(DATA_DIR, `USER_DATA_${userId}.json`);
const getUserBackupFile = (userId) => path.join(DATA_DIR, `USER_DATA_${userId}.bak.json`);

const parseUserDataPayload = (parsed) => {
    if (parsed.despesas && Array.isArray(parsed.despesas)) {
        parsed.despesas = parsed.despesas.map(d => ({
            ...d,
            dataLancamento: d.dataLancamento || d.data,
            data: d.dataVencimento || d.data
        }));
    }
    if (!parsed.viagens) parsed.viagens = [];
    if (!Array.isArray(parsed.transferencias)) parsed.transferencias = [];
    if (!parsed.ajustesCaixa || typeof parsed.ajustesCaixa !== 'object') parsed.ajustesCaixa = {};
    if (!Array.isArray(parsed.categorias) || parsed.categorias.length === 0) {
        parsed.categorias = CATEGORIAS_INICIAIS_PADRAO.map((c, idx) => ({ ...c, ordem: idx }));
    } else {
        parsed.categorias = parsed.categorias
            .map((c, idx) => ({ ...c, ordem: c.ordem !== undefined && c.ordem !== null ? Number(c.ordem) : idx }))
            .sort((a, b) => (a.ordem ?? 9999) - (b.ordem ?? 9999));
    }
    if (Array.isArray(parsed.orcamentos)) {
        const orderMap = {};
        parsed.categorias.forEach((c, idx) => {
            orderMap[String(c.nome || '').trim().toLowerCase()] = c.ordem !== undefined ? Number(c.ordem) : idx;
        });
        parsed.orcamentos = parsed.orcamentos.map(orc => {
            if (!Array.isArray(orc.categorias)) return orc;
            return {
                ...orc,
                categorias: [...orc.categorias].sort((a, b) => {
                    const oa = orderMap[String(a.nome || '').trim().toLowerCase()] ?? 9999;
                    const ob = orderMap[String(b.nome || '').trim().toLowerCase()] ?? 9999;
                    return oa - ob;
                })
            };
        });
    }
    return parsed;
};

const buscarDadosUsuario = async (userId) => {
    const filePath = getUserDataFile(userId);
    const bakPath = getUserBackupFile(userId);
    try {
        const fileContent = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(fileContent);
        return parseUserDataPayload(parsed);
    } catch (error) {
        if (error.code === 'ENOENT') {
            // New user with no file yet: try backup file first, otherwise return default structure
            try {
                const bakContent = await fs.readFile(bakPath, 'utf8');
                const restored = JSON.parse(bakContent);
                await fs.writeFile(filePath, JSON.stringify(restored, null, 2));
                return parseUserDataPayload(restored);
            } catch (_) {
                return {
                    receitas: [],
                    despesas: [],
                    categorias: CATEGORIAS_INICIAIS_PADRAO.map(c => ({ ...c })),
                    orcamentos: [],
                    cartoes: [],
                    viagens: [],
                    transferencias: [],
                    ajustesCaixa: {}
                };
            }
        }
        // If file exists but is corrupted or locked, attempt automatic recovery from .bak.json before failing closed
        try {
            const bakContent = await fs.readFile(bakPath, 'utf8');
            const restored = JSON.parse(bakContent);
            await fs.writeFile(filePath, JSON.stringify(restored, null, 2));
            console.warn(`♻️ Arquivo de dados recuperado automaticamente do backup para usuário ${userId}`);
            return parseUserDataPayload(restored);
        } catch (_) {
            const dbError = new Error('Falha ao ler arquivo de dados do usuário. Proteção contra sobrescrita ativada.');
            dbError.isDatabaseUnavailable = true;
            throw dbError;
        }
    }
};

const salvarDadosUsuario = async (userId, dados) => {
    try {
        await ensureDataDir();
        const filePath = getUserDataFile(userId);
        const bakPath = getUserBackupFile(userId);

        // Read existing data to merge if needed
        let currentData = {
            receitas: [],
            despesas: [],
            categorias: [],
            orcamentos: [],
            cartoes: [],
            viagens: [],
            transferencias: [],
            ajustesCaixa: {}
        };
        let hasExistingFile = false;
        try {
            const fileContent = await fs.readFile(filePath, 'utf8');
            currentData = JSON.parse(fileContent);
            hasExistingFile = true;
        } catch (e) {
            if (e.code !== 'ENOENT') {
                // Do not overwrite if existing file couldn't be parsed
                try {
                    const bakContent = await fs.readFile(bakPath, 'utf8');
                    currentData = JSON.parse(bakContent);
                    hasExistingFile = true;
                } catch (_) {
                    const readErr = new Error('Proteção de Dados: não foi possível ler a base atual antes de salvar.');
                    readErr.isDatabaseUnavailable = true;
                    throw readErr;
                }
            }
        }

        const existingDespCount = Array.isArray(currentData.despesas) ? currentData.despesas.length : 0;
        const existingRecCount = Array.isArray(currentData.receitas) ? currentData.receitas.length : 0;
        const confirmMassDelete = Boolean(dados.confirmMassDelete);

        if (Array.isArray(dados.despesas) && existingDespCount >= 5 && dados.despesas.length <= 1 && !confirmMassDelete) {
            const blockErr = new Error(
                `Proteção de Dados Ativada: tentativa de substituir ${existingDespCount} despesas por ${dados.despesas.length} bloqueada para evitar perda acidental.`
            );
            blockErr.isDataProtectionBlock = true;
            throw blockErr;
        }

        if (Array.isArray(dados.receitas) && existingRecCount >= 3 && dados.receitas.length === 0 && !confirmMassDelete) {
            const blockErr = new Error(
                `Proteção de Dados Ativada: tentativa de remover todas as ${existingRecCount} receitas bloqueada para evitar perda acidental.`
            );
            blockErr.isDataProtectionBlock = true;
            throw blockErr;
        }

        // Save pre-write backup copy whenever existing data has records
        if (hasExistingFile && (existingDespCount > 0 || existingRecCount > 0)) {
            await fs.writeFile(bakPath, JSON.stringify(currentData, null, 2));
        }

        // Merge logic for orcamentos
        let finalOrcamentos = currentData.orcamentos || [];
        if (dados.orcamentos && Array.isArray(dados.orcamentos)) {
            const incomingMonths = new Set(dados.orcamentos.map(o => o.mes));
            finalOrcamentos = finalOrcamentos.filter(o => !incomingMonths.has(o.mes));
            finalOrcamentos = [...finalOrcamentos, ...dados.orcamentos];
        }

        const normalizedCategorias = Array.isArray(dados.categorias)
            ? dados.categorias.map((c, idx) => ({ ...c, ordem: idx }))
            : (currentData.categorias || []);

        const newData = {
            receitas: Array.isArray(dados.receitas) ? dados.receitas : (currentData.receitas || []),
            despesas: Array.isArray(dados.despesas) ? dados.despesas : (currentData.despesas || []),
            categorias: normalizedCategorias,
            orcamentos: finalOrcamentos,
            cartoes: Array.isArray(dados.cartoes) ? dados.cartoes : (currentData.cartoes || []),
            viagens: Array.isArray(dados.viagens) ? dados.viagens : (currentData.viagens || []),
            transferencias: Array.isArray(dados.transferencias) ? dados.transferencias : (currentData.transferencias || []),
            ajustesCaixa: dados.ajustesCaixa !== undefined ? { ...(currentData.ajustesCaixa || {}), ...dados.ajustesCaixa } : (currentData.ajustesCaixa || {})
        };

        await fs.writeFile(filePath, JSON.stringify(newData, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao salvar JSON:', error);
        if (error.isDataProtectionBlock || error.isDatabaseUnavailable) {
            throw error;
        }
        return false;
    }
};


const adicionarTransacao = async (userId, transacao) => {
    try {
        const dados = await buscarDadosUsuario(userId);
        
        const novaTransacao = {
            id: transacao.id,
            descricao: transacao.descricao,
            valor: parseFloat(transacao.valor),
            data: transacao.dataLancamento || transacao.data, // USE ORIGINAL LAUNCH DATE
            dataCompra: transacao.dataCompra || null,
            dataVencimento: transacao.dataVencimento || null,
            categoria: transacao.categoria,
            subcategoria: transacao.subcategoria || null,
            status: transacao.status || null,
            statusPagamento: transacao.statusPagamento || transacao.status_pagamento || null,
            parcelado: transacao.parcelado || false,
            parcelas: transacao.parcelas || transacao.parcelas_total || null,
            parcelaAtual: transacao.parcelaAtual || transacao.parcela_atual || null,
            observacao: transacao.observacao || transacao.observacoes || null,
            cartao: transacao.cartao || null,
            cartaoId: transacao.cartaoId || transacao.cartao_id || null,
            mesFatura: transacao.mesFatura || transacao.mes_fatura || null
        };

        if (transacao.tipo === 'receita') {
            if (!dados.receitas) dados.receitas = [];
            dados.receitas.push(novaTransacao);
        } else if (transacao.tipo === 'despesa') {
            if (!dados.despesas) dados.despesas = [];
            dados.despesas.push(novaTransacao);
        } else {
            throw new Error(`Tipo de transação inválido: ${transacao.tipo}`);
        }

        await salvarDadosUsuario(userId, dados);
        return true;
    } catch (err) {
        console.error('Erro ao adicionar transação no JSON:', err);
        return false;
    }
};

const atualizarTransacao = async (userId, transacaoId, transacao) => {
    try {
        const dados = await buscarDadosUsuario(userId);
        
        let atualizado = false;
        
        const mapTransacao = (existing) => ({
            ...existing,
            descricao: transacao.descricao !== undefined ? transacao.descricao : existing.descricao,
            valor: transacao.valor !== undefined ? parseFloat(transacao.valor) : existing.valor,
            data: transacao.dataLancamento !== undefined ? transacao.dataLancamento : (transacao.data !== undefined ? transacao.data : existing.data),
            dataCompra: transacao.dataCompra !== undefined ? transacao.dataCompra : existing.dataCompra,
            dataVencimento: transacao.dataVencimento !== undefined ? transacao.dataVencimento : existing.dataVencimento,
            categoria: transacao.categoria !== undefined ? transacao.categoria : existing.categoria,
            subcategoria: transacao.subcategoria !== undefined ? transacao.subcategoria : existing.subcategoria,
            status: transacao.status !== undefined ? transacao.status : existing.status,
            statusPagamento: transacao.statusPagamento !== undefined ? transacao.statusPagamento : (transacao.status_pagamento !== undefined ? transacao.status_pagamento : existing.statusPagamento),
            parcelado: transacao.parcelado !== undefined ? transacao.parcelado : existing.parcelado,
            parcelas: transacao.parcelas !== undefined ? transacao.parcelas : (transacao.parcelas_total !== undefined ? transacao.parcelas_total : existing.parcelas),
            parcelaAtual: transacao.parcelaAtual !== undefined ? transacao.parcelaAtual : (transacao.parcela_atual !== undefined ? transacao.parcela_atual : existing.parcelaAtual),
            observacao: transacao.observacao !== undefined ? transacao.observacao : (transacao.observacoes !== undefined ? transacao.observacoes : existing.observacao),
            cartao: transacao.cartao !== undefined ? transacao.cartao : existing.cartao,
            cartaoId: transacao.cartaoId !== undefined ? transacao.cartaoId : (transacao.cartao_id !== undefined ? transacao.cartao_id : existing.cartaoId),
            mesFatura: transacao.mesFatura !== undefined ? transacao.mesFatura : (transacao.mes_fatura !== undefined ? transacao.mes_fatura : existing.mesFatura)
        });

        if (dados.receitas) {
            const index = dados.receitas.findIndex(r => r.id === transacaoId);
            if (index !== -1) {
                dados.receitas[index] = mapTransacao(dados.receitas[index]);
                atualizado = true;
            }
        }
        
        if (!atualizado && dados.despesas) {
            const index = dados.despesas.findIndex(d => d.id === transacaoId);
            if (index !== -1) {
                dados.despesas[index] = mapTransacao(dados.despesas[index]);
                atualizado = true;
            }
        }

        if (atualizado) {
            await salvarDadosUsuario(userId, dados);
            return true;
        }
        return false;
    } catch (err) {
        console.error('Erro ao atualizar transação no JSON:', err);
        return false;
    }
};

const deletarTransacao = async (userId, transacaoId) => {
    try {
        const dados = await buscarDadosUsuario(userId);
        let deletado = false;

        if (dados.receitas) {
            const initialLength = dados.receitas.length;
            dados.receitas = dados.receitas.filter(r => r.id !== transacaoId);
            if (dados.receitas.length < initialLength) deletado = true;
        }

        if (!deletado && dados.despesas) {
            const initialLength = dados.despesas.length;
            dados.despesas = dados.despesas.filter(d => d.id !== transacaoId);
            if (dados.despesas.length < initialLength) deletado = true;
        }

        if (deletado) {
            await salvarDadosUsuario(userId, dados);
            return true;
        }
        return false;
    } catch (err) {
        console.error('Erro ao deletar transação no JSON:', err);
        return false;
    }
};

const registrarConsentimento = async ({ userId, finalidade, versao, concedido, ip }) => {
    const data = await readData();
    if (!data.consentimentos) data.consentimentos = [];
    data.consentimentos.push({
        id: crypto.randomUUID(),
        userId,
        finalidade,
        versao: versao || null,
        concedido: Boolean(concedido),
        ip: ip || null,
        data: new Date().toISOString()
    });
    await writeData(data);
    return true;
};

const listarConsentimentos = async (userId) => {
    const data = await readData();
    return (data.consentimentos || [])
        .filter(c => c.userId === userId)
        .map(({ userId: _omit, ...resto }) => resto)
        .sort((a, b) => b.data.localeCompare(a.data));
};

const registrarAuditoria = async ({ atorId, atorTipo, acao, alvoId, ip, detalhes }) => {
    const data = await readData();
    if (!data.auditoria) data.auditoria = [];
    data.auditoria.push({
        id: crypto.randomUUID(),
        atorId: atorId || null,
        atorTipo: atorTipo || null,
        acao,
        alvoId: alvoId || null,
        ip: ip || null,
        detalhes: detalhes || {},
        data: new Date().toISOString()
    });
    if (data.auditoria.length > 5000) data.auditoria = data.auditoria.slice(-5000);
    await writeData(data);
    return true;
};

const listarAuditoria = async (limite = 200) => {
    const data = await readData();
    const n = Math.min(Math.max(parseInt(limite, 10) || 200, 1), 1000);
    return (data.auditoria || []).slice(-n).reverse();
};

const pingDB = async () => {
    await ensureDataDir();
    return { ok: true, storage: 'json', timestamp: new Date().toISOString() };
};

const listarBackupsUsuario = async (userId) => {
    try {
        const bakPath = getUserBackupFile(userId);
        const stat = await fs.stat(bakPath);
        const content = JSON.parse(await fs.readFile(bakPath, 'utf8'));
        const total = (content.receitas?.length || 0) + (content.despesas?.length || 0);
        return [{
            id: `bak-${userId}`,
            motivo: 'local_auto_backup',
            totalTransacoes: total,
            data: stat.mtime.toISOString()
        }];
    } catch (_) {
        return [];
    }
};

const criarBackupManualUsuario = async (userId) => {
    const filePath = getUserDataFile(userId);
    const bakPath = getUserBackupFile(userId);
    const content = await fs.readFile(filePath, 'utf8');
    await fs.writeFile(bakPath, content, 'utf8');
    return true;
};

const restaurarBackupUsuario = async (userId) => {
    const filePath = getUserDataFile(userId);
    const bakPath = getUserBackupFile(userId);
    const bakContent = await fs.readFile(bakPath, 'utf8');
    const parsed = JSON.parse(bakContent);
    await fs.writeFile(filePath, JSON.stringify(parsed, null, 2), 'utf8');
    const total = (parsed.receitas?.length || 0) + (parsed.despesas?.length || 0);
    return { restoredCount: total };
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
