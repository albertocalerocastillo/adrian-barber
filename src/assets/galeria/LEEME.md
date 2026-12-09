# Trabajos de la galería (fotos y vídeos)

Suelta aquí las fotos y los vídeos de los trabajos de Adrián y aparecerán
solos en la sección **Galería** de la web. No hace falta tocar código.

## Nombres (marcan el orden)

- `AÑO-NÚMERO`: `2026-01`, `2026-02`… Sale primero el año más reciente y,
  dentro de cada año, por número. Lo de otros años sin fecha clara:
  `anteriores-01`, `anteriores-02`… (van al final).
- **Fotos:** `.webp` (mejor), `.jpg` o `.png`. Verticales 9:16, como las
  historias de Instagram (por ejemplo 720×1280).
- **Vídeos:** `.mp4` cortos (5–10 s, vertical). Cada vídeo necesita al lado su
  **portada** con el mismo nombre y `.poster.webp`: `2026-01.mp4` →
  `2026-01.poster.webp` (un fotograma del vídeo, 540×960).

## Cómo se ven

- En el móvil se ven 6 trabajos y el botón «Ver todos»; en el ordenador, 8.
- Los vídeos se reproducen solos, sin sonido y en bucle, **solo mientras se
  ven**: hasta entonces no descargan nada.
- Cada trabajo puede llevar su descripción y sus estilos en `TRABAJOS` de
  `src/data/gallery.ts`. La descripción sale debajo de la foto en grande y en
  el mensaje de «Quiero este corte»; los estilos, en el filtro (Con diseño,
  Crop y textura, Rizos, Mechas y color). Sin eso sale igual, solo en «Todos».
- Cada trabajo tiene su enlace: `https://adrian-barber.vercel.app/corte/2024-05`
  abre la web con esa foto en grande.

## Después de añadir trabajos

Para que al compartir un corte (o su página de estilo) salga su foto en la
vista previa de WhatsApp, genera las imágenes de vista previa:

    python scripts/vista-previa-cortes.py

Si no se hace, todo funciona igual, pero esa vista previa enseña la imagen
general de la web.

(Este archivo LEEME.md se puede dejar; solo se usan las fotos y los vídeos.)
