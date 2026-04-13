import * as math from 'mathjs';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'];

export interface MathStep {
  step: number;
  description: string;
  expression: string;
  result: string;
  explanation: string;
}

export interface GraphData {
  functions: { expression: string; color: string; label: string }[];
  xRange: [number, number];
  yRange: [number, number];
  title: string;
}

export interface MathSolution {
  problem: string;
  topic: string;
  steps: MathStep[];
  finalAnswer: string;
  latex: string;
  calculatorExpression?: string;
  calculatorHint?: string;
  graphData?: GraphData;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  solution?: MathSolution;
  timestamp: Date;
  showHandwritten?: boolean;
  imageUrl?: string;
  imageAnalysis?: string;
}

// ========================
// TOPIC CLASSIFICATION
// ========================
function classifyTopic(input: string): string {
  const lower = input.toLowerCase();
  if (/log|ln\s*\(|logarithm/i.test(lower)) return 'Logarithms';
  if (/deriv|differentiat|slope|rate\s*of\s*change/i.test(lower)) return 'Calculus - Derivatives';
  if (/integr|antideriv|area\s*under/i.test(lower)) return 'Calculus - Integrals';
  if (/sin|cos|tan|csc|sec|cot|trig|angle|degree|radian/i.test(lower)) return 'Trigonometry';
  if (/sqrt|square\s*root|cube\s*root|radical/i.test(lower)) return 'Radicals';
  if (/equation|solve\s*for|find\s*x|find\s*y/i.test(lower)) return 'Algebra - Equations';
  if (/quadratic|polynomial/i.test(lower)) return 'Algebra - Polynomials';
  if (/matrix|vector|determinant/i.test(lower)) return 'Linear Algebra';
  if (/mean|median|mode|std\s*dev|variance|probability/i.test(lower)) return 'Statistics';
  if (/limit/i.test(lower)) return 'Calculus - Limits';
  if (/factorial|permut|combinat/i.test(lower)) return 'Combinatorics';
  if (/fibonacci/i.test(lower)) return 'Number Theory';
  if (/percent|percentage/i.test(lower)) return 'Percentages';
  if (/fraction|simplif/i.test(lower)) return 'Fractions';
  if (/exponent|power|exp/i.test(lower)) return 'Exponents';
  if (/complex|imaginary|real\s*part/i.test(lower)) return 'Complex Numbers';
  if (/sum|series|sequence|arithmetic\s*progression|geometric\s*progression/i.test(lower)) return 'Sequences & Series';
  if (/gcd|lcm|prime|factor|divis/i.test(lower)) return 'Number Theory';
  if (/set|union|intersection|subset/i.test(lower)) return 'Set Theory';
  if (/graph|plot|function\s*graph|sketch|draw.*graph|visualize|curve|parabola/i.test(lower)) return 'Graphing';
  if (/geometry|triangle|circle|rectangle|area|perimeter|volume|sphere|cone|cylinder/i.test(lower)) return 'Geometry';
  if (/system\s*of|simultaneous/i.test(lower)) return 'Systems of Equations';
  if (/inequal|greater|less|>=|<=|>|</i.test(lower)) return 'Inequalities';
  return 'General Math';
}

// ========================
// EXPRESSION EXTRACTION
// ========================
function extractExpression(input: string): string {
  let expr = input
    .replace(/^(what\s+is|calculate|solve|evaluate|find|compute|simplify|determine)\s*/gi, '')
    .replace(/\bthe\s+/gi, '')
    .replace(/\bof\s+/gi, '')
    .replace(/\bfor\s+/gi, '')
    .replace(/\?$/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/\bpi\b/gi, 'pi')
    .replace(/\btau\b/gi, 'tau')
    .replace(/\binfinity\b/gi, 'Infinity')
    .replace(/\bsqrt\s*\(/g, 'sqrt(')
    .replace(/\bcbrt\s*\(/g, 'cbrt(')
    .replace(/\bsin\s*\(/g, 'sin(')
    .replace(/\bcos\s*\(/g, 'cos(')
    .replace(/\btan\s*\(/g, 'tan(')
    .replace(/\bcsc\s*\(/g, 'csc(')
    .replace(/\bsec\s*\(/g, 'sec(')
    .replace(/\bcot\s*\(/g, 'cot(')
    .replace(/\basin\s*\(/g, 'asin(')
    .replace(/\bacos\s*\(/g, 'acos(')
    .replace(/\batan\s*\(/g, 'atan(')
    .replace(/\blog\s*\(/g, 'log(')
    .replace(/\bln\s*\(/g, 'log(')
    .replace(/\babs\s*\(/g, 'abs(')
    .replace(/\bfactorial\s*\(/g, 'factorial(')
    .replace(/\bpow\s*\(/g, 'pow(')
    .replace(/\bexp\s*\(/g, 'exp(')
    .replace(/\bdeg\s*\(/g, 'deg(')
    .trim();
  return expr;
}

// ========================
// ARITHMETIC SOLVER
// ========================
function solveArithmetic(expr: string): MathSolution {
  const steps: MathStep[] = [];
  const result = math.evaluate(expr);
  const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);

  steps.push({
    step: 1,
    description: 'Identify the expression',
    expression: expr,
    result: '',
    explanation: `We need to evaluate: ${expr}. Following the order of operations (PEMDAS/BODMAS), we'll compute this step by step.`
  });

  try {
    const parsed = math.parse(expr);
    const nodes: math.MathNode[] = [];
    parsed.traverse((node) => { nodes.push(node); });
    if (nodes.length > 2) {
      let stepNum = 2;
      for (const node of nodes) {
        if (node.type === 'OperatorNode' || node.type === 'FunctionNode') {
          try {
            const subResult = math.evaluate(node.toString());
            const subStr = typeof subResult === 'object' ? math.format(subResult, { precision: 10 }) : String(subResult);
            const opNames: Record<string, string> = {
              '+': 'addition', '-': 'subtraction', '*': 'multiplication',
              '/': 'division', '^': 'exponentiation'
            };
            steps.push({
              step: stepNum++,
              description: `Evaluate ${node.toString()} (${opNames[(node as math.OperatorNode).op] || 'operation'})`,
              expression: node.toString(),
              result: subStr,
              explanation: `Computing the sub-expression: ${node.toString()} = ${subStr}`
            });
          } catch { /* skip */ }
        }
      }
    }
  } catch { /* skip */ }

  steps.push({
    step: steps.length + 1,
    description: 'Final result',
    expression: expr,
    result: resultStr,
    explanation: `After evaluating all operations in the correct order, we get: ${expr} = ${resultStr}`
  });

  return {
    problem: expr,
    topic: classifyTopic(expr),
    steps,
    finalAnswer: resultStr,
    latex: `${expr} = ${resultStr}`,
    calculatorExpression: expr,
    calculatorHint: `Type "${expr}" into the calculator to verify.`
  };
}

// ========================
// EQUATION SOLVER
// ========================
function solveEquation(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  // Linear: ax + b = c
  const linearMatch = expr.match(/([-\d.]*)\s*\*?\s*x\s*([+-]\s*[\d.]+)?\s*=\s*([-\d.]+)/i);
  if (linearMatch) {
    const a = parseFloat(linearMatch[1] || '1');
    const b = parseFloat((linearMatch[2] || '0').replace(/\s/g, ''));
    const c = parseFloat(linearMatch[3]);

    steps.push({
      step: 1, description: 'Write the equation',
      expression: `${a}x + (${b}) = ${c}`,
      result: '',
      explanation: `Starting equation: ${a}x + ${b} = ${c}. Our goal is to isolate x.`
    });
    steps.push({
      step: 2, description: 'Move constants to the right side',
      expression: `${a}x = ${c} - (${b})`,
      result: `${a}x = ${c - b}`,
      explanation: `Subtract ${b} from both sides to isolate the x term.`
    });
    const rhs = c - b;
    steps.push({
      step: 3, description: 'Divide by the coefficient',
      expression: `x = ${rhs} / ${a}`,
      result: `x = ${rhs / a}`,
      explanation: `Divide both sides by ${a} to solve for x.`
    });
    steps.push({
      step: 4, description: 'Verify the solution',
      expression: `${a}(${rhs / a}) + ${b} = ${c}`,
      result: `${c} = ${c} ✓`,
      explanation: `Substitute x = ${rhs / a} back into the original equation to verify.`
    });

    return {
      problem: expr, topic: 'Algebra - Linear Equations', steps,
      finalAnswer: `x = ${rhs / a}`,
      latex: `x = \\\\frac{${rhs}}{${a}} = ${rhs / a}`,
      calculatorExpression: `(${c} - (${b})) / ${a}`,
      calculatorHint: 'Verify: subtract constant from both sides, then divide by coefficient.'
    };
  }

  // Quadratic: ax^2 + bx + c = 0
  const quadMatch = expr.match(/([-\d.]*)\s*\*?\s*x\^2\s*([+-]\s*[\d.]*)\s*\*?\s*x\s*([+-]\s*[\d.]+)?\s*=\s*0/i);
  if (quadMatch) {
    const a = parseFloat(quadMatch[1] || '1');
    const b = parseFloat((quadMatch[2] || '0').replace(/\s/g, ''));
    const c = parseFloat((quadMatch[3] || '0').replace(/\s/g, ''));

    steps.push({
      step: 1, description: 'Identify coefficients',
      expression: `${a}x² + ${b}x + ${c} = 0`,
      result: `a=${a}, b=${b}, c=${c}`,
      explanation: `This is a quadratic equation in standard form ax² + bx + c = 0.`
    });

    const discriminant = b * b - 4 * a * c;
    steps.push({
      step: 2, description: 'Calculate the discriminant',
      expression: `Δ = b² - 4ac = (${b})² - 4(${a})(${c})`,
      result: `Δ = ${discriminant}`,
      explanation: `The discriminant tells us the nature of roots. Δ = ${b}² - 4(${a})(${c}) = ${discriminant}. ${discriminant > 0 ? 'Since Δ > 0, there are two distinct real roots.' : discriminant === 0 ? 'Since Δ = 0, there is one repeated real root.' : 'Since Δ < 0, the roots are complex.'}`
    });

    if (discriminant >= 0) {
      const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
      steps.push({
        step: 3, description: 'Apply the quadratic formula',
        expression: `x = (-b ± √Δ) / 2a`,
        result: `x = (${-b} ± √${discriminant}) / ${2 * a}`,
        explanation: `Using the quadratic formula: x = (-b ± √Δ) / 2a`
      });
      steps.push({
        step: 4, description: 'Calculate both roots',
        expression: `x₁ = (${-b} + √${discriminant}) / ${2 * a}, x₂ = (${-b} - √${discriminant}) / ${2 * a}`,
        result: `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`,
        explanation: `The two solutions are x₁ = ${x1.toFixed(4)} and x₂ = ${x2.toFixed(4)}`
      });
      return {
        problem: expr, topic: 'Algebra - Quadratic Equations', steps,
        finalAnswer: `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`,
        latex: `x = \\\\frac{${-b} \\\\pm \\\\sqrt{${discriminant}}}{${2 * a}}`,
        calculatorExpression: `sqrt(${discriminant})`,
        calculatorHint: 'Calculate √Δ first, then apply the quadratic formula.'
      };
      const vertexX = -b / (2 * a);
      const vertexY = a * vertexX * vertexX + b * vertexX + c;
      const xPad = Math.max(Math.abs(x1 - x2) / 2 + 2, 3);
      return {
        problem: expr, topic: 'Algebra - Quadratic Equations', steps,
        finalAnswer: `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`,
        latex: `x = \\\\\\\\frac{${-b} \\\\\\\\pm \\\\\\\\sqrt{${discriminant}}}{${2 * a}}`,
        calculatorExpression: `sqrt(${discriminant})`,
        calculatorHint: 'Calculate √Δ first, then apply the quadratic formula.',
        graphData: {
          functions: [{ expression: `${a}*x*x+(${b})*x+(${c})`, color: COLORS[0], label: `y = ${a}x²+${b}x+${c}` }],
          xRange: [vertexX - xPad, vertexX + xPad] as [number, number],
          yRange: [Math.min(vertexY - 3, -2), Math.max(vertexY + 5, 5)] as [number, number],
          title: `Parabola: y = ${a}x² + ${b}x + ${c}`,
        },
      };
    } else {
      const realPart = -b / (2 * a);
      const imagPart = Math.sqrt(-discriminant) / (2 * a);
      steps.push({
        step: 3, description: 'Complex roots',
        expression: `x = (${-b} ± i√${-discriminant}) / ${2 * a}`,
        result: `x = ${realPart.toFixed(4)} ± ${imagPart.toFixed(4)}i`,
        explanation: `Since Δ < 0, the roots are complex: x = ${realPart.toFixed(4)} ± ${imagPart.toFixed(4)}i`
      });
      return {
        problem: expr, topic: 'Algebra - Quadratic Equations', steps,
        finalAnswer: `x = ${realPart.toFixed(4)} ± ${imagPart.toFixed(4)}i`,
        latex: `x = ${realPart.toFixed(4)} \\\\pm ${imagPart.toFixed(4)}i`,
        calculatorHint: 'The discriminant is negative — roots are complex numbers.'
      };
    }
  }

  // Try math.js solve
  try {
    const result = math.evaluate(expr);
    const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);
    steps.push({
      step: 1, description: 'Evaluate the expression',
      expression: expr, result: resultStr,
      explanation: `Evaluating: ${expr} = ${resultStr}`
    });
    return {
      problem: expr, topic: classifyTopic(expr), steps,
      finalAnswer: resultStr, latex: `${expr} = ${resultStr}`,
      calculatorExpression: expr, calculatorHint: `Type "${expr}" into the calculator.`
    };
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// LOGARITHM SOLVER
// ========================
function solveLogarithm(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Understand the logarithm',
    expression: expr, result: '',
    explanation: `A logarithm answers: "To what power must we raise the base to get this number?" For example, log₁₀(100) = 2 because 10² = 100.`
  });

  try {
    const result = math.evaluate(expr);
    const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);

    const logMatch = expr.match(/log\((\d+\.?\d*)\)/i) || expr.match(/log\((\d+\.?\d*),\s*(\d+\.?\d*)\)/i);
    if (logMatch && logMatch[2]) {
      const base = parseFloat(logMatch[2]);
      const num = parseFloat(logMatch[1]);
      steps.push({
        step: 2, description: 'Apply change of base formula',
        expression: `log_${base}(${num}) = ln(${num}) / ln(${base})`,
        result: resultStr,
        explanation: `Using change of base: log_${base}(${num}) = ln(${num}) / ln(${base}) = ${resultStr}. This means ${base}^${resultStr} ≈ ${num}.`
      });
    } else if (logMatch) {
      const num = parseFloat(logMatch[1]);
      steps.push({
        step: 2, description: 'Evaluate natural logarithm',
        expression: `ln(${num})`,
        result: resultStr,
        explanation: `The natural logarithm of ${num} is approximately ${resultStr}. This means e^${resultStr} ≈ ${num}.`
      });
    }

    steps.push({
      step: steps.length + 1, description: 'Final answer',
      expression: expr, result: resultStr,
      explanation: `Therefore, ${expr} = ${resultStr}`
    });

    return {
      problem: expr, topic: 'Logarithms', steps,
      finalAnswer: resultStr, latex: `${expr} = ${resultStr}`,
      calculatorExpression: expr,
      calculatorHint: 'Use the "log" button. Note: log() computes the natural logarithm (base e).'
    };
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// TRIGONOMETRY SOLVER
// ========================
function solveTrigonometry(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Identify the trigonometric function',
    expression: expr, result: '',
    explanation: `We need to evaluate: ${expr}. Remember that trigonometric functions relate angles to ratios of sides in a right triangle.`
  });

  try {
    const result = math.evaluate(expr);
    const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);

    const trigMatch = expr.match(/(sin|cos|tan|csc|sec|cot)\(([^)]+)\)/i);
    if (trigMatch) {
      const func = trigMatch[1].toLowerCase();
      const angle = trigMatch[2];
      const funcNames: Record<string, string> = {
        sin: 'sine', cos: 'cosine', tan: 'tangent',
        csc: 'cosecant', sec: 'secant', cot: 'cotangent'
      };
      steps.push({
        step: 2, description: `Evaluate ${funcNames[func] || func}`,
        expression: `${func}(${angle})`,
        result: resultStr,
        explanation: `The ${funcNames[func]} of ${angle} radians is ${resultStr}.`
      });

      try {
        const angleNum = parseFloat(angle);
        if (!isNaN(angleNum)) {
          const degrees = angleNum * (180 / Math.PI);
          steps.push({
            step: 3, description: 'Convert to degrees (reference)',
            expression: `${angleNum} rad × (180°/π)`,
            result: `${degrees.toFixed(2)}°`,
            explanation: `${angleNum} radians = ${degrees.toFixed(2)} degrees`
          });
        }
      } catch { /* skip */ }
    }

    return {
      problem: expr, topic: 'Trigonometry', steps,
      finalAnswer: resultStr, latex: `${expr} = ${resultStr}`,
      calculatorExpression: expr,
      calculatorHint: `Use the ${trigMatch ? trigMatch[1].toUpperCase() : ''} button. Angles are in radians!`
    };
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// DERIVATIVE SOLVER
// ========================
function solveDerivative(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Understand the derivative',
    expression: expr, result: '',
    explanation: `The derivative measures the instantaneous rate of change of a function. We'll apply differentiation rules: power rule, product rule, chain rule, etc.`
  });

  try {
    const node = math.parse(expr);
    const derivative = math.derivative(node, 'x');
    const simplified = math.simplify(derivative);
    const derivStr = simplified.toString();

    steps.push({
      step: 2, description: 'Apply differentiation rules',
      expression: `d/dx [${expr}]`,
      result: derivStr,
      explanation: `Using the rules of differentiation: d/dx[${expr}] = ${derivStr}`
    });

    const atMatch = input.match(/at\s*x\s*=\s*([\d.-]+)/i);
    if (atMatch) {
      const xVal = parseFloat(atMatch[1]);
      const scope = { x: xVal };
      const val = simplified.evaluate(scope);
      const valStr = typeof val === 'object' ? math.format(val, { precision: 10 }) : String(val);
      steps.push({
        step: 3, description: `Evaluate at x = ${xVal}`,
        expression: `${derivStr} | x=${xVal}`,
        result: valStr,
        explanation: `Substituting x = ${xVal}: f'(${xVal}) = ${valStr}`
      });
    }

    return {
      problem: expr, topic: 'Calculus - Derivatives', steps,
      finalAnswer: derivStr,
      latex: `\\\\frac{d}{dx}\\\\left[${expr}\\\\right] = ${derivStr}`,
      calculatorExpression: derivStr,
      calculatorHint: `The derivative is ${derivStr}. Evaluate at specific points using the calculator.`
    };
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// INTEGRAL SOLVER
// ========================
function solveIntegral(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Understand the integral',
    expression: expr, result: '',
    explanation: `An integral calculates the area under a curve or finds the antiderivative. We'll use standard integration rules.`
  });

  const integralRules: [RegExp, (m: RegExpMatchArray) => string][] = [
    [/x\^(\d+)/i, (m) => `x^${parseInt(m[1]) + 1} / ${parseInt(m[1]) + 1}`],
    [/x(?![a-z(])/i, () => 'x^2 / 2'],
    [/sin\(x\)/i, () => '-cos(x)'],
    [/cos\(x\)/i, () => 'sin(x)'],
    [/exp\(x\)/i, () => 'exp(x)'],
    [/1\/x/i, () => 'ln|x|'],
    [/e\^x/i, () => 'e^x'],
  ];

  for (const [pattern, handler] of integralRules) {
    const match = expr.match(pattern);
    if (match) {
      const antideriv = handler(match);
      steps.push({
        step: 2, description: 'Find the antiderivative',
        expression: `∫ ${expr} dx`,
        result: `${antideriv} + C`,
        explanation: `Using the power rule / standard integral: ∫${expr} dx = ${antideriv} + C`
      });

      const boundsMatch = input.match(/from\s*([\d.-]+)\s*to\s*([\d.-]+)/i);
      if (boundsMatch) {
        const a = parseFloat(boundsMatch[1]);
        const b = parseFloat(boundsMatch[2]);
        try {
          const valA = math.evaluate(antideriv, { x: a });
          const valB = math.evaluate(antideriv, { x: b });
          const definiteResult = (typeof valB === 'number' ? valB : 0) - (typeof valA === 'number' ? valA : 0);
          steps.push({
            step: 3, description: `Evaluate definite integral from ${a} to ${b}`,
            expression: `F(${b}) - F(${a})`,
            result: `${definiteResult.toFixed(6)}`,
            explanation: `F(${b}) - F(${a}) = ${valB} - ${valA} = ${definiteResult.toFixed(6)}`
          });
        } catch { /* skip */ }
      }

      return {
        problem: expr, topic: 'Calculus - Integrals', steps,
        finalAnswer: `${antideriv} + C`,
        latex: `\\\\int ${expr}\\\\, dx = ${antideriv} + C`,
        calculatorHint: 'The calculator can evaluate the antiderivative at specific points.'
      };
    }
  }

  return solveGeneral(input);
}

// ========================
// PERCENTAGE SOLVER
// ========================
function solvePercentage(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Understand the percentage problem',
    expression: input, result: '',
    explanation: `Percentage problems involve finding a part of a whole. The formula is: (part/whole) × 100 = percentage.`
  });

  // "X% of Y"
  const pctOfMatch = input.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of\s*)?(\d+(?:\.\d+)?)/i);
  if (pctOfMatch) {
    const pct = parseFloat(pctOfMatch[1]);
    const num = parseFloat(pctOfMatch[2]);
    const result = (pct / 100) * num;
    steps.push({
      step: 2, description: 'Convert percentage to decimal',
      expression: `${pct}% = ${pct}/100 = ${pct / 100}`,
      result: `${pct / 100}`,
      explanation: `To use a percentage in calculations, divide by 100: ${pct}% = ${pct / 100}`
    });
    steps.push({
      step: 3, description: 'Multiply by the number',
      expression: `${pct / 100} × ${num}`,
      result: `${result}`,
      explanation: `${pct}% of ${num} = ${pct / 100} × ${num} = ${result}`
    });
    return {
      problem: input, topic: 'Percentages', steps,
      finalAnswer: `${result}`,
      latex: `${pct}\\\\% \\\\text{ of } ${num} = ${result}`,
      calculatorExpression: `(${pct}/100) * ${num}`,
      calculatorHint: `Calculate (${pct}/100) × ${num}`
    };
  }

  try {
    const result = math.evaluate(expr);
    const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);
    return {
      problem: expr, topic: 'Percentages', steps: [{
        step: 1, description: 'Calculate', expression: expr, result: resultStr,
        explanation: `Evaluating: ${expr} = ${resultStr}`
      }],
      finalAnswer: resultStr, latex: `${expr} = ${resultStr}`,
      calculatorExpression: expr, calculatorHint: `Type "${expr}" into the calculator.`
    };
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// GEOMETRY SOLVER
// ========================
function solveGeometry(input: string): MathSolution {
  const steps: MathStep[] = [];
  const lower = input.toLowerCase();

  // Circle area: pi * r^2
  const circleAreaMatch = lower.match(/area\s*(?:of\s*)?(?:a\s*)?circle\s*(?:with\s*)?(?:radius\s*)?(\d+(?:\.\d+)?)/i);
  if (circleAreaMatch) {
    const r = parseFloat(circleAreaMatch[1]);
    const area = Math.PI * r * r;
    steps.push({
      step: 1, description: 'Identify the formula',
      expression: 'A = πr²',
      result: '',
      explanation: `The area of a circle is A = πr², where r is the radius.`
    });
    steps.push({
      step: 2, description: 'Substitute the radius',
      expression: `A = π × ${r}²`,
      result: `A = π × ${r * r}`,
      explanation: `With r = ${r}, we get A = π × ${r}² = π × ${r * r}`
    });
    steps.push({
      step: 3, description: 'Calculate',
      expression: `A = π × ${r * r}`,
      result: `${area.toFixed(4)}`,
      explanation: `A = π × ${r * r} ≈ ${area.toFixed(4)}`
    });
    return {
      problem: input, topic: 'Geometry', steps,
      finalAnswer: `A ≈ ${area.toFixed(4)} square units`,
      latex: `A = \\\\pi \\\\cdot ${r}^2 = ${area.toFixed(4)}`,
      calculatorExpression: `pi * ${r}^2`,
      calculatorHint: `Calculate π × ${r}²`
    };
  }

  // Circle circumference: 2 * pi * r
  const circMatch = lower.match(/circumference\s*(?:of\s*)?(?:a\s*)?circle\s*(?:with\s*)?(?:radius\s*)?(\d+(?:\.\d+)?)/i);
  if (circMatch) {
    const r = parseFloat(circMatch[1]);
    const circ = 2 * Math.PI * r;
    steps.push({
      step: 1, description: 'Identify the formula',
      expression: 'C = 2πr',
      result: '',
      explanation: `The circumference of a circle is C = 2πr.`
    });
    steps.push({
      step: 2, description: 'Substitute and calculate',
      expression: `C = 2 × π × ${r}`,
      result: `${circ.toFixed(4)}`,
      explanation: `C = 2 × π × ${r} ≈ ${circ.toFixed(4)}`
    });
    return {
      problem: input, topic: 'Geometry', steps,
      finalAnswer: `C ≈ ${circ.toFixed(4)} units`,
      latex: `C = 2\\\\pi \\\\cdot ${r} = ${circ.toFixed(4)}`,
      calculatorExpression: `2 * pi * ${r}`,
      calculatorHint: `Calculate 2 × π × ${r}`
    };
  }

  // Triangle area: 0.5 * b * h
  const triAreaMatch = lower.match(/area\s*(?:of\s*)?(?:a\s*)?triangle\s*(?:with\s*)?(?:base\s*)?(\d+(?:\.\d+)?)\s*(?:and\s*)?(?:height\s*)?(\d+(?:\.\d+)?)/i);
  if (triAreaMatch) {
    const b = parseFloat(triAreaMatch[1]);
    const h = parseFloat(triAreaMatch[2]);
    const area = 0.5 * b * h;
    steps.push({
      step: 1, description: 'Identify the formula',
      expression: 'A = ½ × base × height',
      result: '',
      explanation: `The area of a triangle is A = ½ × base × height.`
    });
    steps.push({
      step: 2, description: 'Substitute values',
      expression: `A = ½ × ${b} × ${h}`,
      result: `${area}`,
      explanation: `A = ½ × ${b} × ${h} = ${area}`
    });
    return {
      problem: input, topic: 'Geometry', steps,
      finalAnswer: `A = ${area} square units`,
      latex: `A = \\\\frac{1}{2} \\\\cdot ${b} \\\\cdot ${h} = ${area}`,
      calculatorExpression: `0.5 * ${b} * ${h}`,
      calculatorHint: `Calculate 0.5 × ${b} × ${h}`
    };
  }

  // Rectangle area
  const rectAreaMatch = lower.match(/area\s*(?:of\s*)?(?:a\s*)?rectangle\s*(?:with\s*)?(?:sides?\s*|length\s*)?(\d+(?:\.\d+)?)\s*(?:and\s*)?(?:width\s*)?(\d+(?:\.\d+)?)/i);
  if (rectAreaMatch) {
    const l = parseFloat(rectAreaMatch[1]);
    const w = parseFloat(rectAreaMatch[2]);
    const area = l * w;
    steps.push({
      step: 1, description: 'Identify the formula',
      expression: 'A = length × width',
      result: '',
      explanation: `The area of a rectangle is A = length × width.`
    });
    steps.push({
      step: 2, description: 'Calculate',
      expression: `A = ${l} × ${w}`,
      result: `${area}`,
      explanation: `A = ${l} × ${w} = ${area}`
    });
    return {
      problem: input, topic: 'Geometry', steps,
      finalAnswer: `A = ${area} square units`,
      latex: `A = ${l} \\\\times ${w} = ${area}`,
      calculatorExpression: `${l} * ${w}`,
      calculatorHint: `Calculate ${l} × ${w}`
    };
  }

  return solveGeneral(input);
}

// ========================
// SYSTEMS OF EQUATIONS
// ========================
function solveSystems(input: string): MathSolution {
  const steps: MathStep[] = [];
  const lower = input.toLowerCase();

  // Try to extract two equations
  const eqMatch = lower.match(/([-\d.]*)\s*x\s*([+-]\s*[\d.]*)\s*y\s*=\s*([-\d.]+)\s*[,;\s]+([-\d.]*)\s*x\s*([+-]\s*[\d.]*)\s*y\s*=\s*([-\d.]+)/i);
  if (eqMatch) {
    const a1 = parseFloat(eqMatch[1] || '1');
    const b1 = parseFloat((eqMatch[2] || '0').replace(/\s/g, ''));
    const c1 = parseFloat(eqMatch[3]);
    const a2 = parseFloat(eqMatch[4] || '1');
    const b2 = parseFloat((eqMatch[5] || '0').replace(/\s/g, ''));
    const c2 = parseFloat(eqMatch[6]);

    steps.push({
      step: 1, description: 'Write the system',
      expression: `${a1}x + ${b1}y = ${c1}\n${a2}x + ${b2}y = ${c2}`,
      result: '',
      explanation: `We have a system of two linear equations with two variables.`
    });

    const det = a1 * b2 - a2 * b1;
    steps.push({
      step: 2, description: 'Calculate the determinant',
      expression: `D = (${a1})(${b2}) - (${a2})(${b1})`,
      result: `D = ${det}`,
      explanation: `Using Cramer's rule, the determinant D = a₁b₂ - a₂b₁ = ${det}. ${det !== 0 ? 'Since D ≠ 0, there is a unique solution.' : 'Since D = 0, the system may have no solution or infinitely many.'}`
    });

    if (det !== 0) {
      const x = (c1 * b2 - c2 * b1) / det;
      const y = (a1 * c2 - a2 * c1) / det;
      steps.push({
        step: 3, description: 'Solve using Cramer\'s rule',
        expression: `x = (c₁b₂ - c₂b₁)/D, y = (a₁c₂ - a₂c₁)/D`,
        result: `x = ${x.toFixed(4)}, y = ${y.toFixed(4)}`,
        explanation: `x = (${c1}×${b2} - ${c2}×${b1})/${det} = ${x.toFixed(4)}\ny = (${a1}×${c2} - ${a2}×${c1})/${det} = ${y.toFixed(4)}`
      });
      return {
        problem: input, topic: 'Systems of Equations', steps,
        finalAnswer: `x = ${x.toFixed(4)}, y = ${y.toFixed(4)}`,
        latex: `x = ${x.toFixed(4)}, \\\\; y = ${y.toFixed(4)}`,
        calculatorExpression: `(${c1}*${b2} - ${c2}*${b1}) / ${det}`,
        calculatorHint: 'Use Cramer\'s rule or substitution method.'
      };
    }
  }

  return solveGeneral(input);
}

// ========================
// GENERAL SOLVER
// ========================
function solveGeneral(input: string): MathSolution {
  const steps: MathStep[] = [];
  const expr = extractExpression(input);

  steps.push({
    step: 1, description: 'Analyze the problem',
    expression: input, result: '',
    explanation: `Let's break down this problem: "${input}". I'll try to interpret and solve it step by step.`
  });

  try {
    const result = math.evaluate(expr);
    const resultStr = typeof result === 'object' ? math.format(result, { precision: 10 }) : String(result);
    steps.push({
      step: 2, description: 'Compute the result',
      expression: expr, result: resultStr,
      explanation: `Evaluating the expression: ${expr} = ${resultStr}`
    });
    return {
      problem: expr, topic: classifyTopic(input), steps,
      finalAnswer: resultStr, latex: `${expr} = ${resultStr}`,
      calculatorExpression: expr, calculatorHint: `Try entering "${expr}" in the calculator.`
    };
  } catch {
    return {
      problem: input, topic: classifyTopic(input),
      steps: [{
        step: 1, description: 'Understanding the problem',
        expression: input, result: '',
        explanation: `This appears to be a ${classifyTopic(input).toLowerCase()} problem. I'd recommend:\n\n1. **Type the expression directly** — e.g., "2 + 2", "log(10)", "sin(pi/4)"\n2. **Use math notation** — e.g., "solve 2x + 5 = 15", "derivative of x^3"\n3. **Describe the problem in words** — e.g., "what is 15 percent of 200"\n4. **Upload a clear photo** — use the camera or gallery button\n\nTry rephrasing your question with specific mathematical expressions!`
      }],
      finalAnswer: 'Please provide a specific mathematical expression.',
      latex: input,
      calculatorHint: 'Try entering a specific math expression.'
    };
  }
}

// ========================
// GRAPH SOLVER
// ========================
function solveGraphing(input: string): MathSolution {
  const steps: MathStep[] = [];
  const lower = input.toLowerCase();
  const functions: { expression: string; color: string; label: string }[] = [];

  steps.push({
    step: 1, description: 'Identify the function(s) to graph',
    expression: input, result: '',
    explanation: `Let me identify the mathematical function(s) you want to visualize and plot them on a coordinate plane.`
  });

  // Extract function expressions
  // Pattern: "graph y = x^2" or "plot x^2" or "graph y=2x+1 and y=x^2"
  const funcPatterns = [
    /y\s*=\s*([^\s,;]+)/gi,
    /f\s*\(\s*x\s*\)\s*=\s*([^\s,;]+)/gi,
    /(?:plot|graph|sketch|draw)\s+(?:the\s+)?(?:function\s+)?(?:y\s*=\s*)?([^\s,;]+)/gi,
  ];

  for (const pattern of funcPatterns) {
    let match;
    while ((match = pattern.exec(lower)) !== null) {
      const expr = match[1].replace(/[;,]/g, '').trim();
      if (expr && !['the', 'function', 'and', 'or'].includes(expr)) {
        functions.push({
          expression: expr,
          color: COLORS[functions.length % COLORS.length],
          label: `y = ${expr}`,
        });
      }
    }
  }

  // If no functions found with patterns, try to extract math expression
  if (functions.length === 0) {
    const expr = extractExpression(input);
    if (expr && /[x]/i.test(expr)) {
      functions.push({
        expression: expr,
        color: COLORS[0],
        label: `y = ${expr}`,
      });
    }
  }

  // Detect specific function types and add analysis steps
  if (functions.length > 0) {
    functions.forEach((fn) => {
      const expr = fn.expression;

      // Linear: mx + b
      if (/^\s*[-\d.]*\s*\*?\s*x\s*([+-]\s*[\d.]+)?\s*$/i.test(expr)) {
        const slopeMatch = expr.match(/^([-\d.]*)\s*\*?\s*x/i);
        const interceptMatch = expr.match(/([+-]\s*[\d.]+)\s*$/);
        const slope = slopeMatch ? (slopeMatch[1] || '1') : '1';
        const intercept = interceptMatch ? interceptMatch[1] : '0';
        steps.push({
          step: steps.length + 1,
          description: `Analyze linear function: y = ${slope}x + ${intercept}`,
          expression: `y = ${slope}x + ${intercept}`,
          result: `Slope = ${slope}, y-intercept = ${intercept}`,
          explanation: `This is a LINEAR function. The slope is ${slope} (rise/run) and the y-intercept is ${intercept}. The graph is a straight line.`
        });
      }
      // Quadratic: ax^2 + bx + c
      else if (/x\s*\^\s*2/i.test(expr)) {
        const aMatch = expr.match(/^([-\d.]*)\s*\*?\s*x\s*\^\s*2/i);
        const a = aMatch ? (aMatch[1] || '1') : '1';
        const aNum = parseFloat(a);
        const vertexX = expr.match(/([+-]\s*[\d.]+)\s*\*?\s*x/i)
          ? -parseFloat((expr.match(/([+-]\s*[\d.]+)\s*\*?\s*x/i)?.[1] || '0').replace(/\s/g, '')) / (2 * aNum)
          : 0;
        steps.push({
          step: steps.length + 1,
          description: `Analyze quadratic function`,
          expression: expr,
          result: `Parabola: ${aNum > 0 ? 'opens upward ↑' : 'opens downward ↓'}`,
          explanation: `This is a QUADRATIC function (parabola). ${aNum > 0 ? 'It opens upward with a minimum point.' : 'It opens downward with a maximum point.'} The vertex is at x ≈ ${vertexX.toFixed(2)}.`
        });
      }
      // Trig functions
      else if (/sin|cos|tan/i.test(expr)) {
        const trigFunc = expr.match(/(sin|cos|tan)/i)?.[1] || 'sin';
        steps.push({
          step: steps.length + 1,
          description: `Analyze trigonometric function`,
          expression: expr,
          result: `Periodic ${trigFunc} wave`,
          explanation: `This is a TRIGONOMETRIC function. It produces a periodic wave pattern. The standard period of ${trigFunc}(x) is 2π ≈ 6.28.`
        });
      }
      // Exponential
      else if (/2\s*\*\s*\*|exp|e\s*\*|10\s*\*\s*\*/i.test(expr)) {
        steps.push({
          step: steps.length + 1,
          description: `Analyze exponential function`,
          expression: expr,
          result: 'Exponential growth/decay curve',
          explanation: `This is an EXPONENTIAL function. It grows (or decays) rapidly. The graph will show a characteristic J-curve shape.`
        });
      }
      // Logarithmic
      else if (/log|ln/i.test(expr)) {
        steps.push({
          step: steps.length + 1,
          description: `Analyze logarithmic function`,
          expression: expr,
          result: 'Logarithmic curve with vertical asymptote',
          explanation: `This is a LOGARITHMIC function. It grows slowly and has a vertical asymptote. The graph increases but at a decreasing rate.`
        });
      }
      // Absolute value
      else if (/abs/i.test(expr)) {
        steps.push({
          step: steps.length + 1,
          description: `Analyze absolute value function`,
          expression: expr,
          result: 'V-shaped graph',
          explanation: `This is an ABSOLUTE VALUE function. The graph forms a V-shape, reflecting negative values above the x-axis.`
        });
      }
      // Reciprocal
      else if (/1\s*\/|\/\s*x/i.test(expr)) {
        steps.push({
          step: steps.length + 1,
          description: `Analyze reciprocal function`,
          expression: expr,
          result: 'Hyperbola with asymptotes',
          explanation: `This is a RECIPROCAL function. It has a vertical asymptote at x = 0 and a horizontal asymptote at y = 0. The graph forms a hyperbola.`
        });
      }
      else {
        steps.push({
          step: steps.length + 1,
          description: `Plot the function`,
          expression: `y = ${expr}`,
          result: 'Function plotted',
          explanation: `Here is the graph of y = ${expr}. You can zoom in/out with the scroll wheel and drag to pan around the graph.`
        });
      }
    });

    steps.push({
      step: steps.length + 1,
      description: 'Interpret the graph',
      expression: '',
      result: `Graph with ${functions.length} function${functions.length > 1 ? 's' : ''}`,
      explanation: `Use the interactive graph above to explore the function. Key features to look for:\n• **Intercepts**: Where the graph crosses the axes\n• **Vertex/Turning points**: Maximum and minimum points\n• **Asymptotes**: Lines the graph approaches but never touches\n• **Symmetry**: Even (y-axis) or odd (origin) symmetry\n• **End behavior**: What happens as x → ±∞`
    });
  }

  return {
    problem: input,
    topic: 'Graphing',
    steps,
    finalAnswer: functions.length > 0 ? `Graph of ${functions.map(f => f.label).join(', ')}` : 'Graph displayed above',
    latex: functions.map(f => `y = ${f.expression}`).join(', \\quad '),
    graphData: functions.length > 0 ? {
      functions,
      xRange: [-10, 10],
      yRange: [-10, 10],
      title: `Graph: ${functions.map(f => f.label).join(', ')}`,
    } : undefined,
  };
}

// ========================
// MAIN SOLVER
// ========================
export function solveMath(input: string): MathSolution {
  const lower = input.toLowerCase();

  if (/graph|plot|function\s*graph|sketch|draw.*graph|visualize|curve|parabola/i.test(lower)) return solveGraphing(input);
  if (/log|ln\s*\(|logarithm/i.test(lower)) return solveLogarithm(input);
  if (/deriv|differentiat/i.test(lower)) return solveDerivative(input);
  if (/integr|antideriv/i.test(lower)) return solveIntegral(input);
  if (/sin|cos|tan|csc|sec|cot|trig/i.test(lower)) return solveTrigonometry(input);
  if (/percent|percentage/i.test(lower)) return solvePercentage(input);
  if (/area|circumference|triangle|circle|rectangle|geometry/i.test(lower)) return solveGeometry(input);
  if (/system\s*of|simultaneous/i.test(lower)) return solveSystems(input);
  if (/solve|equation|find\s*x|find\s*y/i.test(lower)) return solveEquation(input);

  // Try general evaluation
  const expr = extractExpression(input);
  try {
    math.evaluate(expr);
    return solveArithmetic(expr);
  } catch {
    return solveGeneral(input);
  }
}

// ========================
// AI RESPONSE GENERATOR
// ========================
export function generateAIResponse(_input: string, solution: MathSolution): string {
  const topic = solution.topic;
  switch (topic) {
    case 'Logarithms':
      return "Great question about logarithms! 📊 Let me walk you through this step by step.";
    case 'Calculus - Derivatives':
      return "Let's tackle this derivative! 📈 I'll show you each step of the differentiation process.";
    case 'Calculus - Integrals':
      return "Integration time! 🔢 Let me guide you through finding the antiderivative.";
    case 'Trigonometry':
      return "Trigonometry is all about triangles and angles! 📐 Let me break this down.";
    case 'Algebra - Linear Equations':
    case 'Algebra - Quadratic Equations':
      return "Let's solve this algebra problem together! 🧮 I'll show you every step.";
    case 'Percentages':
      return "Let's work through this percentage problem! 💯 Here's the step-by-step solution:";
    case 'Geometry':
      return "Geometry problem! 📐 Let me calculate this step by step with the right formulas.";
    case 'Systems of Equations':
      return "System of equations! 🔗 Let me solve this using the elimination/substitution method.";
    default:
      return "Let me help you with this math problem! 🎯 Here's the step-by-step solution:";
  }
}

// ========================
// QUICK SUGGESTIONS
// ========================
export const quickSuggestions = [
  { label: '2 + 3 × 4', icon: '🔢' },
  { label: 'sqrt(144)', icon: '√' },
  { label: 'log(100)', icon: '📊' },
  { label: 'sin(pi/4)', icon: '📐' },
  { label: 'derivative of x^3 + 2x', icon: '📈' },
  { label: 'integral of x^2 from 0 to 3', icon: '∫' },
  { label: 'solve 2x + 5 = 15', icon: '🧮' },
  { label: '5!', icon: '❗' },
  { label: '15% of 200', icon: '💯' },
  { label: 'area of circle radius 5', icon: '⭕' },
  { label: 'solve x^2 + 3x - 4 = 0', icon: '🔺' },
  { label: 'graph y = x^2 - 4', icon: '📊' },
  { label: 'graph y = sin(x)', icon: '🌊' },
  { label: 'graph y = 2x + 3', icon: '📈' },
  { label: 'graph y = 1/x', icon: '🔄' },
  { label: 'graph y = 2^x', icon: '🚀' },
];
