
import React, { useState } from 'react';
import { ContextPanel } from './components/ContextPanel';
import { ChatInterface } from './components/ChatInterface';
import { FailingTestsTab } from './components/FailingTestsTab';
import { streamGeminiResponse } from './services/geminiService';
import { HelperFile, ChatMessage } from './types';
import { Icons } from './components/Icon';

type Tab = 'debugger' | 'failing-tests';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('debugger');

  // Debugger Context State
  const [mainCode, setMainCode] = useState<string>('');
  const [htmlSnippet, setHtmlSnippet] = useState<string>('');
  const [helpers, setHelpers] = useState<HelperFile[]>([]);
  const [errorLog, setErrorLog] = useState<string>('');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleSendMessage = async (text: string, images: string[]) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      images,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);

    const aiMsgId = (Date.now() + 1).toString();
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isStreaming: true
    };
    setMessages(prev => [...prev, initialAiMsg]);
    setIsStreaming(true);

    try {
      await streamGeminiResponse(
        {
          message: text,
          context: { mainCode, helpers, errorLog, htmlSnippet },
          images
        },
        (chunkedText) => {
          setMessages(prev => 
            prev.map(msg => 
              msg.id === aiMsgId 
                ? { ...msg, text: chunkedText } 
                : msg
            )
          );
        }
      );
    } catch (error) {
      console.error("Streaming failed", error);
    } finally {
      setIsStreaming(false);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === aiMsgId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-ide-bg text-ide-text overflow-hidden">
      {/* Top Bar */}
      <div className="h-10 bg-[#3c3c3c] flex items-center px-4 border-b border-black select-none shadow-sm z-50">
        <div className="flex items-center mr-8">
          <Icons.Cpu size={18} className="text-ide-accent mr-2" />
          <span className="font-mono font-bold text-sm tracking-wide text-gray-200">
            PUPPETEER <span className="text-ide-accent">STUDIO</span>
          </span>
        </div>

        {/* Tab Navigation */}
        <nav className="flex h-full items-center">
          <button 
            onClick={() => setActiveTab('debugger')}
            className={`h-full px-6 flex items-center text-xs font-semibold transition-all border-b-2 ${
              activeTab === 'debugger' 
              ? 'border-ide-accent text-white bg-white/5' 
              : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <Icons.LayoutDashboard size={14} className="mr-2" /> STUDIO DE DEBUG
          </button>
          <button 
            onClick={() => setActiveTab('failing-tests')}
            className={`h-full px-6 flex items-center text-xs font-semibold transition-all border-b-2 ${
              activeTab === 'failing-tests' 
              ? 'border-red-500 text-white bg-red-500/5' 
              : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <Icons.ClipboardList size={14} className="mr-2" /> LOG DE FALHAS
          </button>
        </nav>

        <div className="ml-auto text-[10px] text-gray-500 font-mono">
          v1.2.0 • IA Powered
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'debugger' ? (
          <div className="flex flex-col md:flex-row h-full overflow-hidden">
            <ContextPanel 
              mainCode={mainCode}
              setMainCode={setMainCode}
              helpers={helpers}
              setHelpers={setHelpers}
              errorLog={errorLog}
              setErrorLog={setErrorLog}
              htmlSnippet={htmlSnippet}
              setHtmlSnippet={setHtmlSnippet}
            />
            <ChatInterface 
              messages={messages}
              onSendMessage={handleSendMessage}
              isStreaming={isStreaming}
            />
          </div>
        ) : (
          <FailingTestsTab />
        )}
      </div>
    </div>
  );
};

export default App;
