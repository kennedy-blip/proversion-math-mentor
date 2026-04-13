import React, { useState, useCallback, useEffect, useRef } from 'react';
import * as math from 'mathjs';

interface SidebarCalculatorProps {
  suggestedExpression?: string;
  suggestedHint?: string;
  isVisible: boolean;
  activeTopic?: string;
}

type CalcMode = 'basic' | 'scientific' | 'trig' | 'logarithm';

const SidebarCalculator: React.FC<SidebarCalculatorProps> = ({
  suggestedExpression,
  suggestedHint,
  isVisible,
  activeTopic,
}) => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([]);
  const [mode, setMode] = useState<CalcMode>('basic');
  const [isRadians, setIsRadians] = useState(true);
  const [memory, setMemory] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);
  const [animateResult, setAnimateResult] = useState(false);
  const displayRef = useRef<HTMLDivElement>(null);

  // Auto-switch mode based on topic
  useEffect(() => {
    if (activeTopic) {
      if (activeTopic.includes('Trig')) setMode('trig');
      else if (activeTopic.includes('Log')) setMode('logarithm');
      else if (activeTopic.includes('Calculus')) setMode('scientific');
      else setMode('basic');
    }
  }, [activeTopic]);

  // Auto-fill when AI suggests an expression
  useEffect(() => {
    if (suggestedExpression) {
      setExpression(suggestedExpression);
      setDisplay(suggestedExpression);
      setShowHint(true);
    }
  }, [suggestedExpression]);

  const handleNumber = useCallback((num: string) => {
    setDisplay((prev) => {
      if (prev === '0' || prev === 'Error') return num;
      if (num === '.' && prev.split(/[\+\-\*\/\(\)]/).pop()?.includes('.')) return prev;
      return prev + num;
    });
    setExpression((prev) => {
      if (prev === '' || prev === 'Error') return num;
      return prev + num;
    });
  }, []);

  const handleOperator = useCallback((op: string) => {
    setExpression((prev) => {
      if (prev === '' || prev === 'Error') return prev;
      return prev + ` ${op} `;
    });
    setDisplay((prev) => {
      if (prev === 'Error') return prev;
      return prev + ` ${op} `;
    });
  }, []);

  const handleFunction = useCallback((fn: string) => {
    setExpression((prev) => prev + `${fn}(`);
    setDisplay((prev) => prev + `${fn}(`);
  }, []);

  const handleConstant = useCallback((constant: string, displayVal: string) => {
    setExpression((prev) => prev + constant);
    setDisplay((prev) => (prev === '0' ? displayVal : prev + displayVal));
  }, []);

  const handleEquals = useCallback(() => {
    try {
      const result = math.evaluate(expression);
      const resultStr = typeof result === 'object'
        ? math.format(result, { precision: 10 })
        : String(result);

      setHistory((prev) => [{ expr: expression, result: resultStr }, ...prev].slice(0, 50));
      setDisplay(resultStr);
      setExpression(resultStr);
      setAnimateResult(true);
      setTimeout(() => setAnimateResult(false), 500);
    } catch {
      setDisplay('Error');
      setExpression('');
    }
  }, [expression]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setExpression('');
  }, []);

  const handleBackspace = useCallback(() => {
    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const handleNegate = useCallback(() => {
    setExpression((prev) => {
      if (prev.startsWith('-')) return prev.slice(1);
      return '-' + prev;
    });
    setDisplay((prev) => {
      if (prev.startsWith('-')) return prev.slice(1);
      return '-' + prev;
    });
  }, []);

  const handlePercent = useCallback(() => {
    try {
      const val = math.evaluate(expression);
      const result = (typeof val === 'number' ? val : 0) / 100;
      setExpression(String(result));
      setDisplay(String(result));
    } catch { /* skip */ }
  }, [expression]);

  const handleMemoryStore = useCallback(() => {
    try {
      const val = math.evaluate(expression);
      setMemory(typeof val === 'number' ? val : 0);
    } catch { /* skip */ }
  }, [expression]);

  const handleMemoryRecall = useCallback(() => {
    setDisplay(String(memory));
    setExpression(String(memory));
  }, [memory]);

  const handleAngleToggle = useCallback(() => {
    setIsRadians((prev) => !prev);
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isVisible) return;
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key >= '0' && e.key <= '9') handleNumber(e.key);
      else if (e.key === '.') handleNumber('.');
      else if (e.key === '+') handleOperator('+');
      else if (e.key === '-') handleOperator('-');
      else if (e.key === '*') handleOperator('*');
      else if (e.key === '/') { e.preventDefault(); handleOperator('/'); }
      else if (e.key === 'Enter' || e.key === '=') handleEquals();
      else if (e.key === 'Escape') handleClear();
      else if (e.key === 'Backspace') handleBackspace();
      else if (e.key === '(') { setExpression(p => p + '('); setDisplay(p => p + '('); }
      else if (e.key === ')') { setExpression(p => p + ')'); setDisplay(p => p + ')'); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, handleNumber, handleOperator, handleEquals, handleClear, handleBackspace]);

  if (!isVisible) return null;

  const btnClass = (variant: 'number' | 'operator' | 'function' | 'equals' | 'clear' | 'memory' | 'constant') => {
    const base = 'calculator-btn rounded-xl font-semibold flex items-center justify-center transition-all duration-150 active:scale-95';
    switch (variant) {
      case 'number':
        return `${base} bg-surface-700/80 hover:bg-surface-600 text-white text-sm`;
      case 'operator':
        return `${base} bg-brand-600/80 hover:bg-brand-500 text-white text-sm`;
      case 'function':
        return `${base} bg-surface-800 hover:bg-surface-700 text-brand-300 text-xs`;
      case 'equals':
        return `${base} bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-400 hover:to-brand-600 text-white shadow-lg shadow-brand-500/30 text-sm`;
      case 'clear':
        return `${base} bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm`;
      case 'memory':
        return `${base} bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs`;
      case 'constant':
        return `${base} bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs`;
      default:
        return base;
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-dark-900/95 backdrop-blur-xl">
      {/* Header */}
      <div className="p-2.5 sm:p-3 border-b border-brand-500/20">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-brand-300 flex items-center gap-2">
            <span className="text-base sm:text-lg">🧮</span>
            <span className="hidden sm:inline">Smart Calculator</span>
            <span className="sm:hidden">Calc</span>
          </h3>
          <div className="flex gap-1">
            {(['basic', 'scientific', 'trig', 'logarithm'] as CalcMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium transition-all ${
                  mode === m
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-800 text-gray-400 hover:text-white'
                }`}
              >
                {m === 'trig' ? 'Trig' : m === 'logarithm' ? 'Log' : m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* AI Hint */}
        {showHint && suggestedHint && (
          <div className="mb-2 p-2 rounded-lg bg-brand-500/10 border border-brand-500/20 animate-fade-in">
            <p className="text-[10px] sm:text-xs text-brand-300 flex items-start gap-1.5">
              <span className="text-sm mt-0.5 flex-shrink-0">💡</span>
              <span>{suggestedHint}</span>
            </p>
          </div>
        )}

        {/* Display */}
        <div ref={displayRef} className="bg-dark-950 rounded-xl p-2.5 sm:p-3 border border-brand-500/10">
          <div className="text-right text-[10px] sm:text-xs text-gray-500 font-mono-custom h-4 sm:h-5 overflow-hidden truncate">
            {expression || '\u00A0'}
          </div>
          <div className={`text-right text-xl sm:text-2xl font-bold font-mono-custom truncate transition-all ${
            animateResult ? 'text-amber-400 scale-105' : 'text-white'
          }`}>
            {display}
          </div>
          {memory !== 0 && (
            <div className="text-right text-[10px] sm:text-xs text-amber-400 mt-1">M = {memory}</div>
          )}
        </div>
      </div>

      {/* Angle mode indicator for trig */}
      {(mode === 'trig') && (
        <div className="px-2.5 sm:px-3 py-1 flex items-center justify-between border-b border-brand-500/10">
          <span className="text-[10px] sm:text-xs text-gray-400">Angle Mode:</span>
          <button
            onClick={handleAngleToggle}
            className="text-[10px] sm:text-xs px-2 py-0.5 rounded bg-surface-700 text-brand-300 hover:bg-surface-600 transition-all"
          >
            {isRadians ? 'RAD' : 'DEG'}
          </button>
        </div>
      )}

      {/* Buttons */}
      <div className="flex-1 p-1.5 sm:p-2 overflow-y-auto">
        {/* Memory row */}
        <div className="grid grid-cols-5 gap-1 mb-1">
          <button onClick={handleMemoryStore} className={`${btnClass('memory')} py-1.5 sm:py-2`}>MS</button>
          <button onClick={handleMemoryRecall} className={`${btnClass('memory')} py-1.5 sm:py-2`}>MR</button>
          <button onClick={() => setMemory(0)} className={`${btnClass('memory')} py-1.5 sm:py-2`}>MC</button>
          <button onClick={() => {
            try {
              const val = math.evaluate(expression);
              setMemory((typeof val === 'number' ? val : 0) + (memory || 0));
            } catch { /* skip */ }
          }} className={`${btnClass('memory')} py-1.5 sm:py-2`}>M+</button>
          <button onClick={handleNegate} className={`${btnClass('function')} py-1.5 sm:py-2`}>±</button>
        </div>

        {/* Scientific functions */}
        {(mode === 'scientific' || mode === 'trig' || mode === 'logarithm') && (
          <div className="grid grid-cols-5 gap-1 mb-1">
            <button onClick={() => handleFunction('sqrt')} className={`${btnClass('function')} py-1.5 sm:py-2`}>√x</button>
            <button onClick={() => handleOperator('^')} className={`${btnClass('function')} py-1.5 sm:py-2`}>xʸ</button>
            <button onClick={() => { setExpression(`(${expression})^2`); setDisplay(`(${display})²`); }} className={`${btnClass('function')} py-1.5 sm:py-2`}>x²</button>
            <button onClick={() => handleFunction('abs')} className={`${btnClass('function')} py-1.5 sm:py-2`}>|x|</button>
            <button onClick={() => { setExpression(`1/(${expression})`); setDisplay(`1/(${display})`); }} className={`${btnClass('function')} py-1.5 sm:py-2`}>1/x</button>
          </div>
        )}

        {/* Logarithm functions */}
        {mode === 'logarithm' && (
          <div className="grid grid-cols-5 gap-1 mb-1">
            <button onClick={() => handleFunction('log10')} className={`${btnClass('function')} py-1.5 sm:py-2`}>log₁₀</button>
            <button onClick={() => handleFunction('log')} className={`${btnClass('function')} py-1.5 sm:py-2`}>ln</button>
            <button onClick={() => handleFunction('log2')} className={`${btnClass('function')} py-1.5 sm:py-2`}>log₂</button>
            <button onClick={() => handleFunction('exp')} className={`${btnClass('function')} py-1.5 sm:py-2`}>eˣ</button>
            <button onClick={() => handleFunction('10^')} className={`${btnClass('function')} py-1.5 sm:py-2`}>10ˣ</button>
          </div>
        )}

        {/* Trig functions */}
        {mode === 'trig' && (
          <div className="grid grid-cols-5 gap-1 mb-1">
            <button onClick={() => handleFunction('sin')} className={`${btnClass('function')} py-1.5 sm:py-2`}>sin</button>
            <button onClick={() => handleFunction('cos')} className={`${btnClass('function')} py-1.5 sm:py-2`}>cos</button>
            <button onClick={() => handleFunction('tan')} className={`${btnClass('function')} py-1.5 sm:py-2`}>tan</button>
            <button onClick={() => handleFunction('asin')} className={`${btnClass('function')} py-1.5 sm:py-2`}>sin⁻¹</button>
            <button onClick={() => handleFunction('acos')} className={`${btnClass('function')} py-1.5 sm:py-2`}>cos⁻¹</button>
            <button onClick={() => handleFunction('atan')} className={`${btnClass('function')} py-1.5 sm:py-2`}>tan⁻¹</button>
            <button onClick={() => handleFunction('sinh')} className={`${btnClass('function')} py-1.5 sm:py-2`}>sinh</button>
            <button onClick={() => handleFunction('cosh')} className={`${btnClass('function')} py-1.5 sm:py-2`}>cosh</button>
            <button onClick={() => handleFunction('tanh')} className={`${btnClass('function')} py-1.5 sm:py-2`}>tanh</button>
            <button onClick={() => handlePercent} className={`${btnClass('function')} py-1.5 sm:py-2`}>%</button>
          </div>
        )}

        {/* Constants */}
        {(mode === 'scientific' || mode === 'trig') && (
          <div className="grid grid-cols-5 gap-1 mb-1">
            <button onClick={() => handleConstant(String(Math.PI), 'π')} className={`${btnClass('constant')} py-1.5 sm:py-2`}>π</button>
            <button onClick={() => handleConstant(String(Math.E), 'e')} className={`${btnClass('constant')} py-1.5 sm:py-2`}>e</button>
            <button onClick={() => handleConstant('Infinity', '∞')} className={`${btnClass('constant')} py-1.5 sm:py-2`}>∞</button>
            <button onClick={() => handleFunction('cbrt')} className={`${btnClass('function')} py-1.5 sm:py-2`}>∛x</button>
            <button onClick={() => handleFunction('factorial')} className={`${btnClass('function')} py-1.5 sm:py-2`}>n!</button>
          </div>
        )}

        {/* Main pad */}
        <div className="grid grid-cols-4 gap-1">
          <button onClick={handleClear} className={`${btnClass('clear')} py-2 sm:py-2.5`}>AC</button>
          <button onClick={handleBackspace} className={`${btnClass('clear')} py-2 sm:py-2.5`}>⌫</button>
          <button onClick={() => { setExpression(`${expression}(`); setDisplay(`${display}(`); }} className={`${btnClass('function')} py-2 sm:py-2.5`}>(</button>
          <button onClick={() => { setExpression(`${expression})`); setDisplay(`${display})`); }} className={`${btnClass('function')} py-2 sm:py-2.5`}>)</button>

          <button onClick={() => handleNumber('7')} className={`${btnClass('number')} py-2 sm:py-2.5`}>7</button>
          <button onClick={() => handleNumber('8')} className={`${btnClass('number')} py-2 sm:py-2.5`}>8</button>
          <button onClick={() => handleNumber('9')} className={`${btnClass('number')} py-2 sm:py-2.5`}>9</button>
          <button onClick={() => handleOperator('/')} className={`${btnClass('operator')} py-2 sm:py-2.5`}>÷</button>

          <button onClick={() => handleNumber('4')} className={`${btnClass('number')} py-2 sm:py-2.5`}>4</button>
          <button onClick={() => handleNumber('5')} className={`${btnClass('number')} py-2 sm:py-2.5`}>5</button>
          <button onClick={() => handleNumber('6')} className={`${btnClass('number')} py-2 sm:py-2.5`}>6</button>
          <button onClick={() => handleOperator('*')} className={`${btnClass('operator')} py-2 sm:py-2.5`}>×</button>

          <button onClick={() => handleNumber('1')} className={`${btnClass('number')} py-2 sm:py-2.5`}>1</button>
          <button onClick={() => handleNumber('2')} className={`${btnClass('number')} py-2 sm:py-2.5`}>2</button>
          <button onClick={() => handleNumber('3')} className={`${btnClass('number')} py-2 sm:py-2.5`}>3</button>
          <button onClick={() => handleOperator('-')} className={`${btnClass('operator')} py-2 sm:py-2.5`}>−</button>

          <button onClick={() => handleNumber('0')} className={`${btnClass('number')} col-span-2 py-2 sm:py-2.5`}>0</button>
          <button onClick={() => handleNumber('.')} className={`${btnClass('number')} py-2 sm:py-2.5`}>.</button>
          <button onClick={() => handleOperator('+')} className={`${btnClass('operator')} py-2 sm:py-2.5`}>+</button>
        </div>

        {/* Equals button */}
        <button onClick={handleEquals} className={`${btnClass('equals')} w-full mt-1 py-2.5 sm:py-3 text-base sm:text-lg`}>
          = Calculate
        </button>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="border-t border-brand-500/20 p-2 max-h-28 sm:max-h-36 overflow-y-auto">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] sm:text-xs text-gray-500 font-semibold">History</p>
            <button
              onClick={() => setHistory([])}
              className="text-[10px] sm:text-xs text-gray-600 hover:text-red-400 transition-colors"
            >
              Clear
            </button>
          </div>
          {history.slice(0, 8).map((item, i) => (
            <button
              key={i}
              onClick={() => { setDisplay(item.result); setExpression(item.result); }}
              className="w-full text-right text-[10px] sm:text-xs py-1 px-2 rounded hover:bg-surface-700/50 transition-all group"
            >
              <span className="text-gray-500 group-hover:text-gray-400 truncate block">{item.expr}</span>
              <span className="text-brand-400 font-semibold">= {item.result}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SidebarCalculator;
