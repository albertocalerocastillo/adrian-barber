// Enlaces para guardar algo en el calendario del móvil: Google Calendar
// (Android) y archivo .ics (iPhone, Outlook y casi todos los demás).

/** Datos de un evento de calendario. */
export interface EventoCalendario {
  /** Título del evento. */
  titulo: string;
  /** Inicio. */
  inicio: Date;
  /** Fin. */
  fin: Date;
  /** Dirección. */
  lugar: string;
  /** Texto del recordatorio que salta en el móvil. */
  aviso: string;
  /** Minutos antes del inicio en que salta el recordatorio (0 = a la hora). */
  minutosAntes: number;
  /** Notas del evento (p. ej. el enlace para pedir cita). */
  detalles?: string;
}

/** Instante en UTC compacto, el formato de los calendarios: "20270104T090000Z". */
export const aUtcCompacto = (d: Date): string => {
  const result = d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return result
}

/** Escapa un texto para el formato .ics (comas, punto y coma y saltos). */
const textoIcs = (texto: string): string => texto.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')

/** Archivo .ics (como enlace data:), con su recordatorio. */
export const enlaceIcs = (evento: EventoCalendario): string => {
  const { titulo, inicio, fin, lugar, aviso, minutosAntes, detalles } = evento
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//A.S Barberia//Web//ES',
    'BEGIN:VEVENT',
    `UID:${inicio.getTime()}-${titulo.length}@as-barberia`,
    `DTSTAMP:${aUtcCompacto(new Date())}`,
    `DTSTART:${aUtcCompacto(inicio)}`,
    `DTEND:${aUtcCompacto(fin)}`,
    `SUMMARY:${textoIcs(titulo)}`,
    `LOCATION:${textoIcs(lugar)}`,
    ...(detalles ? [`DESCRIPTION:${textoIcs(detalles)}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${textoIcs(aviso)}`,
    `TRIGGER:-PT${minutosAntes}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const result = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`
  return result
}

/** Enlace que abre Google Calendar con el evento ya relleno. */
export const enlaceGoogleCalendar = (evento: EventoCalendario): string => {
  const { titulo, inicio, fin, lugar, detalles } = evento
  const result =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(titulo)}` +
    `&dates=${aUtcCompacto(inicio)}/${aUtcCompacto(fin)}` +
    `&location=${encodeURIComponent(lugar)}` +
    (detalles ? `&details=${encodeURIComponent(detalles)}` : '')
  return result
}
