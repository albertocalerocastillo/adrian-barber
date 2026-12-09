// #region Imports
import { useRef } from 'react'
import type { FunctionComponent } from 'react'
import { m, useScroll, useTransform } from 'motion/react'
import { useLightMotion } from '../../../hooks/useLightMotion'
import type { UseScrollOptions } from 'motion/react'
import RevealComponent from '../../core/Reveal/RevealComponent'
import WordComponent from './Word/WordComponent'
import InstagramIconComponent from '../../core/InstagramIcon/InstagramIconComponent'
import { NEGOCIO, INSTAGRAM, INSTAGRAM_URL, GOOGLE_VALORACION } from '../../../data/contact'

// ⚠️ TEMPORAL: hasta que Adrián mande una foto suya, usamos un trabajo real
// suyo (antes había una foto de stock de un desconocido).
// Para ponerla: suelta la foto en src/assets/adrian.jpg y cambia este import.
import fotoSobreMi from '../../../assets/galeria/2026-09.webp'
import { RevealFromEnum } from '../../../services/enums/RevealFromEnum'
// #endregion

// #region Constantes
/** Dato concreto de la barbería: una cifra grande y lo que significa. */
interface IDato {
  /** La cifra. */
  cifra: string;
  /** Qué significa. */
  texto: string;
}

// Datos de verdad en vez de valores genéricos ("Oficio", "Detalle"…), que
// podría decir cualquier barbería.
const DATOS: IDato[] = [
  { cifra: GOOGLE_VALORACION.nota, texto: `en Google, con ${GOOGLE_VALORACION.resenas} reseñas` },
  { cifra: '1', texto: 'sillón: te corta siempre Adrián' },
  { cifra: '0', texto: 'prisas: cada cita, su tiempo' },
]

// La frase grande se "enciende" palabra a palabra según se baja.
const FRASE = 'Me gusta que salgas de la silla con la cabeza alta.'

// La foto y el sello se mueven mientras la sección cruza la pantalla.
const DESPLAZAMIENTO_SECCION: UseScrollOptions['offset'] = ['start end', 'end start']
// La frase se enciende entre que asoma por abajo y llega a media pantalla.
const DESPLAZAMIENTO_FRASE: UseScrollOptions['offset'] = ['start 85%', 'end 45%']
const RECORRIDO_COMPLETO = [0, 1]
// Parallax de la foto y giro (grados) del sello.
const PARALLAX_FOTO = ['-8%', '8%']
const GIRO_SELLO = [-40, 40]

// Retardo (ms) de aparición de los datos.
const RETARDO_DATOS_MS = 150
// #endregion

/**
 * Presentación del barbero. Foto con parallax y sello a un lado; al otro, una
 * frase que se ilumina con el scroll, el texto y tres datos concretos.
 * Fondo tinta (oscuro) para contraste con las secciones claras.
 */
const AboutMeComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const seccion = useRef<HTMLElement | null>(null)
  const frase = useRef<HTMLParagraphElement | null>(null)

  const { scrollYProgress } = useScroll({ target: seccion, offset: DESPLAZAMIENTO_SECCION })
  const fotoY = useTransform(scrollYProgress, RECORRIDO_COMPLETO, PARALLAX_FOTO)
  const selloGiro = useTransform(scrollYProgress, RECORRIDO_COMPLETO, GIRO_SELLO)
  // En móvil, la foto y el sello quietos (ver useLightMotion); la frase sí se enciende.
  const ligero = useLightMotion()

  const { scrollYProgress: progresoFrase } = useScroll({
    target: frase,
    offset: DESPLAZAMIENTO_FRASE,
  })
  const palabras = FRASE.split(' ')
  // #endregion

  // #region Renderizado
  return (
    <section ref={seccion} id="sobre-mi" className="grain relative overflow-hidden bg-tinta py-24 text-hueso md:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* Foto. */}
        <RevealComponent from={RevealFromEnum.Left} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative overflow-hidden">
            <m.img
              src={fotoSobreMi}
              alt={`Trabajo de ${NEGOCIO.barbero}, barbero en ${NEGOCIO.localidad}`}
              width={640}
              height={800}
              loading="lazy"
              className="aspect-[4/5] w-full scale-[1.18] object-cover"
              style={ligero ? undefined : { y: fotoY }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-tinta/60 via-transparent to-transparent" />
          </div>
          {/* Marco de acento. */}
          <span className="pointer-events-none absolute -bottom-4 -left-4 h-28 w-28 border-b-2 border-l-2 border-acento" />
          <span className="pointer-events-none absolute -right-2 -top-4 h-28 w-28 sm:-right-4 border-r-2 border-t-2 border-acento/40" />
          {/* Sello que gira con el scroll. */}
          <m.img
            src="/logo-sello-400.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            width={400}
            height={400}
            className="absolute -bottom-10 -right-2 w-28 sm:-right-6 sm:w-36 md:-right-10 md:w-40 drop-shadow-2xl"
            style={ligero ? undefined : { rotate: selloGiro }}
          />
        </RevealComponent>

        {/* Texto. */}
        <div>
          <RevealComponent>
            <h2 className="font-display text-4xl font-bold sm:text-5xl md:text-6xl">
              Hola, soy <span className="italic text-acento">Adrián</span>
            </h2>
          </RevealComponent>

          <p
            ref={frase}
            className="mt-8 font-display text-2xl leading-snug sm:text-3xl"
          >
            <span className="sr-only">{FRASE}</span>
            <span aria-hidden="true">
              {palabras.map((p, i) => (
                <WordComponent
                  key={p + i}
                  texto={p}
                  progreso={progresoFrase}
                  rango={[i / palabras.length, (i + 1) / palabras.length]}
                />
              ))}
            </span>
          </p>

          <RevealComponent delay={100}>
            <p className="mt-6 text-base leading-relaxed text-hueso/70">
              Barbero y peluquero en {NEGOCIO.localidad} ({NEGOCIO.provincia}). Me
              gusta el corte clásico tanto como las tendencias. Aquí no hay líneas de
              montaje: hay tiempo, conversación y trabajo bien hecho.
            </p>
          </RevealComponent>

          {/* Datos. */}
          <RevealComponent delay={RETARDO_DATOS_MS}>
            <dl className="mt-10 grid grid-cols-3 divide-x divide-hueso/15 border-y border-hueso/15">
              {DATOS.map((d) => (
                <div key={d.texto} className="flex flex-col-reverse px-3 py-5 first:pl-0 sm:px-5">
                  <dt className="mt-2 text-xs leading-snug text-hueso/55 sm:text-sm">{d.texto}</dt>
                  <dd className="font-display text-4xl font-bold leading-none text-acento sm:text-5xl">{d.cifra}</dd>
                </div>
              ))}
            </dl>
          </RevealComponent>

          <RevealComponent delay={400}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="subrayado mt-10 inline-flex items-center gap-2.5 pb-1 text-sm font-medium text-hueso/80 hover:text-acento"
            >
              <InstagramIconComponent size={18} />
              Sígueme en @{INSTAGRAM}
            </a>
          </RevealComponent>
        </div>
      </div>
    </section>
  )
  // #endregion
}

export default AboutMeComponent
