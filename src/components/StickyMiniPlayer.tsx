import { Loader2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { PlayerStatus } from '../hooks/useRadioPlayer';
import { RadioConfig, RadioMetadata } from '../lib/radioStream';

interface StickyMiniPlayerProps {
  visible: boolean;
  config: RadioConfig;
  status: PlayerStatus;
  isPlaying: boolean;
  isBusy: boolean;
  isMuted: boolean;
  volume: number;
  metadata: RadioMetadata;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export function StickyMiniPlayer({
  visible,
  config,
  status,
  isPlaying,
  isBusy,
  isMuted,
  volume,
  metadata,
  onTogglePlay,
  onToggleMute,
}: StickyMiniPlayerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 inset-x-4 z-40 mx-auto max-w-2xl"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-mia-console/95 backdrop-blur-md px-4 py-3 text-white shadow-[0_18px_45px_-12px_rgba(35,31,32,0.55)] border border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pausar señal en vivo' : 'Reproducir señal en vivo'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mia-orange text-white hover:bg-mia-orange-deep transition-colors cursor-pointer"
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-0.5" />
                )}
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      isPlaying ? 'bg-mia-orange' : 'bg-white/40'
                    }`}
                  />
                  <span className="font-display text-sm font-bold text-white tabular-nums truncate">
                    {config.station.name}
                  </span>
                </div>
                <p className="text-xs text-[#C9C1BC] truncate">
                  {metadata.trackTitle
                    ? `${metadata.artist ? `${metadata.artist} — ` : ''}${metadata.trackTitle}`
                    : status === 'playing'
                      ? 'Escuchando señal HD en vivo'
                      : 'Pulsa reproducir para escuchar en vivo'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted || volume === 0 ? 'Activar sonido' : 'Silenciar'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#D6CEC8] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
