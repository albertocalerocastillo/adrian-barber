// #region Imports
import { useEffect, useRef } from 'react'
import type { FunctionComponent } from 'react'
import type { IGalleryVideoProps } from './IGalleryVideoProps'
// #endregion

// #region Constantes
// Parte del vídeo que tiene que verse para que empiece a reproducirse.
const VISIBLE_PARA_REPRODUCIR = 0.6

// Tiempo que tiene que seguir en pantalla antes de arrancar. Si se pasa de
// largo deslizando rápido, ni se descarga ni se pone en marcha: arrancar el
// vídeo a mitad del deslizamiento era lo único que daba algún tirón.
const ESPERA_PARA_REPRODUCIR_MS = 250

// Quien pide menos movimiento o ahorrar datos ve solo la portada (el vídeo se
// puede ver igualmente al pulsarlo, en el visor).
const CONSULTA_SIN_MOVIMIENTO = '(prefers-reduced-motion: reduce)'
// #endregion

/** Si el navegador pide ahorrar datos (modo ahorro del móvil). */
const ahorraDatos = (): boolean =>
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)

/**
 * Vídeo corto de un trabajo, en bucle y sin sonido, como una foto que se
 * mueve. Para no gastar datos ni batería:
 *  - no descarga nada hasta que está en pantalla (preload="none" + portada),
 *  - se reproduce solo mientras se ve y se para al salir,
 *  - con "reducir movimiento" o ahorro de datos se queda en la portada.
 */
const GalleryVideoComponent: FunctionComponent<IGalleryVideoProps> = ({
  src,
  poster,
  alt,
  width,
  height,
  className = '',
}) => {
  // #region Declaraciones, variables y hooks
  const ref = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return undefined
    if (window.matchMedia(CONSULTA_SIN_MOVIMIENTO).matches || ahorraDatos()) return undefined
    // En el iPhone, un vídeo solo arranca sin pulsar si está en silencio de verdad.
    video.muted = true

    let espera: number | undefined
    const observador = new IntersectionObserver(
      ([entrada]) => {
        window.clearTimeout(espera)
        if (entrada.isIntersecting) {
          espera = window.setTimeout(() => {
            // Si el navegador no deja reproducir (p. ej. modo ahorro de batería
            // del iPhone), se queda la portada, sin más.
            video.play().catch(() => undefined)
          }, ESPERA_PARA_REPRODUCIR_MS)
        } else {
          video.pause()
        }
      },
      { threshold: VISIBLE_PARA_REPRODUCIR }
    )
    observador.observe(video)
    return () => {
      window.clearTimeout(espera)
      observador.disconnect()
    }
  }, [])
  // #endregion

  // #region Renderizado
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      width={width}
      height={height}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      disableRemotePlayback
      className={className}
    />
  )
  // #endregion
}

export default GalleryVideoComponent
