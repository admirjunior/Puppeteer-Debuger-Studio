import React from 'react';
import { Icons } from './Icon';
import { HelperFile } from '../types';

interface ContextPanelProps {
  mainCode: string;
  setMainCode: (code: string) => void;
  helpers: HelperFile[];
  setHelpers: React.Dispatch<React.SetStateAction<HelperFile[]>>;
  errorLog: string;
  setErrorLog: (log: string) => void;
  htmlSnippet: string;
  setHtmlSnippet: (html: string) => void;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  mainCode,
  setMainCode,
  helpers,
  setHelpers,
  errorLog,
  setErrorLog,
  htmlSnippet,
  setHtmlSnippet
}) => {
  
  const addHelper = () => {
    const newHelper: HelperFile = {
      id: Date.now().toString(),
      name: `helper-${helpers.length + 1}.js`,
      content: ''
    };
    setHelpers([...helpers, newHelper]);
  };

  const removeHelper = (id: string) => {
    setHelpers(helpers.filter(h => h.id !== id));
  };

  const updateHelper = (id: string, field: 'name' | 'content', value: string) => {
    setHelpers(helpers.map(h => h.id === id ? { ...h, [field]: value } : h));
  };

  return (
    <div className="flex flex-col h-full bg-ide-sidebar border-r border-ide-border overflow-y-auto w-full md:w-1/2 lg:w-[55%]">
      
      {/* Main Code Section */}
      <div className="flex flex-col border-b border-ide-border min-h-[250px] resize-y overflow-hidden">
        <div className="flex items-center px-4 py-2 bg-ide-activity text-xs font-semibold text-gray-300 select-none">
          <Icons.FileCode size={14} className="mr-2 text-blue-400" />
          ARQUIVO PRINCIPAL (TESTE)
        </div>
        <textarea
          value={mainCode}
          onChange={(e) => setMainCode(e.target.value)}
          placeholder="// Cole seu código principal do teste Puppeteer aqui..."
          className="flex-1 bg-ide-bg text-ide-text font-mono text-sm p-4 outline-none resize-none placeholder-gray-600 focus:bg-[#1e1e1e]"
          spellCheck={false}
        />
      </div>

      {/* HTML Snippet / Selector Generator Section */}
      <div className="flex flex-col border-b border-ide-border min-h-[150px] resize-y overflow-hidden">
        <div className="flex items-center px-4 py-2 bg-ide-activity text-xs font-semibold text-gray-300 select-none">
          <Icons.Target size={14} className="mr-2 text-orange-400" />
          GERADOR DE SELETORES (HTML SNIPPET)
        </div>
        <textarea
          value={htmlSnippet}
          onChange={(e) => setHtmlSnippet(e.target.value)}
          placeholder="<!-- Cole o HTML do elemento aqui para gerar um seletor robusto -->"
          className="flex-1 bg-ide-bg text-orange-100/80 font-mono text-xs p-4 outline-none resize-none placeholder-gray-600 focus:bg-[#1e1e1e]"
          spellCheck={false}
        />
      </div>

      {/* Helpers Section */}
      <div className="flex flex-col border-b border-ide-border min-h-[200px] shrink-0">
        <div className="flex items-center justify-between px-4 py-2 bg-ide-activity text-xs font-semibold text-gray-300 select-none">
          <div className="flex items-center">
            <Icons.Cpu size={14} className="mr-2 text-purple-400" />
            MÓDULOS AUXILIARES (HELPERS)
          </div>
          <button 
            onClick={addHelper}
            className="flex items-center text-xs bg-ide-accent hover:bg-blue-600 text-white px-2 py-0.5 rounded transition-colors"
          >
            <Icons.Plus size={12} className="mr-1" /> Adicionar
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto bg-ide-bg p-2 space-y-4">
          {helpers.length === 0 && (
            <div className="text-gray-600 text-center mt-8 text-sm italic">
              Nenhum helper adicionado. Clique em 'Adicionar' para criar utilitários ou page objects.
            </div>
          )}
          {helpers.map(helper => (
            <div key={helper.id} className="border border-ide-border rounded-md overflow-hidden bg-[#252526]">
              <div className="flex items-center border-b border-ide-border px-3 py-1 bg-[#2d2d2d]">
                <input
                  type="text"
                  value={helper.name}
                  onChange={(e) => updateHelper(helper.id, 'name', e.target.value)}
                  className="bg-transparent text-xs text-yellow-200 focus:outline-none w-full font-mono"
                  placeholder="nome_arquivo.js"
                />
                <button 
                  onClick={() => removeHelper(helper.id)}
                  className="text-gray-500 hover:text-red-400 ml-2"
                >
                  <Icons.Trash2 size={12} />
                </button>
              </div>
              <textarea
                value={helper.content}
                onChange={(e) => updateHelper(helper.id, 'content', e.target.value)}
                placeholder="// Código do helper..."
                className="w-full h-32 bg-ide-bg text-ide-text font-mono text-xs p-2 outline-none resize-y placeholder-gray-600"
                spellCheck={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Error Log Section */}
      <div className="flex flex-col flex-1 min-h-[150px]">
        <div className="flex items-center px-4 py-2 bg-ide-activity text-xs font-semibold text-gray-300 select-none">
          <Icons.AlertCircle size={14} className="mr-2 text-red-400" />
          LOG DE ERRO / TERMINAL
        </div>
        <textarea
          value={errorLog}
          onChange={(e) => setErrorLog(e.target.value)}
          placeholder="Cole stack traces ou mensagens de erro aqui..."
          className="flex-1 bg-ide-bg text-red-300 font-mono text-xs p-4 outline-none resize-none placeholder-gray-600"
          spellCheck={false}
        />
      </div>
    </div>
  );
};