import React, { useState, useCallback, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import type { Point, Area } from 'react-easy-crop';

interface ImageCropperProps {
  imageUrl: string;
  onCropComplete: (croppedFile: File, croppedUrl: string) => void;
  onSkip: (originalFile: File, originalUrl: string) => void;
  onCancel: () => void;
  originalFile?: File;
}

const ASPECT_RATIOS = [
  { label: 'Free', value: 0 },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:4', value: 3 / 4 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
];

/**
 * Creates a cropped image blob from the original image and crop area.
 */
async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area
): Promise<Blob> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Canvas is empty'));
      }
    }, 'image/jpeg', 0.95);
  });
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.src = url;
  });
}

const ImageCropper: React.FC<ImageCropperProps> = ({
  imageUrl,
  onCropComplete,
  onSkip,
  onCancel,
  originalFile,
}) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [cropCompleted, setCropCompleted] = useState(false);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const croppedBlobRef = useRef<Blob | null>(null);

  // Validate image URL on mount
  useEffect(() => {
    if (!imageUrl) {
      setImageError('No image provided');
      return;
    }
    
    // Test if image loads
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageError('Failed to load image');
    img.src = imageUrl;
  }, [imageUrl]);

  const onCropChange = useCallback((newCrop: Point) => {
    setCrop(newCrop);
  }, []);

  const onZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);

  const onRotationChange = useCallback((newRotation: number) => {
    setRotation(newRotation);
  }, []);

  const onCropAreaComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleCrop = useCallback(async () => {
    if (!croppedAreaPixels) return;

    setIsCropping(true);
    try {
      const blob = await getCroppedImg(imageUrl, croppedAreaPixels);
      croppedBlobRef.current = blob;

      // Convert blob to data URL for better reliability
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCroppedPreviewUrl(dataUrl);
        setCropCompleted(true);
      };
      reader.onerror = () => {
        console.error('Failed to read cropped image');
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error('Failed to crop image:', err);
    } finally {
      setIsCropping(false);
    }
  }, [imageUrl, croppedAreaPixels]);

  const handleConfirmCrop = useCallback(() => {
    if (!croppedBlobRef.current || !croppedPreviewUrl) return;

    const croppedFile = new File(
      [croppedBlobRef.current],
      originalFile
        ? `cropped-${originalFile.name}`
        : `math-crop-${Date.now()}.jpg`,
      { type: 'image/jpeg' }
    );

    onCropComplete(croppedFile, croppedPreviewUrl);
  }, [croppedBlobRef, croppedPreviewUrl, originalFile, onCropComplete]);

  const handleSkip = useCallback(() => {
    if (originalFile && imageUrl) {
      onSkip(originalFile, imageUrl);
    }
  }, [originalFile, imageUrl, onSkip]);



  // Crop completed preview view
  if (cropCompleted && croppedPreviewUrl) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-3 sm:p-4">
        <div className="bg-dark-900 border border-brand-500/20 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-dark-900/95 backdrop-blur-sm p-4 border-b border-brand-500/20 flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              ✅ Cropped Preview
            </h3>
            <button
              onClick={() => {
                setCropCompleted(false);
                setCroppedPreviewUrl(null);
              }}
              className="p-2 rounded-lg hover:bg-surface-700 text-gray-400 hover:text-white transition-all text-sm"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Cropped image */}
            <div className="relative rounded-xl overflow-hidden border-2 border-green-500/30 bg-dark-950">
              <img
                src={croppedPreviewUrl}
                alt="Cropped math problem"
                className="w-full max-h-72 object-contain"
              />
              <div className="absolute top-2 right-2 px-2 py-1 rounded-md bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium">
                ✓ Cropped
              </div>
            </div>

            {/* File info */}
            {croppedBlobRef.current && (
              <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                <span>📄 {(croppedBlobRef.current.size / 1024).toFixed(1)} KB</span>
                <span>•</span>
                <span>
                  {croppedAreaPixels
                    ? `${Math.round(croppedAreaPixels.width)} × ${Math.round(croppedAreaPixels.height)} px`
                    : ''}
                </span>
              </div>
            )}

            {/* Tips */}
            <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20">
              <p className="text-xs text-brand-300">
                💡 <strong>Tip:</strong> This cropped section will be analyzed for math problems. 
                If this isn't the right area, go back and adjust the crop.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="sticky bottom-0 bg-dark-900/95 backdrop-blur-sm p-4 border-t border-brand-500/20 space-y-2">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setCropCompleted(false);
                  setCroppedPreviewUrl(null);
                }}
                className="flex-1 py-3 rounded-xl bg-surface-800 text-gray-300 font-medium hover:bg-surface-700 transition-all text-sm flex items-center justify-center gap-2"
              >
                🔄 Re-crop
              </button>
              <button
                onClick={handleConfirmCrop}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all text-sm flex items-center justify-center gap-2"
              >
                ✅ Use This Crop
              </button>
            </div>
            <button
              onClick={handleSkip}
              className="w-full py-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              Use Original Image Instead
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (imageError) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4">
        <div className="bg-dark-900 border border-red-500/30 rounded-2xl p-6 max-w-md w-full text-center">
          <div className="text-4xl mb-3">❌</div>
          <h3 className="text-lg font-bold text-white mb-2">Image Error</h3>
          <p className="text-gray-400 mb-4">{imageError}</p>
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-dark-900 border border-brand-500/20 rounded-2xl w-full max-w-2xl max-h-[95vh] flex flex-col shadow-2xl animate-slide-up mx-2 sm:mx-4">
        {/* Header */}
        <div className="flex-shrink-0 p-3 sm:p-4 border-b border-brand-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-sm">
              ✂️
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">Crop Your Image</h3>
              <p className="text-[10px] sm:text-xs text-gray-400">Select the math problem to solve</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-surface-700 text-gray-400 hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        {/* Cropper area */}
        <div className="flex-1 relative min-h-[300px] sm:min-h-[400px] bg-dark-950">
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="text-center">
                <div className="w-10 h-10 border-3 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-gray-400">Loading image...</p>
              </div>
            </div>
          )}
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspectRatio}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onRotationChange={onRotationChange}
            onCropComplete={onCropAreaComplete}
            cropShape="rect"
            showGrid={showGrid}
            zoomSpeed={0.3}
            minZoom={0.5}
            maxZoom={3}
          />

          {/* Overlay hint */}
          <div className="absolute top-3 left-3 right-3 flex justify-center pointer-events-none z-10">
            <div className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-xs text-white/80 flex items-center gap-1.5">
              <span>👆</span>
              <span>Drag to move • Pinch to zoom</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex-shrink-0 border-t border-brand-500/20 bg-dark-900/95 backdrop-blur-sm">
          {/* Aspect ratio selector */}
          <div className="px-3 sm:px-4 pt-3 pb-2">
            <p className="text-[10px] sm:text-xs text-gray-500 mb-1.5 font-medium uppercase tracking-wide">Aspect Ratio</p>
            <div className="flex gap-1.5 flex-wrap">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.label}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-medium transition-all ${
                    (aspectRatio === 0 && ratio.value === 0) || aspectRatio === ratio.value
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                      : 'bg-surface-800 text-gray-400 hover:text-white hover:bg-surface-700 border border-surface-700'
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          {/* Zoom slider */}
          <div className="px-3 sm:px-4 pb-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 flex-shrink-0">🔍</span>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-surface-800 rounded-full appearance-none cursor-pointer accent-brand-500"
                style={{
                  background: `linear-gradient(to right, #6366f1 ${((zoom - 0.5) / 2.5) * 100}%, #1e1e2e ${((zoom - 0.5) / 2.5) * 100}%)`,
                }}
              />
              <span className="text-[10px] sm:text-xs text-gray-400 font-mono-custom w-10 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>
          </div>

          {/* Rotation slider */}
          <div className="px-3 sm:px-4 pb-3">
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 flex-shrink-0">🔄</span>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-surface-800 rounded-full appearance-none cursor-pointer accent-brand-500"
                style={{
                  background: `linear-gradient(to right, #6366f1 ${(rotation / 360) * 100}%, #1e1e2e ${(rotation / 360) * 100}%)`,
                }}
              />
              <span className="text-[10px] sm:text-xs text-gray-400 font-mono-custom w-10 text-right">
                {rotation}°
              </span>
            </div>
          </div>

          {/* Toggle grid */}
          <div className="px-3 sm:px-4 pb-3 flex items-center justify-between">
            <button
              onClick={() => setShowGrid(!showGrid)}
              className="text-[10px] sm:text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${showGrid ? 'bg-brand-500/30 text-brand-300' : 'bg-surface-800'}`}>
                ⊞
              </span>
              {showGrid ? 'Hide Grid' : 'Show Grid'}
            </button>

            <button
              onClick={handleSkip}
              className="text-[10px] sm:text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              Skip Crop →
            </button>
          </div>

          {/* Action buttons */}
          <div className="px-3 sm:px-4 pb-3 sm:pb-4 flex gap-2">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 sm:py-3 rounded-xl bg-surface-800 text-gray-300 font-medium hover:bg-surface-700 transition-all text-xs sm:text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleCrop}
              disabled={isCropping}
              className="flex-1 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 transition-all text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              {isCropping ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Cropping...
                </>
              ) : (
                <>✂️ Crop & Preview</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;
