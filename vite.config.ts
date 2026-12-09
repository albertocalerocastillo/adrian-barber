import process from 'node:process'
import { defineConfig, loadEnv, type Plugin, type HtmlTagDescriptor } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { HORARIO } from './src/data/openingHours'
import { especificacionHorario } from './src/utils/schedule'

// Hueco del index.html donde va el horario (se rellena al compilar).
const MARCA_HORARIO = '"openingHoursSpecification": []'

// Fuentes que usa el titular de la portada. Si no se precargan, el texto se
// pinta con la de reserva y al cambiar a la buena el bloque salta (CLS).
const FUENTES_CRITICAS = [
  /playfair-display-latin-wght-normal-.*\.woff2$/,
  /playfair-display-latin-wght-italic-.*\.woff2$/,
  /lora-latin-wght-normal-.*\.woff2$/,
]

// Foto de fondo de la portada. Va por CSS desde React, así que el navegador no
// la ve hasta que ha cargado todo el JavaScript; precargándola empieza a bajar
// a la vez que él y el fondo aparece con el resto del hero.
const FOTO_PORTADA = /local-sillon-.*\.webp$/

// Estadísticas de visitas de Vercel (Web Analytics): sin cookies y sin guardar
// nada en el navegador. Es un script de la propia web (Vercel lo sirve en esta
// ruta), así que no hace falta tocar la CSP. Solo existe en la web publicada:
// por eso se añade al compilar y no en desarrollo.
const SCRIPT_ESTADISTICAS = '/_vercel/insights/script.js'

/**
 * Añade al index.html del build:
 *  - precarga de las fuentes críticas (con su nombre con hash, que solo se
 *    conoce al compilar),
 *  - precarga de la foto de fondo de la portada,
 *  - el script de estadísticas de visitas (sin cookies),
 *  - preconnect a Supabase, para que la conexión esté abierta cuando React
 *    pida el horario y los servicios.
 */
const precargaCritica = (supabaseUrl: string | undefined): Plugin => {
  return {
    name: 'precarga-critica',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      const tags: HtmlTagDescriptor[] = [
        { tag: 'script', attrs: { defer: true, src: SCRIPT_ESTADISTICAS }, injectTo: 'body' },
      ]
      if (supabaseUrl) {
        tags.push({
          tag: 'link',
          attrs: { rel: 'preconnect', href: new URL(supabaseUrl).origin, crossorigin: true },
          injectTo: 'head',
        })
      }
      for (const nombre of Object.keys(ctx.bundle ?? {})) {
        if (FUENTES_CRITICAS.some((re) => re.test(nombre))) {
          tags.push({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${nombre}`, as: 'font', type: 'font/woff2', crossorigin: true },
            injectTo: 'head',
          })
        }
        if (FOTO_PORTADA.test(nombre)) {
          tags.push({ tag: 'link', attrs: { rel: 'preload', href: `/${nombre}`, as: 'image' }, injectTo: 'head' })
        }
      }
      return { html, tags }
    },
  }
}

/**
 * Rellena el horario de los datos estructurados del index.html con el de
 * src/data/openingHours.ts, para que no haya que copiarlo a mano y no pueda
 * contradecir a la web. Al cargar, la web lo cambia por el de Supabase.
 */
export const horarioEnDatosEstructurados = (): Plugin => {
  return {
    name: 'horario-en-datos-estructurados',
    transformIndexHtml(html) {
      const especificacion = JSON.stringify(especificacionHorario(HORARIO))
      return html.replace(MARCA_HORARIO, `"openingHoursSpecification": ${especificacion}`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), precargaCritica(env.VITE_SUPABASE_URL), horarioEnDatosEstructurados()],
  }
})
