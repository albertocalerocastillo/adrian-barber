"""Genera la imagen de vista previa de la web (la que sale al compartir el
enlace por WhatsApp, Instagram, Facebook…): public/og-portada-v2.jpg, 1200×630.

Diseño de póster: a la izquierda el sello, el titular grande, la nota de
Google y el precio; a la derecha tres cortes reales en abanico, como fotos
impresas, sobre una foto del propio local (el sillón) en penumbra.

Cuándo rehacerla: si cambian la nota o el número de reseñas de Google
(src/data/contact.ts, GOOGLE_VALORACION), el precio del corte o se quieren
otras fotos (FOTOS, abajo). Desde la carpeta del proyecto:

    python scripts/vista-previa-portada.py

⚠️ WhatsApp guarda la vista previa de cada enlace mucho tiempo: si se rehace,
cambiar también el nombre del archivo (SALIDA, y en index.html y
vite.config.ts) para que la vuelva a pedir.

Necesita Pillow (pip install pillow) y las fuentes de node_modules (npm install).
"""
import math
import pathlib
import re

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GALERIA = RAIZ / 'src' / 'assets' / 'galeria'
LOCAL = RAIZ / 'src' / 'assets' / 'local' / 'local-sillon.webp'
SALIDA = RAIZ / 'public' / 'og-portada-v2.jpg'
SELLO = RAIZ / 'public' / 'logo-sello.png'
GRANO = RAIZ / 'public' / 'grano.webp'
FUENTES = RAIZ / 'node_modules' / '@fontsource-variable'
PLAYFAIR = FUENTES / 'playfair-display' / 'files' / 'playfair-display-latin-wght-normal.woff2'
LORA = FUENTES / 'lora' / 'files' / 'lora-latin-wght-normal.woff2'
LORA_ITALICA = FUENTES / 'lora' / 'files' / 'lora-latin-wght-italic.woff2'
CONTACTO = RAIZ / 'src' / 'data' / 'contact.ts'

# Las tres fotos del abanico, de atrás a delante: archivo, recorte (izquierda,
# arriba y ancho, en fracciones de la foto; el alto sale solo, 4:5), giro en
# grados y posición del centro en el lienzo.
FOTOS = [
    ('2026-05.poster.webp', (0.04, 0.25, 0.80), -7, (744, 306)),
    ('2026-01.poster.webp', (0.06, 0.09, 0.84), 6, (1062, 300)),
    ('2024-07.webp', (0.10, 0.08, 0.80), -1.5, (905, 338)),
]
PRECIO = '6 €'

ANCHO, ALTO = 1200, 630
TARJETA = 206  # Ancho de cada foto (sin el borde).
BORDE = 9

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


def fondo_local() -> Image.Image:
    """El local en penumbra a la derecha, fundido con la pizarra a la izquierda."""
    base = Image.new('RGB', (ANCHO, ALTO), TINTA_900)
    foto = Image.open(LOCAL).convert('RGB')
    ancho = 760
    foto = foto.resize((ancho, round(foto.height * ancho / foto.width)), Image.LANCZOS)
    arriba = round((foto.height - ALTO) * 0.42)
    foto = foto.crop((0, arriba, ancho, arriba + ALTO)).filter(ImageFilter.GaussianBlur(3))
    foto = ImageEnhance.Color(foto).enhance(0.55)
    foto = ImageEnhance.Brightness(foto).enhance(0.38)
    # Tono pizarra por encima, para que case con la web.
    foto = Image.blend(foto, Image.new('RGB', foto.size, TINTA), 0.35)
    mascara = Image.new('L', (ancho, 1))
    for x in range(ancho):
        t = x / (ancho - 1)
        mascara.putpixel((x, 0), round(255 * min(1.0, max(0.0, (t - 0.05) / 0.5)) ** 1.4))
    base.paste(foto, (ANCHO - ancho, 0), mascara.resize((ancho, ALTO)))
    # Viñeta general.
    vineta = Image.new('L', (ANCHO, ALTO), 0)
    ImageDraw.Draw(vineta).ellipse((-260, -240, ANCHO + 260, ALTO + 240), fill=255)
    vineta = vineta.filter(ImageFilter.GaussianBlur(120))
    return Image.composite(base, Image.new('RGB', (ANCHO, ALTO), TINTA_900), vineta)


def con_grano(lienzo: Image.Image) -> Image.Image:
    """El grano de la web, muy suave."""
    grano = Image.open(GRANO).convert('LA')
    capa = Image.new('LA', (ANCHO, ALTO))
    for x in range(0, ANCHO, grano.width):
        for y in range(0, ALTO, grano.height):
            capa.paste(grano, (x, y))
    l, a = capa.split()
    capa = Image.merge('LA', (l, a.point(lambda v: v * 0.07)))
    lienzo = lienzo.convert('RGBA')
    lienzo.alpha_composite(capa.convert('RGBA'))
    return lienzo


def tarjeta(nombre: str, recorte: tuple[float, float, float]) -> Image.Image:
    """Foto recortada 4:5 con borde hueso, como una foto impresa."""
    img = Image.open(GALERIA / nombre).convert('RGB')
    x0, y0, ancho = recorte
    w = img.width * ancho
    h = w * 5 / 4
    caja = (round(img.width * x0), round(img.height * y0), round(img.width * x0 + w), round(img.height * y0 + h))
    alto = round(TARJETA * 5 / 4)
    foto = img.crop(caja).resize((TARJETA, alto), Image.LANCZOS)
    foto = ImageEnhance.Contrast(foto).enhance(1.08)
    foto = ImageEnhance.Color(foto).enhance(0.92)
    t = Image.new('RGB', (TARJETA + 2 * BORDE, alto + 2 * BORDE), HUESO)
    t.paste(foto, (BORDE, BORDE))
    return t.convert('RGBA')


def colocar(lienzo: Image.Image, t: Image.Image, giro: float, centro: tuple[int, int]) -> None:
    """Pega la tarjeta girada, con su sombra."""
    margen = 60
    caja = Image.new('RGBA', (t.width + 2 * margen, t.height + 2 * margen), (0, 0, 0, 0))
    sombra = Image.new('RGBA', caja.size, (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rectangle((margen + 6, margen + 16, margen + t.width + 6, margen + t.height + 16), fill=(0, 0, 0, 175))
    sombra = sombra.filter(ImageFilter.GaussianBlur(18))
    caja.alpha_composite(sombra)
    caja.alpha_composite(t, (margen, margen))
    caja = caja.rotate(giro, resample=Image.BICUBIC, expand=True)
    lienzo.alpha_composite(caja, (centro[0] - caja.width // 2, centro[1] - caja.height // 2))


def estrella(d: ImageDraw.ImageDraw, cx: float, cy: float, r: float, color) -> None:
    puntos = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        puntos.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(puntos, fill=color)


def espaciado(d: ImageDraw.ImageDraw, xy: tuple[float, float], texto: str, f, color, extra: float) -> float:
    """Texto con letras separadas; devuelve el ancho."""
    x, y = xy
    for c in texto:
        d.text((x, y), c, font=f, fill=color)
        x += d.textlength(c, font=f) + extra
    return x - extra - xy[0]


def main() -> None:
    nota, resenas = valoracion()
    lienzo = con_grano(fondo_local())

    # Abanico de cortes.
    for nombre, recorte, giro, centro in FOTOS:
        colocar(lienzo, tarjeta(nombre, recorte), giro, centro)

    d = ImageDraw.Draw(lienzo)
    x = 74

    # Sello y nombre.
    sello = Image.open(SELLO).convert('RGBA').resize((92, 92), Image.LANCZOS)
    lienzo.alpha_composite(sello, (x - 6, 52))
    f_marca = fuente(LORA, 17, 600)
    espaciado(d, (x + 102, 72), 'PELUQUERÍA Y BARBERÍA', f_marca, ACENTO_CLARO, 3.2)
    d.text((x + 102, 100), 'Adrián Sánchez · La Rinconada', font=fuente(LORA_ITALICA, 20, 500), fill=(*HUESO, 170))

    # Titular en dos líneas, muy grande.
    f_tit = fuente(PLAYFAIR, 100, 900)
    y = 168
    d.text((x - 4, y), 'Cortes con', font=f_tit, fill=HUESO)
    y += 104
    d.text((x - 4, y), 'carácter', font=f_tit, fill=HUESO)
    # Punto final dorado, como el de A.S.
    ancho_car = d.textlength('carácter', font=f_tit)
    d.text((x - 4 + ancho_car + 2, y), '.', font=f_tit, fill=ACENTO)
    y += 138

    # Nota de Google.
    r = 13
    for i in range(5):
        estrella(d, x + r + i * (2 * r + 7), y + 16, r, ACENTO)
    xx = x + 5 * (2 * r) + 4 * 7 + 16
    f_nota = fuente(PLAYFAIR, 32, 800)
    d.text((xx, y + 17), nota, font=f_nota, fill=HUESO, anchor='lm')
    xx += d.textlength(nota, font=f_nota) + 12
    d.text((xx, y + 19), f'en Google · {resenas} reseñas', font=fuente(LORA, 22, 500), fill=(*HUESO, 190), anchor='lm')
    y += 62

    # Etiquetas: precio y reserva.
    f_chip = fuente(LORA, 22, 700)
    alto_chip = 50
    for texto, lleno in ((f'Corte desde {PRECIO}', True), ('Reserva online 24 h', False)):
        a = d.textlength(texto, font=f_chip) + 52
        caja = (x, y, x + a, y + alto_chip)
        if lleno:
            d.rounded_rectangle(caja, radius=alto_chip // 2, fill=ACENTO)
            d.text((x + a / 2, y + alto_chip / 2), texto, font=f_chip, fill=TINTA, anchor='mm')
        else:
            d.rounded_rectangle(caja, radius=alto_chip // 2, outline=ACENTO, width=2)
            d.text((x + a / 2, y + alto_chip / 2), texto, font=f_chip, fill=HUESO, anchor='mm')
        x += a + 14

    # Marco fino dorado, como un cartel.
    d.rectangle((18, 18, ANCHO - 19, ALTO - 19), outline=(*ACENTO, 140), width=2)

    lienzo.convert('RGB').save(SALIDA, quality=85, optimize=True, progressive=True)
    print(f'{SALIDA.relative_to(RAIZ)} · {SALIDA.stat().st_size // 1024} KB · último y {y + alto_chip}')


if __name__ == '__main__':
    main()
