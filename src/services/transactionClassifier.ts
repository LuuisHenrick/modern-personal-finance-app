// Serviço de Classificação Inteligente de Transações
// Usa padrões, palavras-chave e aprendizado com histórico do usuário

export interface ClassificationResult {
  categoryId: string;
  categoryName: string;
  confidence: number; // 0-100
  source: 'keyword' | 'learned' | 'pattern' | 'default';
  matchedTerm?: string;
}

// Dicionário extenso de palavras-chave para classificação
const KEYWORD_DATABASE: Record<string, { categoryId: string; categoryName: string; keywords: string[] }> = {
  // TRANSPORTE
  transport: {
    categoryId: 'transport',
    categoryName: 'Transporte',
    keywords: [
      // Apps de transporte
      '99', '99app', '99 app', '99pop', '99taxi',
      'uber', 'ubereats', 'uber eats', 'uber trip', 'uber *trip', 'uber*',
      'cabify', '99pay',
      'lyft', 'didi', 'indriver', 'blablacar',
      // Combustível
      'shell', 'ipiranga', 'br distribuidora', 'petrobras', 'posto', 'combustivel',
      'gasolina', 'alcool', 'etanol', 'diesel', 'gnv', 'abastecimento',
      'auto posto', 'rede postos', 'ale combustiveis',
      // Estacionamento
      'estacionamento', 'parking', 'estapar', 'zona azul', 'rotativo',
      'park', 'vaga', 'garagem',
      // Pedágio
      'pedagio', 'sem parar', 'semparar', 'conectcar', 'veloe', 'move mais',
      'autoban', 'ccr', 'ecorodovias', 'arteris',
      // Transporte público
      'metro', 'cptm', 'bilhete unico', 'sptrans', 'viatrip', 'bom',
      'onibus', 'bus', 'transporte publico', 'riocard', 'giro', 'otimo',
      // Outros
      'aluguel carro', 'rent a car', 'localiza', 'movida', 'unidas',
      'lavagem', 'lava jato', 'lava rapido', 'car wash',
    ]
  },

  // ALIMENTAÇÃO
  food: {
    categoryId: 'food',
    categoryName: 'Alimentação',
    keywords: [
      // Supermercados
      'mercado', 'supermercado', 'hipermercado', 'minimercado', 'mercearia',
      'carrefour', 'extra', 'pao de acucar', 'assai', 'atacadao', 'makro',
      'dia', 'aldi', 'lidl', 'big', 'walmart', 'sams club', 'costco',
      'hirota', 'sonda', 'mambo', 'st marche', 'natural da terra',
      'hortifruti', 'sacolao', 'feira', 'quitanda', 'emporio',
      'zona cerealista', 'ceasa', 'casa de carnes', 'acougue', 'peixaria',
      // Padarias e cafés
      'padaria', 'panificadora', 'confeitaria', 'bakery', 'starbucks',
      'nespresso', 'dolce gusto', 'cafe', 'cafeteria', 'kopenhagen',
      'cacau show', 'chocolates brasil', 'doce', 'bolo', 'sweet',
      // Restaurantes
      'restaurante', 'restaurant', 'rest.', 'rest ', 'lanchonete', 'cantina',
      'churrascaria', 'pizzaria', 'sushi', 'temaki', 'japonesa', 'japa',
      'hamburgueria', 'burger', 'sanduiche', 'subway', 'giraffas',
      'outback', 'coco bambu', 'madero', 'paris 6', 'almanara', 'arabia',
      'bar', 'boteco', 'espetinho', 'petisco', 'porcao', 'fogo de chao',
      'comida', 'almoco', 'jantar', 'refeicao', 'marmita', 'marmitex',
      // Fast food
      'mcdonalds', 'mc donalds', 'mcdonald', 'burger king', 'bk ', 'wendys',
      'kfc', 'popeyes', 'taco bell', 'pizza hut', 'dominos', 'bobs',
      'habibs', 'ragazzo', 'china in box', 'spoleto', 'vivenda do camarao',
      'jeronimo', 'bullguer', 'patties',
      // Delivery
      'ifood', 'rappi', 'uber eats', 'ubereats', '99food', 'aiqfome',
      'delivery', 'entrega', 'pedido', 'zdelivery', 'james delivery',
    ]
  },

  // COMPRAS
  shopping: {
    categoryId: 'shopping',
    categoryName: 'Compras',
    keywords: [
      // Lojas de departamento
      'magazine', 'magalu', 'luiza', 'americanas', 'shoptime', 'submarino',
      'casas bahia', 'ponto frio', 'extra.com', 'amazon', 'mercado livre',
      'ml ', 'meli', 'aliexpress', 'shein', 'shopee', 'wish', 'temu',
      // Moda e vestuário
      'renner', 'riachuelo', 'cea', 'c&a', 'marisa', 'pernambucanas',
      'zara', 'h&m', 'forever 21', 'gap', 'levis', 'calvin klein',
      'nike', 'adidas', 'puma', 'reebok', 'under armour', 'new balance',
      'centauro', 'netshoes', 'decathlon', 'track field', 'live',
      'arezzo', 'schutz', 'anacapri', 'melissa', 'havaianas', 'olympikus',
      'hering', 'malwee', 'reserva', 'richards', 'osklen', 'farm',
      'animale', 'le lis', 'maria filo', 'shoulder', 'bo.bô',
      // Eletrônicos
      'fast shop', 'fnac', 'kalunga', 'kabum', 'pichau', 'terabyte',
      'dell', 'lenovo', 'samsung', 'apple', 'xiaomi', 'motorola',
      'multilaser', 'jbl', 'sony', 'lg', 'philips',
      // Móveis e casa
      'tok stok', 'etna', 'mobly', 'leroy merlin', 'telhanorte', 'dicico',
      'c&c', 'tumelero', 'cassol', 'ikea', 'mmartan', 'camicado',
      'spicy', 'utilidades', 'utilplast', 'tupperware',
      // Livrarias e papelaria
      'livraria', 'saraiva', 'cultura', 'curitiba', 'leitura', 'travessa',
      'papelaria', 'staples', 'gimba', 'papel', 'caderno',
      // Outros
      'shopping', 'loja', 'store', 'shop', 'outlet', 'mall', 'compra',
      'presente', 'gift', 'embalagem',
    ]
  },

  // SAÚDE
  health: {
    categoryId: 'health',
    categoryName: 'Saúde',
    keywords: [
      // Farmácias
      'farmacia', 'drogaria', 'droga', 'raia', 'drogasil', 'pacheco',
      'sao paulo', 'venancio', 'araujo', 'nissei', 'pague menos',
      'panvel', 'extrafarma', 'farma', 'remedio', 'medicamento',
      'ultrafarma', 'onofre', 'drogaraia',
      // Hospitais e clínicas
      'hospital', 'hosp ', 'clinica', 'clinic', 'consultorio', 'medico',
      'medic', 'laboratorio', 'lab ', 'dasa', 'fleury', 'lavoisier',
      'hermes pardini', 'einstein', 'sirio', 'samaritano', 'oswaldo cruz',
      'unimed', 'amil', 'sulamerica', 'bradesco saude', 'notredame',
      'hapvida', 'prevent senior',
      // Especialidades
      'dentista', 'odonto', 'ortodontia', 'dental', 'odontologico',
      'oftalmo', 'otica', 'oculos', 'lentes', 'oculista',
      'fisioterapia', 'fisio', 'pilates', 'rpg', 'quiropraxia',
      'psicolog', 'psiquiatr', 'terapia', 'terapeuta',
      'nutricionista', 'nutri', 'dermatolog', 'ortoped', 'cardio',
      // Outros
      'exame', 'consulta', 'vacina', 'tratamento', 'cirurgia', 'internacao',
    ]
  },

  // MORADIA
  housing: {
    categoryId: 'housing',
    categoryName: 'Moradia',
    keywords: [
      'aluguel', 'rent', 'condominio', 'iptu', 'prestacao', 'financiamento',
      'imobiliaria', 'imob', 'loft', 'quinto andar', 'quintoandar', 'zap',
      'viva real', 'imovel', 'apartamento', 'casa', 'residencia',
      'seguro resid', 'portaria', 'zelador', 'sindico',
    ]
  },

  // CONTAS E SERVIÇOS
  bills: {
    categoryId: 'bills',
    categoryName: 'Contas',
    keywords: [
      // Energia
      'energia', 'eletricidade', 'luz', 'enel', 'eletropaulo', 'cpfl',
      'cemig', 'copel', 'celesc', 'coelba', 'elektro', 'energisa',
      'light', 'ampla', 'celpe', 'cosern', 'equatorial',
      // Água e gás
      'agua', 'sabesp', 'copasa', 'sanepar', 'casan', 'cedae', 'embasa',
      'corsan', 'compesa', 'caern', 'deso', 'aguas',
      'gas', 'comgas', 'ultragaz', 'supergasbras', 'liquigas', 'nacional gas',
      // Telefone e internet
      'telefone', 'celular', 'vivo', 'tim', 'claro', 'oi', 'nextel',
      'algar', 'sercomtel', 'net', 'internet', 'banda larga', 'fibra',
      'wifi', 'modem', 'roteador',
      // TV
      'tv ', 'sky', 'directv', 'claro tv', 'vivo tv', 'oi tv', 'net tv',
      'telecine', 'hbo max', 'star+', 'starz', 'paramount+',
    ]
  },

  // EDUCAÇÃO
  education: {
    categoryId: 'education',
    categoryName: 'Educação',
    keywords: [
      'escola', 'colegio', 'faculdade', 'universidade', 'univ ', 'usp', 'unicamp',
      'unesp', 'unifesp', 'puc', 'mackenzie', 'fgv', 'insper', 'ibmec',
      'estacio', 'anhanguera', 'unip', 'uninove', 'cruzeiro do sul',
      'curso', 'aula', 'mensalidade', 'matricula', 'material escolar',
      'livro', 'apostila', 'caderno', 'uniforme', 'educacao',
      'udemy', 'coursera', 'alura', 'rocketseat', 'origamid', 'digital innovation',
      'ingles', 'fisk', 'wizard', 'ccaa', 'cultura inglesa', 'britanico',
      'kumon', 'reforco', 'vestibular', 'enem', 'concurso',
    ]
  },

  // LAZER E ENTRETENIMENTO
  entertainment: {
    categoryId: 'entertainment',
    categoryName: 'Lazer',
    keywords: [
      // Streaming
      'netflix', 'spotify', 'amazon prime', 'prime video', 'disney',
      'disney+', 'hbo', 'globoplay', 'paramount', 'apple tv', 'deezer',
      'youtube', 'twitch', 'crunchyroll', 'funimation', 'mubi', 'tidal',
      // Cinema e teatro
      'cinema', 'cinemark', 'cinepolis', 'uci', 'kinoplex', 'playarte',
      'ingresso', 'teatro', 'show', 'evento', 'concert', 'espetaculo',
      'cirque', 'musical', 'opera', 'ballet', 'danca',
      // Jogos
      'game', 'playstation', 'xbox', 'nintendo', 'steam', 'epic games',
      'riot', 'blizzard', 'ea sports', 'ubisoft', 'jogo', 'video game',
      // Viagem e turismo
      'hotel', 'hostel', 'pousada', 'airbnb', 'booking', 'trivago',
      'decolar', 'cvc', 'latam', 'gol', 'azul', 'avianca', 'passagem',
      'voo', 'aerea', 'viagem', 'turismo', 'mala', 'samsonite',
      // Outros
      'parque', 'zoologico', 'museu', 'exposicao', 'passeio', 'tour',
      'ingresso', 'ticket', 'sympla', 'eventbrite', 'entrada',
      'bar', 'balada', 'boate', 'club', 'festa', 'party',
      'karaoke', 'escape', 'paintball', 'kart', 'boliche', 'sinuca',
    ]
  },

  // ASSINATURAS E SERVIÇOS DIGITAIS
  subscriptions: {
    categoryId: 'subscriptions',
    categoryName: 'Assinaturas',
    keywords: [
      'assinatura', 'subscription', 'premium', 'pro ', 'plus',
      'mensal', 'anual', 'plano', 'membership',
      'icloud', 'google one', 'dropbox', 'onedrive', 'evernote', 'notion',
      'adobe', 'creative cloud', 'photoshop', 'canva', 'figma',
      'office', 'microsoft 365', 'zoom', 'slack', 'trello', 'asana',
      'chatgpt', 'openai', 'midjourney', 'copilot',
      'linkedin', 'tinder', 'bumble', 'happn', 'badoo',
      'gympass', 'totalpass', 'classpass',
      'amazon prime', 'rappi prime', 'ifood club', 'clube',
      'wine', 'tag livros', 'box', 'glambox', 'uaubox',
      'antivirus', 'vpn', 'nordvpn', 'expressvpn', 'kaspersky', 'norton',
    ]
  },

  // FITNESS E ESPORTES
  fitness: {
    categoryId: 'fitness',
    categoryName: 'Fitness',
    keywords: [
      'academia', 'gym', 'smartfit', 'smart fit', 'bluefit', 'bodytech',
      'companhia athletica', 'runner', 'selfit', 'crossfit', 'bio ritmo',
      'personal', 'treino', 'musculacao', 'spinning', 'yoga', 'pilates',
      'natacao', 'piscina', 'tenis', 'squash', 'padel', 'beach tennis',
      'futebol', 'society', 'quadra', 'campo', 'golfe', 'golf',
      'corrida', 'maratona', 'running', 'ciclismo', 'bike', 'bicicleta',
      'suplemento', 'whey', 'creatina', 'bcaa', 'growth', 'integralmedica',
      'max titanium', 'probiotica', 'darkness', 'dux', 'essencial',
    ]
  },

  // BELEZA E CUIDADOS PESSOAIS
  beauty: {
    categoryId: 'beauty',
    categoryName: 'Beleza',
    keywords: [
      'salao', 'cabeleireiro', 'cabelo', 'corte', 'barber', 'barbearia',
      'manicure', 'pedicure', 'unha', 'nail', 'esmalte',
      'estetica', 'spa', 'massagem', 'depilacao', 'sobrancelha', 'cilios',
      'maquiagem', 'makeup', 'sephora', 'mac', 'boticario', 'natura',
      'avon', 'eudora', 'jequiti', 'mary kay', 'quem disse berenice',
      'loccitane', 'granado', 'phebo', 'dove', 'nivea', 'loreal',
      'perfume', 'perfumaria', 'cosmetico', 'hidratante', 'protetor solar',
      'skincare', 'derma', 'clinique', 'lancome', 'chanel', 'dior',
    ]
  },

  // PETS
  pets: {
    categoryId: 'pets',
    categoryName: 'Pets',
    keywords: [
      'pet', 'petshop', 'pet shop', 'petz', 'cobasi', 'petland', 'animale',
      'racao', 'whiskas', 'pedigree', 'royal canin', 'premier', 'golden',
      'veterinario', 'vet ', 'clinica vet', 'hospital vet', 'vacina pet',
      'banho', 'tosa', 'grooming', 'dog', 'cat', 'cachorro', 'gato',
      'aquario', 'passaro', 'hamster', 'coelho',
    ]
  },

  // INVESTIMENTOS E FINANCEIRO
  investments: {
    categoryId: 'investments',
    categoryName: 'Investimentos',
    keywords: [
      'investimento', 'invest', 'acao', 'fii', 'fundo', 'cdb', 'lci', 'lca',
      'tesouro', 'poupanca', 'renda fixa', 'renda variavel', 'b3', 'bovespa',
      'corretora', 'xp', 'rico', 'clear', 'modal', 'inter dtvm', 'nu invest',
      'btg', 'itau corretora', 'ativa', 'genial', 'orama', 'easynvest',
      'cripto', 'bitcoin', 'ethereum', 'binance', 'mercado bitcoin', 'foxbit',
      'nubank invest', 'warren', 'magnetis', 'monetus', 'verios',
      'dividendo', 'rendimento', 'juros', 'yield', 'profit',
    ]
  },

  // TAXAS E IMPOSTOS
  taxes: {
    categoryId: 'taxes',
    categoryName: 'Impostos',
    keywords: [
      'imposto', 'taxa', 'tributo', 'ir ', 'irpf', 'irrf', 'darf',
      'ipva', 'iptu', 'itbi', 'iss', 'icms', 'iof', 'inss',
      'receita federal', 'sefaz', 'prefeitura', 'detran', 'despachante',
      'multa', 'licenciamento', 'emplacamento', 'documentacao',
      'cartorio', 'registro', 'autenticacao', 'reconhecimento',
      'tarifa', 'anuidade', 'mensalidade banco', 'ted', 'doc', 'pix',
    ]
  },

  // DOAÇÕES E PRESENTES
  donations: {
    categoryId: 'donations',
    categoryName: 'Doações',
    keywords: [
      'doacao', 'donation', 'caridade', 'ong', 'instituicao', 'fundacao',
      'igreja', 'dizimo', 'oferta', 'contribuicao', 'apoio', 'causa',
      'unicef', 'greenpeace', 'wwf', 'medicos sem fronteiras', 'cruz vermelha',
      'aacd', 'teleton', 'crianca esperanca', 'graacc', 'tucca',
      'presente', 'gift', 'aniversario', 'natal', 'casamento', 'cha',
    ]
  },

  // SALÁRIO E RENDA
  salary: {
    categoryId: 'salary',
    categoryName: 'Salário',
    keywords: [
      'salario', 'salary', 'pagamento', 'payment', 'remuneracao', 'ordenado',
      'holerite', 'contracheque', 'folha', 'prol', 'prolabore', 'pro-labore',
      'adiantamento', 'vale', 'ferias', 'decimo', '13o', 'bonus', 'plr',
      'participacao lucros', 'comissao', 'premiacao', 'gratificacao',
    ]
  },

  // FREELANCE E RENDA EXTRA
  freelance: {
    categoryId: 'freelance',
    categoryName: 'Freelance',
    keywords: [
      'freelance', 'freela', 'autonomo', 'projeto', 'servico prestado',
      'consultoria', 'mentoria', 'coaching', 'assessoria', 'honorario',
      'nota fiscal', 'nf ', 'nfs', 'recibo', 'rpa',
      'uber', '99', 'ifood', 'rappi', 'loggi', 'motorista', 'entregador',
      'airbnb', 'aluguel temp', 'diaria',
    ]
  },

  // OUTROS
  other: {
    categoryId: 'other',
    categoryName: 'Outros',
    keywords: [
      'outros', 'other', 'diversos', 'misc', 'geral', 'nao identificado',
      'transferencia', 'pix', 'ted', 'doc', 'deposito', 'saque',
      'pagamento', 'cobranca', 'debito automatico', 'debito auto',
    ]
  }
};

// Armazena aprendizado do usuário
const LEARNING_KEY = 'financeApp_learned_classifications';

interface LearnedPattern {
  description: string;
  categoryId: string;
  categoryName: string;
  count: number;
}

// Carrega padrões aprendidos do localStorage
const getLearnedPatterns = (): LearnedPattern[] => {
  try {
    const stored = localStorage.getItem(LEARNING_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

// Salva padrões aprendidos
const saveLearnedPatterns = (patterns: LearnedPattern[]): void => {
  localStorage.setItem(LEARNING_KEY, JSON.stringify(patterns));
};

// Normaliza texto para comparação
const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9\s]/g, ' ') // Remove caracteres especiais
    .replace(/\s+/g, ' ') // Remove espaços múltiplos
    .trim();
};

// Extrai palavras-chave relevantes do texto
const extractKeywords = (text: string): string[] => {
  const normalized = normalizeText(text);
  const words = normalized.split(' ').filter(w => w.length > 2);
  
  // Também inclui combinações de 2 e 3 palavras
  const combinations: string[] = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    combinations.push(`${words[i]} ${words[i + 1]}`);
    if (i < words.length - 2) {
      combinations.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
  }
  
  return combinations;
};

// Classifica uma transação
export const classifyTransaction = (
  description: string,
  amount: number,
  existingCategories: { id: string; name: string; type: 'income' | 'expense' }[]
): ClassificationResult => {
  const normalizedDesc = normalizeText(description);
  const keywords = extractKeywords(description);
  
  // 1. Primeiro, verifica padrões aprendidos (maior prioridade)
  const learnedPatterns = getLearnedPatterns();
  const exactLearned = learnedPatterns.find(p => 
    normalizeText(p.description) === normalizedDesc
  );
  
  if (exactLearned) {
    // Verifica se a categoria ainda existe
    const categoryExists = existingCategories.find(c => c.id === exactLearned.categoryId);
    if (categoryExists) {
      return {
        categoryId: exactLearned.categoryId,
        categoryName: exactLearned.categoryName,
        confidence: 95,
        source: 'learned',
        matchedTerm: exactLearned.description
      };
    }
  }
  
  // Busca parcial em padrões aprendidos
  const partialLearned = learnedPatterns.find(p => {
    const learnedNorm = normalizeText(p.description);
    return normalizedDesc.includes(learnedNorm) || learnedNorm.includes(normalizedDesc);
  });
  
  if (partialLearned) {
    const categoryExists = existingCategories.find(c => c.id === partialLearned.categoryId);
    if (categoryExists) {
      return {
        categoryId: partialLearned.categoryId,
        categoryName: partialLearned.categoryName,
        confidence: 85,
        source: 'learned',
        matchedTerm: partialLearned.description
      };
    }
  }
  
  // 2. Busca no dicionário de palavras-chave
  let bestMatch: { categoryKey: string; keyword: string; score: number } | null = null;
  
  for (const [categoryKey, categoryData] of Object.entries(KEYWORD_DATABASE)) {
    for (const keyword of categoryData.keywords) {
      const normalizedKeyword = normalizeText(keyword);
      
      // Busca exata
      if (normalizedDesc.includes(normalizedKeyword)) {
        const score = normalizedKeyword.length * 10 + (normalizedKeyword === normalizedDesc ? 50 : 0);
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { categoryKey, keyword, score };
        }
      }
      
      // Busca por palavras extraídas
      for (const kw of keywords) {
        if (kw.includes(normalizedKeyword) || normalizedKeyword.includes(kw)) {
          const score = Math.min(normalizedKeyword.length, kw.length) * 8;
          if (!bestMatch || score > bestMatch.score) {
            bestMatch = { categoryKey, keyword, score };
          }
        }
      }
    }
  }
  
  if (bestMatch) {
    const categoryData = KEYWORD_DATABASE[bestMatch.categoryKey];
    
    // Tenta mapear para categoria do usuário
    const userCategory = existingCategories.find(c => {
      const catNorm = normalizeText(c.name);
      const dbCatNorm = normalizeText(categoryData.categoryName);
      return catNorm === dbCatNorm || 
             catNorm.includes(dbCatNorm) || 
             dbCatNorm.includes(catNorm) ||
             c.id === categoryData.categoryId;
    });
    
    if (userCategory) {
      return {
        categoryId: userCategory.id,
        categoryName: userCategory.name,
        confidence: Math.min(90, 50 + bestMatch.score),
        source: 'keyword',
        matchedTerm: bestMatch.keyword
      };
    }
    
    // Retorna a categoria do banco de dados
    return {
      categoryId: categoryData.categoryId,
      categoryName: categoryData.categoryName,
      confidence: Math.min(85, 40 + bestMatch.score),
      source: 'keyword',
      matchedTerm: bestMatch.keyword
    };
  }
  
  // 3. Classificação por padrões (tipo de valor)
  const isIncome = amount > 0;
  
  // Padrões de receita
  if (isIncome) {
    if (normalizedDesc.includes('salario') || normalizedDesc.includes('pagamento')) {
      const salaryCategory = existingCategories.find(c => 
        c.type === 'income' && normalizeText(c.name).includes('salario')
      );
      if (salaryCategory) {
        return {
          categoryId: salaryCategory.id,
          categoryName: salaryCategory.name,
          confidence: 70,
          source: 'pattern'
        };
      }
    }
    
    // Retorna primeira categoria de receita
    const incomeCategory = existingCategories.find(c => c.type === 'income');
    if (incomeCategory) {
      return {
        categoryId: incomeCategory.id,
        categoryName: incomeCategory.name,
        confidence: 30,
        source: 'default'
      };
    }
  } else {
    // Retorna primeira categoria de despesa
    const expenseCategory = existingCategories.find(c => c.type === 'expense');
    if (expenseCategory) {
      return {
        categoryId: expenseCategory.id,
        categoryName: expenseCategory.name,
        confidence: 30,
        source: 'default'
      };
    }
  }
  
  // Fallback final
  return {
    categoryId: 'other',
    categoryName: 'Outros',
    confidence: 10,
    source: 'default'
  };
};

// Ensina o classificador com uma correção do usuário
export const learnClassification = (
  description: string,
  categoryId: string,
  categoryName: string
): void => {
  const patterns = getLearnedPatterns();
  const normalized = normalizeText(description);
  
  const existingIndex = patterns.findIndex(p => normalizeText(p.description) === normalized);
  
  if (existingIndex >= 0) {
    // Atualiza padrão existente
    patterns[existingIndex] = {
      description: description.trim(),
      categoryId,
      categoryName,
      count: patterns[existingIndex].count + 1
    };
  } else {
    // Adiciona novo padrão
    patterns.push({
      description: description.trim(),
      categoryId,
      categoryName,
      count: 1
    });
  }
  
  // Mantém apenas os 500 padrões mais usados
  patterns.sort((a, b) => b.count - a.count);
  const trimmed = patterns.slice(0, 500);
  
  saveLearnedPatterns(trimmed);
};

// Classifica múltiplas transações de uma vez
export const classifyTransactions = (
  transactions: { description: string; amount: number }[],
  existingCategories: { id: string; name: string; type: 'income' | 'expense' }[]
): Map<number, ClassificationResult> => {
  const results = new Map<number, ClassificationResult>();
  
  transactions.forEach((tx, index) => {
    const result = classifyTransaction(tx.description, tx.amount, existingCategories);
    results.set(index, result);
  });
  
  return results;
};

// Retorna estatísticas do aprendizado
export const getLearningStats = (): { totalPatterns: number; topCategories: { name: string; count: number }[] } => {
  const patterns = getLearnedPatterns();
  
  const categoryCount: Record<string, number> = {};
  patterns.forEach(p => {
    categoryCount[p.categoryName] = (categoryCount[p.categoryName] || 0) + p.count;
  });
  
  const topCategories = Object.entries(categoryCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
  return {
    totalPatterns: patterns.length,
    topCategories
  };
};

// Limpa todo o aprendizado
export const clearLearning = (): void => {
  localStorage.removeItem(LEARNING_KEY);
};

// Exporta padrões aprendidos para backup
export const exportLearnedPatterns = (): string => {
  const patterns = getLearnedPatterns();
  return JSON.stringify(patterns, null, 2);
};

// Importa padrões aprendidos de backup
export const importLearnedPatterns = (json: string): boolean => {
  try {
    const patterns = JSON.parse(json) as LearnedPattern[];
    if (Array.isArray(patterns)) {
      saveLearnedPatterns(patterns);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};
