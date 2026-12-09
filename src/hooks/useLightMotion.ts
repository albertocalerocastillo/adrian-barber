import { useEffect, useState } from 'react'

// Móvil o pantalla táctil: donde el scroll lo hace el dedo y el procesador es
// más justo. Mismo criterio que la media query de theme.css que para las
// animaciones de fondo (zoom del hero y giros del sello).
const CONSULTA_LIGERA = '(hover: none), (max-width: 767px)'

/** Si el navegador cumple una media query (false en el servidor o sin matchMedia). */
const cumple = (consulta: string): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(consulta).matches

/**
 * True en móviles y pantallas táctiles. Ahí se quitan los efectos ligados al
 * scroll (parallax, giros, inclinaciones): cada uno obliga a recalcular en
 * cada fotograma mientras el dedo arrastra, y en un móvil normal eso se nota
 * como tirones. El resto de animaciones (entradas, acordeones) se mantienen.
 */
export const useLightMotion = (): boolean => {
  const [result, setResult] = useState<boolean>(() => cumple(CONSULTA_LIGERA))

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const consulta = window.matchMedia(CONSULTA_LIGERA)
    const alCambiar = () => setResult(consulta.matches)
    consulta.addEventListener('change', alCambiar)
    return () => consulta.removeEventListener('change', alCambiar)
  }, [])

  return result
}
