// #region Imports
import type { FunctionComponent } from 'react'
import { Download, Share, SquarePlus, X } from 'lucide-react'
import { useInstallPrompt } from '../../../../hooks/useInstallPrompt'
// #endregion

/**
 * Aviso para poner el panel en la pantalla de inicio del móvil, como una app.
 * Sale solo en móvil y tablet, solo si aún no está instalado y hasta que
 * Adrián lo cierre. En Android instala con un toque; en iPhone explica los dos
 * pasos de Safari, que es lo único que Apple permite.
 */
const InstallHintComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const { mostrarAviso, ios, instalar, cerrarAviso } = useInstallPrompt()
  // #endregion

  // #region Renderizado
  if (!mostrarAviso) return null

  return (
    <aside
      aria-label="Instalar el panel"
      className="relative mb-6 flex gap-4 rounded-2xl border border-acento/30 bg-tinta-900 p-4 pr-12 text-hueso shadow-lg shadow-tinta/10 lg:hidden"
    >
      <img src="/panel-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl" />
      <div className="min-w-0">
        <p className="font-display text-base font-semibold leading-snug">Tenla como una app</p>
        {ios ? (
          <p className="mt-1 text-sm leading-relaxed text-hueso/70">
            En Safari, pulsa{' '}
            <Share size={15} className="inline align-[-2px] text-acento" aria-label="Compartir" /> y luego{' '}
            <span className="whitespace-nowrap font-semibold text-hueso">
              <SquarePlus size={15} className="inline align-[-2px] text-acento" aria-hidden="true" /> Añadir a
              pantalla de inicio
            </span>
            . Se abrirá a pantalla completa, con su icono.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm leading-relaxed text-hueso/70">
              Con su icono en el móvil y a pantalla completa, sin buscar el enlace.
            </p>
            <button
              type="button"
              onClick={instalar}
              className="al-tocar mt-3 inline-flex items-center gap-2 rounded-full bg-acento px-4 py-2 text-sm font-semibold text-tinta"
            >
              <Download size={16} /> Instalar
            </button>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={cerrarAviso}
        aria-label="Ahora no"
        className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-hueso/50 transition-colors hover:text-hueso"
      >
        <X size={18} />
      </button>
    </aside>
  )
  // #endregion
}

export default InstallHintComponent
