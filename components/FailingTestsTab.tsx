
import React, { useState, useEffect } from 'react';
import { Icons } from './Icon';
import { FailingTest } from '../types';
import { getFailingTestDiagnosis } from '../services/geminiService';
import { CodeBlock } from './CodeBlock';

export const FailingTestsTab: React.FC = () => {
  const [failingTests, setFailingTests] = useState<FailingTest[]>([]);
  const [activeTestId, setActiveTestId] = useState<string | null>(null);
  
  // New Test Form State
  const [title, setTitle] = useState('');
  const [errorLog, setErrorLog] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('puppeteer_failing_tests');
    if (saved) {
      try {
        setFailingTests(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved tests", e);
      }
    }
  }, []);

  // Save to localStorage whenever list changes
  useEffect(() => {
    localStorage.setItem('puppeteer_failing_tests', JSON.stringify(failingTests));
  }, [failingTests]);

  const handlePasteImage = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setImages(prev => [...prev, event.target!.result as string]);
            }
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const saveTest = async () => {
    if (!title.trim()) return;
    
    setIsDiagnosing(true);
    const diagnosis = await getFailingTestDiagnosis({ title, errorLog, images });
    
    const newTest: FailingTest = {
      id: Date.now().toString(),
      title,
      errorLog,
      images,
      diagnosis,
      timestamp: Date.now()
    };

    setFailingTests([newTest, ...failingTests]);
    setIsDiagnosing(false);
    
    // Reset form
    setTitle('');
    setErrorLog('');
    setImages([]);
  };

  const deleteTest = (id: string) => {
    setFailingTests(prev => prev.filter(t => t.id !== id));
    if (activeTestId === id) setActiveTestId(null);
  };

  const activeTest = failingTests.find(t => t.id === activeTestId);

  return (
    <div className="flex h-full bg-ide-bg overflow-hidden">
      {/* Sidebar List */}
      <div className="w-1/3 border-r border-ide-border flex flex-col bg-ide-sidebar">
        <div className="p-4 border-b border-ide-border bg-ide-activity flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center">
            <Icons.ClipboardList size={14} className="mr-2" /> Histórico de Falhas
          </span>
          <span className="text-[10px] bg-ide-border px-2 py-0.5 rounded text-gray-300">
            {failingTests.length} itens
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {failingTests.length === 0 ? (
            <div className="p-8 text-center text-gray-600 text-sm italic">
              Nenhuma falha registrada ainda.
            </div>
          ) : (
            failingTests.map(test => (
              <div 
                key={test.id}
                onClick={() => setActiveTestId(test.id)}
                className={`p-3 border-b border-ide-border cursor-pointer hover:bg-ide-activity transition-colors group relative ${activeTestId === test.id ? 'bg-ide-accent/10 border-l-4 border-l-ide-accent' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-semibold truncate pr-6 text-gray-200">{test.title}</h4>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteTest(test.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity absolute right-2 top-2"
                  >
                    <Icons.Trash2 size={12} />
                  </button>
                </div>
                <div className="text-[10px] text-gray-500">
                  {new Date(test.timestamp).toLocaleString('pt-BR')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-ide-bg">
        {activeTest ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <Icons.AlertCircle className="text-red-500 mr-2" /> {activeTest.title}
              </h2>
              <button 
                onClick={() => setActiveTestId(null)}
                className="text-xs text-ide-accent hover:underline flex items-center"
              >
                <Icons.Plus size={12} className="mr-1" /> Novo Registro
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Diagnosis Box */}
              <div className="bg-green-900/10 border border-green-800/30 rounded-lg p-4">
                <h3 className="text-xs font-bold uppercase text-green-400 mb-2 flex items-center">
                  <Icons.Cpu size={14} className="mr-2" /> Diagnóstico da IA
                </h3>
                <div className="text-sm text-green-100/90 leading-relaxed">
                  <CodeBlock content={activeTest.diagnosis} />
                </div>
              </div>

              {/* Error Log */}
              <div className="bg-black/20 border border-ide-border rounded-lg overflow-hidden">
                <div className="bg-ide-activity px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase border-b border-ide-border flex items-center">
                  <Icons.Terminal size={12} className="mr-2" /> Log de Erro Capturado
                </div>
                <pre className="p-4 text-xs font-mono text-red-300 overflow-x-auto whitespace-pre-wrap">
                  {activeTest.errorLog || "Nenhum log fornecido."}
                </pre>
              </div>

              {/* Images */}
              {activeTest.images.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-gray-400 mb-2 flex items-center">
                    <Icons.Image size={14} className="mr-2" /> Evidências Visuais
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {activeTest.images.map((img, i) => (
                      <a key={i} href={img} target="_blank" rel="noreferrer">
                        <img src={img} className="h-48 rounded border border-ide-border hover:border-ide-accent transition-colors cursor-zoom-in" alt="Falha" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-white mb-1">Catalogar Nova Falha</h2>
              <p className="text-sm text-gray-400">Registre os detalhes do teste que está falhando para diagnóstico e histórico.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Título do Teste / Cenário</label>
                <input 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Login com credenciais inválidas"
                  className="w-full bg-ide-sidebar border border-ide-border rounded p-2 text-sm text-gray-200 outline-none focus:border-ide-accent"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Stack Trace / Log de Erro</label>
                <textarea 
                  value={errorLog}
                  onChange={(e) => setErrorLog(e.target.value)}
                  placeholder="Cole aqui o erro do terminal..."
                  className="w-full bg-ide-sidebar border border-ide-border rounded p-2 text-xs font-mono text-red-200 h-32 outline-none focus:border-ide-accent resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Prints da Tela (Ctrl+V para colar)</label>
                <div 
                  onPaste={handlePasteImage}
                  className="w-full bg-ide-sidebar border-2 border-dashed border-ide-border rounded p-4 text-center group hover:border-ide-accent transition-colors"
                >
                  {images.length === 0 ? (
                    <div className="text-gray-500 py-4">
                      <Icons.Image size={24} className="mx-auto mb-2 opacity-30" />
                      <p className="text-xs">Clique aqui e cole o print do erro</p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 justify-center">
                      {images.map((img, i) => (
                        <div key={i} className="relative group/img">
                          <img src={img} className="h-20 rounded border border-ide-border" alt="Preview" />
                          <button 
                            onClick={() => removeImage(i)}
                            className="absolute -top-1 -right-1 bg-red-500 rounded-full p-1 text-white opacity-0 group-hover/img:opacity-100"
                          >
                            <Icons.Trash2 size={10} />
                          </button>
                        </div>
                      ))}
                      <div className="flex items-center justify-center border border-dashed border-ide-border h-20 w-20 rounded text-gray-500 text-[10px]">
                        + Paste
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button 
                onClick={saveTest}
                disabled={!title.trim() || isDiagnosing}
                className="w-full bg-ide-accent hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-3 rounded transition-all flex items-center justify-center gap-2"
              >
                {isDiagnosing ? (
                  <>
                    <Icons.Loader2 className="animate-spin" size={18} />
                    Gerando Diagnóstico IA...
                  </>
                ) : (
                  <>
                    <Icons.Save size={18} />
                    Salvar e Diagnosticar
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
