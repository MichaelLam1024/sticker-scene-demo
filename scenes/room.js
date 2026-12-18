// 场景 2：我的小房间（治愈小屋）
(() => {
  const wave = x => 6 + 14 * Math.sin(Math.PI * ((x % 85) / 85));
  const wire = 'M' + Array.from({ length: 69 }, (_, i) => `${i*5} ${wave(i*5).toFixed(1)}`).join('L');
  const leaf = (cx, cy, rx, ry, rot, c) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${c}" ${INK}/>`;

  SCENES.push({
    id: 'room', title: '我的小房间', tag: '治愈小屋', doneTitle: '小房间亮灯啦！',
    pages: ['家具', '小物', '点缀'], level: 0,
    zones: { floor: [338, 456], wall: { x0: 0, y0: 0, x1: 360, y1: 326 }, top: [6, 40] },
    places: { floor: '地上', flat: '地上', wall: '墙上', top: '天花板下', 'on:desk': '书桌上', 'on:shelf': '置物架上', 'on:bed': '床上', attach: '窗户上' },
    base: `
      <defs>
        <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset="1" stop-color="#f6ad9c"/></linearGradient>
        <linearGradient id="room-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a4d"/><stop offset="1" stop-color="#43386a"/></linearGradient>
        <pattern id="room-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill="#efcfbf"/><circle cx="13" cy="13" r="1.6" fill="#efcfbf"/>
        </pattern>
      </defs>
      <rect width="360" height="330" fill="#f7e6da"/>
      <rect width="360" height="330" fill="url(#room-dots)"/>
      <rect x="0" y="322" width="360" height="10" fill="#ecd2bd"/>
      <rect x="0" y="330" width="360" height="130" fill="#ddb68b"/>
      <path d="M0 360h360M0 395h360M0 430h360M60 330v30M170 330v30M290 330v30M20 360v35M120 360v35M240 360v35M340 360v35M80 395v35M200 395v35M310 395v35M40 430v30M150 430v30M260 430v30" stroke="#c99c6e" stroke-width="1" fill="none"/>
      <rect class="dim" width="360" height="460" fill="#1d2340"/>`,
    stickers: [
      {n:1, page:0, layer:1, name:'地毯', put:['flat'], x:70, y:368, w:220, h:56, svg:
        `<ellipse cx="110" cy="28" rx="110" ry="27" fill="#e9a6a0" ${INK}/>
         <ellipse cx="110" cy="28" rx="92" ry="20" fill="none" stroke="#fff3ec" stroke-width="2" stroke-dasharray="4 4"/>
         <ellipse cx="110" cy="28" rx="66" ry="13" fill="#f3c6b8"/>`},
      {n:2, page:0, layer:1, name:'窗框', put:['wall'], x:194, y:64, w:132, h:132, svg:
        `<rect x="8" y="8" width="116" height="116" fill="url(#room-sky)"/>
         <rect class="night" x="8" y="8" width="116" height="116" fill="url(#room-night)"/>
         <path d="M16 86q20 -10 40 0t40 -2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
         <g class="alive-only" fill="#fff6d8"><path d="M96 28a10 10 0 1 0 10 13a8 8 0 1 1 -10 -13z" fill="#ffeeb8"/>
           <circle class="twinkle" cx="28" cy="26" r="1.2"/><circle class="twinkle" cx="58" cy="54" r="1"/><circle class="twinkle" cx="38" cy="96" r="1.3"/><circle class="twinkle" cx="106" cy="104" r="1"/></g>
         <path d="M0 0h132v132H0z M10 10v112h112V10z" fill="#fffaf4" fill-rule="evenodd" ${INK}/>
         <rect x="63" y="10" width="6" height="112" fill="#fffaf4" ${INK}/>
         <rect x="10" y="63" width="112" height="6" fill="#fffaf4" ${INK}/>
         <rect x="-6" y="127" width="144" height="8" rx="2" fill="#f0dccb" ${INK}/>`},
      {n:3, page:0, layer:1, name:'窗帘', put:['attach'], attach:{to:2, dx:-14, dy:-10}, x:180, y:54, w:160, h:150, svg:
        `${['', 'transform="translate(160 0) scale(-1 1)"'].map(t => `<g ${t}>
           <path d="M6 5H42C38 40 32 66 42 90C32 110 28 130 34 150H6Z" fill="#8fc1b5" ${INK}/>
           <path d="M16 8c-2 40 -2 100 0 140M26 8c-1 30 -4 60 2 82" fill="none" stroke="#79ab9f" stroke-width="1.2"/>
           <rect x="4" y="86" width="40" height="6" rx="3" fill="#f4c27a" ${INK} transform="rotate(-8 24 89)"/></g>`).join('')}
         <rect x="0" y="0" width="160" height="6" rx="3" fill="#a8744f" ${INK}/>
         <circle cx="2" cy="3" r="4" fill="#c99368" ${INK}/><circle cx="158" cy="3" r="4" fill="#c99368" ${INK}/>`},
      {n:4, page:0, layer:1, name:'小床', put:['floor'], surfaces:[{id:'bed', x0:16, x1:176, y:52}], x:24, y:246, w:182, h:112, svg:
        `<rect x="0" y="0" width="16" height="110" rx="8" fill="#c99368" ${INK}/>
         <rect x="10" y="78" width="172" height="22" rx="3" fill="#c99368" ${INK}/>
         <rect x="12" y="56" width="166" height="24" rx="6" fill="#fffaf4" ${INK}/>
         <path d="M56 50h116a6 6 0 0 1 6 6v32h-122z" fill="#f4c27a" ${INK}/>
         <path d="M72 51v36M88 51v36M104 51v36M120 51v36M136 51v36M152 51v36M168 51v36M57 64h120M57 76h120" stroke="#eaa95f" stroke-width="1.2"/>
         <rect x="172" y="44" width="10" height="58" rx="4" fill="#b98055" ${INK}/>
         <rect x="16" y="100" width="8" height="12" fill="#a46d47" ${INK}/><rect x="164" y="100" width="8" height="12" fill="#a46d47" ${INK}/>`},
      {n:5, page:0, layer:1, name:'书桌', put:['floor'], surfaces:[{id:'desk', x0:2, x1:122, y:0}], x:218, y:268, w:124, h:96, svg:
        `<rect x="6" y="8" width="7" height="88" fill="#a46d47" ${INK}/>
         <rect x="111" y="8" width="7" height="88" fill="#a46d47" ${INK}/>
         <rect x="66" y="8" width="52" height="32" fill="#c99368" ${INK}/>
         <circle cx="92" cy="24" r="2.4" fill="#f4c27a" ${INK}/>
         <rect x="0" y="0" width="124" height="9" rx="2" fill="#b98055" ${INK}/>`},
      {n:6, page:0, layer:1, name:'置物架', put:['wall'], surfaces:[{id:'shelf', x0:2, x1:118, y:28}, {id:'shelf', x0:2, x1:118, y:58}], x:40, y:150, w:120, h:66, svg:
        `<path d="M12 34v12l12 -12zM108 34v12l-12 -12zM12 64v2M108 64v2" fill="#a46d47" ${INK}/>
         <rect x="0" y="28" width="120" height="6" rx="2" fill="#c99368" ${INK}/>
         <rect x="0" y="58" width="120" height="6" rx="2" fill="#c99368" ${INK}/>`},

      {n:7, page:1, layer:2, name:'星星灯', put:['top'], x:10, y:26, w:340, h:36, tap:'chime', svg:
        `<path d="${wire}" fill="none" stroke="#6b5a4e" stroke-width="1.2"/>
         ${rep(13, i => { const x = 13 + i*26, y = wave(x) + 4, c = ['#ffd27a','#f7a7a3','#a9d8c8'][i%3];
           return `<circle class="alive-only" cx="${x}" cy="${y}" r="10" fill="url(#glow)"/>
                   <circle class="fl" cx="${x}" cy="${y}" r="3.6" fill="${c}" ${INK}/>`; })}`},
      {n:8, page:1, layer:2, name:'照片墙', put:['wall'], x:20, y:80, w:124, h:56, svg:
        `<path d="M0 4Q62 20 124 4" fill="none" stroke="#6b5a4e" stroke-width="1"/>
         ${[[8,7,-8,'#f6ad9c'],[38,12,5,'#8fc1b5'],[68,12,-4,'#f4c27a'],[98,7,7,'#b6a6d8']].map(([x,y,r,c]) =>
           `<g transform="rotate(${r} ${x+11} ${y+14})"><rect x="${x}" y="${y}" width="22" height="27" fill="#fffdf8" ${INK}/>
            <rect x="${x+3}" y="${y+3}" width="16" height="15" fill="${c}"/>
            <path d="M${x+3} ${y+18}l5 -6l4 4l3 -3l4 5z" fill="#fffdf8" opacity=".6"/>
            <rect x="${x+8}" y="${y-3}" width="6" height="6" rx="1" fill="#e07a5f"/></g>`).join('')}`},
      {n:9, page:1, layer:2, name:'挂钟', put:['wall'], x:152, y:86, w:36, h:36, tap:'tick', svg:
        `<circle cx="18" cy="18" r="17" fill="#fffaf4" ${INK}/>
         <circle cx="18" cy="18" r="13" fill="none" stroke="#f0dccb" stroke-width="2"/>
         ${rep(12, i => { const a = i * Math.PI / 6; return `<circle cx="${18 + 11*Math.sin(a)}" cy="${18 - 11*Math.cos(a)}" r=".9" fill="#5b463a"/>`; })}
         <path d="M18 18V9M18 18l6 3" stroke="#5b463a" stroke-width="1.6" stroke-linecap="round"/>
         <circle cx="18" cy="18" r="1.6" fill="#e07a5f"/>`},
      {n:10, page:1, layer:2, name:'书', put:['on:shelf','on:desk'], x:46, y:150, w:100, h:28, svg:
        (() => { const bs = [[0,9,24,'#e07a5f'],[10,8,28,'#8fc1b5'],[19,10,22,'#f4c27a'],[30,7,26,'#b6a6d8'],[38,9,28,'#7fb3e0'],[48,10,20,'#e9a6a0'],[59,8,25,'#81b29a']];
          return bs.map(([x,w,h,c]) => `<rect x="${x}" y="${28-h}" width="${w}" height="${h}" rx="1" fill="${c}" ${INK}/><path d="M${x+2} ${28-h+5}h${w-4}" stroke="#fff" stroke-width="1" opacity=".7"/>`).join('')
            + `<g transform="rotate(18 80 28)"><rect x="70" y="4" width="9" height="24" rx="1" fill="#f2c14e" ${INK}/></g>`; })()},
      {n:11, page:1, layer:2, name:'架上小物', put:['on:shelf','on:desk'], x:48, y:184, w:104, h:24, svg:
        `<path d="M2 12h14l-2 12h-10z" fill="#d9825f" ${INK}/>
         <path d="M9 12c-4 -6 -2 -12 0 -12s4 6 0 12z" fill="#6aa56b" ${INK}/>
         <rect x="28" y="8" width="14" height="16" rx="3" fill="#fbe7c6" ${INK}/>
         <path d="M35 8v-4" stroke="#5b463a" stroke-width="1"/>
         <path class="alive-only" d="M35 4q-3 -4 0 -7q3 3 0 7z" fill="#ffb347"/>
         <rect x="54" y="0" width="24" height="24" rx="2" fill="#a46d47" ${INK}/>
         <rect x="58" y="4" width="16" height="16" fill="#8fc1b5"/>
         <circle cx="66" cy="11" r="3" fill="#fffaf4"/>
         <circle cx="94" cy="15" r="8" fill="#7fb3e0" ${INK}/>
         <path d="M88 12q6 2 12 -1M89 18q5 -2 10 1" stroke="#81b29a" stroke-width="2" fill="none"/>`},
      {n:12, page:1, layer:2, name:'枕头', put:['on:bed'], x:30, y:268, w:64, h:30, tap:'soft', svg:
        `<rect x="0" y="8" width="40" height="22" rx="10" fill="#fffaf4" ${INK}/>
         <rect x="22" y="3" width="42" height="25" rx="11" fill="#a9d8c8" ${INK}/>
         ${rep(5, i => `<circle cx="${30 + i*7}" cy="${12 + (i%2)*6}" r="1.4" fill="#fffaf4"/>`)}`},
      {n:13, page:1, layer:2, name:'台灯', put:['on:desk'], x:226, y:210, w:40, h:58, tap:'click', svg:
        `<circle class="alive-only" cx="16" cy="22" r="58" fill="url(#glow)"/>
         <ellipse cx="14" cy="54" rx="12" ry="4" fill="#f4c27a" ${INK}/>
         <path d="M14 52L22 30L12 18" fill="none" stroke="#5b463a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M14 52L22 30L12 18" fill="none" stroke="#f4c27a" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M2 18L16 2L30 14L22 22Z" fill="#f4c27a" ${INK}/>
         <circle cx="22" cy="20" r="3" fill="#fff6c8"/>`},
      {n:14, page:1, layer:2, name:'电脑', put:['on:desk','on:bed'], x:274, y:236, w:58, h:32, tap:'type', svg:
        `<path d="M6 0h46l2 27h-50z" fill="#3d4a56" ${INK}/>
         <path class="alive-only" d="M9 3h40l1.6 21h-43.2z" fill="#cfeaff"/>
         <g class="alive-only"><circle cx="29" cy="13" r="5" fill="#f4c27a"/><path d="M14 22l8 -7l6 5l6 -4l10 6z" fill="#81b29a"/></g>
         <rect x="-2" y="26" width="62" height="5" rx="2" fill="#c7ced4" ${INK}/>`},

      {n:15, page:2, layer:3, name:'灰猫', put:['on:bed','floor'], x:118, y:266, w:56, h:32, tap:'meow', svg:
        `<g class="zzz alive-only" font-size="8" font-weight="700" fill="#5b463a"><text x="2" y="0">z</text><text x="9" y="-6">Z</text></g>
         <path d="M48 26q10 2 4 -10" fill="none" stroke="#5b463a" stroke-width="5.4" stroke-linecap="round"/>
         <path d="M48 26q10 2 4 -10" fill="none" stroke="#a7a9b4" stroke-width="3.2" stroke-linecap="round"/>
         <ellipse cx="32" cy="21" rx="22" ry="10" fill="#a7a9b4" ${INK}/>
         <path d="M28 12q2 8 0 18M38 12q2 8 0 18" stroke="#8d8f9b" stroke-width="2" fill="none"/>
         <path d="M4 13l1 -9l6 5M18 13l-1 -9l-6 5" fill="#a7a9b4" ${INK}/>
         <circle cx="11" cy="19" r="10" fill="#a7a9b4" ${INK}/>
         <path d="M5.5 19q2 2 4 0M12.5 19q2 2 4 0" fill="none" stroke="#5b463a" stroke-width="1"/>
         <circle cx="11" cy="22.5" r="1" fill="#e07a5f"/>`},
      {n:16, page:2, layer:3, name:'椅子', put:['floor'], x:252, y:296, w:58, h:98, svg:
        `<path d="M6 94l22 -8l22 8" fill="none" stroke="#6b7680" stroke-width="3" stroke-linecap="round"/>
         <circle cx="6" cy="95" r="3" fill="#5b463a"/><circle cx="50" cy="95" r="3" fill="#5b463a"/><circle cx="28" cy="90" r="3" fill="#5b463a"/>
         <rect x="25" y="56" width="6" height="32" fill="#9aa4ab" ${INK}/>
         <rect x="0" y="46" width="56" height="11" rx="5" fill="#7fb0a4" ${INK}/>
         <rect x="6" y="0" width="42" height="46" rx="10" fill="#8fc1b5" ${INK}/>
         <path d="M14 10h26M14 18h26" stroke="#a9d8c8" stroke-width="2" stroke-linecap="round"/>`},
      {n:17, page:2, layer:3, name:'龟背竹', put:['floor'], x:312, y:286, w:46, h:116, svg:
        `<g class="sway">${leaf(14,40,10,20,-30,'#4f8a5b')}${leaf(34,30,10,22,25,'#6aa56b')}${leaf(22,16,9,17,-5,'#6aa56b')}${leaf(8,64,8,15,-55,'#6aa56b')}${leaf(38,58,9,16,45,'#4f8a5b')}
         <path d="M23 90V20M23 80L12 46M23 74L36 36" stroke="#4f8a5b" stroke-width="1.6" fill="none"/></g>
         <path d="M8 86h30l-3 30h-24z" fill="#fffaf4" ${INK}/>
         <path d="M10 96h26" stroke="#e07a5f" stroke-width="3"/>`},
      {n:18, page:2, layer:3, name:'毛线篮', put:['floor'], x:16, y:384, w:50, h:40, svg:
        `<circle cx="16" cy="14" r="10" fill="#e9a6a0" ${INK}/><path d="M8 10q8 6 16 0M7 16q9 6 18 0" stroke="#d98b84" stroke-width="1.2" fill="none"/>
         <circle cx="33" cy="12" r="9" fill="#a9d8c8" ${INK}/><path d="M26 9q7 5 14 0M26 15q7 5 14 0" stroke="#86bfae" stroke-width="1.2" fill="none"/>
         <path d="M38 6l10 -6" stroke="#c99368" stroke-width="1.6"/>
         <path d="M2 18h46l-4 22h-38z" fill="#d9bf86" ${INK}/>
         <path d="M4 25h42M6 32h38" stroke="#c4a669" stroke-width="1.2"/>`},
      {n:19, page:2, layer:3, name:'小熊', put:['floor','on:bed'], x:186, y:350, w:42, h:50, tap:'squeak', svg:
        `<circle cx="9" cy="8" r="6" fill="#c99368" ${INK}/><circle cx="33" cy="8" r="6" fill="#c99368" ${INK}/>
         <ellipse cx="21" cy="38" rx="15" ry="12" fill="#c99368" ${INK}/>
         <circle cx="21" cy="17" r="13" fill="#c99368" ${INK}/>
         <ellipse cx="21" cy="21" rx="6" ry="4.5" fill="#f3dcc0"/>
         <circle cx="16" cy="14" r="1.5" fill="#5b463a"/><circle cx="26" cy="14" r="1.5" fill="#5b463a"/>
         <circle cx="21" cy="19.5" r="1.4" fill="#5b463a"/>
         <ellipse cx="10" cy="46" rx="6" ry="4" fill="#b98055" ${INK}/><ellipse cx="32" cy="46" rx="6" ry="4" fill="#b98055" ${INK}/>
         <path d="M13 29l8 4l8 -4" fill="#e07a5f" ${INK}/>`},
      {n:20, page:2, layer:3, name:'拖鞋', put:['floor'], x:128, y:406, w:46, h:18, svg:
        `${[0, 24].map(x => `<ellipse cx="${x+11}" cy="11" rx="11" ry="6" fill="#f7c6d0" ${INK}/>
         <path d="M${x+2} 9q9 -8 18 0" fill="#fffaf4" ${INK}/>
         <circle cx="${x+11}" cy="5" r="2" fill="#f4c27a"/>`).join('')}`},
    ],
    // 主题装饰：通关后在「装饰」页解锁，按规则摆放
    decor: [
      {k:'cushion', name:'抱枕', w:30, h:22, put:['floor','on:bed'], tap:'soft', svg:
        `<rect x="2" y="2" width="26" height="18" rx="7" fill="#f7a7a3" ${INK}/>
         <path d="M7 11h16" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 2"/>
         <circle cx="3" cy="3" r="2" fill="#f4c27a"/><circle cx="27" cy="3" r="2" fill="#f4c27a"/><circle cx="3" cy="19" r="2" fill="#f4c27a"/><circle cx="27" cy="19" r="2" fill="#f4c27a"/>`},
      {k:'diffuser', name:'香薰', w:18, h:28, put:['on:desk','on:shelf'], svg:
        `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M9 -2q-3 -4 0 -7t0 -7"/></g>
         <path d="M9 14L4 0M9 14L9 -1M9 14L14 1" stroke="#8b5a3c" stroke-width="1.2"/>
         <rect x="3" y="12" width="12" height="16" rx="4" fill="#b6a6d8" ${INK}/>
         <rect x="5" y="18" width="8" height="5" rx="1" fill="#fffaf4"/>`},
      {k:'record', name:'唱片机', w:40, h:28, put:['on:desk','floor'], tap:'chime', svg:
        `<g class="zzz alive-only" font-size="9" fill="#5b463a"><text x="30" y="2">♪</text><text x="36" y="-4">♫</text></g>
         <rect x="0" y="12" width="40" height="16" rx="2" fill="#a46d47" ${INK}/>
         <ellipse cx="17" cy="12" rx="14" ry="4" fill="#2f3a44" ${INK}/><ellipse cx="17" cy="12" rx="4" ry="1.4" fill="#e07a5f"/>
         <path d="M34 4l-8 9" stroke="#c7ced4" stroke-width="2" stroke-linecap="round"/><circle cx="34" cy="4" r="2.4" fill="#c7ced4" ${INK}/>
         <circle cx="33" cy="20" r="2" fill="#f4c27a"/>`},
      {k:'cattree', name:'猫爬架', w:46, h:92, put:['floor'], svg:
        `<rect x="8" y="20" width="8" height="66" fill="#e6cf9a" ${INK}/><rect x="30" y="44" width="8" height="42" fill="#e6cf9a" ${INK}/>
         <path d="M8 30h8M8 40h8M8 50h8M8 60h8M8 70h8M30 54h8M30 64h8M30 74h8" stroke="#c4a669" stroke-width="1"/>
         <rect x="0" y="84" width="46" height="8" rx="3" fill="#a9d8c8" ${INK}/>
         <rect x="22" y="38" width="24" height="7" rx="3" fill="#a9d8c8" ${INK}/>
         <path d="M0 22a12 12 0 0 1 24 0z" fill="#a9d8c8" ${INK}/><circle cx="12" cy="14" r="4" fill="#5f9e8f"/>`},
      {k:'floorlamp', name:'落地灯', w:30, h:100, put:['floor'], tap:'click', svg:
        `<circle class="alive-only" cx="15" cy="18" r="56" fill="url(#glow)"/>
         <ellipse cx="15" cy="97" rx="12" ry="3.4" fill="#5b463a"/>
         <rect x="13.5" y="22" width="3" height="74" fill="#6b7680"/>
         <path d="M3 24L8 2h14l5 22z" fill="#fbe7c6" ${INK}/>`},
      {k:'fishbowl', name:'金鱼缸', w:26, h:24, put:['on:desk','on:shelf'], tap:'plop', svg:
        `<circle cx="13" cy="13" r="11" fill="#d3ebf1" ${INK}/>
         <path d="M3 13h20a10 10 0 0 1 -20 0z" fill="#9cc3e0" opacity=".8"/>
         <g class="bob"><path d="M10 16q4 -4 8 0q-4 4 -8 0zM10 16l-3 -2v4z" fill="#f2994a"/></g>
         <rect x="6" y="1" width="14" height="3" rx="1.5" fill="#d3ebf1" ${INK}/>`},
      {k:'painting', name:'挂画', w:44, h:36, put:['wall'], svg:
        `<rect width="44" height="36" rx="2" fill="#c99368" ${INK}/>
         <rect x="4" y="4" width="36" height="28" fill="#cfe6f0"/>
         <path d="M4 26l10 -10l8 7l6 -5l12 10v4h-36z" fill="#81b29a"/><circle cx="31" cy="11" r="4" fill="#f4c27a"/>`},
      {k:'hangplant', name:'吊兰', w:32, h:60, put:['top'], svg:
        `<path d="M16 0L8 26M16 0L24 26" stroke="#8b5a3c" stroke-width="1"/>
         <path d="M7 26h18l-3 12h-12z" fill="#fffaf4" ${INK}/>
         <g class="sway"><path d="M10 32q-8 10 -6 26M14 34q-2 12 2 24M20 34q4 12 8 18M24 30q8 8 6 18" fill="none" stroke="#6aa56b" stroke-width="3" stroke-linecap="round"/></g>`},
    ],
    // 布置模式：没有标准答案，只对"合理又温馨"的摆法加分
    free: { minItems: 10, rules: [
      { ok: '椅子摆在书桌前，坐下就能写字', no: '把椅子放到书桌前面', test: a => { const c = a.obj(16), d = a.obj(5); return !!(c && d && Math.abs(c.cx - d.cx) < 70 && c.foot >= d.foot - 4); } },
      { ok: '书桌上有台灯，晚上能看书', no: '书桌上缺一盏台灯', test: a => a.on(13, 5) },
      { ok: '电脑放好了，可以追剧', no: '电脑放到书桌或床上', test: a => a.on(14, 5) || a.on(14, 4) },
      { ok: '枕头放在床上', no: '床上还没有枕头', test: a => a.on(12, 4) },
      { ok: '猫找到了软软的地方', no: '猫想睡在床上或地毯上', test: a => a.on(15, 4) || a.onRug(15) },
      { ok: '地毯铺在床边', no: '把地毯铺到床边', test: a => a.xOverlap(1, 4) > 30 },
      { ok: '绿植挨着窗户晒太阳', no: '植物放到窗边会更好', test: a => a.near(17, 2, 90) },
      { ok: '书都上了架', no: '书放到置物架上', test: a => a.on(10, 6) },
      { ok: '拖鞋就在床边', no: '拖鞋放在床边，下床就能穿', test: a => { const s = a.obj(20), b = a.obj(4); return !!(s && b && s.cx > b.x - 30 && s.cx < b.x + b.w + 30 && s.foot > b.foot); } },
      { ok: '屋里有暖暖的灯光', no: '挂上星星灯，或放一盏落地灯', test: a => a.has(7) || a.has('floorlamp') },
      { ok: '墙上挂着回忆', no: '墙上挂点照片或画', test: a => a.has(8) || a.has('painting') },
      { ok: '加了自己的小心思', no: '从「装饰」里挑三件摆上', test: a => a.decorCount >= 3 },
    ]},
  });
})();
