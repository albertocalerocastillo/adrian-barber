import type { ReactNode } from 'react'

/** Propiedades de SectionHeadingComponent. */
export interface ISectionHeadingProps {
  /** Título principal. */
  title: ReactNode;
  /** Entradilla opcional. */
  text?: ReactNode;
  /** True para texto claro (sobre fondos oscuros). */
  light?: boolean;
  /** Centra el bloque (por defecto alineado a la izquierda). */
  centered?: boolean;
  /** En pantallas anchas, la entradilla va a la derecha del título en vez de debajo. */
  split?: boolean;
}
