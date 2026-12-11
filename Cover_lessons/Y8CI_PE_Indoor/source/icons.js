// Line-art sport icons as SVG strings, for colouring sheets (black lines, white fill)
// and for slides (pass o.stroke / o.fill for colour). All icons are centred on (cx, cy), size r.
const f = n => +n.toFixed(2);
const P = (cx, cy, r, deg) => [f(cx + r * Math.cos(deg * Math.PI / 180)), f(cy + r * Math.sin(deg * Math.PI / 180))];
let uid = 0;
function st(o = {}, filled = true) {
  const s = o.stroke || '#111', w = o.w || 3;
  return `fill="${filled ? (o.fill || '#fff') : 'none'}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
}
const pt = a => a.join(' ');

function basketball(cx, cy, r, o = {}) {
  const k = 0.6, y = Math.sqrt(1 - k * k);
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" ${st(o)}/>
<path d="M${cx} ${cy - r}V${cy + r}M${cx - r} ${cy}H${cx + r}M${f(cx - k * r)} ${f(cy - y * r)}Q${f(cx - 0.1 * r)} ${cy} ${f(cx - k * r)} ${f(cy + y * r)}M${f(cx + k * r)} ${f(cy - y * r)}Q${f(cx + 0.1 * r)} ${cy} ${f(cx + k * r)} ${f(cy + y * r)}" ${st(o, false)}/></g>`;
}

function football(cx, cy, r, o = {}, rot = -90) {
  const p = 0.37 * r, s = 0.7 * r;
  const pent = [0, 1, 2, 3, 4].map(i => P(cx, cy, p, rot + i * 72));
  let lines = '', patches = '';
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72, A = P(cx, cy, p, a), W = P(cx, cy, s, a), L = P(cx, cy, r, a - 27), R = P(cx, cy, r, a + 27);
    lines += `M${pt(A)}L${pt(W)}`;
    patches += `<path d="M${pt(L)}L${pt(W)}L${pt(R)}A${r} ${r} 0 0 0 ${pt(L)}Z" ${st({ ...o, fill: o.fill2 || o.fill })}/>`;
  }
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" ${st(o)}/>${patches}
<path d="M${pent.map(pt).join('L')}Z" ${st({ ...o, fill: o.fill2 || o.fill })}/><path d="${lines}" ${st(o, false)}/></g>`;
}

function tennis(cx, cy, r, o = {}) {
  const a1 = P(cx, cy, r, -128), a2 = P(cx, cy, r, 128), b1 = P(cx, cy, r, -52), b2 = P(cx, cy, r, 52);
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" ${st(o)}/>
<path d="M${pt(a1)}Q${f(cx + 0.22 * r)} ${cy} ${pt(a2)}M${pt(b1)}Q${f(cx - 0.22 * r)} ${cy} ${pt(b2)}" ${st(o, false)}/></g>`;
}

function volleyball(cx, cy, r, o = {}) {
  // three main seams curving out from the centre, and two parallel seams in each panel
  const C = [cx, cy], q = 0.6, qa = 55;
  const B = (Q, E, t) => [0, 1].map(k => f((1 - t) ** 2 * C[k] + 2 * (1 - t) * t * Q[k] + t * t * E[k]));
  const seams = [0, 1, 2].map(i => { const a = -90 + i * 120; return { a, Q: P(cx, cy, q * r, a + qa), E: P(cx, cy, r, a) }; });
  let d = '';
  seams.forEach((s, i) => {
    d += `M${cx} ${cy}Q${pt(s.Q)} ${pt(s.E)}`;
    const n = seams[(i + 1) % 3];
    for (const [t, da] of [[0.35, 45], [0.7, 85]]) {
      const S = B(n.Q, n.E, t), E2 = P(cx, cy, r, s.a + da), Q2 = P(cx, cy, q * r + (1 - q) * r * t * 0.9, s.a + da + qa * (1 - t * 0.6));
      d += `M${pt(S)}Q${pt(Q2)} ${pt(E2)}`;
    }
  });
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" ${st(o)}/><path d="${d}" ${st(o, false)}/></g>`;
}

// Shuttlecock pointing along `deg` (0 = feathers up), total length L
function shuttlecock(cx, cy, L, deg = 0, o = {}) {
  const a = 0.13 * L, yb = 0.24 * L, top = -0.5 * L, wt = 0.33 * L;
  const n = 6, xs = [...Array(n + 1)].map((_, i) => -wt + (2 * wt * i) / n);
  let scallop = `M${f(-wt)} ${f(top)}`;
  for (let i = 0; i < n; i++) scallop += `Q${f((xs[i] + xs[i + 1]) / 2)} ${f(top - 0.07 * L)} ${f(xs[i + 1])} ${f(top)}`;
  const skirt = `M${f(-a * 0.85)} ${f(yb)}L${f(-wt)} ${f(top)}${scallop.slice(scallop.indexOf('Q'))}L${f(a * 0.85)} ${f(yb)}Z`;
  let feathers = '';
  for (let i = 1; i < n; i++) feathers += `M${f(-a * 0.85 + (1.7 * a * i) / n)} ${f(yb)}L${f(xs[i])} ${f(top)}`;
  const yband = -0.08 * L, wb = a * 0.85 + (wt - a * 0.85) * ((yb - yband) / (yb - top));
  const band = `M${f(-wb)} ${f(yband)}L${f(wb)} ${f(yband)}M${f(-wb - 0.012 * L)} ${f(yband - 0.05 * L)}L${f(wb + 0.012 * L)} ${f(yband - 0.05 * L)}`;
  return `<g transform="translate(${cx} ${cy}) rotate(${deg})"><path d="${skirt}" ${st(o)}/><path d="${feathers}${band}" ${st(o, false)}/>
<rect x="${f(-a)}" y="${f(yb - 0.06 * L)}" width="${f(2 * a)}" height="${f(0.07 * L)}" rx="${f(0.02 * L)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<path d="M${f(-a)} ${f(yb + 0.01 * L)}A${f(a)} ${f(a)} 0 0 0 ${f(a)} ${f(yb + 0.01 * L)}Z" ${st({ ...o, fill: o.fill2 || o.fill })}/></g>`;
}

function stopwatch(cx, cy, r, o = {}) {
  let ticks = '';
  for (let i = 0; i < 12; i++) { const A = P(cx, cy, 0.8 * r, i * 30), B = P(cx, cy, (i % 3 ? 0.7 : 0.62) * r, i * 30); ticks += `M${pt(A)}L${pt(B)}`; }
  const H = P(cx, cy, 0.55 * r, -90), M = P(cx, cy, 0.45 * r, -30), btn = P(cx, cy, r * 1.02, -45);
  return `<g><rect x="${f(cx - 0.14 * r)}" y="${f(cy - 1.32 * r)}" width="${f(0.28 * r)}" height="${f(0.36 * r)}" rx="${f(0.05 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<rect x="${f(cx - 0.26 * r)}" y="${f(cy - 1.42 * r)}" width="${f(0.52 * r)}" height="${f(0.16 * r)}" rx="${f(0.06 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<g transform="rotate(45 ${btn[0]} ${btn[1]})"><rect x="${f(btn[0] - 0.1 * r)}" y="${f(btn[1] - 0.16 * r)}" width="${f(0.2 * r)}" height="${f(0.22 * r)}" rx="${f(0.04 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/></g>
<circle cx="${cx}" cy="${cy}" r="${r}" ${st({ ...o, fill: o.fill2 || o.fill })}/><circle cx="${cx}" cy="${cy}" r="${f(0.86 * r)}" ${st({ ...o, fill: o.face || '#fff' })}/>
<path d="${ticks}M${cx} ${cy}L${pt(H)}M${cx} ${cy}L${pt(M)}" ${st(o, false)}/><circle cx="${cx}" cy="${cy}" r="${f(0.06 * r)}" ${st({ ...o, fill: o.stroke || '#111' })}/></g>`;
}

function star(cx, cy, R, o = {}, ri = 0.45) {
  const pts = [...Array(10)].map((_, i) => P(cx, cy, i % 2 ? R * ri : R, -90 + i * 36));
  return `<path d="M${pts.map(pt).join('L')}Z" ${st(o)}/>`;
}

function medal(cx, cy, r, o = {}) {
  const t = cy - 2.0 * r, oR = { ...o, fill: o.ribbon || o.fill };
  return `<g><path d="M${f(cx + 0.15 * r)} ${f(t)}L${f(cx + 0.62 * r)} ${f(t)}L${f(cx + 0.18 * r)} ${f(cy - 0.7 * r)}L${f(cx - 0.22 * r)} ${f(cy - 0.82 * r)}Z" ${st(oR)}/>
<path d="M${f(cx - 0.62 * r)} ${f(t)}L${f(cx - 0.15 * r)} ${f(t)}L${f(cx + 0.22 * r)} ${f(cy - 0.82 * r)}L${f(cx - 0.18 * r)} ${f(cy - 0.7 * r)}Z" ${st(oR)}/>
<circle cx="${cx}" cy="${cy}" r="${r}" ${st(o)}/><circle cx="${cx}" cy="${cy}" r="${f(0.74 * r)}" ${st(o)}/>${star(cx, cy + 0.04 * r, 0.48 * r, { ...o, fill: o.fill2 || o.fill })}</g>`;
}

function trophy(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r);
  const cup = `M${X(-0.6)} ${Y(-1)}L${X(0.6)} ${Y(-1)}C${X(0.6)} ${Y(-0.15)} ${X(0.3)} ${Y(0.12)} ${X(0.12)} ${Y(0.2)}L${X(0.12)} ${Y(0.48)}L${X(0.34)} ${Y(0.6)}L${X(-0.34)} ${Y(0.6)}L${X(-0.12)} ${Y(0.48)}L${X(-0.12)} ${Y(0.2)}C${X(-0.3)} ${Y(0.12)} ${X(-0.6)} ${Y(-0.15)} ${X(-0.6)} ${Y(-1)}Z`;
  const handles = `M${X(-0.58)} ${Y(-0.82)}C${X(-1.08)} ${Y(-0.86)} ${X(-1.02)} ${Y(-0.12)} ${X(-0.3)} ${Y(-0.05)}M${X(0.58)} ${Y(-0.82)}C${X(1.08)} ${Y(-0.86)} ${X(1.02)} ${Y(-0.12)} ${X(0.3)} ${Y(-0.05)}`;
  return `<g><path d="${handles}" ${st({ ...o, w: (o.w || 3) * 2.4 }, false)}/><path d="${handles}" ${st({ ...o, stroke: o.fill || '#fff', w: (o.w || 3) * 0.9 }, false)}/>
<path d="${cup}" ${st(o)}/><rect x="${X(-0.5)}" y="${Y(0.6)}" width="${f(r)}" height="${f(0.36 * r)}" rx="${f(0.05 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<rect x="${X(-0.3)}" y="${Y(0.68)}" width="${f(0.6 * r)}" height="${f(0.2 * r)}" ${st(o)}/>${star(cx, cy - 0.52 * r, 0.26 * r, { ...o, fill: o.fill2 || o.fill })}</g>`;
}

function heart(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r);
  return `<g><path d="M${X(0)} ${Y(0.9)}C${X(-1.15)} ${Y(0.05)} ${X(-0.95)} ${Y(-1.0)} ${X(0)} ${Y(-0.45)}C${X(0.95)} ${Y(-1.0)} ${X(1.15)} ${Y(0.05)} ${X(0)} ${Y(0.9)}Z" ${st(o)}/>
<path d="M${X(-0.72)} ${Y(-0.02)}L${X(-0.32)} ${Y(-0.02)}L${X(-0.18)} ${Y(-0.38)}L${X(0.02)} ${Y(0.32)}L${X(0.18)} ${Y(-0.02)}L${X(0.72)} ${Y(-0.02)}" ${st({ ...o, stroke: o.line || o.stroke }, false)}/></g>`;
}

function whistle(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r);
  return `<g><circle cx="${X(-1.05)}" cy="${Y(-0.55)}" r="${f(0.22 * r)}" ${st(o, false)}/>
<path d="M${X(-0.55)} ${Y(-0.62)}L${X(1.25)} ${Y(-0.62)}L${X(1.25)} ${Y(-0.1)}L${X(0.55)} ${Y(-0.1)}A${r} ${r} 0 1 1 ${X(-0.55)} ${Y(-0.62)}Z" ${st(o)}/>
<circle cx="${X(-0.05)}" cy="${Y(0.2)}" r="${f(0.42 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/><path d="M${X(0.25)} ${Y(-0.62)}L${X(0.25)} ${Y(-0.35)}L${X(0.6)} ${Y(-0.35)}" ${st(o, false)}/></g>`;
}

function dumbbell(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r), rr = (x, y, w, h, oo) => `<rect x="${X(x)}" y="${Y(y)}" width="${f(w * r)}" height="${f(h * r)}" rx="${f(0.08 * r)}" ${st(oo)}/>`;
  const o2 = { ...o, fill: o.fill2 || o.fill };
  return `<g>${rr(-0.7, -0.09, 1.4, 0.18, o)}${rr(-1.15, -0.32, 0.18, 0.64, o)}${rr(-0.95, -0.55, 0.26, 1.1, o2)}${rr(0.69, -0.55, 0.26, 1.1, o2)}${rr(0.97, -0.32, 0.18, 0.64, o)}</g>`;
}

function bottle(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r);
  return `<g><rect x="${X(-0.22)}" y="${Y(-1.2)}" width="${f(0.44 * r)}" height="${f(0.28 * r)}" rx="${f(0.06 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<path d="M${X(-0.18)} ${Y(-0.92)}L${X(0.18)} ${Y(-0.92)}L${X(0.18)} ${Y(-0.8)}C${X(0.45)} ${Y(-0.7)} ${X(0.45)} ${Y(-0.55)} ${X(0.45)} ${Y(-0.45)}L${X(0.45)} ${Y(1.05)}Q${X(0.45)} ${Y(1.2)} ${X(0.3)} ${Y(1.2)}L${X(-0.3)} ${Y(1.2)}Q${X(-0.45)} ${Y(1.2)} ${X(-0.45)} ${Y(1.05)}L${X(-0.45)} ${Y(-0.45)}C${X(-0.45)} ${Y(-0.55)} ${X(-0.45)} ${Y(-0.7)} ${X(-0.18)} ${Y(-0.8)}Z" ${st(o)}/>
<rect x="${X(-0.45)}" y="${Y(-0.1)}" width="${f(0.9 * r)}" height="${f(0.5 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/><path d="M${X(-0.25)} ${Y(0.6)}L${X(-0.25)} ${Y(0.95)}" ${st(o, false)}/></g>`;
}

function bat(cx, cy, r, o = {}, deg = -30) {
  return `<g transform="rotate(${deg} ${cx} ${cy})"><rect x="${f(cx - 0.17 * r)}" y="${f(cy + 0.55 * r)}" width="${f(0.34 * r)}" height="${f(0.85 * r)}" rx="${f(0.12 * r)}" ${st({ ...o, fill: o.fill2 || o.fill })}/>
<circle cx="${cx}" cy="${f(cy - 0.15 * r)}" r="${f(0.8 * r)}" ${st(o)}/></g><circle cx="${f(cx + 0.95 * r)}" cy="${f(cy - 0.95 * r)}" r="${f(0.2 * r)}" ${st({ ...o, fill: '#fff' })}/>`;
}

function trainer(cx, cy, r, o = {}) {
  const X = x => f(cx + x * r), Y = y => f(cy + y * r);
  const upper = `M${X(-1.1)} ${Y(0.3)}L${X(-1.05)} ${Y(-0.45)}Q${X(-0.8)} ${Y(-0.35)} ${X(-0.55)} ${Y(-0.5)}L${X(-0.25)} ${Y(-0.15)}Q${X(0.4)} ${Y(-0.05)} ${X(0.85)} ${Y(0.05)}Q${X(1.2)} ${Y(0.15)} ${X(1.15)} ${Y(0.38)}Z`;
  const sole = `M${X(-1.12)} ${Y(0.3)}L${X(1.15)} ${Y(0.38)}Q${X(1.2)} ${Y(0.55)} ${X(1.0)} ${Y(0.58)}L${X(-1.05)} ${Y(0.55)}Q${X(-1.15)} ${Y(0.5)} ${X(-1.12)} ${Y(0.3)}Z`;
  const laces = `M${X(-0.42)} ${Y(-0.3)}L${X(-0.2)} ${Y(-0.45)}M${X(-0.3)} ${Y(-0.18)}L${X(-0.06)} ${Y(-0.33)}M${X(-0.16)} ${Y(-0.08)}L${X(0.08)} ${Y(-0.22)}M${X(-0.6)} ${Y(0.12)}Q${X(0.0)} ${Y(-0.05)} ${X(0.5)} ${Y(0.25)}`;
  return `<g><path d="${upper}" ${st(o)}/><path d="${sole}" ${st({ ...o, fill: o.fill2 || o.fill })}/><path d="${laces}" ${st(o, false)}/></g>`;
}

const ICONS = { basketball, football, tennis, volleyball, stopwatch, medal, trophy, heart, whistle, dumbbell, bottle, bat, trainer };
module.exports = { P, f, st, basketball, football, tennis, volleyball, shuttlecock, stopwatch, star, medal, trophy, heart, whistle, dumbbell, bottle, bat, trainer, ICONS };
