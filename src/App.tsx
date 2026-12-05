import { useEffect, useState } from 'react';
import { AnimatePresence, LazyMotion, domMax, m } from 'motion/react';
import {
  Menu,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Sun,
  X,
} from 'lucide-react';
import { CabinaSection } from './components/CabinaSection';
import { CoverageSection } from './components/CoverageSection';
import { HeroHeadphonesStage } from './components/HeroHeadphonesStage';
import { HeroSoundWaves } from './components/HeroSoundWaves';
import { ScheduleSection } from './components/ScheduleSection';
import { StickyMiniPlayer } from './components/StickyMiniPlayer';
import { BlurTextReveal } from './components/ui/BlurTextReveal';
import { BroadcastMarquee } from './components/ui/BroadcastMarquee';
import { getCaracasTime } from './data/schedule';
import { useRadioPlayer } from './hooks/useRadioPlayer';
import { useTheme } from './hooks/useTheme';

export function App() {
  const player = useRadioPlayer();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showStickyPlayer, setShowStickyPlayer] = useState(false);
  const [showFallbackPlayer, setShowFallbackPlayer] = useState(false);
  const [caracasTime, setCaracasTime] = useState(() => getCaracasTime());

  useEffect(() => {
    const onScroll = () => {
      setShowStickyPlayer(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCaracasTime(getCaracasTime());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <LazyMotion features={domMax}>
      <div className="min-h-screen flex flex-col bg-mia-surface text-mia-ink">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 bg-mia-surface/90 backdrop-blur-md border-b border-mia-ink/10 transition-colors duration-300">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
            <a
              href="#inicio"
              className="flex items-center gap-3 shrink-0 rounded-xl dark:bg-white dark:px-3 dark:py-1 transition-colors"
              aria-label="Radio Mía 105.7 FM Inicio"
            >
              <img
                src="./assets/logotipo.png"
                alt="Radio Mía 105.7 FM — Más que radio, la mejor radio"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </a>

            <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-8 text-sm font-medium text-mia-muted">
              <a href="#inicio" className="hover:text-mia-ink transition-colors">
                En Vivo
              </a>
              <a href="#programacion" className="hover:text-mia-ink transition-colors">
                Programación
              </a>
              <a href="#cobertura" className="hover:text-mia-ink transition-colors">
                Cobertura
              </a>
              <a href="#cabina" className="hover:text-mia-ink transition-colors">
                Cabina
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={isDark ? 'Modo claro' : 'Modo oscuro'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mia-ink/12 bg-mia-card text-mia-ink hover:border-mia-orange hover:text-mia-orange transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={player.togglePlay}
                className="inline-flex items-center gap-2 rounded-full bg-mia-orange px-4 py-2 text-sm font-semibold text-white hover:bg-mia-orange-deep transition-colors cursor-pointer"
              >
                {player.isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    <span className="hidden sm:inline">En vivo</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span className="hidden sm:inline">Escuchar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-mia-ink/12 text-mia-ink hover:bg-mia-ink/5 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu — absolute overlay so it never shifts page layout */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <m.nav
                aria-label="Menú móvil"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden absolute left-0 right-0 top-full z-40 border-b border-mia-ink/10 bg-mia-surface/98 backdrop-blur-lg px-5 py-4 flex flex-col gap-2 text-base font-medium shadow-[0_20px_40px_-16px_rgba(35,31,32,0.22)]"
              >
                <a
                  href="#inicio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-mia-ink hover:bg-mia-ink/5 hover:text-mia-orange transition-colors"
                >
                  En Vivo
                </a>
                <a
                  href="#programacion"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-mia-ink hover:bg-mia-ink/5 hover:text-mia-orange transition-colors"
                >
                  Programación
                </a>
                <a
                  href="#cobertura"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-mia-ink hover:bg-mia-ink/5 hover:text-mia-orange transition-colors"
                >
                  Cobertura
                </a>
                <a
                  href="#cabina"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-mia-ink hover:bg-mia-ink/5 hover:text-mia-orange transition-colors"
                >
                  Contacto con Cabina
                </a>
              </m.nav>
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1">
          {/* Hero — 3/4 Headphones Mockup + Reactive Full-Section Sound Waves */}
          <section id="inicio" className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24">
            {/* Reactive full-section background sound waves (awaken on Play) */}
            <HeroSoundWaves
              analyserRef={player.analyserRef}
              isPlaying={player.isPlaying}
              isBusy={player.isBusy}
            />

            {/* Subtle ambient studio radial glow */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-24 right-[-10%] h-[480px] w-[480px] rounded-full bg-mia-orange/12 blur-[110px] transition-opacity duration-1000 ${
                player.isPlaying ? 'opacity-100' : 'opacity-50'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-[-15%] left-[-8%] h-[420px] w-[420px] rounded-full bg-mia-blue/12 blur-[110px] transition-opacity duration-1000 ${
                player.isPlaying ? 'opacity-100' : 'opacity-45'
              }`}
            />

            <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                <div className="lg:col-span-6">
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] text-mia-ink">
                    <BlurTextReveal
                      text="La señal que acompaña cada hora en los Altos Mirandinos."
                      highlightWords={['Altos', 'Mirandinos']}
                      delay={0.08}
                    />
                  </h1>

                  <m.p
                    initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 text-lg sm:text-xl leading-relaxed text-mia-muted max-w-[54ch]"
                  >
                    Pop, salsa, baladas, merengue y la actualidad de Carrizal, Los Teques y San
                    Antonio. Transmisión en vivo 24/7 en audio digital HD desde el dial{' '}
                    <strong className="font-semibold text-mia-ink tabular-nums">105.7 FM</strong>.
                  </m.p>

                  <m.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 flex flex-wrap items-center gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={player.togglePlay}
                      className="inline-flex items-center gap-2.5 rounded-full bg-mia-orange px-6 py-3.5 text-base font-semibold text-white hover:bg-mia-orange-deep transition-all duration-300 hover:shadow-[0_14px_30px_-10px_rgba(245,130,38,0.65)] active:scale-[0.98] cursor-pointer"
                    >
                      {player.isPlaying ? (
                        <>
                          <Pause className="h-5 w-5 fill-current" />
                          Pausar transmisión
                        </>
                      ) : (
                        <>
                          <Play className="h-5 w-5 fill-current" />
                          Escuchar 105.7 FM en vivo
                        </>
                      )}
                    </button>

                    <a
                      href={player.config.contact.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-mia-ink/15 bg-mia-card px-5 py-3.5 text-base font-semibold text-mia-ink hover:border-mia-blue hover:text-mia-blue transition-colors duration-300"
                    >
                      <MessageCircle className="h-5 w-5 text-mia-blue" />
                      Escribir a cabina
                    </a>
                  </m.div>

                  {/* Official slogan */}
                  <m.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 font-display text-base font-semibold text-mia-muted"
                  >
                    {player.config.station.slogan}
                  </m.p>
                </div>

                <div className="lg:col-span-6">
                  <HeroHeadphonesStage
                    config={player.config}
                    status={player.status}
                    isPlaying={player.isPlaying}
                    isBusy={player.isBusy}
                    volume={player.volume}
                    isMuted={player.isMuted}
                    errorMessage={player.errorMessage}
                    reconnectAttempt={player.reconnectAttempt}
                    metadata={player.metadata}
                    onTogglePlay={player.togglePlay}
                    onVolumeChange={player.setVolume}
                    onToggleMute={player.toggleMute}
                    onOpenFallback={() => setShowFallbackPlayer(true)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Infinite Broadcast Studio Ticker (Magic UI style) */}
          <BroadcastMarquee />

          {/* Optional Fallback Player Drawer (only if requested or stream error) */}
          {showFallbackPlayer && (
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pb-12">
              <div className="rounded-2xl border border-mia-ink/12 bg-mia-card p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 pb-4">
                  <p className="text-sm font-semibold text-mia-ink">
                    Reproductor alternativo (Global Streaming)
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFallbackPlayer(false)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-mia-muted hover:bg-mia-ink/5 hover:text-mia-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cerrar
                  </button>
                </div>
                <iframe
                  title="Reproductor alternativo Radio Mía 105.7 FM"
                  src={player.config.stream.fallbackIframeUrl}
                  className="h-[420px] w-full rounded-xl border-0"
                  allow="autoplay"
                />
              </div>
            </section>
          )}

          {/* Programación — Interactive Broadcast Schedule Stage */}
          <ScheduleSection
            caracasHour={caracasTime.hour}
            caracasMinute={caracasTime.minute}
            caracasFormatted={caracasTime.formatted}
            isPlaying={player.isPlaying}
            whatsappUrl={player.config.contact.whatsappUrl}
            onTogglePlay={player.togglePlay}
          />

          {/* Cobertura y App — Interactive Smartphone Mockup Stage */}
          <CoverageSection
            config={player.config}
            metadata={player.metadata}
            isPlaying={player.isPlaying}
            isBusy={player.isBusy}
            onTogglePlay={player.togglePlay}
          />

          {/* Cabina & Redes — Asymmetric Studio Bento & WhatsApp Composer */}
          <CabinaSection
            contact={player.config.contact}
            address={player.config.station.address}
          />
        </main>

        {/* Footer */}
        <footer className="bg-mia-console text-white border-t border-white/10 pb-24 sm:pb-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/10">
              <div>
                <p className="font-display text-xl font-bold text-white">
                  {player.config.station.name}
                </p>
                <p className="mt-1 text-sm text-[#C9C1BC]">{player.config.station.slogan}</p>
                <p className="mt-1 text-xs text-[#9C948F]">{player.config.station.address}</p>
              </div>

              <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-6 text-sm text-[#C9C1BC]">
                <a href="#inicio" className="hover:text-white transition-colors">
                  En Vivo
                </a>
                <a href="#programacion" className="hover:text-white transition-colors">
                  Programación
                </a>
                <a href="#cobertura" className="hover:text-white transition-colors">
                  Cobertura
                </a>
                <a href="#cabina" className="hover:text-white transition-colors">
                  Cabina
                </a>
              </nav>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#9C948F]">
              <p>© {new Date().getFullYear()} Radio Mía 105.7 FM. Todos los derechos reservados.</p>
              <p>Carrizal, Estado Miranda · Venezuela</p>
            </div>
          </div>
        </footer>

        {/* Sticky Mini Player when scrolling past Hero */}
        <StickyMiniPlayer
          visible={showStickyPlayer}
          config={player.config}
          status={player.status}
          isPlaying={player.isPlaying}
          isBusy={player.isBusy}
          isMuted={player.isMuted}
          volume={player.volume}
          metadata={player.metadata}
          onTogglePlay={player.togglePlay}
          onToggleMute={player.toggleMute}
        />
      </div>
    </LazyMotion>
  );
}

export default App;
