// #region Imports
import { useEffect, useState } from 'react'
import type { FunctionComponent } from 'react'
import { Check, ChevronDown, Expand, Play, Share2 } from 'lucide-react'
import SectionHeadingComponent from '../../core/SectionHeading/SectionHeadingComponent'
import RevealComponent from '../../core/Reveal/RevealComponent'
import LightboxComponent from '../../core/Lightbox/LightboxComponent'
import InstagramIconComponent from '../../core/InstagramIcon/InstagramIconComponent'
import WhatsAppIconComponent from '../../core/WhatsAppIcon/WhatsAppIconComponent'
import GalleryVideoComponent from './GalleryVideo/GalleryVideoComponent'
import { ESTILOS, GALERIA } from '../../../data/gallery'
import type { EstiloGaleria, FotoGaleria } from '../../../data/gallery'
import { INSTAGRAM, INSTAGRAM_URL, WHATSAPP } from '../../../data/contact'
import { RevealFromEnum } from '../../../services/enums/RevealFromEnum'
import { CortesPedidosService } from '../../../services/CortesPedidosService'
import type { IGalleryProps } from './IGalleryProps'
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

// Enlace directo a un trabajo: /corte/2024-05 abre la web con esa foto en
// grande (y al compartirlo, la vista previa enseña esa foto). Es lo que va en
// el WhatsApp de «Quiero este corte»: Adrián ve exactamente cuál es. El
// antiguo /#trabajo-2024-05 sigue funcionando.
const PREFIJO_RUTA = '/corte/'
const PREFIJO_ENLACE = '#trabajo-'

// «El más pedido»: se mira en los últimos días y solo se marca si de verdad
// se ha pedido varias veces (con 1 o 2 no dice nada).
const DIAS_MAS_PEDIDO = 60
const MINIMO_MAS_PEDIDO = 3

// Lo que dura el aviso de «Enlace copiado».
const AVISO_COPIADO_MS = 2000

// Clases de los botones del filtro.
const CLASE_FILTRO =
  'al-tocar shrink-0 border px-4 py-2 text-xs font-medium uppercase tracking-widest transition-colors'
const CLASE_FILTRO_ACTIVO = 'border-tinta bg-tinta text-hueso'
const CLASE_FILTRO_INACTIVO = 'border-tinta/20 bg-white text-tinta hover:border-tinta'
// #endregion

/** Clases de visibilidad de un recuadro según su posición (antes de «Ver todos»). */
const claseVisible = (i: number, todos: boolean): string => {
  if (todos || i < VISIBLES_MOVIL) return ''
  if (i < VISIBLES_ESCRITORIO) return 'hidden lg:block'
  return 'hidden'
}

/** Posición en la galería del trabajo del enlace (#trabajo-…), o null. */
const indiceDelEnlace = (): number | null => {
  if (typeof window === 'undefined') return null
  const { pathname, hash } = window.location
  let id = ''
  if (pathname.startsWith(PREFIJO_RUTA)) id = pathname.slice(PREFIJO_RUTA.length).replace(/\/$/, '')
  else if (hash.startsWith(PREFIJO_ENLACE)) id = hash.slice(PREFIJO_ENLACE.length)
  if (!id) return null
  id = decodeURIComponent(id)
  const i = GALERIA.findIndex((f) => f.id === id)
  return i >= 0 ? i : null
}

/** Enlace para ver un trabajo concreto. */
const enlaceDe = (foto: FotoGaleria): string => `${window.location.origin}${PREFIJO_RUTA}${foto.id}`

/** Mensaje de WhatsApp para pedir un corte visto en la galería. */
const whatsappDe = (foto: FotoGaleria): string => {
  const que = foto.titulo ? foto.titulo.toLowerCase() : 'el de esta foto'
  const texto = `Hola Adrián, quiero este corte de tu web (${que}): ${enlaceDe(foto)}`
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
}

/** Cuántos trabajos hay de un estilo. */
const cuantosDe = (estilo: EstiloGaleria): number => GALERIA.filter((f) => f.estilos?.includes(estilo)).length

/**
 * Rejilla de trabajos (fotos y vídeos, lo más nuevo primero) + visor al
 * pulsar. Pensada para vender: se filtra por estilo («¿qué te quieres
 * hacer?») y, en grande, cada trabajo tiene «Quiero este corte», que abre
 * WhatsApp con el enlace a esa foto. Así el cliente no tiene que describir
 * nada y Adrián ve justo lo que le piden. Los vídeos se reproducen solos, sin
 * sonido, solo mientras se ven.
 */
const GalleryComponent: FunctionComponent<IGalleryProps> = ({ estiloInicial }) => {
  // #region Declaraciones, variables y hooks
  // Si se llega con un enlace a un trabajo, se abre directamente en grande.
  const [indice, setIndice] = useState<number | null>(indiceDelEnlace)
  const [todos, setTodos] = useState<boolean>(() => indiceDelEnlace() !== null)
  const [estilo, setEstilo] = useState<EstiloGaleria | null>(() =>
    estiloInicial && indiceDelEnlace() === null ? estiloInicial : null
  )
  const [masPedido, setMasPedido] = useState<string | null>(null)
  const [copiado, setCopiado] = useState<boolean>(false)

  const lista = estilo ? GALERIA.filter((f) => f.estilos?.includes(estilo)) : GALERIA
  // Con un estilo elegido se ve todo lo de ese estilo (son pocos).
  const verTodos = todos || estilo !== null
  const hayMas = !verTodos && lista.length > VISIBLES_MOVIL
  // En escritorio el botón sobra si caben todos.
  const claseBoton = lista.length > VISIBLES_ESCRITORIO ? 'flex' : 'flex lg:hidden'
  const foto = indice === null ? null : lista[indice]

  // Un enlace a un trabajo abierto con la web ya cargada (p. ej. otro enlace
  // pegado en la barra) también lo abre.
  useEffect(() => {
    const alCambiarEnlace = () => {
      const i = indiceDelEnlace()
      if (i === null) return
      setEstilo(null)
      setTodos(true)
      setIndice(i)
    }
    window.addEventListener('hashchange', alCambiarEnlace)
    return () => window.removeEventListener('hashchange', alCambiarEnlace)
  }, [])

  // El trabajo que más se pide (si se pide de verdad) lleva su etiqueta.
  useEffect(() => {
    let vivo = true
    const cargar = async () => {
      const lista = await CortesPedidosService.masPedidos(DIAS_MAS_PEDIDO)
      const primero = lista?.[0]
      if (vivo && primero && primero.veces >= MINIMO_MAS_PEDIDO) setMasPedido(primero.trabajo)
    }
    void cargar()
    return () => {
      vivo = false
    }
  }, [])

  const abrir = (i: number) => setIndice(i)
  const cerrar = () => {
    setIndice(null)
    setCopiado(false)
    // Al cerrar se quita el /corte/… (o #trabajo-…) para que recargar no lo
    // vuelva a abrir.
    if (window.location.pathname.startsWith(PREFIJO_RUTA)) {
      window.history.replaceState(null, '', '/#galeria')
    } else if (window.location.hash.startsWith(PREFIJO_ENLACE)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#galeria`)
    }
  }
  const anterior = () => {
    setCopiado(false)
    setIndice((i) => (i === null ? null : (i - 1 + lista.length) % lista.length))
  }
  const siguiente = () => {
    setCopiado(false)
    setIndice((i) => (i === null ? null : (i + 1) % lista.length))
  }
  const elegirEstilo = (nuevo: EstiloGaleria | null) => {
    setEstilo(nuevo)
    setIndice(null)
  }

  // Compartir: en el móvil abre el menú de compartir del sistema (WhatsApp,
  // Instagram…); donde no hay, copia el enlace.
  const compartir = async () => {
    if (!foto) return
    const datos = { title: foto.titulo ?? 'Corte en A.S', text: 'Mira este corte de A.S Barbería', url: enlaceDe(foto) }
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(datos)
        return
      }
      await navigator.clipboard.writeText(datos.url)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), AVISO_COPIADO_MS)
    } catch {
      // Cancelado por el usuario o sin permiso: no pasa nada.
    }
  }
  // #endregion

  // #region Renderizado
  const acciones = foto && (
    <div className="flex w-full items-stretch gap-2">
      <a
        href={whatsappDe(foto)}
        onClick={() => CortesPedidosService.registrar(foto.id)}
        target="_blank"
        rel="noopener noreferrer"
        className="al-tocar flex flex-1 items-center justify-center gap-2 bg-acento px-5 py-3 text-sm font-semibold uppercase tracking-widest text-tinta hover:bg-hueso"
      >
        <WhatsAppIconComponent size={18} />
        Quiero este corte
      </a>
      <button
        type="button"
        onClick={() => void compartir()}
        aria-label={copiado ? 'Enlace copiado' : 'Compartir este corte'}
        className="al-tocar flex w-12 items-center justify-center border border-hueso/30 text-hueso hover:border-acento hover:text-acento"
      >
        {copiado ? <Check size={18} /> : <Share2 size={18} />}
      </button>
    </div>
  )

  return (
    <section id="galeria" className="bg-hueso py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeadingComponent
          split
          title="Galería"
          text="Trabajos reales, recién salidos de la silla. ¿Te gusta uno? Ábrelo y pídelo tal cual por WhatsApp."
        />

        {/* Filtro por estilo. En el móvil se desliza en una fila; en pantallas
            anchas caben todos. */}
        <div
          role="group"
          aria-label="Filtrar por estilo"
          className="sin-barra -mx-5 mt-12 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          <button
            type="button"
            aria-pressed={estilo === null}
            onClick={() => elegirEstilo(null)}
            className={`${CLASE_FILTRO} ${estilo === null ? CLASE_FILTRO_ACTIVO : CLASE_FILTRO_INACTIVO}`}
          >
            Todos <span className="opacity-75">{GALERIA.length}</span>
          </button>
          {ESTILOS.filter((e) => cuantosDe(e.id) > 0).map((e) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={estilo === e.id}
              onClick={() => elegirEstilo(e.id)}
              className={`${CLASE_FILTRO} ${estilo === e.id ? CLASE_FILTRO_ACTIVO : CLASE_FILTRO_INACTIVO}`}
            >
              {e.nombre} <span className="opacity-75">{cuantosDe(e.id)}</span>
            </button>
          ))}
        </div>

        {/* Filas que se rellenan en orden, no "masonry" de columnas: las fotos
            son todas verticales con la misma proporción, y las columnas CSS
            las repartían 3+2+2 con un hueco feo al final. Con flex centrado,
            si la última fila queda corta se queda en medio en vez de colgando
            a la izquierda. (Si algún día entran fotos apaisadas, habría que
            revisarlo.). */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4 lg:gap-5">
          {lista.map((trabajo, i) => (
            <RevealComponent
              key={trabajo.id}
              delay={(i % COLUMNAS_ESCALONADO) * RETARDO_COLUMNA_MS}
              from={RevealFromEnum.Scale}
              className={`w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3.75rem)/4)] ${claseVisible(i, verTodos)}`}
            >
              <button
                type="button"
                onClick={() => abrir(i)}
                aria-label={`Ampliar ${trabajo.video ? 'vídeo' : 'foto'} ${i + 1}${trabajo.titulo ? `: ${trabajo.titulo}` : ''}`}
                className="al-tocar group relative block w-full overflow-hidden bg-tinta"
              >
                {trabajo.video ? (
                  <GalleryVideoComponent
                    src={trabajo.video}
                    poster={trabajo.src}
                    alt={trabajo.alt}
                    width={trabajo.w}
                    height={trabajo.h}
                    className={CLASE_MEDIO}
                  />
                ) : (
                  <img
                    src={trabajo.src}
                    alt={trabajo.alt}
                    width={trabajo.w}
                    height={trabajo.h}
                    loading="lazy"
                    decoding="async"
                    className={CLASE_MEDIO}
                  />
                )}
                {trabajo.id === masPedido && (
                  <span className="absolute left-2.5 top-2.5 bg-acento px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-widest text-tinta">
                    El más pedido
                  </span>
                )}
                {/* Los vídeos se distinguen a simple vista. */}
                {trabajo.video && (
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

        {hayMas && (
          <div className={`mt-10 justify-center ${claseBoton}`}>
            <button
              type="button"
              onClick={() => setTodos(true)}
              className="al-tocar inline-flex items-center gap-2 border border-tinta/20 bg-white px-7 py-3.5 text-sm font-medium uppercase tracking-widest text-tinta hover:border-tinta"
            >
              Ver todos los trabajos ({lista.length})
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
        photos={lista}
        index={indice}
        onClose={cerrar}
        onPrevious={anterior}
        onNext={siguiente}
        actions={acciones}
      />
    </section>
  )
  // #endregion
}

export default GalleryComponent
