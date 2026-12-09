// #region Imports
import type { FunctionComponent } from 'react'
import RevealComponent from '../../core/Reveal/RevealComponent'
import type { ISectionHeadingProps } from './ISectionHeadingProps'
// #endregion

/**
 * Encabezado de sección: título display y entradilla opcional.
 *
 * Antes todas las secciones repetían el mismo molde (palabrita en mayúsculas
 * entre rayas, título centrado, filete dorado y entradilla). Ahora, por
 * defecto, va alineado a la izquierda, sin adornos; en las secciones anchas
 * (`split`) la entradilla se pone a la derecha del título, y solo se centra
 * donde todo el bloque va centrado (las reseñas, alrededor de la nota).
 */
const SectionHeadingComponent: FunctionComponent<ISectionHeadingProps> = ({
  title,
  text,
  light = false,
  centered = false,
  split = false,
}) => {
  // #region Declaraciones, variables y hooks
  const colorTitulo = light ? 'text-hueso' : 'text-tinta'
  const colorTexto = light ? 'text-hueso/65' : 'text-tinta/60'
  const disposicion = centered
    ? 'text-center'
    : split
      ? 'md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end md:gap-12'
      : ''
  const margenTexto = centered ? 'mx-auto mt-6' : split ? 'mt-6 md:mt-0 md:pb-2' : 'mt-6'
  // #endregion

  // #region Renderizado
  return (
    <RevealComponent className={disposicion}>
      <h2 className={`font-display text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl ${colorTitulo}`}>
        {title}
      </h2>
      {text && (
        <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${colorTexto} ${margenTexto}`}>
          {text}
        </p>
      )}
    </RevealComponent>
  )
  // #endregion
}

export default SectionHeadingComponent
