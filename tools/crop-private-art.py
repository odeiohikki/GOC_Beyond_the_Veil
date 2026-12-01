"""Prepara WebPs privados a partir das referências aprovadas.

Uso: python3 tools/crop-private-art.py DIRETORIO_ORIGINAL DIRETORIO_SAIDA
O diretório original deve conter hikki.webp, mity.webp, nick.webp,
akemi.webp, helena.webp e dante.webp. Requer Pillow.
"""
from pathlib import Path
import argparse

from PIL import Image, ImageOps

IDS = ("hikki", "mity", "nick", "akemi", "helena", "dante")


def crop(source, identity):
    image = ImageOps.exif_transpose(source).convert("RGB")
    width, height = image.size
    if identity in {"hikki", "mity"}:
        scene = image.crop((0, 0, width, round(height * 0.91)))
        center = (0.48, 0.27)
    else:
        # O painel de texto começa pouco antes de 60% da largura.
        scene = image.crop((0, 0, round(width * 0.586), round(height * 0.82)))
        center = (0.53, 0.28)
    return (
        ImageOps.fit(scene, (240, 240), Image.Resampling.LANCZOS, centering=center),
        ImageOps.fit(scene, (512, 640), Image.Resampling.LANCZOS, centering=(0.5, 0.12)),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originais", type=Path)
    parser.add_argument("saida", type=Path)
    args = parser.parse_args()
    images = {identity: args.originais / f"{identity}.webp" for identity in IDS}
    missing = [file.name for file in images.values() if not file.is_file()]
    if missing:
        parser.error("Faltam referências: " + ", ".join(missing))
    args.saida.mkdir(parents=True, exist_ok=True)
    for identity, file in images.items():
        with Image.open(file) as source:
            profile, scene = crop(source, identity)
        for suffix, artwork in (("", profile), ("-scene", scene)):
            artwork.save(args.saida / f"reference-{identity}{suffix}.webp", quality=83, method=6)


if __name__ == "__main__":
    main()
