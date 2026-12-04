"""Build PSG roster portraits using original face pixels and the existing jersey.
Run after build-club-kit-fallbacks.py. Bespoke portraits are not regenerated.
The jersey is isolated below the jaw; no Paparazi skin or facial pixels are reused.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist/assets/portrait-kits/v2'
W, H = 240, 262


def psg_jersey():
    reference = Image.open(OUT / 'remastered.webp').convert('RGBA')
    jersey = np.array(reference.crop((0, 7*H, W, 8*H)), dtype=np.float32)
    yy, xx = np.mgrid[:H, :W]
    r, g, b, a = np.moveaxis(jersey, 2, 0)
    outside_neck = (yy >= 164) & ((xx < 85) | (xx > 157) | (yy >= 194))
    cloth = np.clip((b - r - 1) / 13, 0, 1)
    jersey[:, :, 3] = a * np.where(outside_neck, 1, np.where(yy >= 164, cloth, 0))
    return Image.fromarray(jersey.astype(np.uint8))


# Tight jaw limits for photographs taken at an angle or in high-collared kits.
JAW = {
    '23savage': 147, 'bzm': 151, 'daze': 149, 'elmisho': 150, 'fcr': 141,
    'inyourdream': 153, 'mira': 148, 'midone': 149, 'natsumi': 148,
    'omar': 150, 'panto': 144, 'pma': 147, 'riddys': 146,
    'sneyking': 152, 'sumail': 151, 'swedenstrong': 145, 'yang': 155,
}
SHIFT = {'fcr': 4, 'midone': -7, 'swedenstrong': 4}


def fit_head(head, jersey, name):
    # Match the bespoke bust framing without distorting facial proportions.
    head = head.transform((W, H), Image.Transform.AFFINE,
                          (1/1.16, 0, 120-(120+SHIFT.get(name,0))/1.16, 0, 1/1.16, -7/1.16),
                          resample=Image.Resampling.BICUBIC)
    source = np.array(head, dtype=np.float32)
    yy, xx = np.mgrid[:H, :W]
    rf, gf, bf, af = np.moveaxis(source, 2, 0)
    # The old team's collars are present on some archival shots. Identify skin
    # only BELOW the jaw (never use chroma to alter someone's lips or face).
    # White and saturated yellow/red remnants are intentionally excluded.
    skin = ((rf > 38) & (rf > gf + 5) & (gf > bf - 3) &
            (rf > bf + 9) & (rf < gf*1.70) & (bf > gf*.62) &
            ((gf < rf*.89) | (bf > gf*.78)))
    chin = 158
    if (source[164:175, 112:128, 3] > 220).any():
        chin = 162
    if (source[172:181, 111:129, 3] > 220).any() and skin[172:181, 111:129].mean() > .65:
        chin = 165
    chin = JAW.get(name, chin)
    neck_color_window = source[chin-8:183,108:133,:3]
    valid = skin[chin-8:183,108:133] & (af[chin-8:183,108:133] > 220)
    if valid.sum() < 10:
        neck_color_window = source[131:156,108:133,:3]
        valid = skin[131:156,108:133] & (af[131:156,108:133] > 220)
    tone = np.median(neck_color_window[valid],axis=0) if valid.any() else np.array([151,106,84])
    # A shallow neck underneath the top layer bridges only the jersey opening.
    neck = np.zeros_like(source)
    neck[:,:,:3] = tone * (1.00 - .17 * np.minimum(1, abs(xx-120)/36)
                            - .08 * np.maximum(0, np.minimum(1, (176-yy)/26)))[:,:,None]
    width = 21 + np.clip((yy-155)*.49,0,16)
    neck[:,:,3] = 255*np.clip(width-abs(xx-120),0,1)*((yy>=chin-3)&(yy<=195))
    if name == 'panto':
        # The photographer caught both hands near the head: keep the face but
        # not two disconnected pieces of the old pose above the new sleeves.
        af *= np.clip((48 - abs(xx-120))/6,0,1)
    if name in ('midone', 'riddys', 'fcr', 'panto'):
        crop = np.clip((25-abs(xx-120))/6,0,1)
        af *= np.where(yy>chin-9, np.maximum(crop,np.clip((chin-3-yy)/6,0,1)),1)
    # Preserve the actual face and neck texture; suppress any colored old
    # collar around its edges, then gently feather the old neck into the fill.
    xweight = np.clip((31-abs(xx-120))/9, 0, 1)
    yweight = np.clip((183-yy)/12,0,1)
    keep = np.where(yy<=chin, 1, np.where(yy<chin+5,
             np.maximum(np.clip((chin+5-yy)/5,0,1),skin*xweight*yweight),skin*xweight*yweight))
    if name in JAW:
        keep = np.where(yy<chin-2,1,np.minimum(keep,np.clip((chin+10-yy)/12,0,1)))
    source[:,:,3] = af*keep
    base = Image.fromarray(np.clip(neck,0,255).astype(np.uint8))
    base.alpha_composite(Image.fromarray(source.astype(np.uint8)))
    base.alpha_composite(jersey)
    return base


def main():
    roster = json.loads((ROOT / 'dist/v9/club-kit-fallbacks.js').read_text().split(' = ', 1)[1].strip()[:-1])
    source = Image.open(OUT / 'club-heads.webp').convert('RGBA')
    output = Image.new('RGBA', source.size)
    jersey = psg_jersey()
    fy = Image.open(ROOT / 'dist/assets/players/remastered/fy-psg.webp').convert('RGBA')
    assert fy.size == (W, H)
    for i, name in enumerate(roster['names']):
        x, y = i % roster['cols']*W, i // roster['cols']*H
        portrait = fy if name == "fy" else fit_head(source.crop((x, y, x+W, y+H)), jersey, name)
        output.paste(portrait, (x, y))
    output.save(OUT / 'psg-photo-portraits.webp', quality=80, alpha_quality=92, method=6)


if __name__ == '__main__':
    main()
