import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, DollarSign, Calendar, Tag, FileText, TrendingUp, Filter, X, ChevronUp, ChevronDown, Check, XCircle, GraduationCap, ArrowUpDown, ArrowLeftRight, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import useDebouncedSave from '../hooks/useDebouncedSave';
import SaveIndicator from '../components/SaveIndicator';
import TransferenciaInternaModal from '../components/TransferenciaInternaModal';
import { toast } from 'sonner';
import { useEdu } from '../contexts/EduContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useLevel } from '../contexts/LevelContext';
import { useLanguage } from '../contexts/LanguageContext';
import CurrencySelector from '../components/CurrencySelector';

const isCarryoverDuplicado = (desc = '') => /reserva\s+m[eê]s\s+anterior/i.test(String(desc).trim());
const isResgateReserva = (desc = '') => /retirad[ao]\s+(da\s+)?reserva/i.test(String(desc).trim());

const Receitas = () => {
  const { currentLevel } = useLevel();
  const isIniciante = currentLevel === 'iniciante';
  const { showLesson } = useEdu();
  const { t } = useLanguage();
  const { formatCurrency: formatarMoeda } = useCurrency();
  const [receitas, setReceitas] = useState([]);
  const [transferencias, setTransferencias] = useState([]);
  const [mostrarModalTransferencia, setMostrarModalTransferencia] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [filtrosMinimizados, setFiltrosMinimizados] = useState(false);
  // NOVO: Estados para edição inline
  const [editingItemId, setEditingItemId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'data', direction: 'desc' });
  const [inlineEditForm, setInlineEditForm] = useState({
    categoria: '',
    subcategoria: '',
    somarNoOrcamento: true
  });
  const [novaReceita, setNovaReceita] = useState({
    descricao: '',
    valor: '',
    data: new Date().toISOString().split('T')[0],
    categoria: 'Receita Principal', // Categoria padrão
    subcategoria: '',
    observacoes: '',
    recorrente: false,
    somarNoOrcamento: true,
    competenciaMesSeguinte: false
  });
  const [quantidadeTitulos, setQuantidadeTitulos] = useState(1);
  const [filtros, setFiltros] = useState({
    categoria: '',
    subcategoria: '',
    mes: String(new Date().getMonth() + 1).padStart(2, '0'),
    ano: String(new Date().getFullYear()),
    dataInicio: '',
    dataFim: '',
    descricao: ''
  });
  const categorias = [
    'Receita Principal',
    'Outras Receitas'
  ];
  const subcategorias = {
    'Receita Principal': ['Salário Principal', 'Vale Salário', 'Vale Refeição', '13º Salário', 'PLR', 'Outros'],
    'Outras Receitas': ['Freelance', 'Venda de itens', 'Outros']
  };
  const meses = [
    { valor: '01', nome: 'Janeiro' },
    { valor: '02', nome: 'Fevereiro' },
    { valor: '03', nome: 'Março' },
    { valor: '04', nome: 'Abril' },
    { valor: '05', nome: 'Maio' },
    { valor: '06', nome: 'Junho' },
    { valor: '07', nome: 'Julho' },
    { valor: '08', nome: 'Agosto' },
    { valor: '09', nome: 'Setembro' },
    { valor: '10', nome: 'Outubro' },
    { valor: '11', nome: 'Novembro' },
    { valor: '12', nome: 'Dezembro' }
  ];
  const gerarListaAnos = () => {
    const anoAtual = new Date().getFullYear();
    const anos = [];
    for (let i = anoAtual - 5; i <= anoAtual + 2; i++) {
      anos.push(i.toString());
    }
    return anos;
  };
  useEffect(() => {
    carregarReceitas();
  }, []);
  const carregarReceitas = async () => {
    try {
      const response = await api.get('/user/dados');
      const userData = response.data.dados || {};
      const receitasData = Array.isArray(userData.receitas) ? userData.receitas : [];
      const transfData = Array.isArray(userData.transferencias) ? userData.transferencias : [];

      setReceitas(receitasData);
      setTransferencias(transfData);
      console.log('✅ Receitas carregadas:', receitasData.length);
    } catch (error) {
      console.error('❌ Erro ao carregar receitas:', error);
      setReceitas([]);
    }
  };

  const handleSaveTransferencias = async (novaLista) => {
    await api.post('/user/dados', { transferencias: novaLista });
    setTransferencias(novaLista);
  };

  const lancamentosDuplicadosDetectados = React.useMemo(() => {
    return (receitas || []).filter(r => isCarryoverDuplicado(r.descricao) || isResgateReserva(r.descricao));
  }, [receitas]);

  const handleExcluirDuplicadosDefinitivo = async () => {
    if (!window.confirm(
      `Encontrados ${lancamentosDuplicadosDetectados.length} lançamento(s) de "Reserva Mês Anterior / Retirada Reserva" nas Receitas.\n\nDeseja excluir esses registros duplicados para deixar seu histórico 100% limpo?`
    )) return;
    const limpas = receitas.filter(r => !isCarryoverDuplicado(r.descricao) && !isResgateReserva(r.descricao));
    setReceitas(limpas);
    await saveImmediately(limpas);
    toast.success('Lançamentos duplicados excluídos com sucesso!');
  };

  const calcularMesSeguinte = (dataYmd) => {
    if (!dataYmd) return null;
    const [ano, mes] = String(dataYmd).split('-');
    let a = parseInt(ano, 10);
    let m = parseInt(mes, 10) + 1;
    if (m > 12) {
      m = 1;
      a++;
    }
    return `${a}-${String(m).padStart(2, '0')}`;
  };

  const salvarReceitas = async (novasReceitas) => {
    try {
      // OTIMIZAÇÃO: Enviar apenas as receitas para atualização parcial
      // Não é mais necessário buscar todos os dados do usuário antes

      await api.post('/user/dados', { receitas: novasReceitas });

      setReceitas(novasReceitas);
      console.log('✅ Receitas salvas com sucesso');
    } catch (error) {
      console.error('❌ Erro ao salvar receitas:', error);
      const errorMessage = error.response?.data?.mensagem || error.message || 'Erro desconhecido';

      // Relançar o erro para o hook capturar
      throw new Error(`Erro ao salvar receita: ${errorMessage}`);
    }
  };

  // Hook de debounce para salvamento otimizado
  const {
    debouncedSave,
    saveImmediately,
    isSaving,
    saveStatus,
    lastSaved
  } = useDebouncedSave(salvarReceitas, 1000); // Aguarda 1 segundo antes de salvar
  const adicionarReceita = (e) => {
    e.preventDefault();

    if (!novaReceita.descricao || !novaReceita.valor || !novaReceita.categoria) {
      alert('Por favor, preencha todos os campos obrigatórios (Descrição, Valor e Categoria).');
      return;
    }
    const valorNumerico = parseFloat(novaReceita.valor);
    if (isNaN(valorNumerico) || valorNumerico <= 0) {
      alert('Por favor, insira um valor válido maior que zero.');
      return;
    }

    const qtd = parseInt(quantidadeTitulos);
    if (isNaN(qtd) || qtd <= 0) {
      alert('Por favor, insira uma quantidade válida de títulos.');
      return;
    }

    let receitasAtualizadas = [...receitas];

    if (editando) {
      // Modo edição: atualiza apenas a receita existente
      const receitaParaSalvar = {
        ...novaReceita,
        id: editando.id,
        valor: valorNumerico,
        somarNoOrcamento: novaReceita.somarNoOrcamento !== undefined ? novaReceita.somarNoOrcamento : true,
        competenciaMes: novaReceita.competenciaMesSeguinte ? calcularMesSeguinte(novaReceita.data) : null
      };
      receitasAtualizadas = receitas.map(r =>
        r.id === editando.id ? receitaParaSalvar : r
      );
      setEditando(null);
    } else {
      // Modo criação: cria múltiplas receitas com datas incrementadas
      const timestamp = Date.now();
      const dataInicial = new Date(novaReceita.data + 'T00:00:00');
      const novasReceitas = [];

      for (let i = 0; i < qtd; i++) {
        const dataReceita = new Date(dataInicial);
        dataReceita.setMonth(dataReceita.getMonth() + i);
        const dataYmd = dataReceita.toISOString().split('T')[0];

        novasReceitas.push({
          ...novaReceita,
          id: String(timestamp + i),
          valor: valorNumerico,
          data: dataYmd,
          somarNoOrcamento: novaReceita.somarNoOrcamento !== undefined ? novaReceita.somarNoOrcamento : true,
          competenciaMes: novaReceita.competenciaMesSeguinte ? calcularMesSeguinte(dataYmd) : null
        });
      }

      receitasAtualizadas = [...receitas, ...novasReceitas];
    }

    // Atualizar estado local imediatamente para feedback visual instantâneo
    setReceitas(receitasAtualizadas);
    
    // Usar debounce para salvamento otimizado no servidor
    debouncedSave(receitasAtualizadas);
    resetarFormulario();
  };
  // NOVO: Iniciar edição inline
  const iniciarEdicaoInline = (receita) => {
    setEditingItemId(receita.id);
    setInlineEditForm({
      descricao: receita.descricao,
      valor: receita.valor,
      categoria: receita.categoria,
      subcategoria: receita.subcategoria || '',
      somarNoOrcamento: receita.somarNoOrcamento !== undefined ? receita.somarNoOrcamento : true
    });
    setMostrarFormulario(false);
  };
  // NOVO: Handle inline change
  const handleInlineChange = (e) => {
    const { name, value } = e.target;
    setInlineEditForm(prev => {
      const newState = { ...prev, [name]: value };
      if (name === 'categoria') {
        // Ao mudar categoria, resetar subcategoria se não for válida
        const availableSubs = subcategorias[value] || [];
        newState.subcategoria = availableSubs.length > 0 ? availableSubs[0] : '';
      }
      return newState;
    });
  };
  // NOVO: Salvar edição inline
  const handleInlineSave = (id) => {
    const valorNumerico = parseFloat(inlineEditForm.valor);
    if (isNaN(valorNumerico) || valorNumerico <= 0) {
      alert('Por favor, insira um valor válido maior que zero.');
      return;
    }
    const updatedReceitas = receitas.map(r =>
      r.id === id ? {
        ...r,
        ...inlineEditForm,
        valor: valorNumerico
      } : r
    );

    // Atualizar estado local imediatamente para feedback visual instantâneo
    setReceitas(updatedReceitas);

    // Usar debounce para edição inline
    debouncedSave(updatedReceitas);
    setEditingItemId(null);
    setInlineEditForm({ descricao: '', valor: '', categoria: '', subcategoria: '', somarNoOrcamento: true });
  };
  // NOVO: Cancelar edição inline
  const handleInlineCancel = () => {
    setEditingItemId(null);
    setInlineEditForm({ descricao: '', valor: '', categoria: '', subcategoria: '', somarNoOrcamento: true });
  };
  const excluirReceita = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta receita?')) {
      const receitasAtualizadas = receitas.filter(r => r.id !== id);

      // Atualizar estado local imediatamente para feedback visual instantâneo
      setReceitas(receitasAtualizadas);

      // Usar salvamento imediato para exclusões (ação crítica)
      saveImmediately(receitasAtualizadas);
      setEditingItemId(null);
    }
  };
  const resetarFormulario = () => {
    setNovaReceita({
      descricao: '',
      valor: '',
      data: new Date().toISOString().split('T')[0],
      categoria: 'Receita Principal',
      subcategoria: '',
      observacoes: '',
      recorrente: false,
      somarNoOrcamento: true,
      competenciaMesSeguinte: false
    });
    setQuantidadeTitulos(1);
    setMostrarFormulario(false);
    setEditando(null);
  };
  const limparFiltros = () => {
    setFiltros({
      categoria: '',
      subcategoria: '',
      mes: '',
      ano: '',
      dataInicio: '',
      dataFim: '',
      descricao: ''
    });
  };

  const extrairAnoMesDia = (dataStr) => {
    if (!dataStr) return { ano: '', mes: '', dia: '', ymd: '' };
    const str = String(dataStr).trim();
    if (str.includes('-')) {
      const cleanDate = str.split('T')[0];
      const parts = cleanDate.split('-');
      if (parts.length >= 3 && parts[0].length === 4) {
        return {
          ano: parts[0],
          mes: parts[1].padStart(2, '0'),
          dia: parts[2].padStart(2, '0'),
          ymd: `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
        };
      }
    }
    if (str.includes('/')) {
      const parts = str.split(' ')[0].split('/');
      if (parts.length >= 3) {
        if (parts[2].length === 4) {
          return {
            ano: parts[2],
            mes: parts[1].padStart(2, '0'),
            dia: parts[0].padStart(2, '0'),
            ymd: `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
          };
        }
      }
    }
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const ano = d.getFullYear().toString();
      const mes = String(d.getMonth() + 1).padStart(2, '0');
      const dia = String(d.getDate()).padStart(2, '0');
      return { ano, mes, dia, ymd: `${ano}-${mes}-${dia}` };
    }
    return { ano: '', mes: '', dia: '', ymd: '' };
  };

  const extrairValorNumerico = (val) => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (!val) return 0;
    const clean = String(val)
      .replace(/[R$\s]/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  };

  const formatarData = (data) => {
    return new Date(data + 'T00:00:00').toLocaleDateString('pt-BR');
  };

  const receitasFiltradas = receitas.filter(receita => {
    if (filtros.categoria && receita.categoria !== filtros.categoria) return false;
    if (filtros.subcategoria && receita.subcategoria !== filtros.subcategoria) return false;

    const { ano, mes, ymd } = extrairAnoMesDia(receita.data);
    let compAno = ano;
    let compMes = mes;
    if (receita.competenciaMes && /^\d{4}-\d{2}$/.test(receita.competenciaMes)) {
      const parts = receita.competenciaMes.split('-');
      compAno = parts[0];
      compMes = parts[1];
    }

    // Filtro por Mês (considera competência ou data de caixa)
    if (filtros.mes && mes !== filtros.mes && compMes !== filtros.mes) return false;

    // Filtro por Ano (considera competência ou data de caixa)
    if (filtros.ano && ano !== filtros.ano && compAno !== filtros.ano) return false;

    // Filtro por intervalo de datas (quando não estiver filtrando por mês específico)
    if (!filtros.mes) {
      if (filtros.dataInicio && ymd && ymd < filtros.dataInicio) return false;
      if (filtros.dataFim && ymd && ymd > filtros.dataFim) return false;
    }

    if (filtros.descricao && !String(receita.descricao || '').toLowerCase().includes(filtros.descricao.toLowerCase())) {
      return false;
    }

    return true;
  });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedReceitas = React.useMemo(() => {
    let sortableItems = [...receitasFiltradas];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'valor') {
          aValue = extrairValorNumerico(aValue);
          bValue = extrairValorNumerico(bValue);
        } else {
          if (typeof aValue === 'string') aValue = aValue.toLowerCase();
          if (typeof bValue === 'string') bValue = bValue.toLowerCase();
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [receitasFiltradas, sortConfig]);

  // Total de receitas: preserva 100% do que foi lançado pelo usuário (só ignora se o usuário desmarcou somarNoOrcamento)
  const totalReceitas = React.useMemo(() => {
    return receitasFiltradas
      .filter(r => r.somarNoOrcamento !== false)
      .reduce((acc, r) => acc + extrairValorNumerico(r.valor), 0);
  }, [receitasFiltradas]);

  const categoriasAtivas = React.useMemo(() => {
    return [...new Set(receitasFiltradas.map(r => r.categoria).filter(Boolean))].length;
  }, [receitasFiltradas]);

  const subcategoriasAtivas = React.useMemo(() => {
    return [...new Set(receitasFiltradas.map(r => r.subcategoria).filter(Boolean))].length;
  }, [receitasFiltradas]);
  return (
    <div className="space-y-6 bg-transparent min-h-screen transition-colors duration-300">
      {/* Header — mobile-first */}
      <div className="flex flex-col gap-3 md:flex-row md:justify-between md:items-start">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {isIniciante ? 'Entrou (Receitas)' : 'Receitas'}
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1 text-sm md:text-base">
            {isIniciante ? 'Registre aqui todo dinheiro novo que entrou no seu bolso.' : 'Gerencie suas entradas reais e separe transferências entre contas.'}
          </p>
        </div>
        <div className="flex items-start gap-2.5 flex-wrap">
          <CurrencySelector />
          <button
            onClick={() => setMostrarModalTransferencia(true)}
            className="h-11 px-4 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full shadow-md transition flex items-center justify-center gap-2 font-medium text-sm"
            title="Transferir entre Conta Corrente e Reserva sem inflar sua renda"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Transferir Conta ⇄ Reserva
          </button>
          <button
            onClick={() => {
              setMostrarFormulario(!mostrarFormulario);
              setEditingItemId(null);
            }}
            className="h-11 px-5 bg-green-600 text-white rounded-full shadow-md hover:bg-green-700 transition flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            {mostrarFormulario ? 'Cancelar' : 'Nova Receita'}
          </button>
        </div>
      </div>

      {/* Aviso Consultivo (preserva 100% dos lançamentos para o usuário decidir se deseja editar) */}
      {lancamentosDuplicadosDetectados.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <span className="font-bold">Seus dados estão 100% preservados:</span> Você possui{' '}
              <span className="font-bold">{lancamentosDuplicadosDetectados.length} lançamento(s)</span> com descrição{' '}
              <span className="underline">&quot;Reserva Mês Anterior&quot; / &quot;Retirada Reserva&quot;</span>. Eles foram mantidos exatamente como você lançou para que você decida se quer editá-los ou usar o recurso de Transferência Interna.
            </div>
          </div>
        </div>
      )}

      {/* Formulário de Nova Receita */}
      {mostrarFormulario && (
        <div className="bg-custom-card p-5 md:p-8 rounded-custom shadow-custom border border-custom-color transition-custom animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-xl md:text-2xl font-bold text-custom-main mb-5 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-custom-gold" />
            {editando ? 'Editar Receita' : 'Nova Receita'}
          </h2>
          <form onSubmit={adicionarReceita} className="space-y-5">
            {/* Grid: 1 col mobile, 2 col sm, máx 2 col por vez */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="lg:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  <FileText className="inline w-4 h-4 mr-1" />
                  Descrição *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  style={{ fontSize: '16px' }}
                  placeholder="Ex: Salário, Venda, Freelance..."
                  value={novaReceita.descricao}
                  onChange={(e) => setNovaReceita({ ...novaReceita, descricao: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  <DollarSign className="inline w-4 h-4 mr-1" />
                  Valor *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  style={{ fontSize: '16px' }}
                  value={novaReceita.valor}
                  onChange={(e) => setNovaReceita({ ...novaReceita, valor: e.target.value })}
                  required
                />
              </div>
              {!editando && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    <Calendar className="inline w-4 h-4 mr-1" />
                    Quantidade de Títulos *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    placeholder="Ex: 6 (para 6 meses)"
                    className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    style={{ fontSize: '16px' }}
                    value={quantidadeTitulos}
                    onChange={(e) => setQuantidadeTitulos(e.target.value)}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Serão criados {quantidadeTitulos} título(s) com datas mensais consecutivas
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  <Calendar className="inline w-4 h-4 mr-1" />
                  Data *
                </label>
                <input
                  type="date"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  style={{ fontSize: '16px' }}
                  value={novaReceita.data}
                  onChange={(e) => setNovaReceita({ ...novaReceita, data: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  <Tag className="inline w-4 h-4 mr-1" />
                  Categoria *
                </label>
                <select
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  value={novaReceita.categoria}
                  onChange={(e) => setNovaReceita({ ...novaReceita, categoria: e.target.value, subcategoria: '' })}
                  required
                >
                  <option value="">Selecione uma categoria</option>
                  {categorias.map((cat, index) => (
                    <option key={index} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                  <Tag className="inline w-4 h-4 mr-1" />
                  Subcategoria
                </label>
                <select
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors disabled:opacity-50"
                  value={novaReceita.subcategoria}
                  onChange={(e) => setNovaReceita({ ...novaReceita, subcategoria: e.target.value })}
                  disabled={!novaReceita.categoria}
                >
                  <option value="">Selecione uma subcategoria (opcional)</option>
                  {novaReceita.categoria && subcategorias[novaReceita.categoria]?.map((sub, index) => (
                    <option key={index} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                Observações (Opcional)
              </label>
              <textarea
                placeholder="Adicione detalhes adicionais sobre a receita..."
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                rows="3"
                value={novaReceita.observacoes}
                onChange={(e) => setNovaReceita({ ...novaReceita, observacoes: e.target.value })}
              />
            </div>
            <div className="space-y-2.5 bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-200 dark:border-slate-700/60">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="recorrente"
                  className="w-4 h-4 text-green-600 dark:text-green-500 border-gray-300 dark:border-slate-700 rounded focus:ring-green-500"
                  checked={novaReceita.recorrente}
                  onChange={(e) => setNovaReceita({ ...novaReceita, recorrente: e.target.checked })}
                />
                <label htmlFor="recorrente" className="ml-2 text-sm text-gray-700 dark:text-slate-300">
                  Receita recorrente (mensal)
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="competenciaMesSeguinte"
                  className="w-4 h-4 text-cyan-600 dark:text-cyan-500 border-gray-300 dark:border-slate-700 rounded focus:ring-cyan-500"
                  checked={Boolean(novaReceita.competenciaMesSeguinte)}
                  onChange={(e) => setNovaReceita({ ...novaReceita, competenciaMesSeguinte: e.target.checked })}
                />
                <label htmlFor="competenciaMesSeguinte" className="ml-2 text-sm text-gray-700 dark:text-slate-300 font-medium">
                  📅 Competência do Mês Seguinte <span className="text-xs text-gray-500 dark:text-slate-400">(Ex: Adiantamento Salarial do dia 20 usado para pagar contas do próximo mês)</span>
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="somarNoOrcamento"
                  className="w-4 h-4 text-green-600 dark:text-green-500 border-gray-300 dark:border-slate-700 rounded focus:ring-green-500"
                  checked={novaReceita.somarNoOrcamento}
                  onChange={(e) => setNovaReceita({ ...novaReceita, somarNoOrcamento: e.target.checked })}
                />
                <label htmlFor="somarNoOrcamento" className="ml-2 text-sm text-gray-700 dark:text-slate-300 font-bold">
                  Somar ao Orçamento e Relatórios (Desmarque se for apenas saldo anterior ou transferência)
                </label>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={resetarFormulario}
                className="flex-1 px-6 py-3 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
              >
                {editando ? 'Atualizar Receita' : 'Adicionar Receita'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-custom-card p-6 rounded-custom shadow-custom border border-custom-color transition-custom">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-custom-main flex items-center gap-2">
            <Filter className="w-5 h-5 text-custom-gold" />
            Filtros
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={limparFiltros}
              className="px-4 py-2 text-sm bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 transition flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Limpar Filtros
            </button>
            <button
              onClick={() => setFiltrosMinimizados(!filtrosMinimizados)}
              className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition"
              title={filtrosMinimizados ? "Expandir Filtros" : "Minimizar Filtros"}
            >
              {filtrosMinimizados ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronUp className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
        {!filtrosMinimizados && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-custom-main">
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Categoria</label>
              <select
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.categoria}
                onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value, subcategoria: '' })}
              >
                <option value="" className="dark:bg-slate-900">Todas as categorias</option>
                {categorias.map((cat, index) => (
                  <option key={index} value={cat} className="dark:bg-slate-900">{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Subcategoria</label>
              <select
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900 disabled:opacity-50"
                value={filtros.subcategoria}
                onChange={(e) => setFiltros({ ...filtros, subcategoria: e.target.value })}
                disabled={!filtros.categoria}
              >
                <option value="" className="dark:bg-slate-900">Todas as subcategorias</option>
                {filtros.categoria && subcategorias[filtros.categoria]?.map((sub, index) => (
                  <option key={index} value={sub} className="dark:bg-slate-900">{sub}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Mês</label>
              <select
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.mes}
                onChange={(e) => setFiltros({ ...filtros, mes: e.target.value })}
              >
                <option value="" className="dark:bg-slate-900">{t('Selecione o mês')}</option>
                {meses.map(mes => (
                  <option key={mes.valor} value={mes.valor} className="dark:bg-slate-900">{t(mes.nome)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Ano</label>
              <select
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.ano}
                onChange={(e) => setFiltros({ ...filtros, ano: e.target.value })}
              >
                <option value="" className="dark:bg-slate-900">{t('Todos os Anos')}</option>
                {gerarListaAnos().map(ano => (
                  <option key={ano} value={ano} className="dark:bg-slate-900">{ano}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Data Início</label>
              <input
                type="date"
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.dataInicio}
                onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Data Fim</label>
              <input
                type="date"
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.dataFim}
                onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-custom-main opacity-90 mb-2">Descrição</label>
              <input
                type="text"
                placeholder="Buscar..."
                className="w-full px-4 py-2 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                value={filtros.descricao}
                onChange={(e) => setFiltros({ ...filtros, descricao: e.target.value })}
              />
            </div>
          </div>
        )}
      </div>

      {/* Cards de Resumo — 3 colunas compactas em mobile */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl shadow p-3 md:p-6 border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs md:text-sm font-medium text-gray-600 dark:text-slate-400">Total</h3>
            <TrendingUp className="w-4 h-4 md:w-6 md:h-6 text-green-600" />
          </div>
          <p className="text-lg md:text-3xl font-bold text-green-600 truncate">{formatarMoeda(totalReceitas)}</p>
          <p className="text-xs text-gray-500 mt-1">{receitasFiltradas.length} receita(s)</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl shadow p-3 md:p-6 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs md:text-sm font-medium text-gray-600 dark:text-slate-400">Categorias</h3>
            <Tag className="w-4 h-4 md:w-6 md:h-6 text-blue-600" />
          </div>
          <p className="text-lg md:text-3xl font-bold text-blue-600">{categoriasAtivas}</p>
          <p className="text-xs text-gray-500 mt-1">ativas</p>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl shadow p-3 md:p-6 border border-indigo-200 dark:border-indigo-800">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xs md:text-sm font-medium text-gray-600 dark:text-slate-400">Subcategorias</h3>
            <Tag className="w-4 h-4 md:w-6 md:h-6 text-indigo-600" />
          </div>
          <p className="text-lg md:text-3xl font-bold text-indigo-600">{subcategoriasAtivas}</p>
          <p className="text-xs text-gray-500 mt-1">ativas</p>
        </div>
      </div>

      {/* Lista — Tabela desktop + Cards mobile */}
      <div className="bg-custom-card rounded-custom shadow-custom overflow-hidden border border-custom-color transition-custom">
        {/* TABELA — apenas desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors group" onClick={() => handleSort('data')}>
                  <div className="flex items-center gap-1">{t('Data')} {sortConfig.key === 'data' ? (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />) : <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30" />}</div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 group" onClick={() => handleSort('descricao')}>
                  <div className="flex items-center gap-1">{t('Descrição')} {sortConfig.key === 'descricao' ? (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />) : <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30" />}</div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 group" onClick={() => handleSort('categoria')}>
                  <div className="flex items-center gap-1">{t('Categoria')} {sortConfig.key === 'categoria' ? (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />) : <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30" />}</div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('Subcategoria')}</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 group" onClick={() => handleSort('valor')}>
                  <div className="flex items-center justify-end gap-1">{t('Valor')} {sortConfig.key === 'valor' ? (sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />) : <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30" />}</div>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <div className="flex items-center justify-center gap-1">{t('Ações')}</div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-700">
              {receitasFiltradas.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <DollarSign className="w-16 h-16 mb-4 opacity-50" />
                    <p className="text-lg font-medium">{t('Nenhuma receita encontrada')}</p>
                    <p className="text-sm mt-2">{receitas.length === 0 ? t('Clique em "Nova Receita" para começar') : t('Tente ajustar os filtros')}</p>
                    {receitas.length > 0 && (
                      <div className="mt-4 inline-flex flex-col items-center gap-2 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:text-amber-200">
                        <p className="text-xs font-semibold">
                          Você possui {receitas.length} receita(s) salva(s) em outros meses/filtros.
                        </p>
                        <button
                          type="button"
                          onClick={limparFiltros}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow transition cursor-pointer"
                        >
                          Exibir Todas as {receitas.length} Receitas (Limpar Filtros)
                        </button>
                      </div>
                    )}
                  </div>
                </td></tr>
              ) : (
                sortedReceitas.map((receita) => (
                  <tr key={receita.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{formatarData(receita.data)}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {editingItemId === receita.id ? (
                        <><input type="text" name="descricao" value={inlineEditForm.descricao} onChange={handleInlineChange} className="w-full px-2 py-1 border border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-green-500 focus:outline-none dark:bg-slate-800 dark:text-white" style={{ fontSize: '16px' }} />
                          <label className="flex items-center cursor-pointer text-xs mt-2">
                            <input type="checkbox" name="somarNoOrcamento" checked={inlineEditForm.somarNoOrcamento} onChange={(e) => setInlineEditForm(prev => ({ ...prev, somarNoOrcamento: e.target.checked }))} className="form-checkbox h-3 w-3 text-green-600 rounded mr-1" />
                            <span className="text-gray-700 dark:text-slate-300 font-bold">{t('Somar ao Orçamento')}</span>
                          </label></>
                      ) : (
                        <div>
                          <div className="flex items-center gap-2 flex-wrap font-medium text-gray-900 dark:text-white">
                            <span data-no-translate="true">{receita.descricao}</span>
                            {receita.recorrente && <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded-full font-semibold">{t('Recorrente')}</span>}
                            {receita.competenciaMes && <span className="px-2 py-0.5 text-[10px] bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 rounded-full font-bold border border-cyan-300 dark:border-cyan-800">{t('Competência')}: {receita.competenciaMes.split('-').reverse().join('/')}</span>}
                            {(isCarryoverDuplicado(receita.descricao) || isResgateReserva(receita.descricao)) ? (
                              <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold rounded uppercase border border-amber-300 dark:border-amber-800">{t('Saldo Anterior / Transferência (Não soma na Renda)')}</span>
                            ) : (
                              receita.somarNoOrcamento === false && <span className="px-2 py-0.5 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 text-[10px] font-bold rounded uppercase border border-gray-200 dark:border-slate-600">{t('Fora da Renda do Mês')}</span>
                            )}
                          </div>
                          {receita.observacoes && (
                            <p className="text-xs text-gray-500 mt-1" data-no-translate="true">{receita.observacoes}</p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-300">
                      {editingItemId === receita.id ? (
                        <select name="categoria" value={inlineEditForm.categoria} onChange={handleInlineChange} className="w-full px-2 py-1 border border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-green-500 dark:bg-slate-800 dark:text-white">
                          {categorias.map((cat, i) => <option key={i} value={cat}>{t(cat)}</option>)}
                        </select>
                      ) : t(receita.categoria)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-slate-300">
                      {editingItemId === receita.id ? (
                        <select name="subcategoria" value={inlineEditForm.subcategoria} onChange={handleInlineChange} className="w-full px-2 py-1 border border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-green-500 dark:bg-slate-800 dark:text-white">
                          <option value="">{t('Selecione')}</option>
                          {subcategorias[inlineEditForm.categoria]?.map((sub, i) => <option key={i} value={sub}>{t(sub)}</option>)}
                        </select>
                      ) : (receita.subcategoria ? t(receita.subcategoria) : '-')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-green-600 dark:text-green-400">
                      {editingItemId === receita.id ? (
                        <input type="number" name="valor" value={inlineEditForm.valor} onChange={handleInlineChange} step="0.01" min="0.01" className="w-full px-2 py-1 border border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-green-500 text-right dark:bg-slate-800 dark:text-white" style={{ fontSize: '16px' }} />
                      ) : formatarMoeda(receita.valor)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      {editingItemId === receita.id ? (
                        <div className="flex items-center justify-center gap-3">
                          <button onClick={() => handleInlineSave(receita.id)} className="text-green-600 hover:text-green-900 transition" title={t('Salvar')}><Check className="w-5 h-5" /></button>
                          <button onClick={handleInlineCancel} className="text-gray-600 hover:text-gray-900 transition" title={t('Cancelar')}><XCircle className="w-5 h-5" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-3">
                          <button onClick={() => iniciarEdicaoInline(receita)} className="text-blue-600 hover:text-blue-900 transition" title={t('Editar')}><Edit className="w-5 h-5" /></button>
                          <button onClick={() => excluirReceita(receita.id)} className="text-red-600 hover:text-red-900 transition" title={t('Excluir')}><Trash2 className="w-5 h-5" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* CARDS — apenas mobile */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-700">
          {receitasFiltradas.length === 0 ? (
            <div className="py-12 text-center">
              <DollarSign className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">{t('Nenhuma receita encontrada')}</p>
              <p className="text-sm text-gray-400 mt-1">{receitas.length === 0 ? t('Toque em "Nova Receita" para começar') : t('Tente ajustar os filtros')}</p>
            </div>
          ) : (
            sortedReceitas.map((receita) => (
              <div key={receita.id} className="p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                {editingItemId === receita.id ? (
                  <div className="space-y-3">
                    <input type="text" name="descricao" value={inlineEditForm.descricao} onChange={handleInlineChange} className="w-full px-3 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-slate-800 dark:text-white" placeholder={t('Descrição')} style={{ fontSize: '16px' }} />
                    <input type="number" name="valor" value={inlineEditForm.valor} onChange={handleInlineChange} step="0.01" min="0.01" className="w-full px-3 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-slate-800 dark:text-white" placeholder={t('Valor')} style={{ fontSize: '16px' }} />
                    <select name="categoria" value={inlineEditForm.categoria} onChange={handleInlineChange} className="w-full px-3 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-slate-800 dark:text-white" style={{ fontSize: '16px' }}>
                      {categorias.map((cat, i) => <option key={i} value={cat}>{t(cat)}</option>)}
                    </select>
                    <div className="flex gap-3">
                      <button onClick={() => handleInlineSave(receita.id)} className="flex-1 py-3 bg-green-600 text-white rounded-lg font-semibold flex items-center justify-center gap-2"><Check className="w-4 h-4" /> {t('Salvar')}</button>
                      <button onClick={handleInlineCancel} className="flex-1 py-3 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 rounded-lg font-semibold flex items-center justify-center gap-2"><XCircle className="w-4 h-4" /> {t('Cancelar')}</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900 dark:text-white" data-no-translate="true">{receita.descricao}</span>
                        {receita.recorrente && <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full">{t('Recorrente')}</span>}
                      </div>
                      {receita.observacoes && (
                        <p className="text-xs text-gray-500 mt-1" data-no-translate="true">{receita.observacoes}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500 dark:text-slate-400">{formatarData(receita.data)}</span>
                        <span className="text-xs text-gray-500 dark:text-slate-400">{t(receita.categoria)}</span>
                        {receita.subcategoria && <span className="text-xs text-gray-400">{t(receita.subcategoria)}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="text-lg font-bold text-green-600 dark:text-green-400">{formatarMoeda(receita.valor)}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => iniciarEdicaoInline(receita)} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition" title={t('Editar')}><Edit className="w-4 h-4" /></button>
                        <button onClick={() => excluirReceita(receita.id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition" title={t('Excluir')}><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de Transferência Interna entre Contas / Reserva */}
      <TransferenciaInternaModal
        isOpen={mostrarModalTransferencia}
        onClose={() => setMostrarModalTransferencia(false)}
        transferencias={transferencias}
        onSaveTransferencias={handleSaveTransferencias}
        formatarMoeda={formatarMoeda}
        duplicadosDetectados={lancamentosDuplicadosDetectados}
        onLimparDuplicados={handleExcluirDuplicadosDefinitivo}
      />

      {/* Indicador de salvamento */}
      <SaveIndicator
        isSaving={isSaving}
        saveStatus={saveStatus}
        lastSaved={lastSaved}
      />
    </div>
  );
};

export default Receitas;
