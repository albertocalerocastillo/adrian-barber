# Estado del proyecto — A.S Barbería (Adrián Sánchez)

> Documento de continuación. Si abres un chat nuevo, léelo para ponerte al día.
> Última actualización: 16 noviembre 2026.

## 🔖 HANDOFF (leer esto primero al abrir chat nuevo)

**09/12/2026 (5) — Marketing.**
- `/corte/ID`: página propia de cada trabajo (la genera `paginasCompartibles` en vite.config.ts al compilar), con su foto en la vista previa de WhatsApp (`public/corte/ID.jpg`, de `scripts/vista-previa-cortes.py`). Es el enlace de «Quiero este corte» y de compartir.
- `/cortes/{estilo}` (degradados-y-crop, disenos, rizos, mechas-y-color): páginas para Google (`PAGINAS_ESTILO` en `data/cortes.ts`), en el sitemap que se genera al compilar. Enlazadas desde el pie.
- «Avísame cuando me toque» (`core/RepasoAviso`): aviso en el calendario a 2/3/4 semanas, al final de la web y tras reservar.
- Contador de «Quiero este corte»: `supabase/migracion-cortes-pedidos.sql` (ya ejecutada en Supabase el 09/12/2026), pantalla «Cortes» del panel y etiqueta «El más pedido» (≥3 en 60 días).

**09/12/2026 (4) — Galería que vende.** 21 fotos de 2024 (18 nuevas + las 3 «anteriores»), 31 trabajos.
Filtro por estilo (`ESTILOS`/`TRABAJOS` en `data/gallery.ts`); en el visor, descripción + año,
«Quiero este corte» (WhatsApp con el enlace `/#trabajo-ID` de esa foto) y compartir.

**09/12/2026 (3) — Galería con vídeos.** 3 vídeos y 3 fotos nuevas de 2026 (de sus historias).
Archivos en `src/assets/galeria/` con nombre `AÑO-NÚMERO` (lo más nuevo primero; lo de otros años,
`anteriores-NN`); cada vídeo con su portada `.poster.webp`. Los vídeos se reproducen solos, sin
sonido, solo mientras se ven (`Gallery/GalleryVideo`), y en el visor van con controles. Móvil: 6
trabajos + «Ver todos»; escritorio: 8. Instrucciones en `src/assets/galeria/LEEME.md`.

**09/12/2026 (2) — App del panel, QR de reseñas y estadísticas.**
- **Panel instalable como app** (`public/panel.webmanifest`, iconos `public/panel-*.png`,
  `hooks/usePanelApp.ts` pone las etiquetas solo dentro del panel). Aviso «Tenla como una app»
  en el panel del móvil (`InstallHint`, `hooks/useInstallPrompt.ts`): en Android, botón Instalar;
  en iPhone, los dos pasos de Safari; se puede cerrar y no vuelve.
- **Reseñas:** enlace directo a escribir reseña con el Place ID (`GOOGLE_RESENA_URL` en
  `data/contact.ts`); la ficha ya tiene **92 reseñas** (antes ponía 56).
- **QR del mostrador listo:** `qr-resenas/tarjeta-mostrador.pdf` (A6, una hoja) +
  `qr-resena.svg/png`. Falta imprimirlo y dárselo a Adrián.
- **Estadísticas de visitas** (Vercel Web Analytics, sin cookies): el script lo añade
  `vite.config.ts` al compilar. ✅ Activado en Vercel (plan Hobby, gratis) y comprobado: ya
  cuenta visitas (Vercel → adrian-barber → Analytics).
  Cookies y privacidad ya lo explican.
- Galería pasada a WebP; foto de fondo de la portada precargada.

**09/12/2026 — Móvil y rendimiento.** La portada ya no carga la librería de Supabase (unos
200 KB menos de JavaScript): el horario y los servicios se leen con un fetch a su API REST
(`services/PublicDataService.ts`, traducción compartida en `services/ConfigurationMapper.ts`);
reserva y panel siguen con `ConfigurationService`. En móvil y pantallas táctiles
(`hooks/useLightMotion.ts` y la media query de `theme.css`) se quitan el parallax, los giros del
sello, la inclinación de la cinta, el zoom lento del hero y los desenfoques de las barras fijas.
El grano es una baldosa `public/grano.webp` (antes un filtro SVG). Hero móvil con el sello pequeño
para que titular y botón de cita entren en la primera pantalla; horario con mañana y tarde en dos
líneas; nueva tira «El local por dentro» en Dónde estamos (`data/shop.ts`) con las fotos de la
sala de espera.

**16/11/2026 — Aviso de WhatsApp a Adrián EN MARCHA.** CallMeBot activado en el móvil de
Adrián. La Edge Function `aviso-cita` está desplegada en Supabase (con el mensaje nuevo:
precio, hoy/mañana, si el cliente es nuevo, citas del día y enlaces) y los secretos
`CALLMEBOT_PHONE` / `CALLMEBOT_APIKEY` apuntan a Adrián. Borradas en Vercel las
`VITE_CALLMEBOT_*`. ⬜ Falta una reserva de prueba para confirmar que le llega.
También: la búsqueda de clientes del panel ya ignora tildes ("jose" encuentra "José",
con `imatch` y `utils/search.ts`), y el horario de los datos estructurados de Google ya
no se escribe a mano en `index.html`: lo genera `vite.config.ts` desde
`data/openingHours.ts` y la web lo cambia por el de Supabase al cargar.
Panel (16/11/2026): cancelar abre una hoja con «Cancelar y avisar» (WhatsApp ya escrito al
cliente) o «Solo cancelar»; «Día libre» avisa de las citas pendientes de ese rato, las cancela y
deja un WhatsApp para cada cliente; vista «Próximas» con todas las citas que vienen; el enlace del
aviso abre la agenda en el día de la cita (`/admin?dia=AAAA-MM-DD`). Las reservas de la web se
guardan con `origen: 'web'` aunque haya sesión del panel abierta (antes contaban como del panel y
no avisaban).
Revisión de calidad (16/11/2026): ⬜ EJECUTAR `supabase/migracion-calidad.sql` en Supabase
(creado_en lo fija la BD, nombre limpio, 60 días naturales igual que la web, guardado de horario y
servicios en una sola operación, y aviso lanzado también por la BD con pg_net) y DESACTIVAR
"Enforce JWT verification" en Edge Functions → aviso-cita → Settings; redesplegar `aviso-cita`
(no repite avisos, comprueba la respuesta de CallMeBot, limpia el nombre). Panel: errores de carga
visibles, deshacer que avisa si no puede, aviso de citas fuera del horario nuevo.
Aperturas extra (17/11/2026): tabla `aperturas` (lo contrario de `bloqueos`) para abrir un día que
normalmente se cierra, p. ej. un sábado. Panel: en un día cerrado, «Abrir este día» con horas; el
día muestra «Abierto fuera de horario · Quitar». Cuenta en agenda, nueva cita, mover cita y en la web
(`horarioDelDia` en utils/schedule.ts). ⬜ EJECUTAR `supabase/migracion-aperturas.sql`.
Portada: sección «Reserva online» con cuenta atrás y píldora «NUEVO» en hero/servicios/CTA final.
⬜ Pendiente: cuenta de Adrián en `barberos`, cerrar 1 y 6 de enero, ficha de Google,
fotos del local y suya, QR de reseñas.

**30/10/2026 — Código según la guía de estilo de frontend de Alberto (wiki de TMS).** Rama
`refactor/estilo-wiki`: todo en **TypeScript estricto** (`npm run build` comprueba tipos),
carpeta por componente con `INombreProps.ts`, servicios con interfaz en `src/services/`
(antes `src/lib/`), DTOs en camelCase (`CitaDTO.clienteNombre`…), enums en
`src/services/enums`, utilidades en inglés (`utils/dates.ts`, `availability.ts`). Las rutas de
ficheros que se citan más abajo son anteriores a este cambio (p. ej. `data/contacto.js` →
`data/contact.ts`, `lib/config.js` → `services/ConfigurationService.ts`). Excepciones a la wiki:
nada de Kendo/SASS (aquí Tailwind) ni ficheros de traducción (la web es solo en español).

**Estado:** la web funciona como **INFORMATIVA**. Adrián dijo que **no quiere la
reserva online hasta 2027**, así que está oculta tras el flag `RESERVAS_ONLINE`
(`src/data/features.js` = `false`): "Pedir cita" abre **WhatsApp** y `/reserva`
redirige a la home. Todo el motor de reserva y el panel `/admin` siguen intactos:
con poner el flag a `true` vuelve a estar en pie.

**⚠️ HAY TRABAJO SIN FUSIONAR.** La rama `feature/rediseno-identidad` (9 commits,
subida a GitHub) lleva el rediseño y arreglos importantes, y **NO está en `main`**,
así que no está en producción. Contiene:
 - **Rediseño de identidad**: el cuerpo pasa de Inter (sans) a **Lora (serif)**,
   botones rectangulares en mayúsculas (fuera las píldoras) y **hero con foto real
   de fondo** + el nombre como protagonista tipográfico. Inspirado en `paco.vago`
   ("moderno con alma antigua"), que es la referencia que le gusta al usuario.
 - **Reseñas de Google visibles** (5,0 ★ · 56), sección nueva. Los testimonios
   están vacíos a propósito: hay que copiar los REALES de la ficha, no inventarlos.
   OJO: se muestran pero NO se marcan con `aggregateRating` (Google penaliza las
   valoraciones autopuestas).
 - **Barra de contacto fija en móvil** (Llamar · WhatsApp · Cómo llegar), siempre
   visible, y badge **"Abierto ahora / Cerrado"** en el hero (hook
   `useEstadoNegocio`, compartido con la sección Horario).
 - **Seguridad**: la apikey de CallMeBot sale del frontend a una Edge Function.
 - **Fix del horario** (ver abajo).

**✅ YA DESPLEGADO (7 jul 2026):** todo subido a `main` (commit `73e5eed`) y en vivo
en **https://adrian-barber.vercel.app** (Production, Ready). Las 4 variables de
entorno están puestas en Vercel → Production (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_CALLMEBOT_PHONE`, `VITE_CALLMEBOT_APIKEY`).
Verificado desde CLI que el bundle online incluye Supabase + CallMeBot (ya no es
modo localStorage). El `.env` local (gitignored) tiene los mismos valores. El
aviso WhatsApp sigue apuntando al **móvil de PRUEBA de Alberto**.
La idea aún NO se le ha enseñado a Adrián (Alberto se lo comenta esta noche).

**HORARIO ACTUAL (confirmado por Adrián, 29/10/2026):** lunes a viernes
9:00–14:00 y 14:30–22:00 (media hora para comer). Corte 30 min. Mechas y tinte
**solo por WhatsApp** (columna `servicios.reserva_online`, interruptor en el
panel). SQL: `supabase/migracion-ajustes-adrian.sql`. ⚠️ Hay que actualizar
también la ficha de Google (abre a las 9:00, no a las 10:00).

**HORARIO ANTERIOR (ficha de Google, 18/09/2026), ya sustituido:**
**Lunes a viernes 10:00–22:00 · sábado y domingo CERRADO.** La web anunciaba mal
dos días (lunes abría a las 15:00 y el sábado salía abierto de 10 a 16). Corregido
en `data/horarios.js`, en el JSON-LD de `index.html` y en `seed.sql`, y el usuario
ya lo ha cambiado en **Supabase** (que es de donde lee la web en producción).
⚠️ El JSON-LD corregido **sigue sin desplegar** hasta fusionar la rama, así que
Google aún lee el horario viejo de la web.

**TODO LO ANTERIOR YA ESTÁ EN PRODUCCIÓN.** Se fusionó a `main` el 18/09 y el
repo quedó limpio (solo `main`, sin stash ni ramas de respaldo).

**HECHO EL 21/09/2026:**
 - **Reseñas reales** (3, copiadas de la ficha) y enlace **estable** a Google:
   `https://maps.google.com/?cid=1997138300547444733` (48 caracteres, sacado del
   CID del enlace largo de Maps). El de antes era una búsqueda genérica.
   ⚠️ Los enlaces que da Google al navegar llevan marca de tiempo y sesión:
   CADUCAN. No usarlos nunca para un QR impreso.
 - **Promo de 5 €** en la propia tarjeta del Corte (donde se mira el precio) y
   el banner con botón propio.
 - **FAQ con `FAQPage`**, generada desde los datos reales; el horario sale del
   mismo sitio que la sección Horario para que no puedan contradecirse.
 - **Fixes**: los metadatos prometían "cita online" (que no existe) y "afeitado
   clásico" (que no ofrece); la galería no se deslizaba en móvil; el hero se
   rompía en portátiles poco altos; hueco feo en la galería en escritorio
   (columnas CSS con fotos de proporción idéntica → ahora rejilla); página en
   blanco en cualquier URL inexistente → ahora hay 404.
 - **qr-resenas/tarjeta-mostrador.html**: tarjeta A6 para el mostrador. Basta
   dejar `qr-resena.png` en esa carpeta y se completa sola.

**HECHO EL 26/10/2026 — LOGO NUEVO + REDISEÑO CON MOTION** (✅ fusionado a
`main` y EN PRODUCCIÓN):
 - **Logo definitivo**: sello circular (pizarra, aro dorado, "La Rinconada") +
   monograma "A.S" con navaja dorada. Fuente en `logo-propuesta/logo-final.webp`
   (hecho con ChatGPT, PNG con transparencia real). `scripts/generar-logo-final.py`
   saca `public/logo-sello.*`, `logo-as.*`, favicon, icono iOS y `og-imagen.jpg`
   (la imagen al compartir por WhatsApp). `logo-adri.jpg` ya NO se usa.
 - **Motion** (librería `motion`, igual que en myf.asesorias): titular palabra a
   palabra, sello que entra girando con parallax, cinta dorada que reacciona al
   scroll, tarjetas que se inclinan con el ratón, contadores (5,0 · 56 reseñas ·
   5 €), frase de "Sobre mí" que se ilumina al bajar, barra de progreso, menú
   móvil a pantalla completa, nav que se esconde al bajar. Respeta "reducir
   movimiento".
 - **Marketing**: hero con titular "Cortes con carácter en La Rinconada", precio
   y prueba social (★ 5,0 · 56 reseñas) arriba; Corte destacado como "El más
   pedido"; sección final "Tu próximo corte, a un mensaje"; footer completo.
 - **Fix**: Ubicación decía "pide tu cita online" (no hay reserva online).
 - Revisado sin scroll horizontal a 1920, 1366, 1024, 768, 430 y 360 px.

**PANEL /admin REDISEÑADO (26/10/2026)** (rama `feature/panel-rediseno`):
 - Móvil: navegación abajo (Agenda · Horario · Servicios) y botón "+" flotante
   (Nueva cita / Día libre). Tablet: secciones arriba. Escritorio: barra lateral.
 - Agenda: resumen del día (citas, atendidas, pendientes, caja prevista), la
   SIGUIENTE cita destacada con llamar/WhatsApp/Atendido, tira con los 7 días,
   línea de tiempo con los HUECOS LIBRES ("Cita aquí" abre la cita con esa
   hora puesta), vista semana. Atender/cancelar se deshace desde el aviso de
   abajo (ya no hay window.confirm).
 - Agenda (29/10/2026): vista MES (barrita de ocupación por día, nombres en
   escritorio), tocar la fecha de arriba abre un calendario para saltar a
   cualquier día, lupa para BUSCAR CLIENTE por nombre o móvil (próximas y
   anteriores), CAMBIAR HORA de una cita con WhatsApp ya escrito para avisar
   al cliente (y deshacer), y "Repetir cada semana" al crear una cita (2–12
   semanas; salta las ocupadas o cerradas y avisa). La búsqueda ignora tildes
   y mayúsculas (16/11/2026).
 - Horario y Servicios: interruptores, contadores −/+ y barra "Guardar" que
   solo sale si hay cambios. Horario: "Partir jornada" y "Copiar a los demás".
 - Ventanas, avisos y botones flotantes van en portal (`createPortal`): la
   animación de entrada de cada pantalla los dejaba debajo de la navegación.
 - **Modo demo para revisarlo sin tocar datos reales:** `npm run demo` →
   http://localhost:5174/admin (Supabase de mentira en `demo/supabase-demo.js`;
   con `/admin?login` empieza en la pantalla de acceso, entra con cualquier
   cosa). No forma parte del build publicado.

**RESERVA ONLINE REVISADA Y ACTIVA PARA 2027 (26/10/2026)** (✅ EN PRODUCCIÓN,
migración ya ejecutada en Supabase y comprobada):
 - `RESERVAS_ONLINE = true` y reglas en `RESERVA` (data/features.js): desde el
   **1/1/2027**, 60 min de antelación, 365 días vista (un año, desde el 9/12/2026), horas cada 30 min (más la
   hora justo al acabar otra cita), hora de España aunque el cliente esté fuera.
 - Hasta el 1/1/2027 "Pedir cita" sigue abriendo WhatsApp y sale el enlace
   "¿Para enero o después? Resérvalo online". **El 1 de enero cambia solo.**
 - Fallos arreglados: los DÍAS LIBRES no contaban en la web (se podía reservar
   en vacaciones); el motivo de los días libres era público; sin validación en
   la BD (citas a las 3 am, de 10 h, o llenar la agenda con un script); el
   ATRÁS del móvil sacaba de la reserva; si fallaba la carga se veía todo
   libre; si fallaba el aviso de WhatsApp el cliente veía error con la cita
   ya guardada; el móvil con +34 no valía; el enlace de WhatsApp de la
   confirmación se rompía con algunos caracteres; el aviso a Adrián se podía
   falsificar llamando a la función.
 - Nuevo: calendario de mes con días "completo/cerrado", rejilla de horas,
   confirmación con "añadir al calendario" (Google e .ics), etiqueta "Web" en
   el panel para las citas que vienen de la reserva online. Ya no se pide email.
 - ✅ `supabase/migracion-reservas-2027.sql` ejecutada el 26/10/2026.
 - ✅ Aviso por WhatsApp a Adrián: `aviso-cita` desplegada desde el editor del
   panel de Supabase y secretos puestos con su móvil y su apikey (16/11/2026).
 - **Festivos:** 1 y 6 de enero salen como días normales: Adrián tiene que
   cerrarlos con "Día libre" en el panel.

**REVISIÓN DE SEGURIDAD Y LEGAL (26/10/2026)** (✅ EN PRODUCCIÓN; registro de
Supabase CERRADO, `migracion-seguridad.sql` ejecutada y la cuenta de Alberto
añadida a `barberos`. Al crear la cuenta de Adrián: invitarle y añadir su
email a `barberos` con el bloque del final del SQL):
 - 🔴 **Fallo grave encontrado:** el registro de Supabase estaba ABIERTO y las
   normas daban permiso total a cualquier usuario con sesión. Cualquiera podía
   crearse cuenta y leer nombres/móviles de clientes o borrar citas.
   Arreglo: `supabase/migracion-seguridad.sql` (lista `barberos`, función
   `es_barbero()`, freno de 20 reservas web/hora) + **desactivar el registro**
   en Supabase (Authentication → Sign In / Providers → "Allow new users to
   sign up" OFF). Tras la migración hay que añadir cada cuenta del panel a
   `barberos` (bloque del final del SQL); si no, el panel dice "Esta cuenta no
   tiene acceso". Probado en PGlite (9 casos).
 - Cabeceras de seguridad en `vercel.json` (CSP, X-Frame-Options, nosniff,
   Referrer-Policy, Permissions-Policy, noindex en /admin). Probadas sirviendo
   el build: 0 violaciones. HTTPS y HSTS ya los pone Vercel.
 - `npm audit fix`: 6 vulnerabilidades de Vite (solo servidor de desarrollo)
   → 0. Sin secretos en Git ni en el JS publicado (solo la clave anon).
 - Legal: páginas /aviso-legal, /privacidad y /cookies + enlaces en el pie y en
   la reserva. Mapa de Google solo al pulsar "Ver mapa". Tipografías dentro de
   la web (fuera Google Fonts: mandaba la IP del visitante a Google). Sin
   cookies de analítica → no hace falta banner.
 - ✅ NIF y email en el aviso legal (`LEGAL` en
   data/contacto.js; mientras estén vacíos esas líneas no se muestran).
 - ✅ Borradas en Vercel `VITE_CALLMEBOT_PHONE` / `VITE_CALLMEBOT_APIKEY`
   (16/11/2026). Quitado el móvil de Alberto de este archivo (sigue en el
   historial de Git, que es público).

**LO QUE TOCA AHORA (por orden):**
1. **Generar el QR de reseñas** con el enlace de arriba (qrcode-monkey, mismos
   ajustes que el de la web) y guardarlo como `qr-resenas/qr-resena.png`.
2. ✅ Edge Function del aviso desplegada y secretos puestos (16/11/2026).
   ⬜ Hacer una reserva de prueba y confirmar que a Adrián le llega.

**IDEAS SIGUIENTES (sin depender de Adrián):**
 - **Pies en las fotos de la galería**: palabras clave reales + el cliente puede
   pedir señalando una foto. ⏸️ EN PAUSA: puede que Adrián mande fotos nuevas y
   haya que rehacerlo.
 - ✅ Horario en una sola fuente (16/11/2026): el JSON-LD sale de
   `data/openingHours.ts` al compilar y de Supabase al cargar la web.

**TAREAS ANTIGUAS (contexto):**
1. ✅ **HECHO — Editar servicios/precios desde el panel.** `lib/config.js` tiene
   `getServicios()` (lee tabla `servicios`, mapea `duracion_min`→`duracion`, fallback
   al estático `data/servicios.js`) y `guardarServicios()` (full-replace igual que
   `guardarHorario`, fija `orden` por posición). Nuevo
   `components/pages/Panel/AjustesServicios.jsx` (editar nombre/descripción/duración/
   precio/activo + añadir/borrar; el icono y "destacado" NO se editan, se fijan en
   código/seed). Sección `'servicios'` en `PanelComponent` + botón "Servicios" en
   `AgendaPanel`. Reserva/panel/home ya leen de Supabase (solo activos en
   reserva/home). Iconos más claros: Mechas→`Paintbrush`, Tinte→`PaintBucket`
   (aplicado en BD con `supabase/migracion-iconos.sql`, verificado). Nota: las citas
   guardan `servicio_nombre` (no el id), así que regenerar ids al guardar no afecta
   al histórico.
2. ✅ **HECHO — Desplegado online** (ver bloque de arriba).
3. **Datos reales de Adrián** (cuando diga que sí): su **móvil** + activar CallMeBot
   en su tel para obtener SU apikey → cambiar `VITE_CALLMEBOT_PHONE` +
   `VITE_CALLMEBOT_APIKEY` en Vercel (van en par). Su **email**. Confirmar
   precios/duraciones/horario reales (editables desde el panel).
4. **Dominio propio** (recomendado): comprar `asbarberia.es` o similar (~10 €/año) y
   conectarlo en Vercel ANTES de enlazar la web en su ficha de Google.
5. **Google:** su ficha "A.S Peluquería y Barbería" (5,0⭐, 56 reseñas) NO tiene botón
   "Sitio web". Cuando haya URL definitiva, Adrián la añade en su Perfil de Empresa
   de Google (Editar perfil → Sitio web); si no es dueño, reclamar y verificar.
6. **Producción del aviso:** mover la apikey de CallMeBot a una Edge Function (ahora
   va en el frontend vía VITE_, aceptable para pruebas).
7. Crear el **usuario de Adrián** en Supabase → Authentication (Alberto ya creó uno de prueba).

**SEO (estado):** on-page HECHO (7 jul) — H1 con texto real, "peluquería/barbería
La Rinconada/Sevilla" en Hero/SobreMi/Ubicación, alt de galería, title con
"Peluquería", canonical, og:url, Twitter Card, código postal en JSON-LD (HairSalon).
Search Console ya tenía la propiedad verificada (`adrian-barber.vercel.app`); Alberto
solicitó indexación + sitemap. ⬜ Falta (lo dirá Alberto a Adrián): en su **ficha de
Google** poner categorías **Peluquería + Barbería** (ahora solo "Peluquería" → es lo
que MÁS mueve el ranking local), rellenar servicios/fotos, y enlazar la web.
Pendiente menor: geo (lat/lng) exacto en el JSON-LD. Se sigue en URL de Vercel (sin
dominio propio de momento; Adrián lo pagará si la web da fruto).

**Datos clave:** Supabase URL `https://ydzeqcujmohupzcmhrbk.supabase.co`, org
"A.S Barbería". Panel en `/admin`. Aviso WhatsApp de prueba al móvil de Alberto.
SQL completo en `supabase/setup-completo.sql`.

## ⚡ RESUMEN ACTUAL (para retomar rápido)

Web de **reserva de citas** para la barbería de **Adrián Sánchez** (A.S Peluquería
y Barbería), en **La Rinconada, Sevilla**. Stack React + Vite + Tailwind v4 +
Supabase + Vercel (mismo que el proyecto `paco.vago`).

- **Web en producción:** https://adrian-barber.vercel.app
- **GitHub:** https://github.com/albertocalerocastillo/adrian-barber (público)
- **Deploy:** automático en Vercel con cada `git push` a `main`.

- ✅ **Fase 1 — Web pública** montada: hero, servicios (precio+duración), sobre mí,
  galería con lightbox, horario (con badge abierto/cerrado en vivo), ubicación con
  mapa, footer y botón flotante de WhatsApp. Diseño premium monocromo + acento dorado.
- ✅ **Fase 2 — Reserva online** (capa 1): flujo completo `/reserva`
  (servicio → fecha → huecos → datos → confirmación). Motor de huecos en
  `utils/disponibilidad.js` (sin solapes, sin pasado; verificado). Capa de datos
  `lib/citas.js` funciona con **Supabase si está configurado, o localStorage** si no
  (para probar ya). SQL listo en `supabase/` (con exclusion constraint anti-doble-reserva).
  ✅ **Supabase conectado** (org "A.S Barbería", proyecto `adrian-barber`,
  URL `https://ydzeqcujmohupzcmhrbk.supabase.co`). SQL ejecutado (tablas +
  RLS + seed). Credenciales en `.env` LOCAL (gitignored). Verificado: lee
  servicios y RPC de huecos. ⬜ Pendiente: variables en Vercel + email (Resend).
- 🚧 **Fase 3 — Panel del barbero** (`/admin`): ✅ login (Supabase Auth),
  agenda **día y semana**, marcar atendida/deshacer/cancelar (con confirmación),
  estado visible (Pendiente/Atendida), **nueva cita manual**, **"Día libre"**
  (antes "bloquear", renombrado) y **sección "Horario"** para editar días y
  tramos (se guarda en Supabase → la web recalcula huecos). El horario ahora se
  lee de Supabase en reserva, panel y home (`lib/config.js`, fallback estático).
  ✅ **Sección "Servicios"** en el panel (editar nombre/descripción/duración/
  precio/icono/activo/destacado + añadir/borrar), y la reserva/home los leen de
  Supabase. ⬜ Pendiente: usuario de Adrián.
  Para probar: crear usuario en Supabase → Authentication → Add user.
- ✅ **Aviso WhatsApp de cita nueva** (CallMeBot): al reservar por la web se manda
  un WhatsApp automático. Configurado en `.env` LOCAL con el móvil de PRUEBA de
  Alberto (apikey de CallMeBot). Verificado. ⬜ Pendiente: variables en Vercel y
  cambiar al móvil de Adrián; idealmente mover la apikey a una Edge Function.
- ⬜ **Fase 4 (opcional)** — recordatorios, seña Stripe, multi-silla, reseñas.

**Flujo de trabajo (IMPORTANTE):** trabajar en rama (no en master); `npm run build`
para verificar; **NO hacer `git push` sin OK del usuario**; ofrecer opciones marcando
la (Recomendado) y tirar por ella; ir poco a poco.

## Decisiones tomadas (con Adrián)

- **Una silla** (Adrián trabaja solo). La tabla `citas` quedará preparada por si en
  el futuro entra otro barbero, pero el cálculo de huecos es de un solo recurso.
- **Avisos por email gratis** al cliente (Supabase + Resend, plan gratis). Adrián lo
  ve todo en su panel. (Se implementa en Fase 2.)
- **Sin seña** por ahora; reserva libre. Cancelación por teléfono/WhatsApp y desde el
  panel. Stripe queda para la Fase 4.
- **Estilo visual:** monocromo premium (negro/gris/blanco hueso) + acento cálido
  dorado/latón, fiel al logo manuscrito B/N.

## Datos REALES ya aplicados (de sus historias de Instagram)

- **Servicios y precios** (en `src/data/servicios.js`):
  - Corte — **6 €** (incluye cejas, barba y diseños)
  - Mechas + Corte — **17 €**
  - Tinte blanco + Corte — **20 €**
  - PROMO: si te pelas una vez por semana, el corte sale a **5 €**.
- **Logo:** ✅ integrado y MEJORADO con un emblema/sello.
  - `public/logo.jpg` = logo original (negro sobre mármol).
  - `scripts/procesar-logo.py` → `logo-blanco.png` / `logo-negro.png` (recortados sin fondo).
  - `scripts/generar-marca.py` → `logo-as-blanco.png` / `logo-as-negro.png` (solo el
    monograma A.S, para nav/emblema).
  - `scripts/generar-favicon.py` → favicon e icono iOS (monograma A.S sobre cuadrado tinta).
  - **`SelloComponent.jsx`** = emblema "sello vintage" (anillo dorado + texto curvo
    "peluquería·barbería / La Rinconada" + tijeras + el A.S manuscrito real en el centro).
    Se usa en el HERO (grande) y el FOOTER (mediano).
  - `LogoComponent.jsx` (nav y cabecera de /reserva) usa el monograma A.S compacto.
  - Reejecutar los 3 scripts si Adrián cambia el logo (orden: procesar-logo → generar-marca → generar-favicon).

## Logo NUEVO (de Adrián) + paleta

- Adrián trajo un **logo propio** (emblema dorado sobre pizarra con cinta granate):
  `public/logo-adri.jpg` (web, optimizado) y `public/logo-adri-hd.jpg` (alta).
- Se usa en hero (grande), nav, footer, cabecera de reserva y favicon
  (`LogoAdriComponent.jsx`). El hero es ahora pizarra a juego para que el
  emblema se funda con el fondo.
- **Paleta actualizada** en `theme.css` a los colores del logo: pizarra
  `#16202a` (tinta), dorado `#c4a05a` (acento), granate `#6e2329` (vino, usado
  en el banner de la promo).
- Los logos anteriores (SelloComponent, logo-blanco/negro, propuestas) quedan
  en el repo pero ya NO se usan en la web.
- ⏸️ Cambios hechos en LOCAL y commit, **sin desplegar** (a petición del usuario).

## SEO / Google

- ✅ Datos estructurados `HairSalon` en `index.html` (NAP + horario + IG).
- ✅ `public/robots.txt` y `public/sitemap.xml`.
- ✅ Favicon e icono iOS generados del logo (`scripts/generar-favicon.py` →
  `public/favicon.png`, `public/apple-touch-icon.png`).
- ⬜ **Google Search Console:** verificar la propiedad `adrian-barber.vercel.app`
  (pegar el `<meta name="google-site-verification">` que dé Google en `index.html`)
  y pulsar "Solicitar indexación". Es lo que hace que aparezca/actualice rápido en Google.
- ⬜ (Recomendado) Ficha gratuita de **Google Business Profile** para salir en Maps.

## ⚠️ PENDIENTE DE DATOS REALES (de Adrián)

A 18/09/2026 **Adrián aún no ha contestado**. Todo esto está provisional y marcado
con comentarios en el código para cambiarlo en una línea:

1. ✅ **Fotos del interior** (9/12/2026, por WhatsApp, verticales) en
   `src/assets/local/`: `local-sillon.webp` es el fondo del hero y
   `local-interior.webp` sale en "Dónde estamos" (en lugar del sello, antes de
   cargar el mapa). Recortadas para quitar escoba/recogedor. Falta, si la manda,
   una de la **fachada** (y en horizontal quedaría aún mejor en el hero).
2. 🔴 **Foto suya** para "Sobre mí". Había una foto de stock de un desconocido;
   ahora se usa un trabajo real suyo como apaño (`SobreMiComponent.jsx`).
3. **Una frase suya** para el lema del hero (ahora hay una escrita por nosotros).
4. **2-3 reseñas reales** de su ficha para `TESTIMONIOS` (`data/contacto.js`).
   Esto lo puede copiar Alberto sin esperar a Adrián.
5. **Su móvil + apikey de CallMeBot** y su **email**.
6. **Año de apertura** (para un "DESDE 20XX" en la marca).
7. **Coordenadas exactas** (lat/lng) para el `geo` del JSON-LD: clic derecho en
   Google Maps sobre el local y copiar.
8. Que **añada la categoría "Barbería"** en su ficha de Google (hoy solo está como
   "Peluquería"): es **lo que más mueve el ranking local**.
9. Si quiere **dominio propio** (~10 €/año).

✅ **Ya resueltos:** fotos de trabajos (hay 7 reales en `src/assets/galeria/`),
horario real, y la ficha de Google **ya tiene el enlace al sitio web**.

## Datos del negocio (de su Instagram)

- **Nombre:** A.S Peluquería y Barbería · **Barbero:** Adrián Sánchez Aranda
- **Ubicación:** La Rinconada, Sevilla · C/ 28 de Febrero, Nº 2
- **WhatsApp:** 695 81 10 18 · **Instagram:** @adriansanchee
- **Cuenta personal IG:** @adriansanchezarandaa1

## Stack

- **React 19 + Vite 8** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **lucide-react** v1.x (sin iconos de marca → SVG propios para IG/WhatsApp)
- **react-router-dom** (aún no se usa; entrará con /reserva y /panel)
- JavaScript (NO TypeScript)
- **Backend: Supabase** (PostgreSQL + Auth + Storage) — se configura en Fase 2.
  Cliente en `src/lib/supabase.js` (con fallback: si no hay `.env`, usa datos estáticos).
- **Deploy:** Vercel ✅ conectado al repo. Cada push a `main` redespliega solo.

### Cuidado con Vite 8 / oxc (parser estricto)
- Cerrar etiquetas auto-cerradas con `/>`.
- Atributos booleanos sin `=""` (p. ej. `allowFullScreen`, no `allowFullScreen=""`).
- `lucide-react` v1.x no trae iconos de marcas (Instagram, WhatsApp): SVG propios.

## Estructura (estilo paco.vago / tms.web, "componente por carpeta")

```
src/
├─ components/
│  ├─ layout/    Nav/, Footer/
│  ├─ sections/  Hero/, Servicios/, SobreMi/, Galeria/, Horario/, Ubicacion/
│  ├─ pages/     (Fase 2: Reserva/ · Fase 3: Panel/)
│  └─ ui/        Logo/, CitaButton/, WhatsAppButton/, FloatingActions/,
│                Reveal/, SectionHeading/, Lightbox/, InstagramIcon/, WhatsAppIcon/
├─ hooks/        useScrolled  (Fase 2/3: useAuth, useHuecos, useServicios…)
├─ lib/          supabase.js
├─ data/         contacto.js, servicios.js, horarios.js, galeria.js
├─ theme/        theme.css (tokens @theme), icons.js
└─ utils/        horario.js  (estado abierto/cerrado)
```

## Modelo de datos previsto (Supabase — se crea en Fase 2)

```
servicios   id, nombre, descripcion, duracion_min, precio, color, activo, orden, creado_en
horario     id, dia_semana (0-6), hora_inicio, hora_fin   · varias filas = jornada partida
bloqueos    id, inicio, fin, motivo, todo_el_dia          · descansos/vacaciones
citas       id, servicio_id, cliente_nombre, cliente_movil, cliente_email?,
            inicio, fin, estado (pendiente|atendida|cancelada), notas, creado_en
```

**🔒 Anti-doble-reserva (clave):** exclusion constraint de PostgreSQL que impide
físicamente solapes, además del cálculo de huecos en el frontend:
`EXCLUDE USING gist (tstzrange(inicio, fin) WITH &&) WHERE (estado <> 'cancelada')`

## Próximos pasos

1. (Cuando Adrián los dé) sustituir datos de ejemplo de horario/servicios/fotos.
2. Iniciar **Fase 2**: crear proyecto Supabase, schema + RLS, y la pantalla `/reserva`
   con cálculo de huecos libres.
3. Crear repo en GitHub y proyecto en Vercel para el primer deploy.

## Cómo arrancar en local

```bash
npm install
npm run dev      # desarrollo
npm run build    # verificar build de producción
```
