export type SchedulePeriod = 'manana' | 'tarde' | 'noche';

export interface ScheduleSlot {
  id: string;
  startHour: number;
  endHour: number;
  timeRange: string;
  title: string;
  description: string;
  genre: string;
  period: SchedulePeriod;
  mood: string;
}

/**
 * Bloques de referencia editables por la gerencia de programación de Radio Mía 105.7 FM.
 * Horario en zona horaria de Venezuela (VET, UTC-4).
 */
export const SCHEDULE_SLOTS: ScheduleSlot[] = [
  {
    id: 'amanecer',
    startHour: 6,
    endHour: 9,
    timeRange: '06:00 — 09:00',
    title: 'Mañanas en los Altos',
    description:
      'Noticias locales de Carrizal, Los Teques y San Antonio, reporte vial y éxitos pop para arrancar el día con energía.',
    genre: 'Informativo · Pop',
    period: 'manana',
    mood: 'Energía matutina y actualidad local',
  },
  {
    id: 'media-manana',
    startHour: 9,
    endHour: 12,
    timeRange: '09:00 — 12:00',
    title: 'Contigo en Cabina',
    description:
      'Entrevistas a protagonistas de la comunidad, saludos por WhatsApp y los clásicos latinos que nunca pasan de moda.',
    genre: 'Baladas · Variedades',
    period: 'manana',
    mood: 'Cercanía, entrevistas y clásicos',
  },
  {
    id: 'mediodia',
    startHour: 12,
    endHour: 15,
    timeRange: '12:00 — 15:00',
    title: 'Mediodía Tropical',
    description:
      'Salsa, merengue y ritmo bailable para levantar el ánimo en el almuerzo y toda la jornada de mediodía.',
    genre: 'Salsa · Merengue',
    period: 'tarde',
    mood: 'Ritmo tropical y sabor en vivo',
  },
  {
    id: 'tarde',
    startHour: 15,
    endHour: 18,
    timeRange: '15:00 — 18:00',
    title: 'Conexión 105.7',
    description:
      'Los temas más pedidos de la tarde, dedicatorias directas desde cabina y lo más reciente del pop y el género urbano.',
    genre: 'Pop · Urbano',
    period: 'tarde',
    mood: 'Tendencias y complacencias en vivo',
  },
  {
    id: 'retorno',
    startHour: 18,
    endHour: 21,
    timeRange: '18:00 — 21:00',
    title: 'De Regreso a Casa',
    description:
      'Compañía en la vía, resumen informativo de cierre de jornada y una selección musical continua para desconectar.',
    genre: 'Éxitos · Actualidad',
    period: 'noche',
    mood: 'Resumen del día y buena compañía',
  },
  {
    id: 'noche',
    startHour: 21,
    endHour: 6,
    timeRange: '21:00 — 06:00',
    title: 'Mía Sin Pausas',
    description:
      'Selección musical ininterrumpida en streaming HD las 24 horas para quienes nos acompañan en la noche y madrugada.',
    genre: 'Música Continua',
    period: 'noche',
    mood: 'Rotación musical continua 24/7',
  },
];

export function getCaracasTime(date = new Date()): { hour: number; minute: number; formatted: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Caracas',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);

    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? date.getHours()) % 24;
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? date.getMinutes());
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return { hour, minute, formatted: `${hh}:${mm}` };
  } catch {
    const hour = date.getHours();
    const minute = date.getMinutes();
    return {
      hour,
      minute,
      formatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    };
  }
}

export function getCurrentScheduleSlot(hour: number): ScheduleSlot {
  const match = SCHEDULE_SLOTS.find((slot) => {
    if (slot.startHour < slot.endHour) {
      return hour >= slot.startHour && hour < slot.endHour;
    }
    return hour >= slot.startHour || hour < slot.endHour;
  });
  return match ?? SCHEDULE_SLOTS[0];
}

export function getSlotProgress(slot: ScheduleSlot, hour: number, minute: number): number {
  const nowMinutes = hour * 60 + minute;
  const startMinutes = slot.startHour * 60;
  const endMinutes = slot.endHour * 60;

  if (slot.startHour < slot.endHour) {
    const total = endMinutes - startMinutes;
    const elapsed = nowMinutes - startMinutes;
    return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
  }

  // Overnight slot (e.g., 21:00 -> 06:00)
  const total = 24 * 60 - startMinutes + endMinutes;
  const elapsed = nowMinutes >= startMinutes ? nowMinutes - startMinutes : 24 * 60 - startMinutes + nowMinutes;
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}
