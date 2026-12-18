// 场景 6：星空露营（户外）
(() => {
  const R = rng(31);
  const stars = rep(34, () => `<circle class="twinkle" cx="${Math.round(R() * 360)}" cy="${Math.round(R() * 200)}" r="${(0.6 + R() * 1.1).toFixed(1)}" fill="#fff6d8"/>`);
  const flies = rep(10, () => { const x = Math.round(20 + R() * 320), y = Math.round(250 + R() * 120), d = (R() * 3).toFixed(2);
    return `<g class="firefly" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="6" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="1.4" fill="#fff6b0"/></g>`; });
  const pine = (cx, base, h, c1, c2) => `<rect x="${cx - 4}" y="${base - 18}" width="8" height="18" fill="#8b5f40" ${INK}/>
    ${[0, 1, 2].map(i => { const top = base - 16 - h + i * h * 0.28, w = h * (0.34 + i * 0.1); return `<path d="M${cx} ${top}L${cx + w} ${top + h * 0.42}H${cx - w}Z" fill="${i % 2 ? c2 : c1}" ${INK}/>`; }).join('')}`;
  const wave = x => 4 + 8 * Math.sin(Math.PI * ((x % 37) / 37));

  SCENES.push({
    id: 'camp', title: '星空露营', tag: '户外', doneTitle: '篝火点起来啦！',
    pages: ['营地', '装备', '小伙伴'], level: 2,
    zones: { floor: [336, 456], sky: { x0: 0, y0: 0, x1: 360, y1: 190 } },
    places: { floor: '草地上', 'on:table': '桌上', sky: '天上' },
    base: `
      <defs>
        <linearGradient id="camp-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe1f2"/><stop offset="1" stop-color="#fde6c4"/></linearGradient>
        <linearGradient id="camp-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a38"/><stop offset="1" stop-color="#3b3263"/></linearGradient>
        <linearGradient id="camp-milky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#d8d4ff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#camp-day)"/>
      <rect class="night" width="360" height="460" fill="url(#camp-night)"/>
      <g class="alive-only"><path d="M-20 40L380 170L380 120L-20 -10Z" fill="url(#camp-milky)"/>${stars}
        <path d="M300 34a12 12 0 1 0 12 15a10 10 0 1 1 -12 -15z" fill="#ffeeb8"/></g>
      <path d="M0 232L60 170L110 210L170 148L240 222L300 168L360 212V300H0Z" fill="#a9c3d6"/>
      <path d="M170 148l-14 14l8 -2l6 6l6 -6l8 2zM60 170l-10 10l6 -1l4 4l4 -4l6 1z" fill="#f4f7fb"/>
      <path d="M0 272Q90 232 180 262T360 252V320H0Z" fill="#8fb59a"/>
      <rect x="0" y="300" width="360" height="160" fill="#a8cf8e"/>
      <ellipse cx="220" cy="392" rx="120" ry="44" fill="#c9d79a" opacity=".7"/>
      <path d="M20 330q3 -8 6 0M90 440q3 -8 6 0M320 420q3 -8 6 0M150 452q3 -8 6 0M340 360q3 -8 6 0M60 400q3 -8 6 0" stroke="#6f9e5e" stroke-width="1.6" fill="none"/>
      <rect class="dim" width="360" height="460" fill="#0c1430"/>`,
    fx: `<g class="alive-only">${flies}</g>`,
    stickers: [
      {n:1, page:0, layer:1, name:'松树', x:0, y:118, w:106, h:214, svg:
        `${pine(26, 214, 150, '#4f8a5b', '#5d9467')}${pine(78, 200, 120, '#5d9467', '#4f8a5b')}${pine(50, 214, 96, '#6aa56b', '#5d9467')}`},
      {n:2, page:0, layer:1, name:'帐篷', x:200, y:212, w:148, h:122, tap:'soft', svg:
        `<path d="M70 0L-4 122M70 0L152 122" stroke="#5b463a" stroke-width="1"/>
         <path d="M0 120L70 0L148 120Z" fill="#f2a65a" ${INK}/>
         <path d="M70 0L148 120H112Z" fill="#e48a4a"/><path d="M0 120L70 0L148 120Z" fill="none" ${INK}/>
         <path d="M46 120L70 46L94 120Z" fill="#5a3d2c" ${INK}/>
         <path class="alive-only" d="M48 120L70 52L92 120Z" fill="#ffcf7a"/>
         <path d="M70 46L58 120M70 46L84 120" stroke="#f6c28a" stroke-width="2"/>
         <path d="M0 120h-6M148 120h6" stroke="#5b463a" stroke-width="2"/>`},
      {n:3, page:0, layer:1, name:'天幕', x:36, y:196, w:156, h:116, svg:
        `<path d="M8 14V116M148 14V116" stroke="#8b5f40" stroke-width="3"/>
         <path d="M0 14L78 0L156 14L146 32H10Z" fill="#8fc1b5" ${INK}/>
         <path d="M38 6L36 32M78 0V32M118 6L120 32" stroke="#79ab9f" stroke-width="1.4"/>
         <path d="M10 32${rep(9, i => `q7.5 8 15 0`)}" fill="#7fb0a4" ${INK}/>`},
      {n:4, page:0, layer:1, name:'灌木', x:0, y:320, w:74, h:44, svg:
        `${[[16,26,16],[40,20,18],[60,28,14]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6aa56b" ${INK}/>`).join('')}
         <rect x="2" y="34" width="70" height="10" fill="#6aa56b"/><path d="M0 44h74" stroke="#5b463a" stroke-width="1.2"/>
         ${[[20,18],[44,12],[58,24],[30,30]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#f7c6d0"/>`).join('')}`},

      {n:5, page:1, layer:2, name:'折叠桌', x:56, y:296, w:92, h:50, surfaces:[{id:'table', x0:2, x1:90, y:0}], svg:
        `<path d="M10 7L40 50M40 7L10 50M52 7L82 50M82 7L52 50" stroke="#8b5f40" stroke-width="2.4" stroke-linecap="round"/>
         <rect x="0" y="0" width="92" height="8" rx="2" fill="#c99368" ${INK}/>`},
      {n:6, page:1, layer:2, name:'露营灯', x:104, y:226, w:20, h:36, tap:'click', svg:
        `<circle class="alive-only" cx="10" cy="22" r="44" fill="url(#glow)"/>
         <path d="M10 0v6" stroke="#5b463a" stroke-width="1.2"/><path d="M5 6q5 -6 10 0" fill="none" stroke="#5b463a" stroke-width="1.4"/>
         <rect x="3" y="8" width="14" height="5" rx="1.5" fill="#3e5c57" ${INK}/>
         <rect x="4" y="13" width="12" height="18" rx="3" fill="#fbe7c6" ${INK}/>
         <rect class="alive-only" x="4" y="13" width="12" height="18" rx="3" fill="#ffe27a"/>
         <rect x="3" y="30" width="14" height="5" rx="1.5" fill="#3e5c57" ${INK}/>`},
      {n:7, page:1, layer:2, name:'灯串', x:44, y:224, w:144, h:18, tap:'chime', svg:
        `<path d="M${Array.from({ length: 29 }, (_, i) => `${i*5} ${wave(i*5).toFixed(1)}`).join('L')}" fill="none" stroke="#5b463a" stroke-width="1"/>
         ${rep(8, i => { const x = 9 + i*18, y = wave(x) + 3, c = ['#ffd27a','#f7a7a3','#a9d8c8'][i%3];
           return `<circle class="alive-only" cx="${x}" cy="${y}" r="9" fill="url(#glow)"/><circle class="fl" cx="${x}" cy="${y}" r="3" fill="${c}" ${INK}/>`; })}`},
      {n:8, page:1, layer:2, name:'露营椅', x:150, y:318, w:94, h:52, svg:
        `${[0, 58].map(x => `<path d="M${x+2} 52L${x+26} 22M${x+30} 52L${x+8} 24" stroke="#6b7680" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M${x+2} 24Q${x+18} 34 ${x+34} 24L${x+32} 2Q${x+20} 8 ${x+6} 2Z" fill="${x ? '#f2c14e' : '#e07a5f'}" ${INK}/>`).join('')}`},
      {n:9, page:1, layer:2, name:'篝火', x:190, y:354, w:60, h:52, tap:'crackle', svg:
        `<circle class="alive-only" cx="30" cy="30" r="70" fill="url(#glow)"/>
         <g class="flame alive-only"><path d="M30 2Q44 20 38 34Q34 42 30 42Q20 40 20 30Q22 22 28 20Q26 12 30 2Z" fill="#f6a03c"/>
           <path d="M30 16Q38 28 34 36Q30 40 26 36Q24 28 30 16Z" fill="#ffe27a"/></g>
         <path d="M12 44L48 32M12 32L48 44" stroke="#5b463a" stroke-width="7" stroke-linecap="round"/>
         <path d="M12 44L48 32M12 32L48 44" stroke="#a46d47" stroke-width="5" stroke-linecap="round"/>
         ${[[6,46],[16,50],[28,52],[40,50],[52,46],[56,40],[4,40]].map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#b9bbb4" ${INK}/>`).join('')}`},
      {n:10, page:1, layer:2, name:'木柴', x:262, y:386, w:44, h:24, svg:
        `${[[8,16],[22,16],[36,16],[15,6],[29,6]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#d8a873" ${INK}/><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#b88452"/>`).join('')}`},

      {n:11, page:2, layer:3, name:'咖啡壶', x:66, y:278, w:54, h:18, tap:'pour', svg:
        `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M10 -2q-3 -4 0 -8t0 -8"/><path d="M36 2q-3 -4 0 -7t0 -7"/></g>
         <path d="M3 18L5 4H17L19 18Z" fill="#6b7680" ${INK}/><path d="M17 8q8 -2 6 6" fill="none" stroke="#5b463a" stroke-width="2"/>
         <path d="M5 6L0 2" stroke="#5b463a" stroke-width="2.4" stroke-linecap="round"/><rect x="7" y="1" width="8" height="3" rx="1" fill="#3e5c57"/>
         ${[30, 42].map(x => `<path d="M${x} 8h10v10h-10z" fill="#fffaf2" ${INK}/><path d="M${x} 9h10" stroke="#5f9e8f" stroke-width="1.6"/>`).join('')}`},
      {n:12, page:2, layer:3, name:'吉他', x:126, y:310, w:30, h:68, tap:'strum', svg:
        `<g transform="rotate(-14 15 40)"><rect x="12" y="0" width="6" height="34" fill="#8b5f40" ${INK}/>
         <rect x="10" y="-4" width="10" height="7" rx="2" fill="#5a3d2c" ${INK}/>
         <circle cx="15" cy="40" r="9" fill="#d39a6a" ${INK}/><circle cx="15" cy="56" r="12" fill="#d39a6a" ${INK}/>
         <circle cx="15" cy="46" r="3.6" fill="#5a3d2c"/><path d="M15 0V62" stroke="#f3e3c3" stroke-width=".6"/></g>`},
      {n:13, page:2, layer:3, name:'小狗', x:272, y:406, w:64, h:32, tap:'woof', svg:
        `<g class="zzz alive-only" font-size="8" font-weight="700" fill="#fff6d8"><text x="4" y="2">z</text><text x="10" y="-4">Z</text></g>
         <ellipse cx="38" cy="20" rx="24" ry="11" fill="#fffaf2" ${INK}/>
         <ellipse cx="46" cy="16" rx="9" ry="6" fill="#d8a873"/>
         <circle cx="14" cy="20" r="11" fill="#fffaf2" ${INK}/>
         <path d="M6 12q-6 8 0 14q4 -6 2 -14zM22 12q4 8 0 14q-4 -6 -2 -14z" fill="#d8a873" ${INK}/>
         <path d="M9 20q2 2 4 0M16 20q2 2 4 0" fill="none" stroke="#5b463a" stroke-width="1"/><ellipse cx="14" cy="25" rx="2" ry="1.4" fill="#5b463a"/>`},
      {n:14, page:2, layer:3, name:'背包', x:308, y:326, w:38, h:44, svg:
        `<path d="M10 8q0 -8 9 -8t9 8" fill="none" stroke="#3e5c57" stroke-width="3"/>
         <rect x="2" y="6" width="34" height="38" rx="8" fill="#5f9e8f" ${INK}/>
         <rect x="8" y="22" width="22" height="16" rx="4" fill="#4a7f72" ${INK}/>
         <path d="M2 16h34" stroke="#4a7f72" stroke-width="2"/><rect x="16" y="13" width="6" height="6" rx="1" fill="#f2c14e"/>
         <ellipse cx="19" cy="4" rx="10" ry="3" fill="#e07a5f" ${INK}/>`},
      {n:15, page:2, layer:3, name:'棉花糖', x:226, y:332, w:44, h:36, svg:
        `<path d="M44 4L6 32M44 14L10 36" stroke="#a46d47" stroke-width="1.6"/>
         <rect x="4" y="25" width="9" height="7" rx="2.4" fill="#fffaf2" ${INK} transform="rotate(-36 8 28)"/>
         <rect x="8" y="29" width="9" height="7" rx="2.4" fill="#f3dcc0" ${INK} transform="rotate(-24 12 32)"/>`},
    ],
    decor: [
      {k:'mug', name:'马克杯', w:16, h:14, put:['on:table'], svg:
        `<path d="M2 2h10v12H2z" fill="#e07a5f" ${INK}/><path d="M12 5q4 0 4 3t-4 3" fill="none" stroke="#5b463a" stroke-width="1.4"/>
         <g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.2"><path d="M7 0q-2 -3 0 -6"/></g>`},
      {k:'radio', name:'收音机', w:32, h:22, put:['on:table','floor'], tap:'chime', svg:
        `<g class="zzz alive-only" font-size="9" fill="#fff6d8"><text x="24" y="0">♪</text><text x="30" y="-6">♫</text></g>
         <path d="M6 6L22 0" stroke="#5b463a" stroke-width="1.4"/>
         <rect x="0" y="6" width="32" height="16" rx="3" fill="#f2c14e" ${INK}/>
         <circle cx="10" cy="14" r="5" fill="#5b463a"/><circle cx="10" cy="14" r="2" fill="#a46d47"/>
         <rect x="19" y="10" width="9" height="4" rx="1" fill="#fffaf2"/><circle cx="23" cy="18" r="1.6" fill="#5b463a"/>`},
      {k:'sleepingbag', name:'睡袋', w:56, h:20, put:['floor'], svg:
        `<rect x="0" y="4" width="56" height="16" rx="8" fill="#7fb3e0" ${INK}/>
         <rect x="38" y="4" width="18" height="16" rx="8" fill="#5b9bd5" ${INK}/>
         <path d="M8 12h28" stroke="#a9cdee" stroke-width="2" stroke-dasharray="3 3"/>`},
      {k:'squirrel', name:'小松鼠', w:28, h:30, put:['floor'], tap:'cheep', svg:
        `<path d="M20 28Q34 22 26 6Q22 0 18 6Q26 14 18 24" fill="#c4863f" ${INK}/>
         <ellipse cx="12" cy="22" rx="8" ry="8" fill="#d8a873" ${INK}/><circle cx="9" cy="10" r="6" fill="#d8a873" ${INK}/>
         <path d="M6 5l1 -4l3 3" fill="#d8a873" ${INK}/><circle cx="7" cy="9" r="1.1" fill="#2f2a26"/>
         <ellipse cx="9" cy="24" rx="3.4" ry="3" fill="#a46d47"/>`},
      {k:'meteor', name:'流星', w:46, h:18, put:['sky'], tap:'chime', svg:
        `<path d="M6 12L44 2" stroke="#fff6d8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
         <path d="M8 4l1.6 4.4l4.6 .4l-3.6 3l1.2 4.6l-3.8 -2.6l-4 2.6l1.2 -4.6l-3.6 -3l4.6 -.4z" fill="#ffd95e" ${INK}/>`},
      {k:'owl', name:'猫头鹰', w:24, h:28, put:['sky'], tap:'hoot', svg:
        `<ellipse cx="12" cy="16" rx="10" ry="12" fill="#a46d47" ${INK}/>
         <path d="M3 6l3 -6l4 5M21 6l-3 -6l-4 5" fill="#a46d47" ${INK}/>
         <circle cx="8" cy="12" r="4" fill="#fffaf2" ${INK}/><circle cx="16" cy="12" r="4" fill="#fffaf2" ${INK}/>
         <circle cx="8" cy="12" r="1.8" fill="#2f2a26"/><circle cx="16" cy="12" r="1.8" fill="#2f2a26"/>
         <path d="M11 16l1 2l1 -2z" fill="#f2c14e"/><path d="M6 22q6 4 12 0" fill="none" stroke="#c99368" stroke-width="1.4"/>`},
    ],
  });
})();
