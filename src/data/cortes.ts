// Qué es cada trabajo de la galería (descripción y estilos) y las páginas de
// estilo para Google (/cortes/…). Son datos puros, sin nada de Vite, porque
// también los usa vite.config.ts al compilar para generar la página de cada
// corte (/corte/2024-05) con su foto en la vista previa de WhatsApp.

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
export const TRABAJOS: Record<string, { texto: string; estilos: EstiloGaleria[] }> = {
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

/** Página de un estilo, pensada para una búsqueda concreta en Google. */
export interface PaginaEstilo {
  /** Dirección: /cortes/{slug}. */
  slug: string;
  /** Estilo de la galería cuyas fotos enseña. */
  estilo: EstiloGaleria;
  /** Titular de la página. */
  titular: string;
  /** Título para Google (pestaña y resultado de búsqueda). */
  tituloSeo: string;
  /** Descripción para Google y para la vista previa al compartir. */
  descripcion: string;
  /** Primer párrafo de la página. */
  entradilla: string;
}

// Una por estilo. Textos sinceros: lo que hay en las fotos, sin prometer nada
// que no se vea.
export const PAGINAS_ESTILO: PaginaEstilo[] = [
  {
    slug: 'degradados-y-crop',
    estilo: 'crop',
    titular: 'Degradados y crop en La Rinconada',
    tituloSeo: 'Degradados y corte crop en La Rinconada (Sevilla) | A.S Barbería',
    descripcion: 'Degradados bajos, medios y altos, crop y texturizados en La Rinconada (Sevilla). Mira trabajos reales de Adrián y pide el tuyo por WhatsApp.',
    entradilla: 'Degradado bajo, medio o alto, crop francés o texturizado: estos son trabajos reales hechos en la silla de A.S. Si ves el tuyo, ábrelo y pídelo tal cual.',
  },
  {
    slug: 'disenos',
    estilo: 'diseno',
    titular: 'Cortes con diseño en La Rinconada',
    tituloSeo: 'Cortes con diseño y rayas en La Rinconada (Sevilla) | A.S Barbería',
    descripcion: 'Rayas, líneas y diseños a mano alzada con degradado en La Rinconada (Sevilla). Trabajos reales de Adrián; pide el tuyo por WhatsApp.',
    entradilla: 'Rayas, líneas y diseños a mano alzada sobre el degradado. Cada uno es distinto: elige el que más te guste y se lo enseñas a Adrián con un toque.',
  },
  {
    slug: 'rizos',
    estilo: 'rizos',
    titular: 'Cortes para pelo rizado en La Rinconada',
    tituloSeo: 'Cortes para pelo rizado en La Rinconada (Sevilla) | A.S Barbería',
    descripcion: 'Rizos con degradado bajo, medio o alto en La Rinconada (Sevilla). Trabajos reales de A.S Barbería; pide cita por WhatsApp.',
    entradilla: 'El pelo rizado necesita su forma: rizos con degradado bajo, medio o alto, sin perder volumen arriba. Estos son trabajos reales de la barbería.',
  },
  {
    slug: 'mechas-y-color',
    estilo: 'color',
    titular: 'Mechas, platino y color en La Rinconada',
    tituloSeo: 'Mechas, platino y color para hombre en La Rinconada (Sevilla) | A.S',
    descripcion: 'Mechas, platino y color con degradado en La Rinconada (Sevilla). Trabajos reales de A.S Peluquería y Barbería; pide cita por WhatsApp.',
    entradilla: 'Mechas claras, platino o color combinados con el degradado. Mira cómo quedan en trabajos reales y pide el tuyo.',
  },
]
