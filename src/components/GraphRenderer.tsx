import React, { useRef, useEffect, useState, useCallback } from 'react';

export interface GraphFunction {
  expression: string;
  color: string;
  label: string;
}

interface GraphRendererProps {
  functions: GraphFunction[];
  xRange?: [number, number];
  yRange?: [number, number];
  title?: string;
  height?: number;
  className?: string;
}

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'];

const GraphRenderer: React.FC<GraphRendererProps> = ({
  functions,
  xRange = [-10, 10],
  yRange = [-10, 10],
  title,
  height = 400,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewXRange, setViewXRange] = useState<[number, number]>(xRange);
  const [viewYRange, setViewYRange] = useState<[number, number]>(yRange);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const evaluateFunction = useCallback((expr: string, x: number): number | null => {
    try {
      const sanitized = expr
        .replace(/\bx\b/g, `(${x})`)
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/abs/g, 'Math.abs')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/log/g, 'Math.log')
        .replace(/exp/g, 'Math.exp')
        .replace(/pi/gi, `(${Math.PI})`)
        .replace(/\be\b/g, `(${Math.E})`)
        .replace(/\^/g, '**')
        .replace(/(\d)(x)/g, '$1*$2')
        .replace(/(x)(\d)/g, '$1*$2')
        .replace(/\)(\()/g, ')*$1')
        .replace(/(\d)\(/g, '$1*(');
      const result = Function(`"use strict"; return (${sanitized})`)();
      if (typeof result === 'number' && isFinite(result) && Math.abs(result) < 1e10) {
        return result;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const canvasHeight = height;

    canvas.width = width * dpr;
    canvas.height = canvasHeight * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${canvasHeight}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const [xMin, xMax] = viewXRange;
    const [yMin, yMax] = viewYRange;

    // Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, canvasHeight);

    const toCanvasX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const toCanvasY = (y: number) => canvasHeight - ((y - yMin) / (yMax - yMin)) * canvasHeight;

    // Grid
    const gridSpacing = getGridSpacing(xMax - xMin);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;

    for (let x = Math.ceil(xMin / gridSpacing) * gridSpacing; x <= xMax; x += gridSpacing) {
      const cx = toCanvasX(x);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, canvasHeight);
      ctx.stroke();
    }

    for (let y = Math.ceil(yMin / gridSpacing) * gridSpacing; y <= yMax; y += gridSpacing) {
      const cy = toCanvasY(y);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.5;

    const axisX = toCanvasY(0);
    if (axisX >= 0 && axisX <= canvasHeight) {
      ctx.beginPath();
      ctx.moveTo(0, axisX);
      ctx.lineTo(width, axisX);
      ctx.stroke();
    }

    const axisY = toCanvasX(0);
    if (axisY >= 0 && axisY <= width) {
      ctx.beginPath();
      ctx.moveTo(axisY, 0);
      ctx.lineTo(axisY, canvasHeight);
      ctx.stroke();
    }

    // Axis labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';

    for (let x = Math.ceil(xMin / gridSpacing) * gridSpacing; x <= xMax; x += gridSpacing) {
      if (Math.abs(x) < gridSpacing * 0.1) continue;
      const cx = toCanvasX(x);
      const labelY = Math.min(Math.max(axisX + 15, 15), canvasHeight - 5);
      ctx.fillText(formatNumber(x), cx, labelY);
    }

    ctx.textAlign = 'right';
    for (let y = Math.ceil(yMin / gridSpacing) * gridSpacing; y <= yMax; y += gridSpacing) {
      if (Math.abs(y) < gridSpacing * 0.1) continue;
      const cy = toCanvasY(y);
      const labelX = Math.min(Math.max(axisY - 8, 30), width - 5);
      ctx.fillText(formatNumber(y), labelX, cy + 4);
    }

    // Origin label
    if (axisX >= 0 && axisX <= canvasHeight && axisY >= 0 && axisY <= width) {
      ctx.textAlign = 'right';
      ctx.fillText('0', axisY - 8, axisX + 15);
    }

    // Plot functions
    functions.forEach((fn, fnIndex) => {
      const color = fn.color || COLORS[fnIndex % COLORS.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();

      let started = false;
      let prevY: number | null = null;
      const step = (xMax - xMin) / (width * 2);

      for (let x = xMin; x <= xMax; x += step) {
        const y = evaluateFunction(fn.expression, x);
        if (y === null) {
          started = false;
          prevY = null;
          continue;
        }

        const cx = toCanvasX(x);
        const cy = toCanvasY(y);

        // Detect discontinuities
        if (prevY !== null && Math.abs(y - prevY) > (yMax - yMin) * 2) {
          started = false;
        }

        if (!started) {
          ctx.moveTo(cx, cy);
          started = true;
        } else {
          ctx.lineTo(cx, cy);
        }
        prevY = y;
      }
      ctx.stroke();

      // Glow effect
      ctx.strokeStyle = color + '30';
      ctx.lineWidth = 6;
      ctx.beginPath();
      started = false;
      prevY = null;
      for (let x = xMin; x <= xMax; x += step) {
        const y = evaluateFunction(fn.expression, x);
        if (y === null) { started = false; prevY = null; continue; }
        const cx = toCanvasX(x);
        const cy = toCanvasY(y);
        if (prevY !== null && Math.abs(y - prevY) > (yMax - yMin) * 2) { started = false; }
        if (!started) { ctx.moveTo(cx, cy); started = true; }
        else { ctx.lineTo(cx, cy); }
        prevY = y;
      }
      ctx.stroke();
    });

    // Mouse crosshair
    if (mousePos) {
      const mx = mousePos.x;
      const my = mousePos.y;

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, canvasHeight);
      ctx.moveTo(0, my);
      ctx.lineTo(width, my);
      ctx.stroke();
      ctx.setLineDash([]);

      // Snap to functions
      const mathX = xMin + (mx / width) * (xMax - xMin);
      functions.forEach((fn, fnIndex) => {
        const y = evaluateFunction(fn.expression, mathX);
        if (y !== null && y >= yMin && y <= yMax) {
          const snapY = toCanvasY(y);
          const color = fn.color || COLORS[fnIndex % COLORS.length];

          ctx.beginPath();
          ctx.arc(mx, snapY, 5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
    }
  }, [functions, viewXRange, viewYRange, mousePos, height, evaluateFunction]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const handleResize = () => draw();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    // drag view tracking
  }, [viewXRange, viewYRange]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      const [xMin, xMax] = viewXRange;
      const [yMin, yMax] = viewYRange;
      const xRange = xMax - xMin;
      const yRange = yMax - yMin;
      const xShift = -(dx / rect.width) * xRange;
      const yShift = (dy / rect.height) * yRange;
      setViewXRange([xMin + xShift, xMax + xShift]);
      setViewYRange([yMin + yShift, yMax + yShift]);
    }
  }, [isDragging, dragStart, viewXRange, viewYRange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
    setMousePos(null);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.1 : 0.9;
    const [xMin, xMax] = viewXRange;
    const [yMin, yMax] = viewYRange;
    const xCenter = (xMin + xMax) / 2;
    const yCenter = (yMin + yMax) / 2;
    const xHalf = ((xMax - xMin) / 2) * factor;
    const yHalf = ((yMax - yMin) / 2) * factor;
    setViewXRange([xCenter - xHalf, xCenter + xHalf]);
    setViewYRange([yCenter - yHalf, yCenter + yHalf]);
    // zoom tracking
  }, [viewXRange, viewYRange]);

  const resetView = useCallback(() => {
    setViewXRange(xRange);
    setViewYRange(yRange);
    // reset zoom
  }, [xRange, yRange]);

  const zoomIn = useCallback(() => {
    const [xMin, xMax] = viewXRange;
    const [yMin, yMax] = viewYRange;
    const xCenter = (xMin + xMax) / 2;
    const yCenter = (yMin + yMax) / 2;
    const xHalf = (xMax - xMin) * 0.4;
    const yHalf = (yMax - yMin) * 0.4;
    setViewXRange([xCenter - xHalf, xCenter + xHalf]);
    setViewYRange([yCenter - yHalf, yCenter + yHalf]);
  }, [viewXRange, viewYRange]);

  const zoomOut = useCallback(() => {
    const [xMin, xMax] = viewXRange;
    const [yMin, yMax] = viewYRange;
    const xCenter = (xMin + xMax) / 2;
    const yCenter = (yMin + yMax) / 2;
    const xHalf = (xMax - xMin) * 0.6;
    const yHalf = (yMax - yMin) * 0.6;
    setViewXRange([xCenter - xHalf, xCenter + xHalf]);
    setViewYRange([yCenter - yHalf, yCenter + yHalf]);
  }, [viewXRange, viewYRange]);

  return (
    <div className={`w-full rounded-xl overflow-hidden border border-brand-500/20 bg-dark-950 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-dark-900/80 border-b border-brand-500/10">
        <div className="flex items-center gap-2 flex-wrap">
          {title && <span className="text-xs font-bold text-white">{title}</span>}
          {functions.map((fn, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-custom"
              style={{ backgroundColor: (fn.color || COLORS[i % COLORS.length]) + '20', color: fn.color || COLORS[i % COLORS.length] }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: fn.color || COLORS[i % COLORS.length] }} />
              {fn.label || fn.expression}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={zoomIn} className="p-1 rounded bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700 transition-all text-xs" title="Zoom In">🔍+</button>
          <button onClick={zoomOut} className="p-1 rounded bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700 transition-all text-xs" title="Zoom Out">🔍−</button>
          <button onClick={resetView} className="p-1 rounded bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700 transition-all text-xs" title="Reset View">↺</button>
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="relative" style={{ height }}>
        <canvas
          ref={canvasRef}
          className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onWheel={handleWheel}
        />

        {/* Coordinate tooltip */}
        {mousePos && !isDragging && (
          <div className="absolute bottom-2 left-2 px-2 py-1 rounded-lg bg-dark-900/90 backdrop-blur-sm border border-brand-500/20 text-[10px] font-mono-custom text-brand-300 pointer-events-none">
            x: {((viewXRange[0] + (mousePos.x / (containerRef.current?.getBoundingClientRect().width || 1)) * (viewXRange[1] - viewXRange[0]))).toFixed(2)}, 
            y: {((viewYRange[1] - (mousePos.y / height) * (viewYRange[1] - viewYRange[0]))).toFixed(2)}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-1.5 bg-dark-900/50 border-t border-brand-500/10 flex items-center justify-between">
        <span className="text-[10px] text-gray-500">
          x: [{viewXRange[0].toFixed(1)}, {viewXRange[1].toFixed(1)}] · y: [{viewYRange[0].toFixed(1)}, {viewYRange[1].toFixed(1)}]
        </span>
        <span className="text-[10px] text-gray-500">Scroll to zoom · Drag to pan</span>
      </div>
    </div>
  );
};

function getGridSpacing(range: number): number {
  const rough = range / 10;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const residual = rough / mag;
  if (residual <= 1.5) return mag;
  if (residual <= 3.5) return 2 * mag;
  if (residual <= 7.5) return 5 * mag;
  return 10 * mag;
}

function formatNumber(n: number): string {
  if (Math.abs(n) >= 1000) return n.toExponential(0);
  if (Math.abs(n) < 0.01 && n !== 0) return n.toExponential(0);
  const s = n.toFixed(2);
  return s.replace(/\.?0+$/, '') || '0';
}

export default GraphRenderer;
