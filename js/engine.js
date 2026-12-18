// 造景贴纸 demo 引擎（第 3 版）
// 两种玩法：还原（照参考图贴，轮廓三档难度）和布置（按摆放规则自由摆，算温馨度）
const NS = 'http://www.w3.org/2000/svg';
const $ = s => document.querySelector(s);
const KEY = 'zj-demo-v3';
const TIERS = ['全部轮廓', '大件轮廓', '无轮廓'];
const TIER_SHORT = ['全部', '大件', '无'];
const freshR = () => ({ placed: [], done: false, perfect: 0, time: 0, hints: 0, revealed: [], tier: null, minTier: 9, bestTier: -1, master: false, decor: [] });
const freshF = () => ({ objs: [], done: false, best: 0 });
let store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const slot = id => store[id] || (store[id] = {});
const recR = id => slot(id).r || (slot(id).r = freshR());
const recF = id => slot(id).f || (slot(id).f = freshF());

const scene = $('#scene'), sheet = $('#sheet'), tabsEl = $('#tabs'), dragEl = $('#drag'), toolsEl = $('#tools');
let sc = null, mode = 'restore', R = null, F = null;
let placed = new Set(), page = 0, combo = 0, dragging = null, enterAt = 0, editing = true, showRef = false, refBig = false, lastMet = new Set();

const defS = (s, o) => o.n ? s.stickers.find(x => x.n === o.n) : (s.decor || []).find(x => x.k === o.k);
const defOf = o => defS(sc, o);
const byN = n => sc.stickers.find(s => s.n === n);
const tier = () => (R && R.tier != null) ? R.tier : (sc.level || 0);
const decorIdx = () => sc.pages.length;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtTime = ms => { const s = Math.max(1, Math.round(ms / 1000)); return `${Math.floor(s / 60)} 分 ${s % 60} 秒`; };
function g(cls, html) { const e = document.createElementNS(NS, 'g'); if (cls) e.setAttribute('class', cls); if (html != null) e.innerHTML = html; return e; }
const placesText = d => [...new Set((d.put || []).map(p => (sc.places || {})[p] || p))].join('或');
const box = (x, y, d) => ({ x0: x, y0: y, x1: x + d.w, y1: y + d.h });
const inter = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w > 0 && h > 0 ? w * h : 0; };

/* ================= 画场景 ================= */
function buildRestoreSVG(svg, s, opt) {
  svg.innerHTML = `<g class="base">${s.base}</g>` +
    [1, 2, 3].map(L => `<g class="L${L}"><g class="ghosts"></g><g class="placed"></g></g>`).join('') +
    `<g class="objs"></g><g class="fx">${s.fx || ''}</g><g class="preview"></g><g class="spark"></g>`;
  for (const st of s.stickers) {
    if (opt.placed.has(st.n)) addPlaced(svg, st, false);
    else if (opt.ghosts) addGhost(svg, st);
  }
  drawObjs(svg, s, opt.decor || []);
  svg.classList.toggle('alive', !!opt.alive);
}
function buildFreeSVG(svg, s, objs) {
  svg.innerHTML = `<g class="base">${s.base}</g><g class="objs"></g><g class="fx">${s.fx || ''}</g><g class="preview"></g><g class="spark"></g>`;
  drawObjs(svg, s, objs);
  svg.classList.remove('alive');
}
function addGhost(svg, st) {
  const wrap = g('ghost'); wrap.dataset.n = st.n;
  const art = g('gart', st.svg); art.setAttribute('filter', 'url(#ghost)'); art.setAttribute('transform', `translate(${st.x} ${st.y})`);
  art.querySelectorAll('.alive-only').forEach(e => e.remove());
  wrap.append(art);
  svg.querySelector(`.L${st.layer} .ghosts`).append(wrap);
}
function addPlaced(svg, st, animate) {
  const outer = g('obj st'); outer.dataset.n = st.n; outer.dataset.id = 'n' + st.n; outer.setAttribute('transform', `translate(${st.x} ${st.y})`);
  const inner = g(animate ? 'inner pop' : 'inner', st.svg); inner.setAttribute('filter', 'url(#ps)');
  outer.append(inner);
  const boxEl = svg.querySelector(`.L${st.layer} .placed`);
  boxEl.insertBefore(outer, [...boxEl.children].find(c => +c.dataset.n > st.n) || null);
  const gh = svg.querySelector(`.ghost[data-n="${st.n}"]`); if (gh) gh.remove();
}
// 前后遮挡：墙上的在最后面，地上的按"脚"的位置排，越靠下越在前；放在别的东西上的紧跟着它
function depth(s, o, list) {
  const d = defS(s, o); if (!d) return 0;
  if (o.parent) { const p = list.find(x => x.id === o.parent); if (p) return depth(s, p, list) + (o.put === 'attach' ? .0004 : .0008 + (o.y + d.h) / 1e7); }
  switch (o.put) {
    case 'wall': return 1 + (1 - Math.min(1, d.w * d.h / 40000)) * .01;
    case 'top': return 2;
    case 'flat': return 3 + (o.y + d.h) / 1e5;
    case 'floor': return 4 + (o.y + d.h) / 1000;
    case 'sky': return 6;
    default: return 5;
  }
}
function objNode(s, o, isNew) {
  const d = defS(s, o);
  const e = g('obj ' + (o.n ? 'st' : 'dc')); e.dataset.id = o.id; if (o.n) e.dataset.n = o.n;
  e.setAttribute('transform', `translate(${o.x} ${o.y})` + (o.flip ? ` translate(${d.w} 0) scale(-1 1)` : ''));
  const inner = g(isNew ? 'inner pop' : 'inner', d.svg); inner.setAttribute('filter', 'url(#ps)');
  // 小东西手指不好点中：给它一块看不见的点击区
  if (d.w * d.h < 3200) { const hit = document.createElementNS(NS, 'rect'); hit.setAttribute('class', 'hit'); hit.setAttribute('x', -4); hit.setAttribute('y', -4); hit.setAttribute('width', d.w + 8); hit.setAttribute('height', d.h + 8); e.append(hit); }
  e.append(inner); return e;
}
function drawObjs(svg, s, list, newId) {
  const boxEl = svg.querySelector('.objs'); boxEl.innerHTML = '';
  const valid = list.filter(o => defS(s, o));
  valid.slice().sort((a, b) => depth(s, a, valid) - depth(s, b, valid)).forEach(o => boxEl.append(objNode(s, o, o.id === newId)));
}
const userObjs = () => mode === 'free' ? F.objs : R.decor;
const redraw = newId => drawObjs(scene, sc, userObjs(), newId);

/* ================= 摆放规则 ================= */
function worldObjs() {
  if (mode === 'free') return F.objs;
  return sc.stickers.filter(s => placed.has(s.n)).map(s => ({ id: 'n' + s.n, n: s.n, x: s.x, y: s.y, flip: false, core: true, put: s.put ? s.put[0] : undefined }))
    .concat(R.decor);
}
function surfacesOf(o) {
  const d = defOf(o); if (!d || !d.surfaces) return [];
  return d.surfaces.map(sf => { let x0 = sf.x0, x1 = sf.x1; if (o.flip) [x0, x1] = [d.w - sf.x1, d.w - sf.x0]; return { id: sf.id, x0: o.x + x0, x1: o.x + x1, y: o.y + sf.y, owner: o }; });
}
function descendants(o, list) { const out = []; const walk = p => list.filter(c => c.parent === p.id).forEach(c => { out.push(c); walk(c); }); walk(o); return out; }

// 给一张贴纸找落点：先看它允许放在哪（地上/墙上/某个台面……），吸附到最近的合法位置，再检查有没有和别的东西撞在一起
function findSpot(d, x, y, objs) {
  const Z = sc.zones || {}, cx = x + d.w / 2, cy = y + d.h / 2, foot = y + d.h, cands = [];
  for (const p of d.put || ['floor']) {
    if (p.startsWith('on:')) {
      const sid = p.slice(3);
      for (const o of objs) for (const s of surfacesOf(o)) {
        if (s.id !== sid || cx < s.x0 - 14 || cx > s.x1 + 14 || Math.abs(foot - s.y) > 30) continue;
        const ncx = clamp(cx, s.x0 + 2, s.x1 - 2);
        cands.push({ x: ncx - d.w / 2, y: s.y - d.h, put: p, parent: s.owner.id, dist: Math.abs(foot - s.y) + Math.abs(ncx - cx) - 8 });
      }
    } else if ((p === 'floor' || p === 'flat') && Z.floor) {
      const [f0, f1] = Z.floor; if (foot < f0 - 30 || foot > f1 + 30) continue;
      const nf = clamp(foot, f0, f1), nx = clamp(x, -d.w * .2, 360 - d.w * .8);
      cands.push({ x: nx, y: nf - d.h, put: p, dist: Math.abs(nf - foot) + Math.abs(nx - x) });
    } else if (p === 'wall' && Z.wall) {
      const W = Z.wall; if (cx < W.x0 - 20 || cx > W.x1 + 20 || cy < W.y0 - 20 || cy > W.y1 + 20) continue;
      const nx = clamp(x, W.x0, W.x1 - d.w), ny = clamp(y, W.y0, W.y1 - d.h);
      cands.push({ x: nx, y: ny, put: p, dist: Math.abs(nx - x) + Math.abs(ny - y) });
    } else if (p === 'top' && Z.top) {
      const [t0, t1] = Z.top; if (y < t0 - 30 || y > t1 + 30) continue;
      const ny = clamp(y, t0, t1), nx = clamp(x, 0, 360 - d.w);
      cands.push({ x: nx, y: ny, put: p, dist: Math.abs(ny - y) + Math.abs(nx - x) });
    } else if (p === 'sky' && Z.sky) {
      const S = Z.sky; if (cx < S.x0 - 10 || cx > S.x1 + 10 || cy < S.y0 - 10 || cy > S.y1 + 10) continue;
      const nx = clamp(x, S.x0, S.x1 - d.w), ny = clamp(y, S.y0, S.y1 - d.h);
      cands.push({ x: nx, y: ny, put: p, dist: Math.abs(nx - x) + Math.abs(ny - y) });
    } else if (p === 'attach' && d.attach) {
      const par = objs.find(o => o.n === d.attach.to); if (!par) continue;
      const tx = par.x + d.attach.dx, ty = par.y + d.attach.dy;
      if (Math.hypot(tx - x, ty - y) > 80) continue;
      cands.push({ x: tx, y: ty, put: p, parent: par.id, dist: 0 });
    }
  }
  cands.sort((a, b) => a.dist - b.dist);
  return cands.find(c => !collides(d, c, objs)) || null;
}
function collides(d, c, objs) {
  const b = box(c.x, c.y, d), area = d.w * d.h;
  for (const o of objs) {
    if (o.id === c.parent) continue;
    const od = defOf(o); if (!od) continue;
    const ob = box(o.x, o.y, od), oa = od.w * od.h;
    // 还原模式里，装饰不能压住前景贴纸
    if (o.core && mode === 'restore' && od.layer >= 2 && inter(b, ob) > .12 * Math.min(area, oa)) return true;
    if (!o.put) continue;
    const ov = Math.min(b.x1, ob.x1) - Math.max(b.x0, ob.x0);
    if (c.put === 'floor' && o.put === 'floor' && ov > .55 * Math.min(d.w, od.w) && Math.abs(b.y1 - ob.y1) < 14) return true;
    if (c.put === 'flat' && o.put === 'flat' && inter(b, ob) > .3 * Math.min(area, oa)) return true;
    if (c.put === 'wall' && o.put === 'wall' && inter(b, ob) > .2 * Math.min(area, oa)) return true;
    if (c.put === 'top' && o.put === 'top' && ov > .5 * Math.min(d.w, od.w) && Math.abs(b.y0 - ob.y0) < 12) return true;
    if (c.put === 'sky' && o.put === 'sky' && inter(b, ob) > .35 * Math.min(area, oa)) return true;
    if (c.put.startsWith('on:') && o.put === c.put && o.parent === c.parent && Math.abs(b.y1 - ob.y1) < 4 && ov > .5 * Math.min(d.w, od.w)) return true;
  }
  return false;
}
function shiftTree(o, dx, dy, list) { for (const c of descendants(o, list)) { c.x += dx; c.y += dy; } o.x += dx; o.y += dy; }
function flipObj(o, list) {
  const d = defOf(o); if (d.noflip) return false;
  o.flip = !o.flip;
  const mirror = (p, pd) => list.filter(c => c.parent === p.id).forEach(c => {
    const cd = defOf(c);
    if (c.put === 'attach') { const nx = cd.attach ? p.x + (p.flip ? pd.w - cd.attach.dx - cd.w : cd.attach.dx) : c.x; shiftTree(c, nx - c.x, 0, list); }
    else { const nx = p.x + pd.w - (c.x - p.x) - cd.w; shiftTree(c, nx - c.x, 0, list); c.flip = !c.flip; }
  });
  mirror(o, d);
  return true;
}

/* ================= 布置模式的温馨度 ================= */
function scoreFree() {
  const objs = F.objs, ob = k => objs.find(o => typeof k === 'number' ? o.n === k : o.k === k);
  const info = o => { if (!o) return null; const d = defOf(o); return { x: o.x, y: o.y, w: d.w, h: d.h, cx: o.x + d.w / 2, foot: o.y + d.h }; };
  const a = {
    obj: k => info(ob(k)), has: k => !!ob(k),
    on: (c, p) => { const C = ob(c), P = ob(p); return !!(C && P && C.parent === P.id); },
    near: (x, y, dist) => { const A = info(ob(x)), B = info(ob(y)); return !!(A && B && Math.abs(A.cx - B.cx) < dist); },
    xOverlap: (x, y) => { const A = info(ob(x)), B = info(ob(y)); return A && B ? Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) : 0; },
    onRug: k => { const A = info(ob(k)), G = info(ob(1)); return !!(A && G && !ob(k).parent && A.cx > G.x && A.cx < G.x + G.w && A.foot > G.y && A.foot < G.y + G.h + 4); },
    decorCount: objs.filter(o => o.k).length,
  };
  const res = sc.free.rules.map((r, i) => { let ok = false; try { ok = !!r.test(a); } catch (e) {} return { r, i, ok }; });
  return { pct: Math.round(res.filter(x => x.ok).length / res.length * 100), res };
}
const metSet = () => new Set(scoreFree().res.filter(x => x.ok).map(x => x.i));

/* ================= 首页 ================= */
function renderHome() {
  const list = $('#homeList'); list.innerHTML = '';
  let doneCount = 0;
  for (const s of SCENES) {
    const r = store[s.id] && store[s.id].r, f = store[s.id] && store[s.id].f, n = s.stickers.length, got = r ? r.placed.length : 0;
    if (r && r.done) doneCount++;
    const card = document.createElement('div'); card.className = 'card' + (r && r.done ? ' done' : '');
    const thumb = document.createElementNS(NS, 'svg'); thumb.setAttribute('viewBox', '0 0 360 460'); thumb.setAttribute('class', 'thumb');
    const status = r && r.done ? (r.master ? '高手完成' : '已完成') : got ? `进行中 ${got}/${n}` : `${n} 张贴纸`;
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.innerHTML = `<div class="t">${s.title}</div><div class="tag">${s.tag}</div><div class="tag lv">${TIERS[s.level || 0]}</div>
      <div class="st">${status}</div><div class="mini"><i style="width:${got / n * 100}%"></i></div>`;
    if (s.free) {
      const row = document.createElement('div'); row.className = 'modes';
      row.innerHTML = `<button class="m1">还原</button><button class="m2">布置${f && f.best ? ` · ${f.best}` : ' · 新'}</button>`;
      row.querySelector('.m1').onclick = ev => { ev.stopPropagation(); Sound.unlock(); openScene(s.id, 'restore'); };
      row.querySelector('.m2').onclick = ev => { ev.stopPropagation(); Sound.unlock(); openScene(s.id, 'free'); };
      meta.append(row);
    }
    card.append(thumb, meta);
    if (r && r.done) { const stamp = document.createElement('div'); stamp.className = 'stamp'; stamp.textContent = r.master ? '高手' : '完成'; card.append(stamp); }
    buildRestoreSVG(thumb, s, { placed: new Set(r ? r.placed : []), ghosts: true, alive: r && r.done, decor: r ? r.decor : [] });
    thumb.querySelectorAll('.ghost').forEach(el => { const st = s.stickers.find(x => x.n === +el.dataset.n); const t = s.level || 0; if (!(t === 0 || (t === 1 && st.layer === 1))) el.classList.add('off'); });
    card.onclick = () => { Sound.unlock(); openScene(s.id, 'restore'); };
    list.append(card);
  }
  $('#homeCount').textContent = `已完成 ${doneCount} / ${SCENES.length}`;
}

/* ================= 进入 / 离开 ================= */
function openScene(id, m) {
  sc = SCENES.find(x => x.id === id); mode = m === 'free' && sc.free ? 'free' : 'restore';
  R = recR(id); F = recF(id);
  combo = 0; enterAt = Date.now(); editing = true; showRef = false; refBig = false;
  $('#homeList').innerHTML = '';   // 缩略图里有同名渐变，离开首页时清掉
  $('#home').hidden = true; $('#game').hidden = false;
  document.body.classList.remove('viewing');
  $('#title').textContent = sc.title + (mode === 'free' ? ' · 布置' : '');
  hideDone(); hideCombo();
  if (mode === 'restore') {
    placed = new Set(R.placed);
    buildRestoreSVG(scene, sc, { placed, ghosts: true, alive: R.done, decor: R.decor });
    applyGhosts();
    page = R.done ? decorIdx() : firstOpenPage();
  } else {
    placed = new Set();
    buildFreeSVG(scene, sc, F.objs);
    page = 0; lastMet = metSet();
  }
  renderRef(); renderTabs(); renderSheet(); updateHeader(); renderTools();
  fitScene(); requestAnimationFrame(fitScene);
  if (mode === 'free' && !F.objs.length) toast('没有标准答案：家具摆哪都行，只要合理');
}
function firstOpenPage() { const i = sc.pages.findIndex((_, p) => sc.stickers.some(s => s.page === p && !placed.has(s.n))); return i < 0 ? 0 : i; }
function flushTime() { if (R && mode === 'restore' && !R.done) R.time += Date.now() - enterAt; enterAt = Date.now(); }
function goHome() { flushTime(); save(); sc = null; $('#game').hidden = true; $('#home').hidden = false; hideDone(); renderHome(); }
function resetRestore() { const keep = { bestTier: R.bestTier, master: R.master, tier: R.tier }; slot(sc.id).r = Object.assign(freshR(), keep); save(); openScene(sc.id, 'restore'); }
function clearFree() { slot(sc.id).f = Object.assign(freshF(), { best: F.best }); save(); openScene(sc.id, 'free'); }

/* ================= 轮廓、参考图、提示 ================= */
function ghostShown(st) { const t = tier(); return t === 0 || (t === 1 && st.layer === 1) || R.revealed.includes(st.n); }
function applyGhosts() { scene.querySelectorAll('.ghost').forEach(el => el.classList.toggle('off', !ghostShown(byN(+el.dataset.n)))); }
const ghostOf = n => scene.querySelector(`.ghost[data-n="${n}"]`);
function renderRef() {
  const el = $('#ref'); el.hidden = !(showRef && mode === 'restore');
  el.classList.toggle('big', refBig);
  if (el.hidden) return;
  const svg = el.querySelector('svg');
  buildRestoreSVG(svg, sc, { placed: new Set(sc.stickers.map(s => s.n)), ghosts: false, alive: false });
}
$('#ref').onclick = () => { refBig = !refBig; $('#ref').classList.toggle('big', refBig); };

/* ================= 工具栏、页签、贴纸页 ================= */
function renderTools() {
  const btns = [];
  if (mode === 'restore') {
    if (!R.done) btns.push(['轮廓 ' + TIER_SHORT[tier()], cycleTier, tier() === 2 ? 'dark' : ''], [showRef ? '参考图 ✓' : '参考图', toggleRef], ['提示', useHint]);
    else btns.push(['欣赏', enterView]);
  } else if (editing) btns.push(['完成布置', finishFree, 'pri'], ['清空', () => { if (confirm('清空重新摆？')) clearFree(); }]);
  else btns.push(['继续布置', continueFree, 'pri'], ['欣赏', enterView]);
  btns.push([Sound.on ? '声音 开' : '声音 关', () => { Sound.toggle(); renderTools(); }]);
  toolsEl.innerHTML = '';
  for (const [label, fn, cls] of btns) { const b = document.createElement('button'); b.className = 'tool ' + (cls || ''); b.textContent = label; b.onclick = fn; toolsEl.append(b); }
}
function cycleTier() {
  R.tier = (tier() + 1) % 3; save(); applyGhosts(); renderTools();
  toast(['全部轮廓：照着轮廓贴', '只留大件轮廓：小物件看参考图找位置', '无轮廓：全靠参考图和眼力'][R.tier]);
}
function toggleRef() { showRef = !showRef; refBig = false; renderRef(); renderTools(); }
function useHint() {
  const pool = sc.stickers.filter(x => !placed.has(x.n));
  const s = pool.find(x => x.page === page && !ghostShown(x)) || pool.find(x => !ghostShown(x)) || pool.find(x => x.page === page) || pool[0];
  if (!s) return;
  R.hints++; if (!R.revealed.includes(s.n)) R.revealed.push(s.n); save(); applyGhosts();
  if (s.page !== page) { page = s.page; renderTabs(); renderSheet(); }
  flashCell(s.n);
  const gh = ghostOf(s.n); if (gh) { gh.classList.add('hint'); setTimeout(() => gh.classList.remove('hint'), 1800); }
  toast(`「${s.name}」的轮廓亮出来了`);
}
function renderTabs() {
  tabsEl.innerHTML = '';
  const names = sc.pages.slice(); if (mode === 'free' || R.done) names.push('装饰');
  names.forEach((name, i) => {
    const isDecor = i === decorIdx();
    const has = s => mode === 'free' ? F.objs.some(o => o.n === s.n) : placed.has(s.n);
    const left = isDecor ? 0 : sc.stickers.filter(s => s.page === i && !has(s)).length;
    const b = document.createElement('button');
    b.className = 'tab' + (i === page ? ' on' : '') + (!isDecor && left === 0 ? ' clear' : '') + (isDecor ? ' deco' : '');
    b.innerHTML = isDecor ? `${name} <span class="left">✿</span>` : `${name}<span class="left">${left ? left + '张' : '✓'}</span>`;
    b.onclick = () => { page = i; renderTabs(); renderSheet(); };
    tabsEl.append(b);
  });
}
function cellSVG(item) { const p = 6; return `<svg viewBox="${-p} ${-p} ${item.w + p * 2} ${item.h + p * 2}" xmlns="${NS}"><g class="art">${item.svg}</g></svg>`; }
function renderSheet() {
  sheet.innerHTML = '';
  const items = page === decorIdx() ? (sc.decor || []) : sc.stickers.filter(s => s.page === page);
  for (const it of items) {
    const used = it.n && (mode === 'free' ? F.objs.some(o => o.n === it.n) : placed.has(it.n));
    const c = document.createElement('div'); c.className = 'cell' + (used ? ' used' : ''); if (it.n) c.dataset.n = it.n; else c.dataset.k = it.k;
    c.innerHTML = cellSVG(it);
    c.querySelectorAll('.alive-only').forEach(e => e.remove());
    if (used) c.querySelector('.art').setAttribute('filter', 'url(#ghost)');
    else c.addEventListener('pointerdown', e => startDrag(e, it, c, mode === 'restore' && it.n ? 'sticker' : 'new'));
    sheet.append(c);
  }
}
function updateHeader() {
  if (mode === 'free') { const { pct } = scoreFree(); $('#count').textContent = `温馨度 ${pct}`; $('#bar').style.width = pct + '%'; return; }
  const n = placed.size, total = sc.stickers.length;
  $('#count').textContent = `${n} / ${total}`; $('#bar').style.width = (n / total * 100) + '%';
}
function flashCell(n) { const c = sheet.querySelector(`.cell[data-n="${n}"]`); if (!c) return; c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }

/* ================= 拖拽 ================= */
const sceneScale = () => scene.getBoundingClientRect().width / 360;
function toScene(cx, cy) { const p = scene.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(scene.getScreenCTM().inverse()); }
function toClient(x, y) { const p = scene.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(scene.getScreenCTM()); }
const snapR = s => 24 + .12 * Math.max(s.w, s.h);
const perfectR = s => 5 + .03 * Math.max(s.w, s.h);
const overSheet = y => y > tabsEl.getBoundingClientRect().top - 4;

// kind：sticker = 还原模式的主贴纸（对固定位置）；new = 新放一件（按规则）；move = 挪动已经放好的东西
function startDrag(e, item, cell, kind, obj, el) {
  if (dragging) return;
  e.preventDefault(); Sound.unlock();
  const k = sceneScale(), W = item.w * k, H = item.h * k;
  const flip = obj && obj.flip ? ` transform="translate(${item.w} 0) scale(-1 1)"` : '';
  dragEl.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${item.w} ${item.h}" xmlns="${NS}"><g${flip}>${item.svg}</g></svg>`;
  dragEl.querySelectorAll('.alive-only').forEach(x => x.remove());
  const lift = e.pointerType === 'touch' ? H / 2 + 26 : 0;
  let home;
  if (cell) { const r = cell.getBoundingClientRect(); home = { x: r.left + r.width / 2, y: r.top + r.height / 2, sc: .35 }; }
  else { const c = toClient(obj.x + item.w / 2, obj.y + item.h / 2); home = { x: c.x, y: c.y, sc: 1 }; }
  dragging = { item, cell, kind, obj, el, W, H, lift, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId, home, spot: null };
  if (kind === 'move') {
    const list = userObjs(); dragging.hidden = [obj, ...descendants(obj, list)].map(o => scene.querySelector(`.obj[data-id="${o.id}"]`)).filter(Boolean);
    dragging.hidden.forEach(x => x.style.visibility = 'hidden');
    dragEl.className = ''; dragEl.style.display = 'block'; setDragPos(home.x, home.y, 1);
  } else {
    dragEl.className = ''; dragEl.style.display = 'block'; setDragPos(home.x, home.y, home.sc);
    requestAnimationFrame(() => { dragEl.className = 'fly lift'; setDragPos(e.clientX, e.clientY - lift, 1); });
    if (cell) cell.style.visibility = 'hidden';
    if (kind === 'sticker') { const gh = ghostOf(item.n); if (gh && !gh.classList.contains('off')) gh.classList.add('hint'); }
    Sound.play('peel'); if (navigator.vibrate) navigator.vibrate(8);
  }
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
}
function setDragPos(cx, cy, s_) { const d = dragging; dragEl.style.transform = `translate(${cx - d.W / 2}px, ${cy - d.H / 2}px) scale(${s_ ?? 1})`; d.cx = cx; d.cy = cy; }
function distToTarget(d) { const p = toScene(d.cx, d.cy), s = d.item; return Math.hypot(p.x - (s.x + s.w / 2), p.y - (s.y + s.h / 2)); }
function setNear(gh, near) {
  if (!gh || near === gh.classList.contains('near')) return;
  gh.classList.toggle('near', near); gh.firstChild.setAttribute('filter', near ? 'url(#ghostHot)' : 'url(#ghost)');
}
function showPreview(item, spot, flip) {
  const pv = scene.querySelector('.preview'); pv.innerHTML = '';
  if (!spot) return;
  const e = g('pv', item.svg); e.setAttribute('filter', 'url(#ghostOk)');
  e.setAttribute('transform', `translate(${spot.x} ${spot.y})` + (flip ? ` translate(${item.w} 0) scale(-1 1)` : ''));
  e.querySelectorAll('.alive-only').forEach(x => x.remove());
  pv.append(e);
}
function onMove(e) {
  const d = dragging; if (!d || e.pointerId !== d.id) return;
  if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) {
    d.moved = true;
    if (d.kind === 'move') { Sound.play('peel'); dragEl.className = 'lift'; }
  }
  if (!d.moved) return;
  dragEl.classList.add('lift'); dragEl.classList.remove('fly');
  setDragPos(e.clientX, e.clientY - d.lift, 1);
  if (d.kind === 'sticker') {
    const near = distToTarget(d) < snapR(d.item), gh = ghostOf(d.item.n);
    if (gh && !gh.classList.contains('off')) setNear(gh, near);
    else if (near !== dragEl.classList.contains('magnet')) { dragEl.classList.toggle('magnet', near); if (near && navigator.vibrate) navigator.vibrate(5); }
    return;
  }
  const removing = d.kind === 'move' && overSheet(e.clientY);
  dragEl.classList.toggle('trash', removing);
  const p = toScene(d.cx, d.cy);
  const list = worldObjs(), skip = d.obj ? new Set([d.obj.id, ...descendants(d.obj, list).map(o => o.id)]) : new Set();
  const spot = removing ? null : findSpot(d.item, p.x - d.item.w / 2, p.y - d.item.h / 2, list.filter(o => !skip.has(o.id)));
  d.spot = spot;
  dragEl.classList.toggle('bad', !spot && !removing);
  showPreview(d.item, spot, d.obj && d.obj.flip);
}
function endListeners() { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); }
function flyTo(cx, cy, s_, done) { dragEl.className = 'fly'; setDragPos(cx, cy, s_); setTimeout(done, 200); }
function endDrag() { dragEl.style.display = 'none'; dragEl.className = ''; scene.querySelector('.preview').innerHTML = ''; dragging = null; }
function onUp(e) {
  const d = dragging; if (!d || e.pointerId !== d.id) return;
  endListeners();
  if (d.kind === 'sticker') return dropSticker(d);
  if (d.kind === 'move' && !d.moved) { d.hidden.forEach(x => x.style.visibility = ''); endDrag(); return tapObj(d.obj); }
  if (!d.moved) {   // 点一下贴纸页里的格子：告诉它能放在哪
    flyTo(d.home.x, d.home.y, .35, () => { d.cell.style.visibility = ''; endDrag(); });
    return toast(`「${d.item.name}」可以放在${placesText(d.item)}`);
  }
  const list = userObjs();
  if (d.kind === 'move' && overSheet(e.clientY)) {
    const gone = new Set([d.obj.id, ...descendants(d.obj, list).map(o => o.id)]);
    list.splice(0, list.length, ...list.filter(o => !gone.has(o.id)));
    save(); endDrag(); redraw(); Sound.play('rip'); afterUserChange();
    return toast(gone.size > 1 ? `「${d.item.name}」和上面的东西收回贴纸页了` : `「${d.item.name}」收回贴纸页了`);
  }
  if (!d.spot) {
    Sound.play('back');
    toast(`「${d.item.name}」要放在${placesText(d.item)}，而且不能和别的东西挤在一起`);
    if (d.kind === 'move') return flyTo(d.home.x, d.home.y, 1, () => { d.hidden.forEach(x => x.style.visibility = ''); endDrag(); });
    return flyTo(d.home.x, d.home.y, .35, () => { d.cell.style.visibility = ''; endDrag(); });
  }
  const spot = d.spot, c = toClient(spot.x + d.item.w / 2, spot.y + d.item.h / 2);
  flyTo(c.x, c.y, 1, () => {
    let o = d.obj;
    if (o) { shiftTree(o, spot.x - o.x, spot.y - o.y, list); o.put = spot.put; o.parent = spot.parent || null; }
    else { o = { id: uid(), x: spot.x, y: spot.y, flip: false, put: spot.put, parent: spot.parent || null }; if (d.item.k) o.k = d.item.k; else o.n = d.item.n; list.push(o); }
    save(); endDrag(); redraw(o.id);
    Sound.play('stick', 2); if (navigator.vibrate) navigator.vibrate(14);
    burst(spot.x + d.item.w / 2, spot.y + d.item.h / 2, false);
    afterUserChange();
  });
}
function tapObj(o) {
  if (mode === 'free' && !editing) return;
  const list = userObjs();
  if (!flipObj(o, list)) return toast('这件不能翻面');
  // 翻面后如果撞到别的东西，就翻回来
  const others = worldObjs().filter(x => x.id !== o.id && !descendants(o, list).some(c => c.id === x.id));
  if (collides(defOf(o), o, others) && !o.parent) { flipObj(o, list); return toast('翻过来会挤到别的东西'); }
  save(); redraw(); Sound.play('flip'); afterUserChange();
  const el = scene.querySelector(`.obj[data-id="${o.id}"] .inner`); if (el) el.classList.add('boing');
}
function afterUserChange() {
  if (mode !== 'free') return;
  updateHeader(); renderTabs(); renderSheet();
  const now = metSet();
  const fresh = [...now].filter(i => !lastMet.has(i));
  if (fresh.length) { toast('✓ ' + sc.free.rules[fresh[0]].ok); Sound.play('perfect', 4); }
  lastMet = now;
}

/* ---------- 还原模式：对固定位置 ---------- */
function dropSticker(d) {
  const s = d.item, gh = ghostOf(s.n), dd = distToTarget(d);
  const ok = d.moved && dd < snapR(s), perfect = ok && dd < perfectR(s);
  dragEl.classList.remove('magnet');
  if (ok) {
    const c = toClient(s.x + s.w / 2, s.y + s.h / 2);
    flyTo(c.x, c.y, 1, () => {
      endDrag();
      addPlaced(scene, s, true); placed.add(s.n);
      combo++; if (perfect) R.perfect++;
      R.minTier = Math.min(R.minTier, tier());
      R.placed = [...placed]; save();
      Sound.play('stick', combo); if (perfect) Sound.play('perfect', combo);
      if (navigator.vibrate) navigator.vibrate(perfect ? [12, 40, 12] : 18);
      burst(s.x + s.w / 2, s.y + s.h / 2, perfect);
      showCombo(); afterPlace();
    });
  } else {
    if (gh) { setNear(gh, false); if (!d.moved) setTimeout(() => gh.classList.remove('hint'), 1600); else gh.classList.remove('hint'); }
    if (d.moved) { combo = 0; hideCombo(); Sound.play('back'); }
    flyTo(d.home.x, d.home.y, .35, () => { d.cell.style.visibility = ''; endDrag(); });
    if (!d.moved) toast(gh && !gh.classList.contains('off') ? `「${s.name}」贴在闪烁的轮廓上` : `打开参考图，找找「${s.name}」在哪`);
  }
}
function afterPlace() {
  updateHeader();
  if (placed.size === sc.stickers.length) { renderTabs(); renderSheet(); return setTimeout(finishRestore, 450); }
  const left = sc.stickers.filter(x => x.page === page && !placed.has(x.n)).length;
  if (left === 0) {
    const next = firstOpenPage();
    toast(`这一页贴完了，翻到「${sc.pages[next]}」`);
    setTimeout(() => { page = next; renderTabs(); renderSheet(); }, 500);
  } else { renderTabs(); renderSheet(); }
}

/* ================= 爽感 ================= */
function burst(cx, cy, perfect) {
  const grp = g('burst'), n = perfect ? 10 : 5, cols = ['#ffd95e', '#f28b9b', '#8fc1b5', '#fff3b0', '#7fb3e0'];
  let html = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * .5, r = (perfect ? 26 : 14) + Math.random() * 14;
    html += `<g transform="translate(${cx} ${cy})"><path class="pt" d="M0 -3.4L1 -1L3.4 0L1 1L0 3.4L-1 1L-3.4 0L-1 -1Z" fill="${cols[i % 5]}" stroke="#fff" stroke-width=".6" style="--dx:${(Math.cos(a) * r).toFixed(1)}px;--dy:${(Math.sin(a) * r).toFixed(1)}px"/></g>`;
  }
  if (perfect) html += `<g transform="translate(${cx} ${cy - 8})"><text class="ptxt">完美</text></g>`;
  grp.innerHTML = html; scene.querySelector('.spark').append(grp);
  setTimeout(() => grp.remove(), 1000);
}
function showCombo() { const el = $('#combo'); if (combo < 2) return hideCombo(); el.textContent = `连贴 ×${combo}`; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('show', 'bump'); }
function hideCombo() { $('#combo').classList.remove('show'); }

/* ================= 完成 ================= */
function showDone(title, html, buttons) {
  $('#doneTitle').textContent = title; $('#doneText').innerHTML = html;
  const row = $('#doneRow'); row.innerHTML = '';
  for (const [label, fn, pri] of buttons) { const b = document.createElement('button'); b.className = pri ? 'pri' : 'sec'; b.textContent = label; b.onclick = fn; row.append(b); }
  setTimeout(() => $('#done').classList.add('show'), 900);
}
function hideDone() { $('#done').classList.remove('show'); }
function finishRestore() {
  flushTime(); R.done = true;
  const minT = Math.min(R.minTier, 2), master = minT === 2 && R.hints === 0;
  R.master = R.master || master; R.bestTier = Math.max(R.bestTier, minT); save();
  scene.classList.add('alive'); Sound.play('done'); hideCombo(); showRef = false; renderRef();
  showDone(sc.doneTitle,
    `用时 ${fmtTime(R.time)} · 完美贴合 ${R.perfect}/${sc.stickers.length}<br>难度：${TIERS[minT]} · 提示 ${R.hints} 次` +
    (master ? '<br><b>无轮廓、无提示，高手达成！</b>' : '') + '<br><span class="sub">点点场景里的东西试试；「装饰」页解锁了</span>',
    [['回首页', goHome], ['再贴一次', resetRestore], ['装饰一下', enterDecor, true]]);
  renderTools(); renderTabs();
}
function enterDecor() { hideDone(); page = decorIdx(); renderTabs(); renderSheet(); toast('装饰要摆在合理的地方，点一下装饰能翻面，拖回贴纸页就收起来'); }
function finishFree() {
  const core = F.objs.filter(o => o.n).length;
  if (core < sc.free.minItems) return toast(`再摆 ${sc.free.minItems - core} 件就能完成`);
  const { pct, res } = scoreFree(); F.done = true; F.best = Math.max(F.best, pct); save();
  editing = false; scene.classList.add('alive'); Sound.play('done'); renderTools();
  const stars = pct >= 85 ? '★★★' : pct >= 60 ? '★★☆' : '★☆☆';
  const ok = res.filter(x => x.ok).map(x => '✓ ' + x.r.ok), no = res.filter(x => !x.ok).slice(0, 2).map(x => x.r.no);
  showDone(`温馨度 ${pct}　${stars}`,
    ok.slice(0, 4).join('<br>') + (ok.length > 4 ? `<br>……还有 ${ok.length - 4} 条` : '') +
    (no.length ? `<br><span class="sub">下次试试：${no.join('；')}</span>` : '<br><b>全部做到了！</b>'),
    [['回首页', goHome], ['换个摆法', clearFree], ['继续布置', continueFree, true]]);
}
function continueFree() { hideDone(); editing = true; scene.classList.remove('alive'); renderTools(); }
function enterView() { document.body.classList.add('viewing'); hideDone(); fitScene(); }
$('#unviewBtn').onclick = () => { document.body.classList.remove('viewing'); fitScene(); };

/* ================= 点场景 ================= */
scene.addEventListener('pointerdown', e => {
  if (dragging || !sc) return;
  const el = e.target.closest('.obj');
  if (el) {
    const o = userObjs().find(x => x.id === el.dataset.id);
    const movable = o && (mode === 'free' ? editing : !!o.k);
    if (movable) return startDrag(e, defOf(o), null, 'move', o, el);
    if (scene.classList.contains('alive')) {
      const d = el.dataset.n ? byN(+el.dataset.n) : defOf(o || {}), inner = el.querySelector('.inner');
      if (inner) { inner.classList.remove('pop', 'boing'); void inner.getBoundingClientRect(); inner.classList.add('boing'); }
      if (d) Sound.play(d.tap || 'pluck', d.n || 3);
    }
    return;
  }
  const gh = e.target.closest('.ghost:not(.off)');
  if (gh && mode === 'restore') {
    const s = byN(+gh.dataset.n);
    if (page !== s.page) { page = s.page; renderTabs(); renderSheet(); }
    flashCell(s.n); toast(`这里贴「${s.name}」`);
  }
});

/* ================= 杂项 ================= */
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
$('#backBtn').onclick = goHome;
$('#clearBtn').onclick = () => { if (confirm('清空所有场景的进度？')) { store = {}; save(); renderHome(); } };
function fitScene() {
  if ($('#game').hidden) return;
  const wrap = $('.scene-wrap'), card = $('.basecard');
  card.style.height = '0px';
  const W = wrap.clientWidth, H = wrap.clientHeight - 8, pad = 12;
  let w = W, h = (w - pad) * 460 / 360 + pad;
  if (h > H) { h = H; w = (h - pad) * 360 / 460 + pad; }
  card.style.width = Math.floor(w) + 'px'; card.style.height = Math.floor(h) + 'px';
}
window.addEventListener('resize', fitScene);
document.addEventListener('visibilitychange', () => { if (document.hidden && sc) { flushTime(); save(); } });

/* ================= 启动与调试参数 ================= */
// ?scene=room&mode=free&preset=ref|mix   布置模式预摆（顺便检验规则）
// ?scene=tea&fill=10|all&decor&card&tier=2&ref   还原模式预贴
window.__fails = [];
function autoPlace(def, x, y) {
  const list = userObjs(), spot = findSpot(def, x, y, worldObjs());
  if (!spot) { window.__fails.push(def.name); return null; }
  const o = { id: uid(), x: spot.x, y: spot.y, flip: false, put: spot.put, parent: spot.parent || null }; if (def.k) o.k = def.k; else o.n = def.n;
  list.push(o); return o;
}
function autoDecor() {   // 扫描场景，给每件装饰找一个合法位置
  for (const d of sc.decor || []) {
    let done = false;
    for (let y = 0; y < 460 && !done; y += 6) for (let x = 0; x < 360 && !done; x += 10) {
      const spot = findSpot(d, x, y, worldObjs());
      if (spot && Math.abs(spot.x - x) < 6 && Math.abs(spot.y - y) < 6) { R.decor.push({ id: uid(), k: d.k, x: spot.x, y: spot.y, flip: false, put: spot.put, parent: spot.parent || null }); done = true; }
    }
    if (!done) window.__fails.push(d.name);
  }
}
const MIX = {   // 小房间的另一种摆法：床在右、书桌在左
  1: [40, 380], 2: [30, 60], 3: [16, 50], 4: [176, 246, 1], 5: [16, 268, 1], 6: [200, 150], 7: [10, 26], 8: [200, 82], 9: [318, 88],
  10: [206, 150], 11: [206, 184], 12: [276, 268], 13: [40, 210], 14: [84, 236], 15: [150, 402], 16: [60, 296], 17: [118, 296],
  18: [300, 404], 19: [226, 250], 20: [196, 420],
};
(() => {
  const q = new URLSearchParams(location.search), id = q.get('scene');
  if (q.has('reset')) { store = {}; save(); }
  if (!(id && SCENES.some(s => s.id === id))) return renderHome();
  const m = q.get('mode') === 'free' ? 'free' : 'restore', preset = q.get('preset'), fill = q.get('fill');
  sc = SCENES.find(s => s.id === id); mode = m; R = recR(id); F = recF(id);
  if (m === 'free' && preset) {
    slot(id).f = freshF(); F = recF(id);
    for (const s of sc.stickers) {
      const p = preset === 'mix' ? MIX[s.n] : [s.x, s.y];
      const o = p && autoPlace(s, p[0], p[1]);
      if (o && p[2]) flipObj(o, F.objs);
    }
    if (preset === 'mix') { autoPlace(sc.decor.find(d => d.k === 'painting'), 40, 200); autoPlace(sc.decor.find(d => d.k === 'cushion'), 200, 276); autoPlace(sc.decor.find(d => d.k === 'floorlamp'), 330, 330); }
    save();
  }
  if (m === 'restore' && fill) {
    const n = fill === 'all' ? sc.stickers.length : +fill;
    slot(id).r = Object.assign(freshR(), { placed: sc.stickers.slice(0, n).map(x => x.n), done: n >= sc.stickers.length, perfect: Math.floor(n * .6), time: 185000, minTier: 0 });
    R = recR(id); placed = new Set(R.placed);
    if (q.has('decor')) autoDecor();
  }
  if (q.has('tier')) R.tier = +q.get('tier');
  save();
  openScene(id, m);
  if (q.has('ref')) toggleRef();
  if (q.has('card')) { if (m === 'free') finishFree(); else finishRestore(); }
})();
