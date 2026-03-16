import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { t } from '../lib/i18n';

// TypeScript declaration for BarcodeDetector API
declare class BarcodeDetector {
  constructor(options?: { formats?: string[] });
  detect(image: ImageBitmapSource): Promise<Array<{ rawValue: string; format: string; boundingBox: DOMRectReadOnly }>>;
  static getSupportedFormats(): Promise<string[]>;
}

interface Props {
  onScan: (barcode: string) => void;
  onClose: () => void;
  lang?: Language;
}

export function BarcodeScanner({ onScan, onClose, lang = 'de' }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [scanning, setScanning] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<BarcodeDetector | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const scannedRef = useRef(false);

  useEffect(() => {
    const isSupported = typeof window !== 'undefined' && 'BarcodeDetector' in window;
    setSupported(isSupported);

    if (!isSupported) return;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        detectorRef.current = new BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
        });

        setScanning(true);
        startDetection();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Camera error';
        setError(msg);
      }
    }

    startCamera();

    return () => {
      stopAll();
    };
  }, []);

  function startDetection() {
    if (!detectorRef.current || !videoRef.current) return;

    async function detect() {
      if (scannedRef.current) return;
      if (!detectorRef.current || !videoRef.current) return;

      try {
        const barcodes = await detectorRef.current.detect(videoRef.current);
        if (barcodes.length > 0 && barcodes[0].rawValue && !scannedRef.current) {
          scannedRef.current = true;
          stopAll();
          onScan(barcodes[0].rawValue);
          return;
        }
      } catch {
        // detection error — continue
      }

      animFrameRef.current = requestAnimationFrame(detect);
    }

    animFrameRef.current = requestAnimationFrame(detect);
  }

  function stopAll() {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }

  function handleClose() {
    stopAll();
    onClose();
  }

  // Not supported state — bottom sheet
  if (supported === false) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center"
        style={{ backgroundColor: 'var(--overlay, rgba(28,25,23,0.4))' }}
        onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
      >
        <div
          className="w-full max-w-sm text-center"
          style={{
            backgroundColor: 'var(--bg, #FAFAF7)',
            borderRadius: '24px 24px 0 0',
            padding: '12px 24px 40px',
            boxShadow: '0 -4px 40px rgba(0,0,0,0.14)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          {/* Drag handle */}
          <div className="flex justify-center mb-5">
            <div
              style={{
                width: 36,
                height: 4,
                borderRadius: 100,
                backgroundColor: 'var(--muted-light, #D6D3D1)',
              }}
            />
          </div>

          <div
            className="flex items-center justify-center mx-auto mb-4"
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              backgroundColor: 'var(--bg-secondary, #F3F2EE)',
              border: '1px solid var(--border, #E7E5E4)',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--muted, #A8A29E)' }}>
              <path d="M3 9V5a2 2 0 0 1 2-2h4M3 15v4a2 2 0 0 0 2 2h4M15 3h4a2 2 0 0 1 2 2v4M15 21h4a2 2 0 0 0 2-2v-4" />
              <line x1="7" y1="8" x2="7" y2="16" />
              <line x1="10" y1="8" x2="10" y2="16" />
              <line x1="13" y1="8" x2="13" y2="16" />
              <line x1="16" y1="8" x2="16" y2="16" />
            </svg>
          </div>

          <h2
            className="text-lg font-bold mb-2"
            style={{ color: 'var(--dark, #1C1917)' }}
          >
            Barcode-Scanner
          </h2>
          <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--muted, #A8A29E)' }}>
            BarcodeDetector API wird von diesem Browser nicht unterstützt. Bitte Chrome auf Android oder Safari auf iOS verwenden.
          </p>

          <button
            onClick={handleClose}
            className="w-full font-bold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent, #059669)',
              color: '#FFFFFF',
              borderRadius: 14,
              height: 52,
              border: 'none',
              boxShadow: '0 2px 8px rgba(5,150,105,0.25)',
            }}
          >
            {t('cancel', lang)}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: '#000', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Camera feed */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Dark vignette overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.65) 100%)',
          }}
        />

        {/* Close button — white circle, top-right */}
        <div className="absolute top-12 right-5 z-10">
          <button
            onClick={handleClose}
            className="flex items-center justify-center transition-all hover:opacity-80 active:scale-90"
            style={{
              width: 40,
              height: 40,
              backgroundColor: '#FFFFFF',
              color: '#1C1917',
              borderRadius: 100,
              border: 'none',
              boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
            aria-label={t('cancel', lang)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scan frame + animated line + instruction */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          {/* Scan frame with accent green corner brackets */}
          <div
            className="relative"
            style={{ width: 280, height: 180 }}
          >
            {/* Corner brackets */}
            {([
              { top: 0, left: 0, borderTop: '3px solid #059669', borderLeft: '3px solid #059669', borderRadius: '12px 0 0 0' },
              { top: 0, right: 0, borderTop: '3px solid #059669', borderRight: '3px solid #059669', borderRadius: '0 12px 0 0' },
              { bottom: 0, left: 0, borderBottom: '3px solid #059669', borderLeft: '3px solid #059669', borderRadius: '0 0 0 12px' },
              { bottom: 0, right: 0, borderBottom: '3px solid #059669', borderRight: '3px solid #059669', borderRadius: '0 0 12px 0' },
            ] as React.CSSProperties[]).map((style, i) => (
              <div
                key={i}
                className="absolute"
                style={{ width: 28, height: 28, ...style }}
              />
            ))}

            {/* Animated scan line with green glow */}
            {scanning && (
              <div
                className="absolute left-3 right-3"
                style={{
                  height: 2,
                  backgroundColor: 'var(--accent, #059669)',
                  boxShadow: '0 0 8px 2px rgba(5,150,105,0.7)',
                  animation: 'scanline 2s ease-in-out infinite',
                  borderRadius: 1,
                }}
              />
            )}
          </div>

          {/* Instruction text */}
          <p
            className="text-sm font-semibold"
            style={{ color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}
          >
            {t('pointCamera', lang)}
          </p>

          {/* Error */}
          {error && (
            <div
              className="mx-8 px-4 py-3 text-center"
              style={{
                backgroundColor: 'rgba(220,38,38,0.2)',
                border: '1px solid rgba(220,38,38,0.35)',
                borderRadius: 12,
              }}
            >
              <p className="text-xs font-medium" style={{ color: '#FCA5A5' }}>{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="px-5 py-6 flex items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
      >
        <button
          onClick={handleClose}
          className="w-full max-w-sm font-semibold text-sm transition-all hover:opacity-80 active:scale-[0.98]"
          style={{
            backgroundColor: 'rgba(255,255,255,0.12)',
            color: '#FFFFFF',
            borderRadius: 14,
            height: 48,
            border: '1px solid rgba(255,255,255,0.18)',
          }}
        >
          {t('stopScanning', lang)}
        </button>
      </div>

      <style>{`
        @keyframes scanline {
          0%   { top: 10%; }
          50%  { top: 82%; }
          100% { top: 10%; }
        }
      `}</style>
    </div>
  );
}
