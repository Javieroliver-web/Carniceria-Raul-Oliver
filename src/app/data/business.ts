/**
 * Datos de contacto y horario del negocio.
 * Fuente única: si cambia un teléfono o un horario, se cambia aquí y se
 * actualiza en toda la web (cabecera, contacto, pie y botón de WhatsApp).
 *
 * El horario de `index.html` (JSON-LD para Google) debe mantenerse en sintonía
 * con `openingHours` de este fichero.
 */

const MAPS_QUERY = 'Calle José Montoto y González de Hoyuela 6, Lora del Río, Sevilla';

export const business = {
  name: 'Carnicería y Charcutería Raúl Oliver',
  phone: '+34625468165',
  phoneDisplay: '+34 625 468 165',
  /** Número en formato wa.me (sin + ni espacios). */
  whatsapp: '34625468165',
  whatsappMessage: 'Hola, me gustaría hacer una consulta sobre un pedido.',
  email: 'rauloliver81@icloud.com',
  street: 'C/ José Montoto y González de Hoyuela, 6',
  locality: '41440 – Lora del Río, Sevilla',
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`,
  mapsEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&t=&z=17&ie=UTF8&iwloc=&output=embed`,
  facebook: 'https://www.facebook.com/people/Carnicer%C3%ADa-raul-Oliver/100057560074868/',
  instagram: 'https://www.instagram.com/carniceria_raul_oliver/',
} as const;

export const whatsappUrl = `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(business.whatsappMessage)}`;

/** Tramos de apertura por día de la semana (0 = domingo), en hora local de Madrid. */
type Interval = { open: string; close: string };

const WEEKDAY_HOURS: Interval[] = [
  { open: '09:00', close: '14:00' },
  { open: '17:00', close: '20:30' },
];

export const openingHours: Record<number, Interval[]> = {
  0: [],
  1: WEEKDAY_HOURS,
  2: WEEKDAY_HOURS,
  3: WEEKDAY_HOURS,
  4: WEEKDAY_HOURS,
  5: WEEKDAY_HOURS,
  6: [{ open: '09:00', close: '14:30' }],
};

/** Horario tal y como se muestra en la web. */
export const schedule = [
  { day: 'Lunes – Viernes', hours: '9:00 – 14:00 / 17:00 – 20:30' },
  { day: 'Sábados', hours: '9:00 – 14:30' },
  { day: 'Domingos y festivos', hours: 'Cerrado' },
];

/**
 * Días en que la tienda no abre, además de los domingos. Es la misma lista que
 * `festivos.json` del gestor de pedidos: si cambia una, cambia la otra. Para
 * vacaciones o un cierre puntual, añade aquí la fecha y el motivo (se enseña).
 * Fuentes: BOJA, Decreto 101/2025 y Resolución de 6/10/2025 (2026), Decreto
 * 84/2026 (Andalucía 2027) y BOJA 210 de 29/10/2026 (locales de 2027).
 */
export const festivos: Record<string, string> = {
  '2026-12-07': 'Día de la Constitución',
  '2026-12-08': 'Inmaculada Concepción',
  '2026-12-25': 'Navidad',

  '2027-01-01': 'Año Nuevo',
  '2027-01-06': 'Día de Reyes',
  '2027-03-01': 'Día de Andalucía',
  '2027-03-25': 'Jueves Santo',
  '2027-03-26': 'Viernes Santo',
  '2027-05-01': 'Fiesta del Trabajo',
  '2027-05-27': 'Fiesta local de Lora del Río',
  '2027-08-16': 'Asunción de la Virgen',
  '2027-09-08': 'Fiesta local de Lora del Río',
  '2027-10-12': 'Fiesta Nacional de España',
  '2027-11-01': 'Todos los Santos',
  '2027-12-06': 'Día de la Constitución',
  '2027-12-08': 'Inmaculada Concepción',
  '2027-12-25': 'Navidad',
};

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTH_NAMES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const pretty = (hhmm: string) => hhmm.replace(/^0/, '');

/**
 * Día y hora actuales en Lora del Río, independientemente de la zona horaria del
 * visitante (un cliente mirando la web desde el extranjero vería mal el estado).
 */
function nowInMadrid(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';

  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  };
}

/** Fecha (AAAA-MM-DD) `days` días después, con su día de la semana. */
function dayAfter(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return { date: d.toISOString().slice(0, 10), weekday: d.getUTCDay(), day: d.getUTCDate(), month: d.getUTCMonth() };
}

export type OpenState = { open: boolean; label: string };

/** Estado de apertura ("Abierto ahora", "Cerrado · abre el lunes a las 9:00"), contando los festivos. */
export function getOpenState(now: Date = new Date(), closedDays: Record<string, string> = festivos): OpenState {
  const { date, minutes } = nowInMadrid(now);
  const reason = closedDays[date];
  const closed = reason ? `Cerrado hoy: ${reason}` : 'Cerrado';

  // Hoy, y si no, la siguiente apertura (dos meses bastan para las vacaciones más largas).
  for (let offset = 0; offset < 60; offset++) {
    const next = dayAfter(date, offset);
    if (closedDays[next.date]) continue;

    for (const slot of openingHours[next.weekday] ?? []) {
      if (offset === 0 && minutes >= toMinutes(slot.open)) {
        if (minutes < toMinutes(slot.close)) {
          return { open: true, label: `Abierto ahora · cierra a las ${pretty(slot.close)}` };
        }
        continue;
      }
      const weekday = `el ${DAY_NAMES[next.weekday]}`;
      const when =
        offset === 0 ? 'hoy' : offset === 1 ? 'mañana' : offset < 7 ? weekday : `${weekday} ${next.day} de ${MONTH_NAMES[next.month]}`;
      return { open: false, label: `${closed} · abre ${when} a las ${pretty(slot.open)}` };
    }
  }

  return { open: false, label: 'Cerrado ahora mismo' };
}
