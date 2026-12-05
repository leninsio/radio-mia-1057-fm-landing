import { useState } from 'react';
import { m } from 'motion/react';
import {
  ArrowUpRight,
  Instagram,
  MapPin,
  Megaphone,
  MessageCircle,
  Music,
  Radio,
  Send,
  Sparkles,
} from 'lucide-react';
import { RadioConfig } from '../lib/radioStream';
import { ScrollReveal } from './ui/ScrollReveal';
import { SpotlightCard } from './ui/SpotlightCard';

interface CabinaSectionProps {
  contact: RadioConfig['contact'];
  address: string;
}

type RequestTopic = 'cancion' | 'saludo' | 'publicidad';

const TOPICS: {
  id: RequestTopic;
  label: string;
  placeholder: string;
  prefix: string;
  icon: typeof Music;
}[] = [
  {
    id: 'cancion',
    label: 'Pedir canción',
    placeholder: 'Ej: Marc Anthony - Vivir Mi Vida (para mi familia en Carrizal)',
    prefix: 'Hola Radio Mía 105.7 FM, quiero pedir esta canción en vivo:',
    icon: Music,
  },
  {
    id: 'saludo',
    label: 'Enviar saludo',
    placeholder: 'Ej: Un saludo a los muchachos del C.C. Montebello que nos escuchan...',
    prefix: 'Hola cabina de Radio Mía 105.7 FM, les dejo este saludo al aire:',
    icon: Sparkles,
  },
  {
    id: 'publicidad',
    label: 'Anunciar marca',
    placeholder: 'Ej: Hola, quisiera información de cuñas y pautas publicitarias...',
    prefix: 'Hola Radio Mía 105.7 FM, deseo consultar sobre espacios publicitarios:',
    icon: Megaphone,
  },
];

function extractPhoneDigits(whatsappNumber: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  return digits.length >= 10 ? digits : '584248784546';
}

export function CabinaSection({ contact, address }: CabinaSectionProps) {
  const [topic, setTopic] = useState<RequestTopic>('cancion');
  const [message, setMessage] = useState('');

  const activeTopic = TOPICS.find((t) => t.id === topic) ?? TOPICS[0];

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = extractPhoneDigits(contact.whatsappNumber);
    const body = message.trim()
      ? `${activeTopic.prefix} ${message.trim()}`
      : `${activeTopic.prefix} (te escribo desde radiomia1057.com)`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(body)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="cabina" className="py-20 sm:py-28 bg-mia-surface border-t border-mia-ink/8">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-mia-ink leading-tight">
              Participa en vivo con nuestra cabina
            </h2>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-mia-muted">
              Escríbenos directo al estudio para pedir tu tema, enviar un saludo al aire o
              impulsar tu marca en los Altos Mirandinos.
            </p>
          </div>
          <p className="text-sm font-semibold text-mia-ink tabular-nums shrink-0">
            Línea directa · {contact.whatsappNumber}
          </p>
        </ScrollReveal>

        {/* Asymmetric 7/5 Studio Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive WhatsApp Studio Composer (7 cols) */}
          <ScrollReveal delay={0.08} className="lg:col-span-7 flex">
            <SpotlightCard
              borderBeam
              spotlightColor="rgba(245, 130, 38, 0.22)"
              className="relative w-full rounded-2xl bg-mia-console text-white p-7 sm:p-10 shadow-[0_28px_70px_-24px_rgba(35,31,32,0.55)] border border-white/10"
            >
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mia-orange text-white">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Mensaje directo a cabina
                    </h3>
                    <p className="text-xs text-[#C9C1BC]">
                      Se abre en WhatsApp listo para enviar
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-[#EFEAE6]">
                  <span className="h-2 w-2 rounded-full bg-mia-orange" />
                  WhatsApp
                </span>
              </div>

              {/* Intent Selector Pills */}
              <div
                role="tablist"
                aria-label="Motivo de contacto con cabina"
                className="mt-6 flex flex-wrap gap-2"
              >
                {TOPICS.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === topic;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTopic(item.id)}
                      className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        isActive ? 'text-white' : 'text-[#C9C1BC] hover:text-white bg-white/[0.05]'
                      }`}
                    >
                      {isActive && (
                        <m.span
                          layoutId="cabinaTopicPill"
                          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-mia-orange"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSendWhatsApp} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="cabina-message" className="sr-only">
                    Escribe tu mensaje para cabina
                  </label>
                  <textarea
                    id="cabina-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={activeTopic.placeholder}
                    className="w-full resize-none rounded-xl bg-white/[0.06] border border-white/12 px-4 py-3 text-sm sm:text-base text-white placeholder:text-[#9C948F] focus:border-mia-orange focus:bg-white/[0.09] transition-colors outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-[#A8A09B] tabular-nums">
                    Destino: {contact.whatsappNumber}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-mia-orange px-6 py-3 text-sm font-semibold text-white hover:bg-mia-orange-deep transition-all duration-300 hover:shadow-[0_12px_28px_-10px_rgba(245,130,38,0.65)] active:scale-[0.98] cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    Enviar por WhatsApp
                  </button>
                </div>
              </form>
            </SpotlightCard>
          </ScrollReveal>

          {/* Right: Stacked Asymmetric Brand Cards (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Cobalt Blue Featured Instagram Card */}
            <ScrollReveal delay={0.2} className="flex-1">
              <SpotlightCard
                spotlightColor="rgba(255, 255, 255, 0.2)"
                className="h-full rounded-2xl bg-mia-blue text-white transition-transform duration-400 hover:-translate-y-1 shadow-[0_20px_50px_-24px_rgba(35,107,181,0.65)]"
              >
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-6 sm:p-7 flex flex-col justify-between gap-6 h-full"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                      <Instagram className="h-5 w-5" />
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-white/80 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Instagram {contact.instagramHandle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#DCEBFF]">
                      Detrás de cámaras en cabina, concursos semanales, invitados y la agenda de
                      los Altos Mirandinos.
                    </p>
                  </div>
                </a>
              </SpotlightCard>
            </ScrollReveal>

            {/* Bottom Card: X + Physical Studio Anchor */}
            <ScrollReveal delay={0.32} className="flex-1">
              <SpotlightCard
                spotlightColor="rgba(35, 107, 181, 0.14)"
                className="h-full rounded-2xl bg-mia-card border border-mia-ink/10 hover:border-mia-ink/30 transition-all duration-400 hover:-translate-y-1"
              >
                <div className="p-6 sm:p-7 flex flex-col justify-between gap-6 h-full">
                  <a
                    href={contact.xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mia-console text-white border border-white/10 shrink-0">
                        <Radio className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-mia-ink">
                          X (Twitter) · {contact.xHandle}
                        </h3>
                        <p className="text-xs text-mia-muted">
                          Noticias al minuto y menciones en vivo
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-mia-muted group-hover:text-mia-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0" />
                  </a>

                  <div className="pt-4 border-t border-mia-ink/10 flex items-start gap-2.5 text-xs text-mia-muted">
                    <MapPin className="h-4 w-4 text-mia-orange shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{address}</span>
                  </div>
                </div>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
