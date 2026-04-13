export interface HandwrittenLine {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  isMath: boolean;
  isResult: boolean;
  isHeading: boolean;
}

export function generateHandwrittenContent(solution: {
  problem: string;
  steps: { step: number; description: string; expression: string; result: string; explanation: string }[];
  finalAnswer: string;
}): HandwrittenLine[] {
  const lines: HandwrittenLine[] = [];
  let y = 40;

  // Title
  lines.push({
    text: `Solve: ${solution.problem}`,
    x: 20,
    y: y,
    fontSize: 28,
    isMath: false,
    isResult: false,
    isHeading: true,
  });
  y += 45;

  // Divider
  y += 5;

  // Steps
  solution.steps.forEach((step) => {
    // Step heading
    lines.push({
      text: `Step ${step.step}: ${step.description}`,
      x: 20,
      y: y,
      fontSize: 22,
      isMath: false,
      isResult: false,
      isHeading: false,
    });
    y += 32;

    // Expression
    lines.push({
      text: `  ${step.expression}`,
      x: 20,
      y: y,
      fontSize: 24,
      isMath: true,
      isResult: false,
      isHeading: false,
    });
    y += 34;

    // Result if exists
    if (step.result) {
      lines.push({
        text: `  = ${step.result}`,
        x: 20,
        y: y,
        fontSize: 24,
        isMath: true,
        isResult: true,
        isHeading: false,
      });
      y += 34;
    }

    // Explanation
    lines.push({
      text: `  ${step.explanation}`,
      x: 20,
      y: y,
      fontSize: 18,
      isMath: false,
      isResult: false,
      isHeading: false,
    });
    y += 28;

    // Small gap between steps
    y += 10;
  });

  // Final answer box
  y += 10;
  lines.push({
    text: `✓ Answer: ${solution.finalAnswer}`,
    x: 20,
    y: y,
    fontSize: 26,
    isMath: true,
    isResult: true,
    isHeading: false,
  });
  y += 40;

  return lines;
}

export function drawHandwrittenSolution(
  canvas: HTMLCanvasElement,
  lines: HandwrittenLine[],
  _color: string = '#1a1a2e',
  paperColor: string = '#fef9ef',
  lineColor: string = '#d4d4d4'
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.width / dpr;
  const height = Math.max(canvas.height / dpr, lines.length * 35 + 100);

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);

  // Paper background
  ctx.fillStyle = paperColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper texture
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.02})`;
    ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
  }

  // Notebook lines
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 0.5;
  for (let ly = 35; ly < height; ly += 28) {
    ctx.beginPath();
    ctx.moveTo(10, ly);
    ctx.lineTo(width - 10, ly);
    ctx.stroke();
  }

  // Red margin line
  ctx.strokeStyle = '#e8a0a0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(50, 0);
  ctx.lineTo(50, height);
  ctx.stroke();

  // Draw text with handwritten effect
  ctx.textBaseline = 'top';
  lines.forEach((line) => {
    if (line.isHeading) {
      ctx.font = `bold ${line.fontSize}px Caveat, cursive`;
      ctx.fillStyle = '#1a1a2e';
    } else if (line.isResult) {
      ctx.font = `bold ${line.fontSize}px Caveat, cursive`;
      ctx.fillStyle = '#2563eb';
    } else if (line.isMath) {
      ctx.font = `${line.fontSize}px Caveat, cursive`;
      ctx.fillStyle = '#1e3a5f';
    } else {
      ctx.font = `${line.fontSize}px Caveat, cursive`;
      ctx.fillStyle = '#4a4a6a';
    }

    // Add slight randomness for handwritten feel
    const jitterX = (Math.random() - 0.5) * 1.5;
    const jitterY = (Math.random() - 0.5) * 1;
    const jitterRotation = (Math.random() - 0.5) * 0.02;

    ctx.save();
    ctx.translate(line.x + jitterX, line.y + jitterY);
    ctx.rotate(jitterRotation);
    ctx.fillText(line.text, 0, 0);
    ctx.restore();
  });
}
