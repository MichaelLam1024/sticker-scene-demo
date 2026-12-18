// 场景 5：珊瑚礁的家（奇幻海底）
(() => {
  const R = rng(23);
  const bubbles = rep(22, () => {
    const x = Math.round(10 + R() * 340), y = Math.round(300 + R() * 150), r = (1.5 + R() * 3).toFixed(1), d = (R() * 5).toFixed(2), du = (4 + R() * 3).toFixed(1);
    return `<circle class="rise" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8fbff" stroke-width="1" style="animation-delay:-${d}s;animation-duration:${du}s"/>`;
  });
  const glints = rep(16, () => `<circle class="twinkle" cx="${Math.round(R() * 360)}" cy="${Math.round(R() * 380)}" r="${(0.8 + R()).toFixed(1)}" fill="#bff6ff"/>`);
  const star = (cx, cy, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}" ${INK}/>`; };
  const fish = (x, y, s, body, fin) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M18 6l8 -5v10z" fill="${fin}" ${INK}/><ellipse cx="10" cy="6" rx="10" ry="5.5" fill="${body}" ${INK}/><circle cx="5" cy="5" r="1.2" fill="#2f3a44"/></g>`;
  const jelly = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <circle class="alive-only" cx="20" cy="16" r="30" fill="url(#glow)"/>
      <path d="M6 22q-2 12 2 20M14 22q3 14 -1 26M22 22q-3 12 2 22M30 22q3 10 -1 18" fill="none" stroke="#e9a6c4" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M0 22a20 20 0 0 1 40 0q-5 4 -10 0q-5 4 -10 0q-5 4 -10 0q-5 4 -10 0z" fill="#f7c6d8" ${INK}/>
      <path d="M8 12q4 -6 10 -7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g>`;

  SCENES.push({
    id: 'ocean', title: '珊瑚礁的家', tag: '奇幻海底', doneTitle: '小鱼们回家啦！',
    pages: ['礁石', '海底宝贝', '居民'], level: 1,
    zones: { floor: [400, 456], sky: { x0: 0, y0: 0, x1: 360, y1: 380 } },
    places: { floor: '沙地上', sky: '水里' },
    base: `
      <defs>
        <linearGradient id="sea-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e3ef"/><stop offset="1" stop-color="#4f9fc6"/></linearGradient>
        <linearGradient id="sea-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3f6e"/><stop offset="1" stop-color="#0b1d3a"/></linearGradient>
        <linearGradient id="sea-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#sea-day)"/>
      <g><path d="M50 0h40L60 300H0Z" fill="url(#sea-ray)"/><path d="M170 0h28l24 280h-84z" fill="url(#sea-ray)"/><path d="M286 0h24l46 260h-78z" fill="url(#sea-ray)"/></g>
      <rect class="night" width="360" height="460" fill="url(#sea-night)"/>
      <path d="M0 364Q30 324 60 344T120 334T200 348T280 328T360 344V410H0Z" fill="#6fb2c8" opacity=".55"/>
      <path d="M0 394Q60 382 120 392T240 388T360 394V460H0Z" fill="#f0dcae"/>
      <path d="M20 414q20 -6 40 0M120 430q24 -6 48 0M230 418q20 -6 40 0M290 444q24 -6 48 0M40 446q18 -5 36 0" fill="none" stroke="#dfc68f" stroke-width="1.4"/>
      <rect class="dim" width="360" height="460" fill="#06132b"/>
      <g class="alive-only">${glints}</g>`,
    fx: `<g class="alive-only">${bubbles}</g>`,
    stickers: [
      {n:1, page:0, layer:1, name:'礁石拱门', x:0, y:246, w:132, h:160, svg:
        `<path d="M0 160V60Q4 10 50 6Q100 0 120 40Q134 70 128 160H96V112Q90 78 66 78Q40 80 36 112V160Z" fill="#8a9fb0" ${INK}/>
         ${[[24,40,8,5],[86,28,10,6],[108,90,6,9],[14,110,6,8],[60,30,5,3]].map(([x,y,rx,ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#a7b9c6"/>`).join('')}
         ${[[40,14],[70,10],[100,22],[118,50],[8,70]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#6f9e7a"/>`).join('')}`},
      {n:2, page:0, layer:1, name:'海螺房子', x:186, y:200, w:124, h:200, tap:'bubble', svg:
        `<path d="M62 0Q30 40 14 110Q4 160 20 200H104Q120 160 110 110Q94 40 62 0Z" fill="#f4b6a0" ${INK}/>
         <path d="M58 8Q46 50 104 80M30 90Q70 110 112 122M14 142Q62 152 116 162" fill="none" stroke="#e08f7a" stroke-width="2"/>
         <circle cx="44" cy="124" r="9" fill="#cfe7ee" ${INK}/><circle cx="82" cy="100" r="8" fill="#cfe7ee" ${INK}/>
         <circle class="alive-only" cx="44" cy="124" r="8" fill="#ffd27a"/><circle class="alive-only" cx="82" cy="100" r="7" fill="#ffd27a"/>
         <path d="M48 200V172a14 14 0 0 1 28 0V200z" fill="#8b5a3c" ${INK}/><circle cx="70" cy="186" r="1.8" fill="#f4d06f"/>
         <circle class="alive-only" cx="62" cy="150" r="60" fill="url(#glow)" opacity=".6"/>`},
      {n:3, page:0, layer:1, name:'珊瑚丛', x:296, y:270, w:64, h:136, svg:
        `${[['#5b463a', 9], ['#f2836b', 6.4]].map(([c, w]) => `<path d="M32 136V72M32 102L14 72L8 42M14 72L22 48M32 84L48 54L56 26M48 54L40 32M32 72L30 30" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
         ${[[8,42],[22,48],[56,26],[40,32],[30,30]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#f7a58f" ${INK}/>`).join('')}
         ${[['#5b463a', 7], ['#f6b04f', 4.6]].map(([c, w]) => `<path d="M14 136V112L4 96M14 116L24 100" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('')}`},
      {n:4, page:0, layer:1, name:'海带', x:128, y:226, w:52, h:180, svg:
        `<g class="sway">${[[10, '#5f9e6a'], [26, '#4f8a5b'], [42, '#6fae78']].map(([x, c], i) => `
           <path d="M${x} 180Q${x-10} 140 ${x+2} 100T${x-2} ${20 + i*8}" fill="none" stroke="#3f6b4a" stroke-width="7.6" stroke-linecap="round"/>
           <path d="M${x} 180Q${x-10} 140 ${x+2} 100T${x-2} ${20 + i*8}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
           <ellipse cx="${x+7}" cy="${70 + i*12}" rx="7" ry="3" fill="${c}" transform="rotate(-30 ${x+7} ${70 + i*12})"/>
           <ellipse cx="${x-6}" cy="${126 - i*6}" rx="7" ry="3" fill="${c}" transform="rotate(30 ${x-6} ${126 - i*6})"/>`).join('')}</g>`},

      {n:5, page:1, layer:2, name:'宝箱', x:34, y:376, w:56, h:40, tap:'chime', svg:
        `<circle class="alive-only" cx="28" cy="14" r="34" fill="url(#glow)"/>
         <path d="M4 16L8 0H48L52 16Z" fill="#8b5a3c" ${INK}/>
         ${rep(6, i => `<circle cx="${12 + i*6.4}" cy="${13 - (i%2)*2}" r="3" fill="#ffd95e" stroke="#d4a64a" stroke-width=".8"/>`)}
         <rect x="2" y="16" width="52" height="24" rx="2" fill="#a36f4a" ${INK}/>
         <path d="M14 16v24M42 16v24" stroke="#e7c77a" stroke-width="3"/>
         <rect x="24" y="22" width="8" height="9" rx="1" fill="#e7c77a" ${INK}/>`},
      {n:6, page:1, layer:2, name:'海葵', x:146, y:376, w:46, h:38, svg:
        `<g class="sway">${rep(7, i => { const x = 6 + i*5.6, tx = x + (i - 3) * 3;
           return `<path d="M${x} 30Q${x - 4} 18 ${tx} 4" fill="none" stroke="#9b72b0" stroke-width="5.4" stroke-linecap="round"/>
                   <path d="M${x} 30Q${x - 4} 18 ${tx} 4" fill="none" stroke="#c9a0dc" stroke-width="3.4" stroke-linecap="round"/>
                   <circle cx="${tx}" cy="4" r="2.6" fill="#f7c6d0"/>`; })}</g>
         <ellipse cx="23" cy="32" rx="20" ry="6" fill="#b48ac2" ${INK}/>`},
      {n:7, page:1, layer:2, name:'贝壳', x:236, y:412, w:54, h:22, svg:
        `<path d="M2 20Q2 4 14 2Q26 4 26 20Z" fill="#f7c6d0" ${INK}/><path d="M14 20V4M8 20L6 8M20 20L22 8" stroke="#e9a6b8" stroke-width="1"/>
         <circle cx="40" cy="13" r="8" fill="#f6c445" ${INK}/><path d="M40 13a3 3 0 1 1 3 -3a6 6 0 1 1 -8 7" fill="none" stroke="#d4a02a" stroke-width="1.2"/>
         <ellipse cx="51" cy="18" rx="3" ry="2.4" fill="#fffaf2" ${INK}/>`},
      {n:8, page:1, layer:2, name:'海星', x:96, y:418, w:44, h:26, svg:
        `${star(12, 13, 11, '#f2994a')}${star(34, 15, 9, '#e07a5f')}
         ${[[12,13],[30,14],[37,17]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fffaf2"/>`).join('')}`},
      {n:9, page:1, layer:2, name:'大砗磲', x:292, y:398, w:52, h:34, tap:'ding', svg:
        `<circle class="alive-only" cx="26" cy="18" r="24" fill="url(#glow)"/>
         <path d="M2 10Q26 -8 50 10Q26 4 2 10Z" fill="#a9d8c8" ${INK}/>
         <circle cx="26" cy="16" r="6" fill="#fffdf7" ${INK}/><circle cx="24" cy="14" r="1.6" fill="#fff"/>
         <path d="M2 18Q6 12 10 18Q14 12 18 18Q22 12 26 18Q30 12 34 18Q38 12 42 18Q46 12 50 18Q48 34 26 34Q4 34 2 18Z" fill="#8fc1b5" ${INK}/>`},

      {n:10, page:2, layer:3, name:'小丑鱼', x:150, y:328, w:66, h:32, tap:'bubble', svg:
        `<g class="bob">${[[0, 4, 1], [34, 14, .85]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
           <path d="M26 9l10 -7v14z" fill="#f2994a" ${INK}/>
           <ellipse cx="14" cy="9" rx="14" ry="8" fill="#f2994a" ${INK}/>
           <path d="M8 2q-3 7 0 14M18 1.4q-3 7.6 0 15.2" stroke="#fffaf2" stroke-width="3.4" fill="none"/>
           <circle cx="5" cy="7" r="1.6" fill="#2f3a44"/></g>`).join('')}</g>`},
      {n:11, page:2, layer:3, name:'海龟', x:34, y:108, w:98, h:60, tap:'whoosh', svg:
        `<g class="bob"><ellipse cx="22" cy="46" rx="12" ry="5" fill="#9cc584" ${INK} transform="rotate(30 22 46)"/>
         <ellipse cx="76" cy="46" rx="12" ry="5" fill="#9cc584" ${INK} transform="rotate(-30 76 46)"/>
         <ellipse cx="24" cy="12" rx="14" ry="5" fill="#9cc584" ${INK} transform="rotate(-25 24 12)"/>
         <circle cx="90" cy="28" r="8" fill="#9cc584" ${INK}/><circle cx="93" cy="26" r="1.4" fill="#2f3a44"/>
         <ellipse cx="52" cy="30" rx="34" ry="20" fill="#6f9e66" ${INK}/>
         <path d="M38 18l14 -4l14 4l2 14l-16 8l-16 -8z M24 30h14M66 32h18M52 40v8" fill="none" stroke="#4f7a4a" stroke-width="1.4"/></g>`},
      {n:12, page:2, layer:3, name:'水母', x:240, y:52, w:88, h:90, tap:'chime', svg:
        `<g class="bob">${jelly(0, 0, 1)}${jelly(50, 34, .8)}</g>`},
      {n:13, page:2, layer:3, name:'章鱼', x:40, y:206, w:58, h:50, tap:'bubble', svg:
        `${rep(5, i => { const x = 8 + i*10; return `<path d="M${x} 32q${(i-2)*4} 12 ${(i-2)*7} 14q-3 2 -5 -2" fill="none" stroke="#5b463a" stroke-width="5.4" stroke-linecap="round"/>
           <path d="M${x} 32q${(i-2)*4} 12 ${(i-2)*7} 14q-3 2 -5 -2" fill="none" stroke="#e07a8f" stroke-width="3.4" stroke-linecap="round"/>`; })}
         <path d="M6 34Q2 2 29 2T52 34Z" fill="#e07a8f" ${INK}/>
         <circle cx="21" cy="22" r="4" fill="#fffaf2" ${INK}/><circle cx="37" cy="22" r="4" fill="#fffaf2" ${INK}/>
         <circle cx="22" cy="23" r="1.8" fill="#2f3a44"/><circle cx="38" cy="23" r="1.8" fill="#2f3a44"/>
         <circle cx="16" cy="12" r="2" fill="#f7a7b8"/><circle cx="40" cy="10" r="2.6" fill="#f7a7b8"/>`},
      {n:14, page:2, layer:3, name:'海马', x:328, y:188, w:26, h:54, svg:
        `<g class="bob"><path d="M14 4Q24 4 22 14L26 16L20 18Q24 30 16 38Q10 44 14 50Q18 54 14 54Q6 52 8 44Q10 36 8 30Q4 20 10 12Q8 6 14 4Z" fill="#f6c445" ${INK}/>
         <path d="M8 24q-5 2 -4 8" fill="none" stroke="#e0a92a" stroke-width="2.4" stroke-linecap="round"/>
         <circle cx="16" cy="10" r="1.4" fill="#2f3a44"/><path d="M12 20h6M12 26h6M12 32h5" stroke="#e0a92a" stroke-width="1"/></g>`},
      {n:15, page:2, layer:3, name:'小螃蟹', x:196, y:420, w:44, h:26, tap:'click', svg:
        `<path d="M8 18l-6 6M10 20l-4 6M36 18l6 6M34 20l4 6" stroke="#c8553d" stroke-width="2" stroke-linecap="round"/>
         <path d="M8 12q-8 -4 -4 -10q4 0 6 4zM36 12q8 -4 4 -10q-4 0 -6 4z" fill="#e0684a" ${INK}/>
         <ellipse cx="22" cy="16" rx="14" ry="8" fill="#e0684a" ${INK}/>
         <path d="M17 8V4M27 8V4" stroke="#5b463a" stroke-width="1.2"/><circle cx="17" cy="4" r="2.2" fill="#fffaf2" ${INK}/><circle cx="27" cy="4" r="2.2" fill="#fffaf2" ${INK}/>
         <path d="M18 18q4 3 8 0" fill="none" stroke="#5b463a" stroke-width="1"/>`},
      {n:16, page:2, layer:3, name:'鱼群', x:110, y:54, w:118, h:56, svg:
        `<g class="bob">${[[0,10,1,'#7fb3e0','#5b9bd5'],[30,0,.9,'#f6c445','#e0a92a'],[26,26,1,'#7fb3e0','#5b9bd5'],[60,14,.8,'#f6c445','#e0a92a'],[56,38,.9,'#7fb3e0','#5b9bd5'],[88,24,1,'#f6c445','#e0a92a'],[84,0,.8,'#7fb3e0','#5b9bd5']].map(a => fish(...a)).join('')}</g>`},
    ],
    decor: [
      {k:'star2', name:'小海星', w:22, h:22, put:['floor'], svg: star(11, 11, 10, '#f7a58f')},
      {k:'coral2', name:'小珊瑚', w:28, h:36, put:['floor'], svg:
        `<g class="sway">${[['#5b463a', 7], ['#f28b9b', 4.6]].map(([c, w]) => `<path d="M14 36V20L6 8M14 22L22 6M14 28L24 20" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('')}</g>`},
      {k:'jelly2', name:'小水母', w:22, h:34, put:['sky'], tap:'chime', svg: `<g class="bob">${jelly(1, 0, .5)}</g>`},
      {k:'fish2', name:'小鱼', w:28, h:14, put:['sky'], tap:'bubble', svg: `<g class="bob">${fish(0, 1, 1, '#b48ac2', '#9b72b0')}</g>`},
      {k:'bubbles2', name:'泡泡', w:20, h:32, put:['sky'], tap:'pop', svg:
        `${[[10,26,5],[6,14,3.4],[13,6,2.4]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8fbff" fill-opacity=".35" stroke="#e8fbff" stroke-width="1.2"/>`).join('')}`},
      {k:'urchin', name:'海胆', w:24, h:16, put:['floor'], svg:
        `${rep(9, i => { const a = (180 + i * 22.5) * Math.PI / 180; return `<path d="M12 14L${(12 + 11*Math.cos(a)).toFixed(1)} ${(14 + 11*Math.sin(a)).toFixed(1)}" stroke="#4b3f62" stroke-width="1.6"/>`; })}
         <path d="M3 16a9 8 0 0 1 18 0z" fill="#6a5a8a" ${INK}/>`},
    ],
  });
})();
