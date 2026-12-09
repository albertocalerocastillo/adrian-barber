// Contador de «Quiero este corte» (ver supabase/migracion-cortes-pedidos.sql).
// Como PublicDataService, va con fetch a la API REST de Supabase y no con la
// librería, para no cargarla en la portada.
import { FuncionSupabaseEnum } from './enums/FuncionSupabaseEnum'
import type { ICortesPedidosService } from './ICortesPedidosService'
import type { CortePedidoDTO } from './dtos/CortePedidoDTO'

// #region Constantes
const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL as string | undefined
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
// #endregion

/** Llama a una función de la base de datos; null si no hay Supabase o falla. */
const llamar = async (funcion: FuncionSupabaseEnum, datos: object, salirDeLaPagina = false): Promise<Response | null> => {
  if (!URL_SUPABASE || !ANON_KEY) return null
  try {
    const result = await fetch(`${URL_SUPABASE}/rest/v1/rpc/${funcion}`, {
      method: 'POST',
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
      // El pedido se apunta justo cuando se abre WhatsApp: keepalive hace que
      // llegue aunque el navegador deje la página.
      keepalive: salirDeLaPagina,
    })
    return result.ok ? result : null
  } catch {
    return null
  }
}

export const CortesPedidosService: ICortesPedidosService = {
  registrar: (trabajo) => {
    void llamar(FuncionSupabaseEnum.RegistrarCortePedido, { p_trabajo: trabajo }, true)
  },
  masPedidos: async (dias) => {
    const respuesta = await llamar(FuncionSupabaseEnum.CortesMasPedidos, { p_dias: dias })
    if (!respuesta) return null
    try {
      const filas = (await respuesta.json()) as { trabajo: string; veces: number | string }[]
      const result: CortePedidoDTO[] = filas.map((f) => ({ trabajo: f.trabajo, veces: Number(f.veces) }))
      return result
    } catch {
      return null
    }
  },
}
