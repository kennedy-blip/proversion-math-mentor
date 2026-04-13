import React, { useRef, useState, useCallback, useEffect } from 'react';

interface ImageCaptureProps {
  onImageCaptured: (file: File, previewUrl: string) => void;
  onClose: () => void;
}

const ImageCapture: React.FC<ImageCaptureProps> = ({ onImageCaptured, onClose }) => {
  const [mode, setMode] = useState<'select' | 'camera' | 'gallery'>('select');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashOn, setFlashOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera error:', err);
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setCameraError('Camera access denied. Please allow camera access in your browser settings.');
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setCameraError('No camera found on this device.');
      } else {
        setCameraError('Could not access camera. Please try again.');
      }
    }
  }, [facingMode]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    setCapturing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flip if using front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0);

    // Convert canvas to data URL for better cross-component compatibility
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    
    // Convert data URL to blob for File creation
    fetch(dataUrl)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], `math-photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onImageCaptured(file, dataUrl);
      })
      .catch(err => {
        console.error('Failed to process captured image:', err);
      })
      .finally(() => {
        setCapturing(false);
      });
  }, [facingMode, onImageCaptured]);

  const handleGallerySelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        return;
      }
      // Read file as data URL for better cross-component compatibility
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          onImageCaptured(file, dataUrl);
        }
      };
      reader.onerror = () => {
        console.error('Failed to read image file');
      };
      reader.readAsDataURL(file);
    }
  }, [onImageCaptured]);

  const switchCamera = useCallback(() => {
    stopCamera();
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
    setTimeout(() => startCamera(), 300);
  }, [stopCamera, startCamera]);

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    }
    return () => {
      if (mode === 'camera') {
        stopCamera();
      }
    };
  }, [mode, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  if (mode === 'select') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4">
        <div className="bg-dark-900 border border-brand-500/20 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              📸 Capture Math Problem
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-surface-700 text-gray-400 hover:text-white transition-all"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3">
            {/* Camera option */}
            <button
              onClick={() => setMode('camera')}
              className="w-full p-4 rounded-xl bg-gradient-to-r from-brand-600/20 to-brand-700/20 border border-brand-500/20 hover:border-brand-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📷
                </div>
                <div>
                  <p className="text-white font-semibold">Take a Photo</p>
                  <p className="text-xs text-gray-400">Capture & crop the problem</p>
                </div>
              </div>
            </button>

            {/* Gallery option */}
            <button
              onClick={() => {
                setMode('gallery');
                galleryInputRef.current?.click();
              }}
              className="w-full p-4 rounded-xl bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 border border-emerald-500/20 hover:border-emerald-500/40 text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🖼️
                </div>
                <div>
                  <p className="text-white font-semibold">Choose from Gallery</p>
                  <p className="text-xs text-gray-400">Upload & crop a photo</p>
                </div>
              </div>
            </button>

            {/* Hidden file input */}
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleGallerySelect}
              className="hidden"
            />
          </div>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Supports JPG, PNG, WEBP • Max 10MB
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'camera') {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col animate-fade-in">
        {/* Camera header */}
        <div className="flex items-center justify-between p-4 bg-black/80 backdrop-blur-sm z-10">
          <button
            onClick={() => { stopCamera(); setMode('select'); }}
            className="p-2 rounded-lg bg-surface-800/80 text-white hover:bg-surface-700 transition-all"
          >
            ✕
          </button>
          <p className="text-white font-medium text-sm">📷 Point at the math problem</p>
          <button
            onClick={switchCamera}
            className="p-2 rounded-lg bg-surface-800/80 text-white hover:bg-surface-700 transition-all"
            title="Switch camera"
          >
            🔄
          </button>
        </div>

        {/* Camera viewfinder */}
        <div className="flex-1 relative flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="text-center p-8">
              <div className="text-5xl mb-4">📷</div>
              <p className="text-red-400 mb-4">{cameraError}</p>
              <div className="space-y-3">
                <button
                  onClick={startCamera}
                  className="px-6 py-3 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-500 transition-all"
                >
                  Try Again
                </button>
                <button
                  onClick={() => { stopCamera(); setMode('gallery'); galleryInputRef.current?.click(); }}
                  className="block mx-auto px-6 py-3 rounded-xl bg-surface-800 text-gray-300 font-medium hover:bg-surface-700 transition-all"
                >
                  Use Gallery Instead
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Viewfinder overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Corner brackets */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-48 sm:w-80 sm:h-56">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-brand-400 rounded-tl-lg" style={{ borderWidth: '3px' }} />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-brand-400 rounded-tr-lg" style={{ borderWidth: '3px' }} />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-brand-400 rounded-bl-lg" style={{ borderWidth: '3px' }} />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-brand-400 rounded-br-lg" style={{ borderWidth: '3px' }} />
                </div>
                {/* Center crosshair */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 border border-brand-400/50 rounded-full" />
              </div>
              {/* Tips */}
              <div className="absolute bottom-4 left-4 right-4 text-center">
          <div className="space-y-1.5">
            <p className="text-xs text-white/70 bg-black/50 px-3 py-1.5 rounded-full inline-block backdrop-blur-sm">
              💡 Ensure good lighting and keep steady
            </p>
            <p className="text-xs text-brand-300/70 bg-brand-900/30 px-3 py-1 rounded-full inline-block backdrop-blur-sm">
              ✂️ You'll be able to crop the specific problem after capturing
            </p>
          </div>
              </div>
            </>
          )}
        </div>

        {/* Capture button */}
        {cameraActive && !cameraError && (
          <div className="p-6 bg-black/80 backdrop-blur-sm flex items-center justify-center gap-6">
            <button
              onClick={() => { stopCamera(); setMode('select'); }}
              className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center text-white hover:bg-surface-700 transition-all"
            >
              ✕
            </button>
            <button
              onClick={capturePhoto}
              disabled={capturing}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                capturing
                  ? 'bg-gray-600 scale-90'
                  : 'bg-white hover:scale-105 active:scale-95 shadow-lg shadow-white/20'
              }`}
            >
              <div className={`w-14 h-14 rounded-full border-4 ${
                capturing ? 'border-gray-400' : 'border-brand-500'
              }`} />
            </button>
            <button
              onClick={() => setFlashOn(!flashOn)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                flashOn ? 'bg-amber-500/30 text-amber-400' : 'bg-surface-800 text-gray-400'
              }`}
            >
              ⚡
            </button>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleGallerySelect}
          className="hidden"
        />
      </div>
    );
  }

  return null;
};

export default ImageCapture;
