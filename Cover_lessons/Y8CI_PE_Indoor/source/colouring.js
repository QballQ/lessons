// The four colouring designs as SVG strings (black line art on white).
const I = require('./icons.js');
const { P, f, st } = I;
const pt = a => a.join(' ');
const W = 3; // line weight in viewBox units

// 1. Sports mandala (1000 x 1000)
function mandala() {
  const c = 500, C = (r, o = {}) => `<circle cx="${c}" cy="${c}" r="${r}" ${st({ w: W, ...o })}/>`;
  let s = C(490) + C(452);
  for (let i = 0; i < 36; i++) { const [x, y] = P(c, c, 471, i * 10 + 5); s += `<circle cx="${x}" cy="${y}" r="12" ${st({ w: W })}/>`; }
  for (let i = 0; i < 36; i++) { const [x1, y1] = P(c, c, 452, i * 10), [x2, y2] = P(c, c, 490, i * 10); s += `<path d="M${x1} ${y1}L${x2} ${y2}" ${st({ w: W }, false)}/>`; }
  // ring 4: shuttlecocks pointing out, with balls between
  s += C(330);
  for (let i = 0; i < 10; i++) {
    const a = -90 + i * 36, [x, y] = P(c, c, 392, a);
    s += I.shuttlecock(x, y, 118, a + 90, { w: W });
    const [bx, by] = P(c, c, 398, a + 18);
    s += i % 2 ? I.tennis(bx, by, 34, { w: W }) : I.volleyball(bx, by, 34, { w: W });
    const [sx, sy] = P(c, c, 346, a + 18); s += I.star(sx, sy, 11, { w: 2.5 });
  }
  // ring 3: pointed petals with an inner petal
  s += C(252);
  for (let i = 0; i < 20; i++) {
    const a = -90 + i * 18, L = P(c, c, 252, a - 9), R = P(c, c, 252, a + 9), T = P(c, c, 328, a), cl = P(c, c, 300, a - 9), cr = P(c, c, 300, a + 9);
    s += `<path d="M${pt(L)}Q${pt(cl)} ${pt(T)}Q${pt(cr)} ${pt(R)}" ${st({ w: W })}/>`;
    const L2 = P(c, c, 262, a - 5), R2 = P(c, c, 262, a + 5), T2 = P(c, c, 308, a), cl2 = P(c, c, 288, a - 5), cr2 = P(c, c, 288, a + 5);
    s += `<path d="M${pt(L2)}Q${pt(cl2)} ${pt(T2)}Q${pt(cr2)} ${pt(R2)}Z" ${st({ w: 2.5 })}/>`;
  }
  // ring 2: basketballs and stars
  s += C(252, { fill: 'none' }) + C(170);
  for (let i = 0; i < 10; i++) {
    const a = -90 + i * 36, [x, y] = P(c, c, 211, a); s += I.basketball(x, y, 31, { w: W });
    const [sx, sy] = P(c, c, 211, a + 18); s += I.star(sx, sy, 17, { w: 2.5 });
  }
  // ring 1: round petals
  for (let i = 0; i < 10; i++) {
    const a = -90 + i * 36 + 18, L = P(c, c, 84, a - 16), R = P(c, c, 84, a + 16), c1 = P(c, c, 170, a - 22), c2 = P(c, c, 170, a + 22);
    s += `<path d="M${pt(L)}C${pt(c1)} ${pt(c2)} ${pt(R)}" ${st({ w: W })}/>`;
    const L2 = P(c, c, 92, a - 8), R2 = P(c, c, 92, a + 8), d1 = P(c, c, 140, a - 12), d2 = P(c, c, 140, a + 12);
    s += `<path d="M${pt(L2)}C${pt(d1)} ${pt(d2)} ${pt(R2)}" ${st({ w: 2.5 })}/>`;
    const [dx, dy] = P(c, c, 150, a + 18); s += `<circle cx="${dx}" cy="${dy}" r="7" ${st({ w: 2.5 })}/>`;
  }
  s += C(84) + I.football(c, c, 70, { w: W });
  return `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

// 2. Sports honeycomb (1000 x 1250)
function honeycomb() {
  const Wd = 1000, H = 1250, R = 80, w = Math.sqrt(3) * R, vy = 1.5 * R;
  const icons = ['basketball', 'football', 'tennis', 'volleyball', 'stopwatch', 'heart', 'medal', 'whistle', 'trophy', 'dumbbell', 'bottle', 'bat', 'trainer', 'shuttle'];
  const hex = (cx, cy, r) => [...Array(6)].map((_, i) => P(cx, cy, r, -90 + i * 60));
  const hexPath = (cx, cy, r) => 'M' + hex(cx, cy, r).map(pt).join('L') + 'Z';
  let defs = '', body = '', k = 0, n = 0;
  for (let row = -1; row <= Math.ceil(H / vy) + 1; row++) {
    for (let col = -1; col <= Math.ceil(Wd / w) + 1; col++) {
      const cx = f(col * w + (row % 2 ? w / 2 : 0) + 12), cy = f(row * vy + 40);
      body += `<path d="${hexPath(cx, cy, R)}" ${st({ w: W })}/>`;
      const kind = ((col * 2 + row) % 3 + 3) % 3;
      if (kind === 0) {
        const name = icons[k++ % icons.length], o = { w: 2.8 };
        if (name === 'shuttle') body += I.shuttlecock(cx, cy + 2, 90, 0, o);
        else if (name === 'medal') body += I.medal(cx, cy + 16, 30, o);
        else if (['whistle', 'dumbbell', 'trainer'].includes(name)) body += I[name](cx + (name === 'whistle' ? 5 : 0), cy + (name === 'whistle' ? 5 : 0), name === 'whistle' ? 30 : 40, o);
        else if (['bottle', 'trophy', 'stopwatch'].includes(name)) body += I[name](cx, cy + 5, name === 'stopwatch' ? 34 : 42, o);
        else if (name === 'bat') body += I.bat(cx - 4, cy + 4, 34, o);
        else body += I[name](cx, cy, 44, o);
      } else {
        const p = n++ % 5;
        if (p === 0) body += `<path d="${hexPath(cx, cy, R * 0.66)}${hexPath(cx, cy, R * 0.34)}" ${st({ w: 2.5 }, false)}/>`;
        else if (p === 1) { let d = ''; hex(cx, cy, R).forEach(v => { d += `M${cx} ${cy}L${pt(v)}`; }); body += `<path d="${d}" ${st({ w: 2.5 }, false)}/><circle cx="${cx}" cy="${cy}" r="${R * 0.28}" ${st({ w: 2.5 })}/>`; }
        else if (p === 2) { for (let i = 0; i < 6; i++) { const a = -90 + i * 60, [x, y] = P(cx, cy, R * 0.42, a); body += `<ellipse cx="${x}" cy="${y}" rx="${R * 0.3}" ry="${R * 0.14}" transform="rotate(${a} ${x} ${y})" ${st({ w: 2.5 })}/>`; } body += `<circle cx="${cx}" cy="${cy}" r="${R * 0.16}" ${st({ w: 2.5 })}/>`; }
        else if (p === 3) { const id = 'hc' + row + '_' + col; defs += `<clipPath id="${id}"><path d="${hexPath(cx, cy, R)}"/></clipPath>`; let d = ''; for (let i = -6; i <= 6; i++) { const o = i * R * 0.24; d += `M${f(cx - R + o)} ${f(cy - R - 20)}L${f(cx + R + o)} ${f(cy + R + 20)}`; } body += `<path d="${d}" clip-path="url(#${id})" ${st({ w: 2.5 }, false)}/>`; }
        else { body += `<circle cx="${cx}" cy="${cy}" r="${R * 0.55}" ${st({ w: 2.5 })}/><circle cx="${cx}" cy="${cy}" r="${R * 0.38}" ${st({ w: 2.5 })}/>`; for (let i = 0; i < 6; i++) { const [x, y] = P(cx, cy, R * 0.72, -60 + i * 60); body += `<circle cx="${x}" cy="${y}" r="${R * 0.09}" ${st({ w: 2.5 })}/>`; } body += I.star(cx, cy, R * 0.25, { w: 2.5 }); }
      }
    }
  }
  return `<svg viewBox="0 0 ${Wd} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}<clipPath id="hcpage"><rect x="0" y="0" width="${Wd}" height="${H}" rx="24"/></clipPath></defs>
<g clip-path="url(#hcpage)">${body}</g><rect x="1.5" y="1.5" width="${Wd - 3}" height="${H - 3}" rx="24" ${st({ w: W }, false)}/></svg>`;
}

// 3. Lettering: BREATHE / FOCUS / PLAY (1000 x 1250). Fonts: Lilita One, Noto Sans SC 900.
function lettering() {
  const word = (t, y, size, ls = 4) => {
    const common = `x="500" y="${y}" text-anchor="middle" font-family="'Lilita One'" font-size="${size}" letter-spacing="${ls}"`;
    return `<text ${common} transform="translate(9 9)" fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round">${t}</text>
<text ${common} fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round">${t}</text>`;
  };
  const row = (y, names) => names.map((n, i) => {
    const x = 140 + i * 180;
    if (n === 'shuttle') return I.shuttlecock(x, y, 100, 20, { w: W });
    if (n === 'star') return I.star(x, y, 34, { w: W });
    if (n === 'medal') return I.medal(x, y + 22, 36, { w: W });
    return I[n](x, y, ['whistle'].includes(n) ? 34 : 44, { w: W });
  }).join('');
  let s = '';
  // small border of dots and stars
  for (let i = 0; i < 18; i++) { const x = 40 + i * (920 / 17); s += i % 2 ? I.star(x, 30, 12, { w: 2.5 }) : `<circle cx="${f(x)}" cy="30" r="9" ${st({ w: 2.5 })}/>`; s += i % 2 ? `<circle cx="${f(x)}" cy="1220" r="9" ${st({ w: 2.5 })}/>` : I.star(x, 1220, 12, { w: 2.5 }); }
  s += word('BREATHE', 250, 196);
  s += row(375, ['basketball', 'star', 'stopwatch', 'star', 'volleyball']);
  s += word('FOCUS', 610, 222, 8);
  s += row(735, ['tennis', 'shuttle', 'heart', 'shuttle', 'football']);
  s += word('PLAY', 990, 250, 10);
  s += `<text x="500" y="1150" text-anchor="middle" font-family="'Noto Sans SC'" font-weight="900" font-size="92" letter-spacing="6" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round" paint-order="stroke">呼吸 · 专注 · 运动</text>`;
  return `<svg viewBox="0 0 1000 1250" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

// 4. Design your team kit (1000 x 900)
function kit() {
  const shirt = (x, y, k) => {
    const X = v => f(x + v * k), Y = v => f(y + v * k);
    const body = `M${X(120)} ${Y(30)}Q${X(200)} ${Y(95)} ${X(280)} ${Y(30)}L${X(355)} ${Y(58)}L${X(400)} ${Y(165)}L${X(338)} ${Y(190)}L${X(318)} ${Y(150)}L${X(318)} ${Y(390)}Q${X(200)} ${Y(402)} ${X(82)} ${Y(390)}L${X(82)} ${Y(150)}L${X(62)} ${Y(190)}L${X(0)} ${Y(165)}L${X(45)} ${Y(58)}Z`;
    const collar = `M${X(120)} ${Y(30)}Q${X(200)} ${Y(112)} ${X(280)} ${Y(30)}`;
    const sleeves = `M${X(26)} ${Y(118)}L${X(80)} ${Y(140)}M${X(374)} ${Y(118)}L${X(320)} ${Y(140)}`;
    return `<path d="${body}" ${st({ w: W })}/><path d="${collar}${sleeves}" ${st({ w: W }, false)}/>`;
  };
  const shorts = (x, y, k) => {
    const X = v => f(x + v * k), Y = v => f(y + v * k);
    return `<path d="M${X(20)} ${Y(0)}L${X(280)} ${Y(0)}L${X(300)} ${Y(210)}L${X(170)} ${Y(222)}L${X(150)} ${Y(95)}L${X(130)} ${Y(222)}L${X(0)} ${Y(210)}Z" ${st({ w: W })}/><path d="M${X(17)} ${Y(30)}L${X(283)} ${Y(30)}" ${st({ w: W }, false)}/>`;
  };
  const sock = (x, y, k, flip) => {
    const X = v => f(x + (flip ? -v : v) * k), Y = v => f(y + v * k);
    return `<path d="M${X(0)} ${Y(0)}L${X(70)} ${Y(0)}L${X(70)} ${Y(170)}Q${X(72)} ${Y(190)} ${X(95)} ${Y(198)}L${X(140)} ${Y(212)}Q${X(160)} ${Y(222)} ${X(150)} ${Y(245)}Q${X(142)} ${Y(258)} ${X(120)} ${Y(256)}L${X(30)} ${Y(250)}Q${X(0)} ${Y(248)} ${X(0)} ${Y(220)}Z" ${st({ w: W })}/><path d="M${X(0)} ${Y(28)}L${X(70)} ${Y(28)}M${X(0)} ${Y(56)}L${X(70)} ${Y(56)}" ${st({ w: W }, false)}/>`;
  };
  const shield = (cx, cy, k) => {
    const X = v => f(cx + v * k), Y = v => f(cy + v * k);
    return `<path d="M${X(0)} ${Y(-130)}Q${X(70)} ${Y(-100)} ${X(120)} ${Y(-112)}L${X(120)} ${Y(10)}Q${X(115)} ${Y(100)} ${X(0)} ${Y(150)}Q${X(-115)} ${Y(100)} ${X(-120)} ${Y(10)}L${X(-120)} ${Y(-112)}Q${X(-70)} ${Y(-100)} ${X(0)} ${Y(-130)}Z" ${st({ w: W })}/>`;
  };
  const banner = (x, y, w, h) => {
    const t = 46, d = 26;
    return `<path d="M${x - t} ${y + d}L${x + 18} ${y + d}L${x + 18} ${y + h + d}L${x - t} ${y + h + d}L${x - t + 24} ${y + d + h / 2}Z" ${st({ w: W })}/>
<path d="M${x + w + t} ${y + d}L${x + w - 18} ${y + d}L${x + w - 18} ${y + h + d}L${x + w + t} ${y + h + d}L${x + w + t - 24} ${y + d + h / 2}Z" ${st({ w: W })}/>
<path d="M${x + 18} ${y + h + d}L${x} ${y + h}M${x + w - 18} ${y + h + d}L${x + w} ${y + h}" ${st({ w: W }, false)}/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" ${st({ w: W })}/>`;
  };
  const label = (x, y, en, zh) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Nunito','Noto Sans SC'" font-size="24" fill="#4D658F"><tspan font-weight="800">${en}</tspan> <tspan font-family="'Noto Sans SC'">${zh}</tspan></text>`;
  let s = shirt(40, 30, 1.32);
  s += label(304, 600, 'Shirt', '球衣');
  s += shorts(650, 40, 0.95) + label(792, 290, 'Shorts', '短裤');
  s += sock(760, 330, 0.78, true) + sock(830, 330, 0.78, false) + label(795, 560, 'Socks', '袜子');
  s += shield(795, 730, 0.95) + label(795, 890, 'Badge', '队徽');
  s += banner(90, 660, 430, 110) + label(304, 845, 'Team name', '队名');
  s += `<path d="M${f(40 + 200 * 1.32 + 72)} ${f(30 + 150 * 1.32)}m-32 0a32 32 0 1 0 64 0a32 32 0 1 0 -64 0" ${st({ w: 2.5 }, false)} stroke-dasharray="7 7"/>`;
  return `<svg viewBox="0 0 1000 910" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

module.exports = { mandala, honeycomb, lettering, kit };
