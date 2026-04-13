import React, { useState, useEffect } from 'react';
import { analyzeImage, type ImageAnalysisResult } from '../utils/imageAnalyzer';

interface ImagePreviewProps {
  file: File;
  previewUrl: string;
  isCropped?: boolean;
  onConfirm: (analysis: ImageAnalysisResult) => void;
  onRetake: () => void;
  onCancel: () => void;
  onReCrop?: () => void;
  imageDescription?: string;
  onImageDescriptionChange?: (desc: string) => void;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({
  file,
  previewUrl,
  isCropped = false,
  onConfirm,
  onRetake,
  onCancel,
  onReCrop,
  imageDescription = '',
  onImageDescriptionChange,
}) => {
  const [analysis, setAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const runAnalysis = async () => {
      setAnalyzing(true);
      const result = await analyzeImage(file, isCropped);
      setAnalysis(result);
      setAnalyzing(false);
    };
    runAnalysis();
  }, [file, isCropped]);

  const clarityColor = (score: number) => {
    if (score >= 60) return 'text-green-400';
    if (score >= 40) return 'text-yellow-400';
    if (score >= 20) return 'text-orange-400';
    return 'text-red-400';
  };

  const clarityBarColor = (score: number) => {
    if (score >= 60) return 'bg-green-400';
    if (score >= 40) return 'bg-yellow-400';
    if (score >= 20) return 'bg-orange-400';
    return 'bg-red-400';
  };

  const clarityLabel = (clarity: string) => {
    switch (clarity) {
      case 'clear': return '✅ Clear & Readable';
      case 'partial': return '⚠️ Partially Readable';
      case 'blurry': return '🔍 Blurry';
      case 'unreadable': return '❌ Unreadable';
      default: return '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-900 border border-brand-500/20 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-dark-900/95 backdrop-blur-sm p-4 border-b border-brand-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              📸 Image Preview
            </h3>
            {isCropped && (
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30 flex items-center gap-1">
                ✂️ Cropped
              </span>
            )}
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-surface-700 text-gray-400 hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Image preview */}
          <div className="relative rounded-xl overflow-hidden border border-brand-500/20 bg-dark-950">
            {imageError ? (
              <div className="w-full h-48 flex items-center justify-center bg-dark-950">
                <div className="text-center p-4">
                  <div className="text-3xl mb-2">❌</div>
                  <p className="text-gray-400 text-sm">Failed to load image</p>
                  <p className="text-gray-500 text-xs mt-1">Try capturing again</p>
                </div>
              </div>
            ) : (
              <img
                src={previewUrl}
                alt="Captured math problem"
                className="w-full max-h-64 object-contain"
                onError={() => setImageError(true)}
              />
            )}
            {/* Analyzing overlay */}
            {analyzing && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                <div className="text-center">
                  <div className="w-12 h-12 border-3 border-brand-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" style={{ borderWidth: '3px' }} />
                  <p className="text-brand-300 text-sm font-medium">Analyzing image...</p>
                </div>
              </div>
            )}
            {/* Cropped badge */}
            {isCropped && !analyzing && (
              <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-purple-500/80 text-white text-[10px] font-bold flex items-center gap-1">
                ✂️ Cropped Region
              </div>
            )}
          </div>

          {/* Description input */}
          {onImageDescriptionChange && (
            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-medium flex items-center gap-1.5">
                <span>📝</span>
                Describe what you see (optional but helps accuracy)
              </label>
              <textarea
                value={imageDescription}
                onChange={(e) => onImageDescriptionChange(e.target.value)}
                placeholder="e.g., 'Solve for x: 2x + 5 = 15' or 'Find the derivative of x³ + 2x'"
                className="w-full bg-surface-800 border border-brand-500/20 rounded-xl px-3 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 resize-none text-xs transition-all"
                rows={2}
                style={{ minHeight: '44px' }}
              />
              <p className="text-[10px] text-gray-600">
                💡 Typing the problem alongside the image dramatically improves accuracy
              </p>
            </div>
          )}

          {/* File info */}
          <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
            <span>📄 {file.name}</span>
            <span>•</span>
            <span>{(file.size / 1024).toFixed(1)} KB</span>
            <span>•</span>
            <span>{file.type}</span>
            {isCropped && (
              <>
                <span>•</span>
                <span className="text-purple-400">✂️ Cropped</span>
              </>
            )}
          </div>

          {/* Analysis results */}
          {analysis && !analyzing && (
            <div className="space-y-3 animate-fade-in">
              {/* Clarity meter */}
              <div className="p-3 rounded-xl bg-surface-800/50 border border-surface-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-300">Image Quality</span>
                  <span className={`text-sm font-bold ${clarityColor(analysis.clarityScore)}`}>
                    {clarityLabel(analysis.clarity)}
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${clarityBarColor(analysis.clarityScore)}`}
                    style={{ width: `${analysis.clarityScore}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-gray-500">Poor</span>
                  <span className="text-xs text-gray-500">Excellent</span>
                </div>
              </div>

              {/* Confidence */}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-400">Confidence:</span>
                <span className={`font-bold ${analysis.confidence >= 70 ? 'text-green-400' : analysis.confidence >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {analysis.confidence}%
                </span>
              </div>

              {/* Suggestions when unclear */}
              {analysis.needsClarification && analysis.suggestions.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="text-sm font-medium text-amber-300 mb-2 flex items-center gap-1">
                    ⚠️ Image needs improvement
                  </p>
                  <ul className="space-y-1">
                    {analysis.suggestions.map((s, i) => (
                      <li key={i} className="text-xs text-amber-200/80 flex items-start gap-1.5">
                        <span className="mt-0.5">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Alternative interpretations */}
              {analysis.alternativeInterpretations.length > 0 && (
                <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20">
                  <p className="text-sm font-medium text-brand-300 mb-2 flex items-center gap-1">
                    💡 Alternative approaches
                  </p>
                  <ul className="space-y-1">
                    {analysis.alternativeInterpretations.map((a, i) => (
                      <li key={i} className="text-xs text-brand-200/80 flex items-start gap-1.5">
                        <span className="mt-0.5">→</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Details toggle */}
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full text-left text-xs text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-1"
              >
                <span className={`transition-transform ${showDetails ? 'rotate-90' : ''}`}>▶</span>
                Technical Details
              </button>

              {showDetails && (
                <div className="p-3 rounded-xl bg-dark-950 border border-surface-700 text-xs font-mono-custom text-gray-400 space-y-1 animate-fade-in">
                  <p>Clarity Score: {analysis.clarityScore}/100</p>
                  <p>Detected Text: {analysis.detectedText}</p>
                  <p>Math Patterns: {analysis.detectedMath.join(', ') || 'None'}</p>
                  <p>Description: {analysis.rawDescription}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="sticky bottom-0 bg-dark-900/95 backdrop-blur-sm p-4 border-t border-brand-500/20 space-y-2">
          <div className="flex gap-2">
            {onReCrop && (
              <button
                onClick={onReCrop}
                className="flex-1 py-3 rounded-xl bg-purple-500/20 text-purple-300 font-medium hover:bg-purple-500/30 border border-purple-500/20 transition-all text-sm flex items-center justify-center gap-2"
              >
                ✂️ Re-crop
              </button>
            )}
            <button
              onClick={onRetake}
              className="flex-1 py-3 rounded-xl bg-surface-800 text-gray-300 font-medium hover:bg-surface-700 transition-all text-sm flex items-center justify-center gap-2"
            >
              📷 Retake
            </button>
            <button
              onClick={() => analysis && onConfirm(analysis)}
              disabled={analyzing}
              className={`flex-1 py-3 rounded-xl font-medium transition-all text-sm flex items-center justify-center gap-2 ${
                analyzing
                  ? 'bg-surface-800 text-gray-600 cursor-not-allowed'
                  : analysis?.needsClarification
                    ? 'bg-amber-600 text-white hover:bg-amber-500'
                    : 'bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50'
              }`}
            >
              {analyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : analysis?.needsClarification ? (
                <>⚠️ Send Anyway</>
              ) : (
                <>✅ Solve This</>
              )}
            </button>
          </div>
          <button
            onClick={onCancel}
            className="w-full py-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImagePreview;
