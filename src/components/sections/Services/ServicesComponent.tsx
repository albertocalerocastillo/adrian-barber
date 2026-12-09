// #region Imports
import { useState, useEffect } from 'react'
import type { FunctionComponent } from 'react'
import { Repeat, Scissors } from 'lucide-react'
import SectionHeadingComponent from '../../core/SectionHeading/SectionHeadingComponent'
import RevealComponent from '../../core/Reveal/RevealComponent'
import BookingButtonComponent from '../../core/BookingButton/BookingButtonComponent'
import { PROMO } from '../../../data/services'
import { ConfigurationService } from '../../../services/ConfigurationService'
import { ButtonSizeEnum } from '../../../services/enums/ButtonSizeEnum'
import { RevealFromEnum } from '../../../services/enums/RevealFromEnum'
import type { ServicioDTO } from '../../../services/dtos/ServicioDTO'
// #endregion

/**
 * La carta de servicios, como una pizarra de precios de barbería. El
 * destacado (el corte) lleva debajo la oferta semanal.
 * Los servicios se leen de Supabase (o del estático como fallback) y se
 * muestran solo los activos.
 */
const ServicesComponent: FunctionComponent = () => {
  // #region Declaraciones, variables y hooks
  const [servicios, setServicios] = useState<ServicioDTO[]>([])

  useEffect(() => {
    let vivo = true
    const cargar = async () => {
      const ss = await ConfigurationService.getServicios()
      if (vivo) setServicios(ss.filter((s) => s.activo !== false))
    }
    cargar()
    return () => {
      vivo = false
    }
  }, [])
  // #endregion

  // #region Renderizado
  return (
    <section id="servicios" className="relative overflow-hidden bg-hueso py-24 md:py-32">
      {/* Sello gigante de marca de agua. */}
      <img
        src="/logo-sello.webp"
        alt=""
        aria-hidden="true"
        className="gira-lento pointer-events-none absolute -right-40 -top-40 w-[34rem] opacity-[0.04] md:w-[44rem]"
      />

      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeadingComponent
          split
          title="Servicios y precios"
          text="Precios claros, sin sorpresas. El corte lo incluye todo: cejas, barba y diseños."
        />

        {/* La carta, como la pizarra de precios de una barbería: nombre, puntos
            hasta el precio y debajo qué incluye y cuánto dura. Antes eran
            tres tarjetas con icono, y las de mechas y tinte quedaban medio
            vacías. */}
        <RevealComponent className="mt-14">
          <div className="pizarra grain relative px-6 py-10 text-hueso shadow-2xl shadow-tinta/25 ring-1 ring-acento/30 sm:px-10 md:px-14 md:py-14">
            <ul className="divide-y divide-hueso/10">
              {servicios.map((s) => (
                <li key={s.id} className="py-7 first:pt-0 last:pb-0">
                  <div className="flex items-baseline gap-3 md:gap-5">
                    <h3 className="min-w-0 font-display text-2xl font-semibold leading-tight md:text-3xl">
                      {s.nombre}
                    </h3>
                    <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-0.35em] border-b-2 border-dotted border-hueso/25" />
                    <p className="shrink-0 font-display text-4xl font-bold leading-none md:text-5xl">
                      {s.precio}
                      <span className="ml-1 text-2xl text-acento md:text-3xl">€</span>
                    </p>
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-hueso/60 md:text-base">
                    {s.descripcion} <span className="whitespace-nowrap text-hueso/40">· {s.duracion} min aprox.</span>
                  </p>
                  {/* La oferta, justo donde se mira el precio y se decide. */}
                  {s.destacado && (
                    <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-acento">
                      <Repeat size={15} strokeWidth={2} />
                      El más pedido. Y si vienes cada semana, se queda en {PROMO.precio} €.
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </RevealComponent>

        {/* Promo destacada. Es la oferta que más fideliza (un cliente semanal
            son unos 260 € al año), así que se le da peso de anuncio y su
            propio botón, en vez de dejarla como nota al pie. */}
        <RevealComponent className="mt-10" from={RevealFromEnum.Scale}>
          <div className="grain destello relative flex flex-col items-center gap-8 overflow-hidden bg-vino px-6 py-12 text-center text-hueso ring-1 ring-acento/30 md:flex-row md:justify-between md:px-14 md:py-14 md:text-left">
            {/* Tijeras gigantes de fondo. */}
            <Scissors
              aria-hidden="true"
              size={260}
              strokeWidth={0.6}
              className="pointer-events-none absolute -left-10 top-1/2 -translate-y-1/2 -rotate-12 text-acento/10"
            />

            <div className="relative z-[2]">
              <p className="text-xs tracking-kicker text-acento">{PROMO.titulo}</p>
              <p className="mt-4 max-w-lg font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {PROMO.texto}
              </p>
            </div>

            <div className="relative z-[2] flex shrink-0 flex-col items-center gap-5">
              <span className="flex items-baseline gap-1 font-display font-bold leading-none text-acento">
                <span className="text-8xl md:text-9xl">
                  {PROMO.precio}
                </span>
                <span className="text-4xl">€</span>
              </span>
              <BookingButtonComponent text="La quiero" />
            </div>
          </div>
        </RevealComponent>

        {/* Nota + CTA. */}
        <RevealComponent className="mt-14 flex flex-col items-center gap-5 text-center">
          <p className="font-display text-xl italic text-tinta/60">
            ¿No lo tienes claro? Escríbeme y lo vemos.
          </p>
          <BookingButtonComponent size={ButtonSizeEnum.Lg} />
          {/* Sin el aviso de la reserva online: la sección que viene justo
              debajo ya lo cuenta en grande. */}
        </RevealComponent>
      </div>
    </section>
  )
  // #endregion
}

export default ServicesComponent
