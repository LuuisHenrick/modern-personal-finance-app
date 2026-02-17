import { useState, useRef, useMemo } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Transaction, Category, Account } from '@/types';
import { cn } from '@/utils/cn';
import { v4 as uuidv4 } from 'uuid';
import { parseOFX, isOFXFile, detectBank, OFXTransaction } from '@/utils/ofxParser';
import { 
  classifyTransaction, 
  learnClassification, 
  ClassificationResult,
  getLearningStats 
} from '@/services/transactionClassifier';
import {
  Upload,
  FileText,
  Check,
  X,
  Download,
  CreditCard,
  Building2,
  AlertCircle,
  Info,
  Sparkles,
  Brain,
  ChevronDown,
  Tag,
} from './Icons';

interface ImportProps {
  categories: Category[];
  accounts: Account[];
  onImport: (transactions: Transaction[]) => void;
}

interface ParsedRow {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  categoryName: string;
  classification: ClassificationResult;
  isValid: boolean;
  error?: string;
  originalId?: string;
  isEditingCategory?: boolean;
}

interface OFXInfo {
  bankId?: string;
  bankName: string;
  accountId?: string;
  balance?: number;
  startDate?: Date;
  endDate?: Date;
  transactionCount: number;
}

type FileType = 'csv' | 'ofx' | null;

export function Import({ categories, accounts, onImport }: ImportProps) {
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [fileType, setFileType] = useState<FileType>(null);
  const [fileName, setFileName] = useState<string>('');
  const [ofxInfo, setOfxInfo] = useState<OFXInfo | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [showLearningInfo, setShowLearningInfo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const learningStats = useMemo(() => getLearningStats(), [parsedData]);

  // Classifica uma transação usando a IA
  const classifyRow = (description: string, amount: number): { categoryId: string; categoryName: string; classification: ClassificationResult } => {
    const categoryList = categories.map(c => ({ id: c.id, name: c.name, type: c.type }));
    const result = classifyTransaction(description, amount, categoryList);
    
    // Encontra a categoria correspondente ou usa a primeira do tipo correto
    const type = amount >= 0 ? 'income' : 'expense';
    let category = categories.find(c => c.id === result.categoryId);
    
    if (!category) {
      category = categories.find(c => c.name.toLowerCase() === result.categoryName.toLowerCase());
    }
    
    if (!category) {
      category = categories.find(c => c.type === type);
    }
    
    return {
      categoryId: category?.id || categories[0]?.id || '',
      categoryName: category?.name || result.categoryName,
      classification: result
    };
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      
      if (isOFXFile(text) || file.name.toLowerCase().endsWith('.ofx')) {
        setFileType('ofx');
        parseOFXFile(text);
      } else {
        setFileType('csv');
        setOfxInfo(null);
        parseCSV(text);
      }
    };
    reader.readAsText(file, 'ISO-8859-1');
  };

  const parseOFXFile = (text: string) => {
    try {
      const ofxData = parseOFX(text);
      
      setOfxInfo({
        bankId: ofxData.bankId,
        bankName: detectBank(ofxData.bankId),
        accountId: ofxData.accountId,
        balance: ofxData.balance,
        startDate: ofxData.startDate,
        endDate: ofxData.endDate,
        transactionCount: ofxData.transactions.length,
      });
      
      const rows: ParsedRow[] = ofxData.transactions.map((trn: OFXTransaction) => {
        const isCredit = trn.amount > 0;
        const { categoryId, categoryName, classification } = classifyRow(trn.description, trn.amount);
        
        return {
          date: trn.date.toISOString().split('T')[0],
          description: trn.description,
          amount: Math.abs(trn.amount),
          type: isCredit ? 'income' : 'expense',
          categoryId,
          categoryName,
          classification,
          isValid: true,
          originalId: trn.id,
        };
      });
      
      rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setParsedData(rows);
      setImported(false);
    } catch (error) {
      console.error('Erro ao parsear OFX:', error);
      setParsedData([{
        date: '',
        description: 'Erro ao processar arquivo OFX',
        amount: 0,
        type: 'expense',
        categoryId: '',
        categoryName: '',
        classification: { categoryId: '', categoryName: '', confidence: 0, source: 'default' },
        isValid: false,
        error: 'Arquivo OFX inválido ou corrompido',
      }]);
    }
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter((line) => line.trim());
    const rows: ParsedRow[] = [];

    const startIndex = lines[0]?.toLowerCase().includes('data') || 
                       lines[0]?.toLowerCase().includes('date') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      const columns = line.split(/[,;]/).map((col) => col.trim().replace(/"/g, ''));

      if (columns.length < 3) {
        rows.push({
          date: '',
          description: line,
          amount: 0,
          type: 'expense',
          categoryId: '',
          categoryName: '',
          classification: { categoryId: '', categoryName: '', confidence: 0, source: 'default' },
          isValid: false,
          error: 'Formato inválido - mínimo 3 colunas necessárias',
        });
        continue;
      }

      let parsedDate = '';
      const dateStr = columns[0];
      
      if (dateStr.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        const [day, month, year] = dateStr.split('/');
        parsedDate = `${year}-${month}-${day}`;
      } else if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        parsedDate = dateStr;
      } else {
        rows.push({
          date: dateStr,
          description: columns[1] || '',
          amount: 0,
          type: 'expense',
          categoryId: '',
          categoryName: '',
          classification: { categoryId: '', categoryName: '', confidence: 0, source: 'default' },
          isValid: false,
          error: 'Data em formato inválido',
        });
        continue;
      }

      const amountStr = columns[2]?.replace(/[R$\s]/g, '').replace(',', '.');
      const amount = parseFloat(amountStr);

      if (isNaN(amount)) {
        rows.push({
          date: parsedDate,
          description: columns[1] || '',
          amount: 0,
          type: 'expense',
          categoryId: '',
          categoryName: '',
          classification: { categoryId: '', categoryName: '', confidence: 0, source: 'default' },
          isValid: false,
          error: 'Valor inválido',
        });
        continue;
      }

      const type = amount >= 0 ? 'income' : 'expense';
      const { categoryId, categoryName, classification } = classifyRow(columns[1] || '', amount);

      rows.push({
        date: parsedDate,
        description: columns[1] || 'Sem descrição',
        amount: Math.abs(amount),
        type,
        categoryId,
        categoryName,
        classification,
        isValid: true,
      });
    }

    setParsedData(rows);
    setImported(false);
  };

  // Altera a categoria de uma linha e ensina a IA
  const handleCategoryChange = (index: number, newCategoryId: string) => {
    const newCategory = categories.find(c => c.id === newCategoryId);
    if (!newCategory) return;

    setParsedData(prev => prev.map((row, i) => {
      if (i === index) {
        // Ensina a IA com a correção do usuário
        learnClassification(row.description, newCategoryId, newCategory.name);
        
        return {
          ...row,
          categoryId: newCategoryId,
          categoryName: newCategory.name,
          type: newCategory.type,
          classification: {
            ...row.classification,
            categoryId: newCategoryId,
            categoryName: newCategory.name,
            confidence: 100,
            source: 'learned' as const
          },
          isEditingCategory: false
        };
      }
      return row;
    }));
  };

  const toggleCategoryEdit = (index: number) => {
    setParsedData(prev => prev.map((row, i) => ({
      ...row,
      isEditingCategory: i === index ? !row.isEditingCategory : false
    })));
  };

  const handleImport = () => {
    setImporting(true);

    const validRows = parsedData.filter((row) => row.isValid);
    const transactions: Transaction[] = validRows.map((row) => ({
      id: uuidv4(),
      date: new Date(row.date).toISOString(),
      description: row.description,
      amount: row.amount,
      type: row.type,
      categoryId: row.categoryId,
      accountId: selectedAccountId || undefined,
      isRecurring: false,
    }));

    setTimeout(() => {
      onImport(transactions);
      setImporting(false);
      setImported(true);
    }, 1000);
  };

  const downloadTemplate = () => {
    const template = 'Data;Descrição;Valor;Categoria\n' +
      '01/01/2024;Salário;5000,00;Salário\n' +
      '05/01/2024;Supermercado;-350,50;Alimentação\n' +
      '10/01/2024;Aluguel;-1500,00;Moradia';
    
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'modelo_importacao.csv';
    link.click();
  };

  const clearData = () => {
    setParsedData([]);
    setFileName('');
    setFileType(null);
    setOfxInfo(null);
    setImported(false);
    setSelectedAccountId('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validCount = parsedData.filter((r) => r.isValid).length;
  const invalidCount = parsedData.filter((r) => !r.isValid).length;
  
  const totalIncome = parsedData.filter(r => r.isValid && r.type === 'income').reduce((sum, r) => sum + r.amount, 0);
  const totalExpense = parsedData.filter(r => r.isValid && r.type === 'expense').reduce((sum, r) => sum + r.amount, 0);

  // Contadores de confiança
  const highConfidence = parsedData.filter(r => r.isValid && r.classification.confidence >= 80).length;
  const mediumConfidence = parsedData.filter(r => r.isValid && r.classification.confidence >= 50 && r.classification.confidence < 80).length;
  const lowConfidence = parsedData.filter(r => r.isValid && r.classification.confidence < 50).length;

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-emerald-600 bg-emerald-100';
    if (confidence >= 50) return 'text-amber-600 bg-amber-100';
    return 'text-red-600 bg-red-100';
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case 'learned': return 'Aprendido';
      case 'keyword': return 'Palavra-chave';
      case 'pattern': return 'Padrão';
      default: return 'Sugestão';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-800">Importar Dados</h1>
        <p className="text-slate-500 mt-1">Importe transações de arquivos CSV ou OFX do seu banco</p>
      </div>

      {/* AI Classification Info */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
              <Brain size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Sparkles size={20} />
                Classificação Inteligente com IA
              </h3>
              <p className="text-violet-100 mt-1">
                Suas transações são classificadas automaticamente em categorias
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLearningInfo(!showLearningInfo)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ChevronDown size={20} className={cn('transition-transform', showLearningInfo && 'rotate-180')} />
          </button>
        </div>
        
        {showLearningInfo && (
          <div className="mt-6 pt-6 border-t border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Tag size={18} />
                  <span className="font-semibold">Padrões Aprendidos</span>
                </div>
                <p className="text-3xl font-bold">{learningStats.totalPatterns}</p>
                <p className="text-violet-200 text-sm mt-1">
                  A IA aprende com suas correções
                </p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={18} />
                  <span className="font-semibold">Como Funciona</span>
                </div>
                <ul className="text-sm text-violet-100 space-y-1">
                  <li>• Detecta estabelecimentos conhecidos</li>
                  <li>• Aprende com suas correções</li>
                  <li>• Melhora com o tempo</li>
                </ul>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Tag size={18} />
                  <span className="font-semibold">Top Categorias</span>
                </div>
                {learningStats.topCategories.length > 0 ? (
                  <ul className="text-sm text-violet-100 space-y-1">
                    {learningStats.topCategories.slice(0, 3).map((cat, i) => (
                      <li key={i}>• {cat.name} ({cat.count}x)</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-violet-200">Nenhum padrão ainda</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Upload Area */}
      <div
        className={cn(
          'border-2 border-dashed rounded-2xl p-8 text-center transition-all',
          dragActive
            ? 'border-emerald-500 bg-emerald-50'
            : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.ofx"
          onChange={handleFileInput}
          className="hidden"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors',
            dragActive ? 'bg-emerald-100' : 'bg-slate-100'
          )}>
            <Upload size={32} className={dragActive ? 'text-emerald-600' : 'text-slate-400'} />
          </div>
          <div>
            <p className="text-lg font-medium text-slate-700 mb-1">
              Arraste seu arquivo aqui
            </p>
            <p className="text-slate-500 text-sm">
              ou{' '}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-emerald-600 font-medium hover:underline"
              >
                clique para selecionar
              </button>
            </p>
          </div>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
              <FileText size={16} className="text-blue-600" />
              <span className="text-sm font-medium text-blue-700">CSV</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-lg">
              <Building2 size={16} className="text-purple-600" />
              <span className="text-sm font-medium text-purple-700">OFX</span>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Formatos suportados: CSV, TXT, OFX (extrato bancário)
          </p>
        </div>
      </div>

      {/* OFX Info Card */}
      {ofxInfo && (
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                <Building2 size={28} />
              </div>
              <div>
                <p className="text-purple-100 text-sm">Extrato Bancário OFX</p>
                <h3 className="text-xl font-bold">{ofxInfo.bankName}</h3>
                {ofxInfo.accountId && (
                  <p className="text-purple-200 text-sm mt-1">
                    Conta: ****{ofxInfo.accountId.slice(-4)}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={clearData}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 rounded-xl p-3">
              <p className="text-purple-200 text-xs">Período</p>
              <p className="font-semibold">
                {ofxInfo.startDate && ofxInfo.endDate
                  ? `${format(ofxInfo.startDate, 'dd/MM', { locale: ptBR })} - ${format(ofxInfo.endDate, 'dd/MM/yy', { locale: ptBR })}`
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <p className="text-purple-200 text-xs">Transações</p>
              <p className="font-semibold">{ofxInfo.transactionCount}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <p className="text-purple-200 text-xs">Total Entradas</p>
              <p className="font-semibold text-emerald-300">
                +{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalIncome)}
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <p className="text-purple-200 text-xs">Total Saídas</p>
              <p className="font-semibold text-red-300">
                -{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalExpense)}
              </p>
            </div>
          </div>

          {ofxInfo.balance !== undefined && (
            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="flex justify-between items-center">
                <span className="text-purple-200">Saldo do extrato:</span>
                <span className="text-xl font-bold">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(ofxInfo.balance)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Account Selection for Import */}
      {parsedData.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <CreditCard size={20} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Vincular à Conta (opcional)</h3>
              <p className="text-sm text-slate-500">
                Selecione a conta para vincular as transações importadas
              </p>
            </div>
          </div>
          
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="w-full md:w-64 px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="">Sem vínculo com conta</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} - {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.balance)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Classification Confidence Summary */}
      {parsedData.length > 0 && validCount > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <Brain size={20} className="text-violet-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Classificação por IA</h3>
              <p className="text-sm text-slate-500">
                Clique na categoria para corrigir - a IA aprende com você!
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-sm text-emerald-700 font-medium">
                Alta confiança: {highConfidence}
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-sm text-amber-700 font-medium">
                Média confiança: {mediumConfidence}
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-red-50 rounded-lg">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-red-700 font-medium">
                Verificar: {lowConfidence}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Template Download */}
      <div className="bg-blue-50 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <FileText size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-slate-800">Modelo CSV</p>
            <p className="text-sm text-slate-500">Baixe o modelo para importação manual</p>
          </div>
        </div>
        <button
          onClick={downloadTemplate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          <Download size={18} />
          Baixar Modelo
        </button>
      </div>

      {/* Parsed Data Preview */}
      {parsedData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-800">Prévia dos Dados</h3>
                {fileType === 'ofx' && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-lg">
                    OFX
                  </span>
                )}
                {fileType === 'csv' && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-lg">
                    CSV
                  </span>
                )}
                <span className="px-2 py-0.5 bg-violet-100 text-violet-700 text-xs font-medium rounded-lg flex items-center gap-1">
                  <Sparkles size={12} />
                  IA
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                <span className="text-emerald-600 font-medium">{validCount} válidos</span>
                {invalidCount > 0 && (
                  <>, <span className="text-red-500 font-medium">{invalidCount} com erro</span></>
                )}
                {fileName && <span className="text-slate-400"> • {fileName}</span>}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={clearData}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
              >
                <X size={18} />
                Limpar
              </button>
              {!imported && (
                <button
                  onClick={handleImport}
                  disabled={importing || validCount === 0}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all',
                    validCount > 0
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200 hover:shadow-xl'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  )}
                >
                  {importing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Importando...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Importar {validCount} Transações
                    </>
                  )}
                </button>
              )}
              {imported && (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-100 text-emerald-700 rounded-xl font-medium">
                  <Check size={18} />
                  Importado com Sucesso!
                </div>
              )}
            </div>
          </div>

          {/* Summary Bar */}
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-sm text-slate-600">
                Receitas: <span className="font-semibold text-emerald-600">
                  +{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalIncome)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-slate-600">
                Despesas: <span className="font-semibold text-red-600">
                  -{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalExpense)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-sm text-slate-600">
                Saldo: <span className={cn('font-semibold', totalIncome - totalExpense >= 0 ? 'text-emerald-600' : 'text-red-600')}>
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalIncome - totalExpense)}
                </span>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-500">Status</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-500">Data</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-500">Descrição</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-slate-500">Valor</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-500">
                    <div className="flex items-center gap-1">
                      <Sparkles size={14} className="text-violet-500" />
                      Categoria
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parsedData.map((row, index) => (
                  <tr key={index} className={cn('hover:bg-slate-50', !row.isValid && 'bg-red-50')}>
                    <td className="px-4 py-3">
                      {row.isValid ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                          <Check size={14} className="text-emerald-600" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                            <X size={14} className="text-red-500" />
                          </div>
                          <span className="text-xs text-red-500">{row.error}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {row.date && row.isValid
                        ? format(new Date(row.date), 'dd/MM/yyyy')
                        : row.date || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800 max-w-xs">
                      <div className="truncate" title={row.description}>
                        {row.description}
                      </div>
                      {row.classification.matchedTerm && row.isValid && (
                        <div className="text-xs text-slate-400 mt-0.5">
                          Detectado: "{row.classification.matchedTerm}"
                        </div>
                      )}
                    </td>
                    <td className={cn(
                      'px-4 py-3 text-sm font-semibold text-right whitespace-nowrap',
                      row.type === 'income' ? 'text-emerald-600' : 'text-red-500'
                    )}>
                      {row.isValid && (
                        <>
                          {row.type === 'income' ? '+' : '-'}
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(row.amount)}
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.isValid && (
                        <div className="relative">
                          {row.isEditingCategory ? (
                            <select
                              value={row.categoryId}
                              onChange={(e) => handleCategoryChange(index, e.target.value)}
                              onBlur={() => toggleCategoryEdit(index)}
                              autoFocus
                              className="w-full px-2 py-1.5 text-sm border border-violet-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                            >
                              <optgroup label="Despesas">
                                {categories.filter(c => c.type === 'expense').map(cat => (
                                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                              </optgroup>
                              <optgroup label="Receitas">
                                {categories.filter(c => c.type === 'income').map(cat => (
                                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                              </optgroup>
                            </select>
                          ) : (
                            <button
                              onClick={() => toggleCategoryEdit(index)}
                              className="flex items-center gap-2 group"
                            >
                              <span className={cn(
                                'px-2 py-1 text-xs font-medium rounded-lg',
                                row.type === 'income'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                              )}>
                                {row.categoryName}
                              </span>
                              <span className={cn(
                                'px-1.5 py-0.5 text-xs rounded flex items-center gap-1',
                                getConfidenceColor(row.classification.confidence)
                              )}>
                                {row.classification.confidence}%
                              </span>
                              <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                ✏️
                              </span>
                            </button>
                          )}
                          {!row.isEditingCategory && row.classification.source !== 'default' && (
                            <div className="text-xs text-slate-400 mt-0.5">
                              {getSourceLabel(row.classification.source)}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Instruções de Importação</h3>
        
        {/* AI Info */}
        <div className="mb-6 p-4 bg-violet-50 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Brain size={20} className="text-violet-600" />
            <h4 className="font-semibold text-violet-900">Classificação Inteligente</h4>
          </div>
          <div className="space-y-2 text-sm text-violet-800">
            <p>A IA classifica suas transações automaticamente baseado em:</p>
            <ul className="list-disc ml-5 space-y-1 text-violet-700">
              <li><strong>Palavras-chave:</strong> Reconhece estabelecimentos como 99, Uber, iFood, Netflix, etc.</li>
              <li><strong>Aprendizado:</strong> Lembra das suas correções para classificar melhor no futuro</li>
              <li><strong>Padrões:</strong> Identifica tipos de transação pelo valor e descrição</li>
            </ul>
            <p className="mt-3 flex items-center gap-2 font-medium">
              <Sparkles size={14} className="text-violet-600" />
              Quanto mais você usar, mais inteligente o sistema fica!
            </p>
          </div>
        </div>

        {/* OFX Instructions */}
        <div className="mb-6 p-4 bg-purple-50 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Building2 size={20} className="text-purple-600" />
            <h4 className="font-semibold text-purple-900">Importar OFX (Extrato Bancário)</h4>
          </div>
          <div className="space-y-2 text-sm text-purple-800">
            <p className="flex items-start gap-2">
              <span className="text-purple-600 mt-0.5"><Info size={14} /></span>
              O arquivo OFX é o extrato bancário digital que você pode baixar no internet banking.
            </p>
            <p className="font-medium mt-3">Como obter o arquivo OFX:</p>
            <ul className="list-disc ml-5 space-y-1 text-purple-700">
              <li>Acesse o internet banking do seu banco</li>
              <li>Vá em "Extrato" ou "Conta Corrente"</li>
              <li>Procure a opção "Exportar" ou "Baixar OFX"</li>
              <li>Selecione o período desejado e baixe o arquivo</li>
            </ul>
            <p className="mt-3 flex items-center gap-2">
              <AlertCircle size={14} className="text-purple-600" />
              <span>Bancos suportados: Nubank, Itaú, Bradesco, Santander, Banco do Brasil, Caixa, Inter, C6 Bank, e outros.</span>
            </p>
          </div>
        </div>

        {/* CSV Instructions */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={20} className="text-blue-600" />
            <h4 className="font-semibold text-slate-800">Importar CSV (Manual)</h4>
          </div>
          
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-600 font-semibold text-sm">1</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Prepare seu arquivo</p>
              <p className="text-sm text-slate-500">
                O arquivo deve ter as colunas: Data, Descrição, Valor.
                Separe as colunas com vírgula (,) ou ponto-e-vírgula (;).
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-600 font-semibold text-sm">2</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Formatos de Data</p>
              <p className="text-sm text-slate-500">
                Use DD/MM/AAAA (ex: 31/12/2024) ou AAAA-MM-DD (ex: 2024-12-31).
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-600 font-semibold text-sm">3</span>
            </div>
            <div>
              <p className="font-medium text-slate-700">Valores</p>
              <p className="text-sm text-slate-500">
                Valores positivos são receitas, valores negativos são despesas.
                Pode usar vírgula ou ponto como separador decimal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
