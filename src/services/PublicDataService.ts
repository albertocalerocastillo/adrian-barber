// La portada solo LEE el horario y los servicios. Para eso no hace falta la
// librería de Supabase (cientos de KB que el móvil tenía que descargar y
// procesar antes de que la web respondiera): basta con un fetch a su API REST,
// con la misma anon key pública que usa la librería. El panel y la reserva,
// que sí escriben, siguen usando ConfigurationService.
import { HORARIO } from '../data/openingHours'
import { SERVICIOS } from '../data/services'
import { TablaSupabaseEnum } from './enums/TablaSupabaseEnum'
import { aHorarioDTO, aServicioDTO } from './ConfigurationMapper'
import type { FilaHorario, FilaServicio } from './ConfigurationMapper'
import type { IPublicDataService } from './IPublicDataService'
import type { HorarioDiaDTO } from './dtos/HorarioDiaDTO'
import type { ServicioDTO } from './dtos/ServicioDTO'

// #region Constantes
const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL as string | undefined
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// Consultas (formato PostgREST). Servicios con '*': si falta una columna nueva
// porque aún no se ha ejecutado su migración, sigue leyendo en vez de fallar.
const CONSULTA_HORARIO = `${TablaSupabaseEnum.Horario}?select=dia_semana,hora_inicio,hora_fin&order=dia_semana.asc,hora_inicio.asc`
const CONSULTA_SERVICIOS = `${TablaSupabaseEnum.Servicios}?select=*&order=orden.asc,id.asc`
// #endregion

/** Pide una consulta a la API REST de Supabase; null si no hay Supabase o falla. */
const leer = async <T,>(consulta: string): Promise<T[] | null> => {
  if (!URL_SUPABASE || !ANON_KEY) return null
  try {
    const respuesta = await fetch(`${URL_SUPABASE}/rest/v1/${consulta}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    })
    if (!respuesta.ok) return null
    const result = (await respuesta.json()) as T[]
    return result
  } catch {
    return null
  }
}

/** Horario de la BD; sin conexión, el fijo (si Adrián lo ha dejado vacío, es que cierra todos los días). */
const pedirHorario = async (): Promise<HorarioDiaDTO[]> => {
  const filas = await leer<FilaHorario>(CONSULTA_HORARIO)
  const result = filas ? aHorarioDTO(filas) : HORARIO
  return result
}

/** Servicios activos de la BD; sin conexión, los fijos (si Adrián los ha borrado todos, no hay ninguno). */
const pedirServicios = async (): Promise<ServicioDTO[]> => {
  const filas = await leer<FilaServicio>(CONSULTA_SERVICIOS)
  const result = (filas ? filas.map(aServicioDTO) : SERVICIOS).filter((s) => s.activo !== false)
  return result
}

// Una sola petición por visita, la compartan las secciones que la compartan.
let horario: Promise<HorarioDiaDTO[]> | null = null
let servicios: Promise<ServicioDTO[]> | null = null

const getHorario: IPublicDataService['getHorario'] = () => {
  horario ??= pedirHorario()
  return horario
}

const getServicios: IPublicDataService['getServicios'] = () => {
  servicios ??= pedirServicios()
  return servicios
}

/** Lecturas ligeras de la portada. */
export const PublicDataService: IPublicDataService = { getHorario, getServicios }
