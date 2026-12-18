// 场景 1：巷口小卖部（市井烟火）
SCENES.push({
  id: 'shop', title: '巷口小卖部', tag: '市井烟火', doneTitle: '小卖部开张啦！',
  pages: ['背景', '货品', '前景'],
  level: 0, zones: { floor: [366, 456], sky: { x0: 0, y0: 0, x1: 360, y1: 36 } },
  places: { floor: '门口地上', 'on:fridge': '冰柜顶上', sky: '天上' },
  base: `
    <defs>
      <linearGradient id="shop-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9dcb3"/><stop offset="1" stop-color="#f2b99b"/></linearGradient>
      <linearGradient id="shop-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232a4a"/><stop offset="1" stop-color="#4b3f62"/></linearGradient>
    </defs>
    <rect width="360" height="460" fill="url(#shop-day)"/>
    <rect class="night" width="360" height="460" fill="url(#shop-night)"/>
    <g class="alive-only" fill="#fff6d8">
      <circle class="twinkle" cx="40" cy="16" r="1.2"/><circle class="twinkle" cx="96" cy="26" r="1"/>
      <circle class="twinkle" cx="150" cy="12" r="1.4"/><circle class="twinkle" cx="232" cy="22" r="1"/>
      <circle class="twinkle" cx="292" cy="10" r="1.3"/><circle class="twinkle" cx="336" cy="28" r="1"/>
      <path d="M318 18a9 9 0 1 0 9 12a7 7 0 1 1 -9 -12z" fill="#ffeeb8"/>
    </g>
    <rect x="14" y="38" width="332" height="10" rx="2" fill="#b5655a" ${INK}/>
    <rect x="20" y="48" width="320" height="352" fill="#efe3cf" stroke="#b9a587" stroke-width="1.2"/>
    <g fill="none" stroke="#e2d2b8" stroke-width="1">
      <path d="M20 70h320M20 92h320M20 114h320M20 136h320"/>
      <path d="M60 48v22M140 48v22M220 48v22M300 48v22M100 70v22M180 70v22M260 70v22"/>
    </g>
    <rect x="40" y="150" width="280" height="250" fill="#fbf3e4" stroke="#b9a587" stroke-width="1.2"/>
    <rect x="40" y="350" width="280" height="50" fill="#e4d2b4"/>
    <path d="M40 350h280M75 350v50M110 350v50M145 350v50M180 350v50M215 350v50M250 350v50M285 350v50" stroke="#d3bd9a" stroke-width="1" fill="none"/>
    <path class="dim" fill="#1d2340" fill-rule="evenodd" d="M20 48h320v352H20z M40 150v250h280V150z"/>
    <rect class="alive-only" x="40" y="150" width="280" height="250" fill="#ffd98a" opacity=".1"/>
    <rect x="0" y="400" width="360" height="60" fill="#d6cec2"/>
    <path d="M0 400h360M45 400v60M90 400v60M135 400v60M180 400v60M225 400v60M270 400v60M315 400v60" stroke="#c2b8a9" stroke-width="1" fill="none"/>
    <rect x="0" y="398" width="360" height="5" fill="#bfb3a2"/>`,
  stickers: [
    {n:1, page:0, layer:1, name:'招牌', x:48, y:62, w:264, h:44, svg:
      `<rect width="264" height="44" rx="6" fill="#c8553d" ${INK}/>
       <rect x="5" y="6" width="254" height="33" rx="4" fill="none" stroke="#f2d6a2" stroke-width="1.4"/>
       <text class="signtext" x="132" y="30.5" text-anchor="middle" font-size="22" font-weight="700" letter-spacing="7" fill="#fff3dc">巷口小卖部</text>
       <g>${rep(11, i => `<circle class="bulb" cx="${12 + i*24}" cy="0.5" r="2.6" stroke="#5b463a" stroke-width=".8"/>`)}</g>`},
    {n:2, page:0, layer:1, name:'遮阳棚', x:30, y:106, w:300, h:42, svg:
      `${rep(10, i => `<path d="M${i*30} 7h30v21a15 13 0 0 1 -30 0z" fill="${i%2 ? '#f3ead8' : '#5f9e8f'}"/>`)}
       <path d="M0 7v21${rep(10, () => `a15 13 0 0 0 30 0`)}V7" fill="none" ${INK}/>
       <rect width="300" height="7" rx="2" fill="#4a7f72" ${INK}/>`},
    {n:3, page:0, layer:1, name:'货架', x:50, y:166, w:104, h:170, badge:[3,100], svg:
      `<rect x="6" y="0" width="92" height="166" fill="#ead9bf" ${INK}/>
       <path d="M6 20h92M6 62h92M6 104h92M6 146h92" stroke="#dcc7a6" stroke-width="1"/>
       <rect x="0" y="0" width="7" height="170" rx="1.5" fill="#a8744f" ${INK}/>
       <rect x="97" y="0" width="7" height="170" rx="1.5" fill="#a8744f" ${INK}/>
       ${[38,80,122,164].map(y => `<rect x="0" y="${y}" width="104" height="6" rx="1.5" fill="#c08a5f" ${INK}/>`).join('')}`},
    {n:4, page:0, layer:1, name:'冰柜', surfaces:[{id:'fridge', x0:6, x1:82, y:0}], x:226, y:170, w:88, h:182, svg:
      `<rect width="88" height="182" rx="8" fill="#e3eef0" ${INK}/>
       <path d="M0 18V8a8 8 0 0 1 8 -8h72a8 8 0 0 1 8 8v10z" fill="#5f9e8f" ${INK}/>
       <text x="44" y="13" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" letter-spacing="3">冷饮</text>
       <rect x="8" y="22" width="72" height="148" rx="4" fill="#d3ebf1" stroke="#8fa7aa" stroke-width="1.2"/>
       <rect class="alive-only" x="8" y="22" width="72" height="148" rx="4" fill="#f2fffb" opacity=".55"/>
       <path d="M9 64h70M9 106h70M9 160h70" stroke="#a9c4c8" stroke-width="1.4"/>
       <path d="M14 30h10M14 34h22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
       <rect x="82" y="72" width="3" height="40" rx="1.5" fill="#9fb3b5"/>
       <rect x="6" y="178" width="10" height="4" fill="#8fa7aa"/><rect x="72" y="178" width="10" height="4" fill="#8fa7aa"/>`},
    {n:5, page:0, layer:1, name:'价目表', x:164, y:186, w:56, h:74, svg:
      `<rect x="0" y="4" width="56" height="70" rx="2" fill="#fffaf0" ${INK}/>
       <rect x="20" y="0" width="16" height="8" fill="#f0c96a" opacity=".85" transform="rotate(-6 28 4)"/>
       <text x="28" y="22" text-anchor="middle" font-size="9.5" font-weight="700" fill="#c8553d" letter-spacing="1">价目表</text>
       <path d="M8 27h40" stroke="#e8d9bf" stroke-width="1"/>
       <g font-size="7.5" fill="#5b463a">
         <text x="8" y="39">汽水</text><text x="48" y="39" text-anchor="end">¥3</text>
         <text x="8" y="52">泡面</text><text x="48" y="52" text-anchor="end">¥5</text>
         <text x="8" y="65">关东煮</text><text x="48" y="65" text-anchor="end">¥2</text>
       </g>`},
    {n:6, page:0, layer:1, name:'吊灯', x:90, y:146, w:120, h:34, tap:'click', svg:
      `${[20,100].map(cx => `
       <circle class="alive-only" cx="${cx}" cy="32" r="44" fill="url(#glow)"/>
       <path d="M${cx} 0v13" stroke="#5b463a" stroke-width="1.2"/>
       <circle cx="${cx}" cy="28" r="4.5" fill="#fff2c4" ${INK}/>
       <path d="M${cx-13} 26L${cx-6} 13h12l7 13z" fill="#3e5c57" ${INK}/>`).join('')}`},
    {n:7, page:1, layer:2, name:'罐头', x:56, y:182, w:92, h:22, svg:
      rep(5, i => { const c = ['#d9534f','#f0ad4e','#5b9bd5','#7cb26b','#d9534f'][i], x = 2 + i*18;
        return `<rect x="${x}" y="0" width="14" height="22" rx="2" fill="${c}" ${INK}/>
                <rect x="${x}" y="8" width="14" height="6" fill="#fff8e8" opacity=".9"/>
                <path d="M${x+1} 3h12" stroke="#fff" stroke-width="1" opacity=".6"/>`; })},
    {n:8, page:1, layer:2, name:'薯片', x:56, y:218, w:92, h:28, tap:'crinkle', svg:
      rep(3, i => { const c = ['#f2c14e','#e07a5f','#81b29a'][i], x = 3 + i*30;
        return `<path d="M${x} 3Q${x+13} 0 ${x+26} 3L${x+27} 26Q${x+13} 29 ${x-1} 26Z" fill="${c}" ${INK}/>
                <path d="M${x+2} 5h22" stroke="#5b463a" stroke-width=".8" stroke-dasharray="1.5 1.5"/>
                <circle cx="${x+13}" cy="15" r="5.5" fill="#fff7e0" stroke="#5b463a" stroke-width=".8"/>
                <path d="M${x+10} 15.5q3 3 6 0" fill="none" stroke="#c8553d" stroke-width="1"/>`; })},
    {n:9, page:1, layer:2, name:'泡面', x:58, y:262, w:88, h:26, svg:
      rep(4, i => { const x = 2 + i*22, c = ['#d9534f','#f0ad4e','#d9534f','#5f9e8f'][i];
        return `<path d="M${x} 5L${x+18} 5L${x+16} 26L${x+2} 26Z" fill="#fffaf0" ${INK}/>
                <path d="M${x+0.8} 13h16.4l-.5 5.5h-15.4z" fill="${c}"/>
                <rect x="${x-1}" y="1" width="20" height="5" rx="1.5" fill="#f0c96a" ${INK}/>`; })},
    {n:10, page:1, layer:2, name:'饮料瓶', x:56, y:298, w:92, h:32, svg:
      rep(6, i => { const x = 2 + i*15, c = ['#7cb26b','#5b9bd5','#e07a5f','#f2c14e','#7cb26b','#b48ac2'][i];
        return `<rect x="${x+4}" y="0" width="5" height="8" rx="1" fill="#e9e1d0" ${INK}/>
                <rect x="${x}" y="6" width="13" height="26" rx="3.5" fill="${c}" ${INK}/>
                <rect x="${x}" y="15" width="13" height="8" fill="#fffaf0" opacity=".9"/>`; })},
    {n:11, page:1, layer:2, name:'汽水', x:236, y:200, w:68, h:34, tap:'fizz', svg:
      rep(5, i => { const x = 1 + i*13.5, c = ['#8fcf9a','#f6a25c','#8fcf9a','#f6a25c','#8fcf9a'][i];
        return `<rect x="${x+3.5}" y="0" width="4" height="9" rx="1" fill="${c}" ${INK}/>
                <path d="M${x} 13q0 -5 5.5 -5t5.5 5v21h-11z" fill="${c}" ${INK}/>
                <rect x="${x}" y="19" width="11" height="6" fill="#fff" opacity=".85"/>`; })},
    {n:12, page:1, layer:2, name:'牛奶', x:236, y:246, w:68, h:30, svg:
      rep(4, i => { const x = 2 + i*16.5;
        return `<path d="M${x} 9L${x+6.5} 2L${x+13} 9V30H${x}Z" fill="#fffdf7" ${INK}/>
                <path d="M${x} 18h13v8h-13z" fill="${i%2 ? '#f2a7a7' : '#7fb3e0'}"/>
                <circle cx="${x+6.5}" cy="13" r="2" fill="${i%2 ? '#f2a7a7' : '#7fb3e0'}"/>`; })},
    {n:13, page:1, layer:2, name:'冰棍箱', x:236, y:290, w:68, h:40, svg:
      `${rep(5, i => { const x = 6 + i*12, c = ['#f7c6d0','#fff0a8','#bfe3d0','#f7c6d0','#c9d8f5'][i];
        return `<rect x="${x+3}" y="14" width="3" height="8" fill="#e4c79a"/>
                <rect x="${x}" y="0" width="9" height="17" rx="4.5" fill="${c}" ${INK}/>`; })}
       <rect x="0" y="14" width="68" height="26" rx="3" fill="#5b9bd5" ${INK}/>
       <text x="34" y="32" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" letter-spacing="2">冰棍</text>`},
    {n:14, page:2, layer:3, name:'柜台', x:120, y:300, w:130, h:62, badge:[65,48], svg:
      `<rect x="4" y="9" width="122" height="53" fill="#d39a6a" ${INK}/>
       <rect x="12" y="17" width="50" height="38" rx="3" fill="none" stroke="#b07a4f" stroke-width="1.2"/>
       <rect x="68" y="17" width="50" height="38" rx="3" fill="none" stroke="#b07a4f" stroke-width="1.2"/>
       <rect x="38" y="26" width="54" height="17" rx="2" fill="#fff3dc" ${INK}/>
       <text x="65" y="38" text-anchor="middle" font-size="8.5" font-weight="700" fill="#c8553d" letter-spacing="1">欢迎光临</text>
       <rect x="0" y="0" width="130" height="10" rx="3" fill="#a86d45" ${INK}/>`},
    {n:15, page:2, layer:3, name:'收银机', x:126, y:268, w:44, h:34, tap:'ding', svg:
      `<path d="M2 14H42L40 34H4Z" fill="#7aa6a1" ${INK}/>
       <rect x="8" y="1" width="28" height="13" rx="2" fill="#2f3e46" ${INK}/>
       <text x="22" y="10.5" text-anchor="middle" font-size="8" font-family="monospace" fill="#9fe6a0">88.0</text>
       ${rep(3, r => rep(4, c => `<rect x="${9 + c*7}" y="${18 + r*5}" width="5" height="3" rx="1" fill="#e9f2ef"/>`))}`},
    {n:16, page:2, layer:3, name:'招财猫', x:173, y:266, w:26, h:36, tap:'chime', svg:
      `<ellipse cx="13" cy="27" rx="11" ry="9" fill="#fffaf2" ${INK}/>
       <path d="M4 7l2 -7l6 5M22 7l-2 -7l-6 5" fill="#fffaf2" ${INK}/>
       <circle cx="13" cy="13" r="9.5" fill="#fffaf2" ${INK}/>
       <path d="M8.5 12.5q1.5 1.5 3 0M14.5 12.5q1.5 1.5 3 0" fill="none" stroke="#5b463a" stroke-width="1"/>
       <circle cx="9" cy="16" r="1.6" fill="#f6b3b3"/><circle cx="17" cy="16" r="1.6" fill="#f6b3b3"/>
       <path d="M5 21h16" stroke="#d9483b" stroke-width="2.2"/>
       <circle cx="13" cy="23" r="2" fill="#f0c96a" ${INK}/>
       <g class="paw"><ellipse cx="23" cy="10" rx="3.6" ry="5" fill="#fffaf2" ${INK}/></g>`},
    {n:17, page:2, layer:3, name:'关东煮', x:200, y:272, w:48, h:30, tap:'bubble', svg:
      `<g class="steam alive-only" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">
         <path d="M12 -2q-4 -6 0 -11t0 -11"/><path d="M24 -4q-4 -6 0 -11t0 -11"/><path d="M36 -2q-4 -6 0 -11t0 -11"/>
       </g>
       <path d="M9 10V-1M24 10V-2M39 10V-1" stroke="#c99a5a" stroke-width="1.2"/>
       <circle cx="9" cy="3" r="4" fill="#f0c96a" ${INK}/>
       <path d="M19 6l5 -9l5 9z" fill="#ecdcb8" ${INK}/>
       <rect x="35" y="0" width="8" height="8" rx="2" fill="#d9a06b" ${INK}/>
       <rect x="0" y="9" width="48" height="21" rx="3" fill="#c3cbcf" ${INK}/>
       <path d="M16 10v19M32 10v19" stroke="#98a3a8" stroke-width="1"/>
       <rect x="0" y="9" width="48" height="4" fill="#a9b4b9" ${INK}/>`},
    {n:18, page:2, layer:3, name:'小黑板', x:60, y:350, w:50, h:56, svg:
      `<path d="M9 44L3 56M41 44L47 56" stroke="#8a6a4f" stroke-width="2.4" stroke-linecap="round"/>
       <rect x="3" y="0" width="44" height="45" rx="3" fill="#8a6a4f" ${INK}/>
       <rect x="7" y="4" width="36" height="37" rx="2" fill="#2f3e46"/>
       <text x="25" y="15" text-anchor="middle" font-size="7" fill="#fff">今日推荐</text>
       <text x="25" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#f0c96a">关东煮</text>
       <text x="25" y="37.5" text-anchor="middle" font-size="7" fill="#f7c6d0">¥2 / 串</text>`},
    {n:19, page:2, layer:3, name:'纸箱', x:146, y:364, w:58, h:42, svg:
      `<rect x="0" y="16" width="36" height="26" fill="#d6a96c" ${INK}/>
       <path d="M18 16v26" stroke="#c09056" stroke-width="3"/>
       <rect x="30" y="22" width="28" height="20" fill="#e1b97e" ${INK}/>
       <path d="M30 29h28" stroke="#f3e3c3" stroke-width="3" opacity=".9"/>
       <rect x="5" y="0" width="26" height="16" fill="#e1b97e" ${INK}/>
       <text x="18" y="11.5" text-anchor="middle" font-size="7" fill="#9a6b3a">易碎</text>`},
    {n:20, page:2, layer:3, name:'盆栽', x:14, y:322, w:40, h:80, svg:
      `<g class="sway"><path d="M20 56q-12 -10 -14 -30q10 6 14 30zM20 56q12 -10 14 -32q-10 6 -14 32zM20 56q-2 -22 2 -50q8 14 -2 50z" fill="#6aa56b" ${INK}/>
       <path d="M20 56q-16 -2 -20 -16q12 0 20 16zM20 56q16 -2 20 -18q-12 0 -20 18z" fill="#4f8a5b" ${INK}/></g>
       <path d="M8 58L32 58L29 80L11 80Z" fill="#c8704f" ${INK}/>
       <rect x="6" y="53" width="28" height="6" rx="1.5" fill="#d9825f" ${INK}/>`},
    {n:21, page:2, layer:3, name:'灯笼', x:300, y:146, w:24, h:46, tap:'chime', svg:
      `<circle class="alive-only" cx="12" cy="20" r="26" fill="url(#glow)"/>
       <g class="sway"><path d="M12 0v6" stroke="#5b463a" stroke-width="1.2"/>
       <rect x="7" y="5" width="10" height="4" rx="1" fill="#d4a64a" ${INK}/>
       <ellipse cx="12" cy="20" rx="11" ry="12" fill="#d9483b" ${INK}/>
       <path d="M12 8q-6 12 0 24M12 8q6 12 0 24" fill="none" stroke="#a83228" stroke-width="1"/>
       <rect x="8" y="31" width="8" height="3.5" rx="1" fill="#d4a64a" ${INK}/>
       <path d="M10 35v10M12 35v11M14 35v10" stroke="#d4a64a" stroke-width="1.2"/></g>`},
    {n:22, page:2, layer:3, name:'橘猫', x:262, y:372, w:62, h:32, tap:'meow', svg:
      `<g class="zzz alive-only" font-size="8" font-weight="700" fill="#fffaf2"><text x="2" y="0">z</text><text x="9" y="-6">Z</text></g>
       <path d="M58 28q8 -2 2 -12" fill="none" stroke="#5b463a" stroke-width="5.4" stroke-linecap="round"/>
       <path d="M58 28q8 -2 2 -12" fill="none" stroke="#f0a65e" stroke-width="3.2" stroke-linecap="round"/>
       <ellipse cx="36" cy="21" rx="25" ry="10" fill="#f0a65e" ${INK}/>
       <path d="M32 12q2 8 0 18M42 12q2 8 0 18M51 14q1 6 0 14" stroke="#d9843f" stroke-width="2" fill="none"/>
       <path d="M5 13l1 -9l6 5M19 13l-1 -9l-6 5" fill="#f0a65e" ${INK}/>
       <circle cx="12" cy="19" r="10" fill="#f0a65e" ${INK}/>
       <path d="M6.5 19q2 2 4 0M13.5 19q2 2 4 0" fill="none" stroke="#5b463a" stroke-width="1"/>
       <circle cx="12" cy="22.5" r="1" fill="#c8553d"/>
       <ellipse cx="22" cy="29" rx="5" ry="2.6" fill="#fff3e4" ${INK}/>`},
  ],
  decor: [
    {k:'candy', name:'糖果罐', w:18, h:22, put:['on:fridge'], tap:'pop', svg:
      `<rect x="1" y="5" width="16" height="17" rx="4" fill="#e3f1f4" ${INK}/>
       ${[[5,12,'#f28b9b'],[11,10,'#ffd95e'],[8,17,'#8fc1b5'],[13,16,'#7fb3e0']].map(([x,y,c]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`).join('')}
       <rect x="3" y="1" width="12" height="5" rx="1.5" fill="#e07a5f" ${INK}/>`},
    {k:'fan', name:'小风扇', w:22, h:26, put:['on:fridge'], tap:'whoosh', svg:
      `<path d="M11 18v6M5 25h12" stroke="#5b463a" stroke-width="2" stroke-linecap="round"/>
       <circle cx="11" cy="10" r="9.5" fill="#e3f1f4" ${INK}/>
       <g class="spin"><path d="M11 10q-1 -7 3 -7q1 4 -3 7zM11 10q7 -1 7 3q-4 1 -7 -3zM11 10q1 7 -3 7q-1 -4 3 -7zM11 10q-7 1 -7 -3q4 -1 7 3z" fill="#8fc1b5"/></g>
       <circle cx="11" cy="10" r="1.6" fill="#5b463a"/>`},
    {k:'delivery', name:'外卖箱', w:36, h:30, put:['floor'], svg:
      `<rect x="1" y="6" width="34" height="24" rx="3" fill="#f2c14e" ${INK}/>
       <rect x="1" y="2" width="34" height="7" rx="2" fill="#e0a92a" ${INK}/>
       <circle cx="18" cy="19" r="5" fill="#fffaf2"/><path d="M15 19h6M18 16v6" stroke="#e07a5f" stroke-width="1.6"/>`},
    {k:'bike', name:'自行车', w:66, h:42, put:['floor'], tap:'ding', svg:
      `<circle cx="13" cy="29" r="12" fill="none" stroke="#5b463a" stroke-width="2.4"/><circle cx="53" cy="29" r="12" fill="none" stroke="#5b463a" stroke-width="2.4"/>
       <path d="M13 29L26 12H46L53 29M26 12L34 29H13M34 29L46 12M44 6h6M22 8h8" fill="none" stroke="#e07a5f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M47 4h12v8H47z" fill="#d9bf86" ${INK}/>`},
    {k:'bowl', name:'猫粮碗', w:24, h:12, put:['floor'], svg:
      `<path d="M1 4h22l-3 8H4z" fill="#7fb3e0" ${INK}/>
       ${rep(5, i => `<circle cx="${5 + i*3.5}" cy="${3 - (i%2)}" r="1.6" fill="#b98055"/>`)}`},
    {k:'balloons', name:'气球', w:32, h:64, put:['floor'], tap:'pop', svg:
      `<g class="sway"><path d="M16 58L8 22M16 58L16 18M16 58L24 24" stroke="#5b463a" stroke-width=".8"/>
       <ellipse cx="8" cy="14" rx="7" ry="9" fill="#f28b9b" ${INK}/><ellipse cx="16" cy="10" rx="7" ry="9" fill="#ffd95e" ${INK}/><ellipse cx="25" cy="16" rx="7" ry="9" fill="#8fc1b5" ${INK}/></g>
       <rect x="12" y="56" width="8" height="8" rx="2" fill="#a46d47" ${INK}/>`},
  ],
});
