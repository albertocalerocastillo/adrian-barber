import type { CortePedidoDTO } from './dtos/CortePedidoDTO'

/** Contador de «Quiero este corte». */
export interface ICortesPedidosService {
  /** Apunta que alguien ha pedido un trabajo. No falla nunca (si no se puede, no se apunta). */
  registrar: (trabajo: string) => void;
  /** Los más pedidos de los últimos días; null si no se pudo leer. */
  masPedidos: (dias: number) => Promise<CortePedidoDTO[] | null>;
}
