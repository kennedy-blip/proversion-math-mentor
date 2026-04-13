import type { MathSolution } from './mathSolver';

export interface SolutionEnhancement {
  summary: string;
  tricks: string[];
  memoryAid: string;
  realWorldExample: {
    scenario: string;
    explanation: string;
    connection: string;
  };
  recommendations: LearningResource[];
  similarProblems: string[];
}

export interface LearningResource {
  type: 'youtube' | 'website' | 'practice' | 'book';
  title: string;
  url: string;
  description: string;
  icon: string;
}

/**
 * Generates rich post-solution enhancements including summaries,
 * tricks, real-world examples, and learning recommendations.
 */
export function enhanceSolution(solution: MathSolution): SolutionEnhancement {
  const topic = solution.topic.toLowerCase();
  const problem = solution.problem;

  return {
    summary: generateSummary(solution),
    tricks: generateTricks(topic, problem),
    memoryAid: generateMemoryAid(topic, problem),
    realWorldExample: generateRealWorldExample(topic, problem),
    recommendations: generateRecommendations(topic),
    similarProblems: generateSimilarProblems(topic, problem),
  };
}

// ========================
// SUMMARY GENERATOR
// ========================
function generateSummary(solution: MathSolution): string {
  const { problem, topic, finalAnswer } = solution;

  const summaries: Record<string, string> = {
    'logarithms': `You asked to evaluate a logarithmic expression: **${problem}**. Logarithms are the inverse of exponentiation — they tell us what power we need to raise a base to get a certain number. The answer is **${finalAnswer}**.`,
    'calculus - derivatives': `You asked for the derivative of **${problem}**. Derivatives measure the instantaneous rate of change — essentially, how fast a function is changing at any given point. The derivative is **${finalAnswer}**.`,
    'calculus - integrals': `You asked to integrate **${problem}**. Integration finds the area under a curve or the antiderivative of a function. The result is **${finalAnswer}**.`,
    'trigonometry': `You asked to evaluate **${problem}**. Trigonometric functions relate angles to side ratios in right triangles and are fundamental in physics, engineering, and navigation. The answer is **${finalAnswer}**.`,
    'algebra - linear equations': `You asked to solve the linear equation **${problem}**. Linear equations have the form ax + b = c, and we isolate x by performing inverse operations. The solution is **${finalAnswer}**.`,
    'algebra - quadratic equations': `You asked to solve the quadratic equation **${problem}**. Quadratic equations have the form ax² + bx + c = 0 and can be solved using the quadratic formula, factoring, or completing the square. The solutions are **${finalAnswer}**.`,
    'percentages': `You asked a percentage problem: **${problem}**. Percentages express a part of a whole as a fraction of 100. The answer is **${finalAnswer}**.`,
    'geometry': `You asked a geometry question about **${problem}**. Geometry deals with shapes, sizes, and spatial relationships. The answer is **${finalAnswer}**.`,
    'systems of equations': `You asked to solve a system of equations: **${problem}**. Systems involve finding values that satisfy multiple equations simultaneously. The solution is **${finalAnswer}**.`,
    'graphing': `You asked about graphing **${problem}**. Graphing visualizes mathematical relationships on a coordinate plane, making patterns and behaviors easy to see.`,
    'inequalities': `You asked about the inequality **${problem}**. Inequalities describe ranges of values rather than single solutions. The answer is **${finalAnswer}**.`,
    'radicals': `You asked to evaluate **${problem}**. Radicals (roots) are the inverse of exponentiation. The answer is **${finalAnswer}**.`,
    'exponents': `You asked about **${problem}**. Exponents represent repeated multiplication and follow specific rules for combining. The answer is **${finalAnswer}**.`,
    'fractions': `You asked about **${problem}**. Fractions represent parts of a whole and follow specific rules for arithmetic operations. The answer is **${finalAnswer}**.`,
    'statistics': `You asked a statistics question about **${problem}**. Statistics helps us analyze and interpret data to find patterns and make predictions. The answer is **${finalAnswer}**.`,
    'combinatorics': `You asked about **${problem}**. Combinatorics deals with counting, arrangements, and selections. The answer is **${finalAnswer}**.`,
    'number theory': `You asked about **${problem}**. Number theory explores the properties and relationships of integers. The answer is **${finalAnswer}**.`,
    'complex numbers': `You asked about **${problem}**. Complex numbers extend the real number system with an imaginary unit i where i² = -1. The answer is **${finalAnswer}**.`,
    'sequences & series': `You asked about **${problem}**. Sequences are ordered lists of numbers, and series are their sums. The answer is **${finalAnswer}**.`,
    'linear algebra': `You asked about **${problem}**. Linear algebra deals with vectors, matrices, and linear transformations. The answer is **${finalAnswer}**.`,
  };

  for (const [key, value] of Object.entries(summaries)) {
    if (topic.includes(key)) return value;
  }

  return `You asked: **${problem}**. This is a **${topic}** problem. The answer is **${finalAnswer}**. Let me break down the approach and give you some tips to master similar problems!`;
}

// ========================
// TRICKS GENERATOR
// ========================
function generateTricks(topic: string, _problem: string): string[] {
  const tricksMap: Record<string, string[]> = {
    'logarithms': [
      '🔑 **Change of Base Trick**: log_a(b) = ln(b)/ln(a) — lets you compute any base using natural log.',
      '🔑 **Product Rule**: log(ab) = log(a) + log(b) — multiplication inside becomes addition outside.',
      '🔑 **Power Rule**: log(aⁿ) = n·log(a) — exponents inside become multipliers outside.',
      '🔑 **Quick Check**: If log₁₀(100) = 2, verify: 10² = 100 ✓ Always verify your answer!',
      '🔑 **log(1) = 0** for any base — this is a universal identity to remember.',
    ],
    'calculus - derivatives': [
      '🔑 **Power Rule Shortcut**: d/dx[xⁿ] = n·xⁿ⁻¹ — bring the power down, reduce by 1.',
      '🔑 **Chain Rule Pattern**: For f(g(x)), derivative is f\'(g(x)) · g\'(x) — "outside derivative × inside derivative".',
      '🔑 **Product Rule Mnemonic**: "Left d-Right plus Right d-Left" — f·g\' + g·f\'.',
      '🔑 **Constant Rule**: The derivative of any constant is 0 — flat lines have zero slope.',
      '🔑 **Check by Integrating**: If you\'re unsure, integrate your answer — you should get back the original function.',
    ],
    'calculus - integrals': [
      '🔑 **Reverse Power Rule**: ∫xⁿ dx = xⁿ⁺¹/(n+1) + C — increase power by 1, divide by new power.',
      '🔑 **Don\'t Forget +C**: Always add the constant of integration for indefinite integrals!',
      '🔑 **u-Substitution Pattern**: Look for a function and its derivative together — let u = the inner function.',
      '🔑 **Check by Differentiating**: Differentiate your answer — you should get back the integrand.',
      '🔑 **Area Interpretation**: Definite integrals give signed area — below the x-axis counts as negative.',
    ],
    'trigonometry': [
      '🔑 **SOH-CAH-TOA**: Sin = Opp/Hyp, Cos = Adj/Hyp, Tan = Opp/Adj — the golden triangle mnemonic.',
      '🔑 **Unit Circle Trick**: Memorize key angles (0°, 30°, 45°, 60°, 90°) — everything else derives from these.',
      '🔑 **Pythagorean Identity**: sin²θ + cos²θ = 1 — the most important trig identity.',
      '🔑 **CAST Rule**: All Students Take Calculus — tells you which functions are positive in each quadrant.',
      '🔑 **Radians Shortcut**: π rad = 180°, so π/4 = 45°, π/6 = 30°, π/3 = 60°.',
    ],
    'algebra - linear equations': [
      '🔑 **Balance Method**: Whatever you do to one side, do to the other — like a balance scale.',
      '🔑 **Reverse PEMDAS**: Undo operations in reverse order — addition/subtraction first, then multiplication/division.',
      '🔑 **Always Verify**: Plug your answer back into the original equation to confirm it works.',
      '🔑 **Fraction Trick**: If fractions appear, multiply everything by the LCD to clear them first.',
      '🔑 **Isolate x Strategy**: Move x terms to one side, constants to the other, then divide.',
    ],
    'algebra - quadratic equations': [
      '🔑 **Discriminant First**: Always check b²-4ac first — it tells you how many real solutions exist.',
      '🔑 **Quadratic Formula**: x = (-b ± √(b²-4ac)) / 2a — memorize this, it works for EVERY quadratic.',
      '🔑 **Factoring Shortcut**: Look for two numbers that multiply to ac and add to b.',
      '🔑 **Completing the Square**: Half of b, squared — this is the key step.',
      '🔑 **Sum & Product of Roots**: For ax²+bx+c=0, sum = -b/a, product = c/a — great for checking.',
    ],
    'percentages': [
      '🔑 **10% Trick**: Move decimal one place left. Then 20% = 2 × 10%, 5% = half of 10%.',
      '🔑 **Fraction Equivalents**: 25% = 1/4, 33% ≈ 1/3, 50% = 1/2, 75% = 3/4.',
      '🔑 **Reverse Percentages**: If X is 20% of Y, then Y = X ÷ 0.20 = X × 5.',
      '🔑 **Percentage Change**: (New - Old) / Old × 100 — works for increases and decreases.',
      '🔑 **Mental Math**: 15% = 10% + 5%. Find 10%, halve it, add them together.',
    ],
    'geometry': [
      '🔑 **Area Formulas**: Circle = πr², Triangle = ½bh, Rectangle = lw — these three cover most problems.',
      '🔑 **Pythagorean Theorem**: a² + b² = c² — the backbone of right triangle geometry.',
      '🔑 **Similar Triangles**: Corresponding sides are proportional — great for indirect measurements.',
      '🔑 **Angle Sum**: Triangle = 180°, Quadrilateral = 360° — always useful for finding missing angles.',
      '🔑 **Units Matter**: Area is in square units, volume in cubic units — don\'t forget!',
    ],
    'graphing': [
      '🔑 **Slope-Intercept Form**: y = mx + b — m is slope (rise/run), b is y-intercept.',
      '🔑 **Plot Key Points**: For any function, find intercepts, vertex (if quadratic), and asymptotes.',
      '🔑 **Symmetry Check**: Even functions are symmetric about y-axis, odd about origin.',
      '🔑 **Transformations**: f(x-h) shifts right h, f(x)+k shifts up k, -f(x) reflects over x-axis.',
      '🔑 **End Behavior**: For polynomials, look at the leading term to see what happens as x → ±∞.',
    ],
    'inequalities': [
      '🔑 **Flip the Sign**: When multiplying or dividing by a negative number, flip the inequality sign!',
      '🔑 **Test Points**: After solving, test a value in each region to verify your solution.',
      '🔑 **Number Line**: Always visualize on a number line — open circle for < >, closed for ≤ ≥.',
      '🔑 **Compound Inequalities**: "and" means intersection (overlap), "or" means union (combine).',
    ],
    'systems of equations': [
      '🔑 **Substitution Method**: Solve one equation for a variable, plug into the other.',
      '🔑 **Elimination Method**: Multiply equations to make coefficients match, then add/subtract.',
      '🔑 **Graphical Check**: The solution is where the lines intersect — great for verification.',
      '🔑 **Cramer\'s Rule**: For 2×2 systems, x = Dx/D, y = Dy/D where D is the determinant.',
    ],
    'exponents': [
      '🔑 **Product Rule**: aᵐ · aⁿ = aᵐ⁺ⁿ — same base, add exponents.',
      '🔑 **Quotient Rule**: aᵐ / aⁿ = aᵐ⁻ⁿ — same base, subtract exponents.',
      '🔑 **Power Rule**: (aᵐ)ⁿ = aᵐⁿ — multiply exponents.',
      '🔑 **Zero Exponent**: a⁰ = 1 for any a ≠ 0.',
      '🔑 **Negative Exponent**: a⁻ⁿ = 1/aⁿ — flip the fraction.',
    ],
    'fractions': [
      '🔑 **Butterfly Method**: For a/b ± c/d, cross-multiply: (ad ± bc) / bd.',
      '🔑 **Multiply Fractions**: Multiply straight across — numerator × numerator, denominator × denominator.',
      '🔑 **Divide Fractions**: Flip the second fraction and multiply — "Keep, Change, Flip".',
      '🔑 **Simplify First**: Always reduce fractions before operating — makes everything easier.',
    ],
    'radicals': [
      '🔑 **Perfect Squares**: Memorize √1 through √144 — speeds up simplification dramatically.',
      '🔑 **Simplify Radicals**: Factor out perfect squares: √72 = √(36·2) = 6√2.',
      '🔑 **Rationalize Denominators**: Multiply top and bottom by the radical to remove it from the denominator.',
      '🔑 **Product Rule**: √(ab) = √a · √b — split large radicals into manageable pieces.',
    ],
    'statistics': [
      '🔑 **Mean**: Add all values, divide by count — the "average".',
      '🔑 **Median**: Middle value when sorted — resistant to outliers.',
      '🔑 **Mode**: Most frequent value — a dataset can have multiple modes.',
      '🔑 **Range**: Max - Min — the simplest measure of spread.',
    ],
  };

  for (const [key, value] of Object.entries(tricksMap)) {
    if (topic.includes(key)) return value;
  }

  return [
    '🔑 **Break it down**: Split complex problems into smaller, manageable steps.',
    '🔑 **Check your work**: Always verify your answer by plugging it back in.',
    '🔑 **Practice regularly**: Math is a skill — consistent practice builds fluency.',
    '🔑 **Understand, don\'t memorize**: Focus on why formulas work, not just what they are.',
  ];
}

// ========================
// MEMORY AID GENERATOR
// ========================
function generateMemoryAid(topic: string, _problem: string): string {
  const aids: Record<string, string> = {
    'logarithms': '🧠 **Memory Palace**: Imagine a "log cabin" where each floor is a power of the base. log₂(8) = 3 means you need to climb 3 floors of base-2 to reach room 8. The base is the building, the answer is the floor number!',
    'calculus - derivatives': '🧠 **The Speedometer Analogy**: Think of the derivative as a car\'s speedometer. If f(x) is your position, f\'(x) is how fast you\'re going right now. The power rule? "Drop and pop" — drop the exponent, pop it in front, then reduce by 1!',
    'calculus - integrals': '🧠 **The Bucket Analogy**: If the derivative is how fast water flows, the integral is how much water accumulated in the bucket. "Anti-derivative" literally means reversing the flow! Remember: ∫xⁿ = xⁿ⁺¹/(n+1) — "Up and Divide".',
    'trigonometry': '🧠 **SOH-CAH-TOA Song**: Sing it to any tune! "**S**ome **O**ld **H**ippie — **C**aught **A**nother **H**ippie — **T**ripping **O**n **A**cid". Sin = Opposite/Hypotenuse, Cos = Adjacent/Hypotenuse, Tan = Opposite/Adjacent. Draw a right triangle and label it every time!',
    'algebra - linear equations': '🧠 **The See-Saw Method**: An equation is like a see-saw — both sides must stay balanced. Whatever you do to one side, do to the other. To isolate x, "undo" operations in reverse order: last operation done is first to undo!',
    'algebra - quadratic equations': '🧠 **The Quadratic Formula Song** (to "Pop Goes the Weasel"): "x equals negative b, plus or minus square root, b squared minus 4ac, all over 2a!" The discriminant (b²-4ac) is your crystal ball — positive = 2 solutions, zero = 1 solution, negative = complex!',
    'percentages': '🧠 **The Pizza Method**: Think of percentages as pizza slices. 100% = whole pizza. 50% = half. 25% = quarter. To find X% of Y: "Move the decimal, then multiply." 15% of 200 → move decimal in 15 → 0.15 × 200 = 30!',
    'geometry': '🧠 **Shape Stories**: Circle = "Pie are squared" (πr²). Triangle = "Half a rectangle" (½bh). Remember the Pythagorean theorem with "A squared plus B squared equals C squared" — the longest side (hypotenuse) is always c!',
    'graphing': '🧠 **MR. SLOPE**: **M** = **R**ise over **R**un. For y = mx + b: **M** is the slope (how steep), **B** is where you **B**egin (y-intercept). Positive slope = uphill ↗, negative = downhill ↘, zero = flat →, undefined = vertical ↑.',
    'exponents': '🧠 **The Exponent Elevator**: When multiplying same bases, you\'re going UP floors (add exponents). When dividing, you\'re going DOWN (subtract). When raising a power to a power, you\'re taking the EXPRESS elevator (multiply). a⁰ = 1 because you\'re on the ground floor!',
    'inequalities': '🧠 **The Hungry Alligator**: The inequality sign < or > is a hungry alligator that always eats the BIGGER number. When you multiply or divide by negative, the alligator gets scared and FLIPS around! Always test your answer on a number line.',
    'systems of equations': '🧠 **The Intersection Story**: Two equations = two roads. The solution is where they CROSS. Substitution = "take a detour through one road." Elimination = "cancel out traffic." If lines are parallel = no solution. If same line = infinite solutions!',
    'fractions': '🧠 **The Pizza Fraction**: Numerator = how many slices you HAVE. Denominator = how many slices the pizza was CUT into. Adding fractions? You need the SAME size slices (common denominator). Multiplying? Just multiply straight across — it\'s like taking a fraction OF a fraction!',
  };

  for (const [key, value] of Object.entries(aids)) {
    if (topic.includes(key)) return value;
  }

  return '🧠 **General Memory Tip**: Connect math concepts to real-world objects and stories. The more vivid the mental image, the easier it is to recall. Practice explaining concepts out loud — teaching is the best way to learn!';
}

// ========================
// REAL-WORLD EXAMPLE GENERATOR
// ========================
function generateRealWorldExample(topic: string, _problem: string): SolutionEnhancement['realWorldExample'] {
  const examples: Record<string, SolutionEnhancement['realWorldExample']> = {
    'logarithms': {
      scenario: '🌍 Earthquake Magnitude (Richter Scale)',
      explanation: 'The Richter scale is logarithmic! An earthquake of magnitude 6 is 10 times more powerful than magnitude 5, and 100 times more powerful than magnitude 4. Each whole number increase represents a 10× increase in amplitude.',
      connection: 'When you calculate log₁₀(1000) = 3, you\'re essentially asking: "How many times do I multiply 10 by itself to get 1000?" This is exactly how the Richter scale works — a magnitude 3 earthquake has waves 10³ = 1000 times the baseline measurement.',
    },
    'calculus - derivatives': {
      scenario: '🚗 Car Speed & Acceleration',
      explanation: 'If your position while driving is given by s(t) = 3t² + 2t (meters), the derivative s\'(t) = 6t + 2 gives your velocity at any moment. The second derivative s\'\'(t) = 6 gives your constant acceleration.',
      connection: 'This is exactly what your car\'s speedometer does — it computes the derivative of your position in real-time. Engineers use derivatives to design safe roads, optimize fuel efficiency, and program self-driving cars.',
    },
    'calculus - integrals': {
      scenario: '💧 Water Tank Filling',
      explanation: 'If water flows into a tank at a rate of r(t) = 2t + 3 liters per minute, the total water after 5 minutes is ∫₀⁵ (2t + 3) dt = [t² + 3t]₀⁵ = 25 + 15 = 40 liters.',
      connection: 'This is how utility companies calculate your water usage, how pharmacists determine drug dosage over time, and how economists calculate total revenue from a rate of sales. Integration turns rates into totals.',
    },
    'trigonometry': {
      scenario: '🏗️ Building Height Measurement',
      explanation: 'You stand 50 meters from a building and measure the angle to the top as 35°. Using tan(35°) = height/50, the building height = 50 × tan(35°) ≈ 50 × 0.7002 ≈ 35 meters tall!',
      connection: 'Surveyors, architects, and construction workers use trigonometry every day. GPS satellites use trig to pinpoint your location. Video games use trig for 3D rendering. Pilots use it for navigation. Your phone\'s screen rotation uses trig sensors!',
    },
    'algebra - linear equations': {
      scenario: '📱 Phone Plan Comparison',
      explanation: 'Plan A costs $30/month + $0.10/text. Plan B costs $50/month + $0.05/text. When are they equal? 30 + 0.10x = 50 + 0.05x → 0.05x = 20 → x = 400 texts. If you send more than 400 texts, Plan B is cheaper!',
      connection: 'Linear equations model countless real situations: break-even analysis in business, comparing loan options, predicting costs, calculating travel time, and budgeting. Every time you compare two options with different rates, you\'re solving a linear equation.',
    },
    'algebra - quadratic equations': {
      scenario: '🏀 Basketball Shot Trajectory',
      explanation: 'When you throw a basketball, its height follows h(t) = -4.9t² + 8t + 2 (meters). To find when it hits the ground: -4.9t² + 8t + 2 = 0. Using the quadratic formula: t ≈ 1.85 seconds. The ball reaches max height at t = -b/(2a) ≈ 0.82 seconds.',
      connection: 'Quadratic equations model ALL projectile motion — sports, fireworks, water fountains, satellite orbits. They\'re used in business for profit maximization, in engineering for bridge design, and in economics for supply-demand curves.',
    },
    'percentages': {
      scenario: '🛍️ Shopping Sale + Tax',
      explanation: 'A $120 jacket is 30% off, then 8% sales tax is added. Sale price: $120 × 0.70 = $84. With tax: $84 × 1.08 = $90.72. Total savings: $120 - $90.72 = $29.28 (24.4% off original).',
      connection: 'Percentages are everywhere: interest rates on loans, investment returns, tax calculations, tip at restaurants, battery percentage, test scores, population growth, inflation rates. Understanding percentages is essential for financial literacy.',
    },
    'geometry': {
      scenario: '🍕 Pizza Size Comparison',
      explanation: 'Is two 12-inch pizzas more than one 18-inch pizza? Area of 12" = π(6)² ≈ 113 in² each, so two = 226 in². Area of 18" = π(9)² ≈ 254 in². One 18-inch pizza gives you MORE pizza! The larger radius has a squared effect.',
      connection: 'Geometry is used in architecture (building design), art (perspective), sports (field dimensions), packaging (minimizing material), GPS (triangulation), and even cooking (scaling recipes). Understanding area and volume saves money and solves real problems.',
    },
    'graphing': {
      scenario: '📈 Stock Market Analysis',
      explanation: 'Stock prices over time form graphs that analysts study. An upward-sloping line means growth, a parabola might indicate a bubble, and exponential curves show compound growth. Moving averages smooth out daily fluctuations to reveal trends.',
      connection: 'Graphs are the universal language of data. Weather forecasts, heart rate monitors, fitness trackers, economic indicators, social media analytics — everything is graphed. Being able to read and create graphs is one of the most practical math skills.',
    },
    'inequalities': {
      scenario: '🎢 Theme Park Height Requirements',
      explanation: 'A roller coaster requires riders to be at least 48 inches tall but no more than 78 inches: 48 ≤ h ≤ 78. A child who is 45 inches needs to wait. Someone who is 80 inches is too tall for safety. Inequalities define the safe range.',
      connection: 'Inequalities model real-world constraints: budget limits (spend ≤ income), speed limits (speed ≤ 65), temperature ranges, age requirements, capacity limits, and quality control tolerances in manufacturing.',
    },
    'systems of equations': {
      scenario: '🍔 Restaurant Order Optimization',
      explanation: 'A burger costs $8 and fries cost $3. You buy 5 items for $28 total. Let b = burgers, f = fries. b + f = 5 and 8b + 3f = 28. Solving: b = 2.6... Hmm, let\'s say b + f = 5, 8b + 3f = 30. Then b = 3, f = 2. You bought 3 burgers and 2 fries!',
      connection: 'Systems of equations solve resource allocation problems: mixing chemicals, optimizing production schedules, portfolio management, nutrition planning, and logistics. Airlines use them to schedule flights and crews efficiently.',
    },
    'exponents': {
      scenario: '🦠 Bacterial Growth',
      explanation: 'A bacteria colony doubles every hour. Starting with 100 bacteria: after 1 hour = 100 × 2¹ = 200, after 3 hours = 100 × 2³ = 800, after 10 hours = 100 × 2¹⁰ = 102,400! Exponential growth is incredibly fast.',
      connection: 'Exponential models describe: compound interest (your savings grow exponentially), viral spread, population growth, radioactive decay, computer processing power (Moore\'s Law), and sound intensity (decibels). Understanding exponents helps you make better financial decisions.',
    },
    'fractions': {
      scenario: '👨‍🍳 Recipe Scaling',
      explanation: 'A recipe serves 4 but you need to serve 6. Multiply all ingredients by 6/4 = 3/2. If the recipe calls for 2/3 cup of sugar, you need (2/3) × (3/2) = 1 cup. If it needs 3/4 teaspoon of salt, you need (3/4) × (3/2) = 9/8 = 1⅛ teaspoons.',
      connection: 'Fractions are used in cooking, construction (measuring lumber), sewing (pattern adjustments), medicine (dosage calculations), and music (note durations: half note, quarter note, eighth note). Mastering fractions makes everyday tasks easier.',
    },
    'radicals': {
      scenario: '📐 TV Screen Diagonal',
      explanation: 'A TV is 40 inches wide and 22.5 inches tall. The diagonal (screen size) = √(40² + 22.5²) = √(1600 + 506.25) = √2106.25 ≈ 45.9 inches. That\'s a "46-inch TV"!',
      connection: 'Radicals appear in the Pythagorean theorem (construction, navigation), standard deviation (statistics), quadratic formula (engineering), distance formula (GPS), and physics (velocity calculations). They\'re essential for any measurement involving diagonals.',
    },
    'statistics': {
      scenario: '📊 Test Score Analysis',
      explanation: 'In a class of 30 students, test scores have mean = 75, median = 78, mode = 82. The median being higher than the mean suggests a few low scores pulled the average down. Most students scored around 82 (the mode).',
      connection: 'Statistics drive decisions in medicine (drug effectiveness), business (market research), sports (player performance), politics (polling), science (experiment results), and everyday life (product reviews, weather forecasts).',
    },
    'combinatorics': {
      scenario: '🔐 Password Security',
      explanation: 'A 4-digit PIN has 10⁴ = 10,000 combinations. An 8-character password using uppercase, lowercase, and digits has 62⁸ ≈ 218 TRILLION combinations. Each extra character multiplies security exponentially!',
      connection: 'Combinatorics is used in cryptography, lottery odds, scheduling, seating arrangements, genetics (gene combinations), and computer science (algorithm complexity). It helps you understand probability and make informed decisions.',
    },
  };

  for (const [key, value] of Object.entries(examples)) {
    if (topic.includes(key)) return value;
  }

  return {
    scenario: '🌍 Real-World Connection',
    explanation: 'Mathematics is the language of the universe. Every concept you learn has practical applications in science, technology, engineering, finance, and everyday decision-making.',
    connection: 'The problem you just solved builds foundational skills used in fields ranging from computer programming to architecture, from data science to music theory. Keep practicing — each problem makes you better at logical thinking!',
  };
}

// ========================
// RECOMMENDATIONS GENERATOR
// ========================
function generateRecommendations(topic: string): LearningResource[] {
  const recs: Record<string, LearningResource[]> = {
    'logarithms': [
      { type: 'youtube', title: 'Khan Academy - Logarithms', url: 'https://www.youtube.com/watch?v=ElOO_jUqCgQ', description: 'Complete introduction to logarithms with examples', icon: '▶️' },
      { type: 'youtube', title: 'The Organic Chemistry Tutor - Log Properties', url: 'https://www.youtube.com/results?search_query=logarithm+properties+explained', description: 'Detailed walkthrough of all logarithm properties', icon: '▶️' },
      { type: 'website', title: 'Khan Academy Logarithms Course', url: 'https://www.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:logs', description: 'Interactive lessons and practice problems', icon: '🌐' },
      { type: 'practice', title: 'IXL Logarithm Practice', url: 'https://www.ixl.com/math/algebra-2', description: 'Adaptive practice with instant feedback', icon: '📝' },
    ],
    'calculus - derivatives': [
      { type: 'youtube', title: '3Blue1Brown - Essence of Calculus', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr', description: 'Beautiful visual intuition for derivatives', icon: '▶️' },
      { type: 'youtube', title: 'Professor Leonard - Calculus 1', url: 'https://www.youtube.com/playlist?list=PLF797E961509B4EB5', description: 'Full university-level calculus lectures', icon: '▶️' },
      { type: 'website', title: 'Paul\'s Online Math Notes - Derivatives', url: 'https://tutorial.math.lamar.edu/Classes/CalcI/DerivativesIntro.aspx', description: 'Comprehensive notes with worked examples', icon: '🌐' },
      { type: 'practice', title: 'Symbolab Derivative Practice', url: 'https://www.symbolab.com/solver/derivative-calculator', description: 'Step-by-step derivative solver for practice', icon: '📝' },
    ],
    'calculus - integrals': [
      { type: 'youtube', title: '3Blue1Brown - Integration', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr', description: 'Visual understanding of what integrals really mean', icon: '▶️' },
      { type: 'youtube', title: 'Organic Chemistry Tutor - Integration', url: 'https://www.youtube.com/results?search_query=integration+techniques+calculus', description: 'All integration techniques explained clearly', icon: '▶️' },
      { type: 'website', title: 'Khan Academy - Integrals', url: 'https://www.khanacademy.org/math/calculus-1/cs1-integrals', description: 'Interactive integral lessons', icon: '🌐' },
      { type: 'practice', title: 'Wolfram Alpha - Integral Calculator', url: 'https://www.wolframalpha.com/calculators/integral-calculator', description: 'Check your work with detailed steps', icon: '📝' },
    ],
    'trigonometry': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Trig', url: 'https://www.youtube.com/results?search_query=trigonometry+full+course', description: 'Complete trigonometry course from basics to advanced', icon: '▶️' },
      { type: 'youtube', title: 'NancyPi - Trig Identities', url: 'https://www.youtube.com/results?search_query=nancypi+trigonometry', description: 'Clear explanations of trig identities', icon: '▶️' },
      { type: 'website', title: 'Khan Academy - Trigonometry', url: 'https://www.khanacademy.org/math/trigonometry', description: 'Full trig course with interactive unit circle', icon: '🌐' },
      { type: 'practice', title: 'Desmos Graphing Calculator', url: 'https://www.desmos.com/calculator', description: 'Visualize trig functions interactively', icon: '📝' },
    ],
    'algebra - linear equations': [
      { type: 'youtube', title: 'Khan Academy - Linear Equations', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:solve-equations-inequalities', description: 'Step-by-step equation solving', icon: '▶️' },
      { type: 'youtube', title: 'Math Antics - Algebra Basics', url: 'https://www.youtube.com/results?search_query=math+antics+algebra', description: 'Fun, easy-to-understand algebra basics', icon: '▶️' },
      { type: 'website', title: 'Purplemath - Solving Equations', url: 'https://www.purplemath.com/modules/solvelin.htm', description: 'Clear explanations with examples', icon: '🌐' },
      { type: 'practice', title: 'IXL Linear Equations', url: 'https://www.ixl.com/math/algebra-1', description: 'Practice with increasing difficulty', icon: '📝' },
    ],
    'algebra - quadratic equations': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Quadratics', url: 'https://www.youtube.com/results?search_query=quadratic+equations+all+methods', description: 'All methods: factoring, formula, completing square', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Quadratics', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:quadratic-functions-equations', description: 'Interactive quadratic equation lessons', icon: '▶️' },
      { type: 'website', title: 'Purplemath - Quadratics', url: 'https://www.purplemath.com/modules/quadform.htm', description: 'Detailed quadratic formula walkthrough', icon: '🌐' },
      { type: 'practice', title: 'Desmos Quadratic Explorer', url: 'https://www.desmos.com/calculator', description: 'Visualize how coefficients affect the parabola', icon: '📝' },
    ],
    'percentages': [
      { type: 'youtube', title: 'Math Antics - Percentages', url: 'https://www.youtube.com/results?search_query=math+antics+percentages', description: 'Easy percentage explanations for all levels', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Percentages', url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/cc-6th-ratios-prop-topic', description: 'Interactive percentage lessons', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Percentages', url: 'https://www.mathsisfun.com/percentage.html', description: 'Simple explanations with interactive examples', icon: '🌐' },
      { type: 'practice', title: 'Percentage Calculator Practice', url: 'https://www.calculatorsoup.com/calculators/math/percentage.php', description: 'Practice with real-world percentage problems', icon: '📝' },
    ],
    'geometry': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Geometry', url: 'https://www.youtube.com/results?search_query=geometry+full+course', description: 'Complete geometry course', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Geometry', url: 'https://www.khanacademy.org/math/geometry', description: 'Full geometry curriculum', icon: '▶️' },
      { type: 'website', title: 'GeoGebra', url: 'https://www.geogebra.org/geometry', description: 'Interactive geometry constructions', icon: '🌐' },
      { type: 'practice', title: 'IXL Geometry', url: 'https://www.ixl.com/math/geometry', description: 'Comprehensive geometry practice', icon: '📝' },
    ],
    'graphing': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Graphing', url: 'https://www.youtube.com/results?search_query=graphing+functions+calculus', description: 'How to graph any function step by step', icon: '▶️' },
      { type: 'youtube', title: '3Blue1Brown - Functions', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr', description: 'Visual understanding of functions', icon: '▶️' },
      { type: 'website', title: 'Desmos Graphing Calculator', url: 'https://www.desmos.com/calculator', description: 'The best free graphing calculator online', icon: '🌐' },
      { type: 'practice', title: 'GeoGebra Function Grapher', url: 'https://www.geogebra.org/graphing', description: 'Interactive function graphing tool', icon: '📝' },
    ],
    'systems of equations': [
      { type: 'youtube', title: 'Khan Academy - Systems', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:systems-of-equations', description: 'Substitution, elimination, and graphing methods', icon: '▶️' },
      { type: 'youtube', title: 'Organic Chemistry Tutor - Systems', url: 'https://www.youtube.com/results?search_query=system+of+equations+all+methods', description: 'All methods explained with examples', icon: '▶️' },
      { type: 'website', title: 'Purplemath - Systems', url: 'https://www.purplemath.com/modules/systlin1.htm', description: 'Clear step-by-step guides', icon: '🌐' },
      { type: 'practice', title: 'Desmos Systems Visualizer', url: 'https://www.desmos.com/calculator', description: 'See where lines intersect visually', icon: '📝' },
    ],
    'exponents': [
      { type: 'youtube', title: 'Math Antics - Exponents', url: 'https://www.youtube.com/results?search_query=math+antics+exponents', description: 'Fun introduction to exponents', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Exponents', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:rational-exponents-radicals', description: 'Complete exponent rules course', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Exponents', url: 'https://www.mathsisfun.com/exponent.html', description: 'Interactive exponent rules', icon: '🌐' },
    ],
    'fractions': [
      { type: 'youtube', title: 'Math Antics - Fractions', url: 'https://www.youtube.com/results?search_query=math+antics+fractions', description: 'Visual fraction explanations', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Fractions', url: 'https://www.khanacademy.org/math/arithmetic/fraction-arithmetic', description: 'Complete fraction arithmetic course', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Fractions', url: 'https://www.mathsisfun.com/fractions.html', description: 'Interactive fraction tools', icon: '🌐' },
    ],
    'radicals': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Radicals', url: 'https://www.youtube.com/results?search_query=simplifying+radicals+explained', description: 'Simplifying radicals step by step', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Radicals', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:rational-exponents-radicals', description: 'Radical expressions and equations', icon: '▶️' },
      { type: 'website', title: 'Purplemath - Radicals', url: 'https://www.purplemath.com/modules/radicals.htm', description: 'Comprehensive radical simplification guide', icon: '🌐' },
    ],
    'statistics': [
      { type: 'youtube', title: 'StatQuest - Statistics', url: 'https://www.youtube.com/c/joshstarmer', description: 'Statistics explained simply and clearly', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', description: 'Full statistics and probability course', icon: '▶️' },
      { type: 'website', title: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', description: 'Interactive statistics lessons', icon: '🌐' },
    ],
    'combinatorics': [
      { type: 'youtube', title: 'Khan Academy - Probability', url: 'https://www.khanacademy.org/math/precalculus/x9e81a4f98389efdf:prob-comb', description: 'Permutations and combinations explained', icon: '▶️' },
      { type: 'youtube', title: 'Organic Chemistry Tutor - Combinatorics', url: 'https://www.youtube.com/results?search_query=combinatorics+permutations+combinations', description: 'Detailed combinatorics problems', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Combinatorics', url: 'https://www.mathsisfun.com/combinatorics/combinations-permutations.html', description: 'Interactive combinatorics tools', icon: '🌐' },
    ],
    'inequalities': [
      { type: 'youtube', title: 'Khan Academy - Inequalities', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:solve-equations-inequalities', description: 'Solving and graphing inequalities', icon: '▶️' },
      { type: 'youtube', title: 'Organic Chemistry Tutor - Inequalities', url: 'https://www.youtube.com/results?search_query=solving+inequalities+algebra', description: 'All types of inequalities explained', icon: '▶️' },
      { type: 'website', title: 'Purplemath - Inequalities', url: 'https://www.purplemath.com/modules/ineqpoly.htm', description: 'Inequality solving techniques', icon: '🌐' },
    ],
    'number theory': [
      { type: 'youtube', title: 'Numberphile', url: 'https://www.youtube.com/c/numberphile', description: 'Fascinating videos about number properties', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Factors', url: 'https://www.khanacademy.org/math/pre-algebra/pre-algebra-factors-multiples', description: 'Factors, multiples, and primes', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Number Theory', url: 'https://www.mathsisfun.com/numbers.html', description: 'Interactive number properties', icon: '🌐' },
    ],
    'complex numbers': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Complex Numbers', url: 'https://www.youtube.com/results?search_query=complex+numbers+algebra', description: 'Complete complex numbers guide', icon: '▶️' },
      { type: 'youtube', title: '3Blue1Brown - Complex Numbers', url: 'https://www.youtube.com/watch?v=T647CGsuOVU', description: 'Visual understanding of complex numbers', icon: '▶️' },
      { type: 'website', title: 'Khan Academy - Complex Numbers', url: 'https://www.khanacademy.org/math/algebra2/x2ec2f6f830c9fb89:complex', description: 'Interactive complex number lessons', icon: '🌐' },
    ],
    'sequences & series': [
      { type: 'youtube', title: 'Organic Chemistry Tutor - Series', url: 'https://www.youtube.com/results?search_query=sequences+and+series+calculus', description: 'Arithmetic and geometric sequences', icon: '▶️' },
      { type: 'youtube', title: 'Khan Academy - Sequences', url: 'https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:sequences', description: 'Complete sequences and series course', icon: '▶️' },
      { type: 'website', title: 'Math is Fun - Sequences', url: 'https://www.mathsisfun.com/numberpatterns.html', description: 'Interactive sequence patterns', icon: '🌐' },
    ],
  };

  for (const [key, value] of Object.entries(recs)) {
    if (topic.includes(key)) return value;
  }

  return [
    { type: 'youtube', title: 'Khan Academy - Math', url: 'https://www.khanacademy.org/math', description: 'Free world-class math education', icon: '▶️' },
    { type: 'youtube', title: '3Blue1Brown', url: 'https://www.youtube.com/c/3blue1brown', description: 'Beautiful math visualizations', icon: '▶️' },
    { type: 'website', title: 'Desmos Calculator', url: 'https://www.desmos.com/calculator', description: 'Free graphing calculator', icon: '🌐' },
    { type: 'practice', title: 'Wolfram Alpha', url: 'https://www.wolframalpha.com', description: 'Computational knowledge engine', icon: '📝' },
  ];
}

// ========================
// SIMILAR PROBLEMS GENERATOR
// ========================
function generateSimilarProblems(topic: string, _problem: string): string[] {
  const problems: Record<string, string[]> = {
    'logarithms': [
      'Evaluate log₂(32)',
      'Solve log₃(x) = 4',
      'Simplify log(1000) + log(0.01)',
      'If log₅(x) = 2, what is x?',
      'Expand log(a²b/c³)',
    ],
    'calculus - derivatives': [
      'Find the derivative of 5x⁴ - 3x² + 7',
      'Differentiate sin(x) · cos(x)',
      'Find d/dx[e^(2x)]',
      'What is the derivative of ln(x² + 1)?',
      'Find the slope of y = x³ at x = 2',
    ],
    'calculus - integrals': [
      'Evaluate ∫(3x² + 2x) dx',
      'Find ∫sin(x) dx from 0 to π',
      'Integrate 1/x dx',
      'Evaluate ∫(2x + 1)³ dx',
      'Find the area under y = x² from 0 to 3',
    ],
    'trigonometry': [
      'Evaluate cos(π/3)',
      'Find sin(150°)',
      'Solve tan(x) = 1 for 0 ≤ x ≤ 2π',
      'Simplify sin²(x) + cos²(x)',
      'Find all solutions of 2sin(x) = 1',
    ],
    'algebra - linear equations': [
      'Solve 5x - 3 = 22',
      'Solve 3(x + 2) = 2(x - 1)',
      'Solve (2x + 1)/3 = 5',
      'Find x: 7x + 4 = 3x - 8',
      'Solve 0.5x + 2.3 = 4.8',
    ],
    'algebra - quadratic equations': [
      'Solve x² - 5x + 6 = 0',
      'Solve 2x² + 3x - 2 = 0',
      'Solve x² = 49',
      'Solve x² + 6x + 9 = 0',
      'Find the roots of 3x² - 12 = 0',
    ],
    'percentages': [
      'What is 25% of 360?',
      '15 is what percent of 60?',
      'A $80 item is 20% off. What\'s the sale price?',
      'Increase 200 by 15%',
      'What percent of 500 is 75?',
    ],
    'geometry': [
      'Find the area of a circle with radius 7',
      'Find the circumference of a circle with diameter 10',
      'Find the area of a triangle with base 8 and height 5',
      'Find the volume of a sphere with radius 3',
      'Find the perimeter of a rectangle with sides 6 and 4',
    ],
    'graphing': [
      'Graph y = 2x + 3',
      'Graph y = x² - 4',
      'Graph y = sin(x)',
      'Graph y = 1/x',
      'Graph y = 2ˣ',
    ],
    'inequalities': [
      'Solve 2x + 3 > 7',
      'Solve -3x + 5 ≤ 14',
      'Solve |x - 3| < 5',
      'Solve x² - 4 > 0',
      'Solve 5 ≤ 2x + 1 < 13',
    ],
    'systems of equations': [
      'Solve: x + y = 10, 2x - y = 5',
      'Solve: 3x + 2y = 12, x - y = 1',
      'Solve: 2x + 3y = 7, 4x - y = 5',
      'Solve: x + y = 8, x - y = 2',
      'Solve: 5x + 2y = 16, 3x - 4y = -2',
    ],
    'exponents': [
      'Simplify 2³ × 2⁴',
      'Simplify (3²)³',
      'Simplify 5⁰ + 5¹',
      'Simplify x⁵ / x²',
      'Simplify (2x³)²',
    ],
    'fractions': [
      'Add 2/3 + 1/4',
      'Multiply 3/5 × 2/7',
      'Divide 4/9 ÷ 2/3',
      'Simplify 12/18',
      'Subtract 5/6 - 1/3',
    ],
    'radicals': [
      'Simplify √72',
      'Simplify √50 + √18',
      'Rationalize 3/√5',
      'Simplify ∛27',
      'Simplify √(x⁴)',
    ],
    'statistics': [
      'Find the mean of: 4, 8, 6, 5, 3, 7, 9',
      'Find the median of: 12, 5, 8, 3, 15, 7, 10',
      'Find the mode of: 2, 3, 3, 5, 7, 3, 8',
      'Find the range of: 15, 22, 8, 31, 19',
      'Find the mean of: 10, 20, 30, 40, 50',
    ],
    'combinatorics': [
      'How many ways to arrange 5 books on a shelf?',
      'How many ways to choose 3 from 10?',
      'How many 4-digit PINs are possible?',
      'How many ways to arrange the letters in "MATH"?',
      'C(8,3) = ?',
    ],
  };

  for (const [key, value] of Object.entries(problems)) {
    if (topic.includes(key)) return value;
  }

  return [
    'Try a similar problem with different numbers',
    'Practice the same concept with a harder variation',
    'Apply this concept to a word problem',
    'Teach this concept to someone else',
  ];
}
