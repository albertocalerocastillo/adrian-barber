// #region Imports
import type { FunctionComponent } from 'react'
import { Clock } from 'lucide-react'
import SectionHeadingComponent from '../../core/SectionHeading/SectionHeadingComponent'
import RevealComponent from '../../core/Reveal/RevealComponent'
import BookingButtonComponent from '../../core/BookingButton/BookingButtonComponent'
import StatusBadgeComponent from '../../core/StatusBadge/StatusBadgeComponent'
import { useBusinessStatus } from '../../../hooks/useBusinessStatus'
import { diaHoy, formatoTramos } from '../../../utils/schedule'
import { resumenHorario } from '../../../data/faq'
import { ButtonSizeEnum } from '../../../services/enums/ButtonSizeEnum'
import { RevealFromEnum } from '../../../services/enums/RevealFromEnum'
// #endregion

// #region Constantes
// Los días de la tabla entran escalonados tras la propia tabla (ms).
const RETARDO_DIAS_MS = 200
const RETARDO_DIA_MS = 50
// #endregion

/**
 * Horario semanal con el día de hoy resaltado y un badge en vivo de
 * "Abierto / Cerrado ahora". En escritorio, el título y el botón a la
 * izquierda y la tabla a la derecha; en móvil, uno debajo de otro.
 */
const OpeningHoursComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const { estado, horario, ahora } = useBusinessStatus()
  const hoy = diaHoy(ahora)
  const resumen = `${resumenHorario(horario)}. Escríbeme antes y te digo hueco.`
  // #endregion

  // #region Renderizado
  return (
    <section id="horario" className="overflow-x-clip bg-hueso py-24 md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          {/* El resumen sale del mismo horario que la tabla: no pueden contradecirse. */}
          <SectionHeadingComponent title="Horario" text={resumen} />

          <RevealComponent delay={120} className="mt-8 flex">
            <StatusBadgeComponent status={estado} />
          </RevealComponent>

          <RevealComponent delay={200} className="mt-8 hidden lg:block">
            <BookingButtonComponent size={ButtonSizeEnum.Lg} />
          </RevealComponent>
        </div>

        {/* Tabla de horario. */}
        <RevealComponent delay={120} from={RevealFromEnum.Right}>
          <ul className="overflow-hidden border border-hueso-200 bg-white shadow-xl shadow-tinta/5">
            {horario.map((d, i) => {
              const esHoy = d.dia === hoy
              const cerrado = d.tramos.length === 0
              return (
                <RevealComponent
                  as="li"
                  key={d.dia}
                  delay={RETARDO_DIAS_MS + i * RETARDO_DIA_MS}
                  className={`relative flex items-center justify-between border-b border-hueso-200 px-5 py-4 text-sm last:border-b-0 sm:px-6 md:py-5 md:text-base ${
                    esHoy ? 'bg-tinta text-hueso' : ''
                  }`}
                >
                  {esHoy && <span className="absolute inset-y-0 left-0 w-1 bg-acento" />}
                  <span
                    className={`flex items-center gap-2.5 font-medium ${
                      esHoy ? 'text-hueso' : 'text-tinta/80'
                    }`}
                  >
                    {esHoy && <Clock size={16} className="text-acento" />}
                    {d.nombre}
                    {esHoy && (
                      <span className="text-[0.6rem] uppercase tracking-widest text-acento">Hoy</span>
                    )}
                  </span>
                  {/* En el móvil, mañana y tarde una debajo de otra: en una sola
                      línea no caben junto al "Hoy" y se partían a la mitad. */}
                  <span
                    className={`flex flex-col items-end tabular-nums sm:flex-row sm:gap-2 ${
                      esHoy
                        ? cerrado
                          ? 'text-hueso/50'
                          : 'font-semibold text-acento'
                        : cerrado
                          ? 'text-tinta/35'
                          : 'text-tinta/70'
                    }`}
                  >
                    {cerrado
                      ? formatoTramos(d.tramos)
                      : d.tramos.map((tramo, t) => (
                          <span key={tramo.join()} className="whitespace-nowrap">
                            {t > 0 && <span className="hidden sm:inline">·&nbsp;&nbsp;</span>}
                            {formatoTramos([tramo])}
                          </span>
                        ))}
                  </span>
                </RevealComponent>
              )
            })}
          </ul>
        </RevealComponent>

        <RevealComponent className="text-center lg:hidden">
          <BookingButtonComponent size={ButtonSizeEnum.Lg} />
        </RevealComponent>
      </div>
    </section>
  )
  // #endregion
}

export default OpeningHoursComponent
