// #region Imports
import { useState } from 'react'
import type { FunctionComponent } from 'react'
import { ChevronDown, Expand, Play } from 'lucide-react'
import SectionHeadingComponent from '../../core/SectionHeading/SectionHeadingComponent'
import RevealComponent from '../../core/Reveal/RevealComponent'
import LightboxComponent from '../../core/Lightbox/LightboxComponent'
import InstagramIconComponent from '../../core/InstagramIcon/InstagramIconComponent'
import GalleryVideoComponent from './GalleryVideo/GalleryVideoComponent'
import { GALERIA } from '../../../data/gallery'
import { INSTAGRAM, INSTAGRAM_URL } from '../../../data/contact'
import { RevealFromEnum } from '../../../services/enums/RevealFromEnum'
// #endregion

// #region Constantes
// Las fotos entran escalonadas por columnas (cuatro en escritorio).
const COLUMNAS_ESCALONADO = 4
// Retardo (ms) entre una columna y la siguiente.
const RETARDO_COLUMNA_MS = 90

// Cuántos trabajos se ven antes de pulsar «Ver todos»: en el móvil son tres
// filas (la sección no se hace eterna) y en escritorio, dos filas de cuatro.
const VISIBLES_MOVIL = 6
const VISIBLES_ESCRITORIO = 8

// Clases de la imagen o el vídeo de cada recuadro.
const CLASE_MEDIO =
  'block aspect-[9/16] h-auto w-full object-cover transition-transform duration-700 ease-[var(--ease-suave)] group-hover:scale-105'
// #endregion

/** Clases de visibilidad de un recuadro según su posición (antes de «Ver todos»). */
const claseVisible = (i: number, todos: boolean): string => {
  if (todos || i < VISIBLES_MOVIL) return ''
  if (i < VISIBLES_ESCRITORIO) return 'hidden lg:block'
  return 'hidden'
}

/**
 * Rejilla de trabajos (fotos y vídeos, lo más nuevo primero) + visor al
 * pulsar. Cada trabajo entra creciendo un poco, escalonado por columnas; al
 * pasar el ratón se acerca y aparece el icono de ampliar. Los vídeos se
 * reproducen solos, sin sonido, solo mientras se ven.
 */
const GalleryComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const [indice, setIndice] = useState<number | null>(null)
  const [todos, setTodos] = useState<boolean>(false)
  const hayMas = GALERIA.length > VISIBLES_MOVIL
  // En escritorio el botón sobra si caben todos.
  const claseBoton = GALERIA.length > VISIBLES_ESCRITORIO ? 'flex' : 'flex lg:hidden'

  const abrir = (i: number) => setIndice(i)
  const cerrar = () => setIndice(null)
  const anterior = () => setIndice((i) => (i === null ? null : (i - 1 + GALERIA.length) % GALERIA.length))
  const siguiente = () => setIndice((i) => (i === null ? null : (i + 1) % GALERIA.length))
  // #endregion

  // #region Renderizado
  return (
    <section id="galeria" className="bg-hueso py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeadingComponent
          split
          title="Galería"
          text="Trabajos reales, recién salidos de la silla. Lo más nuevo, primero."
        />

        {/* Filas que se rellenan en orden, no "masonry" de columnas: las fotos
            son todas verticales con la misma proporción, y las columnas CSS
            las repartían 3+2+2 con un hueco feo al final. Con flex centrado,
            si la última fila queda corta (7 fotos = 4+3 en escritorio) se queda en medio
            en vez de colgando a la izquierda, sea cual sea el número de fotos.
            (Si algún día entran fotos apaisadas, habría que revisarlo.). */}
        <div className="mt-14 flex flex-wrap justify-center gap-3 sm:gap-4 lg:gap-5">
          {GALERIA.map((foto, i) => (
            <RevealComponent
              key={foto.id}
              delay={(i % COLUMNAS_ESCALONADO) * RETARDO_COLUMNA_MS}
              from={RevealFromEnum.Scale}
              className={`w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3.75rem)/4)] ${claseVisible(i, todos)}`}
            >
              <button
                type="button"
                onClick={() => abrir(i)}
                aria-label={`Ampliar ${foto.video ? 'vídeo' : 'foto'} ${i + 1}`}
                className="al-tocar group relative block w-full overflow-hidden bg-tinta"
              >
                {foto.video ? (
                  <GalleryVideoComponent
                    src={foto.video}
                    poster={foto.src}
                    alt={foto.alt}
                    width={foto.w}
                    height={foto.h}
                    className={CLASE_MEDIO}
                  />
                ) : (
                  <img
                    src={foto.src}
                    alt={foto.alt}
                    width={foto.w}
                    height={foto.h}
                    loading="lazy"
                    decoding="async"
                    className={CLASE_MEDIO}
                  />
                )}
                {/* Los vídeos se distinguen a simple vista. */}
                {foto.video && (
                  <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center bg-tinta/70 text-hueso">
                    <Play size={13} fill="currentColor" strokeWidth={0} />
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-tinta/70 via-tinta/0 to-tinta/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-3 items-center justify-center bg-acento text-tinta opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <Expand size={18} strokeWidth={2} />
                </span>
                {/* Esquinas doradas al pasar el ratón. */}
                <span className="pointer-events-none absolute left-3 top-3 h-6 w-6 border-l border-t border-acento opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </button>
            </RevealComponent>
          ))}
        </div>

        {hayMas && !todos && (
          <div className={`mt-10 justify-center ${claseBoton}`}>
            <button
              type="button"
              onClick={() => setTodos(true)}
              className="al-tocar inline-flex items-center gap-2 border border-tinta/20 bg-white px-7 py-3.5 text-sm font-medium uppercase tracking-widest text-tinta hover:border-tinta"
            >
              Ver todos los trabajos ({GALERIA.length})
              <ChevronDown size={16} />
            </button>
          </div>
        )}

        <RevealComponent className="mt-8 flex justify-center">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="al-tocar inline-flex items-center gap-3 border border-tinta/20 px-8 py-4 text-sm font-medium uppercase tracking-widest text-tinta hover:border-tinta hover:bg-tinta hover:text-hueso"
          >
            <InstagramIconComponent size={18} />
            Más trabajos en @{INSTAGRAM}
          </a>
        </RevealComponent>
      </div>

      <LightboxComponent
        photos={GALERIA}
        index={indice}
        onClose={cerrar}
        onPrevious={anterior}
        onNext={siguiente}
      />
    </section>
  )
  // #endregion
}

export default GalleryComponent
