#!/usr/bin/env python3
"""
Batch-remove backgrounds from furniture photos and place them on white.

Usage:
    python remove_bg.py photos/                 # writes to photos/white-bg/
    python remove_bg.py photos/ -o output/       # custom output folder
    python remove_bg.py photos/ --max-size 2000  # cap longest edge at 2000px

Requires: pip install -r requirements.txt
"""

import argparse
import sys
from pathlib import Path

from PIL import Image
from rembg import remove, new_session

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}


def process_image(path: Path, out_path: Path, session, max_size: int | None) -> None:
    with Image.open(path) as img:
        img = img.convert("RGBA")

        cutout = remove(img, session=session)

        white_bg = Image.new("RGBA", cutout.size, (255, 255, 255, 255))
        white_bg.paste(cutout, (0, 0), cutout)
        result = white_bg.convert("RGB")

        if max_size:
            result.thumbnail((max_size, max_size), Image.LANCZOS)

        out_path.parent.mkdir(parents=True, exist_ok=True)
        result.save(out_path, "JPEG", quality=92)


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove backgrounds and place furniture photos on white.")
    parser.add_argument("input_dir", type=Path, help="Folder of raw photos")
    parser.add_argument("-o", "--output", type=Path, default=None, help="Output folder (default: <input_dir>/white-bg)")
    parser.add_argument("--max-size", type=int, default=2400, help="Cap the longest edge in pixels (default 2400, 0 to disable)")
    args = parser.parse_args()

    input_dir: Path = args.input_dir
    if not input_dir.is_dir():
        print(f"Not a directory: {input_dir}", file=sys.stderr)
        sys.exit(1)

    output_dir = args.output or (input_dir / "white-bg")
    max_size = args.max_size or None

    images = sorted(p for p in input_dir.iterdir() if p.suffix.lower() in SUPPORTED_EXTS)
    if not images:
        print(f"No supported images found in {input_dir} (looked for {sorted(SUPPORTED_EXTS)})")
        sys.exit(0)

    print(f"Found {len(images)} image(s). Loading background-removal model (first run downloads ~170MB)...")
    session = new_session("u2net")

    for i, path in enumerate(images, 1):
        out_path = output_dir / f"{path.stem}.jpg"
        print(f"[{i}/{len(images)}] {path.name} -> {out_path}")
        try:
            process_image(path, out_path, session, max_size)
        except Exception as e:
            print(f"  failed: {e}", file=sys.stderr)

    print(f"\nDone. White-background photos are in: {output_dir}")


if __name__ == "__main__":
    main()
