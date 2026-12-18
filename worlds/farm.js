// 世界规则版「外婆的小院」：所有东西都能自由摆，靠规则判断合不合理
// 先复用现有矢量图，等 Gemini 出图后替换 sprite
(() => {
  const pick = (sid, name) => { const s = SCENES.find(x => x.id === sid); return s.stickers.find(x => x.name === name) || (s.decor || []).find(x => x.name === name); };
  const spr = (sid, name, recolor) => { const d = pick(sid, name); let svg = d.svg; for (const [a, b] of recolor || []) svg = svg.split(a).join(b); return { svg, w: d.w, h: d.h }; };
  const ellipsePoly = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => [+(cx + rx * Math.cos(i / n * Math.PI * 2)).toFixed(1), +(cy + ry * Math.sin(i / n * Math.PI * 2)).toFixed(1)]);
  const R = rng(11);
  const flies = rep(14, () => { const x = Math.round(20 + R() * 320), y = Math.round(220 + R() * 200), d = (R() * 3).toFixed(2);
    return `<g class="firefly" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="7" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="1.5" fill="#fff6b0"/></g>`; });

  // 新画的几样：麻雀两种形态、小方桌、长板凳、茶壶
  const sparrowPerch = { w: 26, h: 22, svg:
    `<path d="M20 12l6 -2l-5 5z" fill="#8b5f40" ${INK}/>
     <ellipse cx="14" cy="13" rx="9" ry="7" fill="#c99368" ${INK}/>
     <path d="M10 10q6 -3 11 3q-6 2 -11 -3z" fill="#8b5f40"/>
     <circle cx="7" cy="8" r="5.4" fill="#a46d47" ${INK}/><circle cx="6" cy="7.4" r="1" fill="#2f2a26"/>
     <path d="M2 8.4l-2.4 1l2.4 .8z" fill="#f2c14e"/><ellipse cx="12" cy="16" rx="5" ry="3" fill="#f3e3c3"/>
     <path d="M12 20v2M16 20v2" stroke="#5b463a" stroke-width="1.2"/>` };
  const sparrowFly = { w: 34, h: 22, svg:
    `<path d="M14 11Q8 -2 2 4Q6 10 14 12zM18 11Q24 -1 32 3Q28 10 18 12z" fill="#8b5f40" ${INK}/>
     <ellipse cx="17" cy="13" rx="9" ry="5.6" fill="#c99368" ${INK}/>
     <path d="M25 13l7 -2l-5 5z" fill="#8b5f40" ${INK}/>
     <circle cx="10" cy="12" r="4.6" fill="#a46d47" ${INK}/><circle cx="9" cy="11.4" r=".9" fill="#2f2a26"/>
     <path d="M5.6 12.4l-2.4 1l2.4 .8z" fill="#f2c14e"/>` };
  const table = { w: 72, h: 40, svg:
    `<path d="M8 6v34M64 6v34M14 6v28M58 6v28" stroke="#8b5f40" stroke-width="3" stroke-linecap="round"/>
     <rect x="0" y="0" width="72" height="8" rx="2" fill="#c99368" ${INK}/>` };
  const bench = { w: 74, h: 24, svg:
    `<path d="M8 6v18M66 6v18" stroke="#8b5f40" stroke-width="4" stroke-linecap="round"/>
     <rect x="0" y="0" width="74" height="7" rx="2" fill="#d39a6a" ${INK}/>` };
  const teapot = { w: 32, h: 22, svg:
    `<path d="M24 12q8 -2 7 -8" fill="none" stroke="#5b463a" stroke-width="3.4" stroke-linecap="round"/>
     <path d="M24 12q8 -2 7 -8" fill="none" stroke="#c8704f" stroke-width="1.8" stroke-linecap="round"/>
     <path d="M3 9q-5 3 0 8" fill="none" stroke="#5b463a" stroke-width="1.8"/>
     <ellipse cx="14" cy="14" rx="12" ry="8" fill="#c8704f" ${INK}/>
     <path d="M7 7h14" stroke="#5b463a" stroke-width="1.2"/><circle cx="14" cy="4.6" r="2.4" fill="#c8704f" ${INK}/>
     <g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"><path d="M31 2q-3 -4 0 -7"/></g>` };
  const duckFloat = (() => { const d = pick('farm', '鸭子'); return { w: 36, h: 28, svg:
    `<g transform="translate(3 0)">${d.svg}</g><ellipse class="ripple" cx="18" cy="26" rx="17" ry="3" fill="none" stroke="#e8fbff" stroke-width="1.4"/>` }; })();

  window.WORLDS = window.WORLDS || [];
  WORLDS.push({
    id: 'farm', title: '外婆的小院', scoreName: '热闹度', doneTitle: '外婆喊你吃饭啦！',
    pages: ['院子', '小动物', '物件'],
    horizon: 296, near: 460, farScale: .62,
    regions: [
      { id: 'sky', medium: 'air', poly: [[0, 0], [360, 0], [360, 250], [0, 250]] },
      { id: 'pond', medium: 'water', poly: ellipsePoly(262, 418, 80, 26) },
      { id: 'yard', medium: 'ground', poly: [[0, 296], [360, 296], [360, 460], [0, 460]] },
    ],
    base: `
      <defs>
        <linearGradient id="fw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f0"/><stop offset="1" stop-color="#fdf0d5"/></linearGradient>
        <linearGradient id="fw-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d5491"/><stop offset=".55" stop-color="#e48f76"/><stop offset="1" stop-color="#f6cf98"/></linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#fw-sky)"/>
      <rect class="night" width="360" height="460" fill="url(#fw-dusk)"/>
      <circle cx="300" cy="64" r="18" fill="#fff6cf"/>
      <path d="M40 52q10 -10 22 -2q8 -8 18 0q10 0 8 8h-52q-4 -6 4 -6z" fill="#fff" opacity=".85"/>
      <path d="M190 34q8 -8 18 -2q8 -6 14 0q8 0 6 6h-42q-2 -4 4 -4z" fill="#fff" opacity=".8"/>
      <path d="M0 226Q60 176 130 206T260 196T360 206V300H0Z" fill="#b6d39a"/>
      <path d="M0 256Q90 220 180 246T360 240V300H0Z" fill="#9cc584"/>
      <rect x="0" y="292" width="360" height="168" fill="#ebd5a4"/>
      <path d="M120 460Q150 380 150 296h40q4 80 -10 164z" fill="#f3e2bb"/>
      <g fill="#d6bb84">${rep(26, i => { const x = (i * 53) % 350 + 5, y = 300 + (i * 37) % 150; return `<circle cx="${x}" cy="${y}" r="1.4"/>`; })}</g>
      <ellipse cx="262" cy="420" rx="84" ry="29" fill="#c7b183"/>
      <ellipse cx="262" cy="418" rx="80" ry="26" fill="#8fc8d8" stroke="#6fa8b8" stroke-width="1.4"/>
      <path d="M210 414q16 -5 32 0M268 426q16 -5 30 0" stroke="#d8f0f6" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M182 404q4 -10 6 0M336 410q4 -10 6 0M20 452q3 -8 6 0M80 440q3 -8 6 0" stroke="#9cc584" stroke-width="1.6" fill="none"/>
      <rect class="tint" width="360" height="460" fill="#f08a5d"/>`,
    fx: `<g class="alive-only">${flies}</g>`,
    // size：1 小 2 中 3 大 4 巨；on：这个形态能放在哪；offers：它能托住什么（局部坐标）
    items: [
      { k: 'house', name: '瓦房', page: 0, size: 4, fp: .42, forms: [{ id: 'base', sprite: spr('farm', '瓦房'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'roof', x0: 34, x1: 186, y: 12 }, { type: 'wall', x0: 14, y0: 66, x1: 206, y1: 168 }] },
      { k: 'tree', name: '柿子树', page: 0, size: 4, fp: .2, forms: [{ id: 'base', sprite: spr('farm', '柿子树'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'perch', x0: 12, x1: 46, y: 58 }, { type: 'perch', x0: 60, x1: 100, y: 38 }, { type: 'perch', x0: 38, x1: 80, y: 96 }] },
      { k: 'pine', name: '松树', page: 0, size: 4, fp: .22, forms: [{ id: 'base', sprite: spr('camp', '松树'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'perch', x0: 10, x1: 44, y: 120 }, { type: 'perch', x0: 60, x1: 96, y: 110 }] },
      { k: 'fence', name: '篱笆', page: 0, size: 3, max: 2, fp: .48, forms: [{ id: 'base', sprite: spr('farm', '篱笆'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'perch', x0: 4, x1: 94, y: 2 }] },
      { k: 'well', name: '水井', page: 0, size: 3, fp: .45, tap: 'plop', forms: [{ id: 'base', sprite: spr('farm', '水井'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'perch', x0: 10, x1: 56, y: -4 }] },
      { k: 'patch', name: '菜地', page: 0, size: 3, flat: true, forms: [{ id: 'base', sprite: spr('farm', '菜地'), anchor: 'bottom', on: ['ground'] }] },
      { k: 'scarecrow', name: '稻草人', page: 0, size: 3, fp: .3, forms: [{ id: 'base', sprite: spr('farm', '稻草人'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'perch', x0: 0, x1: 46, y: 38 }] },
      { k: 'woodpile', name: '柴堆', page: 0, size: 2, fp: .45, forms: [{ id: 'base', sprite: spr('farm', '柴堆'), anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'surface', x0: 10, x1: 42, y: 18, cap: 1 }] },
      { k: 'sunflower', name: '向日葵', page: 0, size: 2, max: 3, fp: .4, forms: [{ id: 'base', sprite: spr('farm', '向日葵'), anchor: 'bottom', on: ['ground'] }] },
      { k: 'table', name: '小方桌', page: 0, size: 2, fp: .45, forms: [{ id: 'base', sprite: table, anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'surface', x0: 3, x1: 69, y: 0, cap: 1 }] },
      { k: 'bench', name: '长板凳', page: 0, size: 2, fp: .45, forms: [{ id: 'base', sprite: bench, anchor: 'bottom', on: ['ground'] }],
        offers: [{ type: 'surface', x0: 3, x1: 71, y: 0, cap: 1 }] },

      { k: 'dog', name: '大黄狗', page: 1, size: 2, fp: .4, tap: 'woof', forms: [
        { id: 'sit', sprite: spr('farm', '大黄狗'), anchor: 'bottom', on: ['ground'], night: 'sleep' },
        { id: 'sleep', sprite: spr('camp', '小狗', [['#fffaf2', '#e2a85c'], ['#d8a873', '#c4863f'], ['#fff6d8', '#5b463a']]), anchor: 'bottom', on: ['ground'], hidden: true }] },
      { k: 'cat', name: '橘猫', page: 1, size: 1, fp: .4, tap: 'meow', forms: [
        { id: 'sit', sprite: spr('tea', '小黑猫', [['#2f2a26', '#f0a65e']]), anchor: 'bottom', on: ['ground', 'surface', 'roof', 'perch'], night: 'sleep' },
        { id: 'sleep', sprite: spr('farm', '晒太阳的猫'), anchor: 'bottom', on: ['ground', 'surface', 'roof', 'perch'], hidden: true }] },
      { k: 'hen', name: '母鸡', page: 1, size: 1, fp: .4, tap: 'cluck', forms: [{ id: 'base', sprite: spr('farm', '母鸡'), anchor: 'bottom', on: ['ground'] }] },
      { k: 'chicks', name: '小鸡', page: 1, size: 1, max: 2, fp: .45, tap: 'cheep', forms: [{ id: 'base', sprite: spr('farm', '小鸡'), anchor: 'bottom', on: ['ground'] }] },
      { k: 'sparrow', name: '麻雀', page: 1, size: 1, max: 3, fp: .4, tap: 'chirp', forms: [
        { id: 'perch', label: '停着', sprite: sparrowPerch, anchor: 'bottom', on: ['perch', 'roof', 'ground', 'surface'] },
        { id: 'fly', label: '飞起来了', sprite: sparrowFly, anchor: 'center', on: ['air'], anim: 'bob' }] },
      { k: 'duck', name: '鸭子', page: 1, size: 1, max: 2, fp: .4, tap: 'quack', forms: [
        { id: 'stand', label: '上岸了', sprite: spr('farm', '鸭子'), anchor: 'bottom', on: ['ground'] },
        { id: 'float', label: '下水了', sprite: duckFloat, anchor: 'bottom', on: ['water'], anim: 'bob' }] },
      { k: 'dragonfly', name: '蜻蜓', page: 1, size: 1, max: 2, forms: [{ id: 'base', sprite: spr('farm', '蜻蜓'), anchor: 'center', on: ['air'] }] },

      { k: 'corn', name: '玉米串', page: 2, size: 1, forms: [{ id: 'base', sprite: spr('farm', '玉米串'), anchor: 'top', on: ['wall'] }] },
      { k: 'chili', name: '辣椒串', page: 2, size: 1, forms: [{ id: 'base', sprite: spr('farm', '辣椒串'), anchor: 'top', on: ['wall'] }] },
      { k: 'couplet', name: '春联', page: 2, size: 1, forms: [{ id: 'base', sprite: spr('farm', '春联'), anchor: 'topleft', on: ['attach'], attach: { to: 'house', lx: 82, ly: 92 } }] },
      { k: 'teapot', name: '茶壶', page: 2, size: 1, fp: .45, tap: 'pour', forms: [{ id: 'base', sprite: teapot, anchor: 'bottom', on: ['surface', 'ground'] }] },
      { k: 'pumpkin', name: '南瓜', page: 2, size: 1, max: 2, fp: .45, forms: [{ id: 'base', sprite: spr('farm', '南瓜'), anchor: 'bottom', on: ['ground', 'surface'] }] },
      { k: 'eggs', name: '鸡蛋篮', page: 2, size: 1, fp: .45, forms: [{ id: 'base', sprite: spr('farm', '鸡蛋篮'), anchor: 'bottom', on: ['ground', 'surface'] }] },
      { k: 'hat', name: '草帽', page: 2, size: 1, fp: .45, forms: [{ id: 'base', sprite: spr('farm', '草帽'), anchor: 'bottom', on: ['ground', 'surface'] }] },
      { k: 'rack', name: '晒匾', page: 2, size: 2, fp: .45, forms: [{ id: 'base', sprite: spr('farm', '晒匾'), anchor: 'bottom', on: ['ground'] }] },
      { k: 'kite', name: '风筝', page: 2, size: 1, tap: 'whoosh', forms: [{ id: 'base', sprite: spr('farm', '风筝'), anchor: 'center', on: ['air'] }] },
    ],
    // 软规则：满足加分；a 是规则查询工具
    rules: [
      { ok: '柿子树上停着鸟', no: '让麻雀停到柿子树上', test: a => a.some('sparrow', o => a.parentK(o) === 'tree') },
      { ok: '大黄狗守在家门口', no: '把狗放到房门前', test: a => { const d = a.get('dog'), h = a.get('house'); return !!(d && h && !d.parent && Math.abs(d.ax - (h.box.x + h.box.w * .5)) < 50 * h.s && d.ay > h.ay && d.ay - h.ay < 70); } },
      { ok: '小鸡跟着母鸡', no: '小鸡要待在母鸡身边', test: a => { const h = a.get('hen'); return !!h && a.some('chicks', c => Math.hypot(c.ax - h.ax, c.ay - h.ay) < 70); } },
      { ok: '鸭子在池塘里游', no: '把鸭子放进池塘', test: a => a.some('duck', o => o.form === 'float') },
      { ok: '茶壶摆在桌上', no: '茶壶放到小方桌上', test: a => a.some('teapot', o => a.parentK(o) === 'table') },
      { ok: '猫找了个高处待着', no: '猫喜欢待在屋顶、柴堆或桌子上', test: a => a.some('cat', o => !!o.parent) },
      { ok: '屋檐下挂着玉米和辣椒', no: '玉米和辣椒挂到房子墙上', test: a => a.some('corn', o => a.parentK(o) === 'house') && a.some('chili', o => a.parentK(o) === 'house') },
      { ok: '稻草人守着菜地', no: '稻草人要站在菜地里', test: a => { const p = a.get('patch'); return !!p && a.some('scarecrow', s => s.ax > p.box.x && s.ax < p.box.x + p.box.w && s.ay > p.box.y && s.ay < p.box.y + p.box.h + 6); } },
      { ok: '柿子树挨着房子', no: '树种在房子旁边，夏天有阴凉', test: a => { const t = a.get('tree'), h = a.get('house'); return !!(t && h && Math.abs(t.ax - h.ax) < 170 && Math.abs(t.ay - h.ay) < 60); } },
      { ok: '天上有东西在飞', no: '放只风筝或让麻雀飞起来', test: a => a.has('kite') || a.has('dragonfly') || a.some('sparrow', o => o.form === 'fly') },
      { ok: '门上贴了春联', no: '给房门贴上春联', test: a => a.has('couplet') },
      { ok: '南瓜堆在墙根', no: '南瓜放在房子前面的墙根下', test: a => { const h = a.get('house'); return !!h && a.some('pumpkin', p => !p.parent && p.ay > h.ay && p.ay - h.ay < 48 && p.ax > h.box.x && p.ax < h.box.x + h.box.w); } },
    ],
    minItems: 8,
    demo: [['house', 150, 250], ['tree', 300, 200], ['fence', 40, 300], ['patch', 70, 360], ['scarecrow', 90, 330], ['well', 40, 400],
      ['table', 255, 345], ['teapot', 255, 325], ['dog', 150, 330], ['hen', 120, 420], ['chicks', 150, 440], ['corn', 85, 245], ['chili', 215, 245],
      ['couplet', 150, 250], ['sparrow', 300, 160], ['sparrow', 60, 120], ['duck', 250, 410], ['cat', 150, 200], ['kite', 300, 60], ['pumpkin', 210, 330], ['sunflower', 335, 380]],
  });
})();
