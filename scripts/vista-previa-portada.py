"""Genera la imagen de vista previa de la web (la que sale al compartir el
enlace por WhatsApp, Instagram, Facebook…): public/og-portada.jpg, 1200×630.

Diseño: dos cortes reales a los lados y, en el centro, el sello, el titular,
la nota de Google y el precio. El centro va pensado para que, si WhatsApp
recorta la imagen en cuadrado (lo hace en algunos móviles), siga viéndose
entero lo importante.

Cuándo rehacerla: si cambian la nota o el número de reseñas de Google
(src/data/contact.ts, GOOGLE_VALORACION), el precio del corte o se quieren
otras fotos (FOTOS, abajo). Desde la carpeta del proyecto:

    python scripts/vista-previa-portada.py

⚠️ WhatsApp guarda la vista previa de cada enlace mucho tiempo: si se rehace,
cambiar también el nombre del archivo (y en index.html y vite.config.ts) para
que la vuelva a pedir.

Necesita Pillow (pip install pillow) y las fuentes de node_modules (npm install).
"""
import pathlib
import re

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GALERIA = RAIZ / 'src' / 'assets' / 'galeria'
SALIDA = RAIZ / 'public' / 'og-portada.jpg'
SELLO = RAIZ / 'public' / 'logo-sello.png'
GRANO = RAIZ / 'public' / 'grano.webp'
FUENTES = RAIZ / 'node_modules' / '@fontsource-variable'
PLAYFAIR = FUENTES / 'playfair-display' / 'files' / 'playfair-display-latin-wght-normal.woff2'
PLAYFAIR_ITALICA = FUENTES / 'playfair-display' / 'files' / 'playfair-display-latin-wght-italic.woff2'
LORA = FUENTES / 'lora' / 'files' / 'lora-latin-wght-normal.woff2'
CONTACTO = RAIZ / 'src' / 'data' / 'contact.ts'

# Fotos de los lados (izquierda, derecha) y qué parte de la foto se ve (0 arriba, 1 abajo).
FOTOS = [('2026-01.poster.webp', 0.30), ('2026-05.poster.webp', 0.30)]
PRECIO = '6 €'

ANCHO, ALTO = 1200, 630
LADO = 290  # Ancho de cada foto lateral.

# Colores de la web (src/theme/theme.css).
TINTA = (22, 32, 42)
TINTA_900 = (15, 22, 29)
HUESO = (245, 243, 238)
ACENTO = (196, 160, 90)
ACENTO_CLARO = (220, 189, 125)


def fuente(ruta: pathlib.Path, tam: int, peso: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(ruta), tam)
    f.set_variation_by_axes([peso])
    return f


def valoracion() -> tuple[str, int]:
    texto = CONTACTO.read_text(encoding='utf-8')
    m = re.search(r"GOOGLE_VALORACION\s*=\s*\{\s*nota:\s*'([^']+)',\s*resenas:\s*(\d+)", texto)
    return m.group(1), int(m.group(2))


def foto_lateral(nombre: str, foco: float) -> Image.Image:
    img = Image.open(GALERIA / nombre).convert('RGB')
    escala = max(LADO / img.width, ALTO / img.height)
    img = img.resize((round(img.width * escala), round(img.height * escala)), Image.LANCZOS)
    x = (img.width - LADO) // 2
    y = round((img.height - ALTO) * foco)
    img = img.crop((x, y, x + LADO, y + ALTO))
    img = ImageEnhance.Contrast(img).enhance(1.06)
    img = ImageEnhance.Brightness(img).enhance(0.8)
    # Viñeta arriba y abajo para que las paredes claras no compitan con el centro.
    sombra = Image.new('L', (1, ALTO))
    for y in range(ALTO):
        t = abs(y - ALTO / 2) / (ALTO / 2)
        sombra.putpixel((0, y), round(150 * max(0.0, t - 0.35) / 0.65))
    oscuro = Image.new('RGB', (LADO, ALTO), TINTA_900)
    return Image.composite(oscuro, img, sombra.resize((LADO, ALTO)))


def degradado_lateral(ancho: int, hacia_derecha: bool) -> Image.Image:
    """Máscara que funde la foto con el fondo hacia el centro."""
    m = Image.new('L', (ancho, ALTO))
    px = m.load()
    for x in range(ancho):
        t = x / (ancho - 1)
        t = t if hacia_derecha else 1 - t
        # Opaco la mayor parte y se funde en el último tercio.
        a = 255 if t < 0.55 else round(255 * max(0.0, 1 - (t - 0.55) / 0.45) ** 1.6)
        for y in range(ALTO):
            px[x, y] = a
    return m


def estrella(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, color) -> None:
    import math
    puntos = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        puntos.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(puntos, fill=color)


def centrado(d: ImageDraw.ImageDraw, y: int, texto: str, f, color, espaciado: int = 0) -> int:
    """Escribe `texto` centrado en y; devuelve el alto ocupado."""
    if espaciado:
        anchos = [d.textlength(c, font=f) for c in texto]
        total = sum(anchos) + espaciado * (len(texto) - 1)
        x = (ANCHO - total) / 2
        for c, a in zip(texto, anchos):
            d.text((x, y), c, font=f, fill=color)
            x += a + espaciado
    else:
        d.text((ANCHO / 2, y), texto, font=f, fill=color, anchor='ma')
    caja = d.textbbox((0, 0), texto, font=f)
    return caja[3] - caja[1]


def main() -> None:
    nota, resenas = valoracion()

    # Fondo: pizarra con un poco de luz en el centro y el grano de la web.
    lienzo = Image.new('RGB', (ANCHO, ALTO), TINTA_900)
    luz = Image.new('L', (ANCHO, ALTO), 0)
    ImageDraw.Draw(luz).ellipse((300, -120, 900, 640), fill=255)
    luz = luz.filter(ImageFilter.GaussianBlur(140))
    lienzo = Image.composite(Image.new('RGB', (ANCHO, ALTO), (36, 50, 63)), lienzo, luz)

    # El grano, muy suave (en la web va casi transparente).
    grano = Image.open(GRANO).convert('LA')
    capa = Image.new('LA', (ANCHO, ALTO))
    for x in range(0, ANCHO, grano.width):
        for y in range(0, ALTO, grano.height):
            capa.paste(grano, (x, y))
    l, a = capa.split()
    capa = Image.merge('LA', (l, a.point(lambda v: v * 0.07)))
    lienzo = lienzo.convert('RGBA')
    lienzo.alpha_composite(capa.convert('RGBA'))

    # Fotos a los lados, fundidas hacia el centro, con un filo dorado.
    izq = foto_lateral(*FOTOS[0])
    der = foto_lateral(*FOTOS[1])
    lienzo.paste(izq, (0, 0), degradado_lateral(LADO, True))
    lienzo.paste(der, (ANCHO - LADO, 0), degradado_lateral(LADO, False))

    d = ImageDraw.Draw(lienzo)

    # Marco fino dorado por dentro, como un cartel.
    d.rectangle((18, 18, ANCHO - 19, ALTO - 19), outline=(*ACENTO, 150), width=2)

    # Sello.
    sello = Image.open(SELLO).convert('RGBA')
    tam = 200
    sello = sello.resize((tam, tam), Image.LANCZOS)
    sombra = Image.new('RGBA', (tam + 80, tam + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).ellipse((40, 48, tam + 40, tam + 48), fill=(0, 0, 0, 170))
    sombra = sombra.filter(ImageFilter.GaussianBlur(18))
    y = 52
    lienzo.alpha_composite(sombra, ((ANCHO - tam - 80) // 2, y - 40))
    lienzo.alpha_composite(sello, ((ANCHO - tam) // 2, y))
    y += tam + 16

    d = ImageDraw.Draw(lienzo)

    # Titular.
    y += centrado(d, y, 'Cortes con carácter', fuente(PLAYFAIR, 66, 800), HUESO) + 22

    # Lugar, con filetes dorados a los lados.
    f_lugar = fuente(LORA, 22, 600)
    lugar = 'LA RINCONADA · SEVILLA'
    alto_lugar = centrado(d, y, lugar, f_lugar, ACENTO_CLARO, espaciado=5)
    ancho_lugar = sum(d.textlength(c, font=f_lugar) for c in lugar) + 5 * (len(lugar) - 1)
    yl = y + alto_lugar // 2 + 3
    for signo in (-1, 1):
        x0 = ANCHO / 2 + signo * (ancho_lugar / 2 + 18)
        d.line((x0, yl, x0 + signo * 46, yl), fill=ACENTO, width=2)
    y += alto_lugar + 36

    # Nota de Google: cinco estrellas y el texto.
    f_nota = fuente(PLAYFAIR, 34, 700)
    f_resenas = fuente(LORA, 24, 500)
    t_resenas = f'en Google · {resenas} reseñas'
    r = 15
    hueco = 8
    ancho_estrellas = 5 * 2 * r + 4 * hueco
    ancho_total = ancho_estrellas + 18 + d.textlength(nota, font=f_nota) + 12 + d.textlength(t_resenas, font=f_resenas)
    x = (ANCHO - ancho_total) / 2
    for i in range(5):
        estrella(d, x + r + i * (2 * r + hueco), y + 20, r, ACENTO)
    x += ancho_estrellas + 18
    d.text((x, y + 20), nota, font=f_nota, fill=HUESO, anchor='lm')
    x += d.textlength(nota, font=f_nota) + 12
    d.text((x, y + 22), t_resenas, font=f_resenas, fill=(*HUESO, 200), anchor='lm')
    y += 40 + 34

    # Dos etiquetas: precio y reserva online.
    f_chip = fuente(LORA, 23, 600)
    chips = [(f'Corte desde {PRECIO}', True), ('Reserva online 24 h', False)]
    alto_chip = 50
    anchos = [d.textlength(t, font=f_chip) + 56 for t, _ in chips]
    x = (ANCHO - sum(anchos) - 16) / 2
    for (texto, lleno), a in zip(chips, anchos):
        caja = (x, y, x + a, y + alto_chip)
        if lleno:
            d.rounded_rectangle(caja, radius=alto_chip // 2, fill=ACENTO)
            d.text((x + a / 2, y + alto_chip / 2), texto, font=f_chip, fill=TINTA, anchor='mm')
        else:
            d.rounded_rectangle(caja, radius=alto_chip // 2, outline=ACENTO, width=2)
            d.text((x + a / 2, y + alto_chip / 2), texto, font=f_chip, fill=HUESO, anchor='mm')
        x += a + 16

    lienzo.convert('RGB').save(SALIDA, quality=84, optimize=True, progressive=True)
    print(f'{SALIDA.relative_to(RAIZ)} · {SALIDA.stat().st_size // 1024} KB · alto usado {y + alto_chip}px de {ALTO}')


if __name__ == '__main__':
    main()
