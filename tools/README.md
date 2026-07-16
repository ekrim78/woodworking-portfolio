# Background removal tool

Turns raw furniture photos into clean white-background shots for the portfolio, in bulk, fully offline.

## Setup (one time)

```bash
cd tools
python3 -m venv venv
source venv/bin/activate        # on Windows: venv\Scripts\activate
pip install -r requirements.txt
```

The first run downloads a small ML model (~170MB) used to detect the subject — after that it works offline.

## Use

Drop your raw photos into a folder, then run:

```bash
python remove_bg.py /path/to/raw-photos
```

Processed photos land in `raw-photos/white-bg/`, ready to copy into `../images/gallery/`.

Options:

```bash
python remove_bg.py photos/ -o custom-output/     # choose output folder
python remove_bg.py photos/ --max-size 1600       # smaller files, faster page loads
python remove_bg.py photos/ --max-size 0          # keep full resolution
python remove_bg.py photos/ --model u2net         # faster, blurrier edges
python remove_bg.py photos/ --no-alpha-matting    # skip edge refinement (faster, more fringing)
```

By default the script uses the `isnet-general-use` model with alpha matting turned on — slower than the bare minimum, but it fixes the dark edge "halo" you get from naive cutouts and produces noticeably crisper edges. First use of a new `--model` value downloads it (~170MB+).

## If results still look spotty

- **Dark/fringed edges**: alpha matting (on by default) should fix most of this. If you turned it off, turn it back on.
- **Blurry edges that alpha matting doesn't fix**: try `--model birefnet-general` — slower and a bigger download, but the sharpest of the three. If it's still soft, the blur is probably in the original photo (motion blur or missed focus at the edge), not the cutout — worth reshooting that one.
- **Wrong parts cut out** (e.g. thin chair legs disappearing, background bits kept): usually a contrast problem — the model can't tell foreground from background. Reshoot against a more contrasting backdrop or with better lighting rather than reprocessing.

## Tips for good results

- Shoot furniture against a plain, contrasting backdrop (a wall or floor works fine — it doesn't need to be a real white background, the script removes whatever's behind the piece).
- Even, diffuse lighting (overcast daylight through a window, or two lamps bounced off the ceiling) gives the cleanest edges — hard shadows can confuse the cutout.
- Keep the piece fully in frame with a little margin on all sides.
- If an edge comes out rough (thin chair legs, rush seating, carved detail), it's usually a lighting/contrast issue with the original photo — retake rather than trying to fix it in code.
