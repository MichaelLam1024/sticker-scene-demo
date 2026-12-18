// 所有音效都用 WebAudio 现场合成，不依赖外部素材
const Sound = (() => {
  let ctx = null, on = true;
  const ac = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function noise(dur, crackle) {
    const a = ctx, len = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * (Math.random() < crackle ? 1 : .22) * Math.sin(Math.PI * Math.min(1, t * 1.15)); }
    return b;
  }
  function tone({ type = 'sine', f0, f1, dur, vol = .3, at = 0, lp }) {
    const a = ctx, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    let node = o.connect(g);
    if (lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node = g.connect(f); }
    node.connect(a.destination); o.start(t); o.stop(t + dur + .02);
  }
  function hiss({ dur, f0, f1, q = .9, vol = .4, crackle = .05, type = 'bandpass', at = 0 }) {
    const a = ctx, t = a.currentTime + at, s = a.createBufferSource(); s.buffer = noise(dur, crackle);
    const f = a.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(t);
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  const lib = {
    peel: () => hiss({ dur: .26, f0: 1400, f1: 5200, vol: .5 }),
    stick: (combo = 0) => { const k = Math.pow(1.06, Math.min(combo, 12)); tone({ f0: 240 * k, f1: 80 * k, dur: .13, vol: .55 }); hiss({ dur: .03, f0: 2500, type: 'highpass', vol: .35, crackle: .3 }); },
    perfect: (combo = 0) => { const i = Math.min(combo, 6); tone({ f0: PENTA[i + 1], dur: .3, vol: .16, at: .04 }); tone({ f0: PENTA[i + 1] * 2, dur: .25, vol: .07, at: .07 }); },
    back: () => tone({ type: 'triangle', f0: 360, f1: 220, dur: .16, vol: .18 }),
    done: () => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone({ f0: f, dur: .6, vol: .2, at: i * .11 })),
    pluck: n => tone({ type: 'triangle', f0: PENTA[n % PENTA.length], dur: .35, vol: .2 }),
    meow: () => { const a = ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(860, t + .16); o.frequency.linearRampToValueAtTime(480, t + .5);
      f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2000, t + .18); f.frequency.linearRampToValueAtTime(800, t + .5); f.Q.value = 3;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .55);
      o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + .6); },
    woof: () => { tone({ type: 'square', f0: 220, f1: 120, dur: .12, vol: .22, lp: 900 }); tone({ type: 'square', f0: 230, f1: 120, dur: .14, vol: .22, lp: 900, at: .18 }); },
    cluck: () => [0, .1, .2].forEach(at => tone({ type: 'triangle', f0: 700, f1: 420, dur: .07, vol: .2, at })),
    cheep: () => [0, .12, .26].forEach((at, i) => tone({ f0: 2400 + i * 200, f1: 3200, dur: .06, vol: .1, at })),
    chirp: () => [0, .08, .16, .3].forEach((at, i) => tone({ f0: 2800 + (i % 2) * 600, f1: 3600, dur: .05, vol: .08, at })),
    chime: () => [1568, 2093, 2637].forEach((f, i) => tone({ f0: f, dur: .9, vol: .09, at: i * .09 })),
    ding: () => { tone({ f0: 1318.5, dur: .7, vol: .18 }); tone({ f0: 2637, dur: .4, vol: .05 }); },
    click: () => { tone({ type: 'square', f0: 1800, dur: .03, vol: .08 }); tone({ type: 'square', f0: 1200, dur: .03, vol: .06, at: .06 }); },
    tick: () => [0, .25, .5].forEach(at => tone({ type: 'square', f0: 2200, dur: .02, vol: .06, at })),
    type: () => [0, .07, .15, .2, .3].forEach(at => hiss({ dur: .03, f0: 3000, type: 'highpass', vol: .25, crackle: .4, at })),
    squeak: () => tone({ f0: 900, f1: 1500, dur: .15, vol: .15 }),
    soft: () => hiss({ dur: .25, f0: 400, f1: 250, type: 'lowpass', vol: .5, crackle: .01 }),
    crinkle: () => hiss({ dur: .3, f0: 4000, q: .5, vol: .45, crackle: .25 }),
    fizz: () => hiss({ dur: .6, f0: 6000, f1: 3000, type: 'highpass', vol: .25, crackle: .12 }),
    bubble: () => [0, .09, .2].forEach((at, i) => tone({ f0: 300 + i * 80, f1: 700 + i * 100, dur: .07, vol: .15, at })),
    pour: () => hiss({ dur: .7, f0: 900, f1: 1600, q: 2, vol: .35, crackle: .02 }),
    plop: () => tone({ f0: 900, f1: 220, dur: .15, vol: .25 }),
    whoosh: () => hiss({ dur: .5, f0: 300, f1: 1400, q: 1.2, vol: .45, crackle: .01 }),
    pop: () => tone({ f0: 600, f1: 1200, dur: .08, vol: .18 }),
    rip: () => hiss({ dur: .18, f0: 3000, f1: 1200, vol: .4, crackle: .1 }),
    quack: () => [0, .16].forEach(at => tone({ type: 'sawtooth', f0: 480, f1: 330, dur: .12, vol: .16, lp: 1400, at })),
    crackle: () => [0, .05, .13, .2, .31, .4].forEach(at => hiss({ dur: .03, f0: 1800, type: 'highpass', vol: .5, crackle: .5, at })),
    strum: () => [196, 247, 294, 392, 494].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 1.2, vol: .1, at: i * .03 })),
    hoot: () => [0, .35].forEach(at => tone({ f0: 420, f1: 380, dur: .28, vol: .18, at })),
    flip: () => hiss({ dur: .12, f0: 1800, f1: 3600, vol: .3, crackle: .03 }),
  };
  return {
    unlock: ac,
    play(name, ...args) { if (!on || !ac() || !lib[name]) return; try { lib[name](...args); } catch (e) {} },
    toggle() { on = !on; return on; },
    get on() { return on; },
  };
})();
