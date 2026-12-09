/** Propiedades de GalleryVideoComponent. */
export interface IGalleryVideoProps {
  /** Dirección del vídeo. */
  src: string;
  /** Portada que se ve mientras carga (o si no se reproduce solo). */
  poster: string;
  /** Descripción del vídeo (lectores de pantalla). */
  alt: string;
  /** Ancho, para reservar el hueco antes de cargar. */
  width: number;
  /** Alto, para reservar el hueco antes de cargar. */
  height: number;
  /** Clases extra del vídeo. */
  className?: string;
}
