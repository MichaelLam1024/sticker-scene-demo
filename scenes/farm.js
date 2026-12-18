// 场景 4：外婆的小院（田园）
(() => {
  const R = rng(11);
  const flies = rep(14, () => {
    const x = Math.round(20 + R() * 320), y = Math.round(200 + R() * 200), d = (R() * 3).toFixed(2);
    return `<g class="firefly" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="7" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="1.5" fill="#fff6b0"/></g>`;
  });
  const char = (s, x, y0, step, size) => [...s].map((c, i) => `<text x="${x}" y="${y0 + i*step}" text-anchor="middle" font-size="${size}" font-weight="700" fill="#2f2a26" font-family="'Songti SC','STSong',serif">${c}</text>`).join('');
  const cabbage = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="8" fill="#9cc584" ${INK}/><path d="M${cx-5} ${cy}q5 -6 10 0M${cx-3} ${cy+3}q3 -4 6 0" stroke="#6f9e5e" stroke-width="1.2" fill="none"/>`;
  const chick = (x, d) => `<g class="peck" style="animation-delay:${d}s"><ellipse cx="${x+7}" cy="11" rx="7" ry="6" fill="#ffd95e" ${INK}/><circle cx="${x+3}" cy="6" r="4.4" fill="#ffd95e" ${INK}/><path d="M${x-1} 6l-3 1l3 1" fill="#f2994a"/><circle cx="${x+2}" cy="5" r=".9" fill="#5b463a"/></g>`;

  SCENES.push({
    id: 'farm', title: '外婆的小院', tag: '田园', doneTitle: '外婆喊你吃饭啦！',
    pages: ['院子', '挂件', '小动物'],
    level: 1, zones: { floor: [318, 456], sky: { x0: 0, y0: 0, x1: 360, y1: 160 } },
    places: { floor: '院子里', sky: '天上' },
    base: `
      <defs>
        <linearGradient id="farm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f0"/><stop offset="1" stop-color="#fdf0d5"/></linearGradient>
        <linearGradient id="farm-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6aa8"/><stop offset=".55" stop-color="#ee9a7a"/><stop offset="1" stop-color="#f8d29a"/></linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#farm-sky)"/>
      <rect class="night" width="360" height="460" fill="url(#farm-dusk)"/>
      <circle cx="300" cy="64" r="18" fill="#fff6cf"/>
      <circle class="alive-only" cx="180" cy="196" r="26" fill="#ffb37a"/>
      <path d="M40 52q10 -10 22 -2q8 -8 18 0q10 0 8 8h-52q-4 -6 4 -6z" fill="#fff" opacity=".85"/>
      <path d="M190 34q8 -8 18 -2q8 -6 14 0q8 0 6 6h-42q-2 -4 4 -4z" fill="#fff" opacity=".8"/>
      <path d="M0 220Q60 170 130 200T260 190T360 200V300H0Z" fill="#b6d39a"/>
      <path d="M0 250Q90 214 180 240T360 234V300H0Z" fill="#9cc584"/>
      <rect x="0" y="290" width="360" height="170" fill="#ebd5a4"/>
      <path d="M150 460Q170 380 160 300h30q14 80 -8 160z" fill="#f3e2bb"/>
      <g fill="#d6bb84">${rep(26, i => { const x = (i * 53) % 350 + 5, y = 300 + (i * 37) % 150; return `<circle cx="${x}" cy="${y}" r="1.4"/>`; })}</g>
      <path d="M20 452q3 -8 6 0M80 440q3 -8 6 0M330 446q3 -8 6 0M250 456q3 -8 6 0" stroke="#9cc584" stroke-width="1.6" fill="none"/>
      <rect class="tint" width="360" height="460" fill="#f08a5d"/>`,
    fx: `<g class="alive-only">${flies}</g>`,
    stickers: [
      {n:1, page:0, layer:1, name:'柿子树', x:250, y:60, w:110, h:244, svg:
        `<path d="M54 244V120Q50 96 36 80M54 150Q66 120 84 104M54 120Q58 96 70 80" fill="none" stroke="#5b463a" stroke-width="11" stroke-linecap="round"/>
         <path d="M54 244V120Q50 96 36 80M54 150Q66 120 84 104M54 120Q58 96 70 80" fill="none" stroke="#8b5f40" stroke-width="8.6" stroke-linecap="round"/>
         <g class="sway">${[[30,56,30],[70,44,32],[52,24,28],[94,74,22],[16,88,22],[60,86,26]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7fae6a" ${INK}/>`).join('')}
         ${[[36,40,'#6f9e5e'],[78,30,'#6f9e5e'],[60,70,'#8cbb73']].map(([x,y,c]) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}"/>`).join('')}
         ${[[24,60],[44,32],[80,52],[66,22],[98,80],[14,92],[50,82],[86,96],[34,104]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#f2994a" ${INK}/><path d="M${x-2} ${y-5}h4" stroke="#4f7a4a" stroke-width="1.6"/>`).join('')}</g>`},
      {n:2, page:0, layer:1, name:'瓦房', x:40, y:120, w:220, h:182, svg:
        `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9">
           <path d="M169 -4q-6 -8 0 -16t0 -16"/><path d="M172 -6q-6 -8 0 -16t0 -16"/><path d="M166 -2q-6 -8 0 -16t0 -16"/></g>
         <rect x="160" y="0" width="18" height="30" fill="#c9b79c" ${INK}/>
         <rect x="10" y="60" width="200" height="116" fill="#f3e6cc" ${INK}/>
         <path d="M0 64L30 16H190L220 64Z" fill="#7b8790" ${INK}/>
         <path d="${rep(15, i => `M${40 + i*10} 18L${26 + i*12} 62`)}" stroke="#6a757e" stroke-width="1.2"/>
         <rect x="24" y="10" width="172" height="9" rx="4" fill="#5f6b73" ${INK}/>
         <rect x="40" y="90" width="42" height="34" fill="#fbe9b7" ${INK}/>
         <rect class="alive-only" x="40" y="90" width="42" height="34" fill="#ffc86a"/>
         <path d="M61 90v34M40 107h42" stroke="#8b5a3c" stroke-width="2"/>
         <rect x="150" y="90" width="42" height="34" fill="#fbe9b7" ${INK}/>
         <rect class="alive-only" x="150" y="90" width="42" height="34" fill="#ffc86a"/>
         <path d="M171 90v34M150 107h42" stroke="#8b5a3c" stroke-width="2"/>
         <rect x="88" y="96" width="44" height="80" fill="#8b5a3c" ${INK}/>
         <path d="M110 96v80" stroke="#5b463a" stroke-width="1.2"/>
         <circle cx="104" cy="138" r="2.4" fill="#e7c77a"/><circle cx="116" cy="138" r="2.4" fill="#e7c77a"/>
         <rect x="4" y="174" width="212" height="8" fill="#bdb3a2" ${INK}/>`},
      {n:3, page:0, layer:1, name:'柴堆', x:2, y:236, w:52, h:62, svg:
        `${[[10,52],[26,52],[42,52],[18,38],[34,38],[26,24]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#d8a873" ${INK}/><circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#b88452" stroke-width="1"/>`).join('')}
         <path d="M0 14L26 2L52 14" fill="none" stroke="#7b8790" stroke-width="4" stroke-linecap="round"/>`},
      {n:4, page:0, layer:1, name:'篱笆', x:262, y:252, w:98, h:56, svg:
        `<rect x="0" y="22" width="98" height="5" fill="#c9a865" ${INK}/><rect x="0" y="40" width="98" height="5" fill="#c9a865" ${INK}/>
         ${rep(9, i => `<path d="M${4 + i*11} 56V8l4 -8l4 8V56z" fill="#dcc28a" ${INK}/>`)}`},

      {n:5, page:1, layer:2, name:'玉米串', x:52, y:176, w:24, h:72, svg:
        `<path d="M12 0v8" stroke="#8b5a3c" stroke-width="1.4"/>
         ${rep(5, i => `<ellipse cx="${i%2 ? 15 : 9}" cy="${14 + i*12}" rx="6" ry="9" fill="#f6c445" ${INK}/>
           <path d="M${i%2 ? 12 : 6} ${10 + i*12}h6M${i%2 ? 12 : 6} ${15 + i*12}h6" stroke="#e0a92a" stroke-width="1"/>`)}
         <path d="M12 8l-8 6M12 8l8 6" stroke="#cdb56a" stroke-width="2"/>`},
      {n:6, page:1, layer:2, name:'辣椒串', x:236, y:178, w:18, h:72, svg:
        `<path d="M9 0v70" stroke="#8b5a3c" stroke-width="1.2"/>
         ${rep(8, i => { const k = i % 2 ? 1 : -1; return `<path d="M9 ${6 + i*8}q${9*k} 2 ${4*k} 10q${-2*k} -6 ${-4*k} -10z" fill="#d9483b" stroke="#8f2a22" stroke-width=".8"/>`; })}`},
      {n:7, page:1, layer:2, name:'春联', x:122, y:212, w:56, h:76, svg:
        `<rect x="0" y="0" width="10" height="76" fill="#d9483b" ${INK}/>${char('五谷丰登', 5, 15, 17, 8)}
         <rect x="46" y="0" width="10" height="76" fill="#d9483b" ${INK}/>${char('六畜兴旺', 51, 15, 17, 8)}
         <rect x="19" y="20" width="18" height="18" fill="#d9483b" ${INK} transform="rotate(45 28 29)"/>
         <text x="28" y="33.5" text-anchor="middle" font-size="11" font-weight="700" fill="#2f2a26" font-family="'Songti SC',serif">福</text>`},
      {n:8, page:1, layer:2, name:'菜地', x:186, y:324, w:150, h:54, svg:
        `${[0, 1, 2].map(r => `<ellipse cx="75" cy="${12 + r*16}" rx="74" ry="8" fill="#b98a5a" ${INK}/>`).join('')}
         ${[[16,10],[44,8],[72,10],[100,8],[128,10],[30,26],[58,24],[86,26],[114,24],[16,42],[44,40],[100,40],[128,42]].map(([x,y]) => cabbage(x, y)).join('')}
         <path d="M72 44v-12M76 44v-14M80 44v-11" stroke="#6f9e5e" stroke-width="2" stroke-linecap="round"/>`},
      {n:9, page:1, layer:2, name:'晒匾', x:18, y:316, w:74, h:50, svg:
        `<path d="M14 26L8 50M60 26L66 50M37 26V50" stroke="#a46d47" stroke-width="3" stroke-linecap="round"/>
         <ellipse cx="37" cy="18" rx="36" ry="12" fill="#d9bf86" ${INK}/>
         <ellipse cx="37" cy="17" rx="29" ry="8" fill="#e6cf9a"/>
         ${rep(16, i => `<path d="M${16 + (i*11)%44} ${12 + (i*7)%10}q3 -2 6 0" stroke="${i%3 ? '#d9483b' : '#f6c445'}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`)}`},

      {n:10, page:2, layer:3, name:'水井', x:108, y:352, w:66, h:64, tap:'plop', svg:
        `<path d="M10 22V0M56 22V0" stroke="#8b5a3c" stroke-width="3"/>
         <path d="M4 4L33 -8L62 4" fill="none" stroke="#7b8790" stroke-width="4" stroke-linecap="round"/>
         <path d="M33 0v20" stroke="#8b5a3c" stroke-width="1"/>
         <path d="M27 18h12l-2 8h-8z" fill="#a46d47" ${INK}/>
         <rect x="2" y="30" width="62" height="34" rx="4" fill="#b9bbb4" ${INK}/>
         <path d="M2 42h62M2 53h62M18 30v12M42 30v12M30 42v11M10 53v11M52 53v11" stroke="#9a9c95" stroke-width="1.2"/>
         <ellipse cx="33" cy="30" rx="31" ry="7" fill="#9a9c95" ${INK}/><ellipse cx="33" cy="30" rx="23" ry="4" fill="#4c5a60"/>`},
      {n:11, page:2, layer:3, name:'大黄狗', x:228, y:390, w:62, h:48, tap:'woof', svg:
        `<g class="wag"><path d="M50 36q12 -4 10 -18" fill="none" stroke="#5b463a" stroke-width="6" stroke-linecap="round"/>
         <path d="M50 36q12 -4 10 -18" fill="none" stroke="#e2a85c" stroke-width="3.8" stroke-linecap="round"/></g>
         <ellipse cx="36" cy="34" rx="18" ry="13" fill="#e2a85c" ${INK}/>
         <ellipse cx="22" cy="44" rx="6" ry="4" fill="#e2a85c" ${INK}/><ellipse cx="46" cy="45" rx="6" ry="3.6" fill="#e2a85c" ${INK}/>
         <circle cx="18" cy="18" r="13" fill="#e2a85c" ${INK}/>
         <path d="M6 10q-4 10 2 16q4 -8 2 -16zM28 8q6 8 2 16q-6 -6 -2 -16z" fill="#c4863f" ${INK}/>
         <ellipse cx="14" cy="23" rx="6" ry="4.5" fill="#f7dfb6"/>
         <circle cx="13" cy="15" r="1.6" fill="#5b463a"/><circle cx="23" cy="15" r="1.6" fill="#5b463a"/>
         <ellipse cx="12" cy="21" rx="2.4" ry="1.8" fill="#5b463a"/>
         <path d="M12 25q2 4 5 1" fill="#e9858a"/>`},
      {n:12, page:2, layer:3, name:'母鸡', x:40, y:392, w:36, h:34, tap:'cluck', svg:
        `<g class="peck"><path d="M30 10q8 -2 6 8q-4 0 -6 -2" fill="#fffaf2" ${INK}/>
         <ellipse cx="18" cy="21" rx="16" ry="11" fill="#fffaf2" ${INK}/>
         <path d="M10 18q8 6 14 -2" fill="none" stroke="#d9cfc0" stroke-width="2"/>
         <circle cx="8" cy="9" r="7" fill="#fffaf2" ${INK}/>
         <path d="M4 3q2 -4 4 -1q2 -4 4 0" fill="#d9483b" ${INK}/>
         <path d="M1 9l-4 2l4 1.6" fill="#f2994a"/><path d="M5 14q1 3 2 0" fill="#d9483b"/>
         <circle cx="6" cy="8" r="1.2" fill="#5b463a"/></g>
         <path d="M14 31v3M22 31v3" stroke="#f2994a" stroke-width="2"/>`},
      {n:13, page:2, layer:3, name:'小鸡', x:80, y:420, w:48, h:18, tap:'cheep', svg:
        `${chick(4, 0)}${chick(20, .4)}${chick(36, .8)}`},
      {n:14, page:2, layer:3, name:'南瓜', x:296, y:400, w:58, h:38, svg:
        `${[[18,22,17,14,'#f2994a'],[44,26,13,11,'#f6b04f']].map(([cx,cy,rx,ry,c]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${INK}/>
           <path d="M${cx} ${cy-ry}q-${rx*0.5} ${ry} 0 ${ry*2}M${cx} ${cy-ry}q${rx*0.5} ${ry} 0 ${ry*2}" fill="none" stroke="#d97a2b" stroke-width="1.2"/>
           <path d="M${cx} ${cy-ry}q2 -6 6 -7" fill="none" stroke="#6f9e5e" stroke-width="2.4" stroke-linecap="round"/>`).join('')}`},
      {n:15, page:2, layer:3, name:'稻草人', x:300, y:278, w:46, h:92, svg:
        `<g class="sway"><path d="M23 30V92" stroke="#8b5a3c" stroke-width="3"/>
         <path d="M2 40H44" stroke="#8b5a3c" stroke-width="2.4"/>
         <path d="M10 36h26l2 26h-30z" fill="#7fb3e0" ${INK}/>
         <rect x="14" y="44" width="8" height="7" fill="#f4c27a"/>
         <path d="M2 40l-2 6M2 40l-2 -4M44 40l2 6M44 40l2 -4" stroke="#e3c46b" stroke-width="1.6"/>
         <circle cx="23" cy="24" r="10" fill="#f3e2bb" ${INK}/>
         <path d="M19 22v2M27 22v2M19 28q4 3 8 0" stroke="#5b463a" stroke-width="1.2" fill="none"/>
         <path d="M4 16h38L34 10q-11 -12 -22 0z" fill="#e3c46b" ${INK}/>
         <path d="M12 12h22" stroke="#d9483b" stroke-width="2"/></g>`},
      {n:16, page:2, layer:3, name:'风筝', x:30, y:26, w:50, h:72, tap:'whoosh', svg:
        `<g class="sway"><path d="M25 0L48 22L25 44L2 22Z" fill="#f6c0cb" ${INK}/>
         <path d="M25 0V44M2 22H48" stroke="#d98a9b" stroke-width="1"/>
         <path d="M25 0L48 22L25 22Z" fill="#7fb3e0"/><path d="M25 22L2 22L25 44Z" fill="#f4c27a"/>
         <path d="M25 0L48 22L25 44L2 22Z" fill="none" ${INK}/>
         <path d="M25 44q-6 8 2 14t-2 14" fill="none" stroke="#5b463a" stroke-width="1"/>
         <path d="M21 52l4 2l-4 2zM29 52l-4 2l4 2zM21 64l4 2l-4 2zM29 64l-4 2l4 2z" fill="#d9483b"/></g>`},
      {n:17, page:2, layer:3, name:'板凳搪瓷杯', x:180, y:410, w:46, h:30, svg:
        `<rect x="0" y="12" width="46" height="6" rx="2" fill="#c99368" ${INK}/>
         <path d="M6 18v12M40 18v12" stroke="#a46d47" stroke-width="3"/>
         <path d="M28 12V2h12v10z" fill="#fffaf2" ${INK}/>
         <path d="M28 3h12" stroke="#d9483b" stroke-width="2"/>
         <path d="M40 4q5 0 5 3t-5 3" fill="none" stroke="#5b463a" stroke-width="1.2"/>
         <circle cx="34" cy="8" r="2" fill="#d9483b"/>`},
    ],
    decor: [
      {k:'duck', name:'鸭子', w:30, h:26, put:['floor'], tap:'quack', svg:
        `<g class="peck"><ellipse cx="17" cy="18" rx="12" ry="8" fill="#fffaf2" ${INK}/>
         <circle cx="8" cy="9" r="6" fill="#fffaf2" ${INK}/><path d="M2 9l-3 1.4l3 1.6z" fill="#f2994a"/><circle cx="7" cy="8" r="1" fill="#5b463a"/>
         <path d="M14 16q6 4 10 -1" fill="none" stroke="#d9cfc0" stroke-width="1.6"/></g>
         <path d="M14 25v1M20 25v1" stroke="#f2994a" stroke-width="2"/>`},
      {k:'strawhat', name:'草帽', w:34, h:16, put:['floor'], svg:
        `<ellipse cx="17" cy="12" rx="16" ry="4" fill="#e3c46b" ${INK}/>
         <path d="M8 12q0 -11 9 -11t9 11z" fill="#e8cf7d" ${INK}/><path d="M8 10h18" stroke="#d9483b" stroke-width="2.4"/>`},
      {k:'eggs', name:'鸡蛋篮', w:32, h:24, put:['floor'], svg:
        `<ellipse cx="10" cy="9" rx="5" ry="6" fill="#fdf3e1" ${INK}/><ellipse cx="17" cy="7" rx="5" ry="6" fill="#f3dcc0" ${INK}/><ellipse cx="23" cy="10" rx="5" ry="6" fill="#fdf3e1" ${INK}/>
         <path d="M2 12h28l-3 12H5z" fill="#d9bf86" ${INK}/><path d="M4 17h24" stroke="#c4a669" stroke-width="1.2"/>`},
      {k:'sunflower', name:'向日葵', w:28, h:64, put:['floor'], svg:
        `<g class="sway"><path d="M14 62V22" stroke="#6f9e5e" stroke-width="3"/>
         <ellipse cx="8" cy="42" rx="7" ry="3.4" fill="#7fae6a" transform="rotate(-30 8 42)"/><ellipse cx="20" cy="34" rx="7" ry="3.4" fill="#7fae6a" transform="rotate(30 20 34)"/>
         ${rep(10, i => { const a = i * 36 * Math.PI / 180; return `<ellipse cx="${(14 + 9*Math.sin(a)).toFixed(1)}" cy="${(13 - 9*Math.cos(a)).toFixed(1)}" rx="3.4" ry="5.6" transform="rotate(${i*36} ${(14 + 9*Math.sin(a)).toFixed(1)} ${(13 - 9*Math.cos(a)).toFixed(1)})" fill="#ffd95e" stroke="#e0a92a" stroke-width=".6"/>`; })}
         <circle cx="14" cy="13" r="6" fill="#8b5a3c" ${INK}/></g>`},
      {k:'dragonfly', name:'蜻蜓', w:30, h:18, put:['sky'], svg:
        `<g class="bob"><path d="M4 9h24" stroke="#5f9e8f" stroke-width="2.6" stroke-linecap="round"/>
         <ellipse cx="12" cy="4" rx="7" ry="3" fill="#dff2f7" stroke="#8fb3c0" stroke-width=".8"/><ellipse cx="12" cy="14" rx="7" ry="3" fill="#dff2f7" stroke="#8fb3c0" stroke-width=".8"/>
         <ellipse cx="19" cy="5" rx="6" ry="2.6" fill="#dff2f7" stroke="#8fb3c0" stroke-width=".8"/><ellipse cx="19" cy="13" rx="6" ry="2.6" fill="#dff2f7" stroke="#8fb3c0" stroke-width=".8"/>
         <circle cx="4" cy="9" r="2.6" fill="#5f9e8f"/></g>`},
      {k:'tabby', name:'晒太阳的猫', w:40, h:22, put:['floor'], tap:'meow', svg:
        `<path d="M34 18q8 0 4 -8" fill="none" stroke="#5b463a" stroke-width="4.4" stroke-linecap="round"/>
         <path d="M34 18q8 0 4 -8" fill="none" stroke="#f0a65e" stroke-width="2.6" stroke-linecap="round"/>
         <ellipse cx="22" cy="15" rx="15" ry="7" fill="#f0a65e" ${INK}/><ellipse cx="22" cy="18" rx="9" ry="3" fill="#fff3e4"/>
         <path d="M3 9l1 -7l5 4M15 9l-1 -7l-5 4" fill="#f0a65e" ${INK}/><circle cx="9" cy="12" r="7.5" fill="#f0a65e" ${INK}/>
         <path d="M5 12q1.6 1.6 3 0M10 12q1.6 1.6 3 0" fill="none" stroke="#5b463a" stroke-width="1"/>`},
    ],
  });
})();
