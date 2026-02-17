// Parser para arquivos OFX (Open Financial Exchange)
// Formato usado pela maioria dos bancos brasileiros

export interface OFXTransaction {
  id: string;
  type: 'CREDIT' | 'DEBIT' | 'OTHER';
  date: Date;
  amount: number;
  description: string;
  memo?: string;
  checkNum?: string;
}

export interface OFXData {
  bankId?: string;
  accountId?: string;
  accountType?: string;
  balance?: number;
  balanceDate?: Date;
  currency?: string;
  startDate?: Date;
  endDate?: Date;
  transactions: OFXTransaction[];
}

// Função para extrair valor de uma tag OFX
function extractTag(content: string, tagName: string): string | null {
  // Formato: <TAG>valor ou <TAG>valor</TAG>
  const patterns = [
    new RegExp(`<${tagName}>([^<\\r\\n]+)`, 'i'),
    new RegExp(`<${tagName}>([^<]*)</${tagName}>`, 'i'),
  ];
  
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }
  return null;
}

// Função para parsear data OFX (formato: YYYYMMDDHHMMSS ou YYYYMMDD)
function parseOFXDate(dateStr: string | null): Date | null {
  if (!dateStr) return null;
  
  // Remove timezone info se existir (ex: [-3:BRT])
  const cleanDate = dateStr.replace(/\[.*\]/, '').trim();
  
  if (cleanDate.length >= 8) {
    const year = parseInt(cleanDate.substring(0, 4));
    const month = parseInt(cleanDate.substring(4, 6)) - 1;
    const day = parseInt(cleanDate.substring(6, 8));
    
    let hours = 0, minutes = 0, seconds = 0;
    if (cleanDate.length >= 14) {
      hours = parseInt(cleanDate.substring(8, 10));
      minutes = parseInt(cleanDate.substring(10, 12));
      seconds = parseInt(cleanDate.substring(12, 14));
    }
    
    return new Date(year, month, day, hours, minutes, seconds);
  }
  
  return null;
}

// Função para extrair todas as transações do conteúdo OFX
function extractTransactions(content: string): OFXTransaction[] {
  const transactions: OFXTransaction[] = [];
  
  // Encontra todas as tags STMTTRN (Statement Transaction)
  const stmtTrnPattern = /<STMTTRN>([\s\S]*?)(?=<STMTTRN>|<\/STMTTRN>|<\/BANKTRANLIST>)/gi;
  let match;
  
  while ((match = stmtTrnPattern.exec(content)) !== null) {
    const trnContent = match[1];
    
    const trnType = extractTag(trnContent, 'TRNTYPE') || 'OTHER';
    const dtPosted = extractTag(trnContent, 'DTPOSTED');
    const trnAmt = extractTag(trnContent, 'TRNAMT');
    const fitId = extractTag(trnContent, 'FITID');
    const name = extractTag(trnContent, 'NAME');
    const memo = extractTag(trnContent, 'MEMO');
    const checkNum = extractTag(trnContent, 'CHECKNUM');
    
    const date = parseOFXDate(dtPosted);
    const amount = trnAmt ? parseFloat(trnAmt.replace(',', '.')) : 0;
    
    if (date && !isNaN(amount)) {
      transactions.push({
        id: fitId || `trn_${Date.now()}_${transactions.length}`,
        type: trnType.toUpperCase() as 'CREDIT' | 'DEBIT' | 'OTHER',
        date,
        amount,
        description: name || memo || 'Transação sem descrição',
        memo: memo || undefined,
        checkNum: checkNum || undefined,
      });
    }
  }
  
  return transactions;
}

// Função principal para parsear arquivo OFX
export function parseOFX(content: string): OFXData {
  // Remove caracteres especiais e normaliza quebras de linha
  const normalizedContent = content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
  
  // Extrai informações da conta
  const bankId = extractTag(normalizedContent, 'BANKID') || undefined;
  const accountId = extractTag(normalizedContent, 'ACCTID') || undefined;
  const accountType = extractTag(normalizedContent, 'ACCTTYPE') || undefined;
  
  // Extrai saldo
  const balAmt = extractTag(normalizedContent, 'BALAMT');
  const balance = balAmt ? parseFloat(balAmt.replace(',', '.')) : undefined;
  const dtAsOf = extractTag(normalizedContent, 'DTASOF');
  const balanceDate = parseOFXDate(dtAsOf) || undefined;
  
  // Extrai moeda
  const currency = extractTag(normalizedContent, 'CURDEF') || 'BRL';
  
  // Extrai período
  const dtStart = extractTag(normalizedContent, 'DTSTART');
  const dtEnd = extractTag(normalizedContent, 'DTEND');
  const startDate = parseOFXDate(dtStart) || undefined;
  const endDate = parseOFXDate(dtEnd) || undefined;
  
  // Extrai transações
  const transactions = extractTransactions(normalizedContent);
  
  return {
    bankId,
    accountId,
    accountType,
    balance,
    balanceDate,
    currency,
    startDate,
    endDate,
    transactions,
  };
}

// Função para detectar se o arquivo é OFX
export function isOFXFile(content: string): boolean {
  const upperContent = content.toUpperCase();
  return (
    upperContent.includes('OFXHEADER') ||
    upperContent.includes('<OFX>') ||
    upperContent.includes('<STMTTRN>') ||
    upperContent.includes('<BANKMSGSRSV1>')
  );
}

// Função para detectar o banco pelo código
export function detectBank(bankId: string | undefined): string {
  const banks: Record<string, string> = {
    '001': 'Banco do Brasil',
    '033': 'Santander',
    '104': 'Caixa Econômica',
    '237': 'Bradesco',
    '341': 'Itaú',
    '356': 'Banco Real',
    '389': 'Mercantil do Brasil',
    '399': 'HSBC',
    '422': 'Safra',
    '453': 'Banco Rural',
    '633': 'Rendimento',
    '652': 'Itaú Unibanco',
    '745': 'Citibank',
    '756': 'Sicoob',
    '748': 'Sicredi',
    '041': 'Banrisul',
    '077': 'Banco Inter',
    '260': 'Nubank',
    '290': 'PagBank',
    '323': 'Mercado Pago',
    '336': 'C6 Bank',
    '212': 'Banco Original',
    '655': 'Neon',
    '380': 'PicPay',
  };
  
  return banks[bankId || ''] || 'Banco não identificado';
}
