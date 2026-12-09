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
//  - Recomendado: su descripción y estilos en TRABAJOS (abajo). La descripción
//    sale en el visor y en el texto para Google; los estilos, en el filtro.
//    Sin esto el trabajo sale igual, pero solo en «Todos».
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

/** Estilos por los que se puede filtrar la galería. */
export type EstiloGaleria = 'diseno' | 'crop' | 'rizos' | 'color'

/** Botones del filtro, en el orden en que se ven. */
export const ESTILOS: { id: EstiloGaleria; nombre: string }[] = [
  { id: 'diseno', nombre: 'Con diseño' },
  { id: 'crop', nombre: 'Crop y textura' },
  { id: 'rizos', nombre: 'Rizos' },
  { id: 'color', nombre: 'Mechas y color' },
]

// Qué se ve en cada trabajo y a qué estilos pertenece, por nombre de archivo
// (sin extensión). La descripción sale en el visor, en el mensaje de
// «Quiero este corte» y en el texto para Google.
const TRABAJOS: Record<string, { texto: string; estilos: EstiloGaleria[] }> = {
  '2026-01': { texto: 'Degradado medio con textura arriba', estilos: ['crop'] },
  '2026-02': { texto: 'Degradado alto con diseño personalizado', estilos: ['diseno'] },
  '2026-03': { texto: 'Degradado alto con flequillo texturizado', estilos: ['crop'] },
  '2026-04': { texto: 'Degradado medio con volumen arriba', estilos: ['crop'] },
  '2026-05': { texto: 'Corte crop con degradado alto', estilos: ['crop'] },
  '2026-06': { texto: 'Crop francés con degradado alto', estilos: ['crop'] },
  '2026-07': { texto: 'Rizos con degradado medio', estilos: ['rizos'] },
  '2026-08': { texto: 'Rizos marcados con degradado alto', estilos: ['rizos'] },
  '2026-09': { texto: 'Texturizado con degradado medio', estilos: ['crop'] },
  '2026-10': { texto: 'Texturizado con degradado bajo', estilos: ['crop'] },
  '2024-01': { texto: 'Rizos con líneas y degradado bajo', estilos: ['diseno', 'rizos'] },
  '2024-02': { texto: 'Crop francés con degradado medio', estilos: ['crop'] },
  '2024-03': { texto: 'Degradado alto con diseño a mano alzada', estilos: ['diseno'] },
  '2024-04': { texto: 'Degradado alto con diseño y textura arriba', estilos: ['diseno'] },
  '2024-05': { texto: 'Degradado con diseño de líneas y flequillo', estilos: ['diseno'] },
  '2024-06': { texto: 'Rizos con degradado bajo en la nuca', estilos: ['rizos'] },
  '2024-07': { texto: 'Crop texturizado con degradado medio', estilos: ['crop'] },
  '2024-08': { texto: 'Degradado medio con diseño de líneas', estilos: ['diseno'] },
  '2024-09': { texto: 'Crop con degradado alto', estilos: ['crop'] },
  '2024-10': { texto: 'Crop texturizado con mechas y degradado alto', estilos: ['crop', 'color'] },
  '2024-11': { texto: 'Degradado con raya y mechas claras', estilos: ['diseno', 'color'] },
  '2024-12': { texto: 'Corte con volumen y degradado bajo', estilos: ['crop'] },
  '2024-13': { texto: 'Corte de niño con flequillo y degradado', estilos: ['crop'] },
  '2024-14': { texto: 'Pelo corto con líneas y degradado alto', estilos: ['diseno'] },
  '2024-15': { texto: 'Platino con degradado alto', estilos: ['color'] },
  '2024-16': { texto: 'Degradado alto con diseño en el lateral', estilos: ['diseno'] },
  '2024-17': { texto: 'Degradado medio con diseño de líneas', estilos: ['diseno'] },
  '2024-18': { texto: 'Texturizado con diseño y degradado alto', estilos: ['diseno'] },
  '2024-19': { texto: 'Degradados con mechas y diseño', estilos: ['diseno', 'color'] },
  '2024-20': { texto: 'Texturizado con línea y degradado medio', estilos: ['diseno'] },
  '2024-21': { texto: 'Mechas con diseño de líneas y degradado', estilos: ['diseno', 'color'] },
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
  /** Qué corte es, en pocas palabras (sin el nombre del local). */
  titulo?: string;
  /** Año del trabajo, si se sabe. */
  anio?: string;
  /** Estilos a los que pertenece (para el filtro). */
  estilos?: EstiloGaleria[];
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
  const que = TRABAJOS[nombre]?.texto ?? ALT_GENERICO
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
    titulo: TRABAJOS[nombre]?.texto,
    anio: CON_ANIO.exec(nombre)?.[1],
    estilos: TRABAJOS[nombre]?.estilos ?? [],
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
