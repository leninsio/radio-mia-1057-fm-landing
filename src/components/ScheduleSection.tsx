import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, m } from 'motion/react';
import { Clock, MessageCircle, Pause, Play, Radio } from 'lucide-react';
import {
  SCHEDULE_SLOTS,
  SchedulePeriod,
  ScheduleSlot,
  getCurrentScheduleSlot,
  getSlotProgress,
} from '../data/schedule';
import { ScrollReveal } from './ui/ScrollReveal';
import { SpotlightCard } from './ui/SpotlightCard';

interface ScheduleSectionProps {
  caracasHour: number;
  caracasMinute: number;
  caracasFormatted: string;
  isPlaying: boolean;
  whatsappUrl: string;
  onTogglePlay: () => void;
}

type PeriodFilter = 'todos' | SchedulePeriod;

const PERIOD_FILTERS: { id: PeriodFilter; label: string }[] = [
  { id: 'todos', label: 'Todo el día' },
  { id: 'manana', label: 'Mañana' },
  { id: 'tarde', label: 'Tarde' },
  { id: 'noche', label: 'Noche' },
];

export function ScheduleSection({
  caracasHour,
  caracasMinute,
  caracasFormatted,
  isPlaying,
  whatsappUrl,
  onTogglePlay,
}: ScheduleSectionProps) {
  const liveSlot = useMemo(() => getCurrentScheduleSlot(caracasHour), [caracasHour]);
  const [filter, setFilter] = useState<PeriodFilter>('todos');
  const [selectedId, setSelectedId] = useState<string>(liveSlot.id);

  const visibleSlots = useMemo(() => {
    if (filter === 'todos') return SCHEDULE_SLOTS;
    return SCHEDULE_SLOTS.filter((slot) => slot.period === filter);
  }, [filter]);

  const activeSlot: ScheduleSlot = useMemo(() => {
    return (
      visibleSlots.find((slot) => slot.id === selectedId) ??
      visibleSlots.find((slot) => slot.id === liveSlot.id) ??
      visibleSlots[0] ??
      liveSlot
    );
  }, [liveSlot, selectedId, visibleSlots]);

  const isViewingLive = activeSlot.id === liveSlot.id;
  const liveProgress = getSlotProgress(liveSlot, caracasHour, caracasMinute);

  return (
    <section id="programacion" className="py-18 sm:py-26 border-t border-mia-ink/8 bg-mia-card transition-colors duration-300">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header row with title + live Caracas clock + interactive period tabs */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-mia-ink/10">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-mia-ink leading-tight">
              Ritmo diario en el dial
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-mia-muted">
              Explora cada franja horaria de los 105.7 FM o sintoniza el bloque que está al aire
              en este momento.{' '}
              <span className="text-mia-ink/75 text-sm">
                (Parrilla ilustrativa lista para cargar los programas oficiales de cabina.)
              </span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-mia-ink tabular-nums">
              <Clock className="h-4 w-4 text-mia-orange" />
              <span>Carrizal · {caracasFormatted} VET</span>
            </div>

            {/* Period filter with smooth Motion sliding pill */}
            <LayoutGroup id="schedule-periods">
              <div
                role="tablist"
                aria-label="Filtrar programación por franja del día"
                className="inline-flex items-center rounded-full bg-mia-surface p-1 border border-mia-ink/10 self-start"
              >
                {PERIOD_FILTERS.map((item) => {
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setFilter(item.id)}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active ? 'text-white dark:text-[#111011]' : 'text-mia-muted hover:text-mia-ink'
                      }`}
                    >
                      {active && (
                        <m.span
                          layoutId="schedulePeriodPill"
                          transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.75 }}
                          className="absolute inset-0 rounded-full bg-mia-ink"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </ScrollReveal>

        {/* Interactive Split Stage: Spotlight Console (left, static) + Tactile Schedule Rail (right) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Spotlight Card — static, does not stick on scroll */}
          <div className="lg:col-span-5">
            <SpotlightCard
              spotlightColor="rgba(245, 130, 38, 0.22)"
              className="rounded-2xl bg-mia-console text-white p-6 sm:p-8 shadow-[0_24px_60px_-24px_rgba(35,31,32,0.5)] border border-white/10"
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activeSlot.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-mia-orange">
                      <Radio className="h-3.5 w-3.5" />
                      {isViewingLive ? 'Al aire ahora' : 'Bloque programado'}
                    </span>
                    <span className="text-xs font-semibold text-[#C9C1BC] tabular-nums">
                      {activeSlot.timeRange}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                    {activeSlot.title}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#89B8F0]">
                    {activeSlot.genre} · {activeSlot.mood}
                  </p>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#D6CEC8]">
                    {activeSlot.description}
                  </p>

                  {/* Live progress track when inspecting the live show */}
                  {isViewingLive && (
                    <div className="mt-6 pt-5 border-t border-white/10">
                      <div className="flex items-center justify-between text-xs text-[#C9C1BC] tabular-nums mb-2">
                        <span className="inline-flex items-center gap-2">
                          <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                            <span
                              className="w-[2.5px] h-full rounded-full bg-mia-orange animate-mia-bar"
                              style={{ animationDelay: '0ms' }}
                            />
                            <span
                              className="w-[2.5px] h-full rounded-full bg-mia-orange animate-mia-bar"
                              style={{ animationDelay: '180ms' }}
                            />
                            <span
                              className="w-[2.5px] h-full rounded-full bg-mia-blue animate-mia-bar"
                              style={{ animationDelay: '340ms' }}
                            />
                          </span>
                          Progreso del bloque
                        </span>
                        <span>{liveProgress}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                        <m.div
                          initial={{ width: 0 }}
                          animate={{ width: `${liveProgress}%` }}
                          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-mia-orange"
                        />
                      </div>
                    </div>
                  )}

                  {/* Direct action */}
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    {isViewingLive ? (
                      <button
                        type="button"
                        onClick={onTogglePlay}
                        className="inline-flex items-center gap-2 rounded-full bg-mia-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-mia-orange-deep transition-colors cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-4 w-4 fill-current" />
                            Pausar señal
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" />
                            Escuchar ahora
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setFilter('todos');
                          setSelectedId(liveSlot.id);
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        <Radio className="h-4 w-4 text-mia-orange" />
                        Ir al bloque en vivo
                      </button>
                    )}

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-[#E5DFDB] hover:border-mia-blue hover:text-white transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-[#89B8F0]" />
                      Pedir tema
                    </a>
                  </div>
                </m.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>

          {/* Interactive Schedule Rail — lightweight GPU-only transitions */}
          <div className="lg:col-span-7">
            <LayoutGroup id="schedule-slots">
              <ul className="space-y-2.5" role="listbox" aria-label="Franjas horarias">
                {visibleSlots.map((slot, index) => {
                  const isSelected = slot.id === activeSlot.id;
                  const isLive = slot.id === liveSlot.id;

                  return (
                    <m.li
                      key={slot.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: index * 0.035,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedId(slot.id)}
                        className={`group relative w-full text-left rounded-2xl px-5 py-4 sm:px-6 sm:py-5 transition-colors duration-200 cursor-pointer border ${
                          isSelected
                            ? 'border-mia-blue/30 bg-transparent'
                            : 'border-mia-ink/8 bg-mia-surface/50 hover:border-mia-ink/20 hover:bg-mia-surface'
                        }`}
                      >
                        {isSelected && (
                          <m.span
                            layoutId="activeScheduleSlotBg"
                            transition={{ type: 'spring', stiffness: 340, damping: 32, mass: 0.8 }}
                            className="absolute inset-0 rounded-2xl bg-mia-mist"
                          />
                        )}

                      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`h-2.5 w-2.5 rounded-full shrink-0 transition-transform duration-200 ${
                              isLive
                                ? 'bg-mia-orange shadow-[0_0_0_4px_rgba(245,130,38,0.2)]'
                                : isSelected
                                  ? 'bg-mia-blue scale-110'
                                  : 'bg-mia-ink/20 group-hover:bg-mia-ink/45'
                            }`}
                          />

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-lg sm:text-xl font-bold text-mia-ink truncate">
                                {slot.title}
                              </h3>
                              {isLive && (
                                <span className="rounded-full bg-mia-orange px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                                  Al aire
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-sm text-mia-muted truncate">
                              {slot.mood}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 pl-6 sm:pl-0 shrink-0">
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              isSelected ? 'text-mia-blue' : 'text-mia-ink'
                            }`}
                          >
                            {slot.timeRange}
                          </span>
                          <span className="text-xs font-medium text-mia-muted">
                            {slot.genre}
                          </span>
                        </div>
                      </div>
                      </button>
                    </m.li>
                  );
                })}
              </ul>
            </LayoutGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
