import React, { useState, useCallback, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import SidebarCalculator from './components/SidebarCalculator';
import TopicExplorer from './components/TopicExplorer';
import type { MathSolution } from './utils/mathSolver';

const App: React.FC = () => {
  const [showCalculator, setShowCalculator] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [currentSolution, setCurrentSolution] = useState<MathSolution | undefined>(undefined);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileSidebarTab, setMobileSidebarTab] = useState<'calculator' | 'topics'>('calculator');

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSolutionUpdate = useCallback((solution?: MathSolution) => {
    setCurrentSolution(solution);
  }, []);

  const handleToggleCalculator = useCallback((visible: boolean) => {
    setShowCalculator(visible);
    if (visible && isMobile) {
      setMobileSidebarTab('calculator');
      setMobileSidebarOpen(true);
    }
  }, [isMobile]);

  const handleSelectTopic = useCallback((_topic: string) => {
    // Topic selection is handled via custom event
  }, []);

  const handleOpenMobileSidebar = useCallback(() => {
    setMobileSidebarTab('calculator');
    setMobileSidebarOpen(true);
  }, []);

  return (
    <div className="h-screen w-screen flex bg-dark-950 overflow-hidden">
      {/* Desktop: Left sidebar - Topic Explorer */}
      {!isMobile && showTopics && (
        <div className="w-64 border-r border-brand-500/20 bg-dark-900/95 backdrop-blur-xl overflow-y-auto animate-slide-left flex-shrink-0">
          <div className="p-3 border-b border-brand-500/20 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">📚 Explore</h2>
            <button
              onClick={() => setShowTopics(false)}
              className="text-gray-400 hover:text-white text-lg leading-none"
            >
              ×
            </button>
          </div>
          <TopicExplorer onSelectTopic={handleSelectTopic} />
        </div>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="h-11 sm:h-12 border-b border-brand-500/20 bg-dark-900/80 backdrop-blur-sm flex items-center justify-between px-3 sm:px-4 flex-shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {!isMobile && (
              <button
                onClick={() => setShowTopics(!showTopics)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all ${
                  showTopics
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700'
                }`}
                title="Topic Explorer"
              >
                📚
              </button>
            )}
            {!isMobile && (
              <button
                onClick={() => setShowCalculator(!showCalculator)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all ${
                  showCalculator
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700'
                }`}
                title="Calculator"
              >
                🧮
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentSolution?.topic && (
              <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-brand-500/10 text-brand-300 text-[10px] sm:text-xs font-medium border border-brand-500/20 truncate max-w-[150px]">
                {currentSolution.topic}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] sm:text-xs text-gray-400 hidden sm:inline">AI Ready</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          <ChatInterface
            onSolutionUpdate={handleSolutionUpdate}
            onToggleCalculator={handleToggleCalculator}
            isMobile={isMobile}
            onOpenMobileSidebar={handleOpenMobileSidebar}
          />

          {/* Desktop: Right sidebar - Calculator */}
          {!isMobile && showCalculator && (
            <div
              className="flex-shrink-0 border-l border-brand-500/20 animate-slide-right"
              style={{ width: '340px' }}
            >
              <SidebarCalculator
                suggestedExpression={currentSolution?.calculatorExpression}
                suggestedHint={currentSolution?.calculatorHint}
                isVisible={showCalculator}
                activeTopic={currentSolution?.topic}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile: Bottom Sheet Sidebar */}
      {isMobile && mobileSidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
            onClick={() => setMobileSidebarOpen(false)}
          />
          {/* Bottom sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-dark-900 border-t border-brand-500/20 rounded-t-2xl animate-slide-up max-h-[85vh] flex flex-col">
            {/* Drag handle */}
            <div className="flex items-center justify-center py-2 border-b border-brand-500/10">
              <div className="w-10 h-1 rounded-full bg-gray-600" />
            </div>

            {/* Tab selector */}
            <div className="flex border-b border-brand-500/20">
              <button
                onClick={() => setMobileSidebarTab('calculator')}
                className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                  mobileSidebarTab === 'calculator'
                    ? 'text-brand-300 border-b-2 border-brand-500 bg-brand-500/5'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                🧮 Calculator
              </button>
              <button
                onClick={() => setMobileSidebarTab('topics')}
                className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                  mobileSidebarTab === 'topics'
                    ? 'text-brand-300 border-b-2 border-brand-500 bg-brand-500/5'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                📚 Topics
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {mobileSidebarTab === 'calculator' ? (
                <SidebarCalculator
                  suggestedExpression={currentSolution?.calculatorExpression}
                  suggestedHint={currentSolution?.calculatorHint}
                  isVisible={true}
                  activeTopic={currentSolution?.topic}
                />
              ) : (
                <TopicExplorer onSelectTopic={(topic) => {
                  window.dispatchEvent(new CustomEvent('topicSelect', { detail: topic }));
                  setMobileSidebarOpen(false);
                }} />
              )}
            </div>

            {/* Close button */}
            <div className="p-3 border-t border-brand-500/20">
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="w-full py-2.5 rounded-xl bg-surface-800 text-gray-300 font-medium hover:bg-surface-700 transition-all text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
