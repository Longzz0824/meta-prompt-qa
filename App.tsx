import React, { useState, useRef, useEffect } from 'react';
import { generateTldr, generateDetailed, generateArchitectureDiagram } from './services/geminiService';
import { LoadingState, InterviewResponse } from './types';
import { InputArea } from './components/InputArea';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { Layers, Zap, BookOpen, Terminal, Image as ImageIcon, X, ZoomIn } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [currentTldr, setCurrentTldr] = useState<string | null>(null);
  const [currentDetailed, setCurrentDetailed] = useState<string | null>(null);
  const [tldrLoading, setTldrLoading] = useState(false);
  const [detailedLoading, setDetailedLoading] = useState(false);
  const [diagramLoading, setDiagramLoading] = useState(false);
  const [currentDiagram, setCurrentDiagram] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ q: string; r: InterviewResponse }>>([]);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [followUpMode, setFollowUpMode] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 智能检测是否是追问
  const isLikelyFollowUp = (question: string): boolean => {
    const followUpIndicators = [
      '它', '这个', '那个', '这', '那', '呢', '详细', '举例', '为什么',
      '怎么', '如何', '区别', '对比', '优缺点', '还有', '另外', '补充'
    ];
    const hasIndicator = followUpIndicators.some(indicator => question.includes(indicator));
    const isShort = question.length < 15;
    return hasIndicator || (isShort && history.length > 0);
  };

  // 构建上下文字符串
  const buildContext = (): string => {
    if (history.length === 0) return '';
    const lastItem = history[history.length - 1];
    return `上一个问题：${lastItem.q}\n简要答案：${lastItem.r.tldr.substring(0, 150)}...`;
  };

  const handleQuestionSubmit = async (question: string) => {
    setStatus(LoadingState.LOADING);
    setCurrentQuestion(question);
    setCurrentTldr(null);
    setCurrentDetailed(null);
    setCurrentDiagram(null);
    setTldrLoading(true);
    setDetailedLoading(true);
    setDiagramLoading(true);

    // 智能检测或手动开启追问模式
    const useContext = followUpMode || isLikelyFollowUp(question);
    const context = useContext ? buildContext() : undefined;

    // 如果使用了上下文，在控制台显示
    if (context) {
      console.log('🔗 使用追问模式，上下文:', context);
    }

    // 创建一个临时对象来存储结果
    const results = { tldr: '', detailed: '', diagramUrl: '' };
    // 追踪完成状态（成功或失败都算完成）
    const completed = { tldr: false, detailed: false, diagram: false };

    // 检查是否所有请求都完成
    const checkAllComplete = () => {
      // 必须等待所有三个请求都完成（包括图片）
      if (completed.tldr && completed.detailed && completed.diagram) {
        // 只有当文本内容都成功时才添加到历史
        if (results.tldr && results.detailed) {
          setHistory((prev) => [...prev, { 
            q: question, 
            r: { 
              tldr: results.tldr, 
              detailed: results.detailed,
              diagramUrl: results.diagramUrl || undefined
            } 
          }]);
          setStatus(LoadingState.COMPLETE);
          setCurrentTldr(null);
          setCurrentDetailed(null);
          setCurrentDiagram(null);
          // 问题提交后自动关闭追问模式
          setFollowUpMode(false);
        }
      }
    };

    // 并行调用，但独立处理结果
    try {
      // TL;DR 请求
      generateTldr(question, context)
        .then(tldr => {
          results.tldr = tldr;
          setCurrentTldr(tldr);
          setTldrLoading(false);
          completed.tldr = true;
          checkAllComplete();
        })
        .catch(error => {
          console.error('TL;DR 生成失败:', error);
          setTldrLoading(false);
          completed.tldr = true;
          checkAllComplete();
        });

      // Detailed 请求
      generateDetailed(question, context)
        .then(detailed => {
          results.detailed = detailed;
          setCurrentDetailed(detailed);
          setDetailedLoading(false);
          completed.detailed = true;
          checkAllComplete();
        })
        .catch(error => {
          console.error('Detailed 生成失败:', error);
          setDetailedLoading(false);
          completed.detailed = true;
          checkAllComplete();
        });

      // 架构图生成请求
      generateArchitectureDiagram(question, context)
        .then(diagramUrl => {
          results.diagramUrl = diagramUrl;
          setCurrentDiagram(diagramUrl);
          setDiagramLoading(false);
          completed.diagram = true;
          checkAllComplete();
        })
        .catch(error => {
          console.error('架构图生成失败:', error);
          setDiagramLoading(false);
          completed.diagram = true;
          checkAllComplete();
        });
    } catch (error) {
      console.error('请求失败:', error);
      setStatus(LoadingState.ERROR);
      setTldrLoading(false);
      setDetailedLoading(false);
      setDiagramLoading(false);
    }
  };

  // Auto-scroll to bottom when response arrives
  useEffect(() => {
    if (currentTldr || currentDetailed || currentDiagram) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentTldr, currentDetailed, currentDiagram]);

  // Handle ESC key to close enlarged image
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && enlargedImage) {
        setEnlargedImage(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [enlargedImage]);

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-accent selection:text-white flex flex-col font-sans">
      
      {/* Header */}
      <header className="fixed top-0 w-full bg-background/80 backdrop-blur-md border-b border-white/5 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Terminal size={24} className="text-accent" />
                <h1 className="text-lg font-bold tracking-tight">Interview<span className="text-gray-500 font-light">IO</span></h1>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                <span className="flex items-center gap-1.5"><Zap size={14} className="text-emerald-500" /> TL;DR</span>
                <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                <span className="flex items-center gap-1.5"><ImageIcon size={14} className="text-amber-500" /> Diagram</span>
                <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                <span className="flex items-center gap-1.5"><Layers size={14} className="text-indigo-500" /> Deep Dive</span>
                <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                <span className="text-gray-600">Gemini 3 Pro</span>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto pt-24 pb-40 px-6 flex flex-col gap-12">
        
        {/* Welcome State */}
        {history.length === 0 && status === LoadingState.IDLE && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
                <div className="w-16 h-16 bg-surfaceHighlight rounded-2xl flex items-center justify-center mb-6 border border-white/5 shadow-2xl shadow-blue-900/20">
                    <BookOpen size={32} className="text-gray-400" />
                </div>
                <h2 className="text-4xl font-bold mb-4 bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent">
                    Ace your next interview.
                </h2>
                <p className="text-secondary max-w-md text-lg leading-relaxed">
                    Input a technical question. Get a rapid summary and a comprehensive deep dive instantly.
                </p>
            </div>
        )}

        {/* History Items */}
        {history.map((item, index) => (
            <div key={index} className="w-full animate-fade-in">
                {/* Question Header */}
                <div className="flex items-center gap-4 mb-8 opacity-60 hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-surfaceHighlight flex items-center justify-center text-xs font-mono text-gray-400 border border-gray-700">
                        Q
                    </div>
                    <h3 className="text-xl font-medium">{item.q}</h3>
                </div>
                
                {/* Row 1: TL;DR + Architecture Diagram */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                    
                    {/* TL;DR Pane - Compact */}
                    <div className="lg:col-span-4 flex flex-col">
                        <div className="flex items-center gap-2 mb-3 text-emerald-500 text-xs font-bold uppercase tracking-wider">
                            <Zap size={12} /> TL;DR Summary
                        </div>
                        <div className="bg-surface/50 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-sm h-full">
                            <MarkdownRenderer content={item.r.tldr} className="text-sm text-gray-300" />
                        </div>
                    </div>

                    {/* Architecture Diagram */}
                    <div className="lg:col-span-8 flex flex-col">
                        <div className="flex items-center gap-2 mb-3 text-amber-500 text-xs font-bold uppercase tracking-wider">
                            <ImageIcon size={12} /> Architecture Diagram
                        </div>
                        <div className="bg-surface/50 border border-amber-900/30 rounded-xl p-6 backdrop-blur-sm h-full flex items-center justify-center min-h-[280px] relative group">
                            {item.r.diagramUrl ? (
                                <>
                                    <img 
                                        src={item.r.diagramUrl} 
                                        alt="Architecture Diagram" 
                                        className="w-full max-w-full mx-auto rounded-lg shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
                                        onClick={() => setEnlargedImage(item.r.diagramUrl!)}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-gray-500 text-sm">图片生成失败或未生成</span>';
                                        }}
                                    />
                                    <div className="absolute top-2 right-2 bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                                        <ZoomIn size={14} />
                                        点击放大
                                    </div>
                                </>
                            ) : (
                                <span className="text-gray-500 text-sm">暂无架构图</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Row 2: Detailed - Full Width */}
                <div className="w-full bg-surface border border-white/5 rounded-xl p-8 shadow-xl shadow-black/40 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-50"></div>
                    <div className="flex items-center gap-2 mb-6 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                        <Layers size={12} /> Technical Deep Dive
                    </div>
                    <MarkdownRenderer content={item.r.detailed} />
                </div>
                
                {/* Divider */}
                {index < history.length - 1 && (
                    <div className="w-full h-px bg-gray-800 my-16"></div>
                )}
            </div>
        ))}

        {/* Loading/Streaming State */}
        {status === LoadingState.LOADING && (
             <div className="w-full">
                <div className="flex items-center gap-4 mb-8 opacity-60 hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-surfaceHighlight flex items-center justify-center text-xs font-mono text-gray-400 border border-gray-700">Q</div>
                    <h3 className="text-xl font-medium">{currentQuestion}</h3>
                </div>
                
                {/* Row 1: TL;DR + Architecture Diagram */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                    
                    {/* TL;DR Pane - 流式显示 */}
                    <div className="lg:col-span-4 flex flex-col">
                        <div className="flex items-center gap-2 mb-3 text-emerald-500 text-xs font-bold uppercase tracking-wider">
                            <Zap size={12} /> TL;DR Summary
                            {tldrLoading && <span className="animate-pulse">⏳</span>}
                        </div>
                        <div className="bg-surface/50 border border-emerald-900/30 rounded-xl p-6 backdrop-blur-sm h-full min-h-[280px]">
                            {currentTldr ? (
                                <MarkdownRenderer content={currentTldr} className="text-sm text-gray-300 animate-fade-in" />
                            ) : (
                                <div className="animate-pulse-slow space-y-3">
                                    <div className="h-3 bg-surfaceHighlight rounded w-full"></div>
                                    <div className="h-3 bg-surfaceHighlight rounded w-5/6"></div>
                                    <div className="h-3 bg-surfaceHighlight rounded w-4/6"></div>
                                    <div className="h-3 bg-surfaceHighlight rounded w-5/6"></div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Architecture Diagram - 流式显示 */}
                    <div className="lg:col-span-8 flex flex-col">
                        <div className="flex items-center gap-2 mb-3 text-amber-500 text-xs font-bold uppercase tracking-wider">
                            <ImageIcon size={12} /> Architecture Diagram
                            {diagramLoading && <span className="animate-pulse">⏳</span>}
                        </div>
                        <div className="bg-surface/50 border border-amber-900/30 rounded-xl p-6 backdrop-blur-sm h-full min-h-[280px] flex items-center justify-center relative group">
                            {currentDiagram ? (
                                <>
                                    <img 
                                        src={currentDiagram} 
                                        alt="Architecture Diagram" 
                                        className="w-full max-w-full mx-auto rounded-lg shadow-lg animate-fade-in cursor-pointer transition-transform hover:scale-[1.02]"
                                        onClick={() => setEnlargedImage(currentDiagram)}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-gray-500 text-sm">图片生成失败</span>';
                                        }}
                                    />
                                    <div className="absolute top-2 right-2 bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                                        <ZoomIn size={14} />
                                        点击放大
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center gap-3 text-gray-500">
                                    <div className="w-16 h-16 rounded-full bg-surfaceHighlight animate-pulse-slow flex items-center justify-center">
                                        <ImageIcon size={24} className="text-amber-600/50" />
                                    </div>
                                    <span className="text-sm">正在生成架构图...</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Row 2: Detailed - Full Width */}
                <div className="w-full bg-surface border border-white/5 rounded-xl p-8 shadow-xl shadow-black/40 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-50"></div>
                    <div className="flex items-center gap-2 mb-6 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                        <Layers size={12} /> Technical Deep Dive
                        {detailedLoading && <span className="animate-pulse">⏳</span>}
                    </div>
                    {currentDetailed ? (
                        <MarkdownRenderer content={currentDetailed} className="animate-fade-in" />
                    ) : (
                        <div className="animate-pulse-slow space-y-4">
                            <div className="h-4 bg-surfaceHighlight rounded w-full"></div>
                            <div className="h-4 bg-surfaceHighlight rounded w-full"></div>
                            <div className="h-4 bg-surfaceHighlight rounded w-3/4"></div>
                            <div className="h-24 bg-surfaceHighlight/50 rounded mt-6"></div>
                            <div className="h-4 bg-surfaceHighlight rounded w-full"></div>
                            <div className="h-4 bg-surfaceHighlight rounded w-5/6"></div>
                        </div>
                    )}
                </div>
             </div>
        )}
        
        <div ref={messagesEndRef} />
      </main>

      {/* Fixed Input Area */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-40">
        <InputArea 
          onSubmit={handleQuestionSubmit} 
          isLoading={status === LoadingState.LOADING}
          followUpMode={followUpMode}
          onToggleFollowUp={() => setFollowUpMode(!followUpMode)}
          hasHistory={history.length > 0}
        />
      </footer>

      {/* Image Enlargement Modal */}
      {enlargedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setEnlargedImage(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors group"
            onClick={() => setEnlargedImage(null)}
          >
            <X size={20} className="text-white group-hover:rotate-90 transition-transform" />
          </button>
          <div className="absolute top-4 left-4 text-white text-sm bg-black/50 px-4 py-2 rounded-lg">
            按 <kbd className="px-2 py-1 bg-white/20 rounded mx-1">ESC</kbd> 或点击空白处关闭
          </div>
          <img 
            src={enlargedImage} 
            alt="Enlarged Architecture Diagram" 
            className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

    </div>
  );
};

export default App;