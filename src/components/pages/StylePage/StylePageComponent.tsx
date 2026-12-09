// #region Imports
import type { FunctionComponent } from 'react'
import { useParams } from 'react-router-dom'
import HomeComponent from '../Home/HomeComponent'
import NotFoundComponent from '../NotFound/NotFoundComponent'
import { PAGINAS_ESTILO } from '../../../data/cortes'
// #endregion

/**
 * /cortes/{estilo}: la web con la portada y la galería de ese estilo. Si el
 * estilo no existe, la página de "no encontrada".
 */
const StylePageComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const { slug } = useParams()
  const pagina = PAGINAS_ESTILO.find((p) => p.slug === slug)
  // #endregion

  // #region Renderizado
  if (!pagina) return <NotFoundComponent />
  // La key hace que al pasar de un estilo a otro todo empiece de cero.
  return <HomeComponent key={pagina.slug} pagina={pagina} />
  // #endregion
}

export default StylePageComponent
