// Build the printable PDFs for the Year 8CI PE indoor cover lesson.
// Usage: node build_print.js [outDir]   (default: the folder above this one)
// Needs Playwright (Chromium) and curl access to Google Fonts. HTML is written to ./html (not committed).
const fs = require('fs'), path = require('path');
const C = require('./content.js');
const COL = require('./colouring.js');
const I = require('./icons.js');
const { open } = require('./browser.js');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const HTML = path.join(__dirname, 'html');
fs.mkdirSync(HTML, { recursive: true });
const LOGO = 'file://' + path.resolve(__dirname, '../../../design/assets/school_logo_horizontal_navy.png');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pair = (en, zh, cls = '') => `<div class="pair ${cls}"><div class="en">${esc(en)}</div>${zh ? `<div class="zh">${esc(zh)}</div>` : ''}</div>`;

// ---------- checks ----------
for (const [s, w] of C.SCRAMBLE) {
  if ([...s].sort().join('') !== [...w].sort().join('') || s === w) throw new Error('Scramble does not match: ' + s + ' / ' + w);
}
const letters = C.ROUNDS.flatMap(r => r.qs.map(q => q.a));
const count = l => letters.filter(x => x === l).length;
console.log('Answer letters A B C D:', count('A'), count('B'), count('C'), count('D'));

// ---------- word search (seeded, so it is the same every build) ----------
function wordsearch(words, N = 13, seed = 8) {
  let t = seed; const rnd = () => { t |= 0; t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  for (let attempt = 0; attempt < 200; attempt++) {
    const g = [...Array(N)].map(() => Array(N).fill('')), placed = [];
    const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
    let ok = true;
    const order = [...words].sort((a, b) => b.length - a.length);
    for (const [wi, w] of order.entries()) {
      let done = false;
      for (let k = 0; k < 800 && !done; k++) {
        const [dr, dc] = dirs[k < 400 ? wi % 4 : Math.floor(rnd() * dirs.length)], r0 = Math.floor(rnd() * N), c0 = Math.floor(rnd() * N);
        const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
        if (r1 < 0 || r1 >= N || c1 >= N) continue;
        let fits = true;
        for (let i = 0; i < w.length; i++) { const ch = g[r0 + dr * i][c0 + dc * i]; if (ch && ch !== w[i]) { fits = false; break; } }
        if (!fits) continue;
        const cells = [];
        for (let i = 0; i < w.length; i++) { g[r0 + dr * i][c0 + dc * i] = w[i]; cells.push([r0 + dr * i, c0 + dc * i]); }
        placed.push({ w, cells }); done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    const fill = 'ABCDEFGHIKLMNOPRSTUWY';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!g[r][c]) g[r][c] = fill[Math.floor(rnd() * fill.length)];
    return { g, placed };
  }
  throw new Error('word search failed');
}
const WS = wordsearch(C.WORDS.map(w => w[0]));
fs.writeFileSync(path.join(__dirname, 'wordsearch.json'), JSON.stringify(WS));

// ---------- shared CSS ----------
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@400;600;700;800;900&family=Noto+Sans+SC:wght@400;500;700;900&display=block" rel="stylesheet">`;
const CSS = `<style>
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:'Nunito','Noto Sans SC',sans-serif;color:#14213d;font-size:10.5pt;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.zh{font-family:'Noto Sans SC',sans-serif;font-weight:400;color:#4D658F;font-size:.86em}
.page{width:210mm;height:297mm;padding:10mm 12mm 9mm;position:relative;overflow:hidden;break-after:page;display:flex;flex-direction:column}
.page:last-child{break-after:auto}
.hd{display:flex;align-items:center;gap:4mm;border-bottom:1mm solid #00235F;padding-bottom:2.5mm;margin-bottom:3.5mm}
.hd img{height:10.5mm}
.hd .t{flex:1;text-align:right}
.hd .t b{font-family:'Lilita One',sans-serif;font-size:21pt;color:#00235F;font-weight:400;display:block;line-height:1.05}
.hd .t .zh{font-size:12pt}
.kick{font-size:8.5pt;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#4D658F}
.pair .en{font-weight:700}
.fields{display:flex;gap:6mm;margin:0 0 3mm;font-size:10pt}
.fields div{flex:1;border-bottom:.3mm solid #14213d;padding-bottom:1mm;white-space:nowrap}
.fields .zh{font-size:9pt}
.box{border:.4mm solid #00235F;border-radius:3mm;padding:2.5mm 3.5mm}
.foot{margin-top:auto;font-size:8pt;color:#4D658F;display:flex;justify-content:space-between;padding-top:2mm}
.instr{background:#EEF2F8;border-radius:3mm;padding:2mm 3.5mm;margin-bottom:3mm;font-size:10pt}
.instr .pair{margin:.6mm 0}
/* quiz booklet */
.cols{display:grid;grid-template-columns:1fr 1fr;gap:6mm;flex:1}
.round h2{margin:0 0 2.2mm;font-family:'Lilita One',sans-serif;font-weight:400;font-size:15pt;color:#fff;background:#00235F;border-radius:2.5mm;padding:1.5mm 3mm;display:flex;align-items:center;gap:2.5mm;line-height:1.1}
.round h2 svg{width:9mm;height:9mm;flex:none}
.round h2 .zh{color:#dfe6f2;font-size:10.5pt;font-weight:500;display:block}
.q{display:flex;gap:2.2mm;margin-bottom:2.6mm;break-inside:avoid}
.num{flex:none;width:7mm;height:7mm;border-radius:50%;background:#F5B335;color:#14213d;font-weight:900;font-size:10.5pt;display:flex;align-items:center;justify-content:center}
.qb{flex:1}
.qen{font-weight:800;font-size:10.5pt;line-height:1.25}
.qzh{font-size:9pt;margin-top:.3mm}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:.8mm 2.5mm;margin-top:1.2mm}
.opts.four{grid-template-columns:repeat(4,1fr)}
.o{display:flex;gap:1.5mm;align-items:flex-start;font-size:9.5pt;line-height:1.2}
.o .L{flex:none;width:5mm;height:5mm;border:.35mm solid #00235F;border-radius:50%;font-weight:900;font-size:8.5pt;display:flex;align-items:center;justify-content:center;color:#00235F;margin-top:.2mm}
.o .zh{font-size:8.5pt}
.tb{margin-top:1mm}
/* answer sheet */
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm}
.grid4 .box{padding:2.2mm 2.2mm}
.ar h3{margin:0 0 1.5mm;font-family:'Lilita One',sans-serif;font-weight:400;font-size:13pt;color:#00235F}
.ar h3 .zh{font-size:10pt}
.row{display:flex;align-items:center;gap:1.3mm;padding:1.3mm 0;border-bottom:.2mm dashed #B7C2D3}
.row .n{width:6mm;font-weight:900;font-size:10.5pt;color:#00235F}
.bub{width:6.6mm;height:6.6mm;border:.4mm solid #14213d;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:9.5pt}
.score{display:flex;justify-content:space-between;align-items:center;margin-top:1.6mm;font-size:9pt}
.score+.score{margin-top:1.2mm}
.score .sq{display:inline-block;width:5mm;height:5mm;border:.35mm solid #14213d;vertical-align:middle;margin-left:1mm}
.score .ln{display:inline-block;width:12mm;border-bottom:.3mm solid #14213d}
.cut{border-top:.5mm dashed #14213d;margin:4mm 0 0;position:relative}
.cut span{position:absolute;top:-3.2mm;left:0;background:#fff;padding-right:2mm;font-size:12pt}
.wl{border-bottom:.3mm solid #14213d;height:8mm}
/* bonus */
table{border-collapse:collapse;width:100%}
.scr td{border-bottom:.25mm solid #B7C2D3;padding:1.1mm 2mm;font-size:11pt;vertical-align:bottom}
.scr td.s{font-family:'Lilita One',sans-serif;letter-spacing:.18em;font-size:13pt;color:#00235F;width:42mm}
.scr td.h{width:22mm}
.scr td.a{border-bottom:.3mm solid #14213d}
.ws{display:grid;gap:0;border:.4mm solid #00235F;width:max-content}
.ws div{width:7.3mm;height:7.3mm;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12pt;font-family:'Nunito',sans-serif}
.wlist{font-size:10.5pt}
.wlist div{padding:.9mm 0;break-inside:avoid}
.wlist .sq{display:inline-block;width:3.5mm;height:3.5mm;border:.3mm solid #14213d;margin-right:1.5mm;vertical-align:-.3mm}
/* colouring */
.art{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}
.art svg{max-width:100%;max-height:100%;width:auto;height:auto;display:block}
.prompt{display:flex;gap:4mm;align-items:center;border-top:.4mm solid #00235F;padding-top:2.5mm;margin-top:3mm;font-size:9.5pt}
.prompt svg{width:15mm;height:15mm;flex:none}
/* teacher */
.tt td,.tt th{border:.25mm solid #B7C2D3;padding:1.4mm 2mm;font-size:9pt;vertical-align:top;text-align:left;line-height:1.28}
.tt th{background:#00235F;color:#fff;font-weight:800}
.tt td.m{white-space:nowrap;font-weight:800;color:#00235F}
.sec{font-family:'Lilita One',sans-serif;font-weight:400;font-size:12.5pt;color:#00235F;margin:2.6mm 0 1mm}
ul.t{margin:0;padding-left:5mm;font-size:9.3pt;line-height:1.32}
ul.t li{margin:.5mm 0}
.chk{list-style:none;padding-left:0}
.chk li:before{content:'';display:inline-block;width:3.2mm;height:3.2mm;border:.3mm solid #14213d;margin-right:2mm;vertical-align:-.3mm}
.ak td{border-bottom:.25mm solid #D5DCE8;padding:1mm 1.5mm;font-size:8.6pt;vertical-align:top;line-height:1.22}
.ak td.n{font-weight:900;color:#00235F;width:6mm}
.ak td.l{font-weight:900;font-size:10pt;width:6mm}
.ak .zh{font-size:8pt}
.mini{display:grid;gap:0;border:.3mm solid #00235F;width:max-content}
.mini div{width:4.6mm;height:4.6mm;display:flex;align-items:center;justify-content:center;font-size:7.5pt;font-weight:700;color:#9AA6BC}
.mini div.on{background:#F5B335;color:#14213d;font-weight:900}
</style>`;
const doc = (title, pages) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title>${FONTS}${CSS}</head><body>${pages.join('\n')}</body></html>`;
const header = (en, zh, extra = '') => `<div class="hd"><img src="${LOGO}" alt=""><div class="t"><div class="kick">PE 体育 · Year 8 八年级 · ${C.CLASS} · Indoor lesson 室内课${extra}</div><b>${esc(en)}</b><span class="zh">${esc(zh)}</span></div></div>`;
const foot = (l, r) => `<div class="foot"><span>${l}</span><span>${r}</span></div>`;
const iconSvg = (name, col = {}) => {
  const o = { stroke: '#fff', fill: '#00235F', fill2: '#00235F', w: 4, line: '#fff', face: '#00235F', ribbon: '#00235F', ...col };
  const inner = name === 'medal' ? I.medal(50, 62, 30, o) : name === 'stopwatch' ? I.stopwatch(50, 56, 34, o) : I[name](50, 50, 40, o);
  return `<svg viewBox="0 0 100 100">${inner}</svg>`;
};

// ---------- 1. question booklet (2 pages, one per team) ----------
function qBlock(q, n) {
  const four = q.opts.every(o => !o[1] && o[0].length <= 4);
  const opts = q.opts.map((o, i) => `<div class="o"><span class="L">${'ABCD'[i]}</span><span>${esc(o[0])}${o[1] ? `<br><span class="zh">${esc(o[1])}</span>` : ''}</span></div>`).join('');
  return `<div class="q"><div class="num">${n}</div><div class="qb"><div class="qen">${esc(q.en)}</div><div class="qzh zh">${esc(q.zh)}</div><div class="opts${four ? ' four' : ''}">${opts}</div></div></div>`;
}
function roundCol(r, ri) {
  return `<div class="round"><h2>${iconSvg(r.icon)}<span>Round ${ri + 1}: ${esc(r.en)}<span class="zh">第${ri + 1}轮：${esc(r.zh)}</span></span></h2>${r.qs.map((q, i) => qBlock(q, ri * 6 + i + 1)).join('')}</div>`;
}
const bookletInstr = `<div class="instr">${pair('One booklet per team. Talk quietly with your team, then circle your answer on your answer sheet.', '每组一本题目册。和组员小声讨论，然后在答题卡上圈出答案。')}</div>`;
const booklet = doc('Y8CI PE cover: question booklet', [
  `<div class="page">${header('The Big Sports Quiz: question booklet', '体育知识大挑战：题目册')}${bookletInstr}<div class="cols">${roundCol(C.ROUNDS[0], 0)}${roundCol(C.ROUNDS[1], 1)}</div>${foot('Question booklet 题目册 · page 1 of 2', 'Please do not write on this booklet. 请不要在题目册上写字。')}</div>`,
  `<div class="page">${header('The Big Sports Quiz: question booklet', '体育知识大挑战：题目册')}<div class="cols">${roundCol(C.ROUNDS[2], 2)}<div>${roundCol(C.ROUNDS[3], 3)}
  <div class="box tb"><div class="kick">Tie-breaker 决胜题</div>${pair(C.TIEBREAK.en, C.TIEBREAK.zh)}</div></div></div>${foot('Question booklet 题目册 · page 2 of 2', 'Please do not write on this booklet. 请不要在题目册上写字。')}</div>`,
]);

// ---------- 2. answer sheet with exit ticket (1 page, one per student) ----------
function ansRound(r, ri) {
  const rows = r.qs.map((q, i) => `<div class="row"><span class="n">${ri * 6 + i + 1}</span>${'ABCD'.split('').map(l => `<span class="bub">${l}</span>`).join('')}</div>`).join('');
  return `<div class="box ar"><h3>Round ${ri + 1} <span class="zh">第${ri + 1}轮</span><div class="zh" style="font-family:'Noto Sans SC';font-size:8.5pt;color:#4D658F;margin-top:.4mm"><span style="font-family:Nunito;font-weight:700">${esc(r.en)}</span> ${esc(r.zh)}</div></h3>${rows}
  <div class="score"><span>Calm bonus <span class="zh">安静加分</span></span><span class="sq"></span></div><div class="score"><span>Score <span class="zh">得分</span></span><span><span class="ln"></span> / 7</span></div></div>`;
}
const answerSheet = doc('Y8CI PE cover: answer sheet', [
  `<div class="page">${header('The Big Sports Quiz: answer sheet', '体育知识大挑战：答题卡')}
  <div class="fields"><div>Name <span class="zh">姓名</span></div><div>Team name <span class="zh">队名</span></div><div style="flex:.45">Class <span class="zh">班级</span>: ${C.CLASS}</div></div>
  <div class="instr">${pair('Circle one letter for each question. When the answers are shown, tick the right ones with a different colour.', '每道题圈出一个字母。公布答案时，用另一种颜色的笔给答对的题打勾。')}</div>
  <div class="grid4">${C.ROUNDS.map(ansRound).join('')}</div>
  <div class="grid2" style="margin-top:3.5mm"><div class="box"><div class="kick">Tie-breaker 决胜题</div>${pair('Our guess:', '我们的猜测：')}<div class="wl"></div></div>
  <div class="box"><div class="kick">Total 总分</div>${pair('Rounds 1 to 4, with bonus points:', '第1至4轮，加上加分：')}<div style="font-size:16pt;font-weight:900;color:#00235F;margin-top:1.5mm">______ / 28</div></div></div>
  <div class="cut"><span>✂</span></div>
  <div style="margin-top:3mm"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:'Lilita One';font-size:14pt;color:#00235F">Exit ticket <span class="zh" style="font-size:11pt">离场小测</span></span><span class="kick">Name 姓名 ____________________</span></div>
  ${C.EXIT.map(e => `<div style="margin-top:2mm">${pair(e.en, e.zh)}<div class="wl"></div><div class="wl"></div></div>`).join('')}
  <div style="margin-top:2.5mm;font-size:9.5pt"><b>Today I can 今天我能:</b> ${C.GOALS.map((g, i) => `<div style="display:flex;gap:2mm;margin-top:1mm"><span class="sq" style="display:inline-block;width:4mm;height:4mm;border:.35mm solid #14213d;flex:none;margin-top:.5mm"></span><span>${esc(g.en)} <span class="zh">${esc(g.zh)}</span></span></div>`).join('')}</div></div>
  ${foot('Leave this sheet with your teacher. 请把这张纸交给老师。', 'Answer sheet 答题卡')}</div>`,
]);

// ---------- 3. bonus sheet (1 page) ----------
const wsGrid = `<div class="ws" style="grid-template-columns:repeat(${WS.g.length},7.3mm)">${WS.g.flat().map(ch => `<div>${ch}</div>`).join('')}</div>`;
const bonus = doc('Y8CI PE cover: bonus sheet', [
  `<div class="page">${header('Bonus sheet: words in sport', '附加题：运动词汇')}
  <div class="fields"><div>Name <span class="zh">姓名</span></div><div style="flex:.45">Class <span class="zh">班级</span>: ${C.CLASS}</div></div>
  <div class="sec">A. Sport scramble <span class="zh" style="font-family:'Noto Sans SC'">运动名称拼字</span></div>
  <div class="instr">${pair('The letters are mixed up. Write the sport in English. The Chinese is a clue.', '字母被打乱了。请用英语写出运动名称。中文是提示。')}</div>
  <table class="scr">${C.SCRAMBLE.map(([s, , zh], i) => `<tr><td style="width:7mm;font-weight:900;color:#00235F">${i + 1}</td><td class="s">${s}</td><td class="h zh">${zh}</td><td class="a"></td></tr>`).join('')}</table>
  <div class="sec" style="margin-top:4mm">B. Word search <span class="zh" style="font-family:'Noto Sans SC'">找单词</span></div>
  <div class="instr">${pair('Find the 12 words. They go across, down or diagonally. Tick each word when you find it.', '找出12个单词。单词可能是横向、纵向或斜向的。找到后在方框里打勾。')}</div>
  <div style="display:flex;gap:6mm;align-items:flex-start">${wsGrid}<div class="wlist" style="flex:1">${C.WORDS.map(([w, zh]) => `<div><span class="sq"></span><b>${w}</b> <span class="zh">${zh}</span></div>`).join('')}</div></div>
  ${foot('Bonus sheet 附加题', 'Answers are on the teacher sheet. 答案在教师页上。')}</div>`,
]);

// ---------- 4. colouring sheets (4 pages) ----------
const boxSvg = `<svg viewBox="0 0 100 100"><rect x="18" y="18" width="64" height="64" rx="6" fill="none" stroke="#00235F" stroke-width="5"/>
<g font-family="Nunito" font-weight="900" font-size="15" fill="#00235F" text-anchor="middle"><text x="50" y="12">4</text><text x="94" y="55">4</text><text x="50" y="99">4</text><text x="7" y="55">4</text></g>
<path d="M50 18l7-5v10z" fill="#00235F"/></svg>`;
const breathe = `<div class="prompt">${boxSvg}<div>${pair('As you colour, breathe slowly: in for 4, hold for 4, out for 4, hold for 4.', '涂色时慢慢呼吸：吸气4秒，屏气4秒，呼气4秒，屏气4秒。')}</div></div>`;
const colHead = (en, zh) => `${header(en, zh, ' · Mindful colouring 静心涂色')}<div class="fields"><div>Name <span class="zh">姓名</span></div><div style="flex:.45">Class <span class="zh">班级</span>: ${C.CLASS}</div></div>`;
const colouring = doc('Y8CI PE cover: mindful colouring', [
  `<div class="page">${colHead('Sports mandala', '运动曼陀罗')}<div class="art" style="padding:2mm 0">${COL.mandala()}</div>${breathe}</div>`,
  `<div class="page">${colHead('Sports honeycomb', '运动蜂巢')}<div class="art">${COL.honeycomb()}</div>${breathe}</div>`,
  `<div class="page">${colHead('Breathe, focus, play', '呼吸 · 专注 · 运动')}<div class="art">${COL.lettering()}</div>
   <div class="prompt">${boxSvg}<div>${pair('Colour the letters, or fill them with your own patterns. Breathe slowly as you work.', '给字母涂色，或在里面画上你自己的图案。一边涂一边慢慢呼吸。')}</div></div></div>`,
  `<div class="page">${colHead('Design your team kit', '设计你的球队队服')}
   <div class="instr">${pair('Design a kit for your own sports team. Choose your colours, draw a badge and give your team a name.', '为你自己的运动队设计一套队服。选择颜色，画出队徽，并给球队起个名字。')}</div>
   <div class="art">${COL.kit()}</div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:2mm 8mm;margin-top:2mm;font-size:10pt">
   ${[['Our sport', '运动项目'], ['Team colours', '队服颜色'], ['Team motto', '球队口号'], ['Shirt number', '球衣号码']].map(([e, z]) => `<div style="border-bottom:.3mm solid #14213d;padding:4mm 0 1mm"><b>${e}</b> <span class="zh">${z}</span>:</div>`).join('')}</div>
   ${breathe}</div>`,
]);

// ---------- 5. teacher sheet (2 pages) ----------
const T = [
  ['0 to 5', 'Take the register. Put students in teams of 3 or 4. Give every student an answer sheet and every team one question booklet. Show slides 1 to 3 and read the rules.', 'Sit in teams. Write names and a team name on the answer sheet.', '1 to 3'],
  ['5 to 25', 'Run Rounds 1 to 4. Read each question aloud (a student can read the Chinese). About 30 to 40 seconds per question. After each round show the answers slide and give the calm team bonus point.', 'Talk quietly, circle one letter per question. At each answers slide, tick correct answers in a different colour and add up the round.', '4 to 35'],
  ['25 to 27', 'Tie-breaker only if two teams are level. Announce the winning team. Lead box breathing: count slowly, 4 in, 4 hold, 4 out, 4 hold, four times.', 'Add up the total. Breathe slowly with eyes closed or looking down.', '36 to 38'],
  ['27 to 37', 'Lay out the four colouring sheets; each student chooses one. Silent for the first 5 minutes. Optional: quiet instrumental music.', 'Colour quietly. Early finishers take a bonus sheet.', '39'],
  ['37 to 40', 'Students fill in the exit ticket on the answer sheet. Collect answer sheets. Tidy up.', 'Write the exit ticket, tick the two goals, tidy the desk.', '40'],
];
const akRows = C.ROUNDS.flatMap((r, ri) => r.qs.map((q, i) => `<tr><td class="n">${ri * 6 + i + 1}</td><td class="l">${q.a}</td><td><b>${esc(q.ans)}</b> <span class="zh">${esc(q.ansZh)}</span><br><span style="color:#4D658F">${esc(q.fact)}</span></td></tr>`));
const half = Math.ceil(akRows.length / 2);
const cell = 18, NG = WS.g.length;
const mini = `<svg viewBox="0 0 ${NG * cell} ${NG * cell}" style="width:62mm;border:.3mm solid #00235F">${WS.placed.map(p => { const [r0, c0] = p.cells[0], [r1, c1] = p.cells[p.cells.length - 1];
  return `<line x1="${c0 * cell + cell / 2}" y1="${r0 * cell + cell / 2}" x2="${c1 * cell + cell / 2}" y2="${r1 * cell + cell / 2}" stroke="#F5B335" stroke-opacity=".75" stroke-width="${cell * 0.8}" stroke-linecap="round"/>`; }).join('')}
${WS.g.flatMap((row, r) => row.map((ch, c) => `<text x="${c * cell + cell / 2}" y="${r * cell + cell * 0.7}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#14213d">${ch}</text>`)).join('')}</svg>`;
const teacher = doc('Y8CI PE cover: teacher sheet', [
  `<div class="page">${header('Cover lesson: teacher sheet', '代课教师说明')}
  <div class="box" style="display:flex;gap:6mm;align-items:center;background:#FDF0D5;border-color:#F5B335">
   <div style="flex:1"><div style="font-family:'Lilita One';font-size:14pt;color:#00235F">${esc(C.TITLE.en)}</div><div class="zh" style="font-size:10pt">${esc(C.TITLE.zh)}</div>
   <div style="font-size:9.5pt;margin-top:1.5mm"><b>Year 8, class ${C.CLASS} · 40 minutes · in the classroom.</b> No PE kit, no equipment and no moving furniture. A team quiz on sport and the body, one minute of slow breathing, then quiet colouring.</div></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:2mm 6mm;margin-top:3mm;font-size:9.5pt">${['Set by', 'Cover teacher', 'Date and period', 'Room'].map(x => `<div style="border-bottom:.3mm solid #14213d;padding:2.5mm 0 .8mm"><b>${x}:</b></div>`).join('')}</div>
  <div class="sec">Before the lesson</div>
  <ul class="t chk">
   <li><b>Slides</b> (Y8CI_PE_Cover_Slides.pptx) open on the board. Click through: one question per slide.</li>
   <li><b>Question booklet</b>: 1 per team (print 8, double-sided). Can be reused by other classes.</li>
   <li><b>Answer sheet</b> (with exit ticket): 1 per student, single-sided.</li>
   <li><b>Colouring sheets</b>: 4 designs. Print enough for every student to have a choice (about 10 of each for a class of 25 to 30).</li>
   <li><b>Bonus sheet</b>: about 10 copies, for early finishers or if the lesson is longer than 40 minutes.</li>
   <li>Coloured pencils or felt tips (students' own are fine; a pencil works for shading). Optional quiet instrumental music.</li>
  </ul>
  <div class="sec">Lesson plan</div>
  <table class="tt"><tr><th style="width:15mm">Min</th><th>You do</th><th style="width:48mm">Students do</th><th style="width:15mm">Slides</th></tr>
  ${T.map(r => `<tr><td class="m">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table>
  <div class="sec">Tips</div>
  <ul class="t">
   <li><b>Language.</b> Everything students read is English with Chinese beneath. Answers are letters only, so English level is no barrier. Students may discuss in Chinese.</li>
   <li><b>Behaviour.</b> The calm team bonus (1 point per round, up to 4) is your lever: give it to the quietest, most focused team, and say why. A team that shouts out or uses phones does not get it.</li>
   <li><b>No projector?</b> Read the questions from a question booklet. Answers and facts are on page 2 of this sheet.</li>
   <li><b>Short of time?</b> Drop Round 4 or the tie-breaker; keep the breathing and at least 8 minutes of colouring.</li>
   <li><b>Longer lesson?</b> Bonus sheet (slides 41 and 42), then more colouring. Students can start a second design.</li>
  </ul>
  <div class="sec">At the end</div>
  <ul class="t"><li>Collect the answer sheets (they carry the exit tickets) and leave them for the PE teacher, with the winning team's name written on the top sheet.</li><li>Colouring can go home or stay for display. Leave the question booklets with the PE department.</li></ul>
  ${foot('Chinese text: draft, needs a native-speaker check.', 'Teacher sheet · page 1 of 2')}</div>`,
  `<div class="page">${header('Answer key', '答案')}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm"><table class="ak">${akRows.slice(0, half).join('')}</table><table class="ak">${akRows.slice(half).join('')}</table></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin-top:3mm">
   <div><div class="sec">Tie-breaker</div><div style="font-size:9.5pt"><b>${esc(C.TIEBREAK.ans)}</b> <span class="zh">${esc(C.TIEBREAK.ansZh)}</span>. The closest guess wins.</div>
   <div class="sec">Bonus A: sport scramble</div><table class="ak">${C.SCRAMBLE.map(([s, w, zh], i) => `<tr><td class="n">${i + 1}</td><td>${s}</td><td><b>${w}</b> <span class="zh">${zh}</span></td></tr>`).join('')}</table></div>
   <div><div class="sec">Bonus B: word search</div>${mini}<div style="font-size:8.5pt;color:#4D658F;margin-top:1.5mm">Words run across, down, diagonally down or diagonally up, always left to right.</div></div>
  </div>
  ${foot('Scores: 24 questions + up to 4 calm team bonus points = 28.', 'Teacher sheet · page 2 of 2')}</div>`,
]);

// ---------- render ----------
const JOBS = [
  ['question_booklet.html', booklet, 'Y8CI_PE_Cover_Question_booklet.pdf'],
  ['answer_sheet.html', answerSheet, 'Y8CI_PE_Cover_Answer_sheet.pdf'],
  ['bonus_sheet.html', bonus, 'Y8CI_PE_Cover_Bonus_sheet.pdf'],
  ['colouring.html', colouring, 'Y8CI_PE_Cover_Colouring_sheets.pdf'],
  ['teacher_sheet.html', teacher, 'Y8CI_PE_Cover_Teacher_sheet.pdf'],
];
(async () => {
  const { browser, ctx } = await open();
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 794, height: 1123 });
  for (const [h, html, pdf] of JOBS) {
    const hp = path.join(HTML, h); fs.writeFileSync(hp, html);
    await p.goto('file://' + hp, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // overflow check: content taller than its page
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => [i + 1, pg.scrollHeight - pg.clientHeight]).filter(x => x[1] > 1));
    console.log(h, over.length ? 'OVERFLOW ' + JSON.stringify(over) : 'fits');
    if (process.env.SHOTS) { const pages = await p.$$('.page'); for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(process.env.SHOTS, h.replace('.html', '') + '_p' + (i + 1) + '.png') }); }
    await p.pdf({ path: path.join(OUT, pdf), printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  }
  await browser.close();
})();
