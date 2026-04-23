#!/usr/bin/env python3
"""
Extract plan pages and energy certificate pages from the Exposé PDF as PNG images.

The original Exposé (docs/vertraege-exposees/expose-3302-sonderobjekt-3184.pdf) contains
handwritten building plans (pages 8-14) and the complete energy certificate (pages 15-45)
as embedded images. This script renders them at high DPI and rotates the plan pages so
the handwritten dimensions read correctly.

Usage:
    python3 scripts/extract_plans.py

Requires:
    pip install pymupdf pillow
"""
from pathlib import Path

import fitz  # pymupdf
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "docs" / "vertraege-exposees" / "expose-3302-sonderobjekt-3184.pdf"
OUT = ROOT / "docs" / "grundrisse" / "extracted"
OUT.mkdir(parents=True, exist_ok=True)


def render_page(page, dpi: int) -> Image.Image:
    pix = page.get_pixmap(dpi=dpi)
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def crop_header_footer(img: Image.Image, top_pct=0.10, bottom_pct=0.92) -> Image.Image:
    w, h = img.size
    return img.crop((0, int(h * top_pct), w, int(h * bottom_pct)))


def main() -> None:
    pdf = fitz.open(PDF)
    print(f"Processing {PDF.name} ({pdf.page_count} pages)")

    for page_num in [8, 9, 10, 11, 12, 13, 14]:
        img = render_page(pdf[page_num - 1], dpi=350)
        img = crop_header_footer(img)
        img = img.rotate(-90, expand=True)
        out = OUT / f"hd-seite-{page_num:02d}-rot.png"
        img.save(out, optimize=True)
        print(f"  {out.name}: {img.size}")

    for page_num in range(15, 46):
        img = render_page(pdf[page_num - 1], dpi=250)
        img = crop_header_footer(img)
        out = OUT / f"ea-seite-{page_num:02d}.png"
        img.save(out, optimize=True)
        print(f"  {out.name}: {img.size}")

    thumbs = []
    for i in range(7, 43):
        t = render_page(pdf[i], dpi=60)
        thumbs.append((i + 1, t))

    cols, rows = 6, 6
    tw, th = thumbs[0][1].size
    sheet = Image.new("RGB", (tw * cols, th * rows), "white")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 60)
    except Exception:
        font = ImageFont.load_default()
    for idx, (pnum, thumb) in enumerate(thumbs):
        r, c = divmod(idx, cols)
        sheet.paste(thumb, (c * tw, r * th))
        draw.text((c * tw + 10, r * th + 10), f"p{pnum}", fill="red", font=font)
    sheet.thumbnail((2400, 2400))
    sheet.save(OUT / "_contact-sheet.png")
    print(f"  _contact-sheet.png: {sheet.size}")

    pdf.close()
    print(f"\nDone. Output in {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
