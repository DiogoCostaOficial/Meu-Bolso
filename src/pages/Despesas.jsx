import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLevel } from '../contexts/LevelContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Trash2,
  Edit2,
  Plus,
  CreditCard,
  Calendar,
  Tag,
  DollarSign,
  AlertCircle, // Reutilizado para 'pendente'
  Check,
  Layers,
  Filter,
  XCircle,
  ChevronUp,
  ChevronDown,
  Search,
  CheckCircle, // Novo ícone para 'pago'
  TrendingDown, // Adicionado para o card de despesas
  GraduationCap,
  ArrowUpDown, // Import for sorting
  Download
} from 'lucide-react';
import api from '../services/api';
import { removeDuplicates } from '../utils/arrayUtils';
import useDebouncedSave from '../hooks/useDebouncedSave';
import SaveIndicator from '../components/SaveIndicator';
import { useEdu } from '../contexts/EduContext';
import { useCurrency } from '../contexts/CurrencyContext';
import CurrencySelector from '../components/CurrencySelector';
import FieldHelpTooltip from '../components/FieldHelpTooltip';

// Categorias padrão com cores e metas iniciais (Princípio 50-20-20-0-10)
const categoriasDefault = [
  {
    nome: 'Despesas Fixas',
    cor: '#EF4444',
    tipoMeta: 'percentual',
    valorMeta: 50,
    subcategorias: ['Moradia', 'Mercado', 'Saúde', 'Carro', 'Transporte', 'Bichos', 'Diversos Fixos']
  },
  {
    nome: 'Lazer',
    cor: '#3B82F6',
    tipoMeta: 'percentual',
    valorMeta: 20,
    subcategorias: ['Junkie Food', 'Assinaturas', 'Rolês e Passeios', 'Datas especiais', 'Presentes', 'Diversos Lazer']
  },
  {
    nome: 'Educação',
    cor: '#10B981',
    tipoMeta: 'percentual',
    valorMeta: 20,
    subcategorias: ['Cursos', 'Livros', 'Workshops', 'Material Escolar', 'Faculdade', 'Idiomas', 'Pós-graduação', 'Diversos Educação']
  },
  {
    nome: 'Investimentos',
    cor: '#8B5CF6',
    tipoMeta: 'percentual',
    valorMeta: 0,
    subcategorias: ['Investimentos BR', 'Investimentos US', 'Cripto', 'Diversos Investimentos']
  },
  {
    nome: 'Reserva de Emergência',
    cor: '#F59E0B',
    tipoMeta: 'percentual',
    valorMeta: 10,
    subcategorias: ['Fundo de Emergência', 'Fundo de Oportunidade', 'Diversos Reserva']
  },
  {
    nome: 'Viagens',
    cor: '#0EA5E9',
    tipoMeta: 'valor',
    valorMeta: null,
    subcategorias: [
      'Passagens e Deslocamento',
      'Hospedagem',
      'Alimentação em Viagem',
      'Passeios e Ingressos',
      'Documentação e Seguros',
      'Compras e Lembranças',
      'Câmbio e Taxas',
      'Imprevistos e Emergências'
    ]
  }
];

// Lista de meses em português
const mesesDoAno = [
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

const Despesas = () => {
  const { currentLevel } = useLevel();
  const isIniciante = currentLevel === 'iniciante';
  const { showLesson } = useEdu();
  const { t } = useLanguage();
  const { formatCurrency: formatarMoeda } = useCurrency();
  const [despesas, setDespesas] = useState([]);
  const [cartoes, setCartoes] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [categorias, setCategorias] = useState(categoriasDefault); // Inicializa com as categorias padrão
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroSubcategoria, setFiltroSubcategoria] = useState('');
  const [filtroDataInicio, setFiltroDataInicio] = useState('');
  const [filtroDataFim, setFiltroDataFim] = useState('');
  const [filtroDescricao, setFiltroDescricao] = useState('');
  const [filtroMes, setFiltroMes] = useState(String(new Date().getMonth() + 1).padStart(2, '0'));
  const [filtroAno, setFiltroAno] = useState(String(new Date().getFullYear()));
  const [filtroStatus, setFiltroStatus] = useState(''); // Estado para o filtro de status
  const [isCategoriasMinimized, setIsCategoriasMinimized] = useState(false); // Não usado no código atual, mas mantido
  const [isFiltrosMinimized, setIsFiltrosMinimized] = useState(false);
  const [isSubcategoriasMinimized, setIsSubcategoriasMinimized] = useState(false); // Não usado no código atual, mas mantido
  const [isFormMinimized, setIsFormMinimized] = useState(false);
  const [isListaMinimized, setIsListaMinimized] = useState(false);
  const [selectedDespesas, setSelectedDespesas] = useState([]);
  const [mostrarBulkEditForm, setMostrarBulkEditForm] = useState(false);
  const [bulkEditForm, setBulkEditForm] = useState({
    descricao: '',
    categoria: '',
    subcategoria: '',
    statusPagamento: '' // Campo para edição em massa de status
  });
  const [editingItemId, setEditingItemId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'data', direction: 'desc' });
  const [inlineEditForm, setInlineEditForm] = useState({
    descricao: '',
    valor: '',
    categoria: '',
    subcategoria: '',
    observacoes: '', // Campo de observações para edição inline
    dataVencimento: '', // Campo de data de vencimento para edição inline
    dataCompra: '', // Campo de data da compra para edição inline
    dataLancamento: '', // Campo de data de lançamento para edição inline
    somarNoOrcamento: true, // Campo para definir se soma no orçamento
    cartao: '',
    cartaoId: ''
  });
  // Modal para escolher o mês de inserção quando Mês de Vencimento !== Mês de Lançamento
  const [modalEscolhaMes, setModalEscolhaMes] = useState(null);
  // Modal para perguntar ao editar uma parcela se deseja alterar apenas ela ou também as demais parcelas
  const [modalEdicaoParcela, setModalEdicaoParcela] = useState(null);

  // Função para obter as subcategorias disponíveis para uma dada categoria (Baseada no estado atual)
  const getAvailableSubcategories = (categoryName) => {
    const cat = categorias.find(c => c.nome === categoryName);
    return cat ? cat.subcategorias || [] : [];
  };

  // Lista de todas as subcategorias para filtros (Baseada no estado atual)
  const allSubcategories = [...new Set(categorias.flatMap(c => c.subcategorias || []))].sort();

  // Define os valores iniciais padrão para o formulário
  const initialDefaultCategory = categoriasDefault[0].nome;
  const initialDefaultSubcategories = categoriasDefault[0].subcategorias;
  const initialDefaultSubcategory = initialDefaultSubcategories.length > 0 ? initialDefaultSubcategories[0] : '';
  const [formulario, setFormulario] = useState({
    descricao: '',
    valor: '',
    data: new Date().toISOString().split('T')[0],
    dataLancamento: new Date().toISOString().split('T')[0], // Data original de lançamento
    categoria: initialDefaultCategory,
    subcategoria: initialDefaultSubcategory,
    observacoes: '',
    parcelado: false,
    numeroParcelas: 1,
    statusPagamento: 'pendente', // Status inicial para novas despesas
    dataVencimento: '', // Campo para data de vencimento
    dataCompra: '', // Campo para data da compra
    somarNoOrcamento: true, // Padrão: somar ao orçamento
    cartao: '',
    cartaoId: ''
  });

  // Gera lista de anos (últimos 5 anos + próximos 2 anos)
  const gerarListaAnos = () => {
    const anoAtual = new Date().getFullYear();
    const anos = [];
    for (let i = anoAtual - 5; i <= anoAtual + 2; i++) {
      anos.push(i.toString());
    }
    return anos;
  };

  useEffect(() => {
    carregarDespesas();
    carregarCategorias();
  }, []);

  // NOVO useEffect para resetar filtroSubcategoria quando filtroCategoria muda
  useEffect(() => {
    // Quando a categoria do filtro muda, resetamos a subcategoria do filtro
    // para garantir que as opções exibidas sejam consistentes com a nova categoria.
    setFiltroSubcategoria('');
  }, [filtroCategoria]);

  // Carrega categorias do backend ou usa as padrão
  const carregarCategorias = async () => {
    try {
      const response = await api.get('/user/dados');
      if (response.data && response.data.dados && Array.isArray(response.data.dados.categorias) && response.data.dados.categorias.length > 0) {
        const ordenadas = [...response.data.dados.categorias].sort((a, b) => (a.ordem ?? 9999) - (b.ordem ?? 9999));
        let categoriasUnicas = removeDuplicates(ordenadas, 'nome');
        const temViagens = categoriasUnicas.some(c => (c.nome || '').toLowerCase() === 'viagens');
        if (!temViagens) {
          const catViagens = categoriasDefault.find(c => c.nome === 'Viagens');
          if (catViagens) categoriasUnicas.push(catViagens);
        }
        setCategorias(categoriasUnicas);
      } else {
        // Se não houver categorias no backend, usa as padrão
        setCategorias(categoriasDefault);
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      // Em caso de erro, garante que as categorias padrão sejam usadas
      setCategorias(categoriasDefault);
    }
  };

  const carregarDespesas = async () => {
    try {
      const response = await api.get('/user/dados');
      const userData = response.data.dados || {};
      const despesasData = userData.despesas || [];

      const cartoesFormatados = Array.isArray(userData.cartoes)
        ? userData.cartoes.map(c => ({
            ...c,
            diaVencimento: c.diaVencimento ?? c.valores?._diaVencimento ?? ''
          }))
        : [];
      const jaTemDinheiro = cartoesFormatados.some(
        c => String(c.nome || '').trim().toLowerCase() === 'dinheiro'
      );
      if (!jaTemDinheiro) {
        cartoesFormatados.unshift({
          id: 'forma-fixa-dinheiro',
          nome: 'Dinheiro',
          diaVencimento: '',
          tipoForma: 'avista',
          fixo: true
        });
      }
      setCartoes(cartoesFormatados);

      // Preserva 100% dos dados já lançados pelo usuário sem mutações automáticas
      const despesasComDefaults = despesasData.map(d => ({
        ...d,
        statusPagamento: d.statusPagamento || d.status_pagamento || 'pendente',
        observacoes: d.observacoes || d.observacao || '',
        dataVencimento: d.dataVencimento || '',
        dataCompra: d.dataCompra || '',
        dataLancamento: d.dataLancamento || d.data,
        somarNoOrcamento: d.somarNoOrcamento !== undefined ? d.somarNoOrcamento : true,
        cartao: d.cartao || '',
        cartaoId: d.cartaoId || d.cartao_id || '',
        mesFatura: d.mesFatura || d.mes_fatura || '',
        data: d.data
      }));
      setDespesas(despesasComDefaults);
    } catch (error) {
      console.error('Erro ao carregar despesas:', error);
      setDespesas([]);
    }
  };

  const salvarDespesas = async (novasDespesas, options = {}) => {
    try {
      // OTIMIZAÇÃO: Enviar apenas as despesas para atualização parcial
      const payload = { despesas: novasDespesas };
      if (options.confirmMassDelete || (Array.isArray(novasDespesas) && novasDespesas.length <= 1)) {
        payload.confirmMassDelete = Boolean(options.confirmMassDelete);
      }

      await api.post('/user/dados', payload);

      setDespesas(novasDespesas);
      console.log('✅ Despesas salvas com sucesso');
    } catch (error) {
      console.error('❌ Erro ao salvar despesas:', error);
      const errorMessage = error.response?.data?.mensagem || error.message || 'Erro desconhecido';

      // Relançar o erro para o hook capturar
      throw new Error(`Erro ao salvar despesa: ${errorMessage}`);
    }
  };

  // Hook de debounce para salvamento otimizado
  const {
    debouncedSave,
    saveImmediately,
    isSaving,
    saveStatus,
    lastSaved
  } = useDebouncedSave(salvarDespesas, 1000); // Aguarda 1 segundo antes de salvar

  // Calcula automaticamente a Data de Vencimento (YYYY-MM-DD) a partir do Dia de Vencimento configurado no cartão
  const calcularDataVencimentoPorCartao = (nomeCartao, dataReferenciaStr) => {
    if (!nomeCartao) return '';
    const cartaoObj = cartoes.find(c => c.nome === nomeCartao || c.id === nomeCartao);
    if (!cartaoObj) return '';
    const diaVenc = parseInt(cartaoObj.diaVencimento ?? cartaoObj.valores?._diaVencimento, 10);
    if (!diaVenc || isNaN(diaVenc) || diaVenc < 1 || diaVenc > 31) return '';

    const refStr = dataReferenciaStr || new Date().toISOString().split('T')[0];
    const partes = refStr.split('T')[0].split('-');
    let ano = parseInt(partes[0], 10) || new Date().getFullYear();
    let mes = (parseInt(partes[1], 10) || (new Date().getMonth() + 1)) + 1; // Fatura do mês seguinte (Regra A1)
    if (mes > 12) {
      mes = 1;
      ano += 1;
    }
    const ultimoDiaMes = new Date(ano, mes, 0).getDate();
    const diaFinal = Math.min(diaVenc, ultimoDiaMes);
    return `${ano}-${String(mes).padStart(2, '0')}-${String(diaFinal).padStart(2, '0')}`;
  };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setFormulario(prev => {
      const newState = { ...prev };
      if (name === 'parcelado') {
        newState[name] = checked;
        if (!checked) {
          newState.numeroParcelas = 1; // Reseta o número de parcelas se desmarcar
        }
      } else if (name === 'numeroParcelas') {
        newState[name] = parseInt(value, 10) || 1; // Garante que seja um número e mínimo 1
      } else {
        newState[name] = value;
      }
      // Se a categoria mudar, atualiza a subcategoria para a primeira disponível da nova categoria
      if (name === 'categoria') {
        const availableSubs = getAvailableSubcategories(value);
        newState.subcategoria =
          availableSubs.length > 0 ? availableSubs[0] : '';
      }
      // Quando o usuário seleciona um cartão (ou altera a data com cartão selecionado), preenche automaticamente Data de Vencimento (opcional)
      if (name === 'cartao') {
        const cartaoObj = cartoes.find(c => c.nome === value || c.id === value);
        const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));
        const dataVencAuto = calcularDataVencimentoPorCartao(value, newState.dataCompra || newState.data);
        newState.dataVencimento = dataVencAuto || '';
        // Se o cartão for sem dia fixo (ex: PIX, Débito, Ticket), define status de pagamento automaticamente como "pago"
        if (value && cartaoObj && !temDiaFixo) {
          newState.statusPagamento = 'pago';
        }
      } else if ((name === 'data' || name === 'dataCompra') && newState.cartao) {
        const dataVencAuto = calcularDataVencimentoPorCartao(newState.cartao, newState.dataCompra || newState.data);
        if (dataVencAuto) {
          newState.dataVencimento = dataVencAuto;
        } else {
          const cartaoObj = cartoes.find(c => c.nome === newState.cartao || c.id === newState.cartao);
          const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));
          if (!temDiaFixo) {
            newState.dataVencimento = '';
          }
        }
      }
      return newState;
    });
  };

  // Calcula o valor de cada parcela para exibição no formulário
  const calcularValorParcela = () => {
    const valor = parseFloat(formulario.valor);
    const numParcelas = parseInt(formulario.numeroParcelas, 10);
    if (formulario.parcelado && !isNaN(valor) && valor > 0 && numParcelas > 0) {
      return valor / numParcelas;
    }
    return 0;
  };

  const handleCheckboxChange = e => {
    const { name, checked } = e.target;
    setFormulario(prev => ({ ...prev, [name]: checked }));
  };

  // Função para adicionar meses a uma data (usada para parcelamento)
  const adicionarMeses = (dataString, meses) => {
    const data = new Date(dataString + 'T00:00:00');
    data.setMonth(data.getMonth() + meses);
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  // Identifica se uma despesa faz parte de um parcelamento e localiza suas parcelas irmãs
  const regexSufixoParcela = /^(.*?)\s*\((?:Parcela|Prestação|Installment|Cuota|Rata|分期|Échéance|Rate)\s+(\d+)\/(\d+)\)$/i;

  const obterInfoParcelamento = (despesaAlvo, listaCompleta = despesas) => {
    if (!despesaAlvo) return { ehParcela: false, baseDescricao: '', parcelaNumero: 1, totalParcelas: 1, irmas: [] };
    const desc = String(despesaAlvo.descricao || '').trim();
    const match = desc.match(regexSufixoParcela);
    const baseDescricao = match ? match[1].trim() : desc;
    const parcelaNumero = match ? parseInt(match[2], 10) : (parseInt(despesaAlvo.parcelaNumero, 10) || 1);
    const totalParcelas = match ? parseInt(match[3], 10) : (parseInt(despesaAlvo.numeroParcelas, 10) || 1);

    if (!match && (!despesaAlvo.parcelado || totalParcelas <= 1)) {
      return { ehParcela: false, baseDescricao, parcelaNumero: 1, totalParcelas: 1, irmas: [] };
    }

    const irmas = [];
    for (const d of listaCompleta) {
      if (d.id === despesaAlvo.id) continue;
      if (despesaAlvo.grupoParcelamentoId && d.grupoParcelamentoId && d.grupoParcelamentoId === despesaAlvo.grupoParcelamentoId) {
        const mIrma = String(d.descricao || '').trim().match(regexSufixoParcela);
        const numIrma = mIrma ? parseInt(mIrma[2], 10) : (parseInt(d.parcelaNumero, 10) || 1);
        irmas.push({ ...d, parcelaNumero: numIrma });
        continue;
      }
      const mIrma = String(d.descricao || '').trim().match(regexSufixoParcela);
      if (mIrma) {
        const baseIrma = mIrma[1].trim();
        const numIrma = parseInt(mIrma[2], 10);
        const totIrma = parseInt(mIrma[3], 10);
        if (baseIrma.toLowerCase() === baseDescricao.toLowerCase() && totIrma === totalParcelas) {
          irmas.push({ ...d, parcelaNumero: numIrma });
        }
      }
    }

    return {
      ehParcela: irmas.length > 0,
      baseDescricao,
      parcelaNumero,
      totalParcelas,
      irmas
    };
  };

  // Processa a criação da despesa após confirmação do mês (ou diretamente quando no mesmo mês)
  const processarCriacaoDespesa = (modoMesEscolhido = 'lancamento') => {
    const cartaoSelecionado = cartoes.find(c => c.nome === formulario.cartao || c.id === formulario.cartaoId);
    const cartaoNome = cartaoSelecionado ? cartaoSelecionado.nome : (formulario.cartao || '');
    const cartaoId = cartaoSelecionado ? cartaoSelecionado.id : '';
    const temDiaFixo = Boolean(
      cartaoSelecionado &&
      (cartaoSelecionado.diaVencimento || cartaoSelecionado.valores?._diaVencimento)
    );

    const dataLancOriginal = formulario.dataLancamento || formulario.data;
    let dataVencBase = formulario.dataVencimento || '';
    if (!dataVencBase && cartaoNome && temDiaFixo) {
      const dataRef = formulario.dataCompra || dataLancOriginal;
      dataVencBase = calcularDataVencimentoPorCartao(cartaoNome, dataRef) || adicionarMeses(dataRef, 1);
    }

    const usarMesVencimento = (modoMesEscolhido === 'vencimento' && Boolean(dataVencBase));
    const grupoId = String(Date.now());
    let novasDespesas = [];

    if (formulario.parcelado) {
      const valorPorParcela = parseFloat(formulario.valor) / formulario.numeroParcelas;
      for (let i = 0; i < formulario.numeroParcelas; i++) {
        const dataParcelaLanc = adicionarMeses(dataLancOriginal, i);
        const dataVencParcela = dataVencBase ? adicionarMeses(dataVencBase, i) : '';
        const dataEfetiva = usarMesVencimento ? (dataVencParcela || dataParcelaLanc) : dataParcelaLanc;
        const mesFaturaParcela = (cartaoNome && temDiaFixo) ? dataEfetiva.slice(0, 7) : '';

        const novaDespesa = {
          id: String(Date.now() + i),
          grupoParcelamentoId: grupoId,
          parcelaNumero: i + 1,
          alocacaoMes: usarMesVencimento ? 'vencimento' : 'lancamento',
          descricao: `${formulario.descricao} (Parcela ${i + 1}/${formulario.numeroParcelas})`,
          valor: valorPorParcela,
          data: dataEfetiva, // Define em qual mês/fatura o título é alocado
          dataLancamento: dataVencParcela ? dataLancOriginal : dataParcelaLanc, // Mantém a data original de lançamento (como compra no cartão)
          categoria: formulario.categoria,
          subcategoria: formulario.subcategoria,
          observacoes: formulario.observacoes,
          parcelado: formulario.parcelado,
          numeroParcelas: formulario.numeroParcelas,
          statusPagamento: (cartaoNome && !temDiaFixo) ? 'pago' : (formulario.statusPagamento || 'pendente'),
          dataVencimento: dataVencParcela,
          dataCompra: formulario.dataCompra || '',
          somarNoOrcamento: formulario.somarNoOrcamento,
          cartao: cartaoNome,
          cartaoId: cartaoId,
          mesFatura: mesFaturaParcela
        };
        novasDespesas.push(novaDespesa);
      }
    } else {
      const dataEfetiva = usarMesVencimento ? (dataVencBase || dataLancOriginal) : dataLancOriginal;
      const mesFaturaFinal = (cartaoNome && temDiaFixo) ? dataEfetiva.slice(0, 7) : '';

      const novaDespesa = {
        id: String(Date.now()),
        alocacaoMes: usarMesVencimento ? 'vencimento' : 'lancamento',
        descricao: formulario.descricao,
        valor: parseFloat(formulario.valor),
        data: dataEfetiva, // Define o mês/fatura escolhido pelo usuário
        dataLancamento: dataLancOriginal, // Preserva sempre a data de lançamento
        categoria: formulario.categoria,
        subcategoria: formulario.subcategoria,
        observacoes: formulario.observacoes,
        parcelado: formulario.parcelado,
        numeroParcelas: formulario.numeroParcelas,
        statusPagamento: (cartaoNome && !temDiaFixo) ? 'pago' : (formulario.statusPagamento || 'pendente'),
        dataVencimento: dataVencBase,
        dataCompra: formulario.dataCompra || '',
        somarNoOrcamento: formulario.somarNoOrcamento,
        cartao: cartaoNome,
        cartaoId: cartaoId,
        mesFatura: mesFaturaFinal
      };
      novasDespesas.push(novaDespesa);
    }

    const listaAtualizada = [...despesas, ...novasDespesas];
    setDespesas(listaAtualizada);
    debouncedSave(listaAtualizada);

    // Navega automaticamente para o mês escolhido da fatura/título
    if (novasDespesas.length > 0) {
      const { ano: anoAlvo, mes: mesAlvo } = extrairAnoMesDia(novasDespesas[0].data);
      if (mesAlvo) setFiltroMes(mesAlvo);
      if (anoAlvo) setFiltroAno(anoAlvo);
    }

    setModalEscolhaMes(null);
    resetarFormulario();
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (
      !formulario.descricao ||
      !formulario.valor ||
      !formulario.categoria ||
      !formulario.subcategoria
    ) {
      alert(t('Preencha a descrição, valor, categoria e subcategoria!'));
      return;
    }

    const cartaoSelecionado = cartoes.find(c => c.nome === formulario.cartao || c.id === formulario.cartaoId);
    const cartaoNome = cartaoSelecionado ? cartaoSelecionado.nome : (formulario.cartao || '');
    const temDiaFixo = Boolean(
      cartaoSelecionado &&
      (cartaoSelecionado.diaVencimento || cartaoSelecionado.valores?._diaVencimento)
    );

    const dataLancOriginal = formulario.dataLancamento || formulario.data;
    let dataVencBase = formulario.dataVencimento || '';
    if (!dataVencBase && cartaoNome && temDiaFixo) {
      const dataRef = formulario.dataCompra || dataLancOriginal;
      dataVencBase = calcularDataVencimentoPorCartao(cartaoNome, dataRef) || adicionarMeses(dataRef, 1);
    }

    // Se a data de vencimento não for no mesmo mês da data de lançamento, pergunta em qual mês o título deve ser inserido
    if (dataVencBase && dataLancOriginal && dataVencBase.slice(0, 7) !== dataLancOriginal.slice(0, 7)) {
      setModalEscolhaMes({
        origem: 'novo',
        dataLancamento: dataLancOriginal,
        dataVencimento: dataVencBase
      });
      return;
    }

    processarCriacaoDespesa('lancamento');
  };

  const resetarFormulario = () => {
    const defaultCategory = categorias.length > 0 ? categorias[0].nome : 'Despesas Fixas';
    const defaultSubcategories = getAvailableSubcategories(defaultCategory);
    setFormulario({
      descricao: '',
      valor: '',
      data: new Date().toISOString().split('T')[0],
      categoria: defaultCategory,
      subcategoria:
        defaultSubcategories.length > 0 ? defaultSubcategories[0] : '',
      observacoes: '',
      parcelado: false,
      numeroParcelas: 1,
      statusPagamento: 'pendente', // Resetar status para padrão
      dataVencimento: '', // Resetar data de vencimento
      dataCompra: '', // Resetar data da compra
      dataLancamento: new Date().toISOString().split('T')[0], // Resetar data de lançamento
      somarNoOrcamento: true, // Resetar para padrão
      cartao: '',
      cartaoId: ''
    });
    setEditando(null);
    setMostrarFormulario(false);
    setIsFormMinimized(false);
  };

  const iniciarEdicaoInline = despesa => {
    setEditingItemId(despesa.id);
    setInlineEditForm({
      descricao: despesa.descricao,
      valor: despesa.valor,
      categoria: despesa.categoria,
      subcategoria: despesa.subcategoria,
      observacoes: despesa.observacoes, // Preencher observações
      dataVencimento: despesa.dataVencimento, // Preencher data de vencimento
      dataCompra: despesa.dataCompra || '', // Preencher data da compra
      dataLancamento: despesa.dataLancamento || despesa.data, // Preencher data de lançamento
      somarNoOrcamento: despesa.somarNoOrcamento !== undefined ? despesa.somarNoOrcamento : true,
      parcelado: despesa.parcelado || false,
      numeroParcelas: despesa.numeroParcelas || 1,
      cartao: despesa.cartao || '',
      cartaoId: despesa.cartaoId || ''
    });
    setMostrarFormulario(false);
    setMostrarBulkEditForm(false);
  };

  const handleInlineChange = e => {
    const { name, value, type, checked } = e.target;
    setInlineEditForm(prev => {
      const val = type === 'checkbox' ? checked : value;
      const newState = { ...prev, [name]: val };
      if (name === 'categoria') {
        const availableSubs = getAvailableSubcategories(value);
        newState.subcategoria =
          availableSubs.length > 0 ? availableSubs[0] : '';
      }
      if (name === 'cartao') {
        const cartaoObj = cartoes.find(c => c.nome === value || c.id === value);
        const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));
        const dataVencAuto = calcularDataVencimentoPorCartao(value, newState.dataCompra || newState.dataLancamento);
        newState.dataVencimento = dataVencAuto || '';
        if (value && cartaoObj && !temDiaFixo) {
          newState.statusPagamento = 'pago';
        }
      }
      return newState;
    });
  };

  // Executa a gravação da edição inline (com suporte a escopo 'unica' ou 'todas' as parcelas e escolha de mês)
  const executarSalvamentoInline = (id, escopoParcelas = 'unica', modoMesEscolhido = 'lancamento') => {
    const valorNumerico = parseFloat(inlineEditForm.valor);
    let updatedDespesas = [...despesas];
    const index = updatedDespesas.findIndex(d => d.id === id);
    if (index === -1) return;

    const originalDespesa = updatedDespesas[index];
    const infoParcela = obterInfoParcelamento(originalDespesa, updatedDespesas);
    const dataLanc = inlineEditForm.dataLancamento || originalDespesa.dataLancamento || originalDespesa.data;
    const dataVenc = inlineEditForm.dataVencimento || '';
    const usarMesVencimento = (modoMesEscolhido === 'vencimento' && Boolean(dataVenc));
    let dataAlvoNavegacao = '';

    // Se o usuário converteu uma despesa avulsa em parcelada durante a edição
    if (inlineEditForm.parcelado && inlineEditForm.numeroParcelas > 1 && !originalDespesa.parcelado) {
      const numParcelas = parseInt(inlineEditForm.numeroParcelas, 10);
      const valorPorParcela = parseFloat((valorNumerico / numParcelas).toFixed(2));
      const grupoId = String(Date.now());
      const cartaoNome = inlineEditForm.cartao !== undefined ? inlineEditForm.cartao : (originalDespesa.cartao || '');
      const cartaoObj = cartoes.find(c => c.nome === cartaoNome || c.id === cartaoNome);
      const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));

      updatedDespesas = updatedDespesas.filter(d => d.id !== id);

      for (let i = 0; i < numParcelas; i++) {
        const dataParcelaLanc = adicionarMeses(dataLanc, i);
        const dataVencParcela = dataVenc ? adicionarMeses(dataVenc, i) : '';
        const dataEfetiva = usarMesVencimento ? (dataVencParcela || dataParcelaLanc) : dataParcelaLanc;
        if (i === 0) dataAlvoNavegacao = dataEfetiva;

        const novaDespesa = {
          id: String(Date.now() + i),
          grupoParcelamentoId: grupoId,
          parcelaNumero: i + 1,
          alocacaoMes: usarMesVencimento ? 'vencimento' : 'lancamento',
          descricao: `${inlineEditForm.descricao} (Parcela ${i + 1}/${numParcelas})`,
          valor: valorPorParcela,
          data: dataEfetiva,
          dataLancamento: dataVencParcela ? dataLanc : dataParcelaLanc,
          categoria: inlineEditForm.categoria,
          subcategoria: inlineEditForm.subcategoria,
          observacoes: inlineEditForm.observacoes,
          parcelado: true,
          numeroParcelas: numParcelas,
          statusPagamento: originalDespesa.statusPagamento || 'pendente',
          dataVencimento: dataVencParcela,
          dataCompra: inlineEditForm.dataCompra || '',
          somarNoOrcamento: inlineEditForm.somarNoOrcamento,
          cartao: cartaoNome,
          cartaoId: cartaoObj?.id || '',
          mesFatura: (cartaoNome && temDiaFixo) ? dataEfetiva.slice(0, 7) : ''
        };
        updatedDespesas.push(novaDespesa);
      }
    } else {
      const cartaoNome = inlineEditForm.cartao !== undefined ? inlineEditForm.cartao : (originalDespesa.cartao || '');
      const cartaoObj = cartoes.find(c => c.nome === cartaoNome || c.id === cartaoNome);
      const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));
      const statusPagamentoFinal = (cartaoNome && !temDiaFixo)
        ? 'pago'
        : (inlineEditForm.statusPagamento || originalDespesa.statusPagamento || 'pendente');

      const novaBaseDescricao = String(inlineEditForm.descricao || '')
        .replace(regexSufixoParcela, '$1')
        .trim();

      const irmasMap = new Map(infoParcela.irmas.map(ir => [ir.id, ir.parcelaNumero]));

      updatedDespesas = updatedDespesas.map(d => {
        if (d.id === id) {
          const dataEfetiva = usarMesVencimento ? (dataVenc || dataLanc) : dataLanc;
          dataAlvoNavegacao = dataEfetiva;
          const mesFatura = (cartaoNome && temDiaFixo) ? dataEfetiva.slice(0, 7) : '';
          const descricaoFinal = infoParcela.ehParcela
            ? `${novaBaseDescricao} (Parcela ${infoParcela.parcelaNumero}/${infoParcela.totalParcelas})`
            : inlineEditForm.descricao;

          return {
            ...d,
            ...inlineEditForm,
            descricao: descricaoFinal,
            alocacaoMes: usarMesVencimento ? 'vencimento' : 'lancamento',
            statusPagamento: statusPagamentoFinal,
            cartao: cartaoNome,
            cartaoId: cartaoObj?.id || '',
            mesFatura,
            data: dataEfetiva,
            dataLancamento: dataLanc,
            dataVencimento: dataVenc,
            valor: valorNumerico
          };
        }

        // Se o usuário escolheu atualizar automaticamente também as outras parcelas
        if (escopoParcelas === 'todas' && infoParcela.ehParcela && irmasMap.has(d.id)) {
          const numIrma = irmasMap.get(d.id);
          const deltaMeses = numIrma - infoParcela.parcelaNumero;
          const irmaDataVenc = dataVenc ? adicionarMeses(dataVenc, deltaMeses) : '';
          const irmaDataParcelaLanc = adicionarMeses(dataLanc, deltaMeses);
          const irmaDataEfetiva = usarMesVencimento ? (irmaDataVenc || irmaDataParcelaLanc) : irmaDataParcelaLanc;
          const irmaDataLancamento = irmaDataVenc ? dataLanc : irmaDataParcelaLanc;
          const irmaMesFatura = (cartaoNome && temDiaFixo) ? irmaDataEfetiva.slice(0, 7) : '';

          return {
            ...d,
            descricao: `${novaBaseDescricao} (Parcela ${numIrma}/${infoParcela.totalParcelas})`,
            valor: valorNumerico,
            categoria: inlineEditForm.categoria,
            subcategoria: inlineEditForm.subcategoria,
            observacoes: inlineEditForm.observacoes,
            somarNoOrcamento: inlineEditForm.somarNoOrcamento,
            cartao: cartaoNome,
            cartaoId: cartaoObj?.id || '',
            dataCompra: inlineEditForm.dataCompra || '',
            dataVencimento: irmaDataVenc,
            dataLancamento: irmaDataLancamento,
            data: irmaDataEfetiva,
            alocacaoMes: usarMesVencimento ? 'vencimento' : 'lancamento',
            mesFatura: irmaMesFatura
          };
        }

        return d;
      });
    }

    setDespesas(updatedDespesas);
    debouncedSave(updatedDespesas);

    if (dataAlvoNavegacao) {
      const { ano: anoAlvo, mes: mesAlvo } = extrairAnoMesDia(dataAlvoNavegacao);
      if (mesAlvo) setFiltroMes(mesAlvo);
      if (anoAlvo) setFiltroAno(anoAlvo);
    }

    setModalEdicaoParcela(null);
    setModalEscolhaMes(null);
    setEditingItemId(null);
    setInlineEditForm({
      descricao: '',
      valor: '',
      categoria: '',
      subcategoria: '',
      observacoes: '',
      dataVencimento: '',
      dataCompra: '',
      dataLancamento: '',
      somarNoOrcamento: true,
      parcelado: false,
      numeroParcelas: 1,
      cartao: '',
      cartaoId: ''
    });
  };

  const handleInlineSave = id => {
    const valorNumerico = parseFloat(inlineEditForm.valor);
    if (isNaN(valorNumerico) || valorNumerico <= 0) {
      alert(t('Por favor, insira um valor válido maior que zero.'));
      return;
    }

    const originalDespesa = despesas.find(d => d.id === id);
    if (!originalDespesa) return;

    const infoParcela = obterInfoParcelamento(originalDespesa, despesas);
    const dataLanc = inlineEditForm.dataLancamento || originalDespesa.dataLancamento || originalDespesa.data;
    const dataVenc = inlineEditForm.dataVencimento || '';
    const mesesDiferentes = Boolean(dataLanc && dataVenc && dataLanc.slice(0, 7) !== dataVenc.slice(0, 7));

    const eraAlocadoVencimento =
      originalDespesa.alocacaoMes === 'vencimento' ||
      Boolean(originalDespesa.dataVencimento && originalDespesa.data && originalDespesa.data.slice(0, 7) === originalDespesa.dataVencimento.slice(0, 7));
    const mudouVencimento = dataVenc !== (originalDespesa.dataVencimento || '');
    const modoMesPadrao = mesesDiferentes && (eraAlocadoVencimento || mudouVencimento) ? 'vencimento' : 'lancamento';

    // 1. Se faz parte de um parcelamento existente com outras parcelas, pergunta se deseja alterar apenas esta ou também as outras
    if (infoParcela.ehParcela) {
      setModalEdicaoParcela({
        id,
        originalDespesa,
        infoParcela,
        mesesDiferentes,
        modoMesEscolhido: modoMesPadrao,
        dataLancamento: dataLanc,
        dataVencimento: dataVenc
      });
      return;
    }

    // 2. Se for despesa individual com mês de vencimento diferente do mês de lançamento, pergunta em qual mês alocar
    const mudouDatas = dataLanc !== (originalDespesa.dataLancamento || originalDespesa.data) || mudouVencimento;
    const converteuParaParcelado = Boolean(inlineEditForm.parcelado && inlineEditForm.numeroParcelas > 1 && !originalDespesa.parcelado);
    if (mesesDiferentes && (mudouDatas || converteuParaParcelado)) {
      setModalEscolhaMes({
        origem: 'inline',
        id,
        dataLancamento: dataLanc,
        dataVencimento: dataVenc
      });
      return;
    }

    executarSalvamentoInline(id, 'unica', modoMesPadrao);
  };

  const handleInlineCancel = () => {
    setEditingItemId(null);
    setInlineEditForm({ descricao: '', valor: '', categoria: '', subcategoria: '', observacoes: '', dataVencimento: '', dataCompra: '', dataLancamento: '', somarNoOrcamento: true, parcelado: false, numeroParcelas: 1 }); // Resetar campos
  };

  const excluirDespesa = id => {
    if (window.confirm(t('Deseja realmente excluir esta despesa?'))) {
      const novasDespesas = despesas.filter(d => d.id !== id);

      // Atualizar estado local imediatamente para feedback visual instantâneo
      setDespesas(novasDespesas);

      // Usar salvamento imediato para exclusões (ação crítica)
      saveImmediately(novasDespesas);
      setSelectedDespesas(prev => prev.filter(dId => dId !== id));
      setEditingItemId(null);
    }
  };

  // Função para alternar o status de pagamento
  const toggleStatusPagamento = (id) => {
    const updatedDespesas = despesas.map(d =>
      d.id === id
        ? { ...d, statusPagamento: d.statusPagamento === 'pago' ? 'pendente' : 'pago' }
        : d
    );

    // Atualizar estado local imediatamente para feedback visual instantâneo
    setDespesas(updatedDespesas);

    // Usar debounce para alteração de status
    debouncedSave(updatedDespesas);
  };


  const formatarData = data => {
    if (!data) return '';
    return new Date(data + 'T00:00:00').toLocaleDateString('pt-BR');
  };

  // Funções utilitárias seguras para data e valor monetário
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

  const obterRotuloMesAno = (dataStr) => {
    const { ano, mes } = extrairAnoMesDia(dataStr);
    if (!ano || !mes) return '';
    const mesObj = mesesDoAno.find(m => m.valor === mes);
    const nomeMes = mesObj ? t(mesObj.nome) : mes;
    return `${nomeMes}/${ano}`;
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

  // Função para obter o tooltip da data de vencimento
  const getDueDateTooltip = (despesa) => {
    if (despesa.dataVencimento) {
      return `${t('Vencimento')}: ${formatarData(despesa.dataVencimento)}`;
    }
    return t('Sem data de vencimento');
  };

  const getCorCategoria = nomeCategoria => {
    const categoria = categorias.find(cat => cat.nome === nomeCategoria);
    return categoria ? categoria.cor : '#6B7280';
  };

  /* Filtragem com suporte a filtro vazio, mês e ano combinados ou isolados */
  const despesasFiltradas = despesas.filter(despesa => {
    let passaNoFiltro = true;

    // Filtro por categoria
    if (filtroCategoria && despesa.categoria !== filtroCategoria) {
      passaNoFiltro = false;
    }

    // Filtro por subcategoria
    if (passaNoFiltro && filtroSubcategoria) {
      const subcategoriasPermitidasParaFiltro = filtroCategoria
        ? getAvailableSubcategories(filtroCategoria)
        : allSubcategories;

      if (!subcategoriasPermitidasParaFiltro.includes(despesa.subcategoria) || despesa.subcategoria !== filtroSubcategoria) {
        passaNoFiltro = false;
      }
    }

    // Filtro por status de pagamento
    if (passaNoFiltro && filtroStatus && despesa.statusPagamento !== filtroStatus) {
      passaNoFiltro = false;
    }

    // Extração robusta da data da despesa
    const { ano, mes, ymd } = extrairAnoMesDia(despesa.data);

    // Filtro por Mês (funciona com ou sem filtro de ano selecionado)
    if (passaNoFiltro && filtroMes) {
      if (mes !== filtroMes) {
        passaNoFiltro = false;
      }
    }

    // Filtro por Ano (funciona com ou sem filtro de mês selecionado)
    if (passaNoFiltro && filtroAno) {
      if (ano !== filtroAno) {
        passaNoFiltro = false;
      }
    }

    // Filtros de data início e fim (quando não há filtro por mês)
    if (passaNoFiltro && !filtroMes) {
      if (filtroDataInicio && ymd && ymd < filtroDataInicio) {
        passaNoFiltro = false;
      }
      if (filtroDataFim && ymd && ymd > filtroDataFim) {
        passaNoFiltro = false;
      }
    }

    // Filtro por descrição
    if (passaNoFiltro && filtroDescricao) {
      const desc = String(despesa.descricao || '').toLowerCase();
      if (!desc.includes(filtroDescricao.toLowerCase())) {
        passaNoFiltro = false;
      }
    }

    return passaNoFiltro;
  });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedDespesas = React.useMemo(() => {
    let sortableItems = [...despesasFiltradas];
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
  }, [despesasFiltradas, sortConfig]);

  // Cálculos para os cards de resumo (sempre sincronizados com os itens filtrados ou totais da lista)
  const totalDespesasFiltradas = React.useMemo(() => {
    return despesasFiltradas.reduce((acc, d) => acc + extrairValorNumerico(d.valor), 0);
  }, [despesasFiltradas]);

  const categoriasAtivasDespesas = React.useMemo(() => {
    return [...new Set(despesasFiltradas.map(d => d.categoria).filter(Boolean))].length;
  }, [despesasFiltradas]);

  const subcategoriasAtivasDespesas = React.useMemo(() => {
    return [...new Set(despesasFiltradas.map(d => d.subcategoria).filter(Boolean))].length;
  }, [despesasFiltradas]);

  // Estes cálculos não são usados diretamente nos cards de resumo, mas podem ser úteis para outros gráficos ou análises.
  const despesasPorCategoriaFiltradas = categorias.map(cat => {
    const total = despesasFiltradas
      .filter(d => d.categoria === cat.nome)
      .reduce((acc, d) => acc + extrairValorNumerico(d.valor), 0);
    return {
      categoria: cat.nome,
      cor: cat.cor,
      total
    };
  }).filter(item => item.total > 0);
  const despesasPorSubcategoriaFiltradas = allSubcategories.map(sub => {
    const total = despesasFiltradas
      .filter(d => d.subcategoria === sub)
      .reduce((acc, d) => acc + extrairValorNumerico(d.valor), 0);
    return { subcategoria: sub, total };
  }).filter(item => item.total > 0);

  const limparFiltros = () => {
    setFiltroCategoria('');
    setFiltroSubcategoria('');
    setFiltroDataInicio('');
    setFiltroDataFim('');
    setFiltroDescricao('');
    setFiltroMes('');
    setFiltroAno('');
    setFiltroStatus(''); // Limpar filtro de status
  };

  const handleSelectDespesa = id => {
    setSelectedDespesas(prev =>
      prev.includes(id) ? prev.filter(dId => dId !== id) : [...prev, id]
    );
  };

  const handleSelectAllDespesas = isChecked => {
    if (isChecked) {
      setSelectedDespesas(despesasFiltradas.map(d => d.id));
    } else {
      setSelectedDespesas([]);
    }
  };

  const handleBulkEditChange = e => {
    const { name, value } = e.target;
    setBulkEditForm(prev => {
      const newState = { ...prev, [name]: value };
      if (name === 'categoria') {
        const availableSubs = getAvailableSubcategories(value);
        newState.subcategoria = availableSubs.length > 0 ? availableSubs[0] : '';
      }
      return newState;
    });
  };

  const handleBulkEditSubmit = e => {
    e.preventDefault();
    if (selectedDespesas.length === 0) {
      alert('Selecione ao menos uma despesa para atualizar.');
      return;
    }
    let updatedDespesas = despesas.map(despesa => {
      if (selectedDespesas.includes(despesa.id)) {
        const newDespesa = { ...despesa };
        if (bulkEditForm.descricao) {
          newDespesa.descricao = bulkEditForm.descricao;
        }
        if (bulkEditForm.categoria) {
          newDespesa.categoria = bulkEditForm.categoria;
          if (bulkEditForm.subcategoria) {
            newDespesa.subcategoria = bulkEditForm.subcategoria;
          } else {
            const availableSubs = getAvailableSubcategories(newDespesa.categoria);
            if (!availableSubs.includes(newDespesa.subcategoria)) {
              newDespesa.subcategoria = availableSubs.length > 0 ? availableSubs[0] : '';
            }
          }
        } else if (bulkEditForm.subcategoria) {
          const availableSubs = getAvailableSubcategories(newDespesa.categoria);
          if (availableSubs.includes(bulkEditForm.subcategoria)) {
            newDespesa.subcategoria = bulkEditForm.subcategoria;
          } else {
            alert(`A subcategoria '${bulkEditForm.subcategoria}' não é válida para a categoria '${newDespesa.categoria}'.`);
            return despesa;
          }
        }
        // Atualiza o status de pagamento na edição em massa
        if (bulkEditForm.statusPagamento) {
          newDespesa.statusPagamento = bulkEditForm.statusPagamento;
        }
        // Atualiza somarNoOrcamento na edição em massa
        if (bulkEditForm.somarNoOrcamento !== undefined) {
          newDespesa.somarNoOrcamento = bulkEditForm.somarNoOrcamento;
        }
        return newDespesa;
      }
      return despesa;
    });

    // Atualizar estado local imediatamente para feedback visual instantâneo
    setDespesas(updatedDespesas);

    // Usar debounce para edição em massa
    debouncedSave(updatedDespesas);
    setSelectedDespesas([]);
    setBulkEditForm({ descricao: '', categoria: '', subcategoria: '', statusPagamento: '', somarNoOrcamento: undefined }); // Resetar status
    setMostrarBulkEditForm(false);
    alert(`${selectedDespesas.length} despesa(s) atualizada(s) com sucesso!`);
  };

  const handleMarkSelectedAsPaid = () => {
    if (selectedDespesas.length === 0) {
      alert('Selecione ao menos uma despesa.');
      return;
    }

    // Filtra apenas as despesas selecionadas que estão pendentes
    const despesasParaAtualizar = despesas.filter(d =>
      selectedDespesas.includes(d.id) && d.statusPagamento !== 'pago'
    );

    if (despesasParaAtualizar.length === 0) {
      alert('Nenhuma das despesas selecionadas está pendente.');
      return;
    }

    const updatedDespesas = despesas.map(d => {
      if (selectedDespesas.includes(d.id) && d.statusPagamento !== 'pago') {
        return { ...d, statusPagamento: 'pago' };
      }
      return d;
    });

    // Atualizar estado local imediatamente para feedback visual instantâneo
    setDespesas(updatedDespesas);

    debouncedSave(updatedDespesas);
    setSelectedDespesas([]);
    alert(`${despesasParaAtualizar.length} despesa(s) marcada(s) como paga(s) com sucesso!`);
  };

  return (
    <div className="space-y-6 bg-transparent min-h-screen transition-colors duration-300">
      {/* Header — mobile-first */}
      <div className="flex flex-col gap-3 md:flex-row md:justify-between md:items-start">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {isIniciante ? 'Saiu (Despesas)' : 'Despesas'}
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1 text-sm md:text-base">
            {isIniciante ? 'Registre aqui todo dinheiro que saiu do seu bolso.' : 'Gerencie seus gastos e mantenha sua saúde financeira em dia.'}
          </p>
        </div>
        <div className="flex items-start gap-3 flex-wrap">
          <CurrencySelector />
          <Link
            to="/backup"
            className="h-11 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 rounded-full transition flex items-center justify-center gap-2 font-medium text-sm border border-gray-200 dark:border-slate-700 shadow-sm"
            title="Exportar despesas em Excel, CSV, PDF ou JSON no Backup"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            Exportar
          </Link>
          <button
            onClick={() => {
              setMostrarFormulario(true);
              setEditando(null);
              setIsFormMinimized(false);
              setMostrarBulkEditForm(false);
              setEditingItemId(null);
            }}
            className="h-11 px-5 bg-red-600 text-white rounded-full shadow-md hover:bg-red-700 transition flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Nova Despesa
          </button>
        </div>
      </div>
      {/* NOVO POSICIONAMENTO: Formulário de Nova Despesa */}
      {
        mostrarFormulario && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-500" />
                {editando ? 'Editar Despesa' : 'Adicionar Nova Despesa'}
              </h2>
              <button
                onClick={() => setIsFormMinimized(!isFormMinimized)}
                className="text-gray-500 hover:text-gray-700"
                title={isFormMinimized ? "Expandir Formulário" : "Minimizar Formulário"}
              >
                {isFormMinimized ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
              </button>
            </div>
          {!isFormMinimized && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
                      Descrição
                    </label>
                    <input
                      type="text"
                      id="descricao"
                      name="descricao"
                      value={formulario.descricao}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      placeholder="Ex: Aluguel, Conta de Luz, Supermercado"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="valor" className="block text-sm font-medium text-gray-700 mb-2">
                      Valor
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">R$</span>
                      <input
                        type="number"
                        id="valor"
                        name="valor"
                        value={formulario.valor}
                        onChange={handleChange}
                        step="0.01"
                        min="0.01"
                        className="w-full py-3 px-3 pl-10 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                        style={{ fontSize: '16px' }}
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="dataLancamento" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2 flex items-center">
                      <span>Data despesa (sistema)</span>
                      <FieldHelpTooltip
                        text="Informe a data de lançamento da despesa no sistema. Esta é a data principal utilizada para contabilizar o gasto no mês correspondente do seu Orçamento e Relatórios."
                        example="*Exemplo: Você está lançando hoje (05/11) uma despesa no sistema. Se a compra também aconteceu hoje, basta manter esta data preenchida."
                        note="**OBS: Caso a compra tenha sido feita em uma data anterior ao lançamento de hoje, informe o dia exato da compra no campo 'Data compra retroativo (opcional)'."
                      />
                    </label>
                    <input
                      type="date"
                      id="dataLancamento"
                      name="dataLancamento"
                      value={formulario.dataLancamento || formulario.data}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      required
                    />
                  </div>
                  {/* Campo para Forma de Pagamento / Cartão (opcional) — posicionado antes para preencher automaticamente o Vencimento */}
                  <div>
                    <label htmlFor="cartao" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-custom-gold" />
                      Forma de Pagamento / Cartão (opcional)
                    </label>
                    <select
                      id="cartao"
                      name="cartao"
                      value={formulario.cartao || ''}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800 cursor-pointer"
                      style={{ fontSize: '16px' }}
                    >
                      <option value="">Nenhum (Conta Corrente / Não vinculado)</option>
                      {cartoes.filter(c => Boolean(c.diaVencimento || c.valores?._diaVencimento)).length > 0 && (
                        <optgroup label="💳 Cartões de Crédito (Fatura Futura)">
                          {cartoes
                            .filter(c => Boolean(c.diaVencimento || c.valores?._diaVencimento))
                            .map(c => {
                              const diaV = c.diaVencimento || c.valores?._diaVencimento;
                              return (
                                <option key={c.id || c.nome} value={c.nome}>
                                  {c.nome} (Venc. dia {String(diaV).padStart(2, '0')})
                                </option>
                              );
                            })}
                        </optgroup>
                      )}
                      {cartoes.filter(c => !c.diaVencimento && !c.valores?._diaVencimento).length > 0 && (
                        <optgroup label="⚡ À Vista, PIX, Débito e Vales (Pago na Hora)">
                          {cartoes
                            .filter(c => !c.diaVencimento && !c.valores?._diaVencimento)
                            .map(c => (
                              <option key={c.id || c.nome} value={c.nome}>
                                {c.nome}
                              </option>
                            ))}
                        </optgroup>
                      )}
                    </select>

                    {/* Alerta Educativo de Conscientização sobre Cartão = Dívida Futura */}
                    {formulario.cartao && (() => {
                      const cartaoSelecionadoObj = cartoes.find(c => c.nome === formulario.cartao);
                      const isCartaoCreditoSelecionado = Boolean(
                        cartaoSelecionadoObj && (cartaoSelecionadoObj.diaVencimento || cartaoSelecionadoObj.valores?._diaVencimento)
                      );
                      return isCartaoCreditoSelecionado ? (
                        <div className="mt-2.5 p-3.5 rounded-xl bg-amber-500/15 border-2 border-amber-500/50 text-amber-900 dark:text-amber-200 text-sm leading-relaxed shadow-xs">
                          <p className="font-extrabold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                            <span>⚠️ Atenção: Passar no Cartão é uma Dívida Futura!</span>
                          </p>
                          <p className="mt-1 text-xs sm:text-sm">
                            Ao usar o cartão <strong>{formulario.cartao}</strong>, você está fazendo uma dívida para pagar depois. Esse valor vai cobrar do seu próximo salário quando a fatura fechar!
                          </p>
                        </div>
                      ) : (
                        <div className="mt-2.5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm leading-relaxed">
                          <p className="font-bold text-emerald-700 dark:text-emerald-300">
                            ⚡ Pagamento à Vista (Não gera dívida futura):
                          </p>
                          <p className="mt-0.5">
                            Esse valor já sai na hora e você não fica devendo nada na fatura do mês que vem!
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                  {/* NOVO: Campo para Data compra retroativo (opcional) */}
                  <div>
                    <label htmlFor="dataCompra" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2 flex items-center">
                      <span>Data compra retroativo (opcional)</span>
                      <FieldHelpTooltip
                        text="Utilize este campo para informar de forma retroativa quando foi realizada uma compra cujo lançamento no sistema está sendo feito em outra data. Assim você preserva a data exata da compra."
                        example="*Exemplo: Posso lançar um título de despesa no dia de hoje, 05/11 (lançamento no sistema), porém a data em que comprei o item foi no dia 01/11. Preencha 01/11 neste campo de forma retroativa."
                        note="**OBS: Se o lançamento no sistema está sendo feito no mesmo dia da compra, deixe este campo em branco."
                      />
                    </label>
                    <input
                      type="date"
                      id="dataCompra"
                      name="dataCompra"
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      value={formulario.dataCompra || ''}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria
                    </label>
                    <select
                      id="categoria"
                      name="categoria"
                      value={formulario.categoria}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      required
                    >
                      {categorias.map(cat => (
                        <option key={cat.nome} value={cat.nome}>
                          {cat.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="subcategoria" className="block text-sm font-medium text-gray-700 mb-2">
                      Subcategoria
                    </label>
                    <select
                      id="subcategoria"
                      name="subcategoria"
                      value={formulario.subcategoria}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      required
                    >
                      {getAvailableSubcategories(formulario.categoria).map(sub => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="statusPagamento" className="block text-sm font-medium text-gray-700 mb-2">
                      Status de Pagamento
                    </label>
                    <select
                      id="statusPagamento"
                      name="statusPagamento"
                      value={formulario.statusPagamento || 'pendente'}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                      required
                    >
                      <option value="pendente">Pendente</option>
                      <option value="pago">Pago</option>
                    </select>
                  </div>
                  {/* Campo para Data de Vencimento (preenchido automaticamente pelo Cartão ou informado para outros débitos) */}
                  <div>
                    <label htmlFor="dataVencimento" className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Vencimento (opcional)
                    </label>
                    <input
                      type="date"
                      id="dataVencimento"
                      name="dataVencimento"
                      value={formulario.dataVencimento}
                      onChange={handleChange}
                      className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                      style={{ fontSize: '16px' }}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 mb-2">
                    Observações (opcional)
                  </label>
                  <textarea
                    id="observacoes"
                    name="observacoes"
                    value={formulario.observacoes}
                    onChange={handleChange}
                    rows="3"
                    className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                    style={{ fontSize: '16px' }}
                    placeholder="Adicione detalhes ou notas importantes sobre a despesa..."
                  ></textarea>
                </div>
                <div className="flex items-center space-x-4">
                  <label htmlFor="parcelado" className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="parcelado"
                      name="parcelado"
                      checked={formulario.parcelado}
                      onChange={handleChange}
                      className="form-checkbox h-5 w-5 text-red-600 rounded focus:ring-red-500"
                    />
                    <span className="ml-2 text-gray-700 text-sm font-bold">Parcelar despesa</span>
                  </label>
                  {formulario.parcelado && (
                    <div className="flex-1">
                      <label htmlFor="numeroParcelas" className="block text-sm font-medium text-gray-700 mb-2">
                        Número de Parcelas
                      </label>
                      <input
                        type="number"
                        id="numeroParcelas"
                        name="numeroParcelas"
                        value={formulario.numeroParcelas}
                        onChange={handleChange}
                        min="1"
                        className="w-full py-3 px-3 text-gray-700 dark:text-white leading-tight rounded-lg border border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800"
                        style={{ fontSize: '16px' }}
                        placeholder="1"
                      />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-4">
                    <label htmlFor="somarNoOrcamento" className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        id="somarNoOrcamento"
                        name="somarNoOrcamento"
                        checked={formulario.somarNoOrcamento}
                        onChange={handleCheckboxChange}
                        className="form-checkbox h-5 w-5 text-red-600 rounded focus:ring-red-500"
                      />
                      <span className="ml-2 text-gray-700 text-sm font-bold">Somar ao Orçamento e Relatórios</span>
                    </label>
                  </div>
                </div>
                {/* Exibir valor de cada parcela */}
                {formulario.parcelado && parseFloat(formulario.valor) > 0 && parseInt(formulario.numeroParcelas, 10) > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-blue-600" />
                      <p className="text-sm font-medium text-blue-900">
                        Valor de cada parcela: <span className="text-lg font-bold">{formatarMoeda(calcularValorParcela())}</span>
                      </p>
                    </div>
                    <p className="text-xs text-blue-700 mt-1">
                      {formulario.numeroParcelas}x de {formatarMoeda(calcularValorParcela())} = {formatarMoeda(parseFloat(formulario.valor))}
                    </p>
                  </div>
                )}
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={resetarFormulario}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition duration-150"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300"
                  >
                    {editando ? 'Salvar Edição' : 'Adicionar Despesa'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )
      }
      {/* Seção de Filtros */}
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
              <XCircle className="w-4 h-4" />
              Limpar Filtros
            </button>
            <button
              onClick={() => setIsFiltrosMinimized(!isFiltrosMinimized)}
              className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition"
              title={isFiltrosMinimized ? "Expandir Filtros" : "Minimizar Filtros"}
            >
              {isFiltrosMinimized ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {!isFiltrosMinimized && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-custom-main">
              <div>
                <label htmlFor="filtroCategoria" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  <Tag className="inline w-4 h-4 mr-1 text-custom-gold" />
                  Categoria
                </label>
                <select
                  id="filtroCategoria"
                  value={filtroCategoria}
                  onChange={e => setFiltroCategoria(e.target.value)}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                >
                  <option value="" className="dark:bg-slate-900">Todas as categorias</option>
                  {categorias.map(cat => (
                    <option key={cat.nome} value={cat.nome} className="dark:bg-slate-900">
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filtroSubcategoria" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  <Layers className="inline w-4 h-4 mr-1 text-custom-gold" />
                  Subcategoria
                </label>
                <select
                  id="filtroSubcategoria"
                  value={filtroSubcategoria}
                  onChange={e => setFiltroSubcategoria(e.target.value)}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900 disabled:opacity-50"
                  disabled={filtroCategoria && getAvailableSubcategories(filtroCategoria).length === 0}
                >
                  <option value="" className="dark:bg-slate-900">Todas as subcategorias</option>
                  {filtroCategoria // Se uma categoria está selecionada
                    ? getAvailableSubcategories(filtroCategoria).map(sub => ( // Mostra apenas as subcategorias da categoria
                      <option key={sub} value={sub} className="dark:bg-slate-900">
                        {sub}
                      </option>
                    ))
                    : allSubcategories.map(sub => ( // Caso contrário, mostra todas as subcategorias
                      <option key={sub} value={sub} className="dark:bg-slate-900">
                        {sub}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label htmlFor="filtroMes" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  <Calendar className="inline w-4 h-4 mr-1 text-custom-gold" />
                  Mês
                </label>
                <select
                  id="filtroMes"
                  value={filtroMes}
                  onChange={e => setFiltroMes(e.target.value)}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                >
                  <option value="" className="dark:bg-slate-900">{t('Selecione o mês')}</option>
                  {mesesDoAno.map(mes => (
                    <option key={mes.valor} value={mes.valor} className="dark:bg-slate-900">
                      {t(mes.nome)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filtroAno" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  <Calendar className="inline w-4 h-4 mr-1 text-custom-gold" />
                  Ano
                </label>
                <select
                  id="filtroAno"
                  value={filtroAno}
                  onChange={e => setFiltroAno(e.target.value)}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                >
                  <option value="" className="dark:bg-slate-900">{t('Todos os Anos')}</option>
                  {gerarListaAnos().map(ano => (
                    <option key={ano} value={ano} className="dark:bg-slate-900">
                      {ano}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-custom-main mt-4">
              <div>
                <label htmlFor="filtroDataInicio" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  Data Início
                </label>
                <input
                  type="date"
                  id="filtroDataInicio"
                  value={filtroDataInicio}
                  onChange={e => setFiltroDataInicio(e.target.value)}
                  disabled={!!filtroMes}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900 disabled:opacity-50"
                />
                {filtroMes && (
                  <p className="text-xs text-orange-600 mt-1">
                    Desativado (filtro por mês ativo)
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="filtroDataFim" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  Data Fim
                </label>
                <input
                  type="date"
                  id="filtroDataFim"
                  value={filtroDataFim}
                  onChange={e => setFiltroDataFim(e.target.value)}
                  disabled={!!filtroMes}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900 disabled:opacity-50"
                />
                {filtroMes && (
                  <p className="text-xs text-orange-600 mt-1">
                    Desativado (filtro por mês ativo)
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="filtroDescricao" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  Descrição
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-custom-gold w-5 h-5" />
                  <input
                    type="text"
                    id="filtroDescricao"
                    value={filtroDescricao}
                    onChange={e => setFiltroDescricao(e.target.value)}
                    placeholder="Buscar..."
                    className="w-full pl-10 pr-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
            {/* NOVO: Filtro por Status de Pagamento */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label htmlFor="filtroStatus" className="block text-sm font-medium text-custom-main opacity-90 mb-2">
                  Status de Pagamento
                </label>
                <select
                  id="filtroStatus"
                  value={filtroStatus}
                  onChange={e => setFiltroStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-transparent border border-custom-color text-custom-main rounded-custom focus:ring-2 focus:ring-amber-500/50 focus:outline-none dark:bg-slate-900"
                >
                  <option value="" className="dark:bg-slate-900">Todos os Status</option>
                  <option value="pago" className="dark:bg-slate-900">Pago</option>
                  <option value="pendente" className="dark:bg-slate-900">Pendente</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={limparFiltros}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg shadow-md hover:bg-gray-300 transition duration-150 flex items-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Limpar Filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cards de Resumo de Despesas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50 dark:bg-red-950/20 rounded-xl shadow-lg p-6 border border-red-200 dark:border-red-900/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-slate-400">Total de Despesas</h3>
            <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">{formatarMoeda(totalDespesasFiltradas)}</p>
          <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">{despesasFiltradas.length} despesa(s)</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-xl shadow-lg p-6 border border-blue-200 dark:border-blue-900/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-slate-400">Categorias</h3>
            <Tag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{categoriasAtivasDespesas}</p>
          <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">categorias ativas</p>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl shadow-lg p-6 border border-amber-200 dark:border-amber-900/30">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600 dark:text-slate-400">Subcategorias</h3>
            <Layers className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{subcategoriasAtivasDespesas}</p>
          <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">subcategorias ativas</p>
        </div>
      </div>

      {/* Formulário de Edição em Massa (Bulk Edit) */}
      {
        selectedDespesas.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Edit2 className="w-6 h-6 text-orange-600" />
                Editar Despesas Selecionadas ({selectedDespesas.length})
              </h2>
              <button
                onClick={() => setMostrarBulkEditForm(!mostrarBulkEditForm)}
                className="text-gray-500 hover:text-gray-700"
                title={mostrarBulkEditForm ? "Minimizar Edição em Massa" : "Expandir Edição em Massa"}
              >
                {mostrarBulkEditForm ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>

            {/* Ações Rápidas */}
            <div className="flex flex-wrap gap-3 mb-6 p-4 bg-orange-50 rounded-lg border border-orange-100">
              <span className="text-sm font-semibold text-orange-800 w-full mb-1">Ações Rápidas:</span>
              <button
                onClick={handleMarkSelectedAsPaid}
                className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition flex items-center gap-2 text-sm font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                Marcar Selecionados como Pago
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Deseja realmente excluir as ${selectedDespesas.length} despesas selecionadas?`)) {
                    const novasDespesas = despesas.filter(d => !selectedDespesas.includes(d.id));
                    salvarDespesas(novasDespesas, { confirmMassDelete: true }).catch(err => console.error(err));
                    setSelectedDespesas([]);
                    alert(`${selectedDespesas.length} despesas excluídas com sucesso!`);
                  }
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition flex items-center gap-2 text-sm font-medium"
              >
                <Trash2 className="w-4 h-4" />
                Excluir Selecionados
              </button>
            </div>
            {mostrarBulkEditForm && (
              <form onSubmit={handleBulkEditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="bulkDescricao" className="block text-sm font-medium text-gray-700 mb-1">
                      Nova Descrição (opcional)
                    </label>
                    <input
                      type="text"
                      id="bulkDescricao"
                      name="descricao"
                      value={bulkEditForm.descricao}
                      onChange={handleBulkEditChange}
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-orange-500"
                      placeholder="Deixe em branco para não alterar"
                    />
                  </div>
                  <div>
                    <label htmlFor="bulkCategoria" className="block text-sm font-medium text-gray-700 mb-1">
                      Nova Categoria (opcional)
                    </label>
                    <select
                      id="bulkCategoria"
                      name="categoria"
                      value={bulkEditForm.categoria}
                      onChange={handleBulkEditChange}
                      className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">Não alterar</option>
                      {categorias.map(cat => (
                        <option key={cat.nome} value={cat.nome}>
                          {cat.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bulkSubcategoria" className="block text-sm font-medium text-gray-700 mb-1">
                      Nova Subcategoria (opcional)
                    </label>
                    <select
                      id="bulkSubcategoria"
                      name="subcategoria"
                      value={bulkEditForm.subcategoria}
                      onChange={handleBulkEditChange}
                      className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-orange-500"
                      disabled={!bulkEditForm.categoria && !selectedDespesas.some(id => getAvailableSubcategories(despesas.find(d => d.id === id)?.categoria).length > 0)}
                    >
                      <option value="">Não alterar</option>
                      {bulkEditForm.categoria
                        ? getAvailableSubcategories(bulkEditForm.categoria).map(sub => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))
                        : allSubcategories.map(sub => ( // Permite selecionar qualquer subcategoria se a categoria não for alterada
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                    </select>
                  </div>
                  {/* Campo para edição em massa do status */}
                  <div>
                    <label htmlFor="bulkStatusPagamento" className="block text-sm font-medium text-gray-700 mb-1">
                      Novo Status (opcional)
                    </label>
                    <select
                      id="bulkStatusPagamento"
                      name="statusPagamento"
                      value={bulkEditForm.statusPagamento}
                      onChange={handleBulkEditChange}
                      className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">Não alterar</option>
                      <option value="pago">Pago</option>
                      <option value="pendente">Pendente</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bulkSomarNoOrcamento" className="block text-sm font-medium text-gray-700 mb-1">
                      Somar ao Orçamento (opcional)
                    </label>
                    <select
                      id="bulkSomarNoOrcamento"
                      name="somarNoOrcamento"
                      value={bulkEditForm.somarNoOrcamento === undefined ? '' : bulkEditForm.somarNoOrcamento.toString()}
                      onChange={(e) => {
                        const val = e.target.value === '' ? undefined : e.target.value === 'true';
                        setBulkEditForm(prev => ({ ...prev, somarNoOrcamento: val }));
                      }}
                      className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">Não alterar</option>
                      <option value="true">Sim</option>
                      <option value="false">Não (Apenas DRE)</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDespesas([]);
                      setBulkEditForm({ descricao: '', categoria: '', subcategoria: '', statusPagamento: '' });
                      setMostrarBulkEditForm(false);
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition duration-150"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300"
                  >
                    Aplicar Edição em Massa
                  </button>
                </div>
              </form>
            )}
          </div>
        )
      }
      {/* Lista de Despesas */}
      <div className="bg-custom-card p-6 rounded-custom shadow-custom border border-custom-color transition-custom">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-custom-main flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-custom-gold" />
            Lista de Despesas
          </h2>
          <button
            onClick={() => setIsListaMinimized(!isListaMinimized)}
            className="text-gray-500 hover:text-gray-700"
            title={isListaMinimized ? "Expandir Lista" : "Minimizar Lista"}
          >
            {isListaMinimized ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
          </button>
        </div>
        {!isListaMinimized && (
          <>
            {despesasFiltradas.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Nenhuma despesa encontrada</p>
                <p className="text-gray-400 text-sm mt-2">
                  Adicione uma nova despesa ou ajuste os filtros
                </p>
                {despesas.length > 0 && (
                  <div className="mt-5 inline-flex flex-col items-center gap-2.5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:text-amber-200 max-w-md mx-auto">
                    <p className="text-sm font-semibold">
                      Você possui {despesas.length} despesa(s) salva(s) em outros meses/filtros.
                    </p>
                    <button
                      type="button"
                      onClick={limparFiltros}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow transition cursor-pointer"
                    >
                      Exibir Todas as {despesas.length} Despesas (Limpar Filtros)
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-custom-color border-custom-color">
                  <thead className="bg-custom-primary/30 dark:bg-slate-800/40 border-b border-custom-color text-custom-main">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-custom-main uppercase tracking-wider">
                        <input
                          type="checkbox"
                          checked={selectedDespesas.length === despesasFiltradas.length && despesasFiltradas.length > 0}
                          onChange={e => handleSelectAllDespesas(e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('data')}
                      >
                        <div className="flex items-center gap-1">
                          {t('Data')}
                          {sortConfig.key === 'data' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'data' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('descricao')}
                      >
                        <div className="flex items-center gap-1">
                          {t('Descrição')}
                          {sortConfig.key === 'descricao' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'descricao' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('categoria')}
                      >
                        <div className="flex items-center gap-1">
                          {t('Categoria')}
                          {sortConfig.key === 'categoria' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'categoria' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('subcategoria')}
                      >
                        <div className="flex items-center gap-1">
                          {t('Subcategoria')}
                          {sortConfig.key === 'subcategoria' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'subcategoria' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      <th
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('valor')}
                      >
                        <div className="flex items-center justify-end gap-1">
                          {t('Valor')}
                          {sortConfig.key === 'valor' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'valor' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      {/* Coluna para Status */}
                      <th
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                        onClick={() => handleSort('statusPagamento')}
                      >
                        <div className="flex items-center justify-center gap-1">
                          {t('Status')}
                          {sortConfig.key === 'statusPagamento' && (
                            sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                          )}
                          {sortConfig.key !== 'statusPagamento' && <ArrowUpDown className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity" />}
                        </div>
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center justify-center gap-1">
                          {t('Ações')}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-transparent divide-y divide-custom-color">
                    {sortedDespesas.map(despesa => {
                      const matchDescParcela = String(despesa.descricao || '').match(regexSufixoParcela);
                      const descUsuarioPura = matchDescParcela ? matchDescParcela[1] : despesa.descricao;
                      const sufixoParcelaStr = matchDescParcela
                        ? ` (${t('Parcela')} ${matchDescParcela[2]}/${matchDescParcela[3]})`
                        : '';

                      return (
                      <tr key={despesa.id} className="hover:bg-custom-primary/10 dark:hover:bg-slate-800/30 transition-colors text-custom-main border-custom-color">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedDespesas.includes(despesa.id)}
                            onChange={() => handleSelectDespesa(despesa.id)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-custom-main">
                          {formatarData(despesa.dataLancamento || despesa.data)}
                        </td>
                        <td className="px-6 py-4 text-sm text-custom-main" title={getDueDateTooltip(despesa)}> {/* Tooltip de vencimento */}
                          {editingItemId === despesa.id ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                name="descricao"
                                value={inlineEditForm.descricao}
                                onChange={handleInlineChange}
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                              />
                              {/* Campo de Observações na Edição Inline */}
                              <textarea
                                name="observacoes"
                                value={inlineEditForm.observacoes}
                                onChange={handleInlineChange}
                                rows="2"
                                className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                                placeholder={t('Observações...')}
                              />
                              {/* Campo de Data de Lançamento na Edição Inline */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-gray-500 font-medium">{t('Data despesa (sistema)')}:</label>
                                <input
                                  type="date"
                                  name="dataLancamento"
                                  value={inlineEditForm.dataLancamento || ''}
                                  onChange={handleInlineChange}
                                  className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                                />
                              </div>
                              {/* Campo de Data de Vencimento na Edição Inline */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-gray-500 font-medium">{t('Data de Vencimento')}:</label>
                                <input
                                  type="date"
                                  name="dataVencimento"
                                  value={inlineEditForm.dataVencimento}
                                  onChange={handleInlineChange}
                                  className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                                />
                              </div>
                              {/* Campo de Data compra retroativo na Edição Inline */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-gray-500 font-medium">{t('Data compra retroativo')}:</label>
                                <input
                                  type="date"
                                  name="dataCompra"
                                  value={inlineEditForm.dataCompra || ''}
                                  onChange={handleInlineChange}
                                  className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                                />
                              </div>
                              {/* Campo de Somar ao Orçamento na Edição Inline */}
                              <div className="flex flex-col gap-1.5 mt-1 border-t border-gray-100 pt-1">
                                <label className="flex items-center cursor-pointer text-xs">
                                  <input
                                    type="checkbox"
                                    name="somarNoOrcamento"
                                    checked={inlineEditForm.somarNoOrcamento}
                                    onChange={(e) => setInlineEditForm(prev => ({ ...prev, somarNoOrcamento: e.target.checked }))}
                                    className="form-checkbox h-3 w-3 text-red-600 rounded focus:ring-red-500 mr-1"
                                  />
                                  <span className="text-gray-700 font-bold">{t('Somar ao Orçamento')}</span>
                                </label>
                                
                                {/* Permite parcelar na própria edição */}
                                <label className="flex items-center cursor-pointer text-xs">
                                  <input
                                    type="checkbox"
                                    name="parcelado"
                                    checked={inlineEditForm.parcelado}
                                    onChange={handleInlineChange}
                                    className="form-checkbox h-3 w-3 text-blue-600 rounded focus:ring-blue-500 mr-1"
                                  />
                                  <span className="text-gray-700 font-bold">{t('Parcelar despesa')}</span>
                                </label>

                                {inlineEditForm.parcelado && (
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <label htmlFor="inlineNumeroParcelas" className="text-[10px] text-gray-500 font-medium">{t('Nº Parcelas:')}</label>
                                    <input
                                      type="number"
                                      id="inlineNumeroParcelas"
                                      name="numeroParcelas"
                                      value={inlineEditForm.numeroParcelas}
                                      onChange={handleInlineChange}
                                      min="2"
                                      className="w-16 px-1 py-0.5 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                  </div>
                                )}

                                {/* Cartão de Crédito na Edição Inline */}
                                <div className="mt-1 pt-1 border-t border-gray-100">
                                  <label className="text-[10px] text-gray-500 font-medium block">{t('Cartão')}:</label>
                                  <select
                                    name="cartao"
                                    value={inlineEditForm.cartao || ''}
                                    onChange={(e) => {
                                      const nome = e.target.value;
                                      const c = cartoes.find(card => card.nome === nome);
                                      setInlineEditForm(prev => ({
                                        ...prev,
                                        cartao: nome,
                                        cartaoId: c ? c.id : ''
                                      }));
                                    }}
                                    className="w-full px-1.5 py-0.5 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                  >
                                    <option value="">{t('Sem cartão vinculado')}</option>
                                    {cartoes.filter(c => Boolean(c.diaVencimento || c.valores?._diaVencimento)).length > 0 && (
                                      <optgroup label="💳 Cartões de Crédito (Fatura Futura)">
                                        {cartoes
                                          .filter(c => Boolean(c.diaVencimento || c.valores?._diaVencimento))
                                          .map(c => {
                                            const diaV = c.diaVencimento || c.valores?._diaVencimento;
                                            return (
                                              <option key={c.id || c.nome} value={c.nome}>
                                                {c.nome} (Venc. dia {String(diaV).padStart(2, '0')})
                                              </option>
                                            );
                                          })}
                                      </optgroup>
                                    )}
                                    {cartoes.filter(c => !c.diaVencimento && !c.valores?._diaVencimento).length > 0 && (
                                      <optgroup label="⚡ À Vista, PIX, Débito e Vales (Pago na Hora)">
                                        {cartoes
                                          .filter(c => !c.diaVencimento && !c.valores?._diaVencimento)
                                          .map(c => (
                                            <option key={c.id || c.nome} value={c.nome}>
                                              {c.nome}
                                            </option>
                                          ))}
                                      </optgroup>
                                    )}
                                  </select>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="font-medium">
                                <span data-no-translate="true">{descUsuarioPura}</span>
                                {sufixoParcelaStr && <span>{sufixoParcelaStr}</span>}
                              </p>
                              {despesa.observacoes && (
                                <p className="text-xs text-gray-500 italic mt-1">
                                  <span>{t('Obs')}: </span>
                                  <span data-no-translate="true">{despesa.observacoes}</span>
                                </p>
                              )}
                              {despesa.cartao && (() => {
                                const cartaoObj = cartoes.find(c => c.nome === despesa.cartao || c.id === despesa.cartaoId);
                                const temDiaFixo = Boolean(cartaoObj && (cartaoObj.diaVencimento || cartaoObj.valores?._diaVencimento));
                                return (
                                  <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-semibold rounded-full border border-blue-200">
                                      <CreditCard size={11} className="text-blue-500" />
                                      <span data-no-translate="true">{despesa.cartao}</span>
                                    </span>
                                    {temDiaFixo && despesa.mesFatura && (
                                      <span className="text-[10px] text-blue-600 bg-blue-50/60 px-1.5 py-0.5 rounded border border-blue-100">
                                        {t('Fatura')}: {despesa.mesFatura}
                                      </span>
                                    )}
                                  </div>
                                );
                              })()}
                              {despesa.dataVencimento && (
                                <p className="text-xs text-red-500 mt-1">{t('Vencimento')}: {formatarData(despesa.dataVencimento)}</p>
                              )}
                              {despesa.dataVencimento && despesa.dataLancamento && despesa.dataLancamento !== despesa.dataVencimento && (
                                <p className="text-xs text-gray-500 mt-1">{t('Lançamento')}: {formatarData(despesa.dataLancamento)}</p>
                              )}
                              {despesa.dataCompra && (
                                <p className="text-xs text-orange-600 mt-1">{t('Compra')}: {formatarData(despesa.dataCompra)}</p>
                              )}
                              {despesa.somarNoOrcamento === false && (
                                <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded uppercase border border-gray-200">
                                  {t('Apenas DRE')}
                                </span>
                              )}
                            </>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {editingItemId === despesa.id ? (
                            <select
                              name="categoria"
                              value={inlineEditForm.categoria}
                              onChange={handleInlineChange}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                              {categorias.map(cat => (
                                <option key={cat.nome} value={cat.nome}>
                                  {t(cat.nome)}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span
                              className="px-2 py-1 rounded-full text-xs font-semibold text-white"
                              style={{ backgroundColor: getCorCategoria(despesa.categoria) }}
                            >
                              {t(despesa.categoria)}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {editingItemId === despesa.id ? (
                            <select
                              name="subcategoria"
                              value={inlineEditForm.subcategoria}
                              onChange={handleInlineChange}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            >
                              {getAvailableSubcategories(inlineEditForm.categoria).map(sub => (
                                <option key={sub} value={sub}>
                                  {t(sub)}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-semibold text-gray-700">
                              {t(despesa.subcategoria)}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-red-600">
                          {editingItemId === despesa.id ? (
                            <div className="relative">
                              <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 text-xs">R$</span>
                              <input
                                type="number"
                                name="valor"
                                value={inlineEditForm.valor}
                                onChange={handleInlineChange}
                                step="0.01"
                                min="0.01"
                                className="w-full pl-8 pr-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none text-right"
                                placeholder="0.00"
                              />
                            </div>
                          ) : (
                            formatarMoeda(despesa.valor)
                          )}
                        </td>
                        {/* Célula para o Status de Pagamento */}
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                          <button
                            onClick={() => toggleStatusPagamento(despesa.id)}
                            className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 ease-in-out
                              ${despesa.statusPagamento === 'pago'
                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                              }`}
                            title={despesa.statusPagamento === 'pago' ? t('Marcar como Pendente') : t('Marcar como Pago')}
                          >
                            {despesa.statusPagamento === 'pago' ? (
                              <CheckCircle className="w-4 h-4 mr-1" />
                            ) : (
                              <AlertCircle className="w-4 h-4 mr-1" />
                            )}
                            {despesa.statusPagamento === 'pago' ? t('Pago') : t('Pendente')}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          {editingItemId === despesa.id ? (
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleInlineSave(despesa.id)}
                                className="text-green-600 hover:text-green-900"
                                title={t('Salvar')}
                              >
                                <Check className="w-5 h-5" />
                              </button>
                              <button
                                onClick={handleInlineCancel}
                                className="text-gray-600 hover:text-gray-900"
                                title={t('Cancelar')}
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => iniciarEdicaoInline(despesa)}
                                className="text-blue-600 hover:text-blue-900"
                                title={t('Editar')}
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => excluirDespesa(despesa.id)}
                                className="text-red-600 hover:text-red-900"
                                title={t('Excluir')}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal 1: Escolha do Mês de Inserção (quando Mês de Vencimento !== Mês de Lançamento) */}
      {modalEscolhaMes && (
        <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-2xl shadow-2xl max-w-lg w-full border border-gray-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex-shrink-0">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  {t('Em qual mês este título deve ser inserido?')}
                </h3>
                <p className="text-xs text-gray-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {t('A data de vencimento está em um mês diferente da data de lançamento. Escolha em qual mês deseja alocar este título (a data de lançamento original será preservada no histórico, como em uma compra no cartão):')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {/* Opção 1: Mês de Vencimento / Fatura */}
              <button
                type="button"
                onClick={() => {
                  if (modalEscolhaMes.origem === 'inline') {
                    executarSalvamentoInline(modalEscolhaMes.id, 'unica', 'vencimento');
                  } else {
                    processarCriacaoDespesa('vencimento');
                  }
                }}
                className="w-full p-4 rounded-xl border-2 border-red-500/60 bg-red-500/10 hover:bg-red-500/20 text-left transition flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-sm text-red-600 dark:text-red-400">
                      {t('Inserir no Mês de Vencimento')} — {obterRotuloMesAno(modalEscolhaMes.dataVencimento)}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500 text-white font-bold">
                      {t('Recomendado (Padrão Cartão/Fatura)')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-slate-300 mt-1">
                    {t('Vencimento')}: <strong>{formatarData(modalEscolhaMes.dataVencimento)}</strong> • {t('Lançamento')}: <strong>{formatarData(modalEscolhaMes.dataLancamento)}</strong>
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-0.5">
                    {t('Mantém a data de lançamento e leva você direto para a fatura do mês escolhido.')}
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-red-500 flex-shrink-0 group-hover:scale-110 transition-transform" />
              </button>

              {/* Opção 2: Mês de Lançamento */}
              <button
                type="button"
                onClick={() => {
                  if (modalEscolhaMes.origem === 'inline') {
                    executarSalvamentoInline(modalEscolhaMes.id, 'unica', 'lancamento');
                  } else {
                    processarCriacaoDespesa('lancamento');
                  }
                }}
                className="w-full p-4 rounded-xl border border-gray-300 dark:border-slate-700 hover:border-amber-500 bg-gray-50 dark:bg-slate-800/70 hover:bg-amber-500/10 text-left transition flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div>
                  <span className="font-bold text-sm text-gray-900 dark:text-white block">
                    {t('Inserir no Mês de Lançamento')} — {obterRotuloMesAno(modalEscolhaMes.dataLancamento)}
                  </span>
                  <p className="text-xs text-gray-600 dark:text-slate-300 mt-1">
                    {t('Lançamento')}: <strong>{formatarData(modalEscolhaMes.dataLancamento)}</strong> • {t('Vencimento')}: <strong>{formatarData(modalEscolhaMes.dataVencimento)}</strong>
                  </p>
                </div>
                <Calendar className="w-5 h-5 text-amber-500 flex-shrink-0 group-hover:scale-110 transition-transform" />
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setModalEscolhaMes(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
              >
                {t('Cancelar')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Edição de Despesa Parcelada (Alterar somente esta parcela vs. Alterar também as outras parcelas) */}
      {modalEdicaoParcela && (
        <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-2xl shadow-2xl max-w-lg w-full border border-gray-200 dark:border-slate-800 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-blue-500/15 text-blue-500 border border-blue-500/30 flex-shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                    {t('Edição de Despesa Parcelada')}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                    {t('Parcela')} {modalEdicaoParcela.infoParcela.parcelaNumero}/{modalEdicaoParcela.infoParcela.totalParcelas}
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {t('Deseja aplicar as alterações apenas nesta parcela ou atualizar automaticamente também as outras parcelas deste lançamento?')}
                </p>
              </div>
            </div>

            {/* Se a data de vencimento estiver em mês diferente da data de lançamento, permite escolher o mês de alocação */}
            {modalEdicaoParcela.mesesDiferentes && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                  {t('Mês de alocação desta parcela:')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModalEdicaoParcela(prev => ({ ...prev, modoMesEscolhido: 'vencimento' }))}
                    className={`p-2.5 rounded-lg border text-left text-xs transition cursor-pointer ${
                      modalEdicaoParcela.modoMesEscolhido === 'vencimento'
                        ? 'border-red-500 bg-red-500/15 text-red-700 dark:text-red-300 font-bold'
                        : 'border-gray-300 dark:border-slate-700 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div>{t('Mês de Vencimento / Fatura')}</div>
                    <div className="text-[11px] font-extrabold mt-0.5">{obterRotuloMesAno(modalEdicaoParcela.dataVencimento)}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalEdicaoParcela(prev => ({ ...prev, modoMesEscolhido: 'lancamento' }))}
                    className={`p-2.5 rounded-lg border text-left text-xs transition cursor-pointer ${
                      modalEdicaoParcela.modoMesEscolhido === 'lancamento'
                        ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold'
                        : 'border-gray-300 dark:border-slate-700 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div>{t('Mês de Lançamento')}</div>
                    <div className="text-[11px] font-extrabold mt-0.5">{obterRotuloMesAno(modalEdicaoParcela.dataLancamento)}</div>
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {/* Opção A: Alterar também as outras parcelas */}
              <button
                type="button"
                onClick={() => executarSalvamentoInline(modalEdicaoParcela.id, 'todas', modalEdicaoParcela.modoMesEscolhido)}
                className="w-full p-4 rounded-xl border-2 border-blue-500/60 bg-blue-500/10 hover:bg-blue-500/20 text-left transition flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div>
                  <span className="font-extrabold text-sm text-blue-600 dark:text-blue-400 block">
                    {t('Sim, alterar também as outras parcelas')} ({modalEdicaoParcela.infoParcela.totalParcelas}x)
                  </span>
                  <p className="text-xs text-gray-600 dark:text-slate-300 mt-1">
                    {t('Ajusta automaticamente as datas e informações das demais parcelas nos meses correspondentes.')}
                  </p>
                </div>
                <Layers className="w-5 h-5 text-blue-500 flex-shrink-0 group-hover:scale-110 transition-transform" />
              </button>

              {/* Opção B: Alterar somente esta parcela */}
              <button
                type="button"
                onClick={() => executarSalvamentoInline(modalEdicaoParcela.id, 'unica', modalEdicaoParcela.modoMesEscolhido)}
                className="w-full p-4 rounded-xl border border-gray-300 dark:border-slate-700 hover:border-emerald-500 bg-gray-50 dark:bg-slate-800/70 hover:bg-emerald-500/10 text-left transition flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div>
                  <span className="font-bold text-sm text-gray-900 dark:text-white block">
                    {t('Alterar somente esta parcela')} ({modalEdicaoParcela.infoParcela.parcelaNumero}/{modalEdicaoParcela.infoParcela.totalParcelas})
                  </span>
                  <p className="text-xs text-gray-600 dark:text-slate-300 mt-1">
                    {t('A alteração terá efeito apenas na parcela atual, mantendo as demais inalteradas.')}
                  </p>
                </div>
                <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 group-hover:scale-110 transition-transform" />
              </button>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setModalEdicaoParcela(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
              >
                {t('Cancelar')}
              </button>
            </div>
          </div>
        </div>
      )}

      < SaveIndicator
        isSaving={isSaving}
        saveStatus={saveStatus}
        lastSaved={lastSaved}
      />
    </div >
  );
};

export default Despesas;
