import { ExternalLink, Loader2, Pause, Play, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { m } from 'motion/react';
import { PlayerStatus } from '../hooks/useRadioPlayer';
import { RadioConfig, RadioMetadata } from '../lib/radioStream';

interface HeroHeadphonesStageProps {
  config: RadioConfig;
  status: PlayerStatus;
  isPlaying: boolean;
  isBusy: boolean;
  volume: number;
  isMuted: boolean;
  errorMessage: string | null;
  reconnectAttempt: number;
  metadata: RadioMetadata;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onOpenFallback: () => void;
}

export function HeroHeadphonesStage({
  config,
  status,
  isPlaying,
  isBusy,
  volume,
  isMuted,
  errorMessage,
  reconnectAttempt,
  metadata,
  onTogglePlay,
  onVolumeChange,
  onToggleMute,
  onOpenFallback,
}: HeroHeadphonesStageProps) {
  const statusLabel =
    status === 'playing'
      ? 'Al aire ahora'
      : status === 'connecting'
        ? 'Conectando señal...'
        : status === 'reconnecting'
          ? `Reconectando (${reconnectAttempt}/${config.stream.reconnectMaxAttempts})...`
          : status === 'error'
            ? 'Señal interrumpida'
            : '105.7 FM · En Vivo';

  return (
    <m.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.0, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col items-center justify-center"
    >
      {/* Visual Stage: 3/4 Headphones Mockup + Acoustic Rings + Floating Play Button */}
      <div className="relative flex items-center justify-center w-full max-w-[440px] aspect-square">
        {/* Expanding acoustic pulse rings behind headphones when playing (smooth fade-in, no frozen ring or edge clipping) */}
        {isPlaying && (
          <>
            <m.span
              aria-hidden="true"
              initial={{ scale: 0.68, opacity: 0 }}
              animate={{ scale: [0.68, 1.04], opacity: [0, 0.55, 0] }}
              transition={{
                duration: 2.6,
                times: [0, 0.2, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute h-[72%] w-[72%] rounded-full border-2 border-mia-orange/60"
            />
            <m.span
              aria-hidden="true"
              initial={{ scale: 0.68, opacity: 0 }}
              animate={{ scale: [0.68, 1.04], opacity: [0, 0.48, 0] }}
              transition={{
                duration: 2.6,
                times: [0, 0.2, 1],
                delay: 1.3,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute h-[72%] w-[72%] rounded-full border-2 border-mia-blue/50"
            />
          </>
        )}

        {/* Subtle studio rim glow behind headphones (especially rich in dark mode) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute h-[66%] w-[66%] rounded-full blur-[70px] transition-all duration-700 ${
            isPlaying
              ? 'bg-mia-orange/28 dark:bg-mia-orange/32 scale-110'
              : 'bg-mia-blue/14 dark:bg-mia-blue/24 scale-100'
          }`}
        />

        {/* Floating 3/4 Studio Headphones (true transparent PNG cutout + white rim in dark mode) */}
        <m.div
          animate={
            isPlaying
              ? { y: [0, -12, 0], rotate: [-1.2, 1.2, -1.2] }
              : { y: [0, -8, 0], rotate: [0, 0.8, 0] }
          }
          transition={{
            duration: isPlaying ? 3.8 : 5.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative z-10 w-[86%] sm:w-[90%] select-none"
        >
          <img
            src="./assets/hero-headphones.png"
            alt="Audífonos de estudio Radio Mía 105.7 FM en perspectiva 3/4"
            className="mia-headphones-img w-full h-auto object-contain"
          />
        </m.div>

        {/* Central / Lower-Right Tactile Play Button */}
        <m.button
          type="button"
          onClick={onTogglePlay}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          aria-label={
            isPlaying
              ? 'Pausar Radio Mía 105.7 FM'
              : 'Reproducir Radio Mía 105.7 FM en vivo'
          }
          className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-20 inline-flex h-20 w-20 sm:h-[88px] sm:w-[88px] items-center justify-center rounded-full bg-mia-orange text-white shadow-[0_20px_48px_-10px_rgba(245,130,38,0.8)] hover:bg-mia-orange-deep transition-colors cursor-pointer ring-4 ring-mia-surface"
        >
          {isPlaying && (
            <m.span
              aria-hidden="true"
              initial={{ scale: 1, opacity: 0 }}
              animate={{ scale: [1, 1.28], opacity: [0, 0.55, 0] }}
              transition={{
                duration: 2.0,
                times: [0, 0.2, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-mia-orange"
            />
          )}
          {isBusy ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : isPlaying ? (
            <Pause className="h-8 w-8 fill-current" />
          ) : (
            <Play className="h-8 w-8 fill-current translate-x-0.5" />
          )}
        </m.button>
      </div>

      {/* Compact Sleek Live Status & Volume Pill beneath headphones */}
      <div className="mt-2 w-full max-w-[390px] rounded-full bg-mia-console/95 backdrop-blur-md text-white px-5 py-3 shadow-[0_20px_50px_-18px_rgba(35,31,32,0.45)] border border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`h-2.5 w-2.5 rounded-full shrink-0 ${
              isPlaying
                ? 'bg-mia-orange shadow-[0_0_10px_#F58226]'
                : status === 'error'
                  ? 'bg-red-400'
                  : 'bg-white/35'
            }`}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate tabular-nums">
              {metadata.trackTitle ?? statusLabel}
            </p>
            <p className="text-[11px] text-[#BDB4AE] tabular-nums truncate">
              {config.station.frequency} {config.station.band} · {metadata.bitrate ?? 64} kbps AAC+
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted || volume === 0 ? 'Activar sonido' : 'Silenciar'}
            className="text-[#D6CEC8] hover:text-white transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volumen de la radio"
            className="mia-slider w-20 sm:w-24"
          />
        </div>
      </div>

      {/* Error Recovery Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 w-full max-w-[390px] rounded-2xl bg-mia-console text-red-100 border border-red-400/30 px-4 py-3 text-xs flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Reintentar
            </button>
            <button
              type="button"
              onClick={onOpenFallback}
              className="inline-flex items-center gap-1 rounded-lg bg-mia-blue px-2.5 py-1 font-semibold text-white hover:bg-mia-blue-deep cursor-pointer"
            >
              <ExternalLink className="h-3 w-3" />
              Respaldo
            </button>
          </div>
        </div>
      )}
    </m.div>
  );
}
