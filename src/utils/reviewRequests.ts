// Recuerda en este móvil a qué citas ya se les pidió la reseña, para que el
// botón del panel cambie a «Reseña pedida» y Adrián no la pida dos veces.
// Solo se guardan los id de las citas, nada del cliente.

// #region Constantes
// Clave del localStorage con los id de las citas a las que se pidió reseña.
const CLAVE_RESENAS_PEDIDAS = 'panel-resenas-pedidas'

// Cuántos id se guardan como mucho (los más recientes).
const MAX_GUARDADAS = 300
// #endregion

/** Id de las citas a las que ya se pidió la reseña en este móvil. */
const leer = (): string[] => {
  // Si el localStorage está corrupto o bloqueado, se empieza de cero.
  try {
    const result = JSON.parse(localStorage.getItem(CLAVE_RESENAS_PEDIDAS) || '[]') as unknown
    return Array.isArray(result) ? result.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

/** Indica si a la cita `id` ya se le pidió la reseña desde este móvil. */
export const resenaPedida = (id: number | string): boolean => {
  const result = leer().includes(String(id))
  return result
}

/** Apunta que a la cita `id` se le acaba de pedir la reseña. */
export const marcarResenaPedida = (id: number | string): void => {
  const clave = String(id)
  const ids = [...leer().filter((x) => x !== clave), clave].slice(-MAX_GUARDADAS)
  // Si no se puede guardar, solo se pierde el recordatorio visual.
  try {
    localStorage.setItem(CLAVE_RESENAS_PEDIDAS, JSON.stringify(ids))
  } catch {
    // Nada que hacer.
  }
}
