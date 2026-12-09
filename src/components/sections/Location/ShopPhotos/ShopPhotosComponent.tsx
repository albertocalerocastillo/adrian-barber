// #region Imports
import { useState } from 'react'
import type { FunctionComponent } from 'react'
import { Expand } from 'lucide-react'
import RevealComponent from '../../../core/Reveal/RevealComponent'
import LightboxComponent from '../../../core/Lightbox/LightboxComponent'
import { FOTOS_LOCAL } from '../../../../data/shop'
// #endregion

/**
 * "El local por dentro": tira de fotos del local. En móvil se pasa con el dedo
 * (scroll horizontal con imán, sin JavaScript); en escritorio, tres columnas.
 * Al tocar una foto se abre en grande en el visor de la galería.
 */
const ShopPhotosComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const [indice, setIndice] = useState<number | null>(null)
  const total = FOTOS_LOCAL.length
  // #endregion

  // #region Renderizado
  return (
    <>
    <RevealComponent className="mt-16 md:mt-20">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl font-semibold md:text-3xl">El local por dentro</h3>
        <p className="text-sm text-hueso/45 md:hidden">Desliza →</p>
      </div>

      <ul className="sin-barra -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
        {FOTOS_LOCAL.map((f, i) => (
          <li key={f.src} className="w-[72%] shrink-0 snap-start sm:w-[45%] md:w-auto">
            <button
              type="button"
              onClick={() => setIndice(i)}
              aria-label={`Ver en grande: ${f.alt}`}
              className="group relative block aspect-[3/4] w-full overflow-hidden bg-tinta-800 ring-1 ring-acento/20"
            >
              <img
                src={f.src}
                alt={f.alt}
                width={f.w}
                height={f.h}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-tinta-900/70 text-hueso/90">
                <Expand size={16} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </RevealComponent>

    {/* Fuera del Reveal: con un transform en un padre, el visor (position: fixed) no cubriría la pantalla. */}
    <LightboxComponent
        photos={FOTOS_LOCAL}
        index={indice}
        onClose={() => setIndice(null)}
        onPrevious={() => setIndice((i) => (i === null ? null : (i - 1 + total) % total))}
      onNext={() => setIndice((i) => (i === null ? null : (i + 1) % total))}
    />
    </>
  )
  // #endregion
}

export default ShopPhotosComponent
