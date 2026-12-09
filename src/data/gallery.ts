// Galería de trabajos de A.S Barbería: fotos y vídeos cortos.
//
// 📸 CÓMO AÑADIR TRABAJOS (sin tocar código), en src/assets/galeria/:
//  - Fotos: .jpg .jpeg .png .webp (mejor verticales 9:16, como las historias).
//  - Vídeos: .mp4 cortos (unos segundos, vertical). Cada vídeo lleva al lado su
//    portada con el mismo nombre y ".poster.webp" (2026-01.mp4 →
//    2026-01.poster.webp): es lo que se ve mientras carga.
//  - El NOMBRE marca el orden: "AÑO-NÚMERO" (2026-01, 2026-02…). Primero el año
//    más reciente y, dentro de cada año, por número. Lo que no empiece por año
//    (p. ej. "anteriores-01") va al final.
//  - Opcional: una descripción en DESCRIPCIONES (abajo) mejora el texto
//    alternativo (lectores de pantalla y Google).
//
// Si la carpeta está vacía, la web usa fotos de ejemplo para no verse coja.

// Vite incluye en el build los archivos de la carpeta (import.meta.glob).
const fotos = import.meta.glob<string>(
  ['../assets/galeria/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', '!../assets/galeria/*.poster.webp'],
  { eager: true, query: '?url', import: 'default' }
)
const videos = import.meta.glob<string>('../assets/galeria/*.{mp4,MP4}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const portadas = import.meta.glob<string>('../assets/galeria/*.poster.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

// Proporción de las fotos y vídeos del móvil (vertical 9:16). Se usa para
// RESERVAR el hueco antes de que carguen y así evitar el "salto" de la página
// (los anclajes del menú bajaban mal por este motivo).
const RATIO_W = 720
const RATIO_H = 1280

// Lo que se añade a cada descripción (Google y lectores de pantalla).
const SUFIJO_ALT = 'en A.S Peluquería y Barbería, La Rinconada (Sevilla)'
const ALT_GENERICO = 'Corte de pelo y barba'

// Qué se ve en cada trabajo, por nombre de archivo (sin extensión).
const DESCRIPCIONES: Record<string, string> = {
  '2026-01': 'Degradado medio con textura arriba',
  '2026-02': 'Degradado alto con diseño personalizado',
  '2026-03': 'Degradado alto con flequillo texturizado',
  '2026-04': 'Degradado medio con volumen arriba, visto por detrás',
  '2026-05': 'Corte crop con degradado alto',
  '2026-06': 'Crop francés con degradado alto',
}

// Nombre que empieza por un año (2026-…).
const CON_ANIO = /^(\d{4})-/

/** Trabajo de la galería: foto, o vídeo con su portada. */
export interface FotoGaleria {
  /** Identificador único. */
  id: string;
  /** Imagen: la foto, o la portada del vídeo. */
  src: string;
  /** Vídeo (solo en los trabajos que lo son). */
  video?: string;
  /** Texto alternativo (también cuenta para Google). */
  alt: string;
  /** Ancho real, para reservar el hueco antes de cargar. */
  w: number;
  /** Alto real, para reservar el hueco antes de cargar. */
  h: number;
  /** Si la foto es alta (ocupa dos filas en la rejilla). */
  alto?: string;
}

/** "../assets/galeria/2026-01.poster.webp" → "2026-01". */
const nombreBase = (ruta: string): string => {
  const archivo = ruta.split('/').pop() ?? ruta
  return archivo.replace(/\.poster\.webp$/i, '').replace(/\.[^.]+$/, '')
}

/** Lo más nuevo primero: año descendente y, dentro del año, por número. */
const ordenGaleria = (a: string, b: string): number => {
  const anioA = CON_ANIO.exec(a)?.[1]
  const anioB = CON_ANIO.exec(b)?.[1]
  if (anioA && anioB && anioA !== anioB) return Number(anioB) - Number(anioA)
  if (anioA && !anioB) return -1
  if (!anioA && anioB) return 1
  return a.localeCompare(b, undefined, { numeric: true })
}

/** Texto alternativo de un trabajo. */
const textoAlt = (nombre: string, esVideo: boolean): string => {
  const que = DESCRIPCIONES[nombre] ?? ALT_GENERICO
  const result = `${esVideo ? 'Vídeo: ' : ''}${que} ${SUFIJO_ALT}`
  return result
}

const portadaDe = new Map(Object.entries(portadas).map(([ruta, url]) => [nombreBase(ruta), url]))

const trabajosLocales: FotoGaleria[] = [
  ...Object.entries(fotos).map(([ruta, url]) => ({ nombre: nombreBase(ruta), src: url, video: undefined })),
  ...Object.entries(videos).map(([ruta, url]) => {
    const nombre = nombreBase(ruta)
    return { nombre, src: portadaDe.get(nombre) ?? '', video: url }
  }),
]
  .sort((a, b) => ordenGaleria(a.nombre, b.nombre))
  .map(({ nombre, src, video }) => ({
    id: nombre,
    src,
    video,
    alt: textoAlt(nombre, Boolean(video)),
    w: RATIO_W,
    h: RATIO_H,
  }))

// Placeholders (solo si aún no hay trabajos reales en src/assets/galeria/).
const PLACEHOLDERS: FotoGaleria[] = [
  { id: 'ph1', src: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=80', alt: 'Corte de pelo degradado clásico en barbería de La Rinconada, Sevilla', alto: 'tall', w: 900, h: 1350 },
  { id: 'ph2', src: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=900&q=80', alt: 'Arreglo de barba a navaja en A.S Peluquería y Barbería, La Rinconada', w: 900, h: 1125 },
  { id: 'ph3', src: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=900&q=80', alt: 'Detalle de degradado lateral, barbería en La Rinconada (Sevilla)', w: 900, h: 1125 },
  { id: 'ph4', src: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=900&q=80', alt: 'Corte de pelo moderno con textura en A.S Peluquería y Barbería', alto: 'tall', w: 900, h: 1350 },
  { id: 'ph5', src: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=900&q=80', alt: 'Afeitado clásico con toalla caliente, barbería en La Rinconada', w: 900, h: 1125 },
  { id: 'ph6', src: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=900&q=80', alt: 'Peinado y perfilado, peluquería en La Rinconada (Sevilla)', w: 900, h: 1125 },
]

/** Trabajos que enseña la web (los reales o, si no hay, los de ejemplo). */
export const GALERIA: FotoGaleria[] = trabajosLocales.length ? trabajosLocales : PLACEHOLDERS
export const HAY_FOTOS_REALES = trabajosLocales.length > 0
