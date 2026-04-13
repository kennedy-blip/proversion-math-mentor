import React, { useState, useRef, useEffect, useCallback } from 'react';
import { solveMath, generateAIResponse, quickSuggestions, type ChatMessage, type MathSolution } from '../utils/mathSolver';
import { interpretNaturalLanguage, parseWordProblem } from '../utils/imageAnalyzer';
import { enhanceSolution, type SolutionEnhancement } from '../utils/solutionEnhancer';
import MathRenderer from './MathRenderer';
import HandwrittenSolution from './HandwrittenSolution';
import ImageCapture from './ImageCapture';
import ImageCropper from './ImageCropper';
import ImagePreview from './ImagePreview';
import GraphRenderer from './GraphRenderer';

interface ChatInterfaceProps {
  onSolutionUpdate: (solution?: MathSolution) => void;
  onToggleCalculator: (visible: boolean) => void;
  isMobile?: boolean;
  onOpenMobileSidebar?: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onSolutionUpdate,
  onToggleCalculator,
  isMobile = false,
  onOpenMobileSidebar,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHandwritten, setShowHandwritten] = useState<Record<string, boolean>>({});
  const [expandedSteps, setExpandedSteps] = useState<Record<string, Set<number>>>({});
  const [expandedEnhancements, setExpandedEnhancements] = useState<Record<string, Set<string>>>({});
  const [showImageCapture, setShowImageCapture] = useState(false);
  const [showImageCropper, setShowImageCropper] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ file: File; previewUrl: string; isCropped?: boolean } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [imageDescription, setImageDescription] = useState('');
  const [enhancements, setEnhancements] = useState<Record<string, SolutionEnhancement>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleTopicSelect = (e: Event) => {
      const topic = (e as CustomEvent).detail as string;
      if (topic) sendMessage(topic.trim());
    };
    window.addEventListener('topicSelect', handleTopicSelect);
    return () => window.removeEventListener('topicSelect', handleTopicSelect);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const processMessage = useCallback((messageText: string, imageUrl?: string, imageAnalysis?: string, imageIsCropped?: boolean) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
      imageUrl,
      imageAnalysis,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setShowSuggestions(false);

    const thinkTime = 600 + Math.random() * 900;

    setTimeout(() => {
      let processedText = messageText;
      const interpretation = interpretNaturalLanguage(messageText);
      if (interpretation.confidence >= 70 && interpretation.expression !== messageText) {
        processedText = interpretation.expression;
      }

      const parsed = parseWordProblem(messageText);
      if (parsed && !/[\d+\-*/^().]/.test(messageText)) {
        processedText = parsed;
      }

      const solution = solveMath(processedText);
      const aiResponse = generateAIResponse(processedText, solution);

      // Generate enhancement data
      const enhancement = enhanceSolution(solution);
      const msgId = (Date.now() + 1).toString();
      setEnhancements((prev) => ({ ...prev, [msgId]: enhancement }));

      let clarification = '';
      if (imageAnalysis === 'blurry' || imageAnalysis === 'unreadable') {
        clarification = `\n\n📸 **Note:** The uploaded image was ${imageAnalysis}. I've done my best to interpret your question. If this isn't what you meant, please try uploading a clearer photo or type the problem directly.`;
      } else if (imageAnalysis === 'partial') {
        clarification = `\n\n📸 **Note:** The uploaded image was partially readable. I've interpreted it as best I can.`;
      }
      if (imageIsCropped) {
        clarification = `\n\n✂️ **Cropped region analyzed.**${clarification}`;
      }

      const aiMessage: ChatMessage = {
        id: msgId,
        role: 'ai',
        content: aiResponse + clarification,
        solution,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsTyping(false);
      onSolutionUpdate(solution);

      if (solution.calculatorExpression) {
        onToggleCalculator(true);
      }
    }, thinkTime);
  }, [onSolutionUpdate, onToggleCalculator]);

  const sendMessage = useCallback((text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText) return;
    processMessage(messageText);
  }, [input, processMessage]);

  const handleImageCaptured = useCallback((file: File, previewUrl: string) => {
    setShowImageCapture(false);
    setPendingImage({ file, previewUrl });
    setShowImageCropper(true);
  }, []);

  const handleCropComplete = useCallback((croppedFile: File, croppedUrl: string) => {
    setShowImageCropper(false);
    setPendingImage({ file: croppedFile, previewUrl: croppedUrl, isCropped: true });
  }, []);

  const handleSkipCrop = useCallback((originalFile: File, originalUrl: string) => {
    setShowImageCropper(false);
    setPendingImage({ file: originalFile, previewUrl: originalUrl, isCropped: false });
  }, []);

  const handleImageConfirm = useCallback((analysis: any) => {
    if (!pendingImage) return;

    const clarityLabel = analysis.clarity;
    const cropBadge = pendingImage.isCropped ? '✂️ (cropped) ' : '';
    const imageMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: imageDescription
        ? `📸 ${cropBadge}${imageDescription}`
        : clarityLabel === 'clear'
          ? `📸 ${cropBadge}I captured this math problem. Can you solve it?`
          : `📸 ${cropBadge}Here's a photo (${clarityLabel}). Please help!`,
      timestamp: new Date(),
      imageUrl: pendingImage.previewUrl,
      imageAnalysis: clarityLabel,
    };

    setMessages((prev) => [...prev, imageMessage]);
    setIsTyping(true);
    setShowSuggestions(false);
    setPendingImage(null);
    setImageDescription('');

    if (clarityLabel === 'unreadable' || clarityLabel === 'blurry') {
      setTimeout(() => {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: `📸 I can see you've shared an image${pendingImage?.isCropped ? ' (cropped region)' : ''}, but it appears to be **${clarityLabel}**.\n\n${analysis.suggestions.map((s: string) => `• ${s}`).join('\n')}\n\n**Alternative approaches:**\n${analysis.alternativeInterpretations.map((a: string) => `• ${a}`).join('\n')}\n\nCould you **type out the math problem**? I can solve anything from arithmetic to calculus!`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setIsTyping(false);
      }, 800);
    } else {
      setTimeout(() => {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: `📸 I can see your image${pendingImage?.isCropped ? ' (cropped region)' : ''}! Please **type out the specific math problem** you need help with, and I'll provide a complete step-by-step solution with graphs, tricks, and real-world examples! 🎯`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setIsTyping(false);
      }, 800);
    }
  }, [pendingImage, imageDescription]);

  const toggleHandwritten = useCallback((messageId: string) => {
    setShowHandwritten((prev) => ({ ...prev, [messageId]: !prev[messageId] }));
  }, []);

  const toggleStep = useCallback((messageId: string, stepIndex: number) => {
    setExpandedSteps((prev) => {
      const current = prev[messageId] || new Set<number>();
      const next = new Set(current);
      if (next.has(stepIndex)) next.delete(stepIndex);
      else next.add(stepIndex);
      return { ...prev, [messageId]: next };
    });
  }, []);

  const toggleEnhancement = useCallback((messageId: string, section: string) => {
    setExpandedEnhancements((prev) => {
      const current = prev[messageId] || new Set<string>();
      const next = new Set(current);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return { ...prev, [messageId]: next };
    });
  }, []);

  const isStepExpanded = useCallback((messageId: string, stepIndex: number) => {
    return (expandedSteps[messageId] || new Set<number>()).has(stepIndex);
  }, [expandedSteps]);

  const isEnhancementExpanded = useCallback((messageId: string, section: string) => {
    return (expandedEnhancements[messageId] || new Set<string>()).has(section);
  }, [expandedEnhancements]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const handleTextareaInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }, []);

  const handleRetrySimilar = useCallback((problem: string) => {
    processMessage(problem);
  }, [processMessage]);

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-brand-500/20 bg-dark-900/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-base sm:text-lg shadow-lg shadow-brand-500/30">
              🧠
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold premium-gradient">MathMind AI</h1>
              <p className="text-[10px] sm:text-xs text-gray-400">Your Premium Math Mentor</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isMobile && onOpenMobileSidebar && (
              <button onClick={onOpenMobileSidebar} className="p-2 rounded-lg bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700 transition-all" title="Open Calculator">🧮</button>
            )}
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">✨ Premium</span>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] sm:text-xs text-green-400">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {messages.length === 0 && showSuggestions && (
          <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in px-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-brand-500/20 to-brand-700/20 flex items-center justify-center text-4xl sm:text-5xl mb-4 sm:mb-6 border border-brand-500/20 shadow-xl shadow-brand-500/10">
              🧠
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 sm:mb-3 premium-gradient">Welcome to MathMind AI</h2>
            <p className="text-gray-400 max-w-md mb-6 sm:mb-8 text-sm sm:text-base leading-relaxed px-4">
              Your premium AI math mentor. Ask any math question, <span className="text-brand-300">upload & crop a photo</span>, or try a suggestion below.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8 max-w-md sm:max-w-lg w-full px-4">
              {[
                { icon: '📝', title: 'Step-by-Step', desc: 'Detailed solutions', color: 'from-blue-500/20 to-blue-700/20' },
                { icon: '✍️', title: 'Handwritten', desc: 'Paper-style solutions', color: 'from-amber-500/20 to-amber-700/20' },
                { icon: '✂️', title: 'Smart Crop', desc: 'Select problem area', color: 'from-purple-500/20 to-purple-700/20' },
                { icon: '📊', title: 'Graph Plotter', desc: 'Visualize functions', color: 'from-emerald-500/20 to-emerald-700/20' },
                { icon: '🎯', title: 'Tricks & Tips', desc: 'Memory aids', color: 'from-pink-500/20 to-pink-700/20' },
                { icon: '🌍', title: 'Real World', desc: 'Practical examples', color: 'from-cyan-500/20 to-cyan-700/20' },
              ].map((feature, i) => (
                <div key={i} className={`p-3 sm:p-4 rounded-2xl bg-gradient-to-br ${feature.color} border border-white/5 text-center hover:scale-105 transition-transform`}>
                  <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{feature.icon}</div>
                  <div className="text-xs sm:text-sm font-bold text-white">{feature.title}</div>
                  <div className="text-[10px] sm:text-xs text-gray-400 mt-0.5 sm:mt-1">{feature.desc}</div>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm text-gray-500 mb-2 sm:mb-3 font-medium">Try asking:</p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center max-w-2xl px-2">
              {quickSuggestions.map((suggestion, i) => (
                <button key={i} onClick={() => sendMessage(suggestion.label)}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-surface-800/80 hover:bg-surface-700/80 border border-brand-500/10 hover:border-brand-500/30 text-[10px] sm:text-xs text-gray-300 hover:text-white transition-all flex items-center gap-1.5 animate-fade-in hover:shadow-lg hover:shadow-brand-500/10"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  <span className="text-sm">{suggestion.icon}</span>
                  <span className="font-mono-custom">{suggestion.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            <div className={`max-w-[90%] sm:max-w-2xl ${message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'} p-3 sm:p-4 shadow-lg`}>
              {message.role === 'user' ? (
                <div>
                  {message.imageUrl && (
                    <div className="mb-2 rounded-lg overflow-hidden border border-white/10 relative">
                      <img src={message.imageUrl} alt="Math problem" className="max-h-32 sm:max-h-48 w-auto object-contain" />
                      {message.imageAnalysis === 'clear' && (
                        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-green-500/80 text-white text-[9px] font-bold">✓ Clear</div>
                      )}
                    </div>
                  )}
                  <p className="text-white font-medium text-sm sm:text-base">{message.content}</p>
                </div>
              ) : (
                <div>
                  <p className="text-gray-200 mb-3 text-sm sm:text-base whitespace-pre-line">{message.content}</p>

                  {message.solution && (
                    <div className="space-y-3">
                      {/* Topic badge */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 text-[10px] sm:text-xs font-medium border border-brand-500/20">
                          📌 {message.solution.topic}
                        </span>
                      </div>

                      {/* Steps */}
                      <div className="space-y-2">
                        {message.solution.steps.map((step, i) => {
                          const expanded = isStepExpanded(message.id, i);
                          return (
                            <div key={i} className="step-card rounded-lg overflow-hidden">
                              <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 cursor-pointer hover:bg-brand-500/5 transition-colors"
                                onClick={() => toggleStep(message.id, i)}>
                                <span className="flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-brand-500/20 text-brand-300 text-[10px] sm:text-xs font-bold flex items-center justify-center">
                                  {step.step}
                                </span>
                                <p className="text-xs sm:text-sm font-semibold text-white flex-1">{step.description}</p>
                                <span className={`text-[10px] sm:text-xs text-gray-500 transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
                              </div>
                              {expanded && (
                                <div className="px-2.5 sm:px-3 pb-2.5 sm:pb-3 pt-0 space-y-2 animate-fade-in">
                                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">{step.explanation}</p>
                                  {step.expression && (
                                    <div className="p-2 sm:p-2.5 rounded-lg bg-dark-950/80 font-mono-custom text-xs sm:text-sm text-brand-300 border border-brand-500/10 overflow-x-auto">
                                      {step.expression}
                                    </div>
                                  )}
                                  {step.result && (
                                    <div className="p-2 sm:p-2.5 rounded-lg bg-brand-500/10 font-mono-custom text-xs sm:text-sm text-brand-400 font-bold border border-brand-500/20 overflow-x-auto">
                                      → {step.result}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Final Answer */}
                      <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-r from-brand-500/10 to-amber-500/10 border border-brand-500/20">
                        <p className="text-[10px] sm:text-xs text-gray-400 mb-1 font-medium uppercase tracking-wide">Final Answer</p>
                        <p className="text-lg sm:text-xl font-bold text-white font-mono-custom break-all">{message.solution.finalAnswer}</p>
                        {message.solution.latex && (
                          <div className="mt-2 p-2 rounded bg-dark-950/50 overflow-x-auto">
                            <MathRenderer latex={message.solution.latex} block />
                          </div>
                        )}
                      </div>

                      {/* Graph (if available) */}
                      {message.solution.graphData && (
                        <div className="animate-fade-in">
                          <p className="text-xs sm:text-sm font-semibold text-white mb-2 flex items-center gap-2">
                            <span className="text-base">📊</span> Interactive Graph
                          </p>
                          <GraphRenderer
                            functions={message.solution.graphData.functions}
                            xRange={message.solution.graphData.xRange}
                            yRange={message.solution.graphData.yRange}
                            title={message.solution.graphData.title}
                            height={isMobile ? 280 : 350}
                          />
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <button onClick={() => toggleHandwritten(message.id)}
                          className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
                            showHandwritten[message.id]
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-lg shadow-amber-500/10'
                              : 'bg-surface-800 text-gray-400 hover:text-white border border-surface-700 hover:border-brand-500/30'
                          }`}>
                          <span>✍️</span>
                          <span className="hidden sm:inline">{showHandwritten[message.id] ? 'Hide' : 'View'} Handwritten</span>
                          <span className="sm:hidden">Handwritten</span>
                        </button>
                        {message.solution.calculatorExpression && (
                          <button onClick={() => onToggleCalculator(true)}
                            className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-sm font-medium bg-surface-800 text-gray-400 hover:text-white border border-surface-700 hover:border-brand-500/30 transition-all flex items-center gap-1.5">
                            <span>🧮</span>
                            <span className="hidden sm:inline">Calculator</span>
                          </button>
                        )}
                      </div>

                      {/* Handwritten Solution */}
                      {showHandwritten[message.id] && message.solution && (
                        <div className="mt-3 p-3 sm:p-4 rounded-xl bg-dark-950/50 border border-amber-500/10">
                          <HandwrittenSolution
                            solution={{
                              problem: message.solution.problem,
                              steps: message.solution.steps,
                              finalAnswer: message.solution.finalAnswer,
                            }}
                            isVisible={showHandwritten[message.id]}
                          />
                        </div>
                      )}

                      {/* ====== ENHANCEMENT SECTION ====== */}
                      {enhancements[message.id] && (
                        <div className="mt-4 space-y-2 animate-fade-in">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="h-px flex-1 bg-gradient-to-r from-brand-500/30 to-transparent" />
                            <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider font-medium">🎓 Learn More</span>
                            <div className="h-px flex-1 bg-gradient-to-l from-brand-500/30 to-transparent" />
                          </div>

                          {/* Summary */}
                          <EnhancementSection
                            messageId={message.id}
                            section="summary"
                            icon="📋"
                            title="Problem Summary"
                            isExpanded={isEnhancementExpanded(message.id, 'summary')}
                            onToggle={toggleEnhancement}
                          >
                            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                              {enhancements[message.id].summary}
                            </p>
                          </EnhancementSection>

                          {/* Tricks */}
                          <EnhancementSection
                            messageId={message.id}
                            section="tricks"
                            icon="🔑"
                            title="Tricks & Shortcuts"
                            isExpanded={isEnhancementExpanded(message.id, 'tricks')}
                            onToggle={toggleEnhancement}
                          >
                            <div className="space-y-1.5">
                              {enhancements[message.id].tricks.map((trick, i) => (
                                <div key={i} className="p-2 rounded-lg bg-surface-800/60 border border-surface-700/50">
                                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">{trick}</p>
                                </div>
                              ))}
                            </div>
                          </EnhancementSection>

                          {/* Memory Aid */}
                          <EnhancementSection
                            messageId={message.id}
                            section="memory"
                            icon="🧠"
                            title="Memory Aid"
                            isExpanded={isEnhancementExpanded(message.id, 'memory')}
                            onToggle={toggleEnhancement}
                          >
                            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-line">
                                {enhancements[message.id].memoryAid}
                              </p>
                            </div>
                          </EnhancementSection>

                          {/* Real World Example */}
                          <EnhancementSection
                            messageId={message.id}
                            section="realworld"
                            icon="🌍"
                            title="Real-World Example"
                            isExpanded={isEnhancementExpanded(message.id, 'realworld')}
                            onToggle={toggleEnhancement}
                          >
                            <div className="space-y-2">
                              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                <p className="text-xs sm:text-sm font-semibold text-emerald-300 mb-1">{enhancements[message.id].realWorldExample.scenario}</p>
                                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{enhancements[message.id].realWorldExample.explanation}</p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                                <p className="text-xs sm:text-sm font-semibold text-cyan-300 mb-1">🔗 Connection to Your Problem</p>
                                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{enhancements[message.id].realWorldExample.connection}</p>
                              </div>
                            </div>
                          </EnhancementSection>

                          {/* Similar Problems */}
                          <EnhancementSection
                            messageId={message.id}
                            section="similar"
                            icon="🔄"
                            title="Practice Similar Problems"
                            isExpanded={isEnhancementExpanded(message.id, 'similar')}
                            onToggle={toggleEnhancement}
                          >
                            <div className="grid grid-cols-1 gap-1.5">
                              {enhancements[message.id].similarProblems.map((problem, i) => (
                                <button key={i} onClick={() => handleRetrySimilar(problem)}
                                  className="w-full text-left p-2.5 rounded-lg bg-surface-800/60 hover:bg-surface-700/80 border border-surface-700/50 hover:border-brand-500/30 transition-all group">
                                  <div className="flex items-center gap-2">
                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 text-[10px] font-bold flex items-center justify-center">
                                      {i + 1}
                                    </span>
                                    <span className="text-xs sm:text-sm text-gray-300 group-hover:text-white font-mono-custom">{problem}</span>
                                    <span className="ml-auto text-[10px] text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity">Solve →</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </EnhancementSection>

                          {/* Recommendations */}
                          <EnhancementSection
                            messageId={message.id}
                            section="recommend"
                            icon="📚"
                            title="Recommended Resources"
                            isExpanded={isEnhancementExpanded(message.id, 'recommend')}
                            onToggle={toggleEnhancement}
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {enhancements[message.id].recommendations.map((rec, i) => (
                                <a key={i} href={rec.url} target="_blank" rel="noopener noreferrer"
                                  className="flex items-start gap-2.5 p-2.5 rounded-lg bg-surface-800/60 hover:bg-surface-700/80 border border-surface-700/50 hover:border-brand-500/30 transition-all group">
                                  <span className="text-lg flex-shrink-0 mt-0.5">{rec.icon}</span>
                                  <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-semibold text-white group-hover:text-brand-300 transition-colors truncate">{rec.title}</p>
                                    <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">{rec.description}</p>
                                    <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 uppercase tracking-wide">
                                      {rec.type}
                                    </span>
                                  </div>
                                </a>
                              ))}
                            </div>
                          </EnhancementSection>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              <p className="text-[10px] sm:text-xs text-gray-500 mt-1.5 sm:mt-2">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start animate-fade-in">
            <div className="chat-bubble-ai p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
              <div className="flex gap-1.5">
                <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs sm:text-sm text-gray-400">MathMind is solving...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-3 sm:p-4 border-t border-brand-500/20 bg-dark-900/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-end gap-2 max-w-4xl mx-auto">
          <button onClick={() => setShowImageCapture(true)}
            className="p-2.5 sm:p-3 rounded-xl bg-surface-800 border border-brand-500/20 text-gray-400 hover:text-white hover:border-brand-500/40 transition-all flex-shrink-0"
            title="Capture or upload a math problem">
            <span className="text-base sm:text-lg">📸</span>
          </button>

          <div className="flex-1 relative">
            <textarea ref={inputRef} value={input} onChange={handleTextareaInput} onKeyDown={handleKeyDown}
              placeholder="Ask any math question... or upload a photo 📸"
              className="w-full bg-surface-800 border border-brand-500/20 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 resize-none text-xs sm:text-sm transition-all"
              rows={1} style={{ minHeight: '44px', maxHeight: '120px' }} />
          </div>
          <button onClick={() => sendMessage()} disabled={!input.trim() || isTyping}
            className={`px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl font-semibold text-[10px] sm:text-sm transition-all flex items-center gap-1 sm:gap-2 flex-shrink-0 ${
              input.trim() && !isTyping
                ? 'bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-105'
                : 'bg-surface-800 text-gray-600 cursor-not-allowed'
            }`}>
            <span className="sm:hidden">🚀</span>
            <span className="hidden sm:inline">Send</span>
            <span className="hidden sm:inline">🚀</span>
          </button>
        </div>
        <p className="text-[10px] sm:text-xs text-gray-600 mt-1.5 sm:mt-2 text-center">
          <span className="hidden sm:inline">Try: "log(100)" · "sin(π/4)" · "derivative of x²" · "graph y = x^2" · "15% of 200"</span>
          <span className="sm:hidden">Type a math problem or tap 📸 to upload & crop</span>
        </p>
      </div>

      {/* Image Capture Modal */}
      {showImageCapture && (
        <ImageCapture onImageCaptured={handleImageCaptured} onClose={() => setShowImageCapture(false)} />
      )}

      {/* Image Cropper Modal */}
      {showImageCropper && pendingImage && (
        <ImageCropper imageUrl={pendingImage.previewUrl} originalFile={pendingImage.file}
          onCropComplete={handleCropComplete} onSkip={handleSkipCrop}
          onCancel={() => { setShowImageCropper(false); setPendingImage(null); }} />
      )}

      {/* Image Preview Modal */}
      {pendingImage && !showImageCropper && (
        <ImagePreview file={pendingImage.file} previewUrl={pendingImage.previewUrl} isCropped={pendingImage.isCropped}
          onConfirm={handleImageConfirm}
          onRetake={() => { setPendingImage(null); setShowImageCapture(true); }}
          onCancel={() => { setPendingImage(null); }}
          onReCrop={() => setShowImageCropper(true)}
          imageDescription={imageDescription} onImageDescriptionChange={setImageDescription} />
      )}
    </div>
  );
};

// Enhancement section component
interface EnhancementSectionProps {
  messageId: string;
  section: string;
  icon: string;
  title: string;
  isExpanded: boolean;
  onToggle: (messageId: string, section: string) => void;
  children: React.ReactNode;
}

const EnhancementSection: React.FC<EnhancementSectionProps> = ({ icon, title, isExpanded, onToggle, messageId, section, children }) => (
  <div className="rounded-xl overflow-hidden border border-surface-700/50 bg-surface-800/30">
    <button onClick={() => onToggle(messageId, section)}
      className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-surface-800/50 transition-colors text-left">
      <span className="text-sm">{icon}</span>
      <span className="text-xs sm:text-sm font-semibold text-white flex-1">{title}</span>
      <span className={`text-[10px] text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
    </button>
    {isExpanded && (
      <div className="px-3 pb-3 animate-fade-in">
        {children}
      </div>
    )}
  </div>
);

export default ChatInterface;
