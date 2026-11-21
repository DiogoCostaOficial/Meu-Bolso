/**
 * MOTOR MULTILÍNGUE DO FIN (8 IDIOMAS: pt-BR, en, es, pt-PT, it, zh, fr, de)
 * - Segue automaticamente o idioma selecionado no sistema (LanguageContext)
 * - Também detecta automaticamente caso o cliente digite uma pergunta em outro idioma (ex: Inglês ou Espanhol)
 * - Traduz legendas, passos e narração de voz (SpeechSynthesis) dos Vídeos Curtos do Manual, Quiz e Respostas do FIN.
 */

export const SPEECH_LOCALE_BY_LANG = {
  'pt-BR': 'pt-BR',
  'pt-PT': 'pt-PT',
  en: 'en-US',
  es: 'es-ES',
  it: 'it-IT',
  zh: 'zh-CN',
  fr: 'fr-FR',
  de: 'de-DE'
};

export const LANGUAGE_NAMES_FOR_GEMINI = {
  'pt-BR': 'Português do Brasil (pt-BR)',
  'pt-PT': 'Português de Portugal (pt-PT)',
  en: 'English (en-US)',
  es: 'Español (es)',
  it: 'Italiano (it)',
  zh: 'Mandarin Chinese / 中文 (zh-CN)',
  fr: 'Français (fr)',
  de: 'Deutsch (de)'
};

/**
 * Detecta se a pergunta digitada pelo cliente está claramente em outro idioma.
 * Caso contrário, retorna o idioma ativo do sistema (activeLang).
 */
export function detectQuestionLanguage(questionText = '', activeLang = 'pt-BR') {
  const q = String(questionText || '').toLowerCase().trim();
  if (!q) return activeLang || 'pt-BR';

  // Detecção de caracteres chineses
  if (/[\u4e00-\u9fa5]/.test(q)) return 'zh';

  // Padrões fortes de Inglês
  if (/\b(what is|how do|how does|where is|why|can i|budget|income|expenses|credit card|heatmap|report|settings|trip|investment|for what)\b/i.test(q)) {
    return 'en';
  }

  // Padrões fortes de Espanhol
  if (/[¿¡]|\b(qué es|para qué|cómo funciona|presupuesto|gastos|ingresos|tarjeta|viajes|ahorro|configuración)\b/i.test(q)) {
    return 'es';
  }

  // Padrões fortes de Francês
  if (/\b(qu'est-ce|comment fonctionne|pourquoi|dépenses|revenus|carte de crédit|épargne|voyages)\b/i.test(q)) {
    return 'fr';
  }

  // Padrões fortes de Alemão
  if (/\b(was ist|wie funktioniert|warum|ausgaben|einnahmen|kreditkarte|reisen|einstellungen)\b/i.test(q)) {
    return 'de';
  }

  // Padrões fortes de Italiano
  if (/\b(che cos'è|come funziona|perché|spese|entrate|carta di credito|viaggi|impostazioni)\b/i.test(q)) {
    return 'it';
  }

  return activeLang || 'pt-BR';
}

/**
 * Traduções nativas das cenas dos Vídeos Curtos do Manual para Inglês e Espanhol,
 * além de tradução dinâmica assistida para todos os 8 idiomas do sistema.
 */
const VIDEO_TRANSLATIONS = {
  en: {
    dashboard: {
      title: 'Dashboard: 5 Cash Flow Cards, Welcome Guide, Flashcards & Import Spreadsheet',
      shortLabel: '📊 Dashboard',
      scenes: [
        {
          badge: 'Top Buttons: Welcome Guide, Flashcards Game, Video Lesson & Month/Year Filter',
          visualTitle: '✨ Welcome Guide • 🃏 Flashcards Game • 🎬 Video Lesson • 📅 Month/Year',
          visualDetail: 'At the top of the Dashboard you can open the step-by-step Welcome Guide, play the 3D Finance Flashcards Game, watch the Video Lesson (1x/1.25x/1.5x), and pick the Month/Year.',
          narration: 'Here on the Dashboard screen you have full command of your pocket! At the top right, you can open the large-font Welcome Guide anytime, play our 3D Personal Finance Q&A Flashcards Game, watch the Video Lesson with speed control, and pick the Month and Year to analyze.'
        },
        {
          badge: 'The 5 Cash Flow Cards: Previous Leftover, Came In, Went Out, Available Today & Performance',
          visualTitle: '💰 1. Leftover Prev. Month • 2. Came In • 3. Went Out • 4. Available Today • 5. Performance',
          visualDetail: 'The 5 numbered cards show step by step: what came from last month + what came in - what went out = how much cash you have free today!',
          narration: 'Right below are the five numbered cards of your Cash Flow: card one shows what Left Over from Last Month; card two sums everything that Came In This Month; card three sums everything that Went Out This Month; card four shows how much is Available in Cash Today; and card five shows your Monthly Income Performance!'
        },
        {
          badge: 'Category Goal Tracking & Charts on the Dashboard',
          visualTitle: '🚦 Budget Goal Progress Bars & Analytics Charts',
          visualDetail: 'Track in real time how much you have consumed of each category goal configured in your Budget.',
          narration: 'Further down, the Dashboard displays the progress bars for the goals you configured in your Budget, along with monthly evolution and category spending charts!'
        },
        {
          badge: 'Green Import Spreadsheet Button at the Top of the Dashboard',
          visualTitle: '📥 Green "Import Spreadsheet" Button (Excel / CSV)',
          visualDetail: 'Bring your entries from a ready spreadsheet in seconds and check the option to ignore zero-value items if desired.',
          narration: 'And if you already tracked your bills in an Excel spreadsheet, just click the green Import Spreadsheet button at the top: pick the file from your computer, optionally ignore zero-value entries, and import everything at once!'
        }
      ]
    },
    cartoes: {
      title: 'Payment Methods: Credit Cards (Future Debt) vs. Cash/Spot Payments (Cash, PIX, Debit & Vouchers)',
      shortLabel: '💳 Payment Methods',
      scenes: [
        {
          badge: 'Block 1: Credit Cards (Future Bills — Future Debt D+30)',
          visualTitle: '💳 1. Credit Cards (Future Bills — Remember: Credit Card is Future Debt!)',
          visualDetail: 'Register your credit cards and choose the statement due day. Everything swiped here becomes a mandatory bill next month!',
          narration: 'On the Payment Methods screen we separated everything into two very clear blocks so you never fall into traps! The first block holds your Credit Cards, which generate Future Bills. Always remember: swiping a credit card creates a Future Debt that will be charged from your next paycheck!'
        },
        {
          badge: 'Block 2: Cash, Debit & Benefits (Fixed Cash Row, PIX, Debit & Meal Vouchers)',
          visualTitle: '⚡ 2. Cash, Debit & Benefits (Immediate Outflow D+0 — No Future Debt)',
          visualDetail: 'The Cash row comes built-in by default! You can also add PIX, Debit Card, and Meal/Food Vouchers with 1 click.',
          narration: 'In the second block are your Spot, Debit, and Benefit payments, which leave your account immediately without creating a future bill! The Cash method comes fixed by default, and with one click on the quick buttons you can add PIX, Debit Card, or Meal Vouchers!'
        },
        {
          badge: 'Checking Monthly Purchases & Saving Changes',
          visualTitle: '💾 Full January-to-December Table Without Scrolling + Save Button',
          visualDetail: 'See all 12 months of the year on a single screen, click any amount to view its purchases, and click Save Changes.',
          narration: 'In both tables you see all twelve months from January to December side by side! Just click on any filled month to inspect the exact list of purchases for that statement or cash method, and click the blue Save Changes button at the top right whenever you add a new item!'
        }
      ]
    },
    relatorios: {
      title: 'Reports: Professor FIN Simple Explanation, Budget Tracking & Cost of Living',
      shortLabel: '📑 Reports',
      scenes: [
        {
          badge: 'Professor FIN Simple Explanation (Monthly Thermometer & Credit Card Alert)',
          visualTitle: '🎓 Professor FIN Simple Explanation + 3 Steps to Get Out of Debt',
          visualDetail: 'Right at the top, Professor FIN analyzes your accounts in plain language, shows how much you swiped on Credit Cards (Future Debt), and gives 3 steps to get out of debt!',
          narration: 'On the Financial Reports screen, right at the top you find Professor FIN’s Simple Explanation! He automatically analyzes how much came in, how much went out, and how much you swiped on credit cards—reminding you that credit card is future debt—and shows three super easy steps to get out of debt and make your money last!'
        },
        {
          badge: 'Budget Tracking, Cost of Living & Thermal Calendar (2x4 Grid)',
          visualTitle: '📊 Budget Tracking • Cost of Living Analysis • Thermal Calendar',
          visualDetail: 'Choose among the 8 analytical reports to compare Planned vs. Actual Budget, discover your essential Cost of Living, and view the Thermal Calendar.',
          narration: 'And right below you can customize the eight visual reports: in Budget Tracking you see whether you respected each category ceiling; in Cost of Living Analysis you discover how much it costs to keep your home running every month; and in the Thermal Calendar you see frugal days in green and high-spending days in red!'
        }
      ]
    },
    configuracoes: {
      title: 'Settings: Profile, Subcategory Goals, Review Welcome Guide & Suggestions',
      shortLabel: '⚙️ Settings',
      scenes: [
        {
          badge: 'Profile Tab, Review Welcome Guide Button, Visual Theme & 8 Languages',
          visualTitle: '👤 Profile Tab + "✨ Review Welcome Guide" Button + Light/Dark Theme',
          visualDetail: 'In the first tab you update your name, photo, phone with country code, switch between Light/Dark Theme, change language, and reopen the Welcome Guide anytime.',
          narration: 'On the Settings screen you make the system truly yours! At the top you have the Review Welcome Guide button to revisit the basic steps whenever you want. In the Profile tab you update your name, photo, phone with country code, and switch between Light Theme, Dark Theme, and eight languages.'
        },
        {
          badge: 'Categories Tab ($ ⇄ % Mode), Security & Suggestions Channel (financasfacil10@gmail.com)',
          visualTitle: '🏷️ Categories & Subcategories (Mode: $ ⇄ %) + 💬 Suggestions Channel',
          visualDetail: 'Create categories and subcategories with goals in $ or %, manage your password in Security, and send suggestions directly to financasfacil10@gmail.com!',
          narration: 'In the Categories tab you create new categories and subcategories with goals in currency or percentage using the unified mode button! In the Security tab you change your password, and right below on the page you have our Direct Suggestions Channel to send your ideas to financasfacil10@gmail.com!'
        }
      ]
    },
    fin_quiz: {
      title: 'Professor FIN (Live Analysis), "Can I Spend?" Quiz & 3D Finance Flashcards Game',
      shortLabel: '🎮 Quiz & Cards',
      scenes: [
        {
          badge: 'Professor FIN in 3 Simple Screens + Automatic Account Analysis',
          visualTitle: '🎓 Part 1: Your Accounts Today (Monthly Thermometer + Credit Card Alert)',
          visualDetail: 'When you open FIN’s help, he immediately analyzes how much you earned, spent, and swiped on Credit Cards (Future Debt), with large fonts (A-/A+)!',
          narration: 'When you click on Professor FIN in the corner of the screen, he opens in three super simple parts with large fonts! In the first part, called Your Accounts Today, I analyze your bills right away and tell you if you are saving or if you need to slow down on the credit card, which is a future debt!'
        },
        {
          badge: 'Highlighted "🍬 Can I Spend?" Button & New 3D "🃏 Flashcards Game"',
          visualTitle: '🍬 "Can I Spend?" Simulator + 3D 🃏 Flashcards Game (Q&A)',
          visualDetail: 'Simulate any purchase before opening your wallet with the Can I Spend button, and click Flashcards Game to flip 12 3D cards and learn about Interest Rates, CDs vs. Savings, and Debt!',
          narration: 'With the highlighted yellow Can I Spend button, you simulate any purchase before opening your wallet to see if it fits your budget! And by clicking Flashcards Game, you play by flipping twelve 3D cards with super easy questions and answers about credit cards, Emergency Fund, base interest rates, and whether Savings or CDs earn more!'
        }
      ]
    }
  },
  es: {
    dashboard: {
      title: 'Dashboard: 5 Tarjetas de Flujo de Caja, Guía Inicial, Juego de Cartas e Importar Planilla',
      shortLabel: '📊 Dashboard',
      scenes: [
        {
          badge: 'Botones Superiores: Guía Inicial, Juego de Cartas, Video-Clase y Filtro de Mes/Año',
          visualTitle: '✨ Guía Inicial • 🃏 Juego de Cartas • 🎬 Video-Clase • 📅 Selector de Mes/Año',
          visualDetail: 'En la parte superior del Dashboard abres la Guía Inicial paso a paso, juegas al Juego de Cartas 3D de finanzas, ves la Video-Clase (1x/1.25x/1.5x) y eliges Mes/Año.',
          narration: '¡Aquí en la pantalla de Dashboard tienes el control completo de tu bolsillo! Arriba a la derecha puedes abrir en cualquier momento la Guía Inicial con letras grandes, jugar nuestro Juego de Cartas de preguntas y respuestas sobre finanzas personales, ver la Video-Clase con control de velocidad y elegir el Mes y Año a analizar.'
        },
        {
          badge: 'Las 5 Tarjetas del Flujo de Caja: Sobró Mes Ant., Entró, Salió, Disponible Hoy y Rendimiento',
          visualTitle: '💰 1. Sobró Mes Ant. • 2. Entró • 3. Salió • 4. Disponible Hoy • 5. Rendimiento',
          visualDetail: 'Las 5 tarjetas numeradas muestran paso a paso: cuánto vino del mes pasado + cuánto entró - cuánto salió = cuánto tienes libre hoy en caja.',
          narration: '¡Debajo están las cinco tarjetas numeradas de tu Flujo de Caja: la uno muestra cuánto Sobró del Mes Anterior; la dos suma todo lo que Entró Este Mes; la tres suma todo lo que Salió Este Mes; la cuatro muestra cuánto está Disponible en Caja Hoy; y la quinta muestra el Rendimiento de tu Renta en el mes!'
        },
        {
          badge: 'Seguimiento de Metas por Categoría y Gráficos en el Dashboard',
          visualTitle: '🚦 Barras de Progreso de las Metas del Presupuesto y Gráficos',
          visualDetail: 'Sigue en tiempo real cuánto ya consumiste de la meta de cada categoría configurada en tu Presupuesto.',
          narration: '¡Más abajo, el Dashboard muestra las barras de progreso de las metas que configuraste en el Presupuesto, además de los gráficos de evolución mensual y distribución de gastos por categoría!'
        },
        {
          badge: 'Botón Verde Importar Planilla en la Parte Superior del Dashboard',
          visualTitle: '📥 Botón Verde "Importar Planilla" (Excel / CSV)',
          visualDetail: 'Trae tus registros desde una planilla lista en segundos y marca la opción de ignorar títulos en cero si lo deseas.',
          narration: '¡Y si ya anotabas tus cuentas en una planilla de Excel, basta hacer clic en el botón verde Importar Planilla aquí arriba: eliges el archivo de tu computadora, puedes ignorar valores en cero e importas todo de una vez!'
        }
      ]
    },
    cartoes: {
      title: 'Formas de Pago: Tarjetas de Crédito (Deuda Futura) vs. Pagos al Contado (Efectivo, PIX, Débito y Vales)',
      shortLabel: '💳 Formas de Pago',
      scenes: [
        {
          badge: 'Bloque 1: Tarjetas de Crédito (Facturas Futuras — Deuda Futura D+30)',
          visualTitle: '💳 1. Tarjetas de Crédito (Facturas Futuras — ¡Recuerda: Es Deuda Futura!)',
          visualDetail: 'Registra tus tarjetas de crédito y elige el día de vencimiento de la factura. ¡Todo lo que pases aquí se convierte en una deuda obligatoria el próximo mes!',
          narration: '¡En la pantalla de Formas de Pago separamos todo en dos bloques muy claros para que no caigas en trampas! En el primer bloque están tus Tarjetas de Crédito, que generan Factura Futura. Recuerda siempre: ¡pasar la tarjeta de crédito es hacer una Deuda Futura que se cobrará de tu próximo sueldo!'
        },
        {
          badge: 'Bloque 2: Al Contado, Débito y Beneficios (Efectivo Fijo, PIX, Débito y Ticket)',
          visualTitle: '⚡ 2. Al Contado, Débito y Beneficios (Salida Inmediata D+0 — Sin Deuda Futura)',
          visualDetail: '¡La fila Efectivo ya viene fija en el sistema! También puedes agregar PIX, Tarjeta de Débito y Vale de Comida con 1 clic.',
          narration: '¡En el segundo bloque están los pagos Al Contado, Débito y Beneficios, que salen al instante de la cuenta sin generar factura futura! La forma Efectivo ya viene fija de fábrica, y con un clic en los botones rápidos agregas PIX, Tarjeta de Débito o Ticket de Alimentación.'
        },
        {
          badge: 'Revisando Compras de Cada Mes y Guardando Cambios',
          visualTitle: '💾 Tabla Completa de Enero a Diciembre Sin Desplazamiento + Botón Guardar',
          visualDetail: 'Mira los 12 meses del año en la misma pantalla, haz clic en los valores para ver las compras registradas y haz clic en Guardar Cambios.',
          narration: '¡En ambas tablas ves los doce meses de enero a diciembre lado a lado! Basta hacer clic sobre cualquier mes con valores para ver la lista exacta de compras de esa factura o forma al contado, y hacer clic en el botón azul Guardar Cambios arriba a la derecha.'
        }
      ]
    },
    relatorios: {
      title: 'Informes: Explicación Simple del Profesor FIN, Seguimiento de Presupuesto y Costo de Vida',
      shortLabel: '📑 Informes',
      scenes: [
        {
          badge: 'Explicación Simple del Profesor FIN (Termómetro del Mes y Alerta de Tarjeta)',
          visualTitle: '🎓 Explicación Simple del Profesor FIN + 3 Pasos para Salir de las Deudas',
          visualDetail: '¡Arriba de todo, el Profesor FIN analiza tus cuentas en lenguaje sencillo, muestra cuánto usaste en Tarjeta (Deuda Futura) y da 3 pasos para salir de deudas!',
          narration: '¡En la pantalla de Informes Financieros, arriba de todo encuentras la Explicación Simple del Profesor FIN! Él analiza automáticamente cuánto entró, cuánto salió y cuánto pasaste en tarjeta de crédito —recordándote que la tarjeta es deuda futura— y te muestra tres pasos súper fáciles para salir de las deudas.'
        },
        {
          badge: 'Seguimiento de Presupuesto, Costo de Vida y Mapa de Calor (Cuadrícula 2x4)',
          visualTitle: '📊 Seguimiento de Presupuesto • Análisis de Costo de Vida • Calendario Térmico',
          visualDetail: 'Elige entre los 8 informes analíticos para comparar Presupuesto Planeado vs. Real, descubrir tu Costo de Vida esencial y ver el Calendario Térmico.',
          narration: '¡Y justo debajo personalizas los ocho informes visuales: en Seguimiento de Presupuesto ves si respetaste el techo de cada categoría; en Análisis de Costo de Vida descubres cuánto cuesta mantener tu hogar cada mes; y en el Calendario Térmico ves los días económicos en verde y los de mayor gasto en rojo!'
        }
      ]
    },
    configuracoes: {
      title: 'Configuración: Perfil, Metas de Subcategorías, Guía Inicial y Canal de Sugerencias',
      shortLabel: '⚙️ Configuración',
      scenes: [
        {
          badge: 'Pestaña Perfil, Botón Rever Guía Inicial, Tema Visual y 8 Idiomas',
          visualTitle: '👤 Pestaña Perfil + Botón "✨ Rever Guía Inicial" + Tema Claro/Oscuro',
          visualDetail: 'En la primera pestaña cambias nombre, foto, teléfono con código de país, eliges Tema Claro/Oscuro, cambias el idioma y puedes reabrir la Guía Inicial.',
          narration: '¡En la pantalla de Configuración dejas el sistema a tu gusto! Arriba tienes el botón Rever Guía Inicial para repasar los pasos básicos cuando quieras. En la pestaña Perfil actualizas tu nombre, foto, teléfono con código de país y alternas entre Tema Claro, Tema Oscuro y ocho idiomas.'
        },
        {
          badge: 'Pestaña Categorías (Metas $ ⇄ %), Seguridad y Canal de Sugerencias (financasfacil10@gmail.com)',
          visualTitle: '🏷️ Categorías y Subcategorías (Modo: $ ⇄ %) + 💬 Canal de Sugerencias',
          visualDetail: '¡Crea categorías y subcategorías con metas en moneda o %, gestiona tu contraseña en Seguridad y envía sugerencias a financasfacil10@gmail.com!',
          narration: '¡En la pestaña Categorías creas nuevas categorías y subcategorías con metas en dinero o porcentaje usando el botón único de modo! En la pestaña Seguridad cambias tu contraseña, y más abajo en la página tienes nuestro Canal Directo de Sugerencias para enviar tus ideas a financasfacil10@gmail.com.'
        }
      ]
    },
    fin_quiz: {
      title: 'Profesor FIN (Análisis en Vivo), Quiz "¿Puedo Gastar?" y Juego de Cartas 3D',
      shortLabel: '🎮 Quiz y Cartas',
      scenes: [
        {
          badge: 'Profesor FIN en 3 Partes Simples + Análisis Automático de tus Cuentas',
          visualTitle: '🎓 Parte 1: Tus Cuentas Hoy (Termómetro del Mes + Alerta de Tarjeta)',
          visualDetail: '¡Al abrir la ayuda de FIN, analiza al instante cuánto ganaste, cuánto gastaste y cuánto pasaste en Tarjeta (Deuda Futura), con letras grandes (A-/A+)!',
          narration: '¡Cuando haces clic en el Profesor FIN en la esquina de la pantalla, se abre en tres partes súper simples y con letras grandes! En la primera parte, llamada Tus Cuentas Hoy, analizo tus cuentas al instante y te aviso si estás ahorrando o si debes frenar con la tarjeta de crédito, que es una deuda futura.'
        },
        {
          badge: 'Botón Destacado "🍬 ¿Puedo Gastar?" y el Nuevo "🃏 Juego de Cartas" 3D',
          visualTitle: '🍬 Simulador "¿Puedo Gastar?" + 🃏 Juego de Cartas 3D (Preguntas y Respuestas)',
          visualDetail: '¡Simula cualquier compra antes de abrir la billetera en ¿Puedo Gastar? y haz clic en Juego de Cartas para girar las 12 cartas 3D y aprender de finanzas!',
          narration: '¡En el botón amarillo destacado ¿Puedo Gastar?, simulas cualquier compra antes de abrir la billetera para saber si cabe en tu presupuesto! Y haciendo clic en Juego de Cartas, juegas girando doce cartas en tres D con preguntas y respuestas súper fáciles sobre tarjeta de crédito, Reserva de Emergencia, tasa Selic y si rinde más Ahorro o CDB.'
        }
      ]
    }
  }
};

/**
 * Retorna o objeto de vídeo traduzido para o idioma ativo do cliente.
 */
export function getLocalizedVideo(videoObj, lang = 'pt-BR', tFunc = (x) => x) {
  if (!videoObj || lang === 'pt-BR') return videoObj;

  const langPack = VIDEO_TRANSLATIONS[lang]?.[videoObj.id];
  const localizedMockFields = Array.isArray(videoObj.mockFields)
    ? videoObj.mockFields.map((f) => ({
        ...f,
        label: translateFinParagraph(f.label, lang, tFunc),
        placeholder: translateFinParagraph(f.placeholder, lang, tFunc)
      }))
    : [];

  if (langPack) {
    return {
      ...videoObj,
      title: langPack.title || videoObj.title,
      shortLabel: langPack.shortLabel || videoObj.shortLabel,
      screenHeader: translateFinParagraph(videoObj.screenHeader || videoObj.title, lang, tFunc),
      mockFields: localizedMockFields,
      scenes: videoObj.scenes.map((sc, idx) => ({
        ...sc,
        ...(langPack.scenes?.[idx] || {}),
        typedValue: translateFinParagraph(sc.typedValue || '', lang, tFunc),
        secondaryTypedValue: translateFinParagraph(sc.secondaryTypedValue || '', lang, tFunc)
      }))
    };
  }

  // Fallback para outros idiomas usando o tradutor global tFunc + adaptações de frases do FIN
  return {
    ...videoObj,
    title: translateFinParagraph(videoObj.title, lang, tFunc),
    shortLabel: translateFinParagraph(videoObj.shortLabel, lang, tFunc),
    screenHeader: translateFinParagraph(videoObj.screenHeader || videoObj.title, lang, tFunc),
    mockFields: localizedMockFields,
    scenes: videoObj.scenes.map((sc) => ({
      ...sc,
      badge: translateFinParagraph(sc.badge, lang, tFunc),
      visualTitle: translateFinParagraph(sc.visualTitle, lang, tFunc),
      visualDetail: translateFinParagraph(sc.visualDetail, lang, tFunc),
      narration: translateFinParagraph(sc.narration, lang, tFunc),
      typedValue: translateFinParagraph(sc.typedValue || '', lang, tFunc),
      secondaryTypedValue: translateFinParagraph(sc.secondaryTypedValue || '', lang, tFunc)
    }))
  };
}

/**
 * Dicionário de termos e expressões frequentes nas explicações do FIN, Manual e Quiz
 */
const FIN_MULTILINGUAL_REPLACEMENTS = {
  en: [
    ['Falta preencher o seu Orçamento Mensal deste mês (menu Orçamento).', 'Your Monthly Budget for this month is not filled out yet (Budget menu).'],
    ['Falta preencher a sua Renda Mensal (Renda Prevista/Real no Orçamento ou cadastrar suas Receitas do mês).', 'Your Monthly Income is missing (fill in Expected/Real Income in Budget or add your monthly Incomes).'],
    ['Falta preencher o seu Orçamento Mensal!', 'Your Monthly Budget needs to be filled out!'],
    ['Falta preencher Dados no Orçamento!', 'Missing Data in Your Budget!'],
    ['⚠️ Ops! Falta Preencher Dados no Orçamento!', '⚠️ Oops! Missing Data in Your Budget!'],
    ['O que falta preencher para o cálculo completo:', 'What needs to be filled out for the full calculation:'],
    ['Falta definir a Meta de gastos (em % ou R$) para o pote', 'Missing spending Goal (in % or amount) for category'],
    ['lá na tela de Orçamento.', 'on the Budget screen.'],
    ['O que você quer comprar:', 'What you want to buy:'],
    ['Quanto você já gastou em', 'How much you already spent in'],
    ['neste mês:', 'this month:'],
    ['este mês:', 'this month:'],
    ['Sua Renda Base do mês:', 'Your Base Monthly Income:'],
    ['Não informada', 'Not informed'],
    ['Saldo geral após a compra:', 'Overall balance after purchase:'],
    ['Suor de trabalho: Isso vale', 'Work effort: This costs'],
    ['horas inteirinhas do seu esforço lá fora!', 'full hours of your hard work!'],
    ['Limite planejado para', 'Planned limit for'],
    ['Já utilizado:', 'Already used:'],
    ['Ainda livre:', 'Still available:'],
    ['Disponível hoje:', 'Available today:'],
    ['Se comprar agora: Ainda sobram', 'If you buy now: You still have'],
    ['livres', 'left'],
    ['usado', 'used'],
    ['Na ponta do lápis: Custa', 'Bottom line: Costs'],
    ['horas do seu suor.', 'hours of your work.'],
    ['Toca Aqui ✋! Cabe no Nosso Pote!', 'High Five ✋! It Fits in Your Budget!'],
    ['Toca Aqui ✋! Cabe na Nossa Caixinha!', 'High Five ✋! It Fits in Your Budget!'],
    ['Atenção! Vai Raspar o Fundo do Pote!', 'Careful! Almost Reaching the Budget Limit!'],
    ['PARA TUDO! Larga a Carteira Agora!', 'HOLD ON! Over the Budget Limit!'],
    ['Contando as Balinhas do seu Pote:', 'Checking Your Budget Numbers:'],
    ['Testar Outra Compra', 'Test Another Purchase'],
    ['Preencher Orçamento', 'Fill Out Budget'],
    ['Ir ao Orçamento', 'Go to Budget'],
    ['Voltar para a Dica da Tela', 'Back to Screen Tip'],
    ['Voltar à Dica da Tela', 'Back to Screen Tip'],
    ['Onde ou com o quê você quer gastar', 'Where or what do you want to spend on'],
    ['Quantas moedas custa?', 'How much does it cost?'],
    ['Qual Pote de Balas?', 'Which Budget Category?'],
    ['Promessa de dedinho (sem mentir pro FIN!): Isso é...', 'Pinky promise (be honest with FIN!): Is this...'],
    ['Almoço (Preciso!)', 'Need (Essential!)'],
    ['É necessidade real', 'It is a real need'],
    ['Balinha (Vontade!)', 'Want (Desire!)'],
    ['É um desejo meu', 'It is a personal wish'],
    ['Ver se Sobra Balinha no Pote!', 'Check if it Fits My Budget!'],
    ['Quiz: Posso Gastar?', 'Quiz: Can I Spend?'],
    ['O FIN calcula o impacto no seu pote na hora!', 'FIN calculates the impact on your budget right away!'],
    ['FIN • Seu Conselheiro Financeiro', 'FIN • Your Financial Advisor'],
    ['Vídeos do Manual', 'Manual Videos'],
    ['Ver Vídeo Explicativo', 'Watch Explanatory Video'],
    ['Dar nome ao dinheiro', 'Give money a name'],
    ['Necessidade vs Desejo', 'Need vs Want'],
    ['Bola de neve', 'Snowball effect'],
    ['Você perguntou:', 'You asked:'],
    ['Pergunte algo ao FIN (ex: Para que serve Renda Real?)...', 'Ask FIN anything (e.g. What is Real Income for?)...'],
    ['Passo', 'Step'],
    ['Cena', 'Scene'],
    ['Manual Oficial', 'Official Manual'],
    ['FALANDO', 'SPEAKING'],
    ['Voz IA', 'AI Voice'],
    ['Sem Som', 'Muted'],
    ['Abrir Tela de', 'Open Screen:'],
    ['Gerar MP4 (Gemini Omni)', 'Generate MP4 (Gemini Omni)'],
    ['Recriar MP4 (Gemini IA)', 'Regenerate MP4 (Gemini AI)'],
    ['Para que serve:', 'What it is for:'],
    ['Como usar:', 'How to use:'],
    ['Onde fica:', 'Where to find it:'],
    ['Como funciona:', 'How it works:'],
    ['Dica do FIN:', 'FIN Tip:'],
    ['Suas Contas Hoje', 'Your Accounts Today'],
    ['Explicação Simples', 'Simple Explanation'],
    ['Posso Gastar?', 'Can I Spend?'],
    ['Jogo de Cards', 'Flashcards Game'],
    ['Guia Inicial', 'Welcome Guide'],
    ['Vídeo-Aula', 'Video Lesson'],
    ['Cartão de Crédito é uma DÍVIDA FUTURA!', 'Credit Card is a FUTURE DEBT!'],
    ['Cartão de Crédito é uma Dívida Futura!', 'Credit Card is a Future Debt!'],
    ['Dívida Futura', 'Future Debt'],
    ['Próxima Dica', 'Next Tip'],
    ['1. Suas Contas', '1. Your Accounts'],
    ['2. Dica Simples', '2. Simple Tip'],
    ['3. Posso Gastar?', '3. Can I Spend?']
  ],
  es: [
    ['Falta preencher o seu Orçamento Mensal deste mês (menu Orçamento).', 'Falta completar tu Presupuesto Mensual de este mes (menú Presupuesto).'],
    ['Falta preencher a sua Renda Mensal (Renda Prevista/Real no Orçamento ou cadastrar suas Receitas do mês).', 'Falta completar tu Renta Mensual (Renta Prevista/Real en Presupuesto o registrar tus Ingresos del mes).'],
    ['Falta preencher o seu Orçamento Mensal!', '¡Falta completar tu Presupuesto Mensual!'],
    ['⚠️ Ops! Falta Preencher Dados no Orçamento!', '⚠️ ¡Ups! ¡Faltan Datos en el Presupuesto!'],
    ['O que falta preencher para o cálculo completo:', 'Qué falta completar para el cálculo completo:'],
    ['Falta definir a Meta de gastos (em % ou R$) para o pote', 'Falta definir la Meta de gastos (en % o monto) para la categoría'],
    ['lá na tela de Orçamento.', 'en la pantalla de Presupuesto.'],
    ['O que você quer comprar:', 'Lo que quieres comprar:'],
    ['Quanto você já gastou em', 'Cuánto ya gastaste en'],
    ['neste mês:', 'en este mes:'],
    ['Sua Renda Base do mês:', 'Tu Renta Base del mes:'],
    ['Não informada', 'No informada'],
    ['Contando as Balinhas do seu Pote:', 'Contando las Monedas de tu Bote:'],
    ['Testar Outra Compra', 'Probar Otra Compra'],
    ['Preencher Orçamento', 'Completar Presupuesto'],
    ['Ir ao Orçamento', 'Ir al Presupuesto'],
    ['Onde ou com o quê você quer gastar', 'Dónde o en qué quieres gastar'],
    ['Quantas moedas custa?', '¿Cuántas monedas cuesta?'],
    ['Qual Pote de Balas?', '¿Qué Categoría del Presupuesto?'],
    ['Almoço (Preciso!)', 'Almuerzo (¡Lo necesito!)'],
    ['É necessidade real', 'Es una necesidad real'],
    ['Balinha (Vontade!)', 'Dulce (¡Capricho!)'],
    ['É um desejo meu', 'Es un deseo mío'],
    ['Ver se Sobra Balinha no Pote!', '¡Ver si Cabe en mi Presupuesto!'],
    ['Quiz: Posso Gastar?', 'Quiz: ¿Puedo Gastar?'],
    ['O FIN calcula o impacto no seu pote na hora!', '¡FIN calcula el impacto en tu presupuesto al instante!'],
    ['FIN • Seu Conselheiro Financeiro', 'FIN • Tu Consejero Financiero'],
    ['Vídeos do Manual', 'Videos del Manual'],
    ['Ver Vídeo Explicativo', 'Ver Video Explicativo'],
    ['Dar nome ao dinheiro', 'Dar nombre al dinero'],
    ['Necessidade vs Desejo', 'Necesidad vs Deseo'],
    ['Bola de neve', 'Bola de nieve'],
    ['Você perguntou:', 'Preguntaste:'],
    ['Pergunte algo ao FIN (ex: Para que serve Renda Real?)...', 'Pregúntale algo a FIN (ej: ¿Para qué sirve Renta Real?)...'],
    ['Para que serve:', 'Para qué sirve:'],
    ['Como usar:', 'Cómo usar:'],
    ['Onde fica:', 'Dónde está:'],
    ['Como funciona:', 'Cómo funciona:'],
    ['Dica do FIN:', 'Consejo de FIN:'],
    ['Suas Contas Hoje', 'Tus Cuentas Hoy'],
    ['Explicação Simples', 'Explicación Simple'],
    ['Posso Gastar?', '¿Puedo Gastar?'],
    ['Jogo de Cards', 'Juego de Cartas'],
    ['Guia Inicial', 'Guía Inicial'],
    ['Vídeo-Aula', 'Video-Clase'],
    ['Cartão de Crédito é uma DÍVIDA FUTURA!', '¡La Tarjeta de Crédito es una DEUDA FUTURA!'],
    ['Cartão de Crédito é uma Dívida Futura!', '¡La Tarjeta de Crédito es una Deuda Futura!'],
    ['Dívida Futura', 'Deuda Futura'],
    ['Próxima Dica', 'Siguiente Consejo'],
    ['1. Suas Contas', '1. Tus Cuentas'],
    ['2. Dica Simples', '2. Consejo Simple'],
    ['3. Posso Gastar?', '3. ¿Puedo Gastar?']
  ]
};

/**
 * Traduz textos compostos ou parágrafos do FIN combinando o dicionário multilíngue do FIN
 * e o tradutor global tFunc do LanguageContext.
 */
export function translateFinParagraph(text, targetLang = 'pt-BR', tFunc = (x) => x) {
  if (!text || targetLang === 'pt-BR') return text;

  let output = String(text);

  // Aplicar pares de substituição específicos do FIN para o idioma alvo (ou inglês como ponte para idiomas europeus/asiáticos se necessário)
  const pairs = FIN_MULTILINGUAL_REPLACEMENTS[targetLang] || [];
  for (const [ptStr, targetStr] of pairs) {
    if (output.includes(ptStr)) {
      output = output.split(ptStr).join(targetStr);
    }
  }

  // Passar também pelo tradutor de frases/palavras do LanguageContext
  if (typeof tFunc === 'function') {
    output = tFunc(output);
  }

  return output;
}
