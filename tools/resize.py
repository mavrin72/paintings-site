"""Готує зменшені копії робіт для сітки, стіни й прев'ю.

Запуск з кореня сайту:  python3 tools/resize.py
Для кожного assets/works/<назва>.jpg створює assets/works/sm/<назва>.jpg
(довша сторона до 1200 px). Оригінали лишаються для перегляду роботи.
Потрібен Pillow:  pip install pillow
"""
from pathlib import Path
from PIL import Image

SRC = Path("assets/works")
DST = SRC / "sm"
DST.mkdir(exist_ok=True)
for f in sorted(SRC.glob("*.jpg")):
    im = Image.open(f).convert("RGB")
    im.thumbnail((1200, 1200), Image.LANCZOS)
    im.save(DST / f.name, quality=80, optimize=True, progressive=True)
    print(f"{f.name}: {im.size[0]}x{im.size[1]}, {(DST / f.name).stat().st_size // 1024} KB")
