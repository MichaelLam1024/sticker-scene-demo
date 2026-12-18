"""把 Gemini 出的贴纸图集切成单张透明 PNG。

用法：python3 -I cut_sheet.py <图集路径> <输出文件夹> <前缀> [合并半径像素]
- 背景色取图片四边像素的中位数（要求是纯色背景，推荐品红 #FF00FF）
- 按和背景色的颜色距离抠图，半透明边缘去掉背景色溢出
- 相距很近的碎块（比如三只小鸡）合并成一件
- 按网格顺序（先行后列）编号，另外输出一张带编号的总览图 <前缀>_preview.png
- 打印每件的编号、尺寸，同时写出 <前缀>.json
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage


def main():
    src, out_dir, prefix = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
    merge = int(sys.argv[4]) if len(sys.argv) > 4 else 14
    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert('RGB')
    a = np.asarray(img).astype(np.float32)
    h, w, _ = a.shape
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    t0, t1 = 40.0, 110.0                      # 小于 t0 完全透明，大于 t1 完全不透明
    alpha = np.clip((dist - t0) / (t1 - t0), 0, 1)
    # 去掉半透明边缘里混进来的背景色
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None]) * bg) / safe, 0, 255)
    solid = alpha > .5
    solid = ndimage.binary_opening(solid, iterations=1)
    grown = ndimage.binary_dilation(solid, iterations=merge)
    labels, n = ndimage.label(grown)
    items = []
    for i, sl in enumerate(ndimage.find_objects(labels), start=1):
        region = (labels[sl] == i) & solid[sl]
        if region.sum() < 0.002 * h * w:
            continue
        ys, xs = np.nonzero(region)
        y0, y1 = sl[0].start + ys.min(), sl[0].start + ys.max() + 1
        x0, x1 = sl[1].start + xs.min(), sl[1].start + xs.max() + 1
        items.append((y0, y1, x0, x1, i))
    # 按行分组再按列排序：同一行的判断用物件高度的一半做容差
    items.sort(key=lambda t: (t[0] + t[1]) / 2)
    rows, cur = [], []
    for it in items:
        cy = (it[0] + it[1]) / 2
        if cur and cy - np.mean([(c[0] + c[1]) / 2 for c in cur]) > 0.5 * np.mean([c[1] - c[0] for c in cur]):
            rows.append(cur); cur = []
        cur.append(it)
    if cur:
        rows.append(cur)
    ordered = [it for row in rows for it in sorted(row, key=lambda t: t[2])]
    pad = 4
    meta = []
    preview = img.copy()
    draw = ImageDraw.Draw(preview)
    for idx, (y0, y1, x0, x1, lab) in enumerate(ordered, start=1):
        Y0, Y1, X0, X1 = max(0, y0 - pad), min(h, y1 + pad), max(0, x0 - pad), min(w, x1 + pad)
        mask = (labels[Y0:Y1, X0:X1] == lab)
        al = (alpha[Y0:Y1, X0:X1] * mask * 255).astype(np.uint8)
        rgba = np.dstack([rgb[Y0:Y1, X0:X1].astype(np.uint8), al])
        name = f'{prefix}_{idx:02d}.png'
        Image.fromarray(rgba, 'RGBA').save(out_dir / name)
        meta.append({'i': idx, 'file': name, 'w': int(X1 - X0), 'h': int(Y1 - Y0), 'x': int(X0), 'y': int(Y0)})
        draw.rectangle([X0, Y0, X1, Y1], outline=(0, 0, 0), width=3)
        draw.rectangle([X0, Y0, X0 + 46, Y0 + 30], fill=(0, 0, 0))
        draw.text((X0 + 8, Y0 + 6), str(idx), fill=(255, 255, 255))
    preview.save(out_dir / f'{prefix}_preview.png')
    (out_dir / f'{prefix}.json').write_text(json.dumps({'bg': [round(float(c)) for c in bg], 'items': meta}, ensure_ascii=False, indent=1))
    print('背景色', [round(float(c)) for c in bg], '共', len(meta), '件')
    for m in meta:
        print(m['i'], m['file'], f"{m['w']}x{m['h']}")


if __name__ == '__main__':
    main()
