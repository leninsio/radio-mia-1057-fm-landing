import { useEffect, useRef } from 'react';

interface HeroSoundWavesProps {
  analyserRef: React.RefObject<AnalyserNode | null>;
  isPlaying: boolean;
  isBusy: boolean;
}

interface WaveLayer {
  color: string;
  alphaIdle: number;
  alphaLive: number;
  lineWidth: number;
  amplitude: number;
  frequency: number;
  speed: number;
  phaseOffset: number;
  yOffsetRatio: number;
}

const WAVE_LAYERS: WaveLayer[] = [
  {
    color: '245, 130, 38', // #F58226 Mia Orange
    alphaIdle: 0.14,
    alphaLive: 0.55,
    lineWidth: 2.5,
    amplitude: 46,
    frequency: 0.0042,
    speed: 0.0022,
    phaseOffset: 0,
    yOffsetRatio: 0.54,
  },
  {
    color: '35, 107, 181', // #236BB5 Mia Cobalt Blue
    alphaIdle: 0.12,
    alphaLive: 0.45,
    lineWidth: 2.2,
    amplitude: 38,
    frequency: 0.0054,
    speed: -0.0018,
    phaseOffset: 1.7,
    yOffsetRatio: 0.58,
  },
  {
    color: '245, 130, 38',
    alphaIdle: 0.08,
    alphaLive: 0.3,
    lineWidth: 1.6,
    amplitude: 62,
    frequency: 0.0031,
    speed: 0.0014,
    phaseOffset: 3.1,
    yOffsetRatio: 0.49,
  },
  {
    color: '35, 107, 181',
    alphaIdle: 0.07,
    alphaLive: 0.24,
    lineWidth: 1.4,
    amplitude: 52,
    frequency: 0.0063,
    speed: 0.0028,
    phaseOffset: 4.6,
    yOffsetRatio: 0.62,
  },
];

export function HeroSoundWaves({ analyserRef, isPlaying, isBusy }: HeroSoundWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const freqData = new Uint8Array(32);

    const draw = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      // Smoothly ramp wave energy up when playing and down when paused
      const targetIntensity = isPlaying ? 1 : isBusy ? 0.38 : 0.06;
      intensityRef.current += (targetIntensity - intensityRef.current) * 0.045;
      const intensity = intensityRef.current;

      // Read live audio energy from Web Audio API AnalyserNode if available
      let audioBoost = 0;
      if (isPlaying && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 16; i++) sum += freqData[i];
        const avg = sum / (16 * 255);
        if (avg > 0.01) {
          audioBoost = avg * 1.15;
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      for (const layer of WAVE_LAYERS) {
        const alpha = layer.alphaIdle + (layer.alphaLive - layer.alphaIdle) * intensity;
        const dynamicAmp = layer.amplitude * (0.14 + intensity * 0.86) * (1 + audioBoost);
        const baseY = height * layer.yOffsetRatio;

        ctx.beginPath();
        ctx.lineWidth = layer.lineWidth;
        ctx.strokeStyle = `rgba(${layer.color}, ${alpha.toFixed(3)})`;

        const step = 6;
        for (let x = 0; x <= width + step; x += step) {
          // Taper gently at far left & right edges for clean editorial framing
          const edgeRatio = x / Math.max(1, width);
          const envelope = Math.sin(edgeRatio * Math.PI);
          const primaryWave = Math.sin(x * layer.frequency + time * layer.speed + layer.phaseOffset);
          const harmonicWave =
            Math.cos(x * layer.frequency * 1.85 - time * layer.speed * 1.3 + layer.phaseOffset) *
            0.35;

          const y = baseY + (primaryWave + harmonicWave) * dynamicAmp * envelope;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [analyserRef, isPlaying, isBusy]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full block"
    />
  );
}
