import process from 'node:process'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin, type HtmlTagDescriptor } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { HORARIO } from './src/data/openingHours'
import { especificacionHorario } from './src/utils/schedule'
import { PAGINAS_ESTILO, TRABAJOS } from './src/data/cortes'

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

// #region Páginas para compartir y para Google
// Dirección pública de la web (para los enlaces absolutos de las vistas previas).
const SITIO = 'https://adrian-barber.vercel.app'
const CARPETA_GALERIA = 'src/assets/galeria'
const IMAGEN_GENERAL = `${SITIO}/og-portada-v2.jpg`
const TIPOS_FOTO = /\.(webp|jpe?g|png)$/i
const SUFIJO_TITULO = 'A.S Barbería, La Rinconada'

/** Escapa un texto para meterlo en un atributo HTML. */
const enAtributo = (texto: string): string =>
  texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Datos de la cabecera de una página generada. */
interface Cabecera {
  /** Título de la pestaña y de Google. */
  titulo: string;
  /** Descripción para Google y para la vista previa. */
  descripcion: string;
  /** Dirección (sin el dominio). */
  ruta: string;
  /** Imagen de la vista previa (absoluta). */
  imagen: string;
  /** Si Google NO debe indexarla (las de cada corte, que son casi iguales). */
  noIndexar?: boolean;
}

/** Copia del index.html con el título, la descripción y la imagen de otra página. */
const conCabecera = (html: string, { titulo, descripcion, ruta, imagen, noIndexar }: Cabecera): string => {
  const url = `${SITIO}${ruta}`
  const cambios: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${enAtributo(titulo)}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${enAtributo(descripcion)}`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${enAtributo(titulo)}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${enAtributo(descripcion)}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
    [/(<meta property="og:image" content=")[^"]*/, `$1${imagen}`],
    [/(<meta property="og:image:alt" content=")[^"]*/, `$1${enAtributo(titulo)}`],
    [/(<meta name="twitter:title" content=")[^"]*/, `$1${enAtributo(titulo)}`],
    [/(<meta name="twitter:description" content=")[^"]*/, `$1${enAtributo(descripcion)}`],
    [/(<meta name="twitter:image" content=")[^"]*/, `$1${imagen}`],
  ]
  if (noIndexar) cambios.push([/(<meta name="robots" content=")[^"]*/, '$1noindex, follow'])
  let result = html
  for (const [patron, valor] of cambios) {
    if (!patron.test(result)) throw new Error(`index.html: falta ${patron.source}`)
    result = result.replace(patron, valor)
  }
  return result
}

/** Escribe dist/{ruta}/index.html. */
const escribirPagina = (dist: string, ruta: string, html: string): void => {
  const carpeta = path.join(dist, ...ruta.split('/').filter(Boolean))
  fs.mkdirSync(carpeta, { recursive: true })
  fs.writeFileSync(path.join(carpeta, 'index.html'), html)
}

/**
 * Al compilar, crea una página de verdad (no solo la de React) para:
 *  - cada corte, /corte/2024-05: al compartirla por WhatsApp sale ESA foto y
 *    su descripción en la vista previa, no la imagen general de la web,
 *  - cada estilo, /cortes/disenos…: con su título y descripción para Google.
 * Todas cargan la misma web; React enseña lo que toca según la dirección.
 * También rehace el sitemap.xml con las páginas de estilo.
 * Las imágenes de vista previa las genera scripts/vista-previa-cortes.py.
 */
const paginasCompartibles = (): Plugin => {
  let dist = 'dist'
  return {
    name: 'paginas-compartibles',
    apply: 'build',
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const base = fs.readFileSync(path.join(dist, 'index.html'), 'utf-8')
      const imagenDe = (carpeta: string, nombre: string): string =>
        fs.existsSync(path.join('public', carpeta, `${nombre}.jpg`)) ? `${SITIO}/${carpeta}/${nombre}.jpg` : IMAGEN_GENERAL

      const nombres = [
        ...new Set(
          fs
            .readdirSync(CARPETA_GALERIA)
            .filter((f) => TIPOS_FOTO.test(f) || /\.mp4$/i.test(f))
            .map((f) => f.replace(/\.poster\.webp$/i, '').replace(/\.[^.]+$/, '')),
        ),
      ]
      for (const nombre of nombres) {
        const que = TRABAJOS[nombre]?.texto ?? 'Corte de pelo'
        escribirPagina(
          dist,
          `/corte/${nombre}`,
          conCabecera(base, {
            titulo: `${que} | ${SUFIJO_TITULO}`,
            descripcion: `${que}, hecho en A.S Peluquería y Barbería (La Rinconada, Sevilla). ¿Lo quieres? Pídelo tal cual por WhatsApp.`,
            ruta: `/corte/${nombre}`,
            imagen: imagenDe('corte', nombre),
            noIndexar: true,
          }),
        )
      }

      for (const pagina of PAGINAS_ESTILO) {
        escribirPagina(
          dist,
          `/cortes/${pagina.slug}`,
          conCabecera(base, {
            titulo: pagina.tituloSeo,
            descripcion: pagina.descripcion,
            ruta: `/cortes/${pagina.slug}`,
            imagen: imagenDe('cortes', pagina.slug),
          }),
        )
      }

      const hoy = new Date().toISOString().slice(0, 10)
      const urls = ['/', ...PAGINAS_ESTILO.map((p) => `/cortes/${p.slug}`)]
        .map((ruta) => `  <url>\n    <loc>${SITIO}${ruta}</loc>\n    <lastmod>${hoy}</lastmod>\n  </url>`)
        .join('\n')
      fs.writeFileSync(
        path.join(dist, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
    },
  }
}
// #endregion

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), precargaCritica(env.VITE_SUPABASE_URL), horarioEnDatosEstructurados(), paginasCompartibles()],
  }
})
