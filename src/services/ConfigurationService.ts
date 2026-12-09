import { supabase } from './SupabaseService'
import { ERROR_SIN_SUPABASE } from './SupabaseConstants'
import { HORARIO } from '../data/openingHours'
import { SERVICIOS } from '../data/services'
import { TablaSupabaseEnum } from './enums/TablaSupabaseEnum'
import { FuncionSupabaseEnum } from './enums/FuncionSupabaseEnum'
import type { ResultadoOperacionDTO } from './dtos/ResultadoOperacionDTO'
import type { AperturaDTO } from './dtos/AperturaDTO'
import type { IConfigurationService } from './IConfigurationService'
import { aHorarioDTO, aServicioDTO, aFilaServicio } from './ConfigurationMapper'
import type { FilaHorario, FilaServicio } from './ConfigurationMapper'
// Se reexportan: el panel los importa desde aquí.
export { NOMBRES_DIAS, ORDEN_DIAS } from './ConfigurationMapper'

// #region Constantes
// Para borrar todas las filas de una tabla (Supabase pide un filtro).
const ID_MINIMO = 0

// Mensajes de las aperturas extra.
const ERROR_LEER_APERTURAS = 'No se pudieron leer los días abiertos fuera de horario.'
const ERROR_GUARDAR_APERTURA = 'No se pudo guardar. Revisa la conexión.'

// Código de Supabase cuando la función de la BD no existe (migración sin ejecutar).
const CODIGO_FUNCION_NO_EXISTE = 'PGRST202'
// #endregion

// #region Horario
const getHorario: IConfigurationService['getHorario'] = async () => {
  if (!supabase) return HORARIO

  const { data, error } = await supabase
    .from(TablaSupabaseEnum.Horario)
    .select('dia_semana, hora_inicio, hora_fin')
    .order('dia_semana', { ascending: true })
    .order('hora_inicio', { ascending: true })

  // Sin conexión se usa el horario fijo; pero si Adrián lo ha dejado vacío, es que cierra todos los días.
  if (error) return HORARIO
  const result = aHorarioDTO((data as FilaHorario[] | null) ?? [])
  return result
}

/**
 * Guarda con la función de la BD que borra y escribe en una sola operación (o
 * todo o nada). Si esa función aún no existe (migracion-calidad.sql sin
 * ejecutar), devuelve null y se guarda a la antigua.
 */
const guardarDeUnaVez = async (funcion: FuncionSupabaseEnum, filas: object[]): Promise<ResultadoOperacionDTO | null> => {
  if (!supabase) return { ok: false, error: ERROR_SIN_SUPABASE }
  const { error } = await supabase.rpc(funcion, { p_filas: filas })
  if (error?.code === CODIGO_FUNCION_NO_EXISTE) return null
  const result: ResultadoOperacionDTO = error ? { ok: false, error: error.message } : { ok: true }
  return result
}

const guardarHorario: IConfigurationService['guardarHorario'] = async (dias) => {
  if (!supabase) return { ok: false, error: ERROR_SIN_SUPABASE }

  const nuevas: FilaHorario[] = dias.flatMap((d) =>
    d.tramos
      .filter(([inicio, fin]) => inicio && fin && fin > inicio)
      .map(([inicio, fin]) => ({ dia_semana: d.dia, hora_inicio: inicio, hora_fin: fin }))
  )
  const deUnaVez = await guardarDeUnaVez(FuncionSupabaseEnum.GuardarHorario, nuevas)
  if (deUnaVez) return deUnaVez

  const { error: errorBorrar } = await supabase.from(TablaSupabaseEnum.Horario).delete().gte('id', ID_MINIMO)
  if (errorBorrar) return { ok: false, error: errorBorrar.message }

  if (nuevas.length > 0) {
    const { error } = await supabase.from(TablaSupabaseEnum.Horario).insert(nuevas)
    if (error) return { ok: false, error: error.message }
  }
  return { ok: true }
}
// #endregion

// #region Servicios
const getServicios: IConfigurationService['getServicios'] = async () => {
  if (!supabase) return SERVICIOS

  // Con '*' (y no una lista de columnas): si falta una columna nueva porque
  // aún no se ha ejecutado su migración, sigue leyendo en vez de fallar.
  const { data, error } = await supabase
    .from(TablaSupabaseEnum.Servicios)
    .select('*')
    .order('orden', { ascending: true })
    .order('id', { ascending: true })

  const filas = (data as FilaServicio[] | null) ?? []
  // Sin conexión se usan los servicios fijos; si Adrián los ha borrado todos, no hay ninguno.
  if (error) return SERVICIOS
  return filas.map(aServicioDTO)
}

const guardarServicios: IConfigurationService['guardarServicios'] = async (lista) => {
  if (!supabase) return { ok: false, error: ERROR_SIN_SUPABASE }

  const filas = lista
    .filter((s) => (s.nombre || '').trim() && Number(s.duracion) > 0)
    .map((s, i) => ({ ...aFilaServicio(s), orden: i + 1 }))

  const deUnaVez = await guardarDeUnaVez(FuncionSupabaseEnum.GuardarServicios, filas)
  if (deUnaVez) return deUnaVez

  const { error: errorBorrar } = await supabase.from(TablaSupabaseEnum.Servicios).delete().gte('id', ID_MINIMO)
  if (errorBorrar) return { ok: false, error: errorBorrar.message }

  if (filas.length > 0) {
    const { error } = await supabase.from(TablaSupabaseEnum.Servicios).insert(filas)
    if (error) return { ok: false, error: error.message }
  }
  return { ok: true }
}
// #endregion

// #region Aperturas extra
// Código de Postgres cuando la tabla no existe (migracion-aperturas.sql sin ejecutar).
const CODIGO_TABLA_NO_EXISTE = '42P01'

const listarAperturas: IConfigurationService['listarAperturas'] = async (desde, hasta) => {
  if (!supabase) return []
  const { data, error } = await supabase
    .from(TablaSupabaseEnum.Aperturas)
    .select('id, inicio, fin')
    .lt('inicio', hasta.toISOString())
    .gt('fin', desde.toISOString())
    .order('inicio', { ascending: true })
  // Sin la migración no hay aperturas, y eso no es un fallo.
  if (error?.code === CODIGO_TABLA_NO_EXISTE) return []
  if (error) throw new Error(ERROR_LEER_APERTURAS)
  return (data as AperturaDTO[] | null) ?? []
}

const crearApertura: IConfigurationService['crearApertura'] = async (inicio, fin) => {
  if (!supabase) return { ok: false, error: ERROR_SIN_SUPABASE }
  const { error } = await supabase.from(TablaSupabaseEnum.Aperturas).insert({ inicio: inicio.toISOString(), fin: fin.toISOString() })
  const result: ResultadoOperacionDTO = error ? { ok: false, error: ERROR_GUARDAR_APERTURA } : { ok: true }
  return result
}

const borrarApertura: IConfigurationService['borrarApertura'] = async (id) => {
  if (!supabase) return { ok: false, error: ERROR_SIN_SUPABASE }
  const { error } = await supabase.from(TablaSupabaseEnum.Aperturas).delete().eq('id', id)
  const result: ResultadoOperacionDTO = error ? { ok: false, error: ERROR_GUARDAR_APERTURA } : { ok: true }
  return result
}
// #endregion

/** Horario, servicios y aperturas extra editables desde el panel. */
export const ConfigurationService: IConfigurationService = {
  getHorario,
  guardarHorario,
  getServicios,
  guardarServicios,
  listarAperturas,
  crearApertura,
  borrarApertura,
}
