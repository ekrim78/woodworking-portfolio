#!/usr/bin/env python3
"""
Batch-remove backgrounds from furniture photos and place them on white.

Usage:
    python remove_bg.py photos/                    # writes to photos/white-bg/
    python remove_bg.py photos/ -o output/          # custom output folder
    python remove_bg.py photos/ --max-size 2000     # cap longest edge at 2000px
    python remove_bg.py photos/ --model u2net       # faster, blurrier edges
    python remove_bg.py photos/ --no-alpha-matting  # skip edge refinement (faster)

Requires: pip install -r requirements.txt

Notes on edge quality:
    Default model is isnet-general-use with alpha matting turned on. Alpha
    matting fixes the dark "halo" fringe you get from naive cutouts (it
    re-estimates the true color of edge pixels instead of keeping whatever
    color bled in from the original background) and generally gives crisper
    edges than plain u2net. It's slower per image — worth it for a portfolio
    site where each shot only needs processing once.

    If an edge still looks soft/blurry after this, it's usually the source
    photo (motion blur or out-of-focus edges), not the cutout — worth
    reshooting rather than reprocessing.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image
from rembg import remove, new_session

try:
    import pillow_heif

    pillow_heif.register_heif_opener()
    HEIC_SUPPORTED = True
except ImportError:
    HEIC_SUPPORTED = False

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}
if HEIC_SUPPORTED:
    SUPPORTED_EXTS |= {".heic", ".heif"}


def process_image(path: Path, out_path: Path, session, max_size: int | None, alpha_matting: bool) -> None:
    with Image.open(path) as img:
        img = img.convert("RGBA")

        # Resize BEFORE matting, not after — alpha matting's solver cost grows
        # fast with pixel count, and modern phone photos (12MP+) make it crawl.
        # The final output is capped at the same size either way, so this is
        # free speed, not a quality tradeoff.
        if max_size:
            img.thumbnail((max_size, max_size), Image.LANCZOS)

        cutout = remove(
            img,
            session=session,
            alpha_matting=alpha_matting,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=10,
            alpha_matting_erode_size=10,
        )

        white_bg = Image.new("RGBA", cutout.size, (255, 255, 255, 255))
        white_bg.paste(cutout, (0, 0), cutout)
        result = white_bg.convert("RGB")

        out_path.parent.mkdir(parents=True, exist_ok=True)
        result.save(out_path, "JPEG", quality=92)


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove backgrounds and place furniture photos on white.")
    parser.add_argument("input_dir", type=Path, help="Folder of raw photos")
    parser.add_argument("-o", "--output", type=Path, default=None, help="Output folder (default: <input_dir>/white-bg)")
    parser.add_argument("--max-size", type=int, default=1600, help="Cap the longest edge in pixels before processing (default 1600 — keeps alpha matting fast; plenty for web use, 0 to disable and use full resolution)")
    parser.add_argument(
        "--model",
        default="isnet-general-use",
        help="rembg model: isnet-general-use (default, crisper edges), u2net (faster, blurrier), birefnet-general (slowest, sharpest)",
    )
    parser.add_argument(
        "--no-alpha-matting",
        dest="alpha_matting",
        action="store_false",
        help="Skip alpha-matting edge refinement (faster, but brings back dark fringing on soft edges)",
    )
    parser.set_defaults(alpha_matting=True)
    args = parser.parse_args()

    input_dir: Path = args.input_dir
    if not input_dir.is_dir():
        print(f"Not a directory: {input_dir}", file=sys.stderr)
        sys.exit(1)

    output_dir = args.output or (input_dir / "white-bg")
    max_size = args.max_size or None

    if not HEIC_SUPPORTED:
        skipped_heic = [p for p in input_dir.iterdir() if p.suffix.lower() in (".heic", ".heif")]
        if skipped_heic:
            print(f"Note: {len(skipped_heic)} .HEIC file(s) found but pillow-heif isn't installed — skipping them. "
                  f"Run: pip install pillow-heif", file=sys.stderr)

    images = sorted(p for p in input_dir.iterdir() if p.suffix.lower() in SUPPORTED_EXTS)
    if not images:
        print(f"No supported images found in {input_dir} (looked for {sorted(SUPPORTED_EXTS)})")
        sys.exit(0)

    print(f"Found {len(images)} image(s). Loading model '{args.model}' (first use of a model downloads it, ~170MB+)...")
    session = new_session(args.model)

    for i, path in enumerate(images, 1):
        out_path = output_dir / f"{path.stem}.jpg"
        print(f"[{i}/{len(images)}] {path.name} -> {out_path}")
        try:
            process_image(path, out_path, session, max_size, args.alpha_matting)
        except Exception as e:
            print(f"  failed: {e}", file=sys.stderr)

    print(f"\nDone. White-background photos are in: {output_dir}")


if __name__ == "__main__":
    main()
