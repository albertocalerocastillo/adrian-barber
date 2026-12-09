// #region Imports
import { useEffect } from 'react'
import type { FunctionComponent } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import BookingButtonComponent from '../../core/BookingButton/BookingButtonComponent'
import { PAGINAS_ESTILO } from '../../../data/cortes'
import { GOOGLE_VALORACION, NEGOCIO } from '../../../data/contact'
import { ButtonSizeEnum } from '../../../services/enums/ButtonSizeEnum'
import type { IStyleIntroProps } from './IStyleIntroProps'
// #endregion

// #region Constantes
const SELECTOR_DESCRIPCION = 'meta[name="description"]'
// #endregion

/**
 * Portada de una página de estilo (/cortes/…): qué es, la valoración de
 * Google y el botón de pedir cita, y enlaces a los otros estilos. Debajo va
 * la galería ya filtrada por este estilo.
 */
const StyleIntroComponent: FunctionComponent<IStyleIntroProps> = ({ pagina }) => {
  // #region Declaraciones, variables y hooks
  // Título y descripción de la pestaña al llegar desde otra página de la web
  // (al entrar directo ya vienen bien del servidor).
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>(SELECTOR_DESCRIPCION)
    const antes = { titulo: document.title, descripcion: meta?.content ?? '' }
    document.title = pagina.tituloSeo
    if (meta) meta.content = pagina.descripcion
    window.scrollTo(0, 0)
    return () => {
      document.title = antes.titulo
      if (meta) meta.content = antes.descripcion
    }
  }, [pagina])

  const otros = PAGINAS_ESTILO.filter((p) => p.slug !== pagina.slug)
  // #endregion

  // #region Renderizado
  return (
    <section id="inicio" className="grain relative overflow-hidden bg-tinta pb-16 pt-32 text-hueso md:pb-20 md:pt-40">
      <div className="relative mx-auto max-w-3xl px-5 text-center md:px-8">
        <p className="text-xs tracking-kicker text-acento">
          {NEGOCIO.nombreCompleto} · {NEGOCIO.localidad}
        </p>
        <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl">{pagina.titular}</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-hueso/75 sm:text-lg">{pagina.entradilla}</p>

        <p className="mt-6 inline-flex items-center gap-2 text-sm text-hueso/80">
          <Star size={16} className="fill-acento text-acento" />
          {GOOGLE_VALORACION.nota} en Google · {GOOGLE_VALORACION.resenas} reseñas
        </p>

        <div className="mt-8 flex justify-center">
          <BookingButtonComponent size={ButtonSizeEnum.Lg} />
        </div>

        <nav aria-label="Otros estilos" className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <span className="text-hueso/50">Otros estilos:</span>
          {otros.map((p) => (
            <Link key={p.slug} to={`/cortes/${p.slug}`} className="subrayado pb-0.5 text-hueso/80 hover:text-acento">
              {p.titular.replace(/ en La Rinconada$/, '')}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
  // #endregion
}

export default StyleIntroComponent
