/* Build the printable revision activities (card sorts, tarsia puzzles, dominoes, loop cards, sequencing strips,
   graph matching, individual check sheets) and the teacher guide with answers.

   Usage: node build_activities.js [revision_activities/test_1_activities.json] [--report]
   Output: ../00_Revision/<id>/English/*.pdf, ../00_Revision/<id>/Chinese_support/*_CN.pdf and
           ../00_Revision/<id>/00_Teacher_Guide_and_Answers.pdf
   Needs:  playwright with Chromium (pages are written as HTML and printed to A4 PDF), Carlito and a Chinese font.
   Everything prints in greyscale on A4. Shuffles are seeded by the activity code, so a rebuild gives the same sheets.
   Chinese comes from glossary_cn.json (draft, needs a native-speaker check); --report lists every Chinese gloss used. */
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname, ROOT = path.join(HERE, '..');
const args = process.argv.slice(2);
const SRC = path.resolve(HERE, args.find(a => !a.startsWith('--')) || 'revision_activities/test_1_activities.json');
const REPORT = args.includes('--report');
const data = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const OUT = path.join(ROOT, '00_Revision', data.id);

// ---------- Chinese glosses
const glossary = JSON.parse(fs.readFileSync(path.join(HERE, 'glossary_cn.json'), 'utf8'));
const CN = new Map();
for (const [block, terms] of Object.entries(glossary)) {
  if (typeof terms !== 'object') continue;
  for (const [en, cn] of Object.entries(terms)) if (!CN.has(en.toLowerCase())) CN.set(en.toLowerCase(), cn);
}
// words that mean something else outside their own topic, so they are never glossed inside a sentence
const STOP = new Set(['group', 'period', 'model', 'range', 'mean', 'mode', 'normal', 'balance', 'balanced', 'slide', 'focus', 'stage', 'light', 'sample', 'data',
  'specific', 'random', 'estimate', 'response', 'drug', 'product', 'variety', 'profit', 'second', 'row', 'column', 'ratio', 'symbol', 'seed', 'pest', 'weed', 'theory',
  'flow', 'float', 'sink', 'feature', 'charge', 'element', 'cell', 'identical', 'selection', 'breeding', 'native', 'environmental', 'continuous', 'discontinuous',
  'abiotic', 'biotic', 'inherit', 'inherited', 'adapted', 'accuracy', 'precision', 'volume', 'mass', 'length', 'pea', 'prefix', 'direction', 'magnitude', 'electricity',
  'heating', 'sound', 'distribution', 'concentration', 'conclusion', 'valid', 'bias', 'yield', 'dose', 'medicine', 'gland', 'nerve', 'brain', 'virus', 'bacteria', 'symptom']);
const TERMS = [...CN.keys()].filter(t => t.length > 2).sort((a, b) => b.length - a.length);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const T = x => (typeof x === 'string' ? { en: x } : x);
const report = [];

/** Chinese for a card. mode 'exact': only when the whole text is a glossary term. mode 'embed': also the key words inside a sentence. */
function gloss(x, mode, act) {
  const t = T(x);
  if (t.cn !== undefined) return t.cn;
  const fixed = (act && act.cn_cards && act.cn_cards[t.en] !== undefined) ? act.cn_cards[t.en] : (data.cn_cards || {})[t.en];   // a whole card written out by hand
  if (fixed !== undefined) return fixed;
  const local = (act && act.cn_map) || {};
  const key = t.en.toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/[.?!]$/, '').trim();
  for (const k of [key, key.replace(/s$/, ''), key.replace(/es$/, '')]) {
    if (local[k]) return local[k];
    if (CN.has(k)) return CN.get(k);
  }
  if (mode === 'exact') return '';
  const lower = t.en.toLowerCase(); const used = []; const out = [];
  for (const term of TERMS) {
    if (out.length >= 3) break;
    if (STOP.has(term) && !local[term]) continue;
    const m = new RegExp(`(^|[^a-z])(${escRe(term)})(s|es|d|ed)?(?![a-z])`).exec(lower);
    if (!m) continue;
    const start = m.index + m[1].length, end = start + m[2].length;
    if (used.some(([a, b]) => start < b && end > a)) continue;
    used.push([start, end]); out.push([start, `${t.en.slice(start, end)} ${local[term] || CN.get(term)}`]);
  }
  return out.sort((a, b) => a[0] - b[0]).map(o => o[1]).join(' · ');
}
const note = (act, en, cn) => { report.push(`${act.code}\t${en}\t${cn || '-'}`); return cn; };

// ---------- helpers
const pdfPages = f => { try { return Number(/Pages:\s+(\d+)/.exec(require('child_process').execSync(`pdfinfo "${f}"`).toString())[1]); } catch (e) { return ''; } };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function rng(seedStr) {   // mulberry32, seeded from a string
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const isCJK = ch => /[⺀-鿿＀-￯]/.test(ch);
const textW = (s, fs) => [...s].reduce((w, ch) => w + (isCJK(ch) ? 1.0 : (/[A-Z0-9m÷=+]/.test(ch) ? 0.56 : (/[ilj.,:;' ]/.test(ch) ? 0.26 : 0.47))) * fs, 0);   // estimated width, same unit as fs

const CSS = `
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
html, body { margin: 0; padding: 0 }
body { font-family: Carlito, 'Liberation Sans', Arial, 'WenQuanYi Zen Hei', sans-serif; color: #111; font-size: 11pt; -webkit-print-color-adjust: exact; print-color-adjust: exact }
.cn { font-family: Carlito, 'WenQuanYi Zen Hei', sans-serif }
.page { width: 210mm; height: 297mm; padding: 8mm 10mm 0; position: relative; page-break-after: always; overflow: hidden }
.hdr { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 0.5mm solid #111; padding-bottom: 1.2mm }
.hdr .t { font-size: 14pt; font-weight: 700 } .hdr .code { display: inline-block; background: #111; color: #fff; padding: 0 2.2mm; border-radius: 1mm; margin-right: 2mm }
.hdr .r { font-size: 8.5pt; color: #444; text-align: right }
.how { font-size: 9.5pt; line-height: 1.25; color: #222; margin: 1.3mm 0 2.2mm; min-height: 8mm }
.how b { color: #111 }
.ftr { position: absolute; left: 10mm; right: 10mm; bottom: 4mm; font-size: 7.5pt; color: #555; display: flex; justify-content: space-between }
.grid { display: grid; border-left: 0.3mm dashed #444; border-top: 0.3mm dashed #444 }
.card { border-right: 0.3mm dashed #444; border-bottom: 0.3mm dashed #444; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2mm 3.5mm 3mm; line-height: 1.18 }
.card .tag { position: absolute; right: 1.2mm; bottom: 0.6mm; font-size: 6.5pt; color: #777 }
.card .g { font-size: 9.5pt; color: #333; margin-top: 1.2mm; line-height: 1.15 }
.card.head { background: #d9d9d9; font-weight: 700 }
.card.bold .e { font-weight: 700 }
.dom { flex-direction: row; padding: 0; align-items: stretch }
.dom .half { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2mm 2.5mm 3mm; position: relative }
.dom .half.l { border-right: 0.6mm solid #111; background: #ececec }
.dom .lab { position: absolute; left: 1.5mm; top: 0.8mm; font-size: 6.5pt; color: #666; text-transform: uppercase; letter-spacing: 0.2mm }
.dom .start { font-weight: 700; font-size: 15pt; letter-spacing: 0.5mm }
.strip { border: 0.3mm dashed #444; border-top: none; display: flex; align-items: center; padding: 0 4mm; position: relative }
.strip:first-child { border-top: 0.3mm dashed #444 }
.strip .let { flex: 0 0 9mm; height: 9mm; border: 0.5mm solid #111; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13pt; margin-right: 4mm }
.strip .g { font-size: 9.5pt; color: #333; margin-top: 0.8mm }
.extra { border: 0.5mm solid #111; padding: 3mm 4mm; margin-top: 5mm; font-size: 11.5pt; line-height: 1.3 }
.loop { align-items: stretch; justify-content: stretch; padding: 0; text-align: left }
.loop .have { flex: 0 0 44%; padding: 2.5mm 4mm 1.5mm; background: #ececec; border-bottom: 0.4mm solid #111; display: flex; flex-direction: column; justify-content: center }
.loop .who { flex: 1; padding: 1.5mm 4mm 3mm; display: flex; flex-direction: column; justify-content: center }
.loop .lab { font-size: 8pt; color: #555; text-transform: uppercase; letter-spacing: 0.3mm }
.loop .big { font-weight: 700; font-size: 15pt; line-height: 1.12 }
.loop .q { font-size: 12.5pt; line-height: 1.15 }
svg text { font-family: Carlito, 'Liberation Sans', Arial, 'WenQuanYi Zen Hei', sans-serif }
`;
const FLOW_CSS = `
@page { size: A4; margin: 11mm 12mm 13mm }
* { box-sizing: border-box }
body { font-family: Carlito, 'Liberation Sans', Arial, 'WenQuanYi Zen Hei', sans-serif; color: #111; font-size: 11pt; line-height: 1.3; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact }
h1 { font-size: 19pt; margin: 0 0 1mm } h2 { font-size: 14pt; margin: 6mm 0 2mm; border-bottom: 0.4mm solid #111; padding-bottom: 1mm; page-break-after: avoid } h3 { font-size: 11.5pt; margin: 4mm 0 1mm; page-break-after: avoid }
p { margin: 0 0 2mm } ul, ol { margin: 0 0 2mm; padding-left: 6mm } li { margin-bottom: 0.8mm }
table { border-collapse: collapse; width: 100%; margin: 1mm 0 3mm; font-size: 9.8pt } th, td { border: 0.25mm solid #555; padding: 1mm 1.6mm; vertical-align: top; text-align: left } th { background: #d9d9d9 }
tr { page-break-inside: avoid }
.sub { color: #444; font-size: 10.5pt; margin-bottom: 3mm } .small { font-size: 9.5pt; color: #333 }
.keep { page-break-inside: avoid } .newpage { page-break-before: always }
.code { display: inline-block; background: #111; color: #fff; padding: 0 2mm; border-radius: 1mm; font-weight: 700 }
/* check sheets */
.sheet-hdr { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 0.5mm solid #111; padding-bottom: 1.5mm; margin-bottom: 2mm }
.sheet-hdr .t { font-size: 16pt; font-weight: 700 } .sheet-hdr .f { font-size: 10pt } .sheet-hdr .f span { display: inline-block; border-bottom: 0.25mm solid #111; width: 38mm; margin: 0 3mm 0 1mm } .sheet-hdr .f span.s { width: 16mm }
.howto { font-size: 10pt; color: #222; margin-bottom: 2.5mm }
.kw { border: 0.3mm solid #555; background: #f1f1f1; padding: 1.5mm 2.5mm; font-size: 9.5pt; margin-bottom: 3mm; line-height: 1.45 }
.q { display: flex; margin-top: 2.6mm; page-break-inside: avoid } .q .n { flex: 0 0 8mm; font-weight: 700 } .q .b { flex: 1 } .q .m { flex: 0 0 9mm; text-align: right; font-weight: 700; font-size: 10pt }
.line { border-bottom: 0.25mm solid #777; height: 7.4mm }
.q table { font-size: 10.5pt; margin-top: 1.5mm } .q td { height: 8mm }
.total { text-align: right; font-weight: 700; margin-top: 3mm }
.rag td.c { width: 11mm; text-align: center; color: #666; font-size: 8.5pt } .rag td.s { width: 16mm; text-align: center }
`;

const page = (act, cn, inner, pn, pt, how) => `<div class="page">
<div class="hdr"><div class="t"><span class="code">${esc(act.code)}</span>${esc(act.title)}</div><div class="r">Year 9 Science · Test 1 revision${cn ? ' · <span class="cn">中文关键词</span>' : ''}<br>${esc(act.who)} · about ${act.min} minutes</div></div>
<div class="how"><b>What to do:</b> ${esc(how || act.how)}</div>
${inner}
<div class="ftr"><span>${esc(act.code)} ${esc(act.title)}${cn ? ' (CN)' : ''} · print single-sided, ${esc(act.copies)}</span><span>Sheet ${pn} of ${pt}</span></div></div>`;
const fsFor = (s, sizes = [[14, 16], [26, 14.5], [44, 13], [70, 11.8], [999, 10.6]]) => sizes.find(([n]) => [...s].length <= n)[1];
const cardHtml = (act, x, cls, tag, cn, mode = 'embed') => {
  const t = T(x); const g = cn ? note(act, t.en, gloss(t, mode, act)) : '';
  return `<div class="card ${cls}"><div class="e" style="font-size:${fsFor(t.en)}pt">${esc(t.en)}</div>${g ? `<div class="g cn">${esc(g)}</div>` : ''}<span class="tag">${esc(tag)}</span></div>`;
};

// ---------- tarsia
function tarsiaModel(act) {
  const r = rng(act.code + 'tarsia'); const H = Math.sqrt(3) / 2; const tris = [];
  for (let row = 0; row < 4; row++) {
    for (let k = 0; k <= row; k++) { const ax = k - row / 2, ay = row * H; tris.push([[ax, ay], [ax + 0.5, ay + H], [ax - 0.5, ay + H]]); }          // pointing up: top, bottom right, bottom left
    for (let k = 0; k < row; k++) { const lx = k - row / 2, ly = row * H; tris.push([[lx + 0.5, ly + H], [lx, ly], [lx + 1, ly]]); }                    // pointing down: bottom, top left, top right
  }
  const edges = new Map();
  tris.forEach((v, ti) => v.forEach((p, ei) => { const q = v[(ei + 1) % 3]; const key = `${((p[0] + q[0]) / 2).toFixed(3)},${((p[1] + q[1]) / 2).toFixed(3)}`; (edges.get(key) || edges.set(key, []).get(key)).push([ti, ei]); }));
  const internal = [...edges.values()].filter(e => e.length === 2);
  if (internal.length !== act.pairs.length) throw new Error(`${act.code}: tarsia needs ${internal.length} pairs, got ${act.pairs.length}`);
  const texts = tris.map(() => [null, null, null]);
  shuffle(internal, r).forEach((e, i) => { const [qSide, aSide] = r() < 0.5 ? e : [e[1], e[0]]; texts[qSide[0]][qSide[1]] = { t: T(act.pairs[i][0]), q: true, pair: i }; texts[aSide[0]][aSide[1]] = { t: T(act.pairs[i][1]), q: false, pair: i }; });
  const number = shuffle(tris.map((_, i) => i), r);          // number[i] = printed piece number - 1 for triangle i
  // order and rotation of the pieces on the cut-out sheets (rows of three: up, down, up). Two triangles that share a cut line
  // must not carry a matching pair on that line, or the sheet would give one answer away; reshuffle until none does.
  let order, rot;
  for (let attempt = 0; attempt < 200; attempt++) {
    const rs = rng(act.code + 'sheet' + attempt);
    order = shuffle(tris.map((_, i) => i), rs); rot = tris.map(() => Math.floor(rs() * 3));
    const at = (j, edge) => { const ti = order[j]; return ti === undefined ? null : texts[ti][(edge + 3 - rot[ti]) % 3]; };
    let clash = false;
    for (let j = 0; j < order.length; j += 3) {
      for (const [x, y] of [[at(j, 0), at(j + 1, 0)], [at(j + 1, 2), at(j + 2, 2)]]) if (x && y && x.pair === y.pair) clash = true;
    }
    if (!clash) break;
  }
  return { tris, texts, number, order, rot };
}
function triSvg(act, verts, texts, label, s, cn, big) {
  const cx = (verts[0][0] + verts[1][0] + verts[2][0]) / 3, cy = (verts[0][1] + verts[1][1] + verts[2][1]) / 3;
  let out = `<polygon points="${verts.map(p => p.map(n => n.toFixed(2)).join(',')).join(' ')}" fill="#fff" stroke="#111" stroke-width="${(s * 0.0045).toFixed(2)}"/>`;
  texts.forEach((tx, i) => {
    if (!tx) return;
    const p = verts[i], q = verts[(i + 1) % 3]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let nx = cx - mx, ny = cy - my; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    const ang = Math.atan2(nx, -ny) * 180 / Math.PI;
    const g = cn ? note(act, tx.t.en, gloss(tx.t, 'exact', act)) : '';
    const full = tx.t.en + (g ? '  ' + g : '');
    const w1 = 0.64 * s, w2 = 0.5 * s; let fs = 0.043 * s, lines;
    for (let step = 0; step < 6; step++, fs *= 0.94) {
      if (textW(full, fs) <= w1) { lines = [full]; break; }
      const words = full.split(' '); let best = null;
      for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '); if (textW(a, fs) <= w2 && textW(b, fs) <= w1) { const bal = Math.abs(textW(a, fs) - textW(b, fs) * 0.8); if (!best || bal < best.bal) best = { a, b, bal }; } }
      if (best) { lines = [best.a, best.b]; break; }
    }
    if (!lines) { const words = full.split(' '); const k = Math.ceil(words.length * 0.45); lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')]; }
    const base = 0.03 * s;
    lines.slice().reverse().forEach((ln, li) => {          // the last line sits nearest the edge
      const d = base + li * fs * 1.18; const x = mx + nx * d, y = my + ny * d;
      out += `<text x="0" y="0" transform="translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${ang.toFixed(1)})" text-anchor="middle" font-size="${fs.toFixed(2)}" font-weight="${tx.q ? 700 : 400}">${esc(ln)}</text>`;
    });
  });
  out += big ? `<text x="${cx.toFixed(2)}" y="${(cy + s * 0.03).toFixed(2)}" text-anchor="middle" font-size="${(s * 0.085).toFixed(2)}" font-weight="700" fill="#888">${label}</text>`
             : `<text x="${cx.toFixed(2)}" y="${(cy + s * 0.012).toFixed(2)}" text-anchor="middle" font-size="${(s * 0.03).toFixed(2)}" fill="#777">${esc(act.code)} · ${label}</text>`;
  return out;
}
function tarsiaPages(act, cn) {
  const m = tarsiaModel(act); const s = 88, h = s * Math.sqrt(3) / 2; const perPage = 9; const pages = [];
  for (let p = 0; p * perPage < m.order.length; p++) {
    let svg = '';
    m.order.slice(p * perPage, (p + 1) * perPage).forEach((ti, j) => {
      const row = Math.floor(j / 3), col = j % 3; const x0 = 7 + col * s / 2, y0 = row * (h + 3);
      const slot = col % 2 === 0 ? [[x0 + s / 2, y0], [x0 + s, y0 + h], [x0, y0 + h]] : [[x0 + s / 2, y0 + h], [x0, y0], [x0 + s, y0]];
      const k = m.rot[ti]; const texts = [0, 1, 2].map(i => m.texts[ti][(i + 3 - k) % 3]);
      svg += triSvg(act, slot, texts, m.number[ti] + 1, s, cn, false);
    });
    pages.push(`<svg xmlns="http://www.w3.org/2000/svg" width="190mm" height="${(3 * (h + 3)).toFixed(1)}mm" viewBox="0 0 190 ${(3 * (h + 3)).toFixed(1)}">${svg}</svg>`);
  }
  return pages.map((inner, i) => page(act, cn, inner, i + 1, pages.length));
}
function tarsiaSolutionSvg(act) {
  const m = tarsiaModel(act); const s = 46; const ox = 93, oy = 2;
  let svg = '';
  m.tris.forEach((v, ti) => { svg += triSvg(act, v.map(p => [ox + p[0] * s, oy + p[1] * s]), m.texts[ti], m.number[ti] + 1, s, false, true); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="186mm" height="${(4 * s * Math.sqrt(3) / 2 + 4).toFixed(1)}mm" viewBox="0 0 186 ${(4 * s * Math.sqrt(3) / 2 + 4).toFixed(1)}">${svg}</svg>`;
}

// ---------- dominoes and loop cards
function dominoModel(act) {
  const r = rng(act.code + 'dom'); const n = act.pairs.length;
  const doms = act.pairs.map((p, i) => ({ i, left: i === 0 ? null : T(act.pairs[i - 1][1]), right: T(p[0]), last: T(act.pairs[n - 1][1]) }));
  const printed = [doms[0]].concat(shuffle(doms.slice(1), r));    // START first, the rest shuffled
  printed.forEach((d, k) => { d.no = k + 1; });
  return { doms, printed };
}
function dominoPages(act, cn) {
  const { printed } = dominoModel(act); const per = 10, rowsH = 50; const pages = [];
  for (let p = 0; p * per < printed.length; p++) {
    const cards = printed.slice(p * per, (p + 1) * per).map(d => {
      const half = (x, cls, lab) => { const t = x; const g = cn ? note(act, t.en, gloss(t, 'embed', act)) : ''; return `<div class="half ${cls}"><span class="lab">${lab}</span><div style="font-size:${fsFor(t.en, [[8, 17], [18, 14.5], [34, 12.8], [52, 11.6], [999, 10.4]])}pt;font-weight:${cls === 'l' ? 700 : 400}">${esc(t.en)}</div>${g ? `<div class="g cn">${esc(g)}</div>` : ''}</div>`; };
      const left = d.left ? half(d.left, 'l', 'answer') : `<div class="half l"><span class="lab">answer</span><div class="start">START</div><div style="font-size:8.5pt;color:#333;margin-top:1mm">${esc(d.last.en)}</div></div>`;
      return `<div class="card dom" style="height:${rowsH}mm">${left}${half(d.right, 'r', 'question')}<span class="tag">${esc(act.code)} · ${d.no}</span></div>`;
    }).join('');
    pages.push(`<div class="grid" style="grid-template-columns:repeat(2,1fr)">${cards}</div>`);
  }
  return pages.map((inner, i) => page(act, cn, inner, i + 1, pages.length));
}
function loopPages(act, cn) {
  const n = act.pairs.length; const per = 10; const pages = [];
  const cards = act.pairs.map((p, i) => ({ have: T(act.pairs[(i + n - 1) % n][1]), who: T(p[0]), no: i + 1 }));
  for (let p = 0; p * per < n; p++) {
    const html = cards.slice(p * per, (p + 1) * per).map(c => {
      const g1 = cn ? note(act, c.have.en, gloss(c.have, 'embed', act)) : '', g2 = cn ? note(act, c.who.en, gloss(c.who, 'embed', act)) : '';
      return `<div class="card loop" style="height:50mm"><div class="have"><span class="lab">I have</span><div class="big" style="font-size:${fsFor(c.have.en, [[18, 15.5], [30, 13.5], [999, 12]])}pt">${esc(c.have.en)}</div>${g1 ? `<div class="g cn" style="margin-top:0.5mm">${esc(g1)}</div>` : ''}</div>
<div class="who"><span class="lab">Who has</span><div class="q" style="font-size:${fsFor(c.who.en, [[40, 12.8], [999, 11.6]])}pt">${esc(c.who.en)}?</div>${g2 ? `<div class="g cn" style="margin-top:0.5mm">${esc(g2)}</div>` : ''}</div><span class="tag">${esc(act.code)} · ${c.no}</span></div>`;
    }).join('');
    pages.push(`<div class="grid" style="grid-template-columns:repeat(2,1fr)">${html}</div>`);
  }
  return pages.map((inner, i) => page(act, cn, inner, i + 1, pages.length));
}

// ---------- card sorts (with an optional second step: match each bold card to a description)
function sortPages(act, cn) {
  const pages = [];
  act.sorts.forEach((so, si) => {
    const r = rng(act.code + 'sort' + si); const tag = act.sorts.length > 1 ? `${act.code}.${si + 1}` : act.code;
    const heads = so.headers.map(hd => cardHtml(act, hd, 'head', tag, cn));
    let items = so.cards.map(c => cardHtml(act, c[0], so.bold_cards ? 'bold' : '', tag, cn, so.bold_cards ? 'exact' : 'embed'));
    if (so.match) items = items.concat(so.match.map(mm => cardHtml(act, mm[1], '', tag, cn)));
    const cells = heads.concat(shuffle(items, r)); const cols = 3; const rows = Math.ceil(cells.length / cols);
    if (rows > 6) throw new Error(`${act.code} sort ${si + 1}: ${cells.length} cards do not fit one sheet`);
    const hgt = Math.min(44, 244 / rows);
    while (cells.length % cols) cells.push('<div class="card"></div>');
    pages.push({ html: `<div style="font-weight:700;font-size:11.5pt;margin-bottom:1.5mm">${esc(so.title)}</div><div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${hgt.toFixed(1)}mm">${cells.join('')}</div>`, how: so.how });
  });
  return pages.map((pg, i) => page(act, cn, pg.html, i + 1, pages.length, pg.how));
}

// ---------- sequencing strips
function seqModel(act) { const r = rng(act.code + 'seq'); const order = shuffle(act.strips.map((_, i) => i), r); return order; }   // order[k] = index of the strip printed in position k
function seqPages(act, cn) {
  const order = seqModel(act); const L = 'ABCDEFGHIJKL';
  const strips = order.map((idx, k) => { const t = T(act.strips[idx]); const g = cn ? note(act, t.en, gloss(t, 'embed', act)) : ''; return `<div class="strip" style="height:27mm"><div class="let">${L[k]}</div><div><div style="font-size:13pt;line-height:1.2">${esc(t.en)}</div>${g ? `<div class="g cn">${esc(g)}</div>` : ''}</div></div>`; }).join('');
  const extra = act.extra ? `<div class="extra">${esc(act.extra)} <i>Answer in your book.</i></div>` : '';
  return [page(act, cn, `<div>${strips}</div>${extra}`, 1, 1)];
}

// ---------- graph match
function graphSvg(g, cn) {
  const W = 56, H = 46, x0 = 11, y0 = 38, w = 40, h = 32;
  const pts = g.pts.map(([x, y]) => `${(x0 + x * w).toFixed(1)},${(y0 - y * h).toFixed(1)}`).join(' ');
  const yl = g.y + (cn ? ' ' + (g.y === 'distance' ? '距离' : '速度') : ''), xl = 'time' + (cn ? ' 时间' : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">
<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h - 3}" stroke="#111" stroke-width="0.5"/><line x1="${x0}" y1="${y0}" x2="${x0 + w + 3}" y2="${y0}" stroke="#111" stroke-width="0.5"/>
<path d="M ${x0} ${y0 - h - 5} l -1.3 2.6 l 2.6 0 Z" fill="#111"/><path d="M ${x0 + w + 5} ${y0} l -2.6 -1.3 l 0 2.6 Z" fill="#111"/>
<polyline points="${pts}" fill="none" stroke="#111" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>
<text x="${x0 - 2}" y="${y0 + 3.6}" font-size="3.2" text-anchor="end">0</text>
<text x="${x0 + w / 2}" y="${y0 + 5.6}" font-size="3.9" text-anchor="middle">${xl}</text>
<text transform="translate(${x0 - 4.2},${y0 - h / 2}) rotate(-90)" font-size="3.9" text-anchor="middle" font-weight="700">${yl}</text></svg>`;
}
function graphModel(act) { const r = rng(act.code + 'graph'); const n = act.pairs.length; return { gOrder: shuffle([...Array(n).keys()], r), tOrder: shuffle([...Array(n).keys()], r) }; }
function graphPages(act, cn) {
  const { gOrder, tOrder } = graphModel(act); const L = 'ABCDEFGHIJKL';
  const g = gOrder.map((idx, k) => `<div class="card" style="height:64mm"><div style="position:absolute;left:2mm;top:1.5mm;font-weight:700;font-size:14pt">${L[k]}</div>${graphSvg(act.pairs[idx], cn)}<span class="tag">${esc(act.code)}</span></div>`).join('');
  const t = tOrder.map((idx, k) => { const tx = T(act.pairs[idx].text); const gl = cn ? note(act, tx.en, gloss(tx, 'embed', act)) : ''; return `<div class="card" style="height:40mm"><div style="position:absolute;left:2mm;top:1.5mm;font-weight:700;font-size:12pt">${k + 1}</div><div style="font-size:13pt">${esc(tx.en)}</div>${gl ? `<div class="g cn">${esc(gl)}</div>` : ''}<span class="tag">${esc(act.code)}</span></div>`; }).join('');
  return [page(act, cn, `<div style="font-weight:700;font-size:11.5pt;margin-bottom:1.5mm">Graph cards</div><div class="grid" style="grid-template-columns:repeat(3,1fr)">${g}</div>`, 1, 2),
          page(act, cn, `<div style="font-weight:700;font-size:11.5pt;margin-bottom:1.5mm">Description cards</div><div class="grid" style="grid-template-columns:repeat(3,1fr)">${t}</div>`, 2, 2)];
}

// ---------- individual check sheets (flowing pages)
function sheetHtml(act, cn) {
  const total = act.questions.reduce((a, q) => a + q.marks, 0);
  let kw = '';
  if (cn) {
    const seen = new Map();
    act.questions.forEach(q => gloss({ en: q.q + ' ' + (q.table ? q.table.headers.join(' ') : '') }, 'embed', { ...act, cn_map: act.cn_map }).split(' · ').filter(Boolean).forEach(pair => { if (!seen.has(pair)) seen.set(pair, 1); }));
    // a sentence gives at most three glosses, so scan each sentence of each question as well
    act.questions.forEach(q => q.q.split(/(?<=[.?:])\s+/).forEach(sn => gloss({ en: sn }, 'embed', act).split(' · ').filter(Boolean).forEach(pair => { if (!seen.has(pair)) seen.set(pair, 1); })));
    const extra = (act.cn_words || []).map(w => `${w} ${(act.cn_map || {})[w] || CN.get(w) || ''}`);
    const words = [...new Set([...seen.keys(), ...extra])].filter(w => !(act.cn_skip || []).includes(w.split(' ').slice(0, -1).join(' ')));
    words.forEach(w => note(act, '(key words box)', w));
    kw = `<div class="kw"><b>Key words <span class="cn">关键词</span></b>&nbsp;&nbsp; ${words.map(w => { const i = w.lastIndexOf(' '); return `${esc(w.slice(0, i))} <span class="cn">${esc(w.slice(i + 1))}</span>`; }).join(' &nbsp;·&nbsp; ')}</div>`;
  }
  const qs = act.questions.map((q, i) => {
    let body = `<div>${esc(q.q)}</div>`;
    if (q.table) body += `<table><tr>${q.table.headers.map(hh => `<th>${esc(hh)}</th>`).join('')}</tr>${q.table.rows.map(rw => `<tr>${rw.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    body += '<div class="line"></div>'.repeat(q.lines || 0);
    return `<div class="q"><div class="n">${i + 1}</div><div class="b">${body}</div><div class="m">[${q.marks}]</div></div>`;
  }).join('');
  let check = '';
  if (act.checklist) {
    check = `<div class="keep"><h3 style="margin-top:6mm">${esc(act.checklist.title)}</h3><table class="rag"><tr><th>I can ...</th><th class="s">Guide section</th><th>R</th><th>A</th><th>G</th></tr>${act.checklist.items.map(it => `<tr><td>${esc(it[0].replace(/^I can /, ''))}</td><td class="s">${esc(it[1])}</td><td class="c">☐</td><td class="c">☐</td><td class="c">☐</td></tr>`).join('')}</table></div>`;
  }
  return `<div class="sheet-hdr"><div class="t"><span class="code">${esc(act.code)}</span> ${esc(act.title)}</div><div class="f">Name<span></span>Class<span class="s"></span>Score<span class="s"></span>/ ${total}</div></div>
<div class="howto">${esc(act.how)}</div>${kw}${qs}<div class="total">Total: ${total} marks</div>${check}`;
}

// ---------- teacher guide
function guideHtml(pageCounts) {
  const acts = data.activities; const L = 'ABCDEFGHIJKL';
  const kindName = { tarsia: 'Tarsia puzzle', sort: 'Card sort', sequence: 'Sequencing strips', dominoes: 'Dominoes', loop: 'Loop cards', graphs: 'Graph match', sheet: 'Individual sheet' };
  let h = `<h1>${esc(data.title)}: teacher guide and answers</h1><div class="sub">${esc(data.subtitle)}</div>
<p>${acts.length} printable activities for four 40-minute revision lessons: tarsia puzzles, card sorts, dominoes, loop cards, sequencing strips, a graph match and an individual check sheet for each lesson. Group and pair work comes first in each lesson; the individual sheet at the end shows each student what they still need to revise.</p>
<h2>Before the lesson</h2>
<ul><li><b>Two versions of everything.</b> The <b>English</b> folder has the standard sheets. The <b>Chinese_support</b> folder has the same sheets with Chinese under the key words (file names end in _CN). The questions and answers are the same, so a group can mix both versions. The Chinese is a draft and needs a native-speaker check before use.</li>
<li><b>Printing.</b> A4, single-sided, black and white. Thin card lasts longer. Print each group's set on a different colour of paper if you can, so that mixed-up sets are easy to separate. Every card carries its activity code in the corner.</li>
<li><b>Cutting.</b> Tarsia triangles and dominoes take a group about 3 minutes to cut out. To save lesson time, cut them beforehand and keep each set in an envelope or a paper clip.</li>
<li><b>Calculators</b> are needed for lesson 3 (C1 and C4) and for D3.</li>
<li><b>Test 1.</b> The activities practise the Test 1 topics with different examples from the ones on the paper. Core facts that students simply have to know (SI units, the law of conservation of energy, the key word meanings) are included as they stand.</li>
<li><b>Physics.</b> Lesson 3 follows Albert's physics revision list. Please ask Albert to look over C1 to C4 and the physics cards in D1 and D2.</li></ul>
<h2>The four lessons</h2>`;
  data.lessons.forEach(ls => {
    h += `<div class="keep"><h3>Lesson ${ls.n}: ${esc(ls.title)} <span class="small">(${esc(ls.guide)})</span></h3><table><tr><th style="width:14mm">Minutes</th><th>Activity</th><th style="width:30mm">Grouping</th></tr>${ls.plan.map(p => `<tr><td>${p.min}</td><td>${esc(p.what)}</td><td>${esc(p.who)}</td></tr>`).join('')}<tr><td><b>${ls.plan.reduce((a, p) => a + p.min, 0)}</b></td><td colspan="2"><b>Total</b></td></tr></table></div>`;
  });
  h += `<p class="small">Four revision lessons in a row is a lot, so change the grouping each time: tarsia and dominoes in threes, card sorts in pairs, the check sheet alone. Any activity also works as a station in a carousel, or as a starter in a normal lesson.</p>
<h2 class="newpage">Print list</h2><table><tr><th style="width:11mm">Code</th><th>Activity</th><th style="width:26mm">Type</th><th style="width:13mm">Sheets</th><th style="width:52mm">Copies</th><th style="width:16mm">Cut out?</th></tr>
${acts.map(a => `<tr><td><b>${a.code}</b></td><td>${esc(a.title)}</td><td>${kindName[a.kind]}</td><td>${pageCounts[a.code] || ''}</td><td>${esc(a.copies)}</td><td>${a.kind === 'sheet' ? 'no' : 'yes'}</td></tr>`).join('')}</table>
<p class="small">File names: English/${acts[0].code}_${acts[0].slug}.pdf and Chinese_support/${acts[0].code}_${acts[0].slug}_CN.pdf, and so on. ${esc(data.id)}_All_English.pdf and ${esc(data.id)}_All_CN.pdf hold every sheet in one file.</p>
<h2 class="newpage">Answers</h2>`;
  acts.forEach(a => {
    h += `<div class="${a.kind === 'tarsia' ? '' : ''}"><h3><span class="code">${a.code}</span> ${esc(a.title)} <span class="small">(lesson ${a.lesson}, ${esc(a.who)}, ${a.min} minutes)</span></h3>`;
    if (a.kind === 'tarsia') {
      h += `<div class="keep"><p class="small">Questions are printed in bold and answers in normal type. The finished triangle, with the piece numbers printed on the triangles:</p>${tarsiaSolutionSvg(a)}</div>
<div class="keep"><table><tr><th>Bold side</th><th>Matches</th><th>Bold side</th><th>Matches</th></tr>${Array.from({ length: Math.ceil(a.pairs.length / 2) }, (_, i) => { const p = a.pairs[i], q = a.pairs[i + Math.ceil(a.pairs.length / 2)]; return `<tr><td><b>${esc(T(p[0]).en)}</b></td><td>${esc(T(p[1]).en)}</td><td>${q ? `<b>${esc(T(q[0]).en)}</b>` : ''}</td><td>${q ? esc(T(q[1]).en) : ''}</td></tr>`; }).join('')}</table></div>`;
    } else if (a.kind === 'sort') {
      a.sorts.forEach(so => {
        h += `<div class="keep"><p><b>${esc(so.title)}</b></p><table><tr>${so.headers.map(hd => `<th>${esc(T(hd).en)}</th>`).join('')}</tr><tr>${so.headers.map((_, hi) => `<td>${so.cards.filter(c => c[1] === hi).map(c => esc(T(c[0]).en)).join('<br>')}</td>`).join('')}</tr></table>`;
        if (so.match) h += `<table><tr><th style="width:40%">Card</th><th>Matches</th></tr>${so.match.map(mm => `<tr><td><b>${esc(T(mm[0]).en)}</b></td><td>${esc(T(mm[1]).en)}</td></tr>`).join('')}</table>`;
        h += '</div>';
      });
    } else if (a.kind === 'sequence') {
      const order = seqModel(a); const letterOf = idx => L[order.indexOf(idx)];
      h += `<div class="keep"><p><b>Correct order of the letters: ${a.strips.map((_, i) => letterOf(i)).join(', ')}</b></p><ol>${a.strips.map((s, i) => `<li>(${letterOf(i)}) ${esc(T(s).en)}</li>`).join('')}</ol>${a.extra ? `<p><b>Extra:</b> ${esc(a.extra_answer)}</p>` : ''}</div>`;
    } else if (a.kind === 'dominoes') {
      const { doms } = dominoModel(a);
      h += `<div class="keep"><p><b>Order of the domino numbers, from START: ${doms.map(d => d.no).join(', ')}</b>, then back to START.</p><table><tr><th style="width:12mm">No.</th><th>Question (right side)</th><th>Answer (left side of the next domino)</th></tr>${doms.map((d, i) => `<tr><td>${d.no}</td><td>${esc(d.right.en)}</td><td>${esc(T(a.pairs[i][1]).en)}</td></tr>`).join('')}</table></div>`;
    } else if (a.kind === 'loop') {
      h += `<p class="small">The cards are numbered in loop order, so card 1 is answered by card 2, and card ${a.pairs.length} by card 1. Shuffle them before you give them out.</p><table><tr><th style="width:12mm">Card</th><th>Who has ...?</th><th>Answer (on the next card)</th></tr>${a.pairs.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(T(p[0]).en)}</td><td>${esc(T(p[1]).en)}</td></tr>`).join('')}</table>`;
    } else if (a.kind === 'graphs') {
      const { gOrder, tOrder } = graphModel(a);
      h += `<div class="keep"><table><tr><th style="width:16mm">Graph</th><th style="width:28mm">Description card</th><th>Description</th></tr>${gOrder.map((idx, k) => `<tr><td><b>${L[k]}</b> (${a.pairs[idx].y}-time)</td><td>${tOrder.indexOf(idx) + 1}</td><td>${esc(a.pairs[idx].text)}</td></tr>`).join('')}</table></div>`;
    } else if (a.kind === 'sheet') {
      h += `<table><tr><th style="width:9mm">Q</th><th>Answer</th><th style="width:13mm">Marks</th></tr>${a.questions.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(q.answer)}</td><td>${q.marks}</td></tr>`).join('')}<tr><td></td><td><b>Total</b></td><td><b>${a.questions.reduce((s, q) => s + q.marks, 0)}</b></td></tr></table>`;
    }
    h += '</div>';
  });
  return h;
}

// ---------- build
(async () => {
  for (const d of ['English', 'Chinese_support']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  const browser = await chromium.launch(); const pg = await browser.newPage();
  const fixedPdf = async (pagesHtml, file) => { await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${pagesHtml.join('')}</body></html>`); await pg.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true }); };
  const flowPdf = async (html, file, footer) => {
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${FLOW_CSS}</style></head><body>${html}</body></html>`);
    await pg.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font-size:7.5pt;color:#555;padding:0 12mm;display:flex;justify-content:space-between;font-family:Carlito,Arial,sans-serif"><span>${esc(footer)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>` });
  };
  const makers = { tarsia: tarsiaPages, sort: sortPages, sequence: seqPages, dominoes: dominoPages, loop: loopPages, graphs: graphPages };
  const pageCounts = {}; const manifest = { en: [], cn: [] };
  for (const act of data.activities) {
    for (const cn of [false, true]) {
      const file = path.join(OUT, cn ? 'Chinese_support' : 'English', `${act.code}_${act.slug}${cn ? '_CN' : ''}.pdf`);
      if (act.kind === 'sheet') { await flowPdf(sheetHtml(act, cn), file, `${act.code} ${act.title}${cn ? ' (CN)' : ''} · Year 9 Science · Test 1 revision · ${act.copies}`); pageCounts[act.code] = pdfPages(file); }
      else { const pages = makers[act.kind](act, cn); pageCounts[act.code] = pages.length; await fixedPdf(pages, file); }
      manifest[cn ? 'cn' : 'en'].push(file);
    }
  }
  const guide = path.join(OUT, '00_Teacher_Guide_and_Answers.pdf');
  await flowPdf(guideHtml(pageCounts), guide, `${data.title} · teacher guide and answers`);
  await browser.close();
  if (REPORT) console.log([...new Set(report)].join('\n'));
  console.log(`built ${data.activities.length} activities (English and CN) and the teacher guide in ${path.relative(ROOT, OUT)}`);
})().catch(e => { console.error(e); process.exit(1); });
