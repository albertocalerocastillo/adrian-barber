// Traducción entre las filas de Supabase (horario y servicios) y los DTO de la
// web. Sin dependencias de Supabase: lo usan tanto ConfigurationService (panel
// y reserva, con el cliente de Supabase) como PublicDataService (portada, con
// un fetch ligero).
import type { HorarioDiaDTO } from './dtos/HorarioDiaDTO'
import type { ServicioDTO } from './dtos/ServicioDTO'

// #region Constantes
/** Nombre de cada día, por su número (Date.getDay()). */
export const NOMBRES_DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

/** Orden de presentación: lunes primero, domingo al final. */
export const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0]

// Icono de un servicio sin icono.
const ICONO_POR_DEFECTO = 'Scissors'

// Longitud de "HH:MM" (Postgres devuelve "HH:MM:SS").
const LONGITUD_HORA = 5
// #endregion

// #region Horario
/** Fila de la tabla `horario`. */
export interface FilaHorario {
  /** Día de la semana (0 = domingo). */
  dia_semana: number;
  /** Inicio del tramo ("HH:MM:SS"). */
  hora_inicio: string;
  /** Fin del tramo ("HH:MM:SS"). */
  hora_fin: string;
}

/** Filas de `horario` → los 7 días de lunes a domingo, con sus tramos. */
export const aHorarioDTO = (filas: FilaHorario[]): HorarioDiaDTO[] => {
  const result: HorarioDiaDTO[] = ORDEN_DIAS.map((dia) => ({
    dia,
    nombre: NOMBRES_DIAS[dia],
    tramos: filas
      .filter((f) => f.dia_semana === dia)
      .map((f): [string, string] => [f.hora_inicio.slice(0, LONGITUD_HORA), f.hora_fin.slice(0, LONGITUD_HORA)]),
  }))
  return result
}
// #endregion

// #region Servicios
// En Supabase las columnas son `duracion_min` y `reserva_online`, así que se
// traducen en ambos sentidos para no tocar a quien los usa.

/** Fila de la tabla `servicios`. */
export interface FilaServicio {
  /** Identificador de la fila. */
  id?: number;
  /** Nombre del servicio. */
  nombre: string;
  /** Qué incluye. */
  descripcion: string | null;
  /** Duración en minutos. */
  duracion_min: number;
  /** Precio en euros (Postgres lo puede devolver como texto). */
  precio: number | string;
  /** Nombre del icono de lucide-react. */
  icono: string | null;
  /** Si es el servicio estrella. */
  destacado: boolean | null;
  /** Si se ofrece. */
  activo: boolean | null;
  /** Si se puede reservar desde la web. */
  reserva_online?: boolean | null;
  /** Posición en la carta. */
  orden?: number;
}

/** Fila de Supabase → ServicioDTO. */
export const aServicioDTO = (fila: FilaServicio): ServicioDTO => {
  const result: ServicioDTO = {
    id: fila.id ?? fila.nombre,
    nombre: fila.nombre,
    descripcion: fila.descripcion || '',
    duracion: fila.duracion_min,
    precio: Number(fila.precio),
    icono: fila.icono || ICONO_POR_DEFECTO,
    destacado: Boolean(fila.destacado),
    activo: fila.activo !== false,
    online: fila.reserva_online !== false,
  }
  return result
}

/** ServicioDTO → columnas de Supabase (sin id ni orden; los pone quien escribe). */
export const aFilaServicio = (servicio: ServicioDTO): FilaServicio => {
  const result: FilaServicio = {
    nombre: (servicio.nombre || '').trim(),
    descripcion: servicio.descripcion?.trim() ? servicio.descripcion.trim() : null,
    duracion_min: Number(servicio.duracion),
    precio: Number(servicio.precio) || 0,
    icono: servicio.icono || ICONO_POR_DEFECTO,
    destacado: Boolean(servicio.destacado),
    activo: servicio.activo !== false,
    reserva_online: servicio.online !== false,
  }
  return result
}
// #endregion
