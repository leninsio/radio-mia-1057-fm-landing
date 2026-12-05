const MARQUEE_ITEMS = [
  '105.7 FM EN VIVO',
  'CARRIZAL · LOS TEQUES · SAN ANTONIO',
  'STREAMING HD 24/7',
  'POP · SALSA · BALADAS · MERENGUE · URBANO',
  'MÁS QUE RADIO... LA MEJOR RADIO',
  'ALTOS MIRANDINOS · ESTADO MIRANDA',
];

export function BroadcastMarquee() {
  return (
    <div
      aria-label="Cinta informativa de Radio Mía 105.7 FM"
      className="relative overflow-hidden bg-mia-console text-white border-y border-white/10 py-3.5 select-none"
    >
      <div className="mia-marquee-track flex w-max items-center gap-10">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-10 shrink-0" aria-hidden={dup === 1}>
            {MARQUEE_ITEMS.map((item) => (
              <div key={`${dup}-${item}`} className="flex items-center gap-10">
                <span className="font-display text-xs sm:text-sm font-bold tracking-[0.14em] text-[#EFEAE6] whitespace-nowrap">
                  {item}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-mia-orange shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
