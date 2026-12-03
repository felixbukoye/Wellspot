"""Key out a solid white studio backdrop from generated 3D object renders.

Object pixels are colorful, the backdrop is neutral light grey/white with a
soft contact shadow. The script flood-fills the connected backdrop from the
borders, turns darkened backdrop (the shadow) into real alpha, crops, squares
and writes a 512 px transparent WebP.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_dilation, binary_fill_holes, label

SAT = 18.0        # min channel spread for a pixel to count as colorful
NEUTRAL = 12.0    # max channel spread to count as neutral backdrop
WHITE_CUT = 249   # backdrop luminance at or above this is fully transparent
SHADOW_MAX = 0.8  # cap on shadow alpha


def key_image(path, out_path):
    im = Image.open(path).convert('RGB')
    rgb = np.asarray(im).astype(np.float64)
    h, w, _ = rgb.shape

    spread = rgb.max(axis=2) - rgb.min(axis=2)
    lum = rgb.mean(axis=2)

    colorful = spread > SAT
    obj = binary_closing(colorful, structure=np.ones((5, 5), bool))
    obj = binary_fill_holes(obj)
    obj = binary_dilation(obj, structure=np.ones((3, 3), bool))

    not_obj = ~obj
    lbl, _ = label(not_obj)
    border = set(np.unique(np.concatenate([lbl[0, :], lbl[-1, :], lbl[:, 0], lbl[:, -1]])))
    border.discard(0)
    bg = np.isin(lbl, list(border)) if border else np.zeros_like(obj)

    alpha = np.zeros((h, w), np.float64)
    alpha[obj] = 255.0

    rest = bg & ~obj
    bright = rest & (lum >= WHITE_CUT) & (spread <= NEUTRAL)
    alpha[bright] = 0.0

    shadow = rest & ~bright
    dark_neutral = shadow & (lum < WHITE_CUT) & (spread <= 22)
    a = np.clip((WHITE_CUT - lum) / WHITE_CUT, 0.0, 1.0)
    alpha[dark_neutral] = np.minimum(a[dark_neutral] * 1.6, SHADOW_MAX) * 255.0

    leftover = shadow & ~dark_neutral
    alpha[leftover] = 255.0

    out = np.dstack([rgb, alpha]).astype(np.uint8)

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
    print('ok', out_path)


if __name__ == '__main__':
    srcs = sys.argv[1:] if len(sys.argv) > 1 else sorted(glob.glob('public/objects/*.png'))
    for s in srcs:
        out = os.path.splitext(s)[0] + '.webp'
        key_image(s, out)
