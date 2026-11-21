/**
 * CATÁLOGO COMPLETO DE VÍDEOS EXPLICATIVOS PARA LEIGOS (CÓPIA 1:1 DAS TELAS REAIS)
 * - Pensado para usuários leigos: explica TODOS os campos, botões, datas, filtros e tabelas de cada tela.
 * - As telas mais ricas (Orçamento, Despesas e Receitas) possuem Parte 1 e Parte 2 dedicadas na própria tela
 *   para que nenhum detalhe fique sem explicação!
 */

export const FIN_MANUAL_VIDEOS = [
  // ============================================================================
  // ORÇAMENTO — PARTE 1 & PARTE 2
  // ============================================================================
  {
    id: 'orcamento',
    pageGroup: '/orcamento',
    partLabel: '🎬 Vídeo 1: Renda, Dívidas e Botões do Topo',
    title: 'Orçamento (Parte 1): Topo da Tela, Renda Prevista, Dívidas e Renda Real',
    shortLabel: '🏷️ Orçamento (Parte 1)',
    route: '/orcamento',
    mp4Url: '/videos/manual/orcamento.mp4',
    mascotPose: 'wallet',
    screenHeader: '🏷️ Programação do Orçamento • Parte 1',
    scenes: [
      {
        step: 1,
        badge: 'Botões do Topo: Mês, Resetar, Copiar Mês Anterior e Replicar Meses',
        activeFieldId: 'orc_topo',
        cursorPos: { x: 55, y: 12 },
        visualTitle: '📅 Seletor de Mês + Resetar + Copiar Mês Anterior + Replicar Meses',
        visualDetail: 'No topo você escolhe o mês, pode zerar com Resetar, puxar os dados do mês passado em Copiar Mês Anterior ou repetir para o ano todo em Replicar Meses.',
        narration:
          'Bem-vindo à tela de Programação do Orçamento! Olhando aqui no topo, você primeiro escolhe o mês e o ano. Se quiser limpar tudo, basta clicar em Resetar. Se já montou o orçamento no mês passado, o botão Copiar Mês Anterior traz tudo pronto para você! E o botão Replicar Meses serve para copiar esse mesmo planejamento para vários meses seguintes de uma só vez.',
        pose: 'coin'
      },
      {
        step: 2,
        badge: 'Configuração de Renda: Campo Renda Prevista (R$)',
        activeFieldId: 'renda_prevista',
        typedValue: '8000.00',
        cursorPos: { x: 25, y: 38 },
        visualTitle: '💰 Campo 1: Renda Prevista (Quanto você espera ganhar no mês)',
        visualDetail: 'Digite no campo Renda Prevista todo o dinheiro que você prevê receber no mês, como seu salário.',
        narration:
          'Agora descemos para o cartão Configuração de Renda, aqui do lado esquerdo. O primeiro campo é a Renda Prevista: nele eu clico e digito o valor total que você espera receber no mês, por exemplo oito mil reais de salário.',
        pose: 'wallet'
      },
      {
        step: 3,
        badge: 'Campo Dívidas e Cálculo Automático da Renda Real Disponível',
        activeFieldId: 'dividas_renda_real',
        cursorPos: { x: 25, y: 52 },
        visualTitle: '🧮 Campo 2: Dívidas a Abater e Quadro Renda Real Disponível',
        visualDetail: 'Se tiver alguma dívida prioritária, informe no campo Dívidas. O sistema desconta sozinho e mostra sua Renda Real Disponível!',
        narration:
          'Logo abaixo temos o campo Dívidas a serem abatidas da renda: se você tem um acordo ou desconto que já sai direto do seu pagamento, coloque aqui. Caso não tenha, deixe zero. Veja que o quadro dourado Renda Real Disponível faz a conta sozinho, mostrando quanto dinheiro livre você realmente tem para planejar o mês!',
        pose: 'gold'
      },
      {
        step: 4,
        badge: 'Gráfico de Distribuição Inicial (Princípio 50-20-20-0-10)',
        activeFieldId: 'orc_grafico',
        cursorPos: { x: 74, y: 42 },
        visualTitle: '📊 Distribuição do Orçamento (Princípio 50% - 20% - 20% - 0% - 10%)',
        visualDetail: 'O sistema já inicia configurado com 50% Despesas Fixas, 20% Lazer, 20% Educação, 0% Investimentos e 10% Reserva de Emergência.',
        narration:
          'E aqui do lado direito fica o cartão Distribuição do Orçamento! Para facilitar sua vida, o sistema já vem iniciado com o princípio cinquenta, vinte, vinte, zero e dez: cinquenta por cento para Despesas Fixas, vinte por cento para Lazer, vinte por cento para Educação, zero por cento para Investimentos e dez por cento para Reserva de Emergência!',
        pose: 'coin'
      }
    ]
  },
  {
    id: 'orcamento_tabela',
    pageGroup: '/orcamento',
    partLabel: '🎬 Vídeo 2: Tabela de Metas (Princípio 50-20-20-0-10) e Salvar',
    title: 'Orçamento (Parte 2): Tabela Metas por Categoria (50-20-20-0-10) e Botão Salvar',
    shortLabel: '🏷️ Orçamento (Parte 2)',
    route: '/orcamento',
    mp4Url: '/videos/manual/orcamento_tabela.mp4',
    mascotPose: 'gold',
    screenHeader: '🏷️ Programação do Orçamento • Parte 2',
    scenes: [
      {
        step: 1,
        badge: 'Barra de Resumo: Renda Real, Já Configurado e Falta Configurar',
        activeFieldId: 'meta_cat',
        cursorPos: { x: 65, y: 66 },
        visualTitle: '📋 Barra de Alocação: Renda Real | Já Configurado | Falta Configurar',
        visualDetail: 'Antes da tabela, o sistema mostra quanto da sua renda já foi distribuído nos potes e quanto ainda falta planejar.',
        narration:
          'Neste segundo vídeo do Orçamento, vamos entender a tabela Metas por Categoria! Repare primeiro na barra de resumo logo acima da tabela: ela mostra a sua Renda Real, quanto você Já Configurou e quanto ainda Falta Configurar até fechar cem por cento.',
        pose: 'coin'
      },
      {
        step: 2,
        badge: 'Botão Único Modo: R$ ⇄ % + Parâmetros 50-20-20-0-10 e Subcategorias',
        activeFieldId: 'meta_cat',
        cursorPos: { x: 40, y: 78 },
        visualTitle: '🎛️ Botão Único "Modo: R$ ⇄ %" + Metas por Categoria e Subcategoria',
        visualDetail: 'Alterne todas as metas entre Reais (R$) e Porcentagem (%) com 1 clique e expanda cada categoria para definir tetos das subcategorias!',
        narration:
          'Na tabela, cada linha começa com o princípio recomendado cinquenta, vinte, vinte, zero e dez! No topo da tabela, você tem o botão único Modo R cifrão e Porcentagem para trocar todas as categorias e subcategorias de uma só vez. E clicando na categoria, você também pode definir metas para cada subcategoria!',
        pose: 'wallet'
      },
      {
        step: 3,
        badge: 'Colunas Planejado, Gasto Atual e Disponível',
        activeFieldId: 'meta_cat',
        cursorPos: { x: 82, y: 82 },
        visualTitle: '📈 Colunas Planejado, Gasto Atual e Disponível',
        visualDetail: 'O sistema converte a meta em reais na coluna Planejado, soma suas despesas lançadas em Gasto Atual e mostra a sobra em Disponível.',
        narration:
          'Olha como as três últimas colunas trabalham para você: a coluna Planejado mostra o teto em reais daquela categoria; a coluna Gasto Atual soma sozinha tudo o que você lançou lá na tela de Despesas; e a coluna Disponível mostra quanto dinheiro ainda sobra livre naquele pote!',
        pose: 'bill'
      },
      {
        step: 4,
        badge: 'Botão Azul Salvar Orçamento no Canto Superior Direito',
        activeFieldId: 'btn_salvar',
        cursorPos: { x: 88, y: 12 },
        visualTitle: '💾 Clicando em "Salvar Orçamento" para Gravar Tudo',
        visualDetail: 'Sempre que terminar de ajustar suas metas, clique no botão azul Salvar Orçamento no topo direito.',
        narration:
          'Depois de distribuir as metas das suas categorias até fechar cem por cento na linha Total, suba o mouse até o botão azul Salvar Orçamento no canto superior direito e clique nele! Pronto: seu orçamento mensal está salvo e o nosso Quiz já consegue avaliar suas compras!',
        pose: 'gold'
      }
    ]
  },

  // ============================================================================
  // DESPESAS — PARTE 1 (FORMULÁRIO COMPLETO 11 CAMPOS) & PARTE 2 (FILTROS, RESUMO, TABELA E EDIÇÃO EM MASSA)
  // ============================================================================
  {
    id: 'despesas',
    pageGroup: '/despesas',
    partLabel: '🎬 Vídeo 1: Como Cadastrar Nova Despesa (Todos os 11 Campos)',
    title: 'Despesas (Parte 1): Explicando Todos os Campos de "Adicionar Nova Despesa"',
    shortLabel: '💸 Despesas (Parte 1)',
    route: '/despesas',
    mp4Url: '/videos/manual/despesas.mp4',
    mascotPose: 'bill',
    screenHeader: '💸 Despesas • Parte 1: Adicionar Nova Despesa',
    scenes: [
      {
        step: 1,
        stageViewMode: 'form',
        viewMode: 'form',
        badge: 'Botões Exportar e + Nova Despesa no Topo',
        activeFieldId: 'btn_nova_despesa',
        cursorPos: { x: 92, y: 8 },
        visualTitle: '➕ Botão Vermelho "+ Nova Despesa" e Botão "Exportar"',
        visualDetail: 'Clique no botão vermelho + Nova Despesa no canto superior direito para abrir o quadro branco Adicionar Nova Despesa.',
        narration:
          'Vamos aprender a usar toda a tela de Despesas passo a passo! No topo direito você tem o botão Exportar e o botão vermelho Nova Despesa. Quando você clica em Nova Despesa, abre exatamente este quadro branco chamado Adicionar Nova Despesa.',
        pose: 'bill'
      },
      {
        step: 2,
        viewMode: 'form',
        badge: 'Linha 1: Campos Descrição e Valor (R$)',
        activeFieldId: 'descricao',
        typedValue: 'Supermercado da Semana',
        cursorPos: { x: 25, y: 24 },
        visualTitle: '📝 Campo 1: Descrição  |  💰 Campo 2: Valor (R$)',
        visualDetail: 'Na primeira linha você digita a Descrição (ex: Aluguel, Conta de Luz, Supermercado) e ao lado o Valor gasto em reais.',
        narration:
          'Na primeira linha do formulário temos dois campos obrigatórios: à esquerda, no campo Descrição, você escreve onde ou com o quê gastou, como Aluguel, Conta de Luz ou Supermercado. Ao lado direito, no campo Valor, você digita quanto custou em reais, por exemplo quatrocentos e vinte reais.',
        pose: 'coin'
      },
      {
        step: 3,
        viewMode: 'form',
        badge: 'Linha 2: Data despesa (sistema) e Cartão / Forma de Pagamento (Alerta Dívida Futura)',
        activeFieldId: 'data_despesa',
        cursorPos: { x: 52, y: 36 },
        visualTitle: '📅 Data despesa  |  💳 Cartão / Forma de Pagamento (⚠️ Cartão = Dívida Futura!)',
        visualDetail: 'Ao escolher um Cartão de Crédito, o sistema avisa na hora que você está criando uma DÍVIDA FUTURA para o próximo mês! Já Dinheiro, PIX e Débito saem à vista.',
        narration:
          'Na segunda linha, à esquerda está a Data da despesa no sistema. Ao lado direito fica o Cartão ou Forma de Pagamento: sempre que você escolher um Cartão de Crédito, o sistema exibe um alerta lembrando que passar no cartão é uma Dívida Futura que vai cobrar do seu próximo salário! Já se escolher Dinheiro, PIX ou Débito, o pagamento é à vista sem criar dívida futura.',
        pose: 'wallet'
      },
      {
        step: 4,
        viewMode: 'form',
        badge: 'Linha 3: Data compra retroativo (opcional) e Categoria',
        activeFieldId: 'data_compra_cat',
        cursorPos: { x: 70, y: 48 },
        visualTitle: '🛍️ Campo 5: Data compra retroativo (opcional)  |  🏷️ Campo 6: Categoria',
        visualDetail: 'Se a compra foi feita em um dia anterior ao lançamento de hoje, informe em Data compra retroativo (opcional). Ao lado, escolha a Categoria.',
        narration:
          'Na terceira linha, à esquerda temos a Data compra retroativo opcional, com um botãozinho de ajuda: use esse campo quando você estiver lançando hoje uma compra que fez dias atrás, para guardar o dia exato da compra. E à direita escolha a Categoria do seu Orçamento, como Despesas Fixas, Lazer ou Educação.',
        pose: 'coin'
      },
      {
        step: 5,
        viewMode: 'form',
        badge: 'Linha 4: Subcategoria e Status de Pagamento (Pendente ou Pago)',
        activeFieldId: 'subcat_status',
        cursorPos: { x: 70, y: 60 },
        visualTitle: '📂 Campo 7: Subcategoria  |  ✅ Campo 8: Status de Pagamento',
        visualDetail: 'Escolha a Subcategoria (ex: Moradia, Mercado) e marque o Status como Pendente (ainda vai pagar) ou Pago (já pagou).',
        narration:
          'Na quarta linha, à esquerda você escolhe a Subcategoria para detalhar melhor o gasto, como Moradia, Mercado ou Saúde. Ao lado direito fica o Status de Pagamento: escolha Pendente se for uma conta que você ainda vai pagar no futuro, ou mude para Pago se o dinheiro já saiu da sua conta!',
        pose: 'bill'
      },
      {
        step: 6,
        viewMode: 'form',
        badge: 'Linha 5 e 6: Data de Vencimento (opcional) e Observações (opcional)',
        activeFieldId: 'cartao_obs',
        typedValue: 'Compra mensal da família no supermercado',
        cursorPos: { x: 30, y: 74 },
        visualTitle: '📅 Campo 9: Data de Vencimento (opcional)  |  🗒️ Campo 10: Observações (opcional)',
        visualDetail: 'A Data de Vencimento é preenchida sozinha pelo cartão ou pode ser informada para boletos e outros débitos. Abaixo, anote detalhes em Observações.',
        narration:
          'Na quinta linha fica a Data de Vencimento opcional, que já vem preenchida se você escolheu um cartão acima, ou pode ser usada para anotar o vencimento de boletos e outros débitos. E logo abaixo você tem a caixa Observações opcional para escrever qualquer lembrete importante.',
        pose: 'wallet'
      },
      {
        step: 7,
        viewMode: 'form',
        badge: 'Caixinha: Parcelar despesa (Cálculo Automático das Parcelas)',
        activeFieldId: 'parcelado',
        cursorPos: { x: 25, y: 86 },
        visualTitle: '🔢 Caixinha 1: "Parcelar despesa" + Número de Parcelas',
        visualDetail: 'Ao marcar Parcelar despesa, o sistema abre o campo Número de Parcelas, mostra o valor de cada prestação e lança nos próximos meses sozinho!',
        narration:
          'Mais embaixo temos a primeira caixinha chamada Parcelar despesa: se você comprou algo dividido em várias vezes, marque essa caixinha! Na mesma hora abre o campo Número de Parcelas: você digita em quantas vezes dividiu e o sistema já mostra o valor de cada parcela e espalha automaticamente nos próximos meses!',
        pose: 'gold'
      },
      {
        step: 8,
        viewMode: 'form',
        badge: 'Caixinha: Somar ao Orçamento e Relatórios + Botão Adicionar Despesa',
        activeFieldId: 'somar_salvar',
        cursorPos: { x: 90, y: 94 },
        visualTitle: '☑️ "Somar ao Orçamento e Relatórios" + Botão Verde "Adicionar Despesa"',
        visualDetail: 'Mantenha marcada a opção Somar ao Orçamento e clique no botão verde Adicionar Despesa no canto inferior direito.',
        narration:
          'Por último, deixe marcada a caixinha azul Somar ao Orçamento e Relatórios para que esse gasto seja descontado da sua meta do mês. Depois é só clicar no botão verde Adicionar Despesa aqui no canto inferior direito, ou em Cancelar se quiser fechar sem salvar!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'despesas_lista',
    pageGroup: '/despesas',
    partLabel: '🎬 Vídeo 2: Filtros, Resumo, Lista e Edição em Massa',
    title: 'Despesas (Parte 2): Como Usar os Filtros, Resumo, Lista e Edição em Massa',
    shortLabel: '💸 Despesas (Parte 2)',
    route: '/despesas',
    mp4Url: '/videos/manual/despesas_lista.mp4',
    mascotPose: 'coin',
    screenHeader: '💸 Despesas • Parte 2: Filtros, Resumo e Lista',
    scenes: [
      {
        step: 1,
        viewMode: 'list',
        badge: 'Painel de Filtros Completo da Tela de Despesas',
        activeFieldId: 'filtros_despesas',
        cursorPos: { x: 50, y: 20 },
        visualTitle: '🔍 Quadro de Filtros: Categoria, Subcategoria, Mês, Ano, Datas, Busca e Status',
        visualDetail: 'Filtre suas contas por Categoria, Subcategoria, Mês, Ano, intervalo de Datas, palavra-chave ou veja apenas contas Pendentes!',
        narration:
          'Neste segundo vídeo de Despesas, vamos conhecer a parte de baixo da tela! Primeiro temos o quadro de Filtros: nele você pode filtrar suas contas por Categoria, Subcategoria, Mês e Ano, ou procurar apenas as contas que estão com Status Pendente para saber o que falta pagar. Para voltar a ver tudo, basta clicar em Limpar Filtros!',
        pose: 'coin'
      },
      {
        step: 2,
        viewMode: 'list',
        badge: 'Os 3 Cartões Coloridos de Resumo',
        activeFieldId: 'cards_despesas',
        cursorPos: { x: 50, y: 45 },
        visualTitle: '📊 Cartões: Total de Despesas (Vermelho), Categorias (Azul) e Subcategorias (Amarelo)',
        visualDetail: 'Mostram instantaneamente a soma em reais de todas as despesas filtradas e quantas categorias foram utilizadas.',
        narration:
          'Logo abaixo dos filtros ficam os três cartões de resumo: o cartão vermelho mostra o Total de Despesas somado na hora e a quantidade de lançamentos; o cartão azul mostra quantas Categorias ativas você usou; e o cartão amarelo mostra quantas Subcategorias estão ativas no período.',
        pose: 'wallet'
      },
      {
        step: 3,
        viewMode: 'list',
        badge: 'Tabela Lista de Despesas: Status Clicável, Editar e Excluir',
        activeFieldId: 'tabela_despesas',
        cursorPos: { x: 78, y: 76 },
        visualTitle: '📋 Tabela Lista de Despesas (Ordenação, Status Pago/Pendente e Ações)',
        visualDetail: 'Clique sobre o selo Pendente na tabela para mudá-lo para Pago na hora, ou use os ícones de lápis e lixeira à direita.',
        narration:
          'Mais abaixo fica a Lista de Despesas com todas as suas contas organizadas por Data, Descrição, Categoria, Subcategoria, Valor e Status. Uma dica de ouro: quando você pagar uma conta que estava Pendente, basta clicar direto em cima da palavrinha Pendente na tabela que ela muda para Pago na mesma hora! E nos ícones à direita você pode editar ou excluir qualquer linha.',
        pose: 'bill'
      },
      {
        step: 4,
        viewMode: 'list',
        badge: 'Edição em Massa: Marcar Várias Despesas de Uma Só Vez',
        activeFieldId: 'bulk_despesas',
        cursorPos: { x: 65, y: 58 },
        visualTitle: '⚡ Ações Rápidas em Massa: "Marcar Selecionados como Pago" e "Excluir Selecionados"',
        visualDetail: 'Marque as caixinhas na primeira coluna da tabela para pagar várias contas juntas ou alterar a categoria de vários itens de uma vez!',
        narration:
          'E se você quiser dar baixa em várias contas de uma vez só? Basta marcar as caixinhas na primeira coluna da tabela! Automaticamente aparece o painel Editar Despesas Selecionadas com os botões rápidos Marcar Selecionados como Pago e Excluir Selecionados, além da opção de trocar a categoria de vários gastos juntos!',
        pose: 'gold'
      }
    ]
  },

  // ============================================================================
  // RECEITAS — PARTE 1 (FORMULÁRIO COMPLETO) & PARTE 2 (FILTROS, RESUMO E TABELA)
  // ============================================================================
  {
    id: 'receitas',
    pageGroup: '/receitas',
    partLabel: '🎬 Vídeo 1: Como Cadastrar Nova Receita (Todos os Campos)',
    title: 'Receitas (Parte 1): Explicando Todos os Campos de "Nova Receita"',
    shortLabel: '📈 Receitas (Parte 1)',
    route: '/receitas',
    mp4Url: '/videos/manual/receitas.mp4',
    mascotPose: 'wallet',
    screenHeader: '📈 Receitas • Parte 1: Nova Receita',
    scenes: [
      {
        step: 1,
        viewMode: 'form',
        badge: 'Botão Verde + Nova Receita e Campo Descrição * (Linha 1 - Esquerda)',
        activeFieldId: 'rec_desc',
        typedValue: 'Salário Mensal Empresa',
        cursorPos: { x: 25, y: 26 },
        visualTitle: '➕ Botão "+ Nova Receita"  |  📝 Campo 1: Descrição *',
        visualDetail: 'Clique no botão verde + Nova Receita no topo direito e digite a Descrição da entrada (ex: Salário, Venda, Freelance).',
        narration:
          'Bem-vindo à tela de Receitas, onde registramos todo o dinheiro que entra no seu bolso! Ao clicar no botão verde Nova Receita no canto superior direito, abre este formulário. Na primeira linha à esquerda, no campo Descrição, você escreve de onde veio o dinheiro, como Salário, Venda ou Freelance.',
        pose: 'wallet'
      },
      {
        step: 2,
        viewMode: 'form',
        badge: 'Linha 1 - Direita: Campo Valor * ao Lado da Descrição',
        activeFieldId: 'rec_valor_data',
        typedValue: '8000.00',
        cursorPos: { x: 72, y: 26 },
        visualTitle: '💵 Campo 2: Valor * (Logo ao lado da Descrição na Linha 1)',
        visualDetail: 'Digite o Valor recebido em reais logo ao lado da Descrição para agilizar o seu lançamento.',
        narration:
          'Logo ao lado direito da Descrição, ainda na primeira linha, fica o campo Valor: aqui você digita quanto dinheiro entrou na sua conta, por exemplo oito mil reais de salário!',
        pose: 'coin'
      },
      {
        step: 3,
        viewMode: 'form',
        badge: 'Linha 2: Campos Quantidade de Títulos * e Data *',
        activeFieldId: 'rec_qtd',
        cursorPos: { x: 35, y: 44 },
        visualTitle: '🔢 Campo 3: Quantidade de Títulos *  |  📅 Campo 4: Data *',
        visualDetail: 'Em Quantidade de Títulos deixe 1 para ganho único ou digite 6/12 para repetir nos próximos meses. Ao lado, escolha a Data.',
        narration:
          'Na segunda linha, à esquerda temos a Quantidade de Títulos: deixe um para ganho único ou digite seis ou doze para o sistema criar os meses seguintes sozinho! E à direita, no campo Data, escolha o dia em que o dinheiro entrou na conta.',
        pose: 'wallet'
      },
      {
        step: 4,
        viewMode: 'form',
        badge: 'Linha 3: Categoria * e Subcategoria',
        activeFieldId: 'rec_cat_sub',
        cursorPos: { x: 55, y: 58 },
        visualTitle: '🏷️ Campo 5: Categoria *  |  📂 Campo 6: Subcategoria',
        visualDetail: 'Selecione a Categoria (ex: Receita Principal, Renda Extra) e depois a Subcategoria (ex: Salário Principal, Freelance).',
        narration:
          'Na terceira linha, você escolhe à esquerda a Categoria da sua entrada, como Receita Principal, Renda Extra ou Investimentos. Assim que você escolhe a Categoria, o campo Subcategoria à direita é liberado para você detalhar se foi Salário Principal, Décimo Terceiro, Freelance ou Dividendos!',
        pose: 'coin'
      },
      {
        step: 5,
        viewMode: 'form',
        badge: 'Campo Observações (Opcional)',
        activeFieldId: 'rec_obs',
        typedValue: 'Pagamento mensal depositado em conta corrente',
        cursorPos: { x: 40, y: 74 },
        visualTitle: '🗒️ Campo 7: Observações (Opcional)',
        visualDetail: 'Use este espaço livre caso queira anotar o nome do cliente, número da nota fiscal ou qualquer detalhe extra.',
        narration:
          'Logo abaixo temos a caixa de Observações opcional: aqui você pode anotar livremente o nome do cliente que te pagou, o banco onde caiu o dinheiro ou qualquer detalhe que queira lembrar depois.',
        pose: 'bill'
      },
      {
        step: 6,
        viewMode: 'form',
        badge: 'Caixinhas Recorrente e Somar ao Orçamento + Botão Adicionar Receita',
        activeFieldId: 'rec_checks_salvar',
        cursorPos: { x: 75, y: 92 },
        visualTitle: '☑️ "Receita recorrente" + "Somar ao Orçamento" + Botão Verde "Adicionar Receita"',
        visualDetail: 'Marque Receita recorrente se ela se repete todo mês, mantenha Somar ao Orçamento marcado e clique no botão verde Adicionar Receita!',
        narration:
          'Para terminar, temos duas caixinhas muito importantes: marque Receita recorrente mensal se esse ganho se repete todo mês, e mantenha marcada a opção Somar ao Orçamento e Relatórios para que esse dinheiro entre no saldo do seu Dashboard. Depois é só clicar no botão verde Adicionar Receita!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'receitas_lista',
    pageGroup: '/receitas',
    partLabel: '🎬 Vídeo 2: Filtros, Cartões de Resumo e Tabela de Receitas',
    title: 'Receitas (Parte 2): Como Usar os Filtros, Resumo e Tabela de Receitas',
    shortLabel: '📈 Receitas (Parte 2)',
    route: '/receitas',
    mp4Url: '/videos/manual/receitas_lista.mp4',
    mascotPose: 'gold',
    screenHeader: '📈 Receitas • Parte 2: Filtros, Resumo e Lista',
    scenes: [
      {
        step: 1,
        viewMode: 'list',
        badge: 'Usando o Painel de Filtros de Receitas',
        activeFieldId: 'rec_filtros',
        cursorPos: { x: 50, y: 22 },
        visualTitle: '🔍 Quadro de Filtros: Categoria, Subcategoria, Mês, Ano, Datas e Descrição',
        visualDetail: 'Filtre suas receitas por período ou categoria para conferir quanto ganhou em um mês específico.',
        narration:
          'Neste segundo vídeo de Receitas, vemos como consultar tudo o que você já cadastrou! No quadro de Filtros você pode escolher uma Categoria, um Mês, um Ano ou buscar pelo nome da entrada. E se quiser ver todas novamente, clique em Limpar Filtros.',
        pose: 'coin'
      },
      {
        step: 2,
        viewMode: 'list',
        badge: 'Os 3 Cartões de Resumo e a Tabela de Receitas',
        activeFieldId: 'rec_resumo_tabela',
        cursorPos: { x: 50, y: 65 },
        visualTitle: '📊 Cartões (Total, Categorias e Subcategorias) + Tabela de Receitas',
        visualDetail: 'Confira o Total recebido em verde e edite ou exclua qualquer lançamento nos ícones de Ações da tabela.',
        narration:
          'Logo abaixo, o cartão verde mostra o Total somado de todas as receitas da lista, acompanhado dos cartões de Categorias e Subcategorias ativas. E na tabela lá embaixo você confere cada recebimento e pode clicar no lápis para editar um valor na própria linha ou na lixeira para excluir!',
        pose: 'gold'
      }
    ]
  },

  // ============================================================================
  // DASHBOARD, CARTÕES, VIAGENS, RELATÓRIOS, DRE, BACKUP, CONFIGURAÇÕES E QUIZ
  // ============================================================================
  {
    id: 'dashboard',
    pageGroup: '/dashboard',
    partLabel: '🎬 Vídeo Completo: 5 Cartões do Fluxo de Caixa, Guia Inicial, Jogo de Cards e Planilha',
    title: 'Dashboard: 5 Cartões do Fluxo de Caixa, Guia Inicial, Jogo de Cards e Importar Planilha',
    shortLabel: '📊 Dashboard',
    route: '/dashboard',
    mp4Url: '/videos/manual/dashboard.mp4',
    mascotPose: 'gold',
    screenHeader: '📊 Dashboard • Visão Geral e Fluxo de Caixa',
    scenes: [
      {
        step: 1,
        badge: 'Botões do Topo: Guia Inicial, Jogo de Cards, Vídeo-Aula e Filtro de Mês/Ano',
        activeFieldId: 'filtro_mes',
        cursorPos: { x: 68, y: 12 },
        visualTitle: '✨ Guia Inicial • 🃏 Jogo de Cards • 🎬 Vídeo-Aula • 📅 Seletor de Mês/Ano',
        visualDetail: 'No topo do Dashboard você abre o Guia Inicial passo a passo, brinca no Jogo de Cards 3D de finanças, assiste à Vídeo-Aula (1x/1.25x/1.5x) e escolhe o Mês/Ano.',
        narration:
          'Aqui na tela de Dashboard você tem o comando completo do seu bolso! No topo direito, você pode abrir a qualquer momento o Guia Inicial com letras grandes, jogar o nosso Jogo de Cards de perguntas e respostas sobre finanças pessoais, assistir à Vídeo-Aula com controle de velocidade e escolher o Mês e Ano que deseja analisar.',
        pose: 'coin'
      },
      {
        step: 2,
        badge: 'Os 5 Cartões do Fluxo de Caixa: Sobra Anterior, Entrou, Saiu, Caixa Hoje e Performance',
        activeFieldId: 'cards_resumo',
        cursorPos: { x: 50, y: 38 },
        visualTitle: '💰 1. Sobrou Mês Ant. • 2. Entrou • 3. Saiu • 4. Disponível Hoje • 5. Performance',
        visualDetail: 'Os 5 cartões numerados mostram passo a passo: quanto veio do mês passado + quanto entrou - quanto saiu = quanto você tem livre hoje no caixa!',
        narration:
          'Logo abaixo ficam os cinco cartões numerados do seu Fluxo de Caixa: o cartão um mostra quanto Sobrou do Mês Anterior; o dois soma tudo o que Entrou Este Mês; o três soma tudo o que Saiu Este Mês; o quatro entrega na hora quanto está Disponível no Caixa Hoje; e o quinto mostra a Performance da sua Renda no mês!',
        pose: 'wallet'
      },
      {
        step: 3,
        badge: 'Acompanhamento de Metas por Categoria e Gráficos no Dashboard',
        activeFieldId: 'mapa_calor',
        cursorPos: { x: 50, y: 74 },
        visualTitle: '🚦 Barras de Progresso das Metas do Orçamento e Gráficos',
        visualDetail: 'Acompanhe em tempo real quanto já consumiu da meta de cada categoria configurada no seu Orçamento.',
        narration:
          'Mais abaixo, o Dashboard mostra as barras de progresso das metas que você configurou lá no Orçamento, além dos gráficos de evolução mensal e distribuição de gastos por categoria!',
        pose: 'bill'
      },
      {
        step: 4,
        badge: 'Botão Verde Importar Planilha no Topo do Dashboard',
        activeFieldId: 'btn_importar',
        cursorPos: { x: 75, y: 12 },
        visualTitle: '📥 Botão Verde "Importar Planilha" (Excel / CSV)',
        visualDetail: 'Traga seus lançamentos de uma planilha pronta em segundos e marque a opção de ignorar títulos zerados se desejar.',
        narration:
          'E se você já anotava suas contas em uma planilha do Excel, basta clicar no botão verde Importar Planilha aqui no topo: você escolhe o arquivo do seu computador, pode marcar a opção de ignorar lançamentos com valor zero e importa tudo de uma vez!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'cartoes',
    pageGroup: '/cartoes',
    partLabel: '🎬 Vídeo Completo: 1. Cartões de Crédito (Faturas Futuras) e 2. À Vista / Dinheiro / PIX',
    title: 'Formas de Pagamento: Cartões de Crédito (Dívida Futura) vs. Pagamentos à Vista (Dinheiro, PIX, Débito e Vales)',
    shortLabel: '💳 Formas de Pagto',
    route: '/cartoes',
    mp4Url: '/videos/manual/cartoes.mp4',
    mascotPose: 'wallet',
    screenHeader: '💳 Formas de Pagamento (Cartões e À Vista)',
    scenes: [
      {
        step: 1,
        badge: 'Bloco 1: Cartões de Crédito (Faturas Futuras — Dívida Futura D+30)',
        activeFieldId: 'card_nome',
        cursorPos: { x: 45, y: 35 },
        visualTitle: '💳 1. Cartões de Crédito (Faturas Futuras — Lembre-se: É Dívida Futura!)',
        visualDetail: 'Cadastre seus cartões de crédito e escolha o dia de vencimento da fatura. Tudo o que passar aqui vira uma conta obrigatória no próximo mês!',
        narration:
          'Na tela de Formas de Pagamento separamos tudo em dois blocos muito claros para você não cair em armadilhas! No primeiro bloco ficam os seus Cartões de Crédito, que geram Fatura Futura. Lembre-se sempre: passar o cartão de crédito é fazer uma Dívida Futura que será cobrada do seu próximo salário!',
        pose: 'wallet'
      },
      {
        step: 2,
        badge: 'Bloco 2: À Vista, Débito & Benefícios (Dinheiro Fixo, PIX, Débito e Ticket)',
        activeFieldId: 'card_datas',
        cursorPos: { x: 50, y: 78 },
        visualTitle: '⚡ 2. À Vista, Débito & Benefícios (Saída Imediata D+0 — Sem Dívida Futura)',
        visualDetail: 'A linha Dinheiro já vem fixa no sistema! Você também pode adicionar PIX, Cartão de Débito e Vale Refeição/Alimentação com 1 clique.',
        narration:
          'Já no segundo bloco ficam os pagamentos À Vista, Débito e Benefícios, que saem na mesma hora da conta sem gerar fatura futura! A forma Dinheiro já vem fixa de fábrica para você, e com um clique nos botões rápidos você adiciona PIX, Cartão de Débito ou Ticket Alimentação!',
        pose: 'coin'
      },
      {
        step: 3,
        badge: 'Conferindo Compras de Cada Mês e Salvando Alterações',
        activeFieldId: 'card_salvar',
        cursorPos: { x: 90, y: 12 },
        visualTitle: '💾 Tabela Completa de Janeiro a Dezembro Sem Rolagem + Botão Salvar',
        visualDetail: 'Veja os 12 meses do ano inteiro na mesma tela, clique nos valores para abrir os itens lançados e clique em Salvar Alterações.',
        narration:
          'Nas duas tabelas você enxerga os doze meses de janeiro a dezembro lado a lado! Basta clicar sobre qualquer mês preenchido para ver a lista exata de compras daquela fatura ou forma à vista, e clicar no botão azul Salvar Alterações no topo direito quando criar um item novo!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'viagens',
    pageGroup: '/viagens',
    partLabel: '🎬 Vídeo Completo: Planejamento de Viagens, Passagens, Carro, Hotel e Câmbio',
    title: 'Viagens: Como Criar Roteiros, Simular Transporte, Hotel, Alimentação e Câmbio',
    shortLabel: '✈️ Viagens',
    route: '/viagens',
    mp4Url: '/videos/manual/viagens.mp4',
    mascotPose: 'coin',
    screenHeader: '✈️ Planejamento de Viagens',
    scenes: [
      {
        step: 1,
        badge: 'Criando uma Nova Viagem: Destino, Datas, Moeda e Perfil de Risco',
        activeFieldId: 'via_dest',
        cursorPos: { x: 88, y: 12 },
        visualTitle: '✈️ Botão "+ Nova Viagem" e Abas do Planejador',
        visualDetail: 'Clique em + Nova Viagem para definir o destino, datas de ida e volta, a moeda principal (R$, Dólar, Euro) e o colchão de segurança.',
        narration:
          'No módulo de Planejamento de Viagens, você planeja suas férias sem sustos! Clique em Nova Viagem no topo para informar o destino, a data de ida e volta, a moeda do país e o seu perfil de segurança, que já separa uma reserva extra para imprevistos.',
        pose: 'coin'
      },
      {
        step: 2,
        badge: 'Navegando pelas Abas: Transporte, Hospedagem, Alimentação, Câmbio e Itens',
        activeFieldId: 'via_gastos',
        cursorPos: { x: 50, y: 55 },
        visualTitle: '🏨 Simuladores de Passagens/Carro, Hotel, Alimentação com Gorjetas e Câmbio',
        visualDetail: 'Use cada aba da tela para calcular passagens e bagagens, combustível e pedágio de carro, diárias de hotel, refeições e conversão de moeda com IOF!',
        narration:
          'Depois, basta navegar pelas abas da tela: em Transporte você simula passagens aéreas com bagagem ou viagem de carro com combustível e pedágio; em Hospedagem calcula as diárias; em Alimentação estima café, almoço e jantar já com gorjetas; e em Câmbio vê a cotação comercial ao vivo com taxas!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'relatorios',
    pageGroup: '/relatorios',
    partLabel: '🎬 Vídeo Completo: Explicação Simples do Professor FIN, Orçamento e Custo de Vida',
    title: 'Relatórios: Explicação Simples do Professor FIN, Acompanhamento de Orçamento e Custo de Vida',
    shortLabel: '📑 Relatórios',
    route: '/relatorios',
    mp4Url: '/videos/manual/relatorios.mp4',
    mascotPose: 'bill',
    screenHeader: '📑 Relatórios Financeiros e Guia de Saída das Dívidas',
    scenes: [
      {
        step: 1,
        badge: 'Explicação Simples do Professor FIN (Termômetro do Mês e Alerta do Cartão)',
        activeFieldId: 'rel_painel',
        cursorPos: { x: 50, y: 32 },
        visualTitle: '🎓 Explicação Simples do Professor FIN + 3 Passos para Sair das Dívidas',
        visualDetail: 'Logo no topo, o Professor FIN analisa suas contas em linguagem bem simples, mostra quanto você usou no Cartão (Dívida Futura) e dá 3 passos para sair das dívidas!',
        narration:
          'Na tela de Relatórios Financeiros, logo no topo você encontra a Explicação Simples do Professor FIN! Ele analisa automaticamente quanto entrou, quanto saiu e quanto você passou no cartão de crédito, lembrando que cartão é dívida futura, e mostra três passos super fáceis para você sair das dívidas e fazer seu dinheiro sobrar!',
        pose: 'bill'
      },
      {
        step: 2,
        badge: 'Acompanhamento de Orçamento, Custo de Vida e Mapa de Calor (Grade 2x4)',
        activeFieldId: 'rel_export',
        cursorPos: { x: 50, y: 72 },
        visualTitle: '📊 Acompanhamento de Orçamento • Análise de Custo de Vida • Calendário Térmico',
        visualDetail: 'Escolha entre os 8 relatórios analíticos para comparar o Orçamento Planejado vs. Real, descobrir seu Custo de Vida essencial e ver o Calendário Térmico.',
        narration:
          'E logo abaixo você personaliza os oito relatórios visuais: em Acompanhamento de Orçamento você vê se respeitou o teto de cada categoria; em Análise de Custo de Vida descobre quanto custa manter sua casa funcionando todo mês; e no Calendário Térmico vê os dias econômicos em verde e os dias de maior gasto em vermelho!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'dre',
    pageGroup: '/dre',
    partLabel: '🎬 Vídeo Completo: Como Ler a DRE (Mensal, Trimestral e Anual)',
    title: 'DRE: Demonstração do Resultado do Exercício e Margem de Economia',
    shortLabel: '📊 DRE',
    route: '/dre',
    mp4Url: '/videos/manual/dre.mp4',
    mascotPose: 'bill',
    screenHeader: '📊 DRE Gerencial',
    scenes: [
      {
        step: 1,
        badge: 'Escolhendo o Período: Mensal, Trimestral ou Anual',
        activeFieldId: 'dre_periodo',
        cursorPos: { x: 80, y: 15 },
        visualTitle: '📅 Filtro de Período: Mensal, Trimestral ou Anual',
        visualDetail: 'No topo da DRE você escolhe se quer ver o fechamento de um único mês, de um trimestre inteiro ou do ano completo.',
        narration:
          'A tela de DRE mostra um raio-x profissional do seu bolso, igualzinho as empresas fazem, mas de um jeito bem simples! No topo você escolhe se quer ver o resultado Mensal, Trimestral ou do Ano inteiro.',
        pose: 'bill'
      },
      {
        step: 2,
        badge: 'Receitas (-) Despesas (=) Resultado Líquido e Margem',
        activeFieldId: 'dre_resultado',
        cursorPos: { x: 50, y: 65 },
        visualTitle: '📈 Receitas Totais (-) Despesas por Categoria (=) Resultado Líquido',
        visualDetail: 'Veja exatamente quantos por cento da sua renda consumiu em cada categoria e qual foi o seu lucro líquido no período.',
        narration:
          'A tabela começa lá em cima com todas as suas Receitas somadas, depois vai diminuindo cada categoria de Despesa uma por uma e entrega lá embaixo o seu Resultado Líquido e a sua Margem de Lucro, mostrando se o período fechou no azul!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'backup',
    pageGroup: '/backup',
    partLabel: '🎬 Vídeo Completo: Como Exportar (Excel/PDF/JSON) e Restaurar Backup',
    title: 'Backup: Como Exportar Seus Dados em Planilha/PDF e Restaurar Arquivos',
    shortLabel: '💾 Backup',
    route: '/backup',
    mp4Url: '/videos/manual/backup.mp4',
    mascotPose: 'wallet',
    screenHeader: '💾 Backup e Exportação',
    scenes: [
      {
        step: 1,
        badge: 'Exportando Seus Dados em Excel (.xlsx), PDF, CSV ou JSON',
        activeFieldId: 'bkp_export',
        cursorPos: { x: 28, y: 55 },
        visualTitle: '📥 Cartão Exportar Dados: Escolha o Conteúdo e o Formato',
        visualDetail: 'Exporte todos os dados do sistema ou apenas Despesas/Receitas em formato Excel (.xlsx), Relatório PDF, CSV ou Backup JSON.',
        narration:
          'Na tela de Backup você guarda uma cópia segura de tudo o que lançou no sistema! No cartão de Exportação, você pode escolher baixar uma planilha Excel pronta, um relatório em PDF para imprimir ou um arquivo completo de segurança JSON.',
        pose: 'wallet'
      },
      {
        step: 2,
        badge: 'Importando e Restaurando um Arquivo de Backup',
        activeFieldId: 'bkp_import',
        cursorPos: { x: 74, y: 55 },
        visualTitle: '🔄 Cartão Importar / Restaurar Backup',
        visualDetail: 'Se trocar de computador ou quiser restaurar uma cópia salva anteriormente, basta selecionar o arquivo JSON aqui.',
        narration:
          'E no cartão ao lado, se um dia você quiser restaurar um backup salvo no seu computador ou celular, basta clicar em Importar Backup, escolher o arquivo e todos os seus dados voltam na mesma hora!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'configuracoes',
    pageGroup: '/configuracoes',
    partLabel: '🎬 Vídeo Completo: Perfil, Subcategorias (R$ ⇄ %), Guia Inicial e Canal de Sugestões',
    title: 'Configurações: Perfil, Metas de Subcategorias, Rever Guia Inicial e Sugestões',
    shortLabel: '⚙️ Configurações',
    route: '/configuracoes',
    mp4Url: '/videos/manual/configuracoes.mp4',
    mascotPose: 'wallet',
    screenHeader: '⚙️ Configurações da Conta e Canal de Sugestões',
    scenes: [
      {
        step: 1,
        badge: 'Aba Perfil, Botão Rever Guia Inicial, Tema Visual e 8 Idiomas',
        activeFieldId: 'cfg_perfil',
        cursorPos: { x: 30, y: 55 },
        visualTitle: '👤 Aba Perfil + Botão "✨ Rever Guia Inicial" + Tema Claro/Escuro',
        visualDetail: 'Na primeira aba você altera nome, foto, telefone com DDI, escolhe entre Tema Claro/Escuro, troca o idioma e pode reabrir o Guia Inicial a qualquer momento.',
        narration:
          'Na tela de Configurações você deixa o sistema do seu jeito! No topo você tem o botão Rever Guia Inicial para rever os passos básicos quando quiser. Na aba Perfil você atualiza seu nome, foto, telefone com código do país e alterna entre Tema Claro, Tema Escuro e oito idiomas.',
        pose: 'wallet'
      },
      {
        step: 2,
        badge: 'Aba Categorias (Metas R$ ⇄ %), Segurança e Canal de Sugestões (financasfacil10@gmail.com)',
        activeFieldId: 'cfg_cats',
        cursorPos: { x: 72, y: 55 },
        visualTitle: '🏷️ Categorias & Subcategorias (Modo R$ ⇄ %) + 💬 Canal de Sugestões',
        visualDetail: 'Crie categorias e subcategorias com metas em R$ ou %, gerencie sua senha em Segurança e envie sugestões direto para financasfacil10@gmail.com!',
        narration:
          'Na aba Categorias você cria novas categorias e subcategorias com metas em reais ou porcentagem usando o botão único de modo! Na aba Segurança você altera sua senha, e logo abaixo na página você conta com o nosso Canal Direto de Sugestões para enviar suas ideias para financasfacil10@gmail.com!',
        pose: 'gold'
      }
    ]
  },
  {
    id: 'fin_quiz',
    pageGroup: 'quiz',
    partLabel: '🎬 Vídeo Completo: Professor FIN (3 Telas Simples), Quiz "Posso Gastar?" e Jogo de Cards 3D',
    title: 'Professor FIN (Análise ao Vivo), Quiz "Posso Gastar?" e Jogo de Cards 3D de Finanças',
    shortLabel: '🎮 Quiz & Cards',
    route: 'quiz',
    mp4Url: '/videos/manual/fin_quiz.mp4',
    mascotPose: 'gold',
    screenHeader: '🎓 Professor FIN • Quiz Posso Gastar? & Jogo de Cards 3D',
    scenes: [
      {
        step: 1,
        badge: 'Professor FIN em 3 Partes Simples + Análise Automática das Suas Contas',
        activeFieldId: 'quiz_item',
        cursorPos: { x: 35, y: 45 },
        visualTitle: '🎓 Parte 1: Suas Contas Hoje (Termômetro do Mês + Alerta do Cartão)',
        visualDetail: 'Ao abrir a ajuda do FIN, ele analisa na hora quanto você ganhou, quanto gastou e quanto passou no Cartão (Dívida Futura), com letras grandes (A-/A+)!',
        narration:
          'Quando você clica no Professor FIN no canto da tela, ele abre em três partes super simples e com letras grandes! Na primeira parte, chamada Suas Contas Hoje, eu analiso suas contas na hora e te aviso se você está economizando ou se precisa dar uma segurada no cartão de crédito, que é uma dívida futura!',
        pose: 'coin'
      },
      {
        step: 2,
        badge: 'Botão Destacado "🍬 Posso Gastar?" e o Novo "🃏 Jogo de Cards" 3D',
        activeFieldId: 'quiz_btn',
        cursorPos: { x: 65, y: 78 },
        visualTitle: '🍬 Simulador "Posso Gastar?" + 🃏 Jogo de Cards 3D (Perguntas e Respostas)',
        visualDetail: 'Simule qualquer compra antes de abrir a carteira no botão Posso Gastar e clique em Jogo de Cards para virar as 12 cartas 3D e aprender sobre Selic, CDB vs Poupança e Dívidas!',
        narration:
          'No botão amarelo destacado Posso Gastar, você simula qualquer compra antes de abrir a carteira para saber se cabe no orçamento! E clicando no Jogo de Cards, você brinca virando doze cartas em três D com perguntas e respostas super fáceis sobre cartão de crédito, Reserva de Emergência, Taxa Selic e se rende mais Poupança ou CDB!',
        pose: 'gold'
      }
    ]
  }
];

/**
 * Retorna TODOS os vídeos pertencentes a uma determinada rota (ex: Parte 1 e Parte 2 de /despesas).
 */
export function getVideosForRoute(routeOrId) {
  if (!routeOrId) return [FIN_MANUAL_VIDEOS[0]];
  const clean = String(routeOrId).toLowerCase().trim();

  const matchingByGroup = FIN_MANUAL_VIDEOS.filter(
    (v) =>
      v.pageGroup === clean ||
      (v.route && v.route.startsWith('/') && clean.startsWith(v.route))
  );

  if (matchingByGroup.length > 0) return matchingByGroup;

  const byId = FIN_MANUAL_VIDEOS.find((v) => v.id === clean);
  if (byId) {
    return FIN_MANUAL_VIDEOS.filter((v) => v.pageGroup === byId.pageGroup);
  }

  return [FIN_MANUAL_VIDEOS[0]];
}

/**
 * Retorna o vídeo correspondente à rota atual ou ao ID solicitado.
 */
export function getVideoForRouteOrId(routeOrId) {
  if (!routeOrId) return FIN_MANUAL_VIDEOS[0];
  const clean = String(routeOrId).toLowerCase().trim();

  const byId = FIN_MANUAL_VIDEOS.find((v) => v.id === clean);
  if (byId) return byId;

  const byRoute = FIN_MANUAL_VIDEOS.find((v) => clean.startsWith(v.route));
  if (byRoute) return byRoute;

  return FIN_MANUAL_VIDEOS[0];
}
