
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { QuickActionButton } from './components/QuickActionButton';
import { SparklesIcon, ClipboardIcon, HistoryIcon, TrashIcon } from './components/icons';
import { EPSON_EZ_DIAGNOSIS, CANON_EZ_DIAGNOSIS } from './constants';
import { generateAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);

  const handleGenerateAnalysis = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Por favor, descreva o problema da impressora.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis('');
    try {
      const result = await generateAnalysis(prompt);
      setAnalysis(result);
      setHistory(prev => prev.includes(result) ? prev : [result, ...prev]);
    } catch (err) {
      setError('Falha ao gerar análise. Tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);
  
  const handleCopyToClipboard = useCallback((text: string, message: string) => {
    navigator.clipboard.writeText(text).then(() => {
        setAnalysis(text);
        setHistory(prev => prev.includes(text) ? prev : [text, ...prev]);
        setCopySuccess(message);
        setTimeout(() => setCopySuccess(''), 2000);
    }, () => {
        setError('Falha ao copiar texto.');
        setTimeout(() => setError(null), 2000);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-mono p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />
        
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel: AI Prompt */}
          <div className="flex flex-col gap-6 p-6 bg-gray-800/50 border border-teal-500/30 rounded-lg shadow-lg shadow-teal-500/10">
            <h2 className="text-2xl font-bold text-teal-400 flex items-center gap-3">
              <SparklesIcon className="w-7 h-7" />
              Gerar Análise com IA
            </h2>
            <div className="flex flex-col gap-2">
              <label htmlFor="prompt" className="text-sm font-semibold text-gray-400">
                Descreva o problema da impressora:
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Impressora Epson L3150 com falhas na cor preta e fazendo barulho ao imprimir..."
                className="w-full h-48 p-3 bg-gray-900 border-2 border-gray-700 rounded-md focus:ring-2 focus:ring-teal-400 focus:border-teal-400 focus:outline-none transition-all duration-300 placeholder-gray-500"
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              onClick={handleGenerateAnalysis}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-teal-500 text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-teal-400 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg shadow-teal-500/20"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-t-transparent border-gray-900 rounded-full animate-spin"></div>
                  Gerando...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6" />
                  Gerar
                </>
              )}
            </button>
          </div>

          {/* Right Panel: Analysis, Quick Actions & History */}
          <div className="flex flex-col gap-8">
             <div className="flex flex-col gap-6 p-6 bg-gray-800/50 border border-purple-500/30 rounded-lg shadow-lg shadow-purple-500/10">
                <h2 className="text-2xl font-bold text-purple-400 flex items-center gap-3">
                    <ClipboardIcon className="w-7 h-7" />
                    Análise da Impressora
                </h2>
                 <div className="relative">
                    <textarea
                        id="analysis"
                        value={analysis}
                        readOnly
                        placeholder="A análise gerada pela IA ou das ações rápidas aparecerá aqui..."
                        className="w-full h-48 p-3 bg-gray-900 border-2 border-gray-700 rounded-md focus:ring-2 focus:ring-purple-400 focus:border-purple-400 focus:outline-none transition-all duration-300 placeholder-gray-500"
                    />
                    {copySuccess && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold py-1 px-2 rounded-full animate-pulse">
                            {copySuccess}
                        </div>
                    )}
                 </div>
            </div>
            
            <div className="p-6 bg-gray-800/50 border border-gray-700/50 rounded-lg">
                 <h3 className="text-xl font-bold text-gray-300 mb-4">Ações Rápidas (Diagnósticos EZ)</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <QuickActionButton
                        label="EPSON EZ"
                        textToCopy={EPSON_EZ_DIAGNOSIS}
                        onCopy={handleCopyToClipboard}
                        className="bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
                     />
                     <QuickActionButton
                        label="CANON EZ"
                        textToCopy={CANON_EZ_DIAGNOSIS}
                        onCopy={handleCopyToClipboard}
                        className="bg-red-600 hover:bg-red-500 shadow-red-500/20"
                     />
                 </div>
            </div>

            <div className="p-6 bg-gray-800/50 border border-yellow-500/30 rounded-lg shadow-lg shadow-yellow-500/10">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-yellow-400 flex items-center gap-3">
                        <HistoryIcon className="w-6 h-6" />
                        Histórico de Análises
                    </h3>
                    {history.length > 0 && (
                        <button
                            onClick={() => setHistory([])}
                            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
                            aria-label="Limpar histórico"
                        >
                            <TrashIcon className="w-5 h-5" />
                            Limpar
                        </button>
                    )}
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                    {history.length > 0 ? (
                        history.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => setAnalysis(item)}
                                className="w-full text-left p-3 bg-gray-900/50 hover:bg-gray-700/50 rounded-md cursor-pointer transition-colors duration-200"
                            >
                                <p className="text-sm text-gray-300 whitespace-normal line-clamp-2">
                                    {item}
                                </p>
                            </button>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500 text-center italic py-4">
                            Nenhuma análise gerada ainda.
                        </p>
                    )}
                </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
