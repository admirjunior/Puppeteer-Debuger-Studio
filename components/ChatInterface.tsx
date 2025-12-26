import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './Icon';
import { ChatMessage } from '../types';
import { CodeBlock } from './CodeBlock';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, images: string[]) => void;
  isStreaming: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isStreaming }) => {
  const [inputText, setInputText] = useState('');
  const [pastedImages, setPastedImages] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, messages.length]);

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault();
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setPastedImages(prev => [...prev, event.target!.result as string]);
            }
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  const removeImage = (index: number) => {
    setPastedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && pastedImages.length === 0) || isStreaming) return;
    
    onSendMessage(inputText, pastedImages);
    setInputText('');
    setPastedImages([]);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] w-full md:w-1/2 lg:w-[45%]">
      {/* Header */}
      <div className="flex items-center px-4 py-2 bg-ide-activity border-b border-ide-border text-xs font-semibold text-gray-300 select-none">
        <Icons.Terminal size={14} className="mr-2 text-green-400" />
        ASSISTENTE DE DEBUG (IA)
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
          <div className="text-center mt-20 opacity-40 select-none">
            <div className="w-16 h-16 bg-[#2d2d2d] rounded-full flex items-center justify-center mx-auto mb-4">
              <Icons.MessageSquare size={32} />
            </div>
            <h3 className="text-sm font-semibold">Puppeteer Debugger Pronto</h3>
            <p className="text-xs mt-2 max-w-[250px] mx-auto">
              Cole seu código à esquerda, adicione auxiliares, registre erros e peça correções aqui.
            </p>
            <p className="text-xs mt-4 text-blue-300">
              <span className="font-bold">Dica:</span> Você pode colar screenshots (Ctrl+V) diretamente na entrada do chat.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[95%] rounded-lg p-3 ${
                msg.role === 'user' 
                  ? 'bg-ide-accent/20 border border-ide-accent/30 text-white' 
                  : 'bg-[#252526] border border-ide-border w-full'
              }`}
            >
              <div className="flex items-center gap-2 mb-2 text-[10px] uppercase tracking-wider opacity-60 font-bold">
                 {msg.role === 'user' ? (
                   <>USUÁRIO <Icons.Play size={10} /></>
                 ) : (
                   <><Icons.Cpu size={10} /> IA</>
                 )}
              </div>

              {msg.images && msg.images.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {msg.images.map((img, idx) => (
                    <img key={idx} src={img} alt="Evidence" className="h-24 rounded border border-ide-border" />
                  ))}
                </div>
              )}

              {msg.role === 'user' ? (
                <div className="whitespace-pre-wrap text-sm">{msg.text}</div>
              ) : (
                <CodeBlock content={msg.text} />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#252526] border-t border-ide-border">
        {pastedImages.length > 0 && (
          <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
             {pastedImages.map((img, idx) => (
               <div key={idx} className="relative group">
                 <img src={img} className="h-16 rounded border border-gray-600" alt="Paste preview" />
                 <button 
                  onClick={() => removeImage(idx)}
                  className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                 >
                   <Icons.Trash2 size={10} />
                 </button>
               </div>
             ))}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            onPaste={handlePaste}
            placeholder="Descreva o problema... (Cole imagens aqui)"
            className="w-full bg-[#1e1e1e] border border-ide-border rounded-md p-3 pr-12 text-sm text-gray-200 outline-none focus:border-ide-accent focus:ring-1 focus:ring-ide-accent transition-all resize-none h-24 font-sans"
            style={{ minHeight: '60px' }}
          />
          <button
            type="submit"
            disabled={isStreaming || (!inputText.trim() && pastedImages.length === 0)}
            className="absolute right-3 bottom-3 p-2 bg-ide-accent text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isStreaming ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Icons.Send size={16} />
            )}
          </button>
        </form>
        <div className="text-[10px] text-gray-500 mt-2 flex justify-between">
          <span>Markdown suportado. Ctrl+V para colar screenshot.</span>
          <span>Shift+Enter para nova linha.</span>
        </div>
      </div>
    </div>
  );
};