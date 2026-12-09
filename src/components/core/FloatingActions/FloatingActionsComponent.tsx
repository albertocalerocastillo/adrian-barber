// #region Imports
import type { FunctionComponent } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'motion/react'
import { useScrolled } from '../../../hooks/useScrolled'
import { EASE_SMOOTH } from '../../../theme/animation'
import { CalendarCheck, Phone, MapPin } from 'lucide-react'
import WhatsAppIconComponent from '../WhatsAppIcon/WhatsAppIconComponent'
import { reservaEmpezada } from '../../../data/features'
import {
  WHATSAPP,
  WHATSAPP_MENSAJE,
  TELEFONO,
  TELEFONO_VISIBLE,
  MAPS_URL,
} from '../../../data/contact'
// #endregion

// #region Constantes
// Píxeles de scroll a partir de los que aparece el grupo de escritorio (al dejar atrás el hero).
const SCROLL_THRESHOLD = 600
// #endregion

/**
 * Acciones de contacto, SIEMPRE a mano:
 *  - Móvil: barra fija abajo, en la zona del pulgar. Antes de la reserva
 *    online: Llamar · WhatsApp · Cómo llegar. Desde que empieza: Llamar ·
 *    Reservar · WhatsApp (la reserva pasa al centro, que es lo que más se toca).
 *  - Escritorio: UN solo botón flotante, "Pedir cita". Antes había tres (llamar,
 *    WhatsApp y "Pedir cita", que también abría WhatsApp): repetían lo mismo y
 *    tapaban contenido. El teléfono y el WhatsApp siguen en el menú, la portada,
 *    "Dónde estamos" y el pie.
 *
 * Ojo: la barra de móvil tapa el final de la página, así que la home reserva
 * espacio abajo (ver HomeComponent).
 */
const FloatingActionsComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const visible = useScrolled(SCROLL_THRESHOLD)
  const online = reservaEmpezada()
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WHATSAPP_MENSAJE)}`

  const claseLateral =
    'flex flex-col items-center gap-1 py-2.5 text-[0.6rem] font-medium uppercase tracking-widest text-hueso/85 transition-colors active:bg-tinta-800'
  const claseCentral =
    'flex flex-col items-center gap-1 bg-acento py-2.5 text-[0.6rem] font-semibold uppercase tracking-widest text-tinta transition-colors active:bg-acento-claro'
  const claseCita =
    'flex items-center gap-2.5 bg-acento px-6 py-4 text-xs font-semibold uppercase tracking-widest text-tinta shadow-xl shadow-black/30 transition-colors hover:bg-acento-claro'
  // #endregion

  // #region Renderizado
  return (
    <>
      {/* ─── MÓVIL: barra fija inferior ─────────────────────── */}
      <nav
        aria-label="Contacto rápido"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-acento/25 bg-tinta/95 backdrop-blur-md md:hidden"
      >
        <a href={`tel:${TELEFONO}`} aria-label={`Llamar al ${TELEFONO_VISIBLE}`} className={claseLateral}>
          <Phone size={19} strokeWidth={1.75} />
          Llamar
        </a>

        {online ? (
          <>
            <Link to="/reserva" className={claseCentral}>
              <CalendarCheck size={19} strokeWidth={2} />
              Reservar
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" className={claseLateral}>
              <WhatsAppIconComponent size={19} />
              WhatsApp
            </a>
          </>
        ) : (
          <>
            <a href={wa} target="_blank" rel="noopener noreferrer" className={claseCentral}>
              <WhatsAppIconComponent size={19} />
              WhatsApp
            </a>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={claseLateral}>
              <MapPin size={19} strokeWidth={1.75} />
              Cómo llegar
            </a>
          </>
        )}
      </nav>

      {/* ─── ESCRITORIO: un solo botón ──────────────────────────
          Aparece al dejar atrás el hero: arriba ya están sus botones. */}
      <m.div
        className="fixed bottom-6 right-6 z-50 hidden md:block"
        initial={false}
        animate={visible ? { opacity: 1, y: 0, pointerEvents: 'auto' } : { opacity: 0, y: 24, pointerEvents: 'none' }}
        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
      >
        {online ? (
          <Link to="/reserva" className={claseCita}>
            <CalendarCheck size={18} strokeWidth={2} />
            Reservar cita
          </Link>
        ) : (
          <a href={wa} target="_blank" rel="noopener noreferrer" className={claseCita}>
            <WhatsAppIconComponent size={18} />
            Pedir cita
          </a>
        )}
      </m.div>
    </>
  )
  // #endregion
}

export default FloatingActionsComponent
