// #region Imports
import { generarRejilla, addMinutes, MINUTES_PER_DAY } from '../../../utils/availability'
import { startOfDay, formatLongDate, formatTime } from '../../../utils/dates'
import { EstadoCitaEnum } from '../../../services/enums/EstadoCitaEnum'
import { EstadoHuecoEnum } from '../../../services/enums/EstadoHuecoEnum'
import { AgendaService } from '../../../services/AgendaService'
import { ConfigurationService } from '../../../services/ConfigurationService'
import { horarioDelDia } from '../../../utils/schedule'
import type { CitaDTO } from '../../../services/dtos/CitaDTO'
import type { HorarioDiaDTO } from '../../../services/dtos/HorarioDiaDTO'
import type { HuecoDTO } from '../../../services/dtos/HuecoDTO'
// #endregion

// #region Constantes
// En el panel las horas van de media en media hora, como en la web (más la hora justo al acabar otra cita).
const GRANULARIDAD_PANEL_MIN = 30

// En el panel se puede apuntar una cita también hoy más temprano: el "ahora" es el origen de los tiempos.
const AHORA_PANEL = 0

// Móvil español: 9 cifras que empiezan por 6, 7, 8 o 9.
const PATRON_MOVIL = /^[6789]\d{8}$/

// Todo lo que no sea una cifra (espacios, guiones, prefijo con +).
const PATRON_NO_CIFRAS = /\D/g

// Enlace de WhatsApp con el prefijo de España.
const URL_WHATSAPP = 'https://wa.me/34'

/** Mensaje cuando no se pueden leer las citas para calcular las horas libres. */
export const ERROR_CARGAR_HORAS = 'No se pudieron cargar las horas libres. Revisa la conexión y vuelve a elegir el día.'
// #endregion

/** Parámetros de huecosDelDia. */
interface OpcionesHuecosDelDia {
  /** Día a calcular. */
  fecha: Date;
  /** Duración del servicio en minutos. */
  duracion: number;
  /** Horario de la semana. */
  horario: HorarioDiaDTO[];
  /** Cita que se está moviendo: su propio hueco cuenta como libre. */
  excluirId?: CitaDTO['id'];
}

/**
 * Horas libres de un día para un servicio de `duracion` minutos, de cuarto en
 * cuarto. Si no se puede leer la agenda, lanza el error (no se ofrecen horas a ciegas). `excluirId` es la cita que se está moviendo: su propio hueco cuenta
 * como libre. En el panel se permite también hoy más temprano (ahora = 0).
 */
export const huecosDelDia = async ({ fecha, duracion, horario, excluirId }: OpcionesHuecosDelDia): Promise<HuecoDTO[]> => {
  const desde = startOfDay(fecha)
  const hasta = addMinutes(desde, MINUTES_PER_DAY)
  const [citas, bloqueos, aperturas] = await Promise.all([
    AgendaService.listarCitas(desde, hasta),
    AgendaService.listarBloqueos(desde, hasta),
    ConfigurationService.listarAperturas(desde, hasta),
  ])
  const result = generarRejilla({
    fecha,
    duracionMin: duracion,
    // Con las aperturas extra de ese día (un sábado que se abre aparte).
    horario: horarioDelDia(fecha, horario, aperturas),
    citas: citas.filter((c) => c.estado !== EstadoCitaEnum.Cancelada && c.id !== excluirId),
    bloqueos,
    ahora: new Date(AHORA_PANEL),
    granularidadMin: GRANULARIDAD_PANEL_MIN,
  }).filter((s) => s.estado === EstadoHuecoEnum.Libre)
  return result
}

/** Enlace de WhatsApp para mandar `texto` al cliente; null si el móvil no es válido. */
export const buildWhatsappLink = (movil: string | null | undefined, texto: string): string | null => {
  const limpio = (movil || '').replace(PATRON_NO_CIFRAS, '')
  if (!PATRON_MOVIL.test(limpio)) return null
  const result = `${URL_WHATSAPP}${limpio}?text=${encodeURIComponent(texto)}`
  return result
}

/**
 * WhatsApp para decirle al cliente que se le anula la cita, con el día y la
 * hora y ofreciéndole otro hueco. null si la cita no tiene un móvil válido.
 */
export const buildCancelWhatsappLink = (cita: CitaDTO): string | null => {
  const inicio = new Date(cita.inicio)
  const nombre = cita.clienteNombre.trim().split(' ')[0]
  const cuando = `${formatLongDate(inicio).toLowerCase()} a las ${formatTime(inicio)}`
  const result = buildWhatsappLink(
    cita.clienteMovil,
    `Hola ${nombre}, soy Adrián, de A.S Barbería. Te escribo porque tengo que anular tu cita del ${cuando}. ` +
      'Perdona las molestias. Si quieres, dime qué día te viene bien y te busco otro hueco.'
  )
  return result
}
