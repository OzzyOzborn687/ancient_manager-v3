"""Build shared club jerseys and photo head cutouts; Pillow + FFmpeg (librsvg) for the PSG SVG crest.
Landmarks are eyeballed on the original transparent portrait, normalized to a 106px tile.
No player's original photo is overwritten. Layout constants also live in portrait-kits.js.
"""
import io
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "dist/assets"
OUTPUT = ASSETS / "portrait-kits/v2"
W, H = 240, 262
COLS = 10
S = 3


def player_head(name, points):
    face_x, top, chin, collar = points
    src = Image.open(ASSETS / "players" / (name + ".webp")).convert("RGBA")
    # Match the visible head height, not the photo's original framing.
    scale = 116 / (chin - top)
    center_x, y0 = face_x / 106 * src.width, top / 106 * src.height
    sy = src.height / 106 / scale
    sx = sy  # source pixels remain square even when the contact sheet is not
    img = src.transform((W * S, H * S), Image.Transform.AFFINE,
                        (sx / S, 0, center_x - 120 * sx, 0, sy / S, y0 - 15 * sy),
                        resample=Image.Resampling.BICUBIC)
    # Only use the source above the collar. Shape the little remaining neck to
    # leave arms and the source club's shirt completely outside the crop.
    neck_floor = min(156, 15 + (collar - top) * scale)
    mask = Image.new("L", img.size, 0)
    trace = [(43, 0), (196, 0), (196, 90), (166, 111), (147, 123), (137, 139),
             (137, 161), (103, 161), (103, 139), (93, 123), (72, 111), (43, 90)]
    if name == "fy":
        # Source shows a raised bright-red collar along both sides of the neck.
        trace = [(43,0),(196,0),(196,90),(152,100),(143,109),(143,124),
                 (138,136),(138,161),(104,161),(104,131),(103,110),(92,100),(43,90)]
    ImageDraw.Draw(mask).polygon([(x * S, min(y, neck_floor) * S) for x, y in trace], fill=255)
    img.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    # Extend the central neck by a few pixels to meet the new collar without a gap.
    if neck_floor < 158:
        y = int(neck_floor - 1) * S
        patch = img.crop((103 * S, y, 137 * S, y + S))
        img.alpha_composite(patch.resize((34 * S, max(1, int(161 * S - y)))), (103 * S, y))
    return img.resize((W, H), Image.Resampling.LANCZOS)


def empty_head():
    img = Image.new("RGBA", (W * S, H * S))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((98*S, 105*S, 142*S, 165*S), radius=15*S, fill="#50596a")
    d.rounded_rectangle((78*S, 17*S, 162*S, 137*S), radius=40*S, fill="#626d80")
    return img.resize((W, H), Image.Resampling.LANCZOS)


def shirt(key, color, trim, badge_path):
    # Draw at triple resolution so collar and stitching stay clean on mobile.
    img = Image.new("RGBA", (W * S, H * S))
    d = ImageDraw.Draw(img)
    def pts(vertices): return [(round(x*S), round(y*S)) for x,y in vertices]
    def poly(v,c): d.polygon(pts(v), fill=c)
    def line(v,c,width): d.line(pts(v), fill=c, width=width*S, joint="curve")
    def tone(delta): return tuple(max(0, min(255, c + delta)) for c in color)
    shape = [(7,262),(9,237),(15,210),(29,182),(46,165),(72,151),(95,142),
             (103,145),(109,152),(115,155),(125,155),(131,152),(137,145),(145,142),
             (168,151),(194,165),(211,182),(225,210),(231,237),(233,262)]
    poly(shape, color)
    poly([(7,262),(9,237),(15,210),(29,182),(46,166),(39,209),(47,262)],tone(-8))
    poly([(233,262),(231,237),(225,210),(211,182),(194,166),(201,209),(193,262)],tone(-8))
    poly([(46,165),(72,151),(95,142),(103,145),(97,154),(75,159),(48,178)],tone(12))
    poly([(194,165),(168,151),(145,142),(137,145),(143,154),(165,159),(192,178)],tone(12))
    if key == "psg":
        poly([(100,158),(111,161),(129,161),(140,158),(140,262),(100,262)],"#e0dfe6")
        poly([(103,159),(113,161),(127,161),(137,159),(137,262),(103,262)],"#a31535")
    else:
        line([(49,166),(71,154),(89,149)],trim,3)
        line([(191,166),(169,154),(151,149)],trim,3)
        poly([(9,247),(37,237),(39,242),(8,253)],trim)
        poly([(231,247),(203,237),(201,242),(232,253)],trim)
    line(shape[6:14],tone(-9),5)
    line(shape[6:14],tone(8),1)
    if badge_path:
        badge = ASSETS / "club-logos" / badge_path
        if badge.suffix == ".svg":
            data = subprocess.check_output(["ffmpeg", "-v", "error", "-c:v", "librsvg", "-i", str(badge), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"])
            emblem = Image.open(io.BytesIO(data)).convert("RGBA")
        else:
            emblem = Image.open(badge).convert("RGBA")
        emblem = emblem.crop(emblem.getbbox())
        emblem.thumbnail((27*S, 27*S), Image.Resampling.LANCZOS)
        img.alpha_composite(emblem,(round(169*S-emblem.width/2), round(191*S-emblem.height/2)))
    return img.resize((W,H),Image.Resampling.LANCZOS)


def main():
    landmarks = json.loads(Path(__file__).with_name("club-kit-landmarks.json").read_text())
    slots = sorted(landmarks)
    heads = [player_head(key, landmarks[key]) for key in slots] + [empty_head()]
    rows = (len(heads) + COLS - 1) // COLS
    atlas = Image.new("RGBA",(W * COLS,H * rows))
    for i,img in enumerate(heads):
        atlas.paste(img,(i % COLS * W,i // COLS * H))
    atlas.save(OUTPUT / "club-heads.webp",quality=84,method=6)
    kits = [
        ("xtreme",(27,25,32),(147,29,52),"v5/core-0.webp"),
        ("spirit",(32,33,36),(190,185,179),"1.webp"),
        ("liquid",(17,32,55),(55,111,162),"15.webp"),
        ("yandex",(29,27,33),(185,24,36),"3.webp"),
        ("pari",(12,70,72),(35,142,137),"v5/core-8.webp"),
        ("skyreavers",(34,26,34),(146,28,60),"v5/skyreavers.webp"),
        ("psg",(20,32,62),(0,0,0),"psg.svg"),
    ]
    atlas = Image.new("RGBA",(W,H * len(kits)))
    for i,args in enumerate(kits):
        atlas.paste(shirt(*args),(0,i*H))
    atlas.save(OUTPUT / "club-shirts.webp",quality=89,method=6)
    manifest = {"names": slots,"cols":COLS,"rows":rows,"kits":[k[0] for k in kits]}
    (ROOT / "dist/v9/club-kit-fallbacks.js").write_text(
        "'use strict';\n// Generated by tools/build-club-kit-fallbacks.py.\nconst ClubKitFallbacks = "
        + json.dumps(manifest,separators=(",",":")) + ";\n")


if __name__ == "__main__":
    main()
