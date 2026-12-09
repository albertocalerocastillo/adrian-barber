// Fotos del local de A.S Barbería (las manda Adrián por WhatsApp).
// Se recortan y se pasan a .webp de 800 px de ancho antes de dejarlas en
// src/assets/local/ (ver ESTADO.md).
import fotoSillon from '../assets/local/local-sillon.webp'
import fotoSala from '../assets/local/local-sala.webp'
import fotoSofa from '../assets/local/local-sofa.webp'

/** Foto del local. */
export interface FotoLocal {
  /** Dirección de la imagen. */
  src: string;
  /** Texto alternativo (también cuenta para Google). */
  alt: string;
  /** Ancho real, para reservar el hueco antes de cargar. */
  w: number;
  /** Alto real, para reservar el hueco antes de cargar. */
  h: number;
}

/** Fotos de la tira "El local por dentro" (la del interior completo va en la tarjeta del mapa). */
export const FOTOS_LOCAL: FotoLocal[] = [
  { src: fotoSillon, alt: 'Sillón de barbero clásico frente al espejo ovalado de A.S Barbería', w: 1000, h: 1448 },
  { src: fotoSala, alt: 'Sala de espera de A.S Barbería con jardín vertical, sofá chester y lavacabezas', w: 800, h: 1085 },
  { src: fotoSofa, alt: 'Sofá chester negro, pared de madera y jardín vertical en la zona de espera', w: 800, h: 1067 },
]
