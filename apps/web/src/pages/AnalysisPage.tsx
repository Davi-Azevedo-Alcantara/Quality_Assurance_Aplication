// src/pages/AnalysisPage.tsx
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import HamburgerMenuButton from '../components/HamburgerMenuButton';
import SideMenu from '../components/SideMenu';
import AIAnalysisModal from '../components/AIAnalysisModal';


type BenefitType = 'BPC_LOAS' | 'AUXILIO_DOENCA' | 'SALARIO_MATERNIDADE' | 'APOSENTADORIA' | null;

const AnalysisPage = () => {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitType>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [analysisError] = useState<string>('');

  const benefits = [
    {
      id: 'BPC_LOAS' as BenefitType,
      title: 'BPC/LOAS',
      description: 'Benefício para idosos e pessoas com deficiência',
      icon: '👵',
      color: 'from-purple-500/20 to-pink-500/20',
      borderColor: 'border-purple-500/30',
      requirements: [
        'Documento de identificação com foto',
        'CPF do requerente',
        'Comprovante de residência',
        'Comprovante de renda familiar',
        'Laudo médico (para deficientes)'
      ],
      details: 'Destinado a idosos acima de 65 anos e pessoas com deficiência de qualquer idade, com renda familiar per capita inferior a 1/4 do salário mínimo.'
    },
    {
      id: 'AUXILIO_DOENCA' as BenefitType,
      title: 'Auxílio Doença',
      description: 'Incapacidade temporária para trabalho',
      icon: '🏥',
      color: 'from-orange-500/20 to-red-500/20',
      borderColor: 'border-orange-500/30',
      requirements: [
        'Carteira de trabalho ou carnês',
        'Documentos de identificação',
        'Laudos e exames médicos',
        'Comprovante de recolhimento INSS',
        'Atestados médicos sequenciais'
      ],
      details: 'Para segurados que estejam temporariamente incapazes para o trabalho, com carência de 12 contribuições mensais.'
    },
    {
      id: 'SALARIO_MATERNIDADE' as BenefitType,
      title: 'Salário Maternidade',
      description: 'Licença maternidade',
      icon: '👶',
      color: 'from-green-500/20 to-teal-500/20',
      borderColor: 'border-green-500/30',
      requirements: [
        'Certidão de nascimento da criança',
        'Carteira de trabalho',
        'Comprovante de atividade',
        'Documentos de identificação',
        'Declaração de nascido vivo'
      ],
      details: 'Direito da segurada durante 120 dias de licença maternidade, pago diretamente pelo INSS ou empregador.'
    },
    {
      id: 'APOSENTADORIA' as BenefitType,
      title: 'Aposentadoria',
      description: 'Por idade, tempo ou invalidez',
      icon: '🎂',
      color: 'from-blue-500/20 to-cyan-500/20',
      borderColor: 'border-blue-500/30',
      requirements: [
        'Documentos de identificação completos',
        'Carteira de trabalho toda preenchida',
        'Carnês de contribuição',
        'Comprovantes de tempo especial',
        'Laudos médicos (para invalidez)'
      ],
      details: 'Inclui aposentadoria por idade (65h/62m), tempo de contribuição (35h/30m) e por invalidez.'
    }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

const handleAnalyze = async () => {
  if (!selectedBenefit || selectedFiles.length === 0) return;
  
  setIsAnalyzing(true);
  
  try {
    // Criar FormData para enviar arquivos
    const formData = new FormData();
    
    // Adicionar cada arquivo
    selectedFiles.forEach(file => {
      formData.append('files', file);
    });
    
    // Adicionar metadados
    formData.append('benefitType', benefits.find(b => b.id === selectedBenefit)?.title || '');
    formData.append('context', 'Solicitação via site ADVBOX');
    
    // Enviar para seu servidor local
    const response = await fetch(`${apiBaseUrl}/api/analyze/files`, {
      method: 'POST',
      body: formData,
      // Não definir Content-Type - o browser faz automaticamente para FormData
    });
    
    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Atualizar estado com o resultado
    setAiAnalysisResult(result);
    setShowAIAnalysis(true);
    
  } catch (error) {
    console.error('Erro na análise:', error);
    
    // Fallback - mostrar modal com erro
    setAiAnalysisResult({
      overallScore: 0,
      finalStatus: 'REJECTED',
      summary: 'Erro na análise. Tente novamente.',
      criticalIssues: ['Falha na conexão com o servidor de análise'],
      recommendations: ['Verifique sua conexão', 'Tente novamente em alguns instantes']
    });
    setShowAIAnalysis(true);
  } finally {
    setIsAnalyzing(false);
  }
};

  // Funções para lidar com o resultado da análise da IA
  const handleAIApprove = () => {
    // Quando a IA aprova, cria o protocolo e mostra o resultado final
    const protocol = `PROT-${Date.now().toString().slice(-6)}`;
    
    setAnalysisResult({
      benefit: benefits.find(b => b.id === selectedBenefit)?.title,
      filesCount: selectedFiles.length,
      protocol: protocol,
      nextSteps: [
        'Documentação aprovada pela IA',
        'Encaminhado para o setor administrativo',
        'Análise humana em andamento (24-48h)',
        'Você receberá atualizações por e-mail',
        'Possível solicitação de informações adicionais'
      ]
    });

    setShowAIAnalysis(false);
    setAiAnalysisResult(null);
  };

  const handleAIReject = () => {
    // Quando a IA rejeita, permite correções
    setShowAIAnalysis(false);
    setAiAnalysisResult(null);
    // O usuário pode fazer upload de novos arquivos
  };

  const resetProcess = () => {
    setSelectedBenefit(null);
    setSelectedFiles([]);
    setAnalysisResult(null);
    setShowAIAnalysis(false);
    setAiAnalysisResult(null);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const getBenefitInfo = () => {
    return benefits.find(b => b.id === selectedBenefit);
  };

  const totalFileSize = selectedFiles.reduce((total, file) => total + file.size, 0);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-50">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-linear-to-b from-slate-950 via-slate-950 to-slate-900 backdrop-blur">
        <div className="mx-auto max-w-7xl w-full px-4 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          
          {/* Ícone do Menu Hamburguer */}
          <HamburgerMenuButton onClick={toggleMenu} />

          {/* TÍTULO */}
          <div className="space-y-1">
            <h1 className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
                Solicitação de Benefícios
              </span>
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-500">
                —
              </span>
              <span
                className="text-2xl sm:text-3xl font-semibold tracking-tight
                  bg-linear-to-r from-indigo-400 via-violet-400 to-indigo-300
                  bg-clip-text text-transparent"
              >
                ADVBOX
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Sistema de análise e solicitação de benefícios previdenciários
            </p>
          </div>

          {/* ESPAÇO VAZIO - PARA MANTER O ALINHAMENTO */}
          <div className="flex flex-col items-stretch sm:items-end gap-2">
            <div className="flex items-center gap-3">
              {/* Espaço reservado - sem botões */}
            </div>
            <span className="text-[0.65rem] text-slate-500 text-right opacity-0">
              Espaço reservado
            </span>
          </div>
        </div>
      </header>

      {/* MENU LATERAL COM OPÇÃO DASHBOARD */}
      <SideMenu 
        isOpen={isMenuOpen} 
        onClose={toggleMenu}
        onDashboardClick={() => navigate('/')}
      />

      {/* Modal de Análise da IA */}
      <AIAnalysisModal
        isOpen={showAIAnalysis}
        onClose={() => setShowAIAnalysis(false)}
        files={selectedFiles}
        benefit={benefits.find(b => b.id === selectedBenefit)?.title || ''}
        onApprove={handleAIApprove}
        onReject={handleAIReject}
        analysisResult={aiAnalysisResult}
        errorMessage={analysisError}
      />

      <main className="w-full">
        <div className="mx-auto max-w-6xl px-3 sm:px-4 py-4 sm:py-6 lg:py-8 space-y-6 sm:space-y-8">

          {/* BREADCRUMB RESPONSIVO */}
          {selectedBenefit && !analysisResult && (
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-slate-400 px-2">
              <button 
                onClick={() => setSelectedBenefit(null)}
                className="hover:text-slate-200 transition-colors truncate"
              >
                Benefícios
              </button>
              <span>→</span>
              <span className="text-slate-200 truncate">{getBenefitInfo()?.title}</span>
            </div>
          )}

          {/* SELEÇÃO DE BENEFÍCIOS */}
          {!selectedBenefit && !analysisResult && (
            <div className="text-center space-y-4 sm:space-y-6 px-2">
              <div className="space-y-3 sm:space-y-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-linear-to-br from-indigo-500/10 to-violet-600/10 rounded-2xl sm:rounded-3xl flex items-center justify-center border border-indigo-500/20">
                  <span className="text-2xl sm:text-3xl">📋</span>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                    Solicitar Benefício
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto px-2">
                    Escolha o tipo de benefício que deseja solicitar. Nossos especialistas farão a análise completa 
                    da sua documentação.
                  </p>
                </div>
              </div>

              {/* GRID DE CARDS RESPONSIVO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-3 sm:gap-4 lg:gap-6 mt-6 sm:mt-8 lg:mt-12">
                {benefits.map((benefit) => (
                  <button
                    key={benefit.id}
                    onClick={() => setSelectedBenefit(benefit.id)}
                    className={`
                      text-left p-4 sm:p-5 lg:p-6 rounded-xl sm:rounded-2xl border transition-all duration-300
                      bg-linear-to-br ${benefit.color}
                      ${benefit.borderColor}
                      hover:scale-[1.02] hover:shadow-lg sm:hover:shadow-xl hover:shadow-black/20
                      group relative overflow-hidden
                      backdrop-blur-sm
                      min-h-[180px] sm:min-h-[200px]
                    `}
                  >
                    <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/5 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    
                    <div className="relative z-10 space-y-2 sm:space-y-3 h-full flex flex-col">
                      <div className="flex items-start justify-between">
                        <div className="text-2xl sm:text-3xl transform group-hover:scale-110 transition-transform duration-300">
                          {benefit.icon}
                        </div>
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse shrink-0 mt-2"></div>
                      </div>
                      
                      <div className="flex-1 space-y-1 sm:space-y-2">
                        <h3 className="text-lg sm:text-xl font-bold text-slate-100 leading-tight">
                          {benefit.title}
                        </h3>
                        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-2">
                          {benefit.details}
                        </p>
                      </div>

                      <div className="space-y-1 sm:space-y-2">
                        <div className="text-xs font-semibold text-slate-200 uppercase tracking-wide">
                          📄 Documentos
                        </div>
                        <div className="space-y-1">
                          {benefit.requirements.slice(0, 2).map((req, idx) => (
                            <div key={idx} className="text-xs text-slate-400 flex items-center gap-1">
                              <div className="w-1 h-1 bg-current rounded-full opacity-50 shrink-0"></div>
                              <span className="truncate">{req}</span>
                            </div>
                          ))}
                          {benefit.requirements.length > 2 && (
                            <div className="text-xs text-indigo-400 font-medium">
                              + {benefit.requirements.length - 2} outros
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-700/50">
                        <div className="text-slate-200 text-xs sm:text-sm font-semibold group-hover:text-indigo-300 transition-colors">
                          Selecionar →
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* INFO EXTRA RESPONSIVA */}
              <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-slate-800/30 rounded-xl sm:rounded-2xl border border-slate-700/50 max-w-2xl mx-auto">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-500/10 rounded-lg sm:rounded-xl flex items-center justify-center border border-green-500/20 shrink-0">
                    <span className="text-sm sm:text-base">⏱️</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-slate-100 text-sm sm:text-base mb-1">Processo Rápido e Seguro</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">
                      Análise em até 48h • Dados criptografados • Equipe especializada
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* UPLOAD SECTION - RESPONSIVA */}
          {selectedBenefit && !analysisResult && (
            <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 px-2">
              {/* CABEÇALHO RESPONSIVO */}
              <div className="text-center space-y-4 sm:space-y-6">
                <div className="bg-slate-800/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-slate-700/50">
                  <div className="text-3xl sm:text-4xl lg:text-5xl mb-3 sm:mb-4">
                    {getBenefitInfo()?.icon}
                  </div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-100 mb-2 sm:mb-3">
                    {getBenefitInfo()?.title}
                  </h2>
                  <p className="text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed mb-4 sm:mb-6">
                    {getBenefitInfo()?.details}
                  </p>
                  
                  <div className="bg-slate-700/30 rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 max-w-2xl mx-auto text-left">
                    <h3 className="font-semibold text-slate-200 mb-2 sm:mb-3 text-sm sm:text-base lg:text-lg flex items-center gap-2">
                      <span>📋</span>
                      Documentação Necessária
                    </h3>
                    <ul className="text-slate-300 text-xs sm:text-sm space-y-1 sm:space-y-2">
                      {getBenefitInfo()?.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-1.5 shrink-0"></div>
                          <span className="leading-relaxed">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* ÁREA DE UPLOAD RESPONSIVA */}
              <div className="bg-slate-800/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-slate-700/30">
                <div className="text-center mb-4 sm:mb-6 lg:mb-8">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-100 mb-1 sm:mb-2">
                    Envie sua Documentação
                  </h3>
                  <p className="text-slate-400 text-sm sm:text-base">
                    Faça upload dos documentos listados acima
                  </p>
                </div>

                {/* DRAG & DROP AREA RESPONSIVA */}
                <div
                  className={`
                    border-2 border-dashed rounded-xl sm:rounded-2xl p-6 sm:p-8 lg:p-12 text-center transition-all duration-300 mb-4 sm:mb-6 lg:mb-8
                    ${dragActive 
                      ? 'border-indigo-500 bg-indigo-500/10' 
                      : 'border-slate-600 hover:border-indigo-500 bg-slate-800/20'
                    }
                  `}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    className="hidden"
                    id="file-upload"
                    multiple
                  />
                  
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer block space-y-2 sm:space-y-3"
                  >
                    <div className="text-4xl sm:text-5xl lg:text-6xl mb-2 sm:mb-3">📤</div>
                    <div>
                      <div className="text-base sm:text-lg lg:text-xl font-semibold text-slate-100 mb-1 sm:mb-2">
                        {dragActive ? 'Solte os arquivos aqui' : 'Arraste e solte os arquivos'}
                      </div>
                      <div className="text-slate-400 text-xs sm:text-sm">
                        ou <span className="text-indigo-400 font-semibold">clique para selecionar</span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      PDF, JPG, PNG, DOC (Máx. 10MB por arquivo)
                    </div>
                  </label>
                </div>

                {/* LISTA DE ARQUIVOS RESPONSIVA */}
                {selectedFiles.length > 0 && (
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-slate-200 text-sm sm:text-base lg:text-lg">
                        Documentos ({selectedFiles.length})
                      </h4>
                      <div className="text-xs sm:text-sm text-slate-400">
                        Total: {(totalFileSize / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                    
                    <div className="space-y-2 max-h-48 sm:max-h-64 overflow-y-auto">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-slate-700/20 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-600/30 hover:border-slate-500 transition-colors group"
                        >
                          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-600/50 rounded flex items-center justify-center shrink-0">
                              <span className="text-sm">
                                {file.type.includes('pdf') ? '📄' : 
                                 file.type.includes('image') ? '🖼️' : '📝'}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-slate-100 font-medium text-xs sm:text-sm truncate">{file.name}</div>
                              <div className="text-slate-400 text-xs">
                                {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type.split('/')[1]?.toUpperCase() || 'FILE'}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFile(index)}
                            className="text-slate-400 hover:text-red-400 transition-colors p-1 sm:p-2 hover:bg-red-500/10 rounded shrink-0"
                            title="Remover arquivo"
                          >
                            <span className="text-sm sm:text-base">✕</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* BOTÃO RESPONSIVO */}
                <button
                  onClick={handleAnalyze}
                  disabled={selectedFiles.length === 0 || isAnalyzing}
                  className="
                    w-full mt-4 sm:mt-6 px-4 sm:px-6 py-3 sm:py-4
                    bg-linear-to-r from-indigo-600 to-violet-600
                    hover:from-indigo-500 hover:to-violet-500
                    disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500
                    rounded-lg sm:rounded-xl font-semibold transition-all duration-200
                    flex items-center justify-center gap-2 sm:gap-3
                    text-white text-base sm:text-lg
                    shadow-lg shadow-indigo-500/20
                    hover:shadow-indigo-500/30 hover:scale-[1.02]
                    disabled:shadow-none disabled:scale-100
                    relative overflow-hidden group
                  "
                >
                  <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  
                  <span className="relative z-10">
                    {isAnalyzing ? (
                      <>
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span className="hidden sm:inline">Enviando para análise...</span>
                        <span className="sm:hidden">Enviando...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg">🚀</span>
                        <span className="hidden sm:inline">Enviar Documentação</span>
                        <span className="sm:hidden">Enviar</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* TELA DE CONFIRMAÇÃO RESPONSIVA */}
          {analysisResult && (
            <div className="max-w-2xl mx-auto text-center space-y-6 sm:space-y-8 px-2">
              <div className="bg-slate-800/20 rounded-xl sm:rounded-2xl p-6 sm:p-8 lg:p-12 border border-slate-700/30">
                <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 mx-auto mb-4 sm:mb-6 bg-linear-to-br from-green-500/10 to-emerald-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                  <span className="text-3xl sm:text-4xl lg:text-5xl">✅</span>
                </div>
                
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-100 mb-3 sm:mb-4">
                  Solicitação Recebida!
                </h2>
                
                <p className="text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed mb-6 sm:mb-8">
                  Sua solicitação de <strong className="text-indigo-300">{analysisResult.benefit}</strong> foi 
                  recebida com sucesso.
                </p>

                {/* CARD DE INFORMAÇÕES RESPONSIVO */}
                <div className="bg-slate-700/30 rounded-lg sm:rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 border border-slate-600/30 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <div className="text-slate-400 text-xs sm:text-sm mb-1">Protocolo</div>
                      <div className="font-mono text-indigo-400 font-bold text-lg sm:text-xl">{analysisResult.protocol}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs sm:text-sm mb-1">Documentos</div>
                      <div className="text-slate-100 font-semibold text-lg sm:text-xl">{analysisResult.filesCount} arquivos</div>
                    </div>
                  </div>
                </div>

                {/* PRÓXIMOS PASSOS RESPONSIVO */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg sm:rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 text-left">
                  <h3 className="font-semibold text-blue-400 mb-3 text-sm sm:text-base lg:text-lg flex items-center gap-2">
                    <span>📋</span>
                    Próximos Passos
                  </h3>
                  <ul className="text-slate-300 text-xs sm:text-sm space-y-2">
                    {analysisResult.nextSteps?.map((step: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 shrink-0"></div>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* AÇÕES RESPONSIVAS */}
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <button
                    onClick={resetProcess}
                    className="
                      flex-1 px-4 sm:px-6 py-3 bg-slate-700 hover:bg-slate-600
                      rounded-lg sm:rounded-xl font-semibold transition-colors
                      text-slate-200 border border-slate-600
                      hover:border-slate-500 text-sm sm:text-base
                    "
                  >
                    Nova Solicitação
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="
                      flex-1 px-4 sm:px-6 py-3 bg-indigo-600 hover:bg-indigo-500
                      rounded-lg sm:rounded-xl font-semibold transition-colors
                      text-white text-sm sm:text-base
                    "
                  >
                    Voltar ao Dashboard
                  </button>
                </div>
              </div>

              {/* INFO DE CONTATO RESPONSIVA */}
              <div className="p-4 sm:p-6 bg-slate-800/30 rounded-xl sm:rounded-2xl border border-slate-700/50">
                <div className="flex items-center gap-3 sm:gap-4 justify-center">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-500/10 rounded-lg sm:rounded-xl flex items-center justify-center border border-indigo-500/20 shrink-0">
                    <span className="text-sm sm:text-base">💬</span>
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-slate-100 text-sm sm:text-base mb-1">Precisa de ajuda?</h4>
                    <p className="text-slate-400 text-xs sm:text-sm">
                      (11) 99999-9999 • contato@advbox.com
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AnalysisPage;