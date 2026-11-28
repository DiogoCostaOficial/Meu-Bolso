// src/services/api.js
import axios from 'axios';

// Em produção no Vercel, sempre usar o caminho relativo /api para evitar CORS
// Em desenvolvimento local, pode usar a variável de ambiente ou o fallback
const API_URL = import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getSafeCacheKey = () => {
  try {
    const u = JSON.parse(localStorage.getItem('usuario') || 'null');
    const uid = u?.id || u?.email || 'default';
    return `MEU_BOLSO_SAFE_CACHE_${uid}`;
  } catch (_) {
    return 'MEU_BOLSO_SAFE_CACHE_default';
  }
};

// Estado de proteção contra sobrescrita quando o servidor/DB estiver offline
if (typeof window !== 'undefined' && window.__MEU_BOLSO_WRITE_LOCK === undefined) {
  window.__MEU_BOLSO_WRITE_LOCK = false;
}

// Interceptor para adicionar o token JWT e bloquear escritas destrutivas durante falha de conexão
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const isBulkSave =
      config.method === 'post' &&
      typeof config.url === 'string' &&
      config.url.includes('/user/dados');

    if (isBulkSave && typeof window !== 'undefined' && window.__MEU_BOLSO_WRITE_LOCK) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});
      if (!body.confirmMassDelete) {
        const lockError = new Error(
          'Proteção de Dados Ativa: servidor em sincronização. Seus dados estão protegidos contra sobrescrita.'
        );
        lockError.code = 'WRITE_LOCK_ACTIVE';
        return Promise.reject(lockError);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para lidar com erros 401 e proteger leitura de /user/dados com cache seguro
api.interceptors.response.use(
  (response) => {
    try {
      const isUserDadosGet =
        response.config?.method === 'get' &&
        typeof response.config?.url === 'string' &&
        response.config.url.includes('/user/dados');

      if (isUserDadosGet && response.data && (response.data.sucesso || response.data.success)) {
        if (typeof window !== 'undefined') {
          window.__MEU_BOLSO_WRITE_LOCK = false;
        }
        const payload = response.data.dados || response.data.data;
        if (payload && typeof payload === 'object') {
          localStorage.setItem(
            getSafeCacheKey(),
            JSON.stringify({
              timestamp: new Date().toISOString(),
              dados: payload
            })
          );
        }
      }
    } catch (_) {
      // ignore storage quota errors
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Sessão expirada ou token inválido. Redirecionando para login...');
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');

      const path = window.location.pathname;
      if (!path.includes('/login') && !path.includes('/cadastro')) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Fail-Safe em GET /user/dados: ativa bloqueio de escrita e retorna último snapshot íntegro do usuário
    const isUserDadosGet =
      error.config?.method === 'get' &&
      typeof error.config?.url === 'string' &&
      error.config.url.includes('/user/dados');

    if (isUserDadosGet) {
      if (typeof window !== 'undefined') {
        window.__MEU_BOLSO_WRITE_LOCK = true;
      }
      try {
        const cachedRaw = localStorage.getItem(getSafeCacheKey());
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && cached.dados) {
            console.warn('🛡️ [Proteção de Dados] Usando snapshot seguro em modo somente-leitura até reconexão do banco.');
            return Promise.resolve({
              status: 200,
              data: {
                success: true,
                sucesso: true,
                fromSafeCache: true,
                cachedAt: cached.timestamp,
                data: cached.dados,
                dados: cached.dados
              }
            });
          }
        }
      } catch (_) {
        // ignore cache parse error
      }
    }

    return Promise.reject(error);
  }
);

// Função auxiliar para lidar com respostas da API
const handleResponse = (response) => {
  const d = response && response.data ? response.data : {};
  const ok = typeof d.success !== 'undefined' ? d.success : d.sucesso;
  if (ok) {
    const msg = d.message ?? d.mensagem ?? '';
    const payload = d.data ?? d.dados ?? d;
    return { success: true, message: msg, data: payload, sucesso: true, mensagem: msg, dados: payload };
  }
  const errMsg = d.message ?? d.mensagem ?? 'Erro desconhecido na API';
  throw new Error(errMsg);
};

// Função auxiliar para lidar com erros da API
const handleError = (error) => {
  const data = error && error.response && error.response.data ? error.response.data : null;
  const msg = data ? (data.message ?? data.mensagem) : null;
  if (msg) throw new Error(msg);
  if (error && error.message) throw new Error(error.message);
  throw new Error('Erro de rede ou servidor indisponível.');
};

// Exportação padrão para compatibilidade com componentes antigos
export default api;

// -----------------------------------------------------------------------------
// SERVIÇOS DE AUTENTICAÇÃO
// -----------------------------------------------------------------------------
export const authService = {
  async login(credenciais) {
    try {
      const response = await api.post('/auth/login', credenciais);
      const data = handleResponse(response);
      localStorage.setItem('token', data.dados.token);
      localStorage.setItem('usuario', JSON.stringify(data.dados.usuario));
      return data;
    } catch (error) {
      return handleError(error);
    }
  },

  async register(dados) {
    try {
      const response = await api.post('/auth/register', dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async loginGoogle(tokenGoogle) {
    try {
      const response = await api.post('/auth/google', { tokenGoogle });
      const data = handleResponse(response);
      localStorage.setItem('token', data.dados.token);
      localStorage.setItem('usuario', JSON.stringify(data.dados.usuario));
      return data;
    } catch (error) {
      return handleError(error);
    }
  },

  async alterarSenha(senhaAtual, novaSenha) {
    try {
      const response = await api.post('/auth/alterar-senha', { senhaAtual, novaSenha });
      const data = handleResponse(response);
      // Se a senha foi alterada com sucesso e era primeiro acesso, atualiza o localStorage
      const usuario = JSON.parse(localStorage.getItem('usuario'));
      if (usuario && usuario.primeiroAcesso) {
        usuario.primeiroAcesso = false;
        localStorage.setItem('usuario', JSON.stringify(usuario));
      }
      return data;
    } catch (error) {
      return handleError(error);
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },

  isAuthenticated() {
    const token = localStorage.getItem('token');
    return !!token;
  },

  getUsuario() {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  },

  async verificarToken() {
    try {
      const response = await api.get('/auth/verificar-token');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
};

// -----------------------------------------------------------------------------
// SERVIÇOS DE ADMIN
// -----------------------------------------------------------------------------
export const adminService = {
  async listarUsuarios() {
    try {
      const response = await api.get('/admin/usuarios');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async criarUsuario(dados) {
    try {
      const response = await api.post('/admin/usuarios', dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async alternarStatusUsuario(id, status) {
    try {
      const response = await api.patch(`/admin/usuarios/${id}/status`, { status });
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async obterFeedbacks() {
    try {
      const response = await api.get('/admin/feedbacks');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async adicionarFeedback(dados) {
    try {
      const response = await api.post('/admin/feedbacks', dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async obterBacklogPM() {
    try {
      const response = await api.get('/admin/backlog');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async adicionarBacklogPM(dados) {
    try {
      const response = await api.post('/admin/backlog', dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async atualizarBacklogPM(id, dados) {
    try {
      const response = await api.put(`/admin/backlog/${id}`, dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async buscarUsuario(id) {
    try {
      const response = await api.get(`/admin/usuarios/${id}`);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async atualizarUsuario(id, dados) {
    try {
      const response = await api.put(`/admin/usuarios/${id}`, dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  async deletarUsuario(id) {
    try {
      const response = await api.delete(`/admin/usuarios/${id}`);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  // Alias para compatibilidade com o Painel Admin antigo
  async excluirUsuario(id) {
    return adminService.deletarUsuario(id);
  },

  async contarUsuariosAtivos() {
    try {
      const response = await api.get('/admin/usuarios/ativos');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },

  // NOVO MÉTODO: Obter estatísticas para o Painel Admin
  async obterEstatisticas() {
    try {
      const response = await api.get('/admin/estatisticas'); // Este endpoint deve existir no backend
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
};

// -----------------------------------------------------------------------------
// SERVIÇOS DE DADOS (Exemplo: Receitas, Despesas, Orçamento)
// -----------------------------------------------------------------------------
export const lgpdService = {
  async status() {
    try {
      return handleResponse(await api.get('/user/lgpd/status'));
    } catch (error) {
      return handleError(error);
    }
  },
  async aceitar() {
    try {
      return handleResponse(await api.post('/user/lgpd/aceite', { aceite: true }));
    } catch (error) {
      return handleError(error);
    }
  },
  async definirConsentimento(finalidade, concedido) {
    try {
      return handleResponse(await api.post('/user/lgpd/consentimento', { finalidade, concedido }));
    } catch (error) {
      return handleError(error);
    }
  },
  async baixarMeusDados() {
    try {
      const response = await api.get('/user/lgpd/meus-dados', { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meus-dados-meu-bolso.json';
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      return false;
    }
  }
};

export const userService = {
  async excluirConta(confirmacao = 'EXCLUIR') {
    try {
      const response = await api.delete('/user/conta', { data: { confirmacao } });
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  async obterPerfil() {
    try {
      const response = await api.get('/user/perfil');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  async atualizarPerfil(dados) {
    try {
      const response = await api.put('/user/perfil', dados);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  async uploadAvatar(arquivo) {
    try {
      const formData = new FormData();
      formData.append('avatar', arquivo);

      const response = await api.post('/user/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  async obterDados() {
      try {
        const response = await api.get('/user/dados');
        return handleResponse(response);
      } catch (error) {
        return handleError(error);
      }
    },
    async salvarDados(dados) {
      try {
        const response = await api.post('/user/dados', dados);
        return handleResponse(response);
      } catch (error) {
        return handleError(error);
      }
    },
    async adicionarTransacao(transacao) {
      try {
        const response = await api.post('/user/transactions', transacao);
        return handleResponse(response);
      } catch (error) {
        return handleError(error);
      }
    },
    async atualizarTransacao(id, transacao) {
      try {
        const response = await api.put(`/user/transactions/${id}`, transacao);
        return handleResponse(response);
      } catch (error) {
        return handleError(error);
      }
    },
    async deletarTransacao(id) {
      try {
        const response = await api.delete(`/user/transactions/${id}`);
        return handleResponse(response);
      } catch (error) {
        return handleError(error);
      }
    }
};

export const dataService = {
  // Exemplo de como você pode adicionar serviços para suas receitas/despesas
  async getReceitas() {
    try {
      const response = await api.get('/receitas');
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  async addReceita(receita) {
    try {
      const response = await api.post('/receitas', receita);
      return handleResponse(response);
    } catch (error) {
      return handleError(error);
    }
  },
  // ... outros métodos para despesas, orçamentos, etc.
};
