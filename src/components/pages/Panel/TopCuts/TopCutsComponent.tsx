// #region Imports
import { useEffect, useState } from 'react'
import type { FunctionComponent } from 'react'
import { ExternalLink } from 'lucide-react'
import SectionHeaderComponent from '../Controls/SectionHeader/SectionHeaderComponent'
import SkeletonComponent from '../Controls/Skeleton/SkeletonComponent'
import { GALERIA } from '../../../../data/gallery'
import { CortesPedidosService } from '../../../../services/CortesPedidosService'
import type { CortePedidoDTO } from '../../../../services/dtos/CortePedidoDTO'
import type { ITopCutsProps } from './ITopCutsProps'
// #endregion

// #region Constantes
// Periodos que se pueden mirar.
const PERIODOS = [
  { dias: 30, texto: 'Último mes' },
  { dias: 366, texto: 'Último año' },
]
// #endregion

/**
 * Cortes más pedidos: cuántas veces se ha pulsado «Quiero este corte» en
 * cada foto de la galería. Sirve para saber qué gusta (y qué subir más a
 * Instagram). Solo cuenta pulsaciones, no quién.
 */
const TopCutsComponent: FunctionComponent<ITopCutsProps> = ({ activa = false }) => {
  // #region Declaraciones, variables y hooks
  const [dias, setDias] = useState<number>(PERIODOS[0].dias)
  // Sin cargar aún (undefined) o sin poder leer (null).
  const [filas, setFilas] = useState<CortePedidoDTO[] | null | undefined>(undefined)

  useEffect(() => {
    if (!activa) return undefined
    let vivo = true
    const cargar = async () => {
      const result = await CortesPedidosService.masPedidos(dias)
      if (vivo) setFilas(result)
    }
    void cargar()
    return () => {
      vivo = false
    }
  }, [activa, dias])

  const elegir = (n: number) => {
    setFilas(undefined)
    setDias(n)
  }

  const maximo = Math.max(1, ...(filas ?? []).map((f) => f.veces))
  // #endregion

  // #region Renderizado
  return (
    <>
      <SectionHeaderComponent
        kicker="La web"
        title="Cortes más pedidos"
        help="Las veces que alguien ha pulsado «Quiero este corte» en cada foto de la galería (y le ha escrito por WhatsApp)."
      />

      <div role="group" aria-label="Periodo" className="mb-5 flex gap-2">
        {PERIODOS.map((p) => (
          <button
            key={p.dias}
            type="button"
            aria-pressed={dias === p.dias}
            onClick={() => elegir(p.dias)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              dias === p.dias ? 'bg-tinta text-hueso' : 'border border-tinta/15 bg-white text-tinta hover:border-tinta'
            }`}
          >
            {p.texto}
          </button>
        ))}
      </div>

      {filas === undefined && <SkeletonComponent rows={4} height="h-24" />}

      {filas === null && (
        <p className="rounded-2xl bg-white p-6 text-sm text-tinta/60">
          No se ha podido cargar. Si es la primera vez, falta activar el contador en la base de datos.
        </p>
      )}

      {filas?.length === 0 && (
        <p className="rounded-2xl bg-white p-6 text-sm text-tinta/60">
          Todavía nadie ha pedido un corte desde la galería en este periodo.
        </p>
      )}

      {filas && filas.length > 0 && (
        <ol className="flex flex-col gap-3">
          {filas.map((f, i) => {
            const foto = GALERIA.find((g) => g.id === f.trabajo)
            return (
              <li key={f.trabajo} className="flex items-center gap-4 rounded-2xl bg-white p-3 pr-5">
                <span className="w-6 text-center font-display text-xl font-bold text-tinta/40">{i + 1}</span>
                {foto && (
                  <img src={foto.src} alt="" className="h-20 w-[2.8rem] shrink-0 rounded-lg object-cover" loading="lazy" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{foto?.titulo ?? f.trabajo}</p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-tinta/5">
                    <div className="h-full rounded-full bg-acento" style={{ width: `${(f.veces / maximo) * 100}%` }} />
                  </div>
                </div>
                <span className="font-display text-2xl font-bold tabular-nums">{f.veces}</span>
                <a
                  href={`/corte/${f.trabajo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Ver este corte en la web"
                  className="text-tinta/40 transition-colors hover:text-tinta"
                >
                  <ExternalLink size={18} />
                </a>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
  // #endregion
}

export default TopCutsComponent
