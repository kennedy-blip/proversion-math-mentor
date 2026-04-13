import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  latex: string;
  block?: boolean;
  className?: string;
}

const MathRenderer: React.FC<MathRendererProps> = ({ latex, block = false, className = '' }) => {
  // Clean up the latex for rendering
  const cleanLatex = latex
    .replace(/\*\*/g, '^')
    .replace(/\*/g, ' \\cdot ')
    .replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}');

  try {
    if (block) {
      return (
        <div className={`my-2 ${className}`}>
          <BlockMath math={cleanLatex} />
        </div>
      );
    }
    return (
      <span className={className}>
        <InlineMath math={cleanLatex} />
      </span>
    );
  } catch {
    return <span className="font-mono text-brand-300">{latex}</span>;
  }
};

export default MathRenderer;
