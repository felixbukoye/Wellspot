"""Key out the baked checkerboard backdrop from generated 3D object renders.

The renders carry a light checkerboard (two neutral grey tones) instead of a
real alpha channel. This script:
  1. finds colorful object pixels,
  2. closes + hole-fills them into an object mask,
  3. flood-fills the connected checker region from the borders,
  4. turns darkened checker (the soft contact shadow) into real alpha,
  5. crops, resizes to 512 and writes a transparent WebP.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_fill_holes, binary_dilation, label

CELL = 24.4          # checker cell size in px, measured from the renders
TONE_DARK = 226.0    # dark checker tone
TONE_LIGHT = 253.0   # light checker tone
TOL = 16.0           # tone match tolerance
SAT = 22.0           # min channel spread for a pixel to count as colorful
NEUTRAL = 10.0       # max channel spread for a pixel to count as neutral


def checker_expected(w, h):
    xs = np.floor(np.arange(w) / CELL).astype(np.int64)
    ys = np.floor(np.arange(h) / CELL).astype(np.int64)
    parity = (xs[None, :] + ys[:, None]) % 2
    return np.where(parity == 0, TONE_DARK, TONE_LIGHT)


def key_image(path, out_path):
    im = Image.open(path).convert('RGB')
    rgb = np.asarray(im).astype(np.float64)
    h, w, _ = rgb.shape

    spread = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)

    colorful = spread > SAT
    # close tiny gaps then fill holes so glossy highlights stay object
    st = np.ones((5, 5), bool)
    obj = binary_closing(colorful, structure=st)
    obj = binary_fill_holes(obj)
    obj = binary_dilation(obj, structure=np.ones((3, 3), bool))

    # flood fill from borders across everything that is not object
    not_obj = ~obj
    lbl, _ = label(not_obj)
    border = set(np.unique(np.concatenate([lbl[0, :], lbl[-1, :], lbl[:, 0], lbl[:, -1]])))
    border.discard(0)
    bg = np.isin(lbl, list(border)) if border else np.zeros_like(obj)

    expected = checker_expected(w, h)

    alpha = np.zeros((h, w), np.float64)
    alpha[obj] = 255.0

    # background: match checker tone -> transparent; darker neutral -> shadow
    shadow = bg & ~obj
    tone_match = shadow & (np.abs(lum - expected) <= TOL) & (spread <= NEUTRAL + 6)
    alpha[tone_match] = 0.0

    rest = shadow & ~tone_match
    # shadow over known backdrop: a = 1 - observed / expected (black overlay)
    dark_neutral = rest & (lum < expected) & (spread <= 26)
    a = np.clip(1.0 - lum / np.maximum(expected, 1), 0.0, 1.0)
    alpha[dark_neutral] = np.minimum(a[dark_neutral], 0.85) * 255.0

    # anything else still background (edge blends): keep as opaque object pixels
    leftover = rest & ~dark_neutral
    alpha[leftover] = 255.0

    out = np.dstack([rgb, alpha]).astype(np.uint8)

    # crop to content with a small margin
    ys, xs = np.where(alpha > 8)
    if len(xs) == 0:
        print('EMPTY', path)
        return
    m = 14
    x0, x1 = max(0, xs.min() - m), min(w, xs.max() + m)
    y0, y1 = max(0, ys.min() - m), min(h, ys.max() + m)
    out = out[y0:y1, x0:x1]

    img = Image.fromarray(out, 'RGBA')
    side = max(img.size)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
    canvas = canvas.resize((512, 512), Image.LANCZOS)
    canvas.save(out_path, 'WEBP', quality=92, method=6)
    print('ok', out_path, canvas.size)


if __name__ == '__main__':
    import glob, os
    srcs = sys.argv[1:] if len(sys.argv) > 1 else sorted(glob.glob('public/objects/*.png'))
    for s in srcs:
        out = os.path.splitext(s)[0] + '.webp'
        key_image(s, out)
