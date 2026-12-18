// 场景 3：听雨茶舍（国风）
(() => {
  const R = rng(7);
  const drops = rep(60, () => {
    const x = Math.round(R() * 420 - 10), d = (R() * 1.2).toFixed(2), du = (0.7 + R() * 0.5).toFixed(2), len = 10 + Math.round(R() * 8);
    return `<path class="drop" d="M${x} -24l-4 ${len}" style="animation-delay:-${d}s;animation-duration:${du}s"/>`;
  });
  const lattice = (x, y, w, h) => {
    let d = '';
    for (let i = x + 10; i < x + w; i += 10) d += `M${i} ${y}V${y + h}`;
    for (let j = y + 10; j < y + h; j += 10) d += `M${x} ${j}H${x + w}`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#efe2c6" ${INK}/><path d="${d}" stroke="#b58660" stroke-width="1.4"/>
            <rect x="${x + w/2 - 14}" y="${y + h/2 - 14}" width="28" height="28" fill="#efe2c6" stroke="#b58660" stroke-width="1.6"/>`;
  };
  const blossom = (cx, cy, r) => `<g>${rep(5, i => { const a = i * 72 * Math.PI / 180; return `<circle cx="${(cx + r*0.9*Math.sin(a)).toFixed(1)}" cy="${(cy - r*0.9*Math.cos(a)).toFixed(1)}" r="${r*0.75}" fill="#f6c0cb" stroke="#d98a9b" stroke-width=".6"/>`; })}<circle cx="${cx}" cy="${cy}" r="${r*0.45}" fill="#f4d06f"/></g>`;
  const char = (s, x, y0, step, size, fill) => [...s].map((c, i) => `<text x="${x}" y="${y0 + i*step}" text-anchor="middle" font-size="${size}" fill="${fill}" font-family="'Songti SC','STSong','SimSun',serif" font-weight="700">${c}</text>`).join('');

  SCENES.push({
    id: 'tea', title: '听雨茶舍', tag: '国风', doneTitle: '下雨啦，进来喝杯茶',
    pages: ['屋舍', '陈设', '点缀'],
    level: 1, zones: { floor: [404, 456], sky: { x0: 0, y0: 0, x1: 360, y1: 86 } },
    places: { floor: '石板地上', 'on:table': '茶桌上', sky: '天上' },
    base: `
      <defs>
        <linearGradient id="tea-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeae4"/><stop offset="1" stop-color="#f3efe2"/></linearGradient>
        <linearGradient id="tea-rain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55646f"/><stop offset="1" stop-color="#8b9a9c"/></linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#tea-sky)"/>
      <rect class="night" width="360" height="460" fill="url(#tea-rain)"/>
      <path d="M0 122Q40 82 80 104T160 92T250 100T360 86V170H0Z" fill="#c5d3cc"/>
      <path d="M0 140Q60 112 120 130T240 118T360 128V170H0Z" fill="#b2c4bb" opacity=".85"/>
      <rect x="0" y="130" width="360" height="270" fill="#f4f1ea"/>
      <path d="M0 132h360" stroke="#dcd6c8" stroke-width="2"/>
      <rect x="0" y="380" width="360" height="22" fill="#d4d2cb"/>
      <path d="M0 391h360M30 380v11M90 380v11M150 380v11M210 380v11M270 380v11M330 380v11M60 391v11M120 391v11M180 391v11M240 391v11M300 391v11" stroke="#bdbab2" stroke-width="1"/>
      <rect x="0" y="402" width="360" height="58" fill="#c7cbc7"/>
      <path d="M0 422h360M0 442h360M40 402v20M110 402v20M190 402v20M270 402v20M70 422v20M150 422v20M230 422v20M320 422v20M20 442v18M100 442v18M180 442v18M260 442v18" stroke="#adb2ae" stroke-width="1"/>
      <rect class="dim" x="0" y="130" width="360" height="330" fill="#1d2a35"/>
      <g class="alive-only" fill="none" stroke="#e3edf0" stroke-width="1">
        <ellipse class="ripple" cx="60" cy="430" rx="10" ry="3"/><ellipse class="ripple" cx="250" cy="448" rx="10" ry="3" style="animation-delay:.7s"/>
        <ellipse class="ripple" cx="320" cy="418" rx="10" ry="3" style="animation-delay:1.3s"/>
      </g>`,
    fx: `<g class="alive-only rain" stroke="#e6eef2" stroke-width="1.1" stroke-linecap="round" opacity=".75">${drops}</g>`,
    stickers: [
      {n:1, page:0, layer:1, name:'屋檐', x:6, y:90, w:348, h:54, badge:[80,30], svg:
        `<path d="M40 10H308L338 38Q344 42 352 34L348 48H0L-4 34Q4 42 10 38Z" fill="#66737c" ${INK}/>
         <path d="${rep(25, i => `M${30 + i*12} 12V46`)}" stroke="#57636b" stroke-width="1.2"/>
         <rect x="36" y="0" width="276" height="10" rx="4" fill="#4e5a63" ${INK}/>
         <path d="M36 5q-10 -8 -16 2M312 5q10 -8 16 2" fill="none" stroke="#4e5a63" stroke-width="3" stroke-linecap="round"/>
         <rect x="0" y="47" width="348" height="7" fill="#8b5a3c" ${INK}/>`},
      {n:2, page:0, layer:1, name:'木门窗', x:40, y:170, w:280, h:200, badge:[221,120], svg:
        `${lattice(14, 14, 90, 148)}${lattice(176, 14, 90, 148)}
         <rect x="108" y="14" width="64" height="186" fill="#5a4a3e" ${INK}/>
         <rect class="alive-only" x="108" y="14" width="64" height="186" fill="#ffcf7a" opacity=".35"/>
         <rect x="14" y="164" width="90" height="36" fill="#a36f4a" ${INK}/><rect x="176" y="164" width="90" height="36" fill="#a36f4a" ${INK}/>
         <rect x="24" y="172" width="70" height="20" rx="2" fill="none" stroke="#8b5a3c" stroke-width="1.2"/><rect x="186" y="172" width="70" height="20" rx="2" fill="none" stroke="#8b5a3c" stroke-width="1.2"/>
         <rect x="0" y="0" width="10" height="200" fill="#8b5a3c" ${INK}/><rect x="270" y="0" width="10" height="200" fill="#8b5a3c" ${INK}/>
         <rect x="0" y="0" width="280" height="12" fill="#8b5a3c" ${INK}/>`},
      {n:3, page:0, layer:1, name:'匾额', x:118, y:132, w:124, h:34, svg:
        `<rect width="124" height="34" rx="3" fill="#3b2f2a" ${INK}/>
         <rect x="4" y="4" width="116" height="26" fill="none" stroke="#c9a45c" stroke-width="1.2"/>
         <text x="62" y="24" text-anchor="middle" font-size="17" font-weight="700" letter-spacing="5" fill="#e7c77a" font-family="'Kaiti SC','STKaiti','KaiTi','Songti SC',serif">听雨茶舍</text>`},
      {n:4, page:0, layer:1, name:'竹子', x:0, y:142, w:64, h:260, svg:
        `<g class="sway">${[8, 26, 44].map((x, k) => `<rect x="${x}" y="${k*14}" width="6" height="${260 - k*14}" fill="#8db57d" ${INK}/>
           ${rep(6, j => `<path d="M${x-1} ${k*14 + 30 + j*38}h8" stroke="#5d8a55" stroke-width="1.6"/>`)}`).join('')}
         ${[[16,20,-40],[34,40,35],[54,60,30],[4,80,-35],[30,96,-20],[50,120,40],[14,140,-30],[40,168,25],[6,196,-45],[56,30,50]].map(([x,y,r]) =>
           `<ellipse cx="${x}" cy="${y}" rx="11" ry="3.4" transform="rotate(${r} ${x} ${y})" fill="${r > 0 ? '#6f9e66' : '#85b37a'}" stroke="#4f7a4a" stroke-width=".8"/>`).join('')}</g>`},
      {n:5, page:0, layer:1, name:'石阶', x:128, y:368, w:104, h:34, svg:
        `<rect x="8" y="0" width="88" height="14" rx="2" fill="#bcbfba" ${INK}/>
         <rect x="0" y="14" width="104" height="18" rx="2" fill="#a9aca7" ${INK}/>
         <path d="M30 4h20M60 20h24" stroke="#d3d5d1" stroke-width="1.4"/>`},

      {n:6, page:1, layer:2, name:'灯笼', x:84, y:144, w:192, h:56, tap:'chime', svg:
        `${[10, 182].map(cx => `<circle class="alive-only" cx="${cx}" cy="30" r="40" fill="url(#glow)"/>
         <g class="sway"><path d="M${cx} 0v8" stroke="#5b463a" stroke-width="1.2"/>
         <rect x="${cx-6}" y="7" width="12" height="4" rx="1" fill="#3b2f2a"/>
         <rect x="${cx-10}" y="11" width="20" height="30" rx="7" fill="#fbf3e0" ${INK}/>
         <path d="M${cx-10} 18h20M${cx-10} 34h20" stroke="#e2c9a0" stroke-width="1"/>
         <text x="${cx}" y="31" text-anchor="middle" font-size="10" font-weight="700" fill="#c8553d" font-family="'Songti SC',serif">茶</text>
         <rect x="${cx-6}" y="41" width="12" height="3.5" rx="1" fill="#3b2f2a"/>
         <path d="M${cx-2} 45v10M${cx} 45v11M${cx+2} 45v10" stroke="#c8553d" stroke-width="1.2"/></g>`).join('')}`},
      {n:7, page:1, layer:2, name:'竹帘', x:54, y:182, w:90, h:66, svg:
        `<path d="M10 0v58M80 0v58" stroke="#8b5a3c" stroke-width="1"/>
         <rect x="0" y="0" width="90" height="58" fill="#dcc28a" ${INK}/>
         <path d="${rep(13, i => `M1 ${4 + i*4.2}H89`)}" stroke="#c4a669" stroke-width="1"/>
         <rect x="-2" y="54" width="94" height="10" rx="5" fill="#c9a865" ${INK}/>
         <path d="M12 54v12M78 54v12" stroke="#8b5a3c" stroke-width="1.4"/>`},
      {n:8, page:1, layer:2, name:'对联', x:130, y:190, w:100, h:122, svg:
        `<rect x="0" y="0" width="17" height="122" fill="#c8553d" ${INK}/>${char('一盏清茶', 8.5, 25, 26, 13, '#2f2a26')}
         <rect x="83" y="0" width="17" height="122" fill="#c8553d" ${INK}/>${char('半日偷闲', 91.5, 25, 26, 13, '#2f2a26')}`},
      {n:9, page:1, layer:2, name:'山水画', x:160, y:204, w:40, h:96, svg:
        `<rect x="3" y="4" width="34" height="86" fill="#f6f0e1" ${INK}/>
         <path d="M6 64q6 -18 12 -6q5 -22 12 -4q3 -6 6 0" fill="none" stroke="#7d8a86" stroke-width="1.4"/>
         <path d="M6 72q8 -8 14 -2t12 -3" fill="none" stroke="#a9b5b0" stroke-width="1.2"/>
         <path d="M14 30q4 -10 8 0" fill="none" stroke="#a9b5b0" stroke-width="1"/>
         <rect x="27" y="78" width="5" height="6" fill="#c8553d"/>
         <rect x="0" y="0" width="40" height="5" rx="2" fill="#6b4a35" ${INK}/>
         <rect x="-2" y="89" width="44" height="6" rx="3" fill="#6b4a35" ${INK}/>`},
      {n:10, page:1, layer:2, name:'茶桌', surfaces:[{id:'table', x0:2, x1:142, y:0}], x:108, y:318, w:144, h:54, svg:
        `<rect x="12" y="16" width="8" height="38" fill="#5a3d2c" ${INK}/><rect x="124" y="16" width="8" height="38" fill="#5a3d2c" ${INK}/>
         <rect x="8" y="9" width="128" height="9" fill="#5a3d2c" ${INK}/>
         <path d="M20 18q52 14 104 0" fill="none" stroke="#5a3d2c" stroke-width="3"/>
         <rect x="0" y="0" width="144" height="10" rx="3" fill="#6b4a35" ${INK}/>`},

      {n:11, page:2, layer:3, name:'茶具', x:130, y:296, w:100, h:24, tap:'pour', svg:
        `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round">
           <path d="M52 -2q-3 -5 0 -9t0 -9"/><path d="M70 -2q-3 -5 0 -9t0 -9"/><path d="M88 -2q-3 -5 0 -9t0 -9"/></g>
         <path d="M28 12q8 -4 10 -10" fill="none" stroke="#5b463a" stroke-width="4" stroke-linecap="round"/>
         <path d="M28 12q8 -4 10 -10" fill="none" stroke="#8fb3a3" stroke-width="2.2" stroke-linecap="round"/>
         <path d="M3 11q-6 4 0 9" fill="none" stroke="#5b463a" stroke-width="2"/>
         <ellipse cx="16" cy="15" rx="14" ry="9" fill="#8fb3a3" ${INK}/>
         <path d="M8 7h16" stroke="#5b463a" stroke-width="1.2"/><circle cx="16" cy="4.5" r="2.4" fill="#8fb3a3" ${INK}/>
         ${[44, 62, 80].map(x => `<path d="M${x} 12h16l-3 11h-10z" fill="#f6f0e1" ${INK}/><path d="M${x+1} 15h14" stroke="#8fb3a3" stroke-width="1.2"/>`).join('')}`},
      {n:12, page:2, layer:3, name:'鼓凳', x:96, y:338, w:168, h:38, badge:[150,22], svg:
        `${[0, 132].map(x => `<rect x="${x}" y="6" width="36" height="30" rx="10" fill="#8b5a3c" ${INK}/>
         <ellipse cx="${x+18}" cy="7" rx="18" ry="5" fill="#a36f4a" ${INK}/>
         ${rep(5, i => `<circle cx="${x+5 + i*6.5}" cy="13" r="1" fill="#e7c77a"/><circle cx="${x+5 + i*6.5}" cy="31" r="1" fill="#e7c77a"/>`)}`).join('')}`},
      {n:13, page:2, layer:3, name:'石灯', x:286, y:316, w:46, h:86, svg:
        `<rect x="8" y="76" width="30" height="10" rx="2" fill="#a9aca7" ${INK}/>
         <rect x="17" y="46" width="12" height="32" fill="#bcbfba" ${INK}/>
         <rect x="9" y="22" width="28" height="26" rx="2" fill="#bcbfba" ${INK}/>
         <rect x="15" y="28" width="16" height="14" rx="2" fill="#6d706c"/>
         <rect class="alive-only" x="15" y="28" width="16" height="14" rx="2" fill="#ffd27a"/>
         <circle class="alive-only" cx="23" cy="35" r="24" fill="url(#glow)"/>
         <path d="M0 22L23 6L46 22Z" fill="#a9aca7" ${INK}/>
         <circle cx="23" cy="4" r="3" fill="#a9aca7" ${INK}/>`},
      {n:14, page:2, layer:3, name:'荷花缸', x:6, y:352, w:68, h:52, tap:'plop', svg:
        `<path d="M4 14h60q2 30 -12 38h-36q-14 -8 -12 -38z" fill="#6f8f99" ${INK}/>
         <path d="M8 26q26 6 52 0" stroke="#5c7a84" stroke-width="1.4" fill="none"/>
         <ellipse cx="34" cy="14" rx="30" ry="6" fill="#9cc3c9" ${INK}/>
         <g class="alive-only"><ellipse class="ripple" cx="22" cy="14" rx="5" ry="1.6" fill="none" stroke="#e3edf0"/></g>
         <ellipse cx="22" cy="12" rx="12" ry="4" fill="#6f9e66" ${INK}/><path d="M22 12l10 -2" stroke="#4f7a4a" stroke-width="1"/>
         <ellipse cx="48" cy="13" rx="9" ry="3" fill="#85b37a" ${INK}/>
         <path d="M40 10V-4" stroke="#4f7a4a" stroke-width="1.4"/>
         <path d="M40 -4q-8 -4 -6 -12q4 2 6 8q2 -6 6 -8q2 8 -6 12z" fill="#f6c0cb" stroke="#d98a9b" stroke-width=".8"/>`},
      {n:15, page:2, layer:3, name:'油纸伞', x:70, y:294, w:24, h:78, svg:
        `<path d="M12 6V74q0 4 -4 4" fill="none" stroke="#8b5a3c" stroke-width="2" stroke-linecap="round"/>
         <path d="M12 2L22 52Q12 58 2 52Z" fill="#c8553d" ${INK}/>
         <path d="M12 2L8 54M12 2L16 54M12 2L12 56" stroke="#a83228" stroke-width=".9"/>
         <path d="M4 40q8 4 16 0" stroke="#e7c77a" stroke-width="1.4" fill="none"/>`},
      {n:16, page:2, layer:3, name:'梅花枝', x:236, y:24, w:124, h:96, svg:
        `<path d="M124 6Q90 20 70 40T30 70Q16 80 4 78M84 30Q92 52 110 62M56 50Q48 30 52 14" fill="none" stroke="#5a3d2c" stroke-width="4" stroke-linecap="round"/>
         <path d="M124 6Q90 20 70 40T30 70Q16 80 4 78M84 30Q92 52 110 62M56 50Q48 30 52 14" fill="none" stroke="#7a5640" stroke-width="2" stroke-linecap="round"/>
         ${[[100,16,5],[74,36,5.5],[46,58,5],[18,76,4.5],[100,56,5],[54,22,4.5],[30,66,3.5],[112,64,4],[64,44,3.5]].map(([x,y,r]) => blossom(x, y, r)).join('')}
         ${[[88,26],[38,68],[50,12],[8,78]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#e88ea0"/>`).join('')}`},
      {n:17, page:2, layer:3, name:'燕子', x:30, y:36, w:76, h:34, tap:'chirp', svg:
        `<g class="bob">${[[0,10,1],[44,0,.8]].map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">
           <path d="M0 14Q12 2 22 12Q28 6 40 2Q32 12 30 18L36 30L26 20Q16 22 0 14Z" fill="#2f3a44" ${INK}/>
           <path d="M18 15q4 2 8 0" stroke="#f4f1ea" stroke-width="1.2" fill="none"/></g>`).join('')}</g>`},
      {n:18, page:2, layer:3, name:'青苔石', x:150, y:404, w:64, h:26, svg:
        `<path d="M4 26q-4 -14 10 -18q10 -10 24 -4q16 -2 22 10q4 6 0 12z" fill="#a9aca7" ${INK}/>
         <path d="M10 12q12 -8 24 -6q14 0 20 8" fill="none" stroke="#7ea86f" stroke-width="4" stroke-linecap="round"/>
         <path d="M2 26q2 -8 4 0M58 26q2 -9 4 0M30 26q1 -6 3 0" stroke="#6f9e66" stroke-width="1.4" fill="none"/>`},
    ],
    decor: [
      {k:'teapet', name:'茶宠', w:18, h:14, put:['on:table'], tap:'plop', svg:
        `<ellipse cx="9" cy="9" rx="8" ry="5" fill="#a36f4a" ${INK}/><circle cx="5" cy="5" r="3.4" fill="#a36f4a" ${INK}/>
         <circle cx="4" cy="4" r=".9" fill="#2f2a26"/><path d="M12 6q3 -3 5 0" fill="none" stroke="#7a5640" stroke-width="1"/>`},
      {k:'incense', name:'香炉', w:20, h:24, put:['on:table','floor'], svg:
        `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"><path d="M10 6q-3 -5 0 -9t0 -9"/></g>
         <path d="M10 10V4" stroke="#c8553d" stroke-width="1"/>
         <path d="M2 10h16q0 10 -8 10t-8 -10z" fill="#b08a4a" ${INK}/>
         <path d="M5 19l-2 5M15 19l2 5" stroke="#8b6a35" stroke-width="2" stroke-linecap="round"/>`},
      {k:'bonsai', name:'盆景', w:38, h:34, put:['floor','on:table'], svg:
        `<path d="M19 26q-2 -10 4 -16" fill="none" stroke="#5a3d2c" stroke-width="3" stroke-linecap="round"/>
         <ellipse cx="25" cy="10" rx="10" ry="5" fill="#5d8a55" ${INK}/><ellipse cx="12" cy="16" rx="8" ry="4" fill="#6f9e66" ${INK}/>
         <path d="M2 26h34l-4 8H6z" fill="#7d8a86" ${INK}/>`},
      {k:'foldfan', name:'折扇', w:32, h:18, put:['on:table'], svg:
        `<path d="M16 17L1 5Q16 -4 31 5Z" fill="#f6f0e1" ${INK}/>
         <path d="M16 17L5 3M16 17L11 1M16 17L16 0M16 17L21 1M16 17L27 3" stroke="#b58660" stroke-width=".8"/>
         <path d="M8 6q4 -2 6 1" fill="none" stroke="#7d8a86" stroke-width="1"/><circle cx="16" cy="17" r="1.4" fill="#5a3d2c"/>`},
      {k:'blackcat', name:'小黑猫', w:30, h:30, put:['floor'], tap:'meow', svg:
        `<path d="M24 28q8 -2 4 -12" fill="none" stroke="#2f2a26" stroke-width="3" stroke-linecap="round"/>
         <ellipse cx="15" cy="22" rx="10" ry="8" fill="#2f2a26"/>
         <path d="M6 8l2 -7l5 5M22 8l-2 -7l-5 5" fill="#2f2a26"/><circle cx="14" cy="10" r="8" fill="#2f2a26"/>
         <ellipse cx="11" cy="10" rx="1.6" ry="2.2" fill="#f4d06f"/><ellipse cx="17" cy="10" rx="1.6" ry="2.2" fill="#f4d06f"/>`},
      {k:'skylantern', name:'孔明灯', w:22, h:30, put:['sky'], tap:'chime', svg:
        `<circle class="alive-only" cx="11" cy="14" r="22" fill="url(#glow)"/>
         <g class="bob"><path d="M3 2h16l-2 22H5z" fill="#f7c784" ${INK}/><path d="M5 24h12" stroke="#c8553d" stroke-width="2"/>
         <path d="M7 6l-1 16M15 6l1 16" stroke="#e0a95a" stroke-width=".8"/></g>`},
    ],
  });
})();
