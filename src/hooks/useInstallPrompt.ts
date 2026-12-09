import { useState, useSyncExternalStore } from 'react'

// #region Constantes
// Para recordar que Adrián ha cerrado el aviso de instalar.
const CLAVE_AVISO_OCULTO = 'panel-app-aviso-oculto'
const VALOR_OCULTO = '1'
// #endregion

/** Evento de Chrome/Android que permite enseñar su ventana de "Instalar app". */
interface EventoInstalar extends Event {
  /** Abre la ventana de instalar. */
  prompt: () => Promise<void>;
  /** Lo que eligió el usuario. */
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// #region Evento de instalar (Android)
// Chrome lo lanza una sola vez y en cualquier momento, así que se escucha nada
// más cargar el panel y se guarda aquí, aunque el aviso aún no esté en pantalla.
let eventoInstalar: EventoInstalar | null = null
const avisar = new Set<() => void>()
const cambiar = (evento: EventoInstalar | null) => {
  eventoInstalar = evento
  avisar.forEach((f) => f())
}
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    cambiar(e as EventoInstalar)
  })
  window.addEventListener('appinstalled', () => cambiar(null))
}
const suscribir = (f: () => void) => {
  avisar.add(f)
  return () => {
    avisar.delete(f)
  }
}
const leerEvento = () => eventoInstalar
// #endregion

/** Si el panel ya se está usando como app instalada (abierto desde su icono). */
const abiertoComoApp = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  Boolean((navigator as Navigator & { standalone?: boolean }).standalone)

/** Si es un iPhone o un iPad (los iPad nuevos dicen ser un Mac, pero son táctiles). */
const esAppleMovil = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

/** Lee del navegador si el aviso se cerró (false si no se puede leer). */
const avisoCerrado = (): boolean => {
  try {
    return localStorage.getItem(CLAVE_AVISO_OCULTO) === VALOR_OCULTO
  } catch {
    return false
  }
}

/**
 * Si conviene enseñar a Adrián el aviso de poner el panel en la pantalla de
 * inicio del móvil, y cómo hacerlo:
 *  - en Android, con el botón de instalar del propio Chrome,
 *  - en iPhone, explicando los dos toques de Safari (Apple no deja otra forma).
 * Las etiquetas que hacen instalable el panel las pone usePanelApp.
 */
export const useInstallPrompt = () => {
  const evento = useSyncExternalStore(suscribir, leerEvento, () => null)
  const [cerrado, setCerrado] = useState<boolean>(avisoCerrado)
  const [instalada] = useState<boolean>(abiertoComoApp)
  const [ios] = useState<boolean>(esAppleMovil)

  /** Abre la ventana de instalar de Chrome (Android). */
  const instalar = async () => {
    if (!evento) return
    await evento.prompt()
    await evento.userChoice
    cambiar(null)
  }

  /** Oculta el aviso para siempre en este móvil. */
  const cerrarAviso = () => {
    setCerrado(true)
    try {
      localStorage.setItem(CLAVE_AVISO_OCULTO, VALOR_OCULTO)
    } catch {
      // Sin almacenamiento (modo privado): se oculta solo hasta recargar.
    }
  }

  const result = {
    /** Si hay que enseñar el aviso de ponerla en la pantalla de inicio. */
    mostrarAviso: !instalada && !cerrado && (ios || Boolean(evento)),
    /** En iPhone o iPad se explica a mano; en el resto hay botón de instalar. */
    ios,
    instalar,
    cerrarAviso,
  }
  return result
}
