"""Genera las imágenes de vista previa (WhatsApp, Instagram, Google) de cada
corte de la galería y de cada página de estilo.

Cuándo: después de añadir fotos o vídeos a src/assets/galeria/, o de cambiar
los estilos en src/data/cortes.ts. Desde la carpeta del proyecto:

    python scripts/vista-previa-cortes.py

Crea (o rehace) public/corte/AÑO-NN.jpg y public/cortes/ESTILO.jpg, de
1200×630 (el tamaño que piden WhatsApp y compañía): la foto vertical en el
centro sobre ella misma desenfocada y el logo en una esquina. Si un corte no
tiene la suya, su página usa la imagen general de la web.

Necesita Pillow (pip install pillow).
"""
import pathlib
import re

from PIL import Image, ImageFilter, ImageEnhance

RAIZ = pathlib.Path(__file__).resolve().parent.parent
GALERIA = RAIZ / 'src' / 'assets' / 'galeria'
CORTES = RAIZ / 'src' / 'data' / 'cortes.ts'
LOGO = RAIZ / 'public' / 'logo-as-blanco.png'
SALIDA_CORTE = RAIZ / 'public' / 'corte'
SALIDA_ESTILO = RAIZ / 'public' / 'cortes'

ANCHO, ALTO = 1200, 630
MARGEN = 28
CALIDAD = 82


def foto_de(nombre: str) -> pathlib.Path:
    """La foto de un trabajo (la portada si es un vídeo)."""
    portada = GALERIA / f'{nombre}.poster.webp'
    if portada.exists():
        return portada
    return next(p for p in GALERIA.glob(f'{nombre}.*') if p.suffix.lower() in ('.webp', '.jpg', '.jpeg', '.png'))


def fondo(img: Image.Image) -> Image.Image:
    """La propia foto, a lo ancho, desenfocada y oscurecida."""
    escala = ANCHO / img.width
    grande = img.resize((ANCHO, int(img.height * escala)), Image.LANCZOS)
    arriba = (grande.height - ALTO) // 2
    recorte = grande.crop((0, arriba, ANCHO, arriba + ALTO)).filter(ImageFilter.GaussianBlur(28))
    return ImageEnhance.Brightness(recorte).enhance(0.42)


def con_logo(lienzo: Image.Image) -> Image.Image:
    logo = Image.open(LOGO).convert('RGBA')
    ancho = 130
    logo = logo.resize((ancho, int(logo.height * ancho / logo.width)), Image.LANCZOS)
    lienzo.paste(logo, (ANCHO - ancho - MARGEN, ALTO - logo.height - MARGEN), logo)
    return lienzo


def vertical(img: Image.Image, alto: int) -> Image.Image:
    return img.resize((int(img.width * alto / img.height), alto), Image.LANCZOS)


def tarjeta_corte(nombre: str) -> None:
    img = Image.open(foto_de(nombre)).convert('RGB')
    lienzo = fondo(img)
    frente = vertical(img, ALTO)
    lienzo.paste(frente, ((ANCHO - frente.width) // 2, 0))
    con_logo(lienzo).save(SALIDA_CORTE / f'{nombre}.jpg', 'JPEG', quality=CALIDAD, optimize=True, progressive=True)


def tarjeta_estilo(slug: str, nombres: list[str]) -> None:
    imgs = [Image.open(foto_de(n)).convert('RGB') for n in nombres[:3]]
    lienzo = fondo(imgs[0])
    alto = ALTO - 2 * MARGEN
    frentes = [vertical(i, alto) for i in imgs]
    hueco = 16
    total = sum(f.width for f in frentes) + hueco * (len(frentes) - 1)
    x = (ANCHO - total) // 2
    for f in frentes:
        lienzo.paste(f, (x, MARGEN))
        x += f.width + hueco
    con_logo(lienzo).save(SALIDA_ESTILO / f'{slug}.jpg', 'JPEG', quality=CALIDAD, optimize=True, progressive=True)


def main() -> None:
    SALIDA_CORTE.mkdir(parents=True, exist_ok=True)
    SALIDA_ESTILO.mkdir(parents=True, exist_ok=True)
    nombres = sorted(
        {re.sub(r'\.poster$', '', p.stem) for p in GALERIA.iterdir() if p.suffix.lower() in ('.webp', '.jpg', '.jpeg', '.png')},
        key=lambda n: (-int(n[:4]) if n[:4].isdigit() else 0, n),
    )
    for n in nombres:
        tarjeta_corte(n)

    texto = CORTES.read_text(encoding='utf-8')
    estilos_de = {k: v for k, v in re.findall(r"'([\w-]+)': \{ texto: '[^']*', estilos: \[([^\]]*)\] \}", texto)}
    for slug, estilo in re.findall(r"slug: '([\w-]+)',\s*estilo: '(\w+)'", texto):
        del_estilo = [n for n in nombres if f"'{estilo}'" in estilos_de.get(n, '')]
        if del_estilo:
            tarjeta_estilo(slug, del_estilo)
    print(f'{len(nombres)} cortes y sus estilos: hecho.')


if __name__ == '__main__':
    main()
