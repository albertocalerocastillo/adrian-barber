import { useEffect } from 'react'

// #region Constantes
// Etiquetas del <head> que convierten el panel en una app instalable. Solo se
// ponen mientras se está en el panel: si estuvieran en toda la web, un cliente
// que añadiera la portada a su pantalla de inicio acabaría abriendo el panel.
const MANIFIESTO = '/panel.webmanifest'
const ICONO_IOS = '/panel-apple-180.png'
const METAS_APP: Record<string, string> = {
  'apple-mobile-web-app-capable': 'yes',
  'mobile-web-app-capable': 'yes',
  'apple-mobile-web-app-title': 'Agenda A.S',
  'apple-mobile-web-app-status-bar-style': 'black',
  'theme-color': '#0f161d',
}
// #endregion

/** Pone (o cambia) una etiqueta del <head> y devuelve cómo dejarla como estaba. */
const ponerEnHead = (selector: string, crear: () => HTMLElement, atributo: string, valor: string): (() => void) => {
  const existente = document.head.querySelector<HTMLElement>(selector)
  if (existente) {
    const anterior = existente.getAttribute(atributo)
    existente.setAttribute(atributo, valor)
    return () => {
      if (anterior === null) existente.removeAttribute(atributo)
      else existente.setAttribute(atributo, anterior)
    }
  }
  const nueva = crear()
  nueva.setAttribute(atributo, valor)
  document.head.appendChild(nueva)
  return () => nueva.remove()
}

/** Crea un <link rel="…">. */
const crearLink = (rel: string) => () => {
  const link = document.createElement('link')
  link.rel = rel
  return link
}

/** Crea un <meta name="…">. */
const crearMeta = (nombre: string) => () => {
  const meta = document.createElement('meta')
  meta.name = nombre
  return meta
}

/**
 * Convierte el panel en una app que Adrián puede poner en la pantalla de
 * inicio del móvil: con su icono, a pantalla completa y sin la barra del
 * navegador. Al salir del panel deja el <head> como estaba.
 */
export const usePanelApp = (): void => {
  useEffect(() => {
    const deshacer = [
      ponerEnHead('link[rel="manifest"]', crearLink('manifest'), 'href', MANIFIESTO),
      ponerEnHead('link[rel="apple-touch-icon"]', crearLink('apple-touch-icon'), 'href', ICONO_IOS),
      ...Object.entries(METAS_APP).map(([nombre, valor]) =>
        ponerEnHead(`meta[name="${nombre}"]`, crearMeta(nombre), 'content', valor)
      ),
    ]
    return () => deshacer.forEach((f) => f())
  }, [])
}
