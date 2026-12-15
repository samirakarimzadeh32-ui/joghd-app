#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "icon.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"
image = Image.open(SOURCE).convert("RGBA")

density_sizes = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

for folder, size in density_sizes.items():
    target = RES / folder
    target.mkdir(parents=True, exist_ok=True)
    icon = image.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(target / "ic_launcher.png", optimize=True)
    icon.save(target / "ic_launcher_round.png", optimize=True)

    # Keep the owl inside Android's adaptive-icon safe zone.
    foreground_size = round(size * 0.72)
    foreground = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    owl = image.resize((foreground_size, foreground_size), Image.Resampling.LANCZOS)
    offset = (size - foreground_size) // 2
    foreground.alpha_composite(owl, (offset, offset))
    foreground.save(target / "ic_launcher_foreground.png", optimize=True)

values = RES / "values"
values.mkdir(parents=True, exist_ok=True)
(values / "ic_launcher_background.xml").write_text(
    '<?xml version="1.0" encoding="utf-8"?>\\n'
    '<resources><color name="ic_launcher_background">#0C9D81</color></resources>\\n',
    encoding="utf-8",
)
adaptive = RES / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True, exist_ok=True)
xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
'''
(adaptive / "ic_launcher.xml").write_text(xml, encoding="utf-8")
(adaptive / "ic_launcher_round.xml").write_text(xml, encoding="utf-8")
print("JOGHD owl launcher icons generated.")
