import { m } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  Headphones,
  Loader2,
  MapPin,
  Pause,
  Play,
  Radio,
  Signal,
  Smartphone,
} from 'lucide-react';
import { RadioConfig, RadioMetadata } from '../lib/radioStream';
import { ScrollReveal } from './ui/ScrollReveal';

interface CoverageSectionProps {
  config: RadioConfig;
  metadata: RadioMetadata;
  isPlaying: boolean;
  isBusy: boolean;
  onTogglePlay: () => void;
}

const COVERAGE_ZONES = [
  { name: 'Carrizal', tag: 'Sede central', primary: true },
  { name: 'Los Teques', tag: '105.7 FM', primary: false },
  { name: 'San Antonio', tag: '105.7 FM', primary: false },
  { name: 'Todo el mundo', tag: 'Streaming HD', primary: false },
];

export function CoverageSection({
  config,
  metadata,
  isPlaying,
  isBusy,
  onTogglePlay,
}: CoverageSectionProps) {
  return (
    <section
      id="cobertura"
      className="relative overflow-hidden py-20 sm:py-28 bg-mia-mist border-t border-mia-blue/12 transition-colors duration-300"
    >
      {/* Subtle ambient glow behind the phone stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[8%] -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-mia-blue/15 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-10%] right-[22%] h-[280px] w-[280px] rounded-full bg-mia-orange/15 blur-[95px]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial & Coverage Info */}
          <div className="lg:col-span-6">
            <ScrollReveal>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-mia-ink leading-tight">
                Desde Carrizal para los Altos Mirandinos y el mundo
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-mia-muted max-w-[54ch]">
                Nuestra señal en frecuencia modulada cubre Carrizal, Los Teques y San Antonio de
                los Altos. Y cuando estás fuera o en el exterior, llévanos en tu bolsillo con la
                app oficial o directo desde el navegador.
              </p>
            </ScrollReveal>

            {/* Coverage zone pills */}
            <ScrollReveal delay={0.14} className="mt-7 flex flex-wrap gap-2.5">
              {COVERAGE_ZONES.map((zone) => (
                <div
                  key={zone.name}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border ${
                    zone.primary
                      ? 'bg-mia-console text-white border-mia-console dark:border-white/15'
                      : 'bg-mia-card/90 text-mia-ink border-mia-blue/15 dark:border-white/10'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      zone.primary ? 'bg-mia-orange' : 'bg-mia-blue'
                    }`}
                  />
                  <span>{zone.name}</span>
                  <span
                    className={`text-[11px] font-medium ${
                      zone.primary ? 'text-[#C9C1BC]' : 'text-mia-muted'
                    }`}
                  >
                    · {zone.tag}
                  </span>
                </div>
              ))}
            </ScrollReveal>

            {/* Studio & Signal info cards */}
            <ScrollReveal delay={0.24} className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-mia-card/90 border border-mia-blue/12 dark:border-white/10 p-5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-mia-blue/12 text-mia-blue dark:text-[#7BB4F5]">
                  <MapPin className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-mia-ink">
                  Estudios centrales
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-mia-muted">
                  {config.station.address}
                </p>
              </div>

              <div className="rounded-2xl bg-mia-card/90 border border-mia-blue/12 dark:border-white/10 p-5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-mia-orange/14 text-mia-orange">
                  <Headphones className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-mia-ink">
                  Señal digital 24/7
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-mia-muted">
                  Audio HD AAC+ optimizado para datos móviles, iPhone, Android y escritorio.
                </p>
              </div>
            </ScrollReveal>

            {/* CTAs — Clean full-width stack on mobile, single row on sm+ */}
            <ScrollReveal delay={0.34} className="mt-8 flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3">
              <a
                href={config.contact.androidAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-mia-blue px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap hover:bg-mia-blue-deep transition-all duration-300 hover:shadow-[0_14px_30px_-12px_rgba(35,107,181,0.65)]"
              >
                <Smartphone className="h-4 w-4 shrink-0" />
                Descargar App Android
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>

              {config.contact.iosAppUrl ? (
                <a
                  href={config.contact.iosAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-mia-ink px-5 py-3.5 text-sm font-semibold text-white whitespace-nowrap hover:bg-mia-console transition-colors duration-300"
                >
                  <Smartphone className="h-4 w-4 shrink-0" />
                  App Store (iOS)
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-mia-card sm:bg-transparent border border-mia-ink/12 sm:border-transparent px-4 py-3 sm:py-3.5 text-sm font-semibold text-mia-ink whitespace-nowrap hover:border-mia-orange hover:text-mia-orange transition-colors duration-300 cursor-pointer"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-mia-card border border-mia-ink/12 text-mia-orange">
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current translate-x-[1px]" />
                    )}
                  </span>
                  {isPlaying ? 'Pausar señal' : 'Escuchar en iOS / Web'}
                </button>
              )}
            </ScrollReveal>
          </div>

          {/* Right: Tall Proportionate Smartphone Mockup Stage */}
          <div className="lg:col-span-6 flex justify-center py-4">
            <ScrollReveal delay={0.18} className="relative flex items-center justify-center">
              {/* Floating Top-Left Badge — positioned cleanly outside phone frame on xl */}
              <m.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden xl:flex items-center gap-2.5 absolute -left-32 top-24 z-20 rounded-2xl bg-mia-card/95 backdrop-blur-md px-4 py-2.5 shadow-[0_16px_38px_-14px_rgba(35,31,32,0.28)] border border-mia-ink/10"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-mia-orange shadow-[0_0_8px_#F58226]" />
                <div className="leading-tight">
                  <p className="font-display text-xs font-bold text-mia-ink tabular-nums">
                    105.7 FM · En Vivo
                  </p>
                  <p className="text-[11px] text-mia-muted">Carrizal, Miranda</p>
                </div>
              </m.div>

              {/* Floating Bottom-Right Badge — positioned cleanly outside phone frame on xl */}
              <m.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5.4, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden xl:flex items-center gap-2.5 absolute -right-28 bottom-24 z-20 rounded-2xl bg-mia-console text-white px-4 py-2.5 shadow-[0_18px_40px_-14px_rgba(35,31,32,0.45)] border border-white/10"
              >
                <Globe className="h-4 w-4 text-mia-orange shrink-0" />
                <div className="leading-tight">
                  <p className="font-display text-xs font-bold text-white tabular-nums">
                    {metadata.bitrate ?? 64} kbps AAC+
                  </p>
                  <p className="text-[11px] text-[#C9C1BC]">Streaming 24/7</p>
                </div>
              </m.div>

              {/* Realistic Tall Smartphone Chassis (9:19.5 ratio) */}
              <m.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ rotate: -1, scale: 1.015 }}
                className="relative w-[290px] sm:w-[314px] rounded-[50px] bg-[#161415] p-[11px] shadow-[0_40px_90px_-24px_rgba(26,23,24,0.62)] ring-1 ring-white/15"
              >
                {/* Side hardware buttons */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[3px] top-28 h-11 w-[3px] rounded-l bg-[#2D292A]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -left-[3px] top-44 h-11 w-[3px] rounded-l bg-[#2D292A]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-[3px] top-36 h-16 w-[3px] rounded-r bg-[#2D292A]"
                />

                {/* Inner Screen — full tall proportions */}
                <div className="relative min-h-[590px] sm:min-h-[630px] flex flex-col justify-between rounded-[40px] bg-gradient-to-b from-[#201D1F] via-[#1A1718] to-[#121011] text-white px-5 pt-4 pb-5 overflow-hidden">
                  {/* Top: Status bar + Logo Card */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-white/75 tabular-nums mb-5 px-1">
                      <span>105.7</span>
                      <div className="h-6 w-24 rounded-full bg-black flex items-center justify-end px-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#1C2A3A]" />
                      </div>
                      <Signal className="h-3.5 w-3.5 text-white/80" />
                    </div>

                    {/* Official Logo Card */}
                    <div className="rounded-2xl bg-white px-5 py-4 flex items-center justify-center shadow-sm">
                      <img
                        src="./assets/logotipo.png"
                        alt="Radio Mía 105.7 FM App"
                        className="h-12 w-auto object-contain"
                      />
                    </div>
                  </div>

                  {/* Center: Frequency, Live Status & Waveform */}
                  <div className="my-6 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-mia-orange">
                      <Radio className="h-3 w-3" />
                      {isPlaying ? 'Sonando en vivo' : 'Señal HD lista'}
                    </span>

                    <div className="mt-5 flex items-baseline justify-center gap-1.5">
                      <span className="font-display text-5xl font-extrabold text-white tabular-nums leading-none">
                        {config.station.frequency}
                      </span>
                      <span className="font-display text-xl font-bold text-mia-orange">
                        {config.station.band}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-medium text-[#D6CEC8] truncate px-2">
                      {metadata.trackTitle ?? 'Más que radio... la mejor radio.'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9C948F]">
                      Carrizal · Altos Mirandinos
                    </p>

                    {/* Animated Waveform Bars */}
                    <div
                      className="mt-7 h-12 flex items-end justify-center gap-1.5 px-2"
                      aria-hidden="true"
                    >
                      {[0.4, 0.85, 0.55, 1, 0.7, 0.9, 0.5, 0.8, 0.45, 0.75, 0.6, 0.9, 0.5, 0.35].map(
                        (heightFactor, i) => (
                          <m.span
                            key={i}
                            animate={
                              isPlaying
                                ? {
                                    scaleY: [
                                      0.25,
                                      heightFactor,
                                      0.35,
                                      Math.min(1, heightFactor + 0.15),
                                      0.25,
                                    ],
                                  }
                                : {
                                    scaleY: [0.22, heightFactor * 0.45, 0.22],
                                  }
                            }
                            transition={{
                              duration: isPlaying ? 1.1 + (i % 4) * 0.2 : 2.6 + (i % 3) * 0.3,
                              repeat: Infinity,
                              delay: i * 0.07,
                              ease: 'easeInOut',
                            }}
                            style={{ transformOrigin: 'bottom' }}
                            className={`w-1.5 h-full rounded-full ${
                              i % 4 === 0 ? 'bg-mia-blue' : 'bg-mia-orange'
                            }`}
                          />
                        ),
                      )}
                    </div>
                  </div>

                  {/* Bottom: Real Play/Pause Control + App Meta + Home Bar */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={
                        isPlaying
                          ? 'Pausar radio desde el teléfono'
                          : 'Reproducir radio desde el teléfono'
                      }
                      className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-mia-orange text-white shadow-[0_14px_32px_-8px_rgba(245,130,38,0.85)] hover:bg-mia-orange-deep transition-transform duration-200 active:scale-95 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : isPlaying ? (
                        <Pause className="h-6 w-6 fill-current" />
                      ) : (
                        <Play className="h-6 w-6 fill-current translate-x-0.5" />
                      )}
                    </button>

                    <span className="mt-3 text-xs font-medium text-[#BDB4AE]">
                      {isPlaying ? 'Toca para pausar' : 'Toca para probar la señal'}
                    </span>

                    <div className="mt-5 w-full rounded-xl bg-white/[0.05] px-3.5 py-2.5 flex items-center justify-between text-[11px] text-[#C9C1BC] tabular-nums">
                      <span>Audio HD · {metadata.bitrate ?? 64} kbps</span>
                      <span className="text-mia-orange font-semibold">24/7</span>
                    </div>

                    <span className="mt-5 h-1 w-28 rounded-full bg-white/25" />
                  </div>
                </div>
              </m.div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
