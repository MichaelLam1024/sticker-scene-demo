"""把 art/<场景>/ 里的图片打包成一个 JS 文件（data URL）。

这样页面从本地直接打开时，生成分享图也不会因为跨域被浏览器拦下。
用法：python3 -P -E make_bundle.py <art 场景目录>
输出：<目录>/bundle.js，内容是 ART['art/<场景>/<文件名>'] = 'data:...'
"""
import base64
import sys
from pathlib import Path

d = Path(sys.argv[1])
scene = d.name
lines = ['// 自动生成：tools/make_bundle.py。不要手改。', 'window.ART = window.ART || {};']
total = 0
for f in sorted(d.iterdir()):
    mime = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg'}.get(f.suffix.lower())
    if not mime:
        continue
    data = base64.b64encode(f.read_bytes()).decode()
    total += len(data)
    lines.append(f"ART['art/{scene}/{f.name}'] = 'data:{mime};base64,{data}';")
(d / 'bundle.js').write_text('\n'.join(lines) + '\n')
print('打包', len(lines) - 2, '张图，', round(total / 1024 / 1024, 2), 'MB')
