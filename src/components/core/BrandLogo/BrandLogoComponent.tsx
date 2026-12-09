// #region Imports
import type { FunctionComponent } from 'react'
import { NEGOCIO } from '../../../data/contact'
import type { IBrandLogoProps } from './IBrandLogoProps'
import { BrandLogoVariantEnum } from '../../../services/enums/BrandLogoVariantEnum'
// #endregion

// #region Constantes
// Generados con scripts/generar-logo-final.py a partir del logo definitivo.
// Aquí van las versiones pequeñas: el logo nunca se pinta a más de 144 px
// (sello) ni de 48 px de alto (letras), y así pesa la cuarta parte.
const SOURCES = {
  // Emblema circular completo (fondo transparente), 400x400.
  seal: { src: '/logo-sello-400.webp', width: 400, height: 400 },
  // Solo "A.S" con la navaja (apaisado, para fondo oscuro), 224x150.
  monogram: { src: '/logo-as-224.webp', width: 224, height: 150 },
}
// #endregion

/**
 * Logo oficial de A.S. Dos versiones:
 *  - Seal: el emblema circular, para hero, footer y cabeceras.
 *  - Monogram: solo las letras con la navaja, para la barra de navegación.
 * El tamaño se controla por CSS (className, p. ej. "h-11 w-11" o "h-10 w-auto").
 */
const BrandLogoComponent: FunctionComponent<IBrandLogoProps> = ({ className = 'h-11 w-11', variant = BrandLogoVariantEnum.Seal, ...rest }) => {
  // #region Renderizado
  return (
    <img
      src={SOURCES[variant].src}
      width={SOURCES[variant].width}
      height={SOURCES[variant].height}
      alt={NEGOCIO.nombreCompleto}
      draggable={false}
      className={`${className} object-contain select-none`}
      {...rest}
    />
  )
  // #endregion
}

export default BrandLogoComponent
