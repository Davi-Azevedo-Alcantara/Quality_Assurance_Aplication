// src/components/AIAnalysisModal.tsx
import { useState, useEffect } from 'react';

interface AIAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: File[];
  benefit: string;
  onApprove: () => void;
  onReject: () => void;
  analysisResult?: any;
  errorMessage?: string; // Nova prop para erro
}

const AIAnalysisModal = ({ 
  isOpen, 
  onClose, 
  benefit, 
  onApprove, 
  onReject,
  analysisResult,
  errorMessage // Recebe mensagem de erro do componente pai
}: AIAnalysisModalProps) => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorDetails, setErrorDetails] = useState<string>('');

  // Funções auxiliares para converter resultados da API
  const generatePointsFromAnalysis = (apiResult: any): string[] => {
    if (!apiResult) return [];
    
    const points = [];
    
    // Score geral
    if (apiResult.overallScore >= 80) {
      points.push('Pontuação geral: ✅ Acima de 80/100');
    } else if (apiResult.overallScore >= 60) {
      points.push('Pontuação geral: ⚠️ Média, requer atenção');
    } else {
      points.push('Pontuação geral: ❌ Abaixo do esperado');
    }

    // Análise por agentes
    if (apiResult.agentAnalyses) {
      Object.entries(apiResult.agentAnalyses).forEach(([agent, data]: [string, any]) => {
        const agentName = agent.replace(/_/g, ' ');
        const score = data?.score || 0;
        points.push(`${agentName}: ${score >= 70 ? '✅' : '⚠️'} ${score}/100`);
      });
    }

    // Adicionar algumas recomendações como pontos
    if (apiResult.recommendations && apiResult.recommendations.length > 0) {
      apiResult.recommendations.slice(0, 3).forEach((rec: string) => {
        points.push(`Recomendação: ${rec}`);
      });
    }

    return points.length > 0 ? points : [
      'Documentos recebidos: ✅ Processados com sucesso',
      'Análise inicial: ✅ Concluída',
      'Verificação: ✅ Realizada pela IA'
    ];
  };

  const generateIssuesFromAnalysis = (apiResult: any): any[] => {
    if (!apiResult) return [];
    
    const issues: any[] = [];
    
    // Issues críticas
    if (apiResult.criticalIssues && apiResult.criticalIssues.length > 0) {
      apiResult.criticalIssues.forEach((issue: string) => {
        issues.push({
          type: 'CRITICAL',
          description: issue,
          suggestion: 'Verificar com atenção este ponto antes de prosseguir'
        });
      });
    }

    // Recomendações como issues de warning
    if (apiResult.recommendations && apiResult.recommendations.length > 0) {
      apiResult.recommendations.forEach((rec: string) => {
        issues.push({
          type: 'WARNING',
          description: `Recomendação: ${rec}`,
          suggestion: 'Siga esta recomendação para melhorar a documentação'
        });
      });
    }

    return issues;
  };

  const generateRecommendation = (apiResult: any): string => {
    if (!apiResult) return 'Analisar documentos manualmente';
    
    switch (apiResult.finalStatus) {
      case 'APPROVED':
        return '✅ Documentação adequada para envio ao setor administrativo';
      case 'NEEDS_CORRECTION':
        return '⚠️ Necessita correções antes do envio ao setor administrativo';
      case 'REJECTED':
        return '❌ Documentação rejeitada - necessário revisão completa';
      default:
        return 'Analisar documentos manualmente';
    }
  };
  
  useEffect(() => {
    if (!isOpen) return;

    // Resetar estados ao abrir
    setAnalysis(null);
    setIsAnalyzing(true);
    setProgress(0);
    setHasError(false);
    setErrorDetails('');

    // 1. Verificar se há erro do componente pai
    if (errorMessage) {
      setIsAnalyzing(false);
      setHasError(true);
      setErrorDetails(errorMessage);
      return;
    }

    // 2. Validar se temos resultados válidos da API
    const isValidResult = analysisResult && 
                         typeof analysisResult === 'object' && 
                         !Array.isArray(analysisResult) &&
                         Object.keys(analysisResult).length > 0;

    if (!isValidResult) {
      setIsAnalyzing(false);
      setHasError(true);
      setErrorDetails('Nenhum resultado válido recebido da análise. A API pode não ter retornado dados corretamente.');
      return;
    }

    // 3. Se temos resultados válidos, processar com loading progressivo
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsAnalyzing(false);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    // Processar resultados reais da API
    try {
      const convertedAnalysis = {
        status: analysisResult.finalStatus || 'NEEDS_CORRECTION',
        score: analysisResult.overallScore || 70,
        summary: analysisResult.summary || `Análise dos documentos para ${benefit}`,
        points: generatePointsFromAnalysis(analysisResult),
        issues: generateIssuesFromAnalysis(analysisResult),
        recommendation: generateRecommendation(analysisResult)
      };
      
      // Simular um pequeno delay para mostrar o progresso
      setTimeout(() => {
        setAnalysis(convertedAnalysis);
      }, 1000);

    } catch (error: any) {
      console.error('Erro ao processar resultados da API:', error);
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setHasError(true);
      setErrorDetails(`Erro ao processar resultados: ${error.message || 'Formato de dados inválido'}`);
    }

    return () => {
      clearInterval(progressInterval);
    };
  }, [isOpen, benefit, analysisResult, errorMessage]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'text-green-400';
      case 'NEEDS_CORRECTION':
        return 'text-yellow-400';
      case 'REJECTED':
        return 'text-red-400';
      default:
        return 'text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return '✅';
      case 'NEEDS_CORRECTION':
        return '⚠️';
      case 'REJECTED':
        return '❌';
      default:
        return '🔍';
    }
  };

  if (!isOpen) return null;

  // Tela de Erro
  const renderErrorScreen = () => (
    <div className="text-center space-y-6 py-8">
      <div className="w-20 h-20 mx-auto bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
        <span className="text-3xl text-red-400">❌</span>
      </div>
      
      <div>
        <h3 className="text-lg font-semibold text-red-300 mb-2">
          Erro na Análise
        </h3>
        <p className="text-slate-300 mb-4">
          Não foi possível realizar a análise dos documentos.
        </p>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 max-w-md mx-auto">
          <p className="text-sm text-red-300 wrap-break-word">
            {errorDetails || 'Erro desconhecido'}
          </p>
        </div>
      </div>

      <div className="pt-4">
        <button
          onClick={onClose}
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold text-slate-200 transition-colors"
        >
          Fechar
        </button>
        <button
          onClick={() => {
            // Opcional: tentar novamente ou reportar erro
            console.log('Relatar erro:', errorDetails);
          }}
          className="ml-3 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-white transition-colors"
        >
          Reportar Problema
        </button>
      </div>

      <div className="text-xs text-slate-500 pt-4 border-t border-slate-700/50">
        ⚠️ Se o problema persistir, entre em contato com o suporte técnico.
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-slate-800/95 backdrop-blur border-b border-slate-700 rounded-t-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                hasError 
                  ? 'bg-red-500/20 border-red-500/30' 
                  : isAnalyzing 
                    ? 'bg-indigo-500/20 border-indigo-500/30'
                    : 'bg-green-500/20 border-green-500/30'
              }`}>
                <span className="text-xl">
                  {hasError ? '❌' : isAnalyzing ? '🤖' : '📊'}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100">
                  Análise de IA - {benefit}
                </h2>
                <p className="text-slate-400 text-sm">
                  {hasError 
                    ? 'Erro na análise' 
                    : isAnalyzing 
                      ? 'Processando resultados...' 
                      : 'Resultado da análise'
                  }
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 transition-colors p-2 hover:bg-slate-700/50 rounded-lg"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {hasError ? (
            renderErrorScreen()
          ) : isAnalyzing ? (
            // Tela de Loading
            <div className="text-center space-y-6 py-8">
              <div className="w-20 h-20 mx-auto bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20">
                <span className="text-2xl">🔍</span>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-slate-100 mb-2">
                  Processando Resultados...
                </h3>
                <p className="text-slate-400 text-sm">
                  Convertendo e validando os dados da análise...
                </p>
              </div>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Progresso</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-linear-to-r from-indigo-500 to-violet-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-400">
                <div className="text-center">
                  <div className="font-semibold text-slate-300">Validação</div>
                  <div>Verificando dados</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-slate-300">Processamento</div>
                  <div>Convertendo resultados</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-slate-300">Renderização</div>
                  <div>Preparando visualização</div>
                </div>
              </div>
            </div>
          ) : (
            // Resultado da Análise (com dados reais da API)
            analysis && (
              <div className="space-y-6">
                {/* Status Geral */}
                <div className={`bg-slate-700/30 rounded-xl p-6 border ${
                  analysis.status === 'APPROVED' ? 'border-green-500/20' : 
                  analysis.status === 'REJECTED' ? 'border-red-500/20' : 
                  'border-yellow-500/20'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`text-3xl ${getStatusColor(analysis.status)}`}>
                      {getStatusIcon(analysis.status)}
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-lg font-bold ${getStatusColor(analysis.status)} mb-2`}>
                        {analysis.status === 'APPROVED' ? 'Documentação Aprovada' : 
                         analysis.status === 'REJECTED' ? 'Documentação Rejeitada' : 
                         'Correções Necessárias'}
                      </h3>
                      <p className="text-slate-300">
                        {analysis.recommendation}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-100">{analysis.score}%</div>
                      <div className="text-xs text-slate-400">Score de qualidade</div>
                    </div>
                  </div>
                </div>

                {/* Pontos Verificados */}
                <div className="bg-slate-700/20 rounded-xl p-6 border border-slate-600/30">
                  <h4 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
                    <span>📋</span>
                    Análise Detalhada
                  </h4>
                  <div className="space-y-3">
                    {analysis.points.map((point: string, index: number) => (
                      <div key={index} className="flex items-center gap-3 text-sm">
                        <span className="text-green-400 text-lg">ℹ️</span>
                        <span className="text-slate-300">{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Problemas Identificados */}
                {analysis.issues.length > 0 && (
                  <div className={`rounded-xl p-6 border ${
                    analysis.status === 'REJECTED' ? 'bg-red-500/10 border-red-500/20' : 'bg-yellow-500/10 border-yellow-500/20'
                  }`}>
                    <h4 className="font-semibold mb-4 flex items-center gap-2"
                      style={{
                        color: analysis.status === 'REJECTED' ? '#f87171' : '#fbbf24'
                      }}
                    >
                      <span>⚠️</span>
                      Atenção Necessária
                    </h4>
                    <div className="space-y-4">
                      {analysis.issues.map((issue: any, index: number) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-start gap-3">
                            <span className={`text-lg ${
                              issue.type === 'CRITICAL' ? 'text-red-400' : 'text-yellow-400'
                            }`}>
                              {issue.type === 'CRITICAL' ? '❌' : '⚠️'}
                            </span>
                            <div className="flex-1">
                              <div className={`font-medium ${
                                issue.type === 'CRITICAL' ? 'text-red-300' : 'text-yellow-300'
                              }`}>
                                {issue.description}
                              </div>
                              <div className="text-slate-300 text-sm mt-1">
                                {issue.suggestion}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ações */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {analysis.status === 'APPROVED' ? (
                    <>
                      <button
                        onClick={onApprove}
                        className="flex-1 px-6 py-4 bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <span>🚀</span>
                        Encaminhar para o Setor Administrativo
                      </button>
                      <button
                        onClick={onClose}
                        className="px-6 py-4 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold text-slate-200 transition-colors"
                      >
                        Revisar Novamente
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={onReject}
                        className="flex-1 px-6 py-4 bg-linear-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 rounded-xl font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2"
                      >
                        <span>📝</span>
                        Corrigir Documentação
                      </button>
                      <button
                        onClick={onClose}
                        className="px-6 py-4 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold text-slate-200 transition-colors"
                      >
                        Fechar
                      </button>
                    </>
                  )}
                </div>

                {/* Disclaimer */}
                <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-700/50">
                  ⚠️ Esta é uma análise automatizada. O setor administrativo fará a validação final dos documentos.
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAnalysisModal;