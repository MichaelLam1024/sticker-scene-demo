// 场景共用的小工具。所有图案都是原创矢量图。
window.SCENES = [];
const INK = 'stroke="#5b463a" stroke-width="1.2" stroke-linejoin="round"';
const ink = (c, w) => `stroke="${c || '#5b463a'}" stroke-width="${w || 1.2}" stroke-linejoin="round"`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// 固定种子的伪随机数，保证每次画出来一样
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
