import React, { useState } from 'react';
import {
  Book,
  Home,
  ArrowLeftRight,
  RefreshCw,
  Building2,
  CreditCard,
  BarChart3,
  Upload,
  Settings,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Download,
  Shield,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Info,
  HelpCircle,
} from 'lucide-react';

interface ManualSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const Manual: React.FC = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>('overview');

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const sections: ManualSection[] = [
    {
      id: 'overview',
      title: 'Visão Geral',
      icon: <Book className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            O <strong>FinanceApp</strong> é um aplicativo completo para controle financeiro pessoal.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              'Registrar receitas e despesas',
              'Gerenciar contas bancárias',
              'Controlar cartões de crédito',
              'Configurar transações recorrentes',
              'Visualizar relatórios detalhados',
              'Importar dados de planilhas',
              'Fazer backup dos dados',
              'Usar offline no celular',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-gray-700">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'install',
      title: 'Instalação no Celular',
      icon: <Smartphone className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">📱 Android (Chrome):</h4>
            <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
              <li>Abra o site no Chrome</li>
              <li>Toque no menu (⋮) no canto superior direito</li>
              <li>Selecione "Instalar aplicativo"</li>
              <li>Confirme a instalação</li>
            </ol>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-2">🍎 iPhone/iPad (Safari):</h4>
            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
              <li>Abra o site no Safari</li>
              <li>Toque no botão Compartilhar (□↑)</li>
              <li>Selecione "Adicionar à Tela de Início"</li>
              <li>Toque em Adicionar</li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: <Home className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Visão geral da sua situação financeira atual.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">Cartão</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">O que mostra</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr><td className="px-3 py-2">💰 Saldo Total</td><td className="px-3 py-2 text-gray-600">Soma de todas as suas contas</td></tr>
                <tr><td className="px-3 py-2">📈 Receitas</td><td className="px-3 py-2 text-gray-600">Total de entradas no mês</td></tr>
                <tr><td className="px-3 py-2">📉 Despesas</td><td className="px-3 py-2 text-gray-600">Total de saídas no mês</td></tr>
                <tr><td className="px-3 py-2">📊 Balanço</td><td className="px-3 py-2 text-gray-600">Receitas - Despesas</td></tr>
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Gráficos disponíveis:</strong> Evolução mensal, Despesas por categoria, Resumo de contas e cartões.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'transactions',
      title: 'Transações',
      icon: <ArrowLeftRight className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Registre e gerencie todas as suas movimentações financeiras.
          </p>
          <div className="bg-emerald-50 p-4 rounded-lg">
            <h4 className="font-semibold text-emerald-800 mb-2">Como adicionar:</h4>
            <ol className="list-decimal list-inside text-sm text-emerald-700 space-y-1">
              <li>Clique em "+ Nova Transação"</li>
              <li>Escolha: Receita ou Despesa</li>
              <li>Preencha: Descrição, Valor, Data</li>
              <li>Selecione: Categoria e Conta</li>
              <li>Clique em "Salvar"</li>
            </ol>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">🔍 Buscar</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">📅 Filtrar por mês</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">🏷️ Filtrar por categoria</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">✏️ Editar</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">🗑️ Excluir</span>
          </div>
        </div>
      ),
    },
    {
      id: 'recurring',
      title: 'Recorrentes',
      icon: <RefreshCw className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Configure transações automáticas que se repetem (salário, aluguel, Netflix, etc.)
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-gray-50 p-2 rounded text-center">📅 Diária</div>
            <div className="bg-gray-50 p-2 rounded text-center">📅 Semanal</div>
            <div className="bg-gray-50 p-2 rounded text-center">📅 Mensal</div>
            <div className="bg-gray-50 p-2 rounded text-center">📅 Anual</div>
          </div>
          <div className="bg-amber-50 p-3 rounded-lg">
            <p className="text-sm text-amber-800">
              <strong>💡 Dica:</strong> Configure todas as suas contas fixas como recorrentes para ter uma previsão mensal automática.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'accounts',
      title: 'Contas',
      icon: <Building2 className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Gerencie suas contas bancárias, carteiras e investimentos.
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded">
              <span>🏦</span> Conta Corrente
            </div>
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded">
              <span>💰</span> Poupança
            </div>
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded">
              <span>👛</span> Carteira
            </div>
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded">
              <span>📈</span> Investimentos
            </div>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-700">
              O saldo das contas é atualizado automaticamente conforme você registra transações.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'cards',
      title: 'Cartões',
      icon: <CreditCard className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Controle seus cartões de crédito e débito.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">Campo</th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">Descrição</th>
                </tr>
              </thead>
              <tbody className="divide-y text-gray-600">
                <tr><td className="px-3 py-2">Limite</td><td className="px-3 py-2">Limite total do cartão</td></tr>
                <tr><td className="px-3 py-2">Utilizado</td><td className="px-3 py-2">Quanto já gastou</td></tr>
                <tr><td className="px-3 py-2">Disponível</td><td className="px-3 py-2">Quanto ainda pode gastar</td></tr>
                <tr><td className="px-3 py-2">Fechamento</td><td className="px-3 py-2">Dia que fecha a fatura</td></tr>
                <tr><td className="px-3 py-2">Vencimento</td><td className="px-3 py-2">Dia que vence a fatura</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: 'reports',
      title: 'Relatórios',
      icon: <BarChart3 className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Analise suas finanças com gráficos e estatísticas detalhadas.
          </p>
          <div className="space-y-2">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg">
              <h4 className="font-medium text-blue-800">📅 Relatório Mensal</h4>
              <p className="text-sm text-blue-600">Receitas, despesas e balanço do mês selecionado</p>
            </div>
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-3 rounded-lg">
              <h4 className="font-medium text-purple-800">📆 Relatório Anual</h4>
              <p className="text-sm text-purple-600">Evolução completa do ano com médias mensais</p>
            </div>
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-3 rounded-lg">
              <h4 className="font-medium text-emerald-800">🏷️ Por Categoria</h4>
              <p className="text-sm text-emerald-600">Ranking de gastos por categoria</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'import',
      title: 'Importar Dados',
      icon: <Upload className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Importe transações de planilhas Excel/CSV.
          </p>
          <div className="bg-gray-800 p-3 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">Formato do arquivo CSV:</p>
            <code className="text-xs text-green-400">
              data,tipo,descricao,valor,categoria<br/>
              2024-01-15,despesa,Supermercado,150.00,Alimentação
            </code>
          </div>
          <div className="bg-emerald-50 p-3 rounded-lg">
            <p className="text-sm text-emerald-700">
              <strong>💡 Dica:</strong> Baixe o modelo de exemplo antes de importar para garantir o formato correto.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'settings',
      title: 'Configurações',
      icon: <Settings className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            Gerencie categorias, faça backup e configure o aplicativo.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <span className="text-lg">🏷️</span>
              <div>
                <p className="font-medium text-sm">Categorias</p>
                <p className="text-xs text-gray-500">Criar, editar e excluir categorias</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <span className="text-lg">📥</span>
              <div>
                <p className="font-medium text-sm">Exportar Backup</p>
                <p className="text-xs text-gray-500">Baixar todos os dados em JSON</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <span className="text-lg">📤</span>
              <div>
                <p className="font-medium text-sm">Importar Backup</p>
                <p className="text-xs text-gray-500">Restaurar dados de um arquivo</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <span className="text-lg">🗑️</span>
              <div>
                <p className="font-medium text-sm">Limpar Dados</p>
                <p className="text-xs text-gray-500">Resetar ou limpar tudo</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'backup',
      title: 'Backup e Segurança',
      icon: <Shield className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-red-800">Importante!</h4>
                <p className="text-sm text-red-700">
                  Os dados ficam armazenados localmente no seu dispositivo. 
                  Se limpar o cache do navegador, os dados serão perdidos.
                </p>
              </div>
            </div>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
            <h4 className="font-semibold text-emerald-800 mb-2">✅ Recomendações:</h4>
            <ul className="text-sm text-emerald-700 space-y-1">
              <li>• Faça backup semanalmente</li>
              <li>• Guarde o backup em lugar seguro (Google Drive, email)</li>
              <li>• Instale como PWA para melhor experiência</li>
              <li>• Não limpe dados do navegador sem backup</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'tips',
      title: 'Dicas de Uso',
      icon: <Lightbulb className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div className="grid gap-2">
            {[
              { freq: 'Diário', action: 'Registrar gastos do dia' },
              { freq: 'Semanal', action: 'Revisar transações' },
              { freq: 'Mensal', action: 'Analisar relatórios' },
              { freq: 'Mensal', action: 'Fazer backup' },
            ].map((tip, i) => (
              <div key={i} className="flex items-center gap-3 p-2 bg-amber-50 rounded-lg">
                <span className="px-2 py-1 bg-amber-200 rounded text-xs font-medium text-amber-800">
                  {tip.freq}
                </span>
                <span className="text-sm text-amber-900">{tip.action}</span>
              </div>
            ))}
          </div>
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>🎯 Objetivo:</strong> Registre todos os gastos, mesmo os pequenos. 
              Assim você terá uma visão real das suas finanças.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'help',
      title: 'Problemas Comuns',
      icon: <HelpCircle className="w-5 h-5" />,
      content: (
        <div className="space-y-3">
          {[
            { 
              q: 'Perdi meus dados', 
              a: 'Verifique se tem um backup salvo. Se limpou o cache, os dados foram perdidos.' 
            },
            { 
              q: 'O app não abre', 
              a: 'Limpe o cache e recarregue. Verifique sua conexão com a internet.' 
            },
            { 
              q: 'Não consigo instalar no celular', 
              a: 'Use Chrome (Android) ou Safari (iOS). O site precisa estar em HTTPS.' 
            },
            { 
              q: 'Os valores estão errados', 
              a: 'Verifique transações duplicadas e confira se as datas estão corretas.' 
            },
          ].map((item, i) => (
            <div key={i} className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-800 text-sm">❓ {item.q}</p>
              <p className="text-sm text-gray-600 mt-1">{item.a}</p>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Book className="w-8 h-8" />
          <h1 className="text-2xl font-bold">Manual do Usuário</h1>
        </div>
        <p className="text-indigo-100">
          Guia completo para usar o FinanceApp
        </p>
      </div>

      {/* Download PDF */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Download className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="font-medium text-gray-800">Manual Completo</p>
            <p className="text-sm text-gray-500">Baixe o manual em formato texto</p>
          </div>
        </div>
        <a
          href="/manual.md"
          download="FinanceApp-Manual.md"
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          Baixar
        </a>
      </div>

      {/* Sections */}
      <div className="space-y-3">
        {sections.map((section) => (
          <div
            key={section.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white">
                  {section.icon}
                </div>
                <span className="font-medium text-gray-800">{section.title}</span>
              </div>
              {expandedSection === section.id ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </button>
            {expandedSection === section.id && (
              <div className="px-4 pb-4 border-t border-gray-100 pt-4">
                {section.content}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="text-center py-4 text-sm text-gray-500">
        <p>FinanceApp v1.0.0</p>
        <p>Desenvolvido com ❤️ para sua gestão financeira</p>
      </div>
    </div>
  );
};

export default Manual;
