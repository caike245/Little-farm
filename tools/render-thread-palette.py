#!/usr/bin/env python3
"""Derive further game pigments from the painted white skein, keeping its alpha and texture."""
from pathlib import Path
from PIL import Image, ImageColor

folder = Path(__file__).resolve().parents[1] / "assets" / "farm-painted"
palette = {
    "amber": ("#795315", "#d89124", "#ffd86e"),
    "straw": ("#796247", "#c8ae81", "#f5e5b6"),
    "forest": ("#183d2e", "#2e7053", "#79aa7d"),
    "lime": ("#5b7725", "#99bb44", "#dded89"),
    "olive": ("#414526", "#727b3d", "#b6b675"),
    "aubergine": ("#352244", "#66395c", "#b081ad"),
    "peach": ("#9a5548", "#e49a81", "#ffd2ae"),
}
template = Image.open(folder / "thread-white.webp").convert("RGBA")
for name, colors in palette.items():
    low, mid, high = map(ImageColor.getrgb, colors)
    def tint(pixel):
        r, g, b, alpha = pixel
        if not alpha:
            return (0, 0, 0, 0)
        grey = max(0, min(1, (.2126*r+.7152*g+.0722*b-105)/150))
        a, z, ratio = (low, mid, grey/.65) if grey <= .65 else (mid, high, (grey-.65)/.35)
        return (*[round(x+(y-x)*ratio) for x, y in zip(a, z)], alpha)
    icon = Image.new("RGBA", template.size)
    icon.putdata([tint(pixel) for pixel in template.get_flattened_data()])
    icon.save(folder / f"thread-{name}.webp", "WEBP", quality=87, method=6, alpha_quality=100)
