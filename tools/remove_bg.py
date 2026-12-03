"""Hapus latar foto produk -> WebP transparan. Jalankan dari root proyek:  python tools/remove_bg.py"""
from rembg import remove, new_session
from PIL import Image
import os, json, sys

SRC, DST = "assets/img/original", "assets/img/cutout"
os.makedirs(DST, exist_ok=True)
TARGET = [
  "rangka-stand-putih","komponen-kecil-presisi","printer-3d-bambu","vas-aero-putih",
  "topeng-hewan-hitam-1","topeng-hewan-hitam-2","topeng-hewan-hitam-3",
  "komponen-kipas-putih-1","komponen-kipas-putih-2","stand-segitiga-putih",
  "box-part-kit","enclosure-elektronik","model-jet-tempur","model-drone-mq9",
  "gantungan-kunci-kecil","gantungan-kunci-logo"
]
if len(sys.argv) > 1: TARGET = sys.argv[1:]
# Area objek (x0,y0,x1,y1 sebagai pecahan 0-1) untuk foto yang latarnya ramai; dipotong dulu sebelum latar dihapus
CROPS = {
  "vas-aero-putih": (0.05,0.14,0.85,0.90),
  "stand-segitiga-putih": (0.08,0.35,0.70,1.0),
  "gantungan-kunci-kecil": (0.38,0.60,0.66,0.80),
  "gantungan-kunci-logo": (0.15,0.48,0.78,0.76),
  "box-part-kit": (0.0,0.08,1.0,0.66),
  "printer-3d-bambu": (0.15,0.10,0.97,0.92),
  "rangka-stand-putih": (0.0,0.18,1.0,0.78),
}
def keep_main(out, min_ratio=0.04):
    """Buang serpihan kecil (kabel, sisa latar): simpan komponen terhubung yang cukup besar."""
    import numpy as np
    from scipy import ndimage
    a = np.array(out.getchannel("A")) > 20
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=6))
    if n < 2: return out
    sizes = ndimage.sum(a, lab, range(1, n+1))
    keep = [i+1 for i, v in enumerate(sizes) if v >= sizes.max()*min_ratio]
    mask = np.isin(lab, keep)
    arr = np.array(out); arr[...,3] = np.where(mask, arr[...,3], 0)
    from PIL import Image as I
    return I.fromarray(arr)
model = os.environ.get("RB_MODEL", "isnet-general-use")
session = new_session(model)
report = {}
for name in TARGET:
    im = Image.open(f"{SRC}/{name}.jpg").convert("RGB")
    if name in CROPS:
        x0,y0,x1,y1 = CROPS[name]
        im = im.crop((int(x0*im.width),int(y0*im.height),int(x1*im.width),int(y1*im.height)))
    out = remove(im, session=session, post_process_mask=True)
    out = keep_main(out)
    bbox = out.getbbox()
    if bbox: out = out.crop(bbox)
    pad = int(max(out.size) * 0.04)
    canvas = Image.new("RGBA", (out.width + pad*2, out.height + pad*2), (0,0,0,0))
    canvas.paste(out, (pad, pad), out)
    canvas.thumbnail((1200, 1200))
    canvas.save(f"{DST}/{name}.webp", "WEBP", quality=88, method=6)
    a = canvas.getchannel("A")
    visible = sum(1 for p in a.getdata() if p > 10) / (a.width * a.height)
    report[name] = round(visible, 2)
    print(name, canvas.size, report[name], flush=True)
json.dump(report, open(f"{DST}/_report.json", "w"), indent=2)
