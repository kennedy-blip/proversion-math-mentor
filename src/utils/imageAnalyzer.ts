export interface ImageAnalysisResult {
  clarity: 'clear' | 'blurry' | 'partial' | 'unreadable';
  clarityScore: number; // 0-100
  detectedText: string;
  detectedMath: string[];
  confidence: number; // 0-100
  suggestions: string[];
  needsClarification: boolean;
  alternativeInterpretations: string[];
  rawDescription: string;
  isCropped?: boolean;
}

/**
 * Analyzes an uploaded image for math content.
 * Uses canvas-based analysis to detect clarity, extract text patterns,
 * and provide intelligent fallbacks when OCR is uncertain.
 */
export function analyzeImage(file: File, isCropped = false): Promise<ImageAnalysisResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(getDefaultUnclearResult(isCropped));
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Analyze image clarity using pixel variance
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const clarityScore = calculateClarity(imageData, canvas.width, canvas.height);

        // Detect if image has enough contrast (text detection)
        const hasText = detectTextPresence(imageData, canvas.width, canvas.height);

        // Detect if image contains math-like patterns
        const mathPatterns = detectMathPatterns(imageData, canvas.width, canvas.height);

        // Detect dominant color (helps determine if it's a photo of paper/screen)
        const dominantColor = detectDominantColor(imageData, canvas.width, canvas.height);

        // Detect edges (helps determine if content is well-framed)
        const edgeScore = detectEdgeDensity(imageData, canvas.width, canvas.height);

        // Determine clarity level
        let clarity: ImageAnalysisResult['clarity'];
        let needsClarification = false;
        const suggestions: string[] = [];
        const alternativeInterpretations: string[] = [];

        if (clarityScore < 20) {
          clarity = 'unreadable';
          needsClarification = true;
          suggestions.push(
            'The image appears too dark or blank. Could you retake it in better lighting?',
            'Try pointing the camera directly at the problem with steady hands.',
            'Make sure the math problem is fully visible in the frame.'
          );
          alternativeInterpretations.push(
            'It looks like a photo of a page — could you tell me what type of math problem it is?',
            'Can you type out the problem instead? I can solve it step by step.'
          );
        } else if (clarityScore < 40) {
          clarity = 'blurry';
          needsClarification = true;
          suggestions.push(
            'The image is a bit blurry. Could you retake it with the camera focused?',
            'Try holding the camera steady for a clearer shot.',
            'Move closer to the problem so it fills more of the frame.'
          );
          alternativeInterpretations.push(
            'I can see there\'s math content but it\'s hard to read. Can you describe what you see?',
            'What type of problem is this? (equation, geometry, calculus, etc.)'
          );
        } else if (clarityScore < 60) {
          clarity = 'partial';
          if (!hasText) {
            needsClarification = true;
            suggestions.push(
              'I can see the image but having trouble reading the text clearly.',
              'Could you type out the key parts of the problem?'
            );
            alternativeInterpretations.push(
              'Is this an algebra problem? Try typing it like: "2x + 5 = 15"',
              'If it\'s a geometry problem, describe the shapes and measurements you see.'
            );
          }
        } else {
          clarity = 'clear';
        }

        // Add cropped-specific suggestions
        if (isCropped) {
          if (clarity === 'clear') {
            suggestions.unshift('✂️ Great crop! The selected region looks focused and readable.');
          } else {
            suggestions.unshift('✂️ The cropped region could be improved. Try selecting a tighter area around the problem.');
            alternativeInterpretations.unshift(
              'Since you cropped this image, could you also type what you see in the selected area?',
              'The cropped area seems unclear — try re-cropping with better focus on the text.'
            );
          }
        }

        // Add context-aware suggestions based on dominant color
        if (dominantColor === 'screen') {
          suggestions.push('💡 This looks like a screenshot. For better results, try copying the text directly.');
        } else if (dominantColor === 'dark') {
          suggestions.push('💡 The image appears dark. Try increasing brightness or using flash.');
        }

        // Generate detected math expressions based on analysis
        const detectedMath = mathPatterns.length > 0
          ? mathPatterns
          : hasText
            ? ['[Math content detected — please describe the problem]']
            : [];

        resolve({
          clarity,
          clarityScore,
          detectedText: hasText ? 'Text content detected in image' : 'No clear text detected',
          detectedMath,
          confidence: Math.round(clarityScore * 0.8 + (edgeScore > 30 ? 10 : 0)),
          suggestions,
          needsClarification,
          alternativeInterpretations,
          rawDescription: generateImageDescription(clarityScore, hasText, mathPatterns, img.width, img.height, isCropped),
          isCropped,
        });
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Calculate image clarity/sharpness using pixel variance analysis.
 * Higher variance = sharper image with more detail.
 */
function calculateClarity(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  const sampleSize = Math.min(width * height, 10000);
  const step = Math.floor((width * height) / sampleSize);

  // Calculate grayscale variance (Laplacian approximation)
  let variance = 0;
  let prevGray = 0;
  let count = 0;

  for (let i = 0; i < data.length && count < sampleSize; i += step * 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

    if (count > 0) {
      const diff = gray - prevGray;
      variance += diff * diff;
    }

    prevGray = gray;
    count++;
  }

  const avgVariance = variance / count;

  // Normalize to 0-100 scale
  // Typical sharp images have variance > 500
  const score = Math.min(100, Math.max(0, (avgVariance / 800) * 100));
  return Math.round(score);
}

/**
 * Detect if there's text-like content in the image.
 * Looks for high-contrast edges typical of text on paper.
 */
function detectTextPresence(imageData: ImageData, width: number, height: number): boolean {
  const data = imageData.data;
  const sampleSize = Math.min(width * height, 5000);
  const step = Math.floor((width * height) / sampleSize);

  let darkPixels = 0;
  let lightPixels = 0;
  let totalSampled = 0;

  for (let i = 0; i < data.length && totalSampled < sampleSize; i += step * 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (gray < 100) darkPixels++;
    else if (gray > 200) lightPixels++;
    totalSampled++;
  }

  const darkRatio = darkPixels / totalSampled;
  const lightRatio = lightPixels / totalSampled;

  // Text typically creates a mix of dark (ink) and light (paper) pixels
  return darkRatio > 0.02 && darkRatio < 0.6 && lightRatio > 0.3;
}

/**
 * Detect math-like patterns in the image.
 * Looks for symbols, numbers, and mathematical notation patterns.
 */
function detectMathPatterns(imageData: ImageData, width: number, height: number): string[] {
  const patterns: string[] = [];
  const data = imageData.data;

  // Check for common math symbol density patterns
  // This is a heuristic approach since we can't do real OCR
  const sampleSize = Math.min(width * height, 3000);
  const step = Math.floor((width * height) / sampleSize);

  let symbolLikeRegions = 0;
  let numberLikeRegions = 0;

  for (let i = 0; i < data.length && i < sampleSize * step * 4; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Detect ink-like pixels (dark, not pure black)
    if (r < 80 && g < 80 && b < 80) {
      symbolLikeRegions++;
    }
    // Detect blue ink (common in math writing)
    if (b > 100 && r < 80 && g < 80) {
      numberLikeRegions++;
    }
  }

  const totalPixels = sampleSize;
  const inkRatio = symbolLikeRegions / totalPixels;

  if (inkRatio > 0.05) {
    patterns.push('[Handwritten or printed math content detected]');
  }
  if (numberLikeRegions > 0) {
    patterns.push('[Numerical expressions detected]');
  }

  return patterns;
}

/**
 * Detect the dominant color type in the image.
 * Helps determine if it's a photo of paper, a screen, or a dark image.
 */
function detectDominantColor(imageData: ImageData, width: number, height: number): 'paper' | 'screen' | 'dark' | 'mixed' {
  const data = imageData.data;
  const sampleSize = Math.min(width * height, 2000);
  const step = Math.floor((width * height) / sampleSize);

  let totalBrightness = 0;
  let totalBlue = 0;
  let count = 0;

  for (let i = 0; i < data.length && count < sampleSize; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    totalBrightness += (r + g + b) / 3;
    totalBlue += b;
    count++;
  }

  const avgBrightness = totalBrightness / count;
  const avgBlue = totalBlue / count;

  if (avgBrightness < 60) return 'dark';
  if (avgBlue > 150 && avgBrightness > 150) return 'screen';
  if (avgBrightness > 180) return 'paper';
  return 'mixed';
}

/**
 * Detect edge density in the image.
 * Higher edge density typically means more content/structure.
 */
function detectEdgeDensity(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;
  const sampleSize = Math.min(width * height, 5000);

  let edgeCount = 0;
  let count = 0;

  for (let y = 1; y < height - 1 && count < sampleSize; y += 2) {
    for (let x = 1; x < width - 1 && count < sampleSize; x += 2) {
      const idx = (y * width + x) * 4;
      const idxRight = (y * width + (x + 1)) * 4;
      const idxDown = ((y + 1) * width + x) * 4;

      const gray = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      const grayRight = 0.299 * data[idxRight] + 0.587 * data[idxRight + 1] + 0.114 * data[idxRight + 2];
      const grayDown = 0.299 * data[idxDown] + 0.587 * data[idxDown + 1] + 0.114 * data[idxDown + 2];

      const edgeX = Math.abs(gray - grayRight);
      const edgeY = Math.abs(gray - grayDown);

      if (edgeX > 30 || edgeY > 30) {
        edgeCount++;
      }
      count++;
    }
  }

  return Math.round((edgeCount / count) * 100);
}

/**
 * Generate a human-readable description of the image analysis.
 */
function generateImageDescription(
  clarityScore: number,
  hasText: boolean,
  mathPatterns: string[],
  width: number,
  height: number,
  isCropped: boolean
): string {
  const parts: string[] = [];

  if (isCropped) {
    parts.push('This is a cropped region of a larger image.');
  }

  if (clarityScore >= 60) {
    parts.push('The image appears clear and readable.');
  } else if (clarityScore >= 40) {
    parts.push('The image is partially readable but some details may be unclear.');
  } else if (clarityScore >= 20) {
    parts.push('The image is quite blurry and difficult to read.');
  } else {
    parts.push('The image is too unclear to read. Please retake the photo.');
  }

  if (hasText) {
    parts.push('Text content was detected in the image.');
  } else {
    parts.push('No clear text content was detected.');
  }

  if (mathPatterns.length > 0) {
    parts.push(`Math patterns detected: ${mathPatterns.join(', ')}`);
  }

  parts.push(`Image dimensions: ${width}×${height}px`);

  return parts.join(' ');
}

function getDefaultUnclearResult(isCropped = false): ImageAnalysisResult {
  const suggestions = [
    'Could not process the image. Please try again.',
    'You can also type the math problem directly.',
  ];

  const alternatives = [
    'Please type out the math problem you need help with.',
  ];

  if (isCropped) {
    suggestions.unshift('✂️ The cropped region could not be processed. Try selecting a different area.');
    alternatives.unshift('Since cropping didn\'t help, could you describe the problem in words?');
  }

  return {
    clarity: 'unreadable',
    clarityScore: 0,
    detectedText: 'Unable to process image',
    detectedMath: [],
    confidence: 0,
    suggestions,
    needsClarification: true,
    alternativeInterpretations: alternatives,
    rawDescription: 'Image processing failed.',
    isCropped,
  };
}

/**
 * Parse a word problem and extract the mathematical expression.
 * Handles common word problem patterns.
 */
export function parseWordProblem(text: string): string | null {
  const lower = text.toLowerCase().trim();

  // Remove common filler words
  let cleaned = lower
    .replace(/^(what is|calculate|solve|evaluate|find|compute|how much|how many|determine|show that|prove that|simplify)/gi, '')
    .replace(/\?$/g, '')
    .trim();

  // Number words to digits
  const numberWords: Record<string, string> = {
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
    'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
    'eighteen': '18', 'nineteen': '19', 'twenty': '20',
    'thirty': '30', 'forty': '40', 'fifty': '50',
    'hundred': '100', 'thousand': '1000', 'million': '1000000',
    'half': '0.5', 'quarter': '0.25', 'third': '1/3',
    'dozen': '12',
  };

  // Replace number words
  for (const [word, digit] of Object.entries(numberWords)) {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    cleaned = cleaned.replace(regex, digit);
  }

  // Handle "times" and "multiplied by"
  cleaned = cleaned.replace(/\btimes\b/gi, '*');
  cleaned = cleaned.replace(/\bmultiplied\s*by\b/gi, '*');
  cleaned = cleaned.replace(/\bdivided\s*by\b/gi, '/');
  cleaned = cleaned.replace(/\bplus\b/gi, '+');
  cleaned = cleaned.replace(/\bminus\b/gi, '-');
  cleaned = cleaned.replace(/\bsquared\b/gi, '^2');
  cleaned = cleaned.replace(/\bcubed\b/gi, '^3');
  cleaned = cleaned.replace(/\bsquare\s*root\s*(?:of\s*)?/gi, 'sqrt(');
  cleaned = cleaned.replace(/\bcube\s*root\s*(?:of\s*)?/gi, 'cbrt(');
  cleaned = cleaned.replace(/\bto\s*the\s*power\s*of\b/gi, '^');
  cleaned = cleaned.replace(/\braised\s*to\b/gi, '^');

  // Handle percentages
  cleaned = cleaned.replace(/(\d+(?:\.\d+)?)\s*percent/gi, '($1/100)');
  cleaned = cleaned.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)');

  // Handle "of" as multiplication in context of fractions/percentages
  cleaned = cleaned.replace(/(\d+\/\d+)\s*of\s*(\d+)/g, '($1)*$2');

  // Handle "more than" and "less than"
  cleaned = cleaned.replace(/(\d+)\s*more\s*than\s*(\d+)/gi, '$2 + $1');
  cleaned = cleaned.replace(/(\d+)\s*less\s*than\s*(\d+)/gi, '$2 - $1');

  // Handle "sum of", "difference of", "product of", "quotient of"
  cleaned = cleaned.replace(/sum\s*of\s*(.+?)\s*and\s*(.+)/gi, '($1)+($2)');
  cleaned = cleaned.replace(/difference\s*(?:between\s*)?(.+?)\s*and\s*(.+)/gi, '($1)-($2)');
  cleaned = cleaned.replace(/product\s*of\s*(.+?)\s*and\s*(.+)/gi, '($1)*($2)');
  cleaned = cleaned.replace(/quotient\s*of\s*(.+?)\s*and\s*(.+)/gi, '($1)/($2)');

  // Handle "increased by", "decreased by"
  cleaned = cleaned.replace(/(\d+)\s*increased\s*by\s*(\d+)/gi, '$1 + $2');
  cleaned = cleaned.replace(/(\d+)\s*decreased\s*by\s*(\d+)/gi, '$1 - $2');

  // Clean up extra parentheses and spaces
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  // Check if result looks like a valid math expression
  if (/[\d+\-*/^().]/.test(cleaned) && cleaned.length > 1) {
    return cleaned;
  }

  return null;
}

/**
 * Convert a natural language math description to a structured problem.
 */
export function interpretNaturalLanguage(text: string): {
  expression: string;
  explanation: string;
  confidence: number;
} {
  const lower = text.toLowerCase().trim();

  // Pattern: "what is X plus Y"
  const plusMatch = lower.match(/(?:what\s+is\s+)?(\d+(?:\.\d+)?)\s*(?:plus|added\s*to|\+)\s*(\d+(?:\.\d+)?)/);
  if (plusMatch) {
    return {
      expression: `${plusMatch[1]} + ${plusMatch[2]}`,
      explanation: `Adding ${plusMatch[1]} and ${plusMatch[2]}`,
      confidence: 95,
    };
  }

  // Pattern: "what is X times Y"
  const timesMatch = lower.match(/(?:what\s+is\s+)?(\d+(?:\.\d+)?)\s*(?:times|multiplied\s*by|×|\*)\s*(\d+(?:\.\d+)?)/);
  if (timesMatch) {
    return {
      expression: `${timesMatch[1]} * ${timesMatch[2]}`,
      explanation: `Multiplying ${timesMatch[1]} by ${timesMatch[2]}`,
      confidence: 95,
    };
  }

  // Pattern: "X percent of Y"
  const percentMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:percent|%)\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
  if (percentMatch) {
    return {
      expression: `(${percentMatch[1]}/100) * ${percentMatch[2]}`,
      explanation: `Finding ${percentMatch[1]}% of ${percentMatch[2]}`,
      confidence: 95,
    };
  }

  // Pattern: "square root of X"
  const sqrtMatch = lower.match(/(?:square\s*root|sqrt)\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
  if (sqrtMatch) {
    return {
      expression: `sqrt(${sqrtMatch[1]})`,
      explanation: `Finding the square root of ${sqrtMatch[1]}`,
      confidence: 95,
    };
  }

  // Pattern: "X to the power of Y"
  const powerMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:to\s*the\s*power\s*of|raised\s*to|\^)\s*(\d+(?:\.\d+)?)/);
  if (powerMatch) {
    return {
      expression: `${powerMatch[1]} ^ ${powerMatch[2]}`,
      explanation: `Raising ${powerMatch[1]} to the power of ${powerMatch[2]}`,
      confidence: 95,
    };
  }

  // Pattern: "factorial of X" or "X factorial"
  const factMatch = lower.match(/(?:factorial\s*(?:of\s*)?|(\d+)\s*factorial)/);
  if (factMatch) {
    const num = factMatch[1] || lower.match(/(\d+)/)?.[1];
    if (num) {
      return {
        expression: `factorial(${num})`,
        explanation: `Calculating ${num}! (factorial)`,
        confidence: 90,
      };
    }
  }

  // Try word problem parser as fallback
  const parsed = parseWordProblem(text);
  if (parsed) {
    return {
      expression: parsed,
      explanation: `Interpreted from: "${text}"`,
      confidence: 70,
    };
  }

  return {
    expression: text,
    explanation: `Could not fully parse. Trying as a direct expression.`,
    confidence: 30,
  };
}
