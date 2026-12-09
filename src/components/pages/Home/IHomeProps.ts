import type { PaginaEstilo } from '../../../data/cortes'

/** Propiedades de HomeComponent. */
export interface IHomeProps {
  /** Página de un estilo: cambia la portada por la del estilo y abre la galería con él. */
  pagina?: PaginaEstilo;
}
