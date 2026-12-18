// 世界规则引擎（第 2 版）
// 关卡：按规定位置摆，部分轮廓提示 + 参考图 + 提示按钮；通关第 1 关解锁自由摆放
// 自由摆放：场景划区域，物品声明"需要/提供"，生物自动换形态；前后靠纵深，远处缩小
// 点一下摆好的东西：翻面 / 收起（连同放在它上面的东西）；分享：生成带标题的图片
const NS = 'http://www.w3.org/2000/svg';
const $ = s => document.querySelector(s);
const W = (() => { const id = new URLSearchParams(location.search).get('w'); return WORLDS.find(x => x.id === id) || WORLDS[0]; })();
const KEY = 'zj-world-v2-' + W.id;
const H = W.h || 460;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function g(cls, html) { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); if (html != null) e.innerHTML = html; return e; }
const itemOf = k => W.items.find(i => i.k === k);
const formOf = (it, id) => it.forms.find(f => f.id === id) || it.forms[0];
const firstForm = it => it.forms.find(f => !f.hidden);
const PLACE_WORD = { ground: '地上', water: '水里', air: '天上', surface: '桌面这类平面', perch: '树枝、栏杆上', roof: '屋顶', wall: '墙上', attach: '门上' };
const placesText = it => [...new Set(it.forms.filter(f => !f.hidden).flatMap(f => f.on).map(p => PLACE_WORD[p] || p))].join('、');

let state = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })() || {};
state = Object.assign({ free: [], wishes: null, best: 0, lv: {}, mode: W.levels ? 'level' : 'free', level: 0 }, state);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
const lvState = i => state.lv[i] || (state.lv[i] = { placed: [], revealed: [], hints: 0, done: false });
let mode = 'free', levelIdx = 0, objs = state.free, alive = false, page = 0, dragging = null, lastMet = new Set(), wishDone = false, showRef = false, refBig = false, pendingTap = null;
const scene = $('#scene'), sheet = $('#sheet'), tabsEl = $('#tabs'), dragEl = $('#drag'), toolsEl = $('#tools');

/* ================= 几何 ================= */
const persp = y => W.farScale + (1 - W.farScale) * clamp((y - W.horizon) / (W.near - W.horizon), 0, 1);
function inPoly([x, y], poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
function snapToRegion(p, poly) {
  if (inPoly(p, poly)) return { p, d: 0 };
  let best = null, bd = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [bx, by] = poly[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = clamp(((p[0] - ax) * dx + (p[1] - ay) * dy) / L, 0, 1), q = [ax + t * dx, ay + t * dy], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = q; }
  }
  const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length, cy = poly.reduce((s, q) => s + q[1], 0) / poly.length, k = Math.hypot(cx - best[0], cy - best[1]) || 1;
  return { p: [best[0] + (cx - best[0]) / k * 1.5, best[1] + (cy - best[1]) / k * 1.5], d: bd };
}
const inter = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > 0 && h > 0 ? w * h : 0; };
const PIN = { bottom: [.5, 1], top: [.5, 0], center: [.5, .5], topleft: [0, 0] };
const pinOf = f => f.pin || PIN[f.anchor || 'bottom'];
function anchorFrom(P, f, s) { const [px, py] = pinOf(f); return [P.x + (px - .5) * f.sprite.w * s, P.y + (py - .5) * f.sprite.h * s]; }

/* ================= 放进世界：位置、缩放、朝向、前后 ================= */
function resolveAll(list, night) {
  const map = new Map(list.map(o => [o.id, o])), memo = new Map();
  const res = o => {
    if (memo.has(o.id)) return memo.get(o.id);
    const it = itemOf(o.k); let f = formOf(it, o.form);
    if (night && f.night) f = formOf(it, f.night);
    const fw = f.sprite.w, fh = f.sprite.h;
    let s, flip, ax, ay, depth;
    const p = o.parent && map.get(o.parent) ? res(map.get(o.parent)) : null;
    if (p) {
      s = p.s; flip = p.flip !== !!o.flip;
      const pw = p.f.sprite.w;
      const lx = f.anchor === 'topleft' ? (p.flip ? pw - o.lx - fw : o.lx) : (p.flip ? pw - o.lx : o.lx);
      ax = p.box.x + lx * p.s; ay = p.box.y + o.ly * p.s;
      depth = p.depth + .01 + o.ly / 1e5;
    } else {
      ax = o.ax; ay = o.ay; s = o.sup === 'air' ? 1 : persp(ay); flip = !!o.flip;
      depth = o.sup === 'air' ? 1e4 + ay : ay;
    }
    const w = fw * s, h = fh * s, [px, py] = pinOf(f);
    const x = ax - w * (flip && f.anchor !== 'topleft' ? 1 - px : px), y = ay - h * py;
    if (it.flat && !p) depth = y;
    const r = { o, it, f, s, flip, ax, ay, box: { x, y, w, h }, depth };
    memo.set(o.id, r); return r;
  };
  return list.map(res);
}
function offersOf(r) {
  const pw = r.f.sprite.w;
  return (r.it.offers || []).map((of, idx) => {
    let x0 = of.x0, x1 = of.x1; if (r.flip) [x0, x1] = [pw - of.x1, pw - of.x0];
    const base = { type: of.type, cap: of.cap, idx, owner: r, X0: r.box.x + x0 * r.s, X1: r.box.x + x1 * r.s };
    return of.type === 'wall' ? Object.assign(base, { Y0: r.box.y + of.y0 * r.s, Y1: r.box.y + of.y1 * r.s }) : Object.assign(base, { Y: r.box.y + of.y * r.s });
  });
}
const descendants = (o, list) => { const out = []; const walk = p => list.filter(c => c.parent === p.id).forEach(c => { out.push(c); walk(c); }); walk(o); return out; };

/* ================= 自由摆放：找落点（需要 × 提供 × 体量 × 占位） ================= */
const CAP = { surface: 1, roof: 2, perch: 1, wall: 1 };
function solve(it, P, exclude, prefer) {
  const list = objs.filter(o => !exclude.has(o.id)), all = resolveAll(list, false), cands = [];
  for (const f of it.forms) {
    if (f.hidden) continue;
    for (const on of f.on) {
      if (on === 'ground' || on === 'water' || on === 'air') {
        if (on === 'water' && it.size > 2) continue;
        const A = anchorFrom(P, f, on === 'air' ? 1 : persp(P.y));
        for (const rg of W.regions.filter(r => r.medium === on)) {
          const sn = snapToRegion(A, rg.poly); if (sn.d > 28) continue;
          if (on === 'ground' && W.regions.some(w => w.medium === 'water' && inPoly(sn.p, w.poly))) continue;
          cands.push({ f, sup: on, ax: sn.p[0], ay: sn.p[1], dist: sn.d });
        }
      } else if (on === 'attach') {
        const par = all.find(r => r.o.k === f.attach.to); if (!par) continue;
        const pw = par.f.sprite.w, lxm = par.flip ? pw - f.attach.lx - f.sprite.w : f.attach.lx;
        const cx = par.box.x + (lxm + f.sprite.w / 2) * par.s, cy = par.box.y + (f.attach.ly + f.sprite.h / 2) * par.s, d = Math.hypot(cx - P.x, cy - P.y);
        if (d < 90) cands.push({ f, sup: 'attach', parent: par.o.id, lx: f.attach.lx, ly: f.attach.ly, dist: d * .3 });
      } else {
        for (const r of all) for (const of of offersOf(r)) {
          if (of.type !== on || it.size > (of.cap || CAP[on] || 1)) continue;
          const A = anchorFrom(P, f, r.s);
          if (on === 'wall') {
            if (A[0] < of.X0 - 12 || A[0] > of.X1 + 12 || A[1] < of.Y0 - 12 || A[1] > of.Y1 + 12) continue;
            const hw = f.sprite.w * r.s / 2, wax = clamp(A[0], of.X0 + hw, of.X1 - hw), way = clamp(A[1], of.Y0, of.Y1 - f.sprite.h * r.s * .5);
            cands.push({ f, sup: on, parent: r.o.id, offer: of.idx, wax, way, pr: r, dist: Math.hypot(wax - A[0], way - A[1]) - 6 });
          } else {
            if (A[0] < of.X0 - 12 || A[0] > of.X1 + 12 || Math.abs(A[1] - of.Y) > 26) continue;
            const wax = clamp(A[0], of.X0 + 2, of.X1 - 2);
            cands.push({ f, sup: on, parent: r.o.id, offer: of.idx, wax, way: of.Y, pr: r, dist: Math.abs(A[1] - of.Y) + Math.abs(wax - A[0]) - 10 });
          }
        }
      }
    }
  }
  if (prefer) cands.forEach(c => { if (c.f.id !== prefer) c.dist += 6; });
  cands.sort((a, b) => a.dist - b.dist);
  for (const c of cands) {
    const o = { k: it.k, form: c.f.id, sup: c.sup };
    if (c.parent) {
      o.parent = c.parent; o.offer = c.offer;
      if (c.sup === 'attach') { o.lx = c.lx; o.ly = c.ly; }
      else { let lx = (c.wax - c.pr.box.x) / c.pr.s; if (c.pr.flip) lx = c.pr.f.sprite.w - lx; o.lx = lx; o.ly = (c.way - c.pr.box.y) / c.pr.s; }
    } else { o.ax = c.ax; o.ay = c.ay; }
    if (!conflicts(o, it, list)) return o;
  }
  return null;
}
function conflicts(o, it, list) {
  const rr = resolveAll(list.concat([Object.assign({}, o, { id: '__c' })]), false), me = rr[rr.length - 1];
  for (const r of rr.slice(0, -1)) {
    if (!o.parent && !r.o.parent && o.sup === r.o.sup && (o.sup === 'ground' || o.sup === 'water')) {
      if (!!it.flat !== !!r.it.flat) continue;
      if (it.flat) { if (inter(me.box, r.box) > .3 * Math.min(me.box.w * me.box.h, r.box.w * r.box.h)) return true; continue; }
      const rx = me.box.w * (it.fp || .4) + r.box.w * (r.it.fp || .4), ry = 10 + 4 * (me.s + r.s);
      const dx = (me.ax - r.ax) / rx, dy = (me.ay - r.ay) / ry;
      if (dx * dx + dy * dy < 1) return true;
    } else if (o.parent && r.o.parent === o.parent && r.o.offer === o.offer && r.o.sup === o.sup) {
      const ov = Math.min(me.box.x + me.box.w, r.box.x + r.box.w) - Math.max(me.box.x, r.box.x);
      if (ov > .5 * Math.min(me.box.w, r.box.w)) return true;
    }
  }
  return false;
}

/* ================= 关卡：目标摆法由规则算出（同一套素材，换个摆法就是新关卡） ================= */
const targetCache = {};
window.__fails = [];
function targetsOf(i) {
  if (targetCache[i]) return targetCache[i];
  const L = W.levels[i], plan = L.plan === 'demo' ? W.demo : L.plan, saved = objs, out = [];
  objs = [];
  plan.forEach(([k, x, y], j) => {
    const sol = solve(itemOf(k), { x, y }, new Set(), null);
    if (!sol) { window.__fails.push(`第${i + 1}关:${itemOf(k).name}`); return; }
    const o = Object.assign({ id: `L${i}t${j}`, flip: false }, sol); objs.push(o); out.push(o);
  });
  objs = saved;
  return (targetCache[i] = out);
}
const curTargets = () => targetsOf(levelIdx);
const outlineShown = t => { const L = W.levels[levelIdx]; return itemOf(t.k).size >= (L.outline || 3) || lvState(levelIdx).revealed.includes(t.id); };

/* ================= 画 ================= */
function spriteHTML(f) { return (f.sprite.img ? `<image href="${f.sprite.img}" width="${f.sprite.w}" height="${f.sprite.h}" preserveAspectRatio="none"/>` : '') + (f.sprite.svg || ''); }
function objNode(r, isNew) {
  const e = g('obj'); e.dataset.id = r.o.id;
  e.setAttribute('transform', `translate(${r.box.x.toFixed(2)} ${r.box.y.toFixed(2)}) scale(${r.s.toFixed(4)})`);
  const sw = r.f.sprite.w, sh = r.f.sprite.h;
  if (!r.o.parent && (r.o.sup === 'ground' || r.o.sup === 'water') && !r.it.flat) e.append(g(null, `<ellipse cx="${sw / 2}" cy="${sh - 1}" rx="${sw * .32}" ry="3.4" fill="#5b3b20" opacity=".15"/>`));
  if (sw * sh < 3200) e.append(g(null, `<rect class="hit" x="-5" y="-5" width="${sw + 10}" height="${sh + 10}"/>`));
  const inner = g('inner' + (isNew ? ' pop' : '') + (r.f.anim ? ' ' + r.f.anim : '')); inner.setAttribute('filter', 'url(#ps)');
  const art = g(null, spriteHTML(r.f)); if (r.flip) art.setAttribute('transform', `translate(${sw} 0) scale(-1 1)`);
  inner.append(art); e.append(inner);
  return e;
}
const sceneMarkup = () => `<g class="base">${W.base}</g><g class="ghosts"></g><g class="objs"></g><g class="nighttop">${W.nightTop || ''}</g><g class="glows"></g><g class="fx">${W.fx || ''}</g><g class="preview"></g><g class="spark"></g>`;
function drawList(svg, list, night, newId) {
  const boxEl = svg.querySelector('.objs'); boxEl.innerHTML = '';
  const rr = resolveAll(list, night).sort((a, b) => a.depth - b.depth);
  rr.forEach(r => boxEl.append(objNode(r, r.o.id === newId)));
  const gl = svg.querySelector('.glows'); gl.innerHTML = '';
  for (const r of rr) for (const [gx, gy, gr] of (r.f.glows || r.it.glows || [])) {
    const x = r.box.x + (r.flip ? 1 - gx : gx) * r.box.w, y = r.box.y + gy * r.box.h;
    gl.append(g('alive-only', `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(gr * r.s).toFixed(1)}" fill="url(#glow)"/>`));
  }
}
function drawGhosts() {
  const gh = scene.querySelector('.ghosts'); gh.innerHTML = '';
  if (mode !== 'level' || alive) return;
  const placed = new Set(objs.map(o => o.id)), T = curTargets(), all = resolveAll(T, false);
  for (const r of all.sort((a, b) => a.depth - b.depth)) {
    const t = r.o;
    if (placed.has(t.id) || (t.parent && !placed.has(t.parent)) || !outlineShown(t)) continue;
    const e = g('ghost'); e.dataset.id = t.id;
    e.setAttribute('transform', `translate(${r.box.x} ${r.box.y}) scale(${r.s})`);
    const art = g(null, spriteHTML(r.f)); art.setAttribute('filter', 'url(#ghost)'); if (r.flip) art.setAttribute('transform', `translate(${r.f.sprite.w} 0) scale(-1 1)`);
    art.querySelectorAll('.alive-only').forEach(x => x.remove());
    e.append(art); gh.append(e);
  }
}
function render(newId) { drawList(scene, objs, alive, newId); drawGhosts(); }
function buildScene() {
  scene.setAttribute('viewBox', `0 0 360 ${H}`);
  scene.innerHTML = sceneMarkup();
  scene.classList.toggle('alive', alive);
  render();
}
function renderRef() {
  const el = $('#ref'); el.hidden = !(showRef && mode === 'level'); el.classList.toggle('big', refBig);
  if (el.hidden) return;
  const svg = el.querySelector('svg'); svg.setAttribute('viewBox', `0 0 360 ${H}`); svg.innerHTML = sceneMarkup();
  drawList(svg, curTargets(), false);
}
$('#ref').onclick = () => { refBig = !refBig; $('#ref').classList.toggle('big', refBig); };

/* ================= 规则打分、外婆的心愿（自由摆放用） ================= */
function api(rr) {
  const byK = k => rr.filter(r => r.o.k === k);
  const view = r => ({ ax: r.ax, ay: r.ay, s: r.s, box: r.box, form: r.o.form, parent: r.o.parent, k: r.o.k, flip: r.flip });
  return {
    get: k => { const r = byK(k)[0]; return r ? view(r) : null; },
    has: k => byK(k).length > 0,
    some: (k, fn) => byK(k).some(r => fn(view(r))),
    parentK: o => { const p = rr.find(x => x.o.id === o.parent); return p ? p.o.k : null; },
  };
}
function score() {
  const a = api(resolveAll(objs, false));
  const res = W.rules.map((r, i) => { let ok = false; try { ok = !!r.test(a); } catch (e) {} return { r, i, ok }; });
  return { pct: Math.round(res.filter(x => x.ok).length / res.length * 100), res };
}
const metSet = () => new Set(score().res.filter(x => x.ok).map(x => x.i));
function newWishes() { state.wishes = W.rules.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 3); wishDone = false; save(); }
function renderWishes() {
  const { res } = score(), ws = state.wishes.map(i => res[i]);
  $('#wishList').innerHTML = ws.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.ok ? '✓' : '○'} ${x.ok ? x.r.ok : x.r.no}</li>`).join('');
  return ws.filter(x => x.ok).length;
}

/* ================= 进入关卡 / 自由摆放 ================= */
function enterLevel(i) {
  mode = 'level'; levelIdx = i; state.mode = 'level'; state.level = i;
  const ls = lvState(i), ids = new Set(ls.placed);
  objs = curTargets().filter(t => ids.has(t.id));
  alive = ls.done && objs.length === curTargets().length;
  showRef = false; refBig = false; page = firstOpenPage();
  hidePanels(); hideDone(); buildScene(); afterModeChange();
}
function cloneList(list) { const map = {}; list.forEach(o => { map[o.id] = uid(); }); return list.map(o => Object.assign({}, o, { id: map[o.id], parent: o.parent ? map[o.parent] : undefined })); }
function enterFree() {
  if (W.levels && !lvState(0).done) return toast('先通过第 1 关，才能自由摆放');
  mode = 'free'; state.mode = 'free';
  if (!state.free.length && W.levels) state.free = cloneList(targetsOf(0));
  objs = state.free; alive = false; showRef = false; page = 0;
  if (!state.wishes) newWishes();
  lastMet = metSet(); wishDone = state.wishes.every(i => lastMet.has(i));
  hidePanels(); hideDone(); buildScene(); afterModeChange();
  toast('自由摆放：拖动任意东西换位置，点一下可以翻面或收起');
}
function afterModeChange() { renderTabs(); renderSheet(); updateHeader(); renderTools(); renderRef(); fitScene(); requestAnimationFrame(fitScene); save(); }
function firstOpenPage() { const left = sheetItemsAll().filter(x => x.left > 0); return left.length ? left[0].it.page : 0; }

/* ================= 界面 ================= */
function updateHeader() {
  if (mode === 'level') {
    const n = objs.length, total = curTargets().length;
    $('#title').textContent = `第${levelIdx + 1}关 · ${W.levels[levelIdx].name}`;
    $('#count').textContent = `${n} / ${total}`; $('#bar').style.width = (n / total * 100) + '%';
  } else {
    const { pct } = score();
    $('#title').textContent = '自由摆放';
    $('#count').textContent = `${W.scoreName} ${pct}`; $('#bar').style.width = pct + '%';
  }
}
function renderTools() {
  const btns = [['关卡', () => togglePanel('levels')]];
  if (mode === 'level') {
    if (!alive) btns.push([showRef ? '参考图 ✓' : '参考图', () => { showRef = !showRef; refBig = false; renderRef(); renderTools(); }], ['提示', useHint]);
    else btns.push(W.levels[levelIdx + 1] ? ['下一关', () => enterLevel(levelIdx + 1), 'pri'] : ['自由摆放', enterFree, 'pri']);
  } else {
    const n = renderWishes();
    if (!alive) btns.push([`心愿 ${n}/3`, () => togglePanel('wish'), n === 3 ? 'pri' : ''], ['清空', clearAll], ['完成', finishFree, 'pri']);
    else btns.push(['继续布置', continueFree, 'pri']);
  }
  btns.push(['分享', shareImage]);
  toolsEl.innerHTML = '';
  for (const [label, fn, cls] of btns) { const b = document.createElement('button'); b.className = 'tool ' + (cls || ''); b.textContent = label; b.onclick = fn; toolsEl.append(b); }
}
function renderTabs() {
  tabsEl.innerHTML = '';
  const all = sheetItemsAll();
  W.pages.forEach((name, i) => {
    const left = all.filter(x => x.it.page === i).reduce((s, x) => s + Math.max(0, x.left), 0);
    const b = document.createElement('button'); b.className = 'tab' + (i === page ? ' on' : '');
    b.innerHTML = mode === 'level' ? `${name}<span class="left">${left ? left + '张' : '✓'}</span>` : name;
    b.onclick = () => { page = i; renderTabs(); renderSheet(); }; tabsEl.append(b);
  });
}
function sheetItemsAll() {
  if (mode === 'free') return W.items.map(it => ({ it, left: (it.max || 1) - objs.filter(o => o.k === it.k).length, total: it.max || 1 }));
  const T = curTargets(), placed = new Set(objs.map(o => o.id));
  return W.items.filter(it => T.some(t => t.k === it.k)).map(it => { const tt = T.filter(t => t.k === it.k); return { it, left: tt.filter(t => !placed.has(t.id)).length, total: tt.length }; });
}
function renderSheet() {
  sheet.innerHTML = '';
  for (const { it, left, total } of sheetItemsAll().filter(x => x.it.page === page)) {
    const f = firstForm(it), p = 6;
    const c = document.createElement('div'); c.className = 'cell' + (left <= 0 ? ' used' : ''); c.dataset.k = it.k;
    c.innerHTML = `<svg viewBox="${-p} ${-p} ${f.sprite.w + p * 2} ${f.sprite.h + p * 2}"><g class="art">${spriteHTML(f)}</g></svg>` + (total > 1 && left > 0 ? `<span class="cnt">×${left}</span>` : '');
    c.querySelectorAll('.alive-only').forEach(e => e.remove());
    if (left <= 0) c.querySelector('.art').setAttribute('filter', 'url(#ghost)');
    else c.addEventListener('pointerdown', e => startDrag(e, it, c, null));
    sheet.append(c);
  }
}
function afterChange(newId) {
  render(newId); updateHeader(); renderTabs(); renderSheet(); renderTools(); save();
  if (mode === 'level') { lvState(levelIdx).placed = objs.map(o => o.id); save(); if (objs.length === curTargets().length && !alive) setTimeout(finishLevel, 450); return; }
  const now = metSet(), fresh = [...now].filter(i => !lastMet.has(i));
  if (fresh.length) { toast('✓ ' + W.rules[fresh[0]].ok); Sound.play('perfect', 4); }
  lastMet = now;
  if (!wishDone && state.wishes.every(i => now.has(i))) { wishDone = true; setTimeout(() => { toast('外婆的心愿都实现啦！'); Sound.play('done'); togglePanel('wish', true); }, 600); }
}

/* ================= 拖拽 ================= */
const sceneScale = () => scene.getBoundingClientRect().width / 360;
function toScene(cx, cy) { const p = scene.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(scene.getScreenCTM().inverse()); }
function toClient(x, y) { const p = scene.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(scene.getScreenCTM()); }
const overSheet = y => y > tabsEl.getBoundingClientRect().top - 4;
function setDragSprite(f, s, flip) {
  const d = dragging, k = sceneScale() * s, w = f.sprite.w * k, h = f.sprite.h * k;
  if (d.cur && d.cur.f === f && Math.abs(d.cur.s - s) < .01 && d.cur.flip === flip) return;
  d.cur = { f, s, flip }; d.W = w; d.H = h;
  const fl = flip ? ` transform="translate(${f.sprite.w} 0) scale(-1 1)"` : '';
  dragEl.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${f.sprite.w} ${f.sprite.h}"><g${fl}>${spriteHTML(f)}</g></svg>`;
  dragEl.querySelectorAll('.alive-only').forEach(x => x.remove());
}
function setDragPos(cx, cy, sc) { const d = dragging; dragEl.style.transform = `translate(${cx - d.W / 2}px, ${cy - d.H / 2}px) scale(${sc ?? 1})`; d.cx = cx; d.cy = cy; }
function startDrag(e, it, cell, obj) {
  if (dragging) return;
  e.preventDefault(); Sound.unlock(); closeMenu();
  let s0 = 1, f0 = obj ? formOf(it, obj.form) : firstForm(it), home;
  if (obj) { const r = resolveAll(objs, false).find(x => x.o.id === obj.id); s0 = r.s; const c = toClient(r.box.x + r.box.w / 2, r.box.y + r.box.h / 2); home = { x: c.x, y: c.y, sc: 1 }; }
  else { const rc = cell.getBoundingClientRect(); home = { x: rc.left + rc.width / 2, y: rc.top + rc.height / 2, sc: .4 }; s0 = .8; }
  dragging = { it, cell, obj, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId, home, sol: null, prefer: obj ? obj.form : null };
  dragging.lift = e.pointerType === 'touch' ? 40 : 0;
  if (mode === 'level') dragging.tr = resolveAll(curTargets(), false);
  setDragSprite(f0, s0, obj ? !!obj.flip : false);
  if (obj) { dragging.hidden = [obj, ...descendants(obj, objs)].map(o => scene.querySelector(`.obj[data-id="${o.id}"]`)).filter(Boolean); }
  else { cell.style.visibility = 'hidden'; Sound.play('peel'); }
  dragEl.className = ''; dragEl.style.display = 'block'; setDragPos(home.x, home.y, home.sc);
  if (!obj) requestAnimationFrame(() => { if (dragging) { dragEl.className = 'fly lift'; setDragPos(e.clientX, e.clientY - dragging.lift, 1); } });
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
}
function showPreview(r) {
  const pv = scene.querySelector('.preview'); pv.innerHTML = '';
  if (!r) return;
  const e = g(null); e.setAttribute('transform', `translate(${r.box.x} ${r.box.y}) scale(${r.s})`);
  const art = g(null, spriteHTML(r.f)); art.setAttribute('filter', 'url(#ghostOk)'); if (r.flip) art.setAttribute('transform', `translate(${r.f.sprite.w} 0) scale(-1 1)`);
  art.querySelectorAll('.alive-only').forEach(x => x.remove());
  e.append(art); pv.append(e);
}
// 关卡模式：拖到某个目标位置附近才算对
function levelTarget(d, P) {
  const placed = new Set(objs.map(o => o.id)); let best = null, blocked = null;
  for (const r of d.tr) {
    const t = r.o; if (t.k !== d.it.k || placed.has(t.id)) continue;
    const cx = r.box.x + r.box.w / 2, cy = r.box.y + r.box.h / 2, dist = Math.hypot(cx - P.x, cy - P.y), R = 24 + .12 * Math.max(r.box.w, r.box.h);
    if (dist > R) continue;
    if (t.parent && !placed.has(t.parent)) { blocked = blocked || t; continue; }
    if (!best || dist < best.dist) best = { t, r, dist };
  }
  return { best, blocked };
}
function onMove(e) {
  const d = dragging; if (!d || e.pointerId !== d.id) return;
  if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) { d.moved = true; if (d.obj) { d.hidden.forEach(x => x.style.visibility = 'hidden'); Sound.play('peel'); } }
  if (!d.moved) return;
  dragEl.classList.add('lift'); dragEl.classList.remove('fly');
  const P = toScene(e.clientX, e.clientY - d.lift);
  if (mode === 'level') {
    const { best, blocked } = levelTarget(d, P);
    d.sol = best ? best.t : null; d.blocked = blocked;
    if (best) setDragSprite(best.r.f, best.r.s, best.r.flip); else setDragSprite(firstForm(d.it), clamp(persp(P.y), .6, 1), false);
    setDragPos(e.clientX, e.clientY - d.lift, 1);
    const shown = best && outlineShown(best.t);
    showPreview(shown ? best.r : null);
    dragEl.classList.toggle('magnet', !!best && !shown);
    return;
  }
  const removing = d.obj && overSheet(e.clientY);
  const excl = d.obj ? new Set([d.obj.id, ...descendants(d.obj, objs).map(o => o.id)]) : new Set();
  const sol = removing ? null : solve(d.it, P, excl, d.prefer);
  d.sol = sol;
  let r = null;
  if (sol) {
    const list = objs.filter(o => !excl.has(o.id));
    const rr = resolveAll(list.concat([Object.assign({}, sol, { id: '__p', flip: d.obj ? d.obj.flip : false })]), false); r = rr[rr.length - 1];
    setDragSprite(r.f, r.s, r.flip);
    if (d.prefer && sol.form !== d.prefer) d.prefer = sol.form;
  } else setDragSprite(d.cur.f, d.cur.s, d.cur.flip);
  setDragPos(e.clientX, e.clientY - d.lift, 1);
  dragEl.classList.toggle('bad', !sol && !removing); dragEl.classList.toggle('trash', !!removing);
  showPreview(r);
}
function endListeners() { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); }
function endDrag() { dragEl.style.display = 'none'; dragEl.className = ''; scene.querySelector('.preview').innerHTML = ''; dragging = null; }
function flyTo(cx, cy, sc, done) { dragEl.className = 'fly'; setDragPos(cx, cy, sc); setTimeout(done, 200); }
function flyHome(d) {
  if (d.obj) return flyTo(d.home.x, d.home.y, 1, () => { d.hidden.forEach(x => x.style.visibility = ''); endDrag(); });
  flyTo(d.home.x, d.home.y, d.home.sc, () => { d.cell.style.visibility = ''; endDrag(); });
}
function onUp(e) {
  const d = dragging; if (!d || e.pointerId !== d.id) return;
  endListeners();
  if (!d.moved) {
    if (d.obj) { endDrag(); return tapObj(d.obj); }
    flyHome(d);
    return toast(mode === 'level' ? `打开参考图，找找「${d.it.name}」在哪` : `「${d.it.name}」可以放在${placesText(d.it)}`);
  }
  if (d.obj && overSheet(e.clientY)) { endDrag(); return removeObj(d.obj); }
  if (!d.sol) {
    Sound.play('back');
    if (mode === 'level') toast(d.blocked ? `先把「${itemOf(curTargets().find(t => t.id === d.blocked.parent).k).name}」摆好` : `「${d.it.name}」不在这里，看看参考图`);
    else toast(`「${d.it.name}」只能放在${placesText(d.it)}，也不能和别的东西挤在同一个位置`);
    return flyHome(d);
  }
  let o;
  if (mode === 'level') { o = d.sol; objs.push(o); }
  else {
    const sol = d.sol; o = d.obj;
    if (o) { for (const k of ['ax', 'ay', 'lx', 'ly', 'parent', 'offer']) delete o[k]; Object.assign(o, sol); }
    else { o = Object.assign({ id: uid(), flip: false }, sol); objs.push(o); }
  }
  const before = d.obj ? d.obj.form : null;
  const r = resolveAll(objs, false).find(x => x.o.id === o.id), c = toClient(r.box.x + r.box.w / 2, r.box.y + r.box.h / 2);
  flyTo(c.x, c.y, 1, () => {
    endDrag();
    Sound.play('stick', 2); if (navigator.vibrate) navigator.vibrate(14);
    const f = formOf(d.it, o.form);
    if (mode === 'free' && d.it.forms.filter(x => !x.hidden).length > 1 && f.label && (before ? before !== o.form : true)) toast(`${d.it.name}${f.label}`);
    burst(r.box.x + r.box.w / 2, r.box.y + r.box.h / 2);
    afterChange(o.id);
  });
}

/* ================= 点一下：翻面 / 收起；通关后点小动物有反应 ================= */
function react(o) {
  const it = itemOf(o.k), el = scene.querySelector(`.obj[data-id="${o.id}"] .inner`);
  if (el) { el.classList.remove('pop', 'boing'); void el.getBoundingClientRect(); el.classList.add('boing'); }
  Sound.play(it.tap || 'pluck', 3);
}
function tapObj(o) { if (alive) return react(o); openMenu(o); }
function openMenu(o) {
  const r = resolveAll(objs, false).find(x => x.o.id === o.id); if (!r) return;
  const c = toClient(r.box.x + r.box.w / 2, r.box.y), m = $('#menu'), it = itemOf(o.k), kids = descendants(o, objs).length;
  m.innerHTML = `<div class="nm">${it.name}</div>`;
  const add = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = ev => { ev.stopPropagation(); closeMenu(); fn(); }; m.append(b); };
  if (mode === 'free') add('翻面', () => { o.flip = !o.flip; Sound.play('flip'); afterChange(); const el = scene.querySelector(`.obj[data-id="${o.id}"] .inner`); if (el) el.classList.add('boing'); });
  add(kids ? `收起（连同上面 ${kids} 件）` : '收起', () => removeObj(o));
  m.classList.add('show');
  const mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = clamp(c.x - mw / 2, 6, innerWidth - mw - 6) + 'px'; m.style.top = clamp(c.y - mh - 8, 6, innerHeight - mh - 6) + 'px';
  scene.querySelectorAll('.obj.sel').forEach(x => x.classList.remove('sel'));
  const el = scene.querySelector(`.obj[data-id="${o.id}"]`); if (el) el.classList.add('sel');
}
function closeMenu() { $('#menu').classList.remove('show'); scene.querySelectorAll('.obj.sel').forEach(x => x.classList.remove('sel')); }
document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu')) closeMenu(); }, true);
function removeObj(o) {
  const gone = new Set([o.id, ...descendants(o, objs).map(x => x.id)]), it = itemOf(o.k);
  objs.splice(0, objs.length, ...objs.filter(x => !gone.has(x.id)));
  if (alive) { alive = false; scene.classList.remove('alive'); hideDone(); }
  Sound.play('rip');
  toast(gone.size > 1 ? `收起了「${it.name}」和放在上面的 ${gone.size - 1} 件东西` : `收起了「${it.name}」`);
  afterChange();
}
function clearAll() { if (!objs.length) return; if (!confirm('把摆好的东西全部收起来？')) return; objs.splice(0); Sound.play('rip'); afterChange(); }
scene.addEventListener('pointerdown', e => {
  if (dragging) return;
  const el = e.target.closest('.obj'); if (!el) return;
  const o = objs.find(x => x.id === el.dataset.id); if (!o) return;
  if (alive) return react(o);
  if (mode === 'free') return startDrag(e, itemOf(o.k), null, o);
  pendingTap = { o, x: e.clientX, y: e.clientY };   // 关卡里摆好的东西不能挪，只能点开菜单收起
});
window.addEventListener('pointerup', e => { const p = pendingTap; pendingTap = null; if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 10) openMenu(p.o); });

/* ================= 提示 ================= */
function useHint() {
  const placed = new Set(objs.map(o => o.id)), ls = lvState(levelIdx);
  const pool = curTargets().filter(t => !placed.has(t.id) && (!t.parent || placed.has(t.parent)));
  const t = pool.find(x => itemOf(x.k).page === page && !outlineShown(x)) || pool.find(x => !outlineShown(x)) || pool.find(x => itemOf(x.k).page === page) || pool[0];
  if (!t) return;
  ls.hints++; if (!ls.revealed.includes(t.id)) ls.revealed.push(t.id); save(); drawGhosts();
  const it = itemOf(t.k);
  if (it.page !== page) { page = it.page; renderTabs(); renderSheet(); }
  const c = sheet.querySelector(`.cell[data-k="${t.k}"]`); if (c) { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
  const gh = scene.querySelector(`.ghost[data-id="${t.id}"]`); if (gh) { gh.classList.add('hint'); setTimeout(() => gh.classList.remove('hint'), 1800); }
  toast(`「${it.name}」的轮廓亮出来了`);
}

/* ================= 面板：关卡 / 心愿 ================= */
function togglePanel(which, force) {
  const el = which === 'wish' ? $('#wish') : $('#levels'), other = which === 'wish' ? $('#levels') : $('#wish');
  other.classList.remove('show');
  const show = force ?? !el.classList.contains('show');
  if (which === 'levels' && show) renderLevels();
  el.classList.toggle('show', show);
}
function hidePanels() { $('#wish').classList.remove('show'); $('#levels').classList.remove('show'); }
function renderLevels() {
  const ul = $('#levelList'); ul.innerHTML = '';
  (W.levels || []).forEach((L, i) => {
    const ls = lvState(i), total = targetsOf(i).length, n = ls.placed.length, locked = i > 0 && !lvState(i - 1).done;
    const li = document.createElement('li'); li.className = (mode === 'level' && levelIdx === i ? 'cur ' : '') + (locked ? 'lock' : '');
    li.innerHTML = `<b>第${i + 1}关 · ${L.name}</b><span>${locked ? '🔒 先过上一关' : ls.done ? '✓ 已通关' : n ? `进行中 ${n}/${total}` : `${total} 件`}</span>`;
    li.onclick = () => { if (locked) return toast('先通过上一关'); enterLevel(i); };
    ul.append(li);
  });
  const freeLocked = W.levels && !lvState(0).done;
  const li = document.createElement('li'); li.className = (mode === 'free' ? 'cur ' : '') + (freeLocked ? 'lock' : '');
  li.innerHTML = `<b>自由摆放</b><span>${freeLocked ? '🔒 通过第 1 关解锁' : '所有东西随便摆'}</span>`;
  li.onclick = enterFree; ul.append(li);
  $('#sndBtn').textContent = Sound.on ? '声音：开' : '声音：关';
}
$('#sndBtn').onclick = () => { Sound.toggle(); renderLevels(); };

/* ================= 通关 / 完成 ================= */
function showDone(title, html, buttons) {
  $('#doneTitle').textContent = title; $('#doneText').innerHTML = html;
  const row = $('#doneRow'); row.innerHTML = '';
  for (const [label, fn, pri] of buttons) { const b = document.createElement('button'); b.className = pri ? 'pri' : 'sec'; b.textContent = label; b.onclick = () => { hideDone(); fn(); }; row.append(b); }
  setTimeout(() => $('#done').classList.add('show'), 900);
}
function hideDone() { $('#done').classList.remove('show'); }
$('#doneClose').onclick = hideDone;
function finishLevel() {
  const ls = lvState(levelIdx), first = !ls.done;
  ls.done = true; alive = true; scene.classList.add('alive'); render(); updateHeader(); renderTabs(); renderSheet(); Sound.play('done'); renderTools(); save();
  const next = W.levels[levelIdx + 1];
  showDone(`第${levelIdx + 1}关通关！`,
    `「${W.levels[levelIdx].name}」摆好了 · 用了 ${ls.hints} 次提示` + (levelIdx === 0 && first ? '<br><b>解锁了「自由摆放」：所有东西都能随便摆</b>' : '') + '<br><span class="sub">天黑了，点点小动物试试</span>',
    [['分享', shareImage], next ? ['下一关', () => enterLevel(levelIdx + 1), true] : null, ['自由摆放', enterFree, !next]].filter(Boolean));
}
function finishFree() {
  if (objs.length < W.minItems) return toast(`再摆 ${W.minItems - objs.length} 件就能完成`);
  alive = true; scene.classList.add('alive'); render(); Sound.play('done'); renderTools();
  const { pct, res } = score(); state.best = Math.max(state.best || 0, pct); save();
  const stars = pct >= 85 ? '★★★' : pct >= 60 ? '★★☆' : '★☆☆';
  const ok = res.filter(x => x.ok).map(x => '✓ ' + x.r.ok), no = res.filter(x => !x.ok).slice(0, 2).map(x => x.r.no);
  showDone(`${W.scoreName} ${pct}　${stars}`, `${W.doneTitle}<br>` + ok.slice(0, 4).join('<br>') + (ok.length > 4 ? `<br>……还有 ${ok.length - 4} 条` : '') +
    (no.length ? `<br><span class="sub">下次试试：${no.join('；')}</span>` : '<br><b>全部做到了！</b>'),
    [['分享', shareImage], ['继续布置', continueFree, true]]);
}
function continueFree() { alive = false; scene.classList.remove('alive'); render(); renderTools(); hideDone(); }

/* ================= 分享：把当前画面做成一张图 ================= */
const EXPORT_CSS = '.alive-only{opacity:0}.alive .alive-only{opacity:1}.night,.dim,.tint{opacity:0}.alive .night{opacity:1}.alive .dim{opacity:.36}.alive .tint{opacity:.14}.hit{fill:none}';
function shareText() {
  if (mode === 'level') { const n = objs.length, total = curTargets().length; return n === total ? `第${levelIdx + 1}关「${W.levels[levelIdx].name}」通关啦` : `第${levelIdx + 1}关「${W.levels[levelIdx].name}」摆了 ${n}/${total}`; }
  const { pct } = score(); return `我摆的小院，${W.scoreName} ${pct}`;
}
function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
async function makeShareBlob() {
  const defs = document.querySelector('svg[aria-hidden="true"] defs').outerHTML;
  const clone = scene.cloneNode(true); clone.querySelectorAll('.preview,.spark,.ghosts').forEach(e => { e.innerHTML = ''; });
  clone.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
  const svgStr = `<svg xmlns="${NS}" width="1080" height="${H * 3}" viewBox="0 0 360 ${H}">${defs}<style>${EXPORT_CSS}</style><g class="${alive ? 'alive' : ''}">${clone.innerHTML}</g></svg>`;
  const url = URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml' }));
  const img = new Image(); img.src = url; await img.decode();
  const cw = 1080, pad = 60, iw = cw - pad * 2, ih = Math.round(iw * H / 360), top = 200, ch = top + ih + 190;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const x = cv.getContext('2d');
  x.fillStyle = '#f4ecdf'; x.fillRect(0, 0, cw, ch);
  x.save(); x.shadowColor = 'rgba(120,90,50,.18)'; x.shadowBlur = 40; x.shadowOffsetY = 14; roundRect(x, pad - 16, top - 16, iw + 32, ih + 32, 40); x.fillStyle = '#fff'; x.fill(); x.restore();
  x.save(); roundRect(x, pad, top, iw, ih, 28); x.clip(); x.drawImage(img, pad, top, iw, ih); x.restore();
  const font = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
  x.fillStyle = '#5b463a'; x.font = `bold 66px ${font}`; x.fillText(W.title, pad, 112);
  x.fillStyle = '#c8553d'; x.font = `38px ${font}`; x.fillText(shareText(), pad, 168);
  x.fillStyle = '#8b7663'; x.font = `32px ${font}`; x.fillText('造景贴纸 · 撕下来，贴上去，看小世界亮起来', pad, ch - 80);
  URL.revokeObjectURL(url);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
async function shareImage() {
  closeMenu(); hidePanels(); toast('正在生成分享图…');
  let blob;
  try { blob = await makeShareBlob(); } catch (e) { console.error(e); return toast('分享图生成失败'); }
  window.__shareSize = blob.size;
  const file = new File([blob], `${W.title}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: W.title, text: shareText() }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  $('#shareImg').src = url; $('#shareSave').href = url; $('#shareSave').download = `${W.title}.png`;
  $('#share').classList.add('show');
}
$('#shareClose').onclick = () => $('#share').classList.remove('show');

/* ================= 杂项 ================= */
function burst(cx, cy) {
  const grp = g('burst'), cols = ['#ffd95e', '#f28b9b', '#8fc1b5', '#fff3b0', '#7fb3e0']; let html = '';
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, r = 14 + Math.random() * 12; html += `<g transform="translate(${cx} ${cy})"><path class="pt" d="M0 -3.4L1 -1L3.4 0L1 1L0 3.4L-1 1L-3.4 0L-1 -1Z" fill="${cols[i % 5]}" stroke="#fff" stroke-width=".6" style="--dx:${(Math.cos(a) * r).toFixed(1)}px;--dy:${(Math.sin(a) * r).toFixed(1)}px"/></g>`; }
  grp.innerHTML = html; scene.querySelector('.spark').append(grp); setTimeout(() => grp.remove(), 900);
}
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
function fitScene() {
  const wrap = $('.scene-wrap'), card = $('.basecard'); card.style.height = '0px';
  const Wd = wrap.clientWidth, Hh = wrap.clientHeight - 8, pad = 12;
  let w = Wd, h = (w - pad) * H / 360 + pad; if (h > Hh) { h = Hh; w = (h - pad) * 360 / H + pad; }
  card.style.width = Math.floor(w) + 'px'; card.style.height = Math.floor(h) + 'px';
}
window.addEventListener('resize', fitScene);
$('#wishNew').onclick = () => { newWishes(); renderTools(); };

/* ================= 启动 ================= */
// 调试参数：?reset 清进度；?level=1 进第 2 关；?fill=10 当前关先摆好前 10 件；?mode=free&preset=demo 自由摆放预摆；?alive 直接完成
(() => {
  const q = new URLSearchParams(location.search);
  if (q.has('reset')) { localStorage.removeItem(KEY); state = { free: [], wishes: null, best: 0, lv: {}, mode: W.levels ? 'level' : 'free', level: 0 }; }
  if (W.levels) W.levels.forEach((_, i) => targetsOf(i));
  if (q.has('unlock') && W.levels) W.levels.forEach((_, i) => { lvState(i).done = true; });
  const want = q.get('mode') || state.mode, lvl = q.has('level') ? +q.get('level') : (state.level || 0);
  if (want === 'free' || !W.levels) {
    if (q.get('preset') === 'demo') { if (W.levels) lvState(0).done = true; state.free = cloneList(W.levels ? targetsOf(0) : []); objs = state.free; if (!W.levels) for (const [k, x, y] of W.demo || []) { const sol = solve(itemOf(k), { x, y }, new Set(), null); if (sol) objs.push(Object.assign({ id: uid(), flip: false }, sol)); else window.__fails.push(itemOf(k).name); } }
    if (W.levels && !lvState(0).done) lvState(0).done = true;
    enterFree();
  } else {
    if (q.has('fill')) { const T = targetsOf(lvl), n = q.get('fill') === 'all' ? T.length : +q.get('fill'); lvState(lvl).placed = T.slice(0, n).map(t => t.id); }
    enterLevel(lvl);
  }
  if (q.has('alive')) { if (mode === 'level') { objs.splice(0, objs.length, ...curTargets()); lvState(levelIdx).placed = objs.map(o => o.id); finishLevel(); } else finishFree(); }
  if (q.has('ref')) { showRef = true; renderRef(); renderTools(); }
  save();
})();
