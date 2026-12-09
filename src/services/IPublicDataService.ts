import type { HorarioDiaDTO } from './dtos/HorarioDiaDTO'
import type { ServicioDTO } from './dtos/ServicioDTO'

/**
 * Lecturas de la portada (horario y servicios). Van con un fetch ligero a la
 * API de Supabase, sin cargar su librería, y se piden una sola vez por visita
 * aunque las usen varias secciones. Si fallan, devuelven los datos estáticos.
 */
export interface IPublicDataService {
  /** Horario de los 7 días, de lunes a domingo. */
  getHorario: () => Promise<HorarioDiaDTO[]>;
  /** Servicios activos, en su orden. */
  getServicios: () => Promise<ServicioDTO[]>;
}
