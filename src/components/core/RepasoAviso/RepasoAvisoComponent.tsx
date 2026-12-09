// #region Imports
import { useState } from 'react'
import type { FunctionComponent } from 'react'
import { BellRing } from 'lucide-react'
import { NEGOCIO, WHATSAPP } from '../../../data/contact'
import { enlaceGoogleCalendar, enlaceIcs } from '../../../utils/calendar'
import type { EventoCalendario } from '../../../utils/calendar'
import { RouteEnum } from '../../../services/enums/RouteEnum'
import type { IRepasoAvisoProps } from './IRepasoAvisoProps'
// #endregion

// #region Constantes
// Semanas que se pueden elegir: un degradado se nota a las 2-3 semanas; un
// corte con más largo aguanta 4.
const SEMANAS = [2, 3, 4]
const SEMANAS_POR_DEFECTO = 3
const DIAS_POR_SEMANA = 7

// Si se cuenta desde hoy, el aviso salta a esta hora (antes de abrir, para que
// dé tiempo a pedir hueco ese mismo día).
const HORA_AVISO = 10
// Lo que "dura" el evento en el calendario.
const DURACION_MIN = 15
// #endregion

/**
 * «Avísame cuando me toque»: mete en el calendario del móvil un recordatorio
 * para dentro de unas semanas, con el enlace para pedir cita. Es lo que hace
 * que el cliente vuelva aquí en vez de ir a donde le pille. Sin cuentas ni
 * apps: un evento normal de su calendario.
 */
const RepasoAvisoComponent: FunctionComponent<IRepasoAvisoProps> = ({ desde, light = false, className = '' }) => {
  // #region Declaraciones, variables y hooks
  const [semanas, setSemanas] = useState<number>(SEMANAS_POR_DEFECTO)
  // "Hoy" se fija al montar (no cambia en cada repintado).
  const [hoy] = useState<number>(() => Date.now())

  const inicio = new Date(desde ?? hoy)
  inicio.setDate(inicio.getDate() + semanas * DIAS_POR_SEMANA)
  if (!desde) inicio.setHours(HORA_AVISO, 0, 0, 0)
  const fin = new Date(inicio.getTime() + DURACION_MIN * 60_000)

  const web = typeof window === 'undefined' ? '' : window.location.origin
  const evento: EventoCalendario = {
    titulo: '✂️ Te toca repasar el corte · A.S',
    inicio,
    fin,
    lugar: `${NEGOCIO.nombreCompleto}, ${NEGOCIO.direccion}, ${NEGOCIO.localidad}`,
    aviso: 'Te toca repasar el corte: pide hueco en A.S',
    minutosAntes: 0,
    detalles: `Pide cita: ${web}${RouteEnum.Booking}\nO por WhatsApp: https://wa.me/${WHATSAPP}`,
  }

  const claseTexto = light ? 'text-hueso/70' : 'text-tinta/60'
  const claseOpcion = (activa: boolean): string => {
    if (activa) return light ? 'border-acento bg-acento text-tinta' : 'border-tinta bg-tinta text-hueso'
    return light ? 'border-hueso/25 text-hueso/80 hover:border-hueso' : 'border-tinta/15 bg-white text-tinta hover:border-tinta'
  }
  const claseBoton = light
    ? 'border-hueso/30 text-hueso hover:border-acento hover:text-acento'
    : 'border-tinta/15 bg-white text-tinta hover:border-tinta'
  // #endregion

  // #region Renderizado
  return (
    <div className={`text-center ${className}`}>
      <p className={`flex items-center justify-center gap-2 font-display text-xl font-bold ${light ? 'text-hueso' : 'text-tinta'}`}>
        <BellRing size={18} className="text-acento" />
        Que no se te pase el próximo
      </p>
      <p className={`mt-2 text-sm ${claseTexto}`}>
        Ponte un aviso en el móvil para cuando te toque repasar, con el enlace para pedir cita.
      </p>

      <div role="group" aria-label="Dentro de cuántas semanas" className="mt-4 flex justify-center gap-2">
        {SEMANAS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={semanas === n}
            onClick={() => setSemanas(n)}
            className={`al-tocar border px-4 py-2 text-sm font-medium transition-colors ${claseOpcion(semanas === n)}`}
          >
            {n} semanas
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href={enlaceGoogleCalendar(evento)}
          target="_blank"
          rel="noopener noreferrer"
          className={`al-tocar flex items-center justify-center border py-3 text-sm font-semibold transition-colors ${claseBoton}`}
        >
          Google Calendar
        </a>
        <a
          href={enlaceIcs(evento)}
          download="repasar-corte-as.ics"
          className={`al-tocar flex items-center justify-center border py-3 text-sm font-semibold transition-colors ${claseBoton}`}
        >
          iPhone / otros
        </a>
      </div>
    </div>
  )
  // #endregion
}

export default RepasoAvisoComponent
