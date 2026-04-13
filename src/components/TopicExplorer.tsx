import React from 'react';

interface TopicExplorerProps {
  onSelectTopic: (topic: string) => void;
}

const topics = [
  {
    category: 'Algebra',
    icon: '🔢',
    color: 'from-blue-500 to-blue-700',
    items: [
      { label: 'solve 2x + 5 = 15', desc: 'Linear equation' },
      { label: 'solve x^2 + 3x - 4 = 0', desc: 'Quadratic equation' },
      { label: 'solve 3x^2 - 12 = 0', desc: 'Simple quadratic' },
      { label: 'simplify 3x + 2x - 5', desc: 'Simplify expression' },
      { label: 'factor x^2 - 9', desc: 'Factor expression' },
    ],
  },
  {
    category: 'Calculus',
    icon: '📈',
    color: 'from-purple-500 to-purple-700',
    items: [
      { label: 'derivative of x^3 + 2x', desc: 'Power rule' },
      { label: 'derivative of sin(x)', desc: 'Trig derivative' },
      { label: 'derivative of x^2 * sin(x)', desc: 'Product rule' },
      { label: 'integral of x^2 from 0 to 3', desc: 'Definite integral' },
      { label: 'integral of cos(x)', desc: 'Basic integral' },
      { label: 'integral of 1/x from 1 to e', desc: 'Log integral' },
    ],
  },
  {
    category: 'Trigonometry',
    icon: '📐',
    color: 'from-green-500 to-green-700',
    items: [
      { label: 'sin(pi/4)', desc: 'Sine of π/4' },
      { label: 'cos(pi/3)', desc: 'Cosine of π/3' },
      { label: 'tan(pi/6)', desc: 'Tangent of π/6' },
      { label: 'sin(0.5)^2 + cos(0.5)^2', desc: 'Pythagorean identity' },
      { label: 'asin(0.5)', desc: 'Inverse sine' },
    ],
  },
  {
    category: 'Logarithms',
    icon: '📊',
    color: 'from-amber-500 to-amber-700',
    items: [
      { label: 'log(100)', desc: 'Natural log' },
      { label: 'log(1000)', desc: 'Natural log' },
      { label: 'log(1024, 2)', desc: 'Log base 2' },
      { label: 'ln(e)', desc: 'Natural log of e' },
      { label: 'log(2^10)', desc: 'Log of power' },
    ],
  },
  {
    category: 'Arithmetic',
    icon: '⚡',
    color: 'from-red-500 to-red-700',
    items: [
      { label: '2 + 3 * 4', desc: 'Order of operations' },
      { label: 'sqrt(144)', desc: 'Square root' },
      { label: '2^10', desc: 'Exponentiation' },
      { label: '5!', desc: 'Factorial' },
      { label: 'cbrt(27)', desc: 'Cube root' },
    ],
  },
  {
    category: 'Percentages',
    icon: '💯',
    color: 'from-pink-500 to-pink-700',
    items: [
      { label: '15% of 200', desc: 'Find percentage' },
      { label: '25% of 80', desc: 'Find percentage' },
      { label: 'what is 10 percent of 500', desc: 'Word problem' },
    ],
  },
  {
    category: 'Geometry',
    icon: '⭕',
    color: 'from-teal-500 to-teal-700',
    items: [
      { label: 'area of circle radius 5', desc: 'Circle area' },
      { label: 'circumference of circle radius 3', desc: 'Circle circumference' },
      { label: 'area of triangle with base 6 and height 8', desc: 'Triangle area' },
      { label: 'area of rectangle with sides 4 and 7', desc: 'Rectangle area' },
    ],
  },
  {
    category: 'Advanced',
    icon: '🎯',
    color: 'from-indigo-500 to-indigo-700',
    items: [
      { label: 'derivative of x^2 * sin(x)', desc: 'Product rule' },
      { label: 'log(1024, 2)', desc: 'Log base 2' },
      { label: 'sqrt(2) + sqrt(3)', desc: 'Radical sum' },
      { label: 'sin(pi/6) + cos(pi/3)', desc: 'Trig sum' },
    ],
  },
];

const TopicExplorer: React.FC<TopicExplorerProps> = ({ onSelectTopic }) => {
  return (
    <div className="p-3 space-y-3">
      <h3 className="text-sm font-bold text-brand-300 flex items-center gap-2">
        <span>📚</span> Topic Explorer
      </h3>

      {topics.map((topic) => (
        <div key={topic.category} className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm">{topic.icon}</span>
            <span className="text-xs font-semibold text-gray-300">{topic.category}</span>
          </div>
          <div className="space-y-1">
            {topic.items.map((item, i) => (
              <button
                key={i}
                onClick={() => onSelectTopic(item.label)}
                className="w-full text-left px-3 py-2 rounded-lg bg-surface-800/50 hover:bg-surface-700/50 border border-transparent hover:border-brand-500/20 text-xs text-gray-400 hover:text-white transition-all group"
              >
                <div className="font-mono-custom text-xs group-hover:text-brand-300 transition-colors">
                  {item.label}
                </div>
                <div className="text-[10px] text-gray-600 group-hover:text-gray-400 mt-0.5">
                  {item.desc}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TopicExplorer;
