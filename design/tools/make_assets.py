"""Builds the JanusLabs image kit from the moodboard.

Usage: python make_assets.py <source_images_dir> <out_dir>
"""
import sys, os, shutil, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance

SRC, OUT = sys.argv[1], sys.argv[2]

PARCHMENT = np.array([0xF6, 0xF1, 0xE4], dtype=np.float32)   # paper
INK = np.array([0x1E, 0x36, 0xA8], dtype=np.float32)          # Janus ink blue
INK_DEEP = np.array([0x13, 0x1F, 0x5C], dtype=np.float32)
OBSIDIAN = np.array([0x0E, 0x10, 0x1A], dtype=np.float32)

random.seed(7)


def src(n):
    return Image.open(os.path.join(SRC, f"{n}.jpg")).convert("RGB")


def lum(img):
    g = np.asarray(ImageOps.grayscale(img), dtype=np.float32) / 255.0
    return g


def engrave(img, width, line_px=4.0, angle=0.0, contrast=1.35, paper=PARCHMENT, ink=INK, gamma=1.7):
    """Etched line-screen: ink density follows darkness, carried by fine parallel lines."""
    h = int(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    img = ImageOps.autocontrast(img, cutoff=1)
    g = lum(img)
    dark = np.clip(1.0 - g, 0, 1) ** gamma
    yy, xx = np.mgrid[0:h, 0:width].astype(np.float32)
    t = np.deg2rad(angle)
    coord = yy * np.cos(t) + xx * np.sin(t)
    # line wave: 0 at line centre, 1 between lines
    wave = 0.5 + 0.5 * np.cos(2 * np.pi * coord / line_px)
    # a pixel is inked if the line is "thick enough" here
    thickness = np.clip(dark * 0.95, 0, 1)
    ink_amt = np.clip((thickness - (1 - wave)) * 6.0 + 0.0, 0, 1)
    # keep a little tonal wash so shapes stay readable
    ink_amt = np.clip(ink_amt * 0.92 + dark * 0.06, 0, 1)
    out = paper[None, None, :] * (1 - ink_amt[..., None]) + ink[None, None, :] * ink_amt[..., None]
    return Image.fromarray(out.astype(np.uint8))


def duotone(img, dark=INK_DEEP, light=PARCHMENT, contrast=1.2):
    img = ImageEnhance.Contrast(img).enhance(contrast)
    g = lum(img)[..., None]
    out = dark[None, None, :] * (1 - g) + light[None, None, :] * g
    return Image.fromarray(out.astype(np.uint8))


def find_mono_font(size):
    for f in [r"C:\Windows\Fonts\consola.ttf", r"C:\Windows\Fonts\cour.ttf", r"C:\Windows\Fonts\lucon.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


RAMP = " .,:;irsXA253hMHGS#9B&@"


def ascii_layer(img, width, height, cell=8, color=INK, paper=None, invert=False, gold=None):
    """Render the image as ASCII glyphs. Returns RGBA (transparent if paper is None)."""
    font = find_mono_font(int(cell * 1.25))
    cols, rows = width // cell, height // int(cell * 1.6)
    small = ImageEnhance.Contrast(img.resize((cols, rows), Image.LANCZOS)).enhance(1.5)
    g = lum(small)
    rgb = np.asarray(small).astype(np.float32)
    bg = (0, 0, 0, 0) if paper is None else tuple(int(c) for c in paper) + (255,)
    canvas = Image.new("RGBA", (width, height), bg)
    d = ImageDraw.Draw(canvas)
    ch_h = int(cell * 1.6)
    for r in range(rows):
        for c in range(cols):
            v = g[r, c] if invert else 1 - g[r, c]
            idx = int(v * (len(RAMP) - 1))
            ch = RAMP[idx]
            if ch == " ":
                continue
            a = int(90 + 165 * v)
            col = color
            if gold is not None:
                R, G, B = rgb[r, c]
                if R > 90 and R - B > 55 and G - B > 25:
                    col = gold
                    a = 255
            d.text((c * cell, r * ch_h), ch, fill=tuple(int(x) for x in col) + (a,), font=font)
    return canvas


def glitch_slices(img, n=14, max_shift=38):
    arr = np.asarray(img).copy()
    h = arr.shape[0]
    for _ in range(n):
        y = random.randint(0, h - 12)
        bh = random.randint(3, 22)
        s = random.randint(-max_shift, max_shift)
        arr[y:y + bh] = np.roll(arr[y:y + bh], s, axis=1)
    return Image.fromarray(arr)


def hero(width=2880, height=1640):
    """Colonnade engraving, ASCII dissolve through the centre, scanline glitch bands."""
    base = src(2)
    # crop to hero aspect, keep arch centred
    ar = width / height
    bw, bh = base.size
    ch = int(bw / ar)
    if ch <= bh:
        top = (bh - ch) // 2
        base_c = base.crop((0, top, bw, top + ch))
    else:
        cw = int(bh * ar)
        left = (bw - cw) // 2
        base_c = base.crop((left, 0, left + cw, bh))
    up = base_c.resize((width, height), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 120, 2))
    eng = engrave(up, width, line_px=4.0, angle=0, contrast=1.15, gamma=1.5).convert("RGBA")

    asc = ascii_layer(up, width, height, cell=12, color=INK)
    # mask: ascii strongest in vertical band around the centre (the 'seam' of Janus),
    # dissolving into engraving toward the edges, with blocky noise
    xx = np.linspace(-1, 1, width)[None, :]
    yy = np.linspace(-1, 1, height)[:, None]
    band = np.clip(1 - np.abs(xx) / 0.42, 0, 1) ** 0.8
    band = band * np.clip(1 - np.abs(yy) * 0.2, 0, 1)
    blocks = np.kron(np.random.default_rng(3).random((height // 40 + 1, width // 40 + 1)), np.ones((40, 40)))[:height, :width]
    m = np.clip(band * 1.25 + (blocks - 0.62) * 1.4 * band, 0, 1)
    paper = Image.new("RGBA", (width, height), tuple(int(c) for c in PARCHMENT) + (255,))
    eng_faded = Image.composite(paper, eng, Image.fromarray((m * 235).astype(np.uint8)))
    out = Image.alpha_composite(eng_faded, Image.composite(asc, Image.new("RGBA", asc.size, (0, 0, 0, 0)),
                                                           Image.fromarray((m * 255).astype(np.uint8))))
    out = glitch_slices(out.convert("RGB"), n=22, max_shift=60)
    # chromatic split on a few rows (blue/indigo offset)
    arr = np.asarray(out).astype(np.int16)
    for _ in range(6):
        y = random.randint(0, height - 30)
        bh = random.randint(4, 14)
        arr[y:y + bh, :, 2] = np.roll(arr[y:y + bh, :, 2], 10, axis=1)
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    # paper halo where the headline sits (centre, slightly above middle)
    hx = np.linspace(-1, 1, width)[None, :]
    hy = np.linspace(-1, 1, height)[:, None]
    halo = np.clip(1 - np.sqrt((hx / 0.46) ** 2 + ((hy + 0.08) / 0.30) ** 2), 0, 1) ** 0.7 * 0.82
    o = np.asarray(out).astype(np.float32)
    o = o * (1 - halo[..., None]) + PARCHMENT * halo[..., None]
    out = Image.fromarray(o.astype(np.uint8))
    # soft top/bottom fade into paper for nav and copy legibility
    fade = np.ones((height, 1), dtype=np.float32)
    fade[: int(height * .14)] = np.linspace(0.0, 1, int(height * .14))[:, None] ** 1.5
    f_img = np.asarray(out).astype(np.float32)
    f_img = PARCHMENT * (1 - fade[..., None]) + f_img * fade[..., None]
    return Image.fromarray(f_img.astype(np.uint8))


def save(img, rel, q=90):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if p.endswith(".jpg"):
        img.convert("RGB").save(p, quality=q, optimize=True, progressive=True)
    else:
        img.save(p, optimize=True)
    return p


def main():
    # 00 - moodboard references, renamed
    refs = {1: "ref-01-hero-layout-aeterna.jpg", 2: "ref-02-colonnade-engraving.jpg",
            3: "ref-03-janus-stone-bust.jpg", 4: "ref-04-janus-marble-gold-seam.jpg",
            5: "ref-05-card-style-ar3na.jpg", 6: "ref-06-footer-style-wren.jpg",
            7: "ref-07-sea-arches.jpg", 8: "ref-08-lineart-site-colosseum.jpg"}
    for n, name in refs.items():
        os.makedirs(os.path.join(OUT, "00-moodboard"), exist_ok=True)
        shutil.copy(os.path.join(SRC, f"{n}.jpg"), os.path.join(OUT, "00-moodboard", name))

    # 01 - hero
    h = hero()
    save(h, "01-hero/hero-colonnade-ascii-glitch@2x.jpg")
    save(h.resize((1440, 820), Image.LANCZOS), "01-hero/hero-colonnade-ascii-glitch.jpg")
    save(engrave(src(2).resize((2200, int(398 * 2200 / 735)), Image.LANCZOS), 2200, line_px=5, contrast=1.3),
         "01-hero/hero-colonnade-engraved.jpg")
    shutil.copy(os.path.join(SRC, "2.jpg"), os.path.join(OUT, "01-hero", "hero-colonnade-original.jpg"))

    # 02 - Janus figures
    bust = src(3)
    save(engrave(bust.resize((1600, int(481 * 1600 / 655)), Image.LANCZOS), 1600, line_px=4.5, angle=-18, contrast=1.4),
         "02-janus/janus-bust-engraved.jpg")
    save(duotone(bust), "02-janus/janus-bust-duotone.jpg")
    shutil.copy(os.path.join(SRC, "3.jpg"), os.path.join(OUT, "02-janus", "janus-bust-original.jpg"))

    gold = src(4)
    save(engrave(gold.resize((1100, int(1313 * 1100 / 736)), Image.LANCZOS), 1100, line_px=4.5, angle=0, contrast=1.3),
         "02-janus/janus-seam-engraved.jpg")
    shutil.copy(os.path.join(SRC, "4.jpg"), os.path.join(OUT, "02-janus", "janus-seam-original.jpg"))
    # dark ascii version for the obsidian 'Q-Day' section
    g_up = gold.resize((1100, int(1313 * 1100 / 736)), Image.LANCZOS)
    asc = ascii_layer(g_up, g_up.width, g_up.height, cell=9, color=np.array([0xE9, 0xE4, 0xD4]),
                      paper=OBSIDIAN, invert=True, gold=np.array([0xD4, 0xAF, 0x5A]))
    save(asc.convert("RGB"), "02-janus/janus-seam-ascii-dark.jpg")

    # 03 - scenes
    sea = src(7)
    save(engrave(sea.resize((2000, int(412 * 2000 / 735)), Image.LANCZOS), 2000, line_px=4.5, contrast=1.25),
         "03-scenes/sea-arches-engraved.jpg")
    shutil.copy(os.path.join(SRC, "7.jpg"), os.path.join(OUT, "03-scenes", "sea-arches-original.jpg"))

    for root, _, files in os.walk(OUT):
        for f in files:
            p = os.path.join(root, f)
            print(os.path.relpath(p, OUT), Image.open(p).size, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
