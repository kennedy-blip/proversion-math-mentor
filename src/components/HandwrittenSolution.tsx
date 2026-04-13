import React, { useEffect, useRef, useState, useCallback } from 'react';
import { generateHandwrittenContent, drawHandwrittenSolution, HandwrittenLine } from '../utils/handwrittenRenderer';

interface HandwrittenSolutionProps {
  solution: {
    problem: string;
    steps: { step: number; description: string; expression: string; result: string; explanation: string }[];
    finalAnswer: string;
  };
  isVisible: boolean;
}

const HandwrittenSolution: React.FC<HandwrittenSolutionProps> = ({ solution, isVisible }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<HandwrittenLine[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [paperStyle, setPaperStyle] = useState<'notebook' | 'lined' | 'blank'>('notebook');

  useEffect(() => {
    if (solution) {
      setLines(generateHandwrittenContent(solution));
    }
  }, [solution]);

  const renderCanvas = useCallback(() => {
    if (canvasRef.current && lines.length > 0) {
      setIsDrawing(true);
      const paperColors: Record<string, { paper: string; line: string }> = {
        notebook: { paper: '#fef9ef', line: '#d4d4d4' },
        lined: { paper: '#f0f4ff', line: '#c8d8f0' },
        blank: { paper: '#fafafa', line: 'transparent' },
      };
      const style = paperColors[paperStyle];
      setTimeout(() => {
        drawHandwrittenSolution(canvasRef.current!, lines, '#1a1a2e', style.paper, style.line);
        setIsDrawing(false);
      }, 100);
    }
  }, [lines, paperStyle]);

  useEffect(() => {
    if (isVisible && lines.length > 0) {
      renderCanvas();
    }
  }, [isVisible, lines, renderCanvas]);

  if (!isVisible || !solution) return null;

  return (
    <div className="animate-fade-in">
      {/* Paper style selector */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs text-gray-400">Paper:</span>
        {(['notebook', 'lined', 'blank'] as const).map((style) => (
          <button
            key={style}
            onClick={() => { setPaperStyle(style); setTimeout(renderCanvas, 50); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              paperStyle === style
                ? 'bg-brand-600 text-white'
                : 'bg-surface-800 text-gray-400 hover:text-white'
            }`}
          >
            {style.charAt(0).toUpperCase() + style.slice(1)}
          </button>
        ))}
        <button
          onClick={renderCanvas}
          className="ml-auto px-3 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-all"
        >
          ✏️ Redraw
        </button>
      </div>

      {/* Canvas */}
      <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-brand-500/10">
        {isDrawing && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-900/80 z-10">
            <div className="flex items-center gap-2 text-brand-300">
              <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-handwritten">Writing solution...</span>
            </div>
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={400}
          height={300}
          className="w-full h-auto"
          style={{ imageRendering: 'auto' }}
        />
      </div>

      {/* Download button */}
      <div className="flex justify-end mt-2">
        <button
          onClick={() => {
            if (canvasRef.current) {
              const link = document.createElement('a');
              link.download = 'mathmind-solution.png';
              link.href = canvasRef.current.toDataURL();
              link.click();
            }
          }}
          className="px-4 py-2 rounded-lg bg-brand-600/20 text-brand-300 hover:bg-brand-600/30 text-xs font-medium transition-all flex items-center gap-2"
        >
          <span>📥</span> Download as Image
        </button>
      </div>
    </div>
  );
};

export default HandwrittenSolution;
