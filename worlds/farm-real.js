// 「外婆的小院」新画风版：底图和贴纸都来自 Gemini（2026-12-18 用户在 SunBrowser 里生成），
// 程序切图后放在 art/farm/。sprite 的 w/h 是场景里的尺寸（近处、缩放为 1 时）。
// pin：贴纸图里贴着承托面的那一点（宽、高的比例）；offers 的坐标单位同 w/h。
(() => {
  const SRC = p => (window.ART && ART[p]) || p;   // 优先用打包好的 data URL
  const A = (name, w, h, extra) => ({ img: SRC(`art/farm/${name}.png`), w, h, ...(extra || {}) });
  const ellipsePoly = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [+(cx + rx * Math.cos(i / n * Math.PI * 2)).toFixed(1), +(cy + ry * Math.sin(i / n * Math.PI * 2)).toFixed(1)]);
  const R = rng(19);
  const flies = rep(16, () => { const x = Math.round(20 + R() * 320), y = Math.round(240 + R() * 220), d = (R() * 3).toFixed(2);
    return `<g class="firefly" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="7" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="1.5" fill="#fff6b0"/></g>`; });
  const stars = rep(26, () => `<circle class="twinkle" cx="${Math.round(R() * 360)}" cy="${Math.round(R() * 170)}" r="${(0.6 + R()).toFixed(1)}" fill="#fff6d8"/>`);
  const duckFloat = { ...A('duck', 42, 31.9), svg: `<ellipse class="ripple" cx="21" cy="26" rx="20" ry="3.4" fill="none" stroke="#f2fbff" stroke-width="1.4"/>` };

  window.WORLDS = window.WORLDS || [];
  WORLDS.push({
    id: 'farm2', title: '外婆的小院', scoreName: '热闹度', doneTitle: '外婆喊你吃饭啦！', h: 480,
    pages: ['院子', '小动物', '物件'],
    horizon: 220, near: 480, farScale: .5,
    regions: [
      { id: 'sky', medium: 'air', poly: [[0, 0], [360, 0], [360, 205], [0, 205]] },
      { id: 'pond', medium: 'water', poly: ellipsePoly(92, 342, 68, 20) },
      { id: 'yard', medium: 'ground', poly: [[0, 226], [360, 226], [360, 480], [0, 480]] },
    ],
    base: `
      <defs>
        <radialGradient id="fr-pond" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#d6eff3"/><stop offset=".6" stop-color="#a9d3df"/><stop offset="1" stop-color="#86b9c9"/></radialGradient>
        <linearGradient id="fr-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3a7a"/><stop offset=".45" stop-color="#8a5e86"/><stop offset="1" stop-color="#d99a72"/></linearGradient>
      </defs>
      <image href="${SRC('art/farm/bg.jpg')}" width="360" height="480" preserveAspectRatio="none"/>
      <ellipse cx="92" cy="345" rx="76" ry="25" fill="#a88f68" opacity=".45"/>
      <ellipse cx="92" cy="342" rx="72" ry="22" fill="url(#fr-pond)"/>
      <path d="M40 338q16 -5 32 0M96 348q18 -5 34 0M64 352q10 -3 20 0" stroke="#f4fbfd" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M22 344q2 -9 5 0M27 344q3 -11 6 0M156 340q2 -8 5 0M150 342q3 -10 5 0M120 362q2 -7 4 0" stroke="#7da35f" stroke-width="1.6" fill="none"/>
      <rect class="night" width="360" height="480" fill="url(#fr-dusk)" fill-opacity=".72" style="mix-blend-mode:multiply"/>
      <g class="alive-only">${stars}<path d="M300 40a13 13 0 1 0 13 17a10 10 0 1 1 -13 -17z" fill="#ffeeb8"/></g>`,
    nightTop: `<rect class="night" width="360" height="480" fill="#4b4a8c" fill-opacity=".34" style="mix-blend-mode:multiply"/>`,
    fx: `<g class="alive-only">${flies}</g>`,
    items: [
      { k: 'house', name: '瓦房', page: 0, size: 4, fp: .4, glows: [[.26, .39, 30], [.76, .38, 30], [.55, .55, 20]],
        forms: [{ id: 'base', sprite: A('house', 190, 151.9), pin: [.5, .95], on: ['ground'] }],
        offers: [{ type: 'roof', x0: 57, x1: 148, y: 15 }, { type: 'wall', x0: 23, y0: 73, x1: 175, y1: 129 }] },
      { k: 'tree', name: '柿子树', page: 0, size: 4, fp: .18,
        forms: [{ id: 'base', sprite: A('tree', 200, 210.4), pin: [.5, .96], on: ['ground'] }],
        offers: [{ type: 'perch', x0: 60, x1: 124, y: 46 }, { type: 'perch', x0: 20, x1: 80, y: 84 }, { type: 'perch', x0: 124, x1: 180, y: 84 }] },
      { k: 'pine', name: '松树', page: 0, size: 4, max: 2, fp: .2,
        forms: [{ id: 'base', sprite: A('pine', 190, 200.4), pin: [.47, .96], on: ['ground'] }],
        offers: [{ type: 'perch', x0: 72, x1: 118, y: 12 }, { type: 'perch', x0: 19, x1: 76, y: 56 }, { type: 'perch', x0: 118, x1: 171, y: 60 }, { type: 'perch', x0: 15, x1: 61, y: 100 }, { type: 'perch', x0: 125, x1: 175, y: 100 }] },
      { k: 'fence', name: '竹篱笆', page: 0, size: 3, max: 3, fp: .45,
        forms: [{ id: 'base', sprite: A('fence', 100, 69.5), pin: [.5, .94], on: ['ground'] }],
        offers: [{ type: 'perch', x0: 10, x1: 90, y: 5 }] },
      { k: 'well', name: '水井', page: 0, size: 3, fp: .42, tap: 'plop',
        forms: [{ id: 'base', sprite: A('well', 90, 83.8), pin: [.45, .95], on: ['ground'] }],
        offers: [{ type: 'perch', x0: 5, x1: 72, y: 6 }, { type: 'surface', x0: 20, x1: 63, y: 39, cap: 1 }] },
      { k: 'table', name: '小方桌', page: 0, size: 2, fp: .42,
        forms: [{ id: 'base', sprite: A('table', 72, 49.8), pin: [.5, .95], on: ['ground'] }],
        offers: [{ type: 'surface', x0: 9, x1: 62, y: 12, cap: 1 }] },

      { k: 'dog', name: '大黄狗', page: 1, size: 2, fp: .4, tap: 'woof', forms: [
        { id: 'sit', sprite: A('dog_sit', 52, 61.5), pin: [.45, .95], on: ['ground'], night: 'sleep' },
        { id: 'sleep', sprite: A('dog_sleep', 70, 45.3), pin: [.5, .92], on: ['ground'], hidden: true }] },
      { k: 'cat', name: '橘猫', page: 1, size: 1, fp: .4, tap: 'meow', forms: [
        { id: 'sit', sprite: A('cat_sit', 36, 49), pin: [.45, .95], on: ['ground', 'surface', 'roof', 'perch'], night: 'sleep' },
        { id: 'sleep', sprite: A('cat_sleep', 50, 31.5), pin: [.5, .92], on: ['ground', 'surface', 'roof', 'perch'], hidden: true }] },
      { k: 'hen', name: '母鸡', page: 1, size: 1, fp: .4, tap: 'cluck', forms: [{ id: 'base', sprite: A('hen', 42, 53.4), pin: [.5, .95], on: ['ground'] }] },
      { k: 'chicks', name: '小鸡', page: 1, size: 1, max: 2, fp: .45, tap: 'cheep', forms: [{ id: 'base', sprite: A('chicks', 54, 36.9), pin: [.5, .93], on: ['ground'] }] },
      { k: 'sparrow', name: '麻雀', page: 1, size: 1, max: 3, fp: .4, tap: 'chirp', forms: [
        { id: 'perch', label: '停下来了', sprite: A('sparrow_perch', 30, 26.1), pin: [.4, .93], on: ['perch', 'roof', 'ground', 'surface'] },
        { id: 'fly', label: '飞起来了', sprite: A('sparrow_fly', 36, 36.6), anchor: 'center', on: ['air'], anim: 'bob' }] },
      { k: 'duck', name: '鸭子', page: 1, size: 1, max: 2, fp: .4, tap: 'quack', forms: [
        { id: 'stand', label: '上岸了', sprite: A('duck', 42, 31.9), pin: [.5, .94], on: ['ground'] },
        { id: 'float', label: '下水了', sprite: duckFloat, pin: [.5, .78], on: ['water'], anim: 'bob' }] },

      { k: 'teapot', name: '茶壶', page: 2, size: 1, fp: .45, tap: 'pour', forms: [{ id: 'base', sprite: A('teapot', 42, 31), pin: [.5, .9], on: ['surface', 'ground'] }] },
      { k: 'eggs', name: '鸡蛋篮', page: 2, size: 1, fp: .45, forms: [{ id: 'base', sprite: A('eggs', 38, 27.7), pin: [.5, .93], on: ['ground', 'surface'] }] },
      { k: 'pumpkin', name: '南瓜', page: 2, size: 1, max: 2, fp: .45, forms: [{ id: 'base', sprite: A('pumpkin', 48, 37.7), pin: [.5, .94], on: ['ground', 'surface'] }] },
    ],
    rules: [
      { ok: '柿子树上停着麻雀', no: '让麻雀停到柿子树上', test: a => a.some('sparrow', o => a.parentK(o) === 'tree') },
      { ok: '大黄狗守在家门口', no: '把狗放到房门前', test: a => { const d = a.get('dog'), h = a.get('house'); if (!d || !h || d.parent) return false; const door = h.box.x + (h.flip ? .45 : .55) * h.box.w; return Math.abs(d.ax - door) < 45 * h.s && d.ay > h.ay && d.ay - h.ay < 60; } },
      { ok: '小鸡跟着母鸡', no: '小鸡要待在母鸡身边', test: a => { const h = a.get('hen'); return !!h && a.some('chicks', c => Math.hypot(c.ax - h.ax, c.ay - h.ay) < 70); } },
      { ok: '鸭子在池塘里游', no: '把鸭子放进池塘', test: a => a.some('duck', o => o.form === 'float') },
      { ok: '茶壶摆在桌上', no: '茶壶放到小方桌上', test: a => a.some('teapot', o => a.parentK(o) === 'table') },
      { ok: '猫找了个高处待着', no: '猫喜欢待在屋顶、井栏或桌子上', test: a => a.some('cat', o => !!o.parent) },
      { ok: '柿子树挨着房子', no: '树种在房子旁边，夏天有阴凉', test: a => { const t = a.get('tree'), h = a.get('house'); return !!(t && h && Math.abs(t.ax - h.ax) < 170 && Math.abs(t.ay - h.ay) < 70); } },
      { ok: '天上有麻雀在飞', no: '让一只麻雀飞起来', test: a => a.some('sparrow', o => o.form === 'fly') },
      { ok: '南瓜堆在墙根', no: '南瓜放在房子前面的墙根下', test: a => { const h = a.get('house'); return !!h && a.some('pumpkin', p => !p.parent && p.ay > h.ay && p.ay - h.ay < 48 && p.ax > h.box.x && p.ax < h.box.x + h.box.w); } },
      { ok: '鸡蛋篮挨着母鸡', no: '鸡蛋篮放在母鸡旁边', test: a => { const h = a.get('hen'), e = a.get('eggs'); return !!(h && e && Math.hypot(e.ax - h.ax, e.ay - h.ay) < 80); } },
      { ok: '松树在远处当背景', no: '松树种得比房子更远', test: a => { const p = a.get('pine'), h = a.get('house'); return !!(p && h && p.ay < h.ay); } },
      { ok: '水井离房子不远', no: '水井放在房子附近', test: a => { const w = a.get('well'), h = a.get('house'); return !!(w && h && Math.abs(w.ax - h.ax) < 160 && Math.abs(w.ay - h.ay) < 90); } },
    ],
    minItems: 8,
    levels: [
      { name: '小院的早晨', outline: 3, plan: 'demo' },
      { name: '秋收时节', outline: 4, plan: [['pine', 322, 162], ['house', 115, 222], ['tree', 228, 238], ['fence', 312, 300], ['well', 300, 392], ['table', 218, 362],
        ['eggs', 218, 338], ['pumpkin', 160, 270], ['pumpkin', 82, 278], ['dog', 122, 292], ['cat', 298, 360], ['sparrow', 322, 112], ['sparrow', 312, 280], ['sparrow', 170, 90],
        ['hen', 205, 430], ['chicks', 160, 452], ['duck', 92, 335], ['duck', 60, 400]] },
    ],
    demo: [['pine', 300, 175], ['house', 165, 215], ['tree', 55, 200], ['fence', 300, 270], ['well', 300, 360], ['table', 215, 335], ['teapot', 210, 312],
      ['dog', 185, 282], ['pumpkin', 110, 262], ['hen', 250, 425], ['chicks', 205, 448], ['eggs', 300, 440], ['sparrow', 55, 150], ['sparrow', 200, 80],
      ['cat', 165, 158], ['duck', 92, 335]],
  });
})();
