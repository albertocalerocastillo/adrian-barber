// #region Imports
import { useRef } from 'react'
import type { FunctionComponent } from 'react'
import { m, useScroll, useSpring, useTransform } from 'motion/react'
import { useLightMotion } from '../../../hooks/useLightMotion'
import type { UseScrollOptions } from 'motion/react'
import { MapPin, Star, ArrowDown } from 'lucide-react'
import BookingButtonComponent from '../../core/BookingButton/BookingButtonComponent'
import MagneticComponent from '../../core/Magnetic/MagneticComponent'
import StatusBadgeComponent from '../../core/StatusBadge/StatusBadgeComponent'
import OnlineBookingLinkComponent from '../../core/OnlineBookingLink/OnlineBookingLinkComponent'
import { useBusinessStatus } from '../../../hooks/useBusinessStatus'
import { NEGOCIO, GOOGLE_VALORACION } from '../../../data/contact'
import { SERVICIOS } from '../../../data/services'
import { SPRING_SMOOTH, entryOrder } from '../../../theme/animation'

// ⚠️ TEMPORAL: foto de fondo del hero. Cuando Adrián mande una foto del LOCAL
// (fachada o interior, en HORIZONTAL), suéltala en src/assets/local.jpg y
// cambia solo este import. Es el único cambio necesario.
// Foto real del local de Adrián: su sillón y su espejo.
import fondoHero from '../../../assets/local/local-sillon.webp'
import { ButtonSizeEnum } from '../../../services/enums/ButtonSizeEnum'
// #endregion

// #region Constantes
/** Palabra del titular con su turno en la animación de entrada. */
interface IPalabraTitular {
  /** Texto de la palabra. */
  p: string;
  /** Turno de entrada (0 = la primera). */
  orden: number;
}

/** Línea del titular. */
interface ILineaTitular {
  /** Texto de la línea. */
  texto: string;
  /** Clases extra de la línea. */
  clase?: string;
  /** Palabras de la línea, ya numeradas. */
  palabras: IPalabraTitular[];
}

// Titular: cada palabra sube por separado. La segunda línea va en dorado.
// Se numeran aquí, una sola vez, para escalonar la animación.
const TITULAR = [
  { texto: 'Cortes con carácter' },
  { texto: 'en La Rinconada', clase: 'italic text-acento' },
].reduce<ILineaTitular[]>((lineas, linea) => {
  const previas = lineas.flatMap((l) => l.palabras).length
  const palabras = linea.texto.split(' ').map((p, i) => ({ p, orden: previas + i }))
  return [...lineas, { ...linea, palabras }]
}, [])

// Id del servicio de corte en los datos estáticos.
const ID_SERVICIO_CORTE = 'corte'
const PRECIO_CORTE = SERVICIOS.find((servicio) => servicio.id === ID_SERVICIO_CORTE)?.precio

// Sello en tres tamaños: el móvil se baja el de 400 en vez del de 779.
// Los anchos de SELLO_SIZES son los del contenedor del sello (ver más abajo). En
// móvil el sello va pequeño: el titular y el botón de cita tienen que caber en
// la primera pantalla.
const SELLO_SRCSET = '/logo-sello-400.webp 400w, /logo-sello-600.webp 600w, /logo-sello.webp 779w'
const SELLO_SIZES = '(min-width: 1024px) 30rem, (min-width: 768px) 20rem, (min-width: 640px) 18rem, min(44vw, 11rem)'

// Las animaciones de scroll van de que el hero está arriba a que sale de la pantalla.
const DESPLAZAMIENTO_HERO: UseScrollOptions['offset'] = ['start start', 'end start']
const RECORRIDO_COMPLETO = [0, 1]
// El texto se desvanece antes de que acabe el recorrido.
const TRAMO_DESVANECER = [0, 0.75]
const OPACIDAD_TEXTO = [1, 0]
// Desplazamientos (px), giro (grados) y parallax del fondo.
const SUBIDA_TEXTO = [0, -110]
const BAJADA_SELLO = [0, 140]
const GIRO_SELLO = [0, 25]
const PARALLAX_FONDO = ['0%', '18%']

// Estrellas de la valoración.
const ESTRELLAS = 5

// Turnos de entrada (CSS) de los bloques del texto, tras las palabras del titular.
const ORDEN_ETIQUETA = 0
const ORDEN_ENTRADILLA = 3
const ORDEN_BOTONES = 4
const ORDEN_PRUEBA_SOCIAL = 5
const ORDEN_RESERVA_ONLINE = 6
// #endregion

/**
 * Primera pantalla. En escritorio, texto a la izquierda y el sello a la
 * derecha; en móvil y tablet, el sello arriba y el texto centrado debajo.
 *
 * Motion:
 *  - Al cargar (CSS, no espera a React): el titular sube palabra a palabra y
 *    el resto entra escalonado; el sello aparece girando.
 *  - Al bajar (solo escritorio): el texto sube y se desvanece y el sello se
 *    queda atrás (parallax), mientras la foto de fondo hace un zoom lento. En
 *    móvil todo eso se quita para que el scroll vaya fino.
 */
const HeroComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const { estado } = useBusinessStatus()
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: DESPLAZAMIENTO_HERO })
  const progreso = useSpring(scrollYProgress, SPRING_SMOOTH)
  const textoY = useTransform(progreso, RECORRIDO_COMPLETO, SUBIDA_TEXTO)
  const textoOpacidad = useTransform(progreso, TRAMO_DESVANECER, OPACIDAD_TEXTO)
  const selloY = useTransform(progreso, RECORRIDO_COMPLETO, BAJADA_SELLO)
  const selloGiro = useTransform(progreso, RECORRIDO_COMPLETO, GIRO_SELLO)
  const fondoY = useTransform(progreso, RECORRIDO_COMPLETO, PARALLAX_FONDO)
  // En móvil, sin efectos ligados al scroll (ver useLightMotion).
  const ligero = useLightMotion()
  // #endregion

  // #region Renderizado
  return (
    <section
      ref={ref}
      id="inicio"
      className="grain relative flex min-h-svh items-center overflow-hidden bg-tinta-900 text-hueso"
    >
      {/* Foto de fondo con zoom lento + parallax. */}
      <m.div className="absolute inset-0" style={ligero ? undefined : { y: fondoY }} aria-hidden="true">
        <div
          className="ken-burns absolute inset-0 bg-cover bg-[center_62%]"
          style={{ backgroundImage: `url(${fondoHero})` }}
        />
      </m.div>

      {/* Velo: más oscuro en el lado del texto para que se lea siempre. */}
      <div className="absolute inset-0 bg-gradient-to-b from-tinta-900/90 via-tinta-900/85 to-tinta-900 lg:bg-gradient-to-r lg:from-tinta-900/97 lg:via-tinta-900/88 lg:to-tinta-900/70" />

      {/* Halo dorado detrás del sello y toque granate abajo. */}
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(38rem 38rem at 72% 45%, rgba(196,160,90,0.16) 0%, transparent 60%), radial-gradient(40rem 26rem at 10% 100%, rgba(110,35,41,0.35) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-6 px-5 pb-24 pt-20 sm:gap-8 sm:pt-28 md:px-8 md:pb-24 lg:grid-cols-[1.35fr_1fr] lg:gap-8 lg:pb-20 lg:pt-28 xl:gap-16 [@media(max-height:760px)_and_(min-width:1024px)]:pt-24">
        {/* ── Sello ── (en móvil va primero) */}
        <m.div
          className="relative mx-auto w-[min(44vw,11rem)] sm:w-72 md:w-80 lg:order-2 lg:w-full lg:max-w-[30rem] [@media(max-height:760px)_and_(min-width:1024px)]:max-w-[24rem]"
          style={ligero ? undefined : { y: selloY, rotate: selloGiro }}
        >
          {/* Anillos que giran despacio detrás. */}
          <div
            aria-hidden="true"
            className="gira-lento absolute -inset-[7%] rounded-full border border-dashed border-acento/30"
          />
          <div
            aria-hidden="true"
            className="gira-lento-inverso absolute -inset-[14%] hidden rounded-full border border-acento/10 sm:block"
          >
            <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-acento" />
          </div>

          {/* Los srcSet/sizes deben coincidir con la precarga de index.html, o el
              navegador descargaría el sello dos veces. Van ANTES que src: React
              pone los atributos en este orden y, con src primero, el navegador
              empezaría a bajar el grande antes de ver los otros tamaños. */}
          <img
            srcSet={SELLO_SRCSET}
            sizes={SELLO_SIZES}
            src="/logo-sello.webp"
            alt={`${NEGOCIO.nombreCompleto} — ${NEGOCIO.barbero}, ${NEGOCIO.localidad}`}
            width={779}
            height={779}
            fetchPriority="high"
            className="sello-entra relative w-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.55)]"
          />
        </m.div>

        {/* ── Texto ── */}
        <m.div
          className="text-center lg:order-1 lg:text-left"
          style={ligero ? undefined : { y: textoY, opacity: textoOpacidad }}
        >
          <p
            className="entra mb-5 inline-flex items-center gap-2 text-[0.7rem] tracking-kicker text-acento sm:text-xs"
            style={entryOrder(ORDEN_ETIQUETA)}
          >
            <MapPin size={14} className="shrink-0" />
            <span className="hidden sm:inline">Peluquería y barbería ·</span> {NEGOCIO.ciudad}
          </p>

          <h1 className="font-display text-[2.6rem] font-bold leading-[1.02] tracking-tight min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-6xl xl:text-7xl 2xl:text-[5.25rem] [@media(max-height:760px)_and_(min-width:1024px)]:text-6xl">
            {/* Entre palabra y palabra va un espacio de verdad (no margen):
                Google y los lectores de pantalla leían "Cortesconcarácter…". */}
            {TITULAR.map((linea) => (
              <span key={linea.texto} className={`block ${linea.clase ?? ''}`}>
                {linea.palabras.map(({ p, orden }, i) => (
                  <span key={orden}>
                    {i > 0 && ' '}
                    <span className="palabra">
                      <span style={entryOrder(orden)}>{p}</span>
                    </span>
                  </span>
                ))}{' '}
              </span>
            ))}
            <span className="sr-only">
              {' '}— {NEGOCIO.nombreCompleto}, {NEGOCIO.barbero}
            </span>
          </h1>

          <p
            className="entra mx-auto mt-6 max-w-xl text-base leading-relaxed text-hueso/75 sm:text-lg lg:mx-0 [@media(max-height:760px)_and_(min-width:1024px)]:mt-4"
            style={entryOrder(ORDEN_ENTRADILLA)}
          >
            Corte con cejas, barba y diseños por{' '}
            <strong className="font-semibold text-hueso">{PRECIO_CORTE} €</strong>. Sin prisas,
            con oficio y trato de barrio. Soy Adrián, tu barbero de confianza.
          </p>

          {/* CTAs. */}
          <div
            className="entra mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start [@media(max-height:760px)_and_(min-width:1024px)]:mt-6"
            style={entryOrder(ORDEN_BOTONES)}
          >
            <MagneticComponent>
              <BookingButtonComponent size={ButtonSizeEnum.Lg} />
            </MagneticComponent>
            <a
              href="#servicios"
              className="al-tocar group inline-flex items-center gap-2.5 whitespace-nowrap border border-hueso/25 px-8 py-4 lg:px-6 xl:px-8 text-sm font-medium uppercase tracking-widest text-hueso/90 md:backdrop-blur-sm hover:border-acento hover:text-acento"
            >
              Ver precios
              <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
            </a>
          </div>

          {/* Prueba social + ¿puedo ir ya? */}
          <div
            className="entra mt-8 flex flex-col items-center gap-x-4 gap-y-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start [@media(max-height:760px)_and_(min-width:1024px)]:mt-6"
            style={entryOrder(ORDEN_PRUEBA_SOCIAL)}
          >
            <a href="#resenas" className="group flex items-center gap-3">
              <span className="flex gap-0.5 text-acento">
                {Array.from({ length: ESTRELLAS }, (_, i) => (
                  <Star key={i} size={16} fill="currentColor" strokeWidth={0} />
                ))}
              </span>
              <span className="text-sm text-hueso/75 transition-colors group-hover:text-hueso">
                <strong className="font-semibold text-hueso">{GOOGLE_VALORACION.nota}</strong> en
                Google · {GOOGLE_VALORACION.resenas} reseñas
              </span>
            </a>
            <span className="hidden h-5 w-px bg-hueso/20 sm:block lg:hidden xl:block" />
            <StatusBadgeComponent status={estado} light href="#horario" />
          </div>

          <div className="entra mt-5" style={entryOrder(ORDEN_RESERVA_ONLINE)}>
            <OnlineBookingLinkComponent light />
          </div>

          {/* Cerrado: en vez de dejar al cliente colgado (y que se vaya a otra
              barbería), se le dice que escriba igualmente. */}
          {!estado.abierto && (
            <p className="entra mt-4 text-xs text-hueso/50" style={entryOrder(ORDEN_RESERVA_ONLINE)}>
              Está cerrado, pero puedes escribir igualmente: te contesta en cuanto abra.
            </p>
          )}
        </m.div>
      </div>

      {/* Indicador para invitar a bajar (solo escritorio). */}
      <m.a
        href="#servicios"
        aria-label="Ver servicios"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.3em] text-hueso/45 transition-colors hover:text-acento xl:flex [@media(max-height:760px)]:!hidden"
        style={{ opacity: textoOpacidad }}
      >
        Desliza
        <span className="relative h-12 w-px overflow-hidden bg-hueso/15">
          <m.span
            className="absolute inset-x-0 top-0 h-1/2 bg-acento"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </m.a>
    </section>
  )
  // #endregion
}

export default HeroComponent
