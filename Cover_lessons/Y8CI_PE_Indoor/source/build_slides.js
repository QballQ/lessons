// Build Y8CI_PE_Cover_Slides.pptx (16:9, 13.33 x 7.5 in) with speaker notes for the cover teacher.
// Usage: NODE_PATH=<folder with pptxgenjs> node build_slides.js [outDir]
// Icon and thumbnail PNGs are drawn from icons.js / colouring.js with Playwright into a temporary folder.
const fs = require('fs'), path = require('path'), os = require('os');
const pptxgen = require('pptxgenjs');
const C = require('./content.js');
const I = require('./icons.js');
const COL = require('./colouring.js');
const { open } = require('./browser.js');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pe-slides-'));

const NAVY = '00235F', AMBER = 'F5B335', TINT = 'FDF0D5', PAPER = 'FBF8F1', MUTED = '4D658F', LINE = 'B7C2D3', WHITE = 'FFFFFF', SKY = 'EEF2F8';
const OPT = [['A', '00235F'], ['B', '1D7A46'], ['C', 'C2410C'], ['D', '6B3FA0']];
const ZH = 'Microsoft YaHei', HEAD = 'Arial', BODY = 'Arial'; // headings are Arial bold: same widths everywhere, so text fits on any PC
const W = 13.33;

// ---------- PNG assets ----------
async function assets() {
  const { browser, ctx } = await open();
  const p = await ctx.newPage();
  const shot = async (name, svg, w, h) => {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@800&family=Noto+Sans+SC:wght@900&display=block" rel="stylesheet">
<style>html,body{margin:0;background:transparent}svg{width:${w}px;height:${h}px;display:block}</style></head><body>${svg}</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const f = path.join(TMP, name + '.png');
    await p.screenshot({ path: f, omitBackground: true });
    return f;
  };
  const col = { stroke: NAVY.replace(/^/, '#'), w: 5 };
  const a = {};
  const icon = (name, o) => {
    if (name === 'shuttlecock') return I.shuttlecock(100, 104, 170, 0, o);
    if (name === 'medal') return I.medal(100, 128, 58, o);
    if (name === 'stopwatch') return I.stopwatch(100, 112, 66, o);
    if (name === 'trophy') return I.trophy(100, 104, 82, o);
    return I[name](100, 100, 80, o);
  };
  const looks = {
    basketball: { ...col, fill: '#F28C28' }, football: { ...col, fill: '#fff', fill2: '#00235F' }, tennis: { ...col, fill: '#D4E157' },
    volleyball: { ...col, fill: '#FFE08A' }, shuttlecock: { ...col, fill: '#fff', fill2: '#F5B335' }, heart: { ...col, fill: '#E4572E', line: '#fff' },
    stopwatch: { ...col, fill: '#fff', fill2: '#F5B335', face: '#fff' }, medal: { ...col, fill: '#F5B335', fill2: '#FFE08A', ribbon: '#C8102E' },
    trophy: { ...col, fill: '#F5B335', fill2: '#FFE08A' }, whistle: { ...col, fill: '#C0C8D6', fill2: '#fff' },
  };
  for (const [n, o] of Object.entries(looks)) a[n] = await shot(n, `<svg viewBox="0 0 200 200">${icon(n, o)}</svg>`, 400, 400);
  // white-on-navy versions for round title slides
  const inv = { stroke: '#fff', w: 5, fill: '#00235F', fill2: '#F5B335', line: '#fff', face: '#00235F', ribbon: '#F5B335' };
  for (const n of ['basketball', 'heart', 'stopwatch', 'medal', 'trophy']) a[n + '_inv'] = await shot(n + '_inv', `<svg viewBox="0 0 200 200">${icon(n, inv)}</svg>`, 400, 400);
  // colouring thumbnails (white card behind each)
  const card = (svg, vb) => `<svg viewBox="0 0 ${vb[0]} ${vb[1]}"><rect width="100%" height="100%" fill="#fff"/>${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`;
  a.t1 = await shot('t1', card(COL.mandala(), [1000, 1000]), 600, 600);
  a.t2 = await shot('t2', card(COL.honeycomb(), [1000, 1250]), 480, 600);
  a.t3 = await shot('t3', card(COL.lettering(), [1000, 1250]), 480, 600);
  a.t4 = await shot('t4', card(COL.kit(), [1000, 910]), 600, 546);
  await browser.close();
  return a;
}

(async () => {
  const A = await assets();
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = 'Year 8CI PE indoor cover: The Big Sports Quiz and Mindful Colouring';
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  let n = 0;
  const T = (s, runs, o) => s.addText(runs, Object.assign({ margin: 0, isTextBox: true, valign: 'top' }, o, o && o.fontFace === HEAD ? { bold: true } : {}));
  const en = (t, o = {}) => ({ text: t, options: Object.assign({ fontFace: BODY, color: NAVY, bold: true }, o) });
  const zh = (t, o = {}) => ({ text: t, options: Object.assign({ fontFace: ZH, color: MUTED }, o) });
  const pairRuns = (e, z, size, o = {}) => [en(e, { fontSize: size, breakLine: true, ...o }), zh(z, { fontSize: Math.round(size * 0.7), ...(o.zhColor ? { color: o.zhColor } : {}) })];

  function base(tag, tagZh, title, titleZh) {
    const s = pres.addSlide(); n++;
    s.background = { color: PAPER };
    s.addShape(pres.ShapeType.rect, { x: 0, y: 7.36, w: W, h: 0.14, fill: { color: AMBER }, line: { color: AMBER } });
    T(s, [en('Indoor PE ', { fontSize: 13, color: NAVY }), zh('室内体育课 · ', { fontSize: 13 }), en('Year 8 ', { fontSize: 13, color: MUTED, bold: false }), zh('八年级 · ' + C.CLASS, { fontSize: 13 })], { x: 0.6, y: 0.3, w: 7, h: 0.4 });
    T(s, [{ text: tag + '  ', options: { bold: true, fontFace: BODY } }, { text: tagZh, options: { fontFace: ZH } }], { x: W - 4.3, y: 0.24, w: 3.7, h: 0.46, fontSize: 14, color: WHITE, align: 'center', valign: 'middle', fill: { color: NAVY }, shape: pres.ShapeType.roundRect, rectRadius: 0.23 });
    if (title) {
      T(s, title, { x: 0.6, y: 0.85, w: W - 1.2, h: 0.75, fontSize: 34, fontFace: HEAD, color: NAVY });
      T(s, titleZh, { x: 0.6, y: 1.58, w: W - 1.2, h: 0.45, fontSize: 20, fontFace: ZH, color: MUTED });
    }
    T(s, String(n), { x: W - 1.1, y: 6.92, w: 0.5, h: 0.35, fontSize: 12, color: MUTED, align: 'right' });
    return s;
  }
  function card(s, x, y, w, h, fill = WHITE, line = NAVY) {
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: line, width: 1.5 } });
  }
  function navySlide() {
    const s = pres.addSlide(); n++;
    s.background = { color: NAVY };
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 0.35, h: 7.5, fill: { color: AMBER }, line: { color: AMBER } });
    T(s, String(n), { x: W - 1.1, y: 6.92, w: 0.5, h: 0.35, fontSize: 12, color: 'B7C2D3', align: 'right' });
    return s;
  }

  // 1. title
  {
    const s = navySlide();
    T(s, [en('Indoor PE ', { color: AMBER, fontSize: 20 }), zh('室内体育课 · Year 8 八年级 · ' + C.CLASS, { color: AMBER, fontSize: 20 })], { x: 1, y: 0.75, w: 10, h: 0.5 });
    T(s, 'The Big Sports Quiz', { x: 1, y: 1.45, w: 11.5, h: 1.25, fontSize: 66, fontFace: HEAD, color: WHITE });
    T(s, 'and Mindful Colouring', { x: 1, y: 2.6, w: 11.5, h: 0.9, fontSize: 40, fontFace: HEAD, color: AMBER });
    T(s, '体育知识大挑战与静心涂色', { x: 1, y: 3.5, w: 11.5, h: 0.7, fontSize: 32, fontFace: ZH, color: WHITE });
    ['basketball', 'football', 'tennis', 'volleyball', 'shuttlecock', 'stopwatch', 'medal'].forEach((k, i) => {
      s.addShape(pres.ShapeType.ellipse, { x: 1 + i * 1.62, y: 4.85, w: 1.3, h: 1.3, fill: { color: WHITE }, line: { color: WHITE } });
      s.addImage({ path: A[k], x: 1.1 + i * 1.62, y: 4.95, w: 1.1, h: 1.1 });
    });
    s.addNotes('Cover lesson for Year 8CI PE, indoors. No kit and no equipment. Before students arrive: answer sheets on desks (1 each), 1 question booklet per team, colouring sheets ready but not handed out. Take the register, then go to slide 2.');
  }
  // 2. today
  {
    const s = base('Today', '今天', 'Today', '今天');
    card(s, 0.6, 2.25, 6.6, 4.65);
    T(s, [en('Today I can ', { fontSize: 18 }), zh('今天我能……', { fontSize: 16 })], { x: 0.85, y: 2.4, w: 6.1, h: 0.45 });
    C.GOALS.forEach((g, i) => T(s, pairRuns(g.en, g.zh, 22), { x: 0.85, y: 3.0 + i * 1.75, w: 6.1, h: 1.6 }));
    card(s, 7.5, 2.25, 5.23, 4.65, TINT);
    T(s, [en('The plan ', { fontSize: 18 }), zh('课堂安排', { fontSize: 16 })], { x: 7.75, y: 2.4, w: 4.8, h: 0.45 });
    s.addTable(C.PLAN.map(p => [{ text: p.min, options: { bold: true, color: NAVY, fontSize: 14, fontFace: BODY } },
      { text: [en(p.en, { fontSize: 15, breakLine: true }), zh(p.zh, { fontSize: 13 })] }]),
      { x: 7.75, y: 2.95, w: 4.75, colW: [1.15, 3.6], rowH: 0.74, border: { type: 'solid', pt: 0.5, color: LINE }, fill: { color: TINT }, valign: 'middle' });
    s.addNotes('Read the two goals in English; ask a student to read the Chinese. Then run through the plan: quiz first, then a minute of breathing, then quiet colouring. Times are in minutes from the start of the lesson.');
  }
  // 3. how the quiz works
  {
    const s = base('Quiz', '竞赛', 'How the quiz works', '竞赛规则');
    card(s, 0.6, 2.25, 7.6, 4.65);
    C.RULES.forEach((r, i) => {
      s.addShape(pres.ShapeType.ellipse, { x: 0.85, y: 2.52 + i * 0.86, w: 0.45, h: 0.45, fill: { color: AMBER }, line: { color: AMBER } });
      T(s, String(i + 1), { x: 0.85, y: 2.52 + i * 0.86, w: 0.45, h: 0.45, fontSize: 16, bold: true, color: NAVY, align: 'center', valign: 'middle', fontFace: BODY });
      T(s, pairRuns(r.en, r.zh, 20), { x: 1.5, y: 2.42 + i * 0.86, w: 6.5, h: 0.84 });
    });
    card(s, 8.5, 2.25, 4.23, 4.65, SKY);
    T(s, [en('On your answer sheet', { fontSize: 18, breakLine: true }), zh('在答题卡上', { fontSize: 15 })], { x: 8.75, y: 2.45, w: 3.8, h: 0.8 });
    OPT.forEach(([l], i) => {
      const x = 8.85 + i * 0.92;
      s.addShape(pres.ShapeType.ellipse, { x, y: 3.55, w: 0.7, h: 0.7, fill: { color: WHITE }, line: { color: NAVY, width: 2 } });
      T(s, l, { x, y: 3.55, w: 0.7, h: 0.7, fontSize: 20, bold: true, color: NAVY, align: 'center', valign: 'middle', fontFace: BODY });
    });
    s.addShape(pres.ShapeType.ellipse, { x: 8.85 + 0.92 - 0.1, y: 3.45, w: 0.9, h: 0.9, fill: { type: 'none' }, line: { color: 'C8102E', width: 3 } });
    T(s, pairRuns('Circle one letter. 24 questions, 4 rounds.', '圈出一个字母。共4轮，24道题。', 17), { x: 8.75, y: 4.6, w: 3.8, h: 1.0 });
    T(s, pairRuns('Score: up to 7 points a round.', '每轮最多7分。', 17), { x: 8.75, y: 5.65, w: 3.8, h: 1.0 });
    s.addNotes('Teams of 3 or 4. Every student fills in their own answer sheet, but the team agrees on each answer. The calm team bonus is 1 point per round for the quietest, most focused team: use it to keep the room calm. Each round: 6 questions plus the bonus point, so 7 points.');
  }

  // rounds
  C.ROUNDS.forEach((r, ri) => {
    // round title
    {
      const s = navySlide();
      s.addImage({ path: A[r.icon + '_inv'], x: 1.0, y: 1.6, w: 3.6, h: 3.6 });
      T(s, `Round ${ri + 1}`, { x: 5.2, y: 1.7, w: 7.5, h: 1.2, fontSize: 64, fontFace: HEAD, color: AMBER });
      T(s, `第${ri + 1}轮`, { x: 5.2, y: 2.85, w: 7.5, h: 0.6, fontSize: 28, fontFace: ZH, color: WHITE });
      T(s, r.en, { x: 5.2, y: 3.6, w: 7.6, h: 0.9, fontSize: 40, fontFace: HEAD, color: WHITE });
      T(s, r.zh, { x: 5.2, y: 4.45, w: 7.5, h: 0.6, fontSize: 26, fontFace: ZH, color: 'DFE6F2' });
      T(s, [en('6 questions · questions ' + (ri * 6 + 1) + ' to ' + (ri * 6 + 6), { fontSize: 18, color: 'DFE6F2', bold: false, breakLine: true }), zh('6道题 · 第' + (ri * 6 + 1) + '至' + (ri * 6 + 6) + '题', { fontSize: 15, color: 'B7C2D3' })], { x: 5.2, y: 5.35, w: 7.5, h: 0.9 });
      s.addNotes(ri === 0 ? 'Round 1. Read each question aloud, then the Chinese (or ask a student to). Give about 30 to 40 seconds per question, then click on. Answers come after question 6.'
        : `Round ${ri + 1}. Before you start: say which team won the calm bonus last round and why. Same routine: read aloud, 30 to 40 seconds, click on.`);
    }
    // questions
    r.qs.forEach((q, qi) => {
      const num = ri * 6 + qi + 1;
      const s = base(`Round ${ri + 1}`, `第${ri + 1}轮`);
      s.addShape(pres.ShapeType.ellipse, { x: 0.6, y: 0.98, w: 0.95, h: 0.95, fill: { color: AMBER }, line: { color: AMBER } });
      T(s, String(num), { x: 0.6, y: 0.98, w: 0.95, h: 0.95, fontSize: 28, bold: true, color: NAVY, align: 'center', valign: 'middle', fontFace: BODY });
      const long = q.en.length > 70;
      T(s, [en(q.en, { fontSize: long ? 27 : 30, breakLine: true }), zh(q.zh, { fontSize: long ? 19 : 21 })], { x: 1.85, y: 0.95, w: 10.9, h: 1.9, valign: 'middle' });
      q.opts.forEach((o, i) => {
        const x = 0.6 + (i % 2) * 6.17, y = 3.15 + Math.floor(i / 2) * 1.95, w = 5.95, h = 1.75;
        card(s, x, y, w, h, WHITE, OPT[i][1]);
        s.addShape(pres.ShapeType.roundRect, { x: x + 0.18, y: y + 0.27, w: 1.2, h: 1.2, rectRadius: 0.12, fill: { color: OPT[i][1] }, line: { color: OPT[i][1] } });
        T(s, OPT[i][0], { x: x + 0.18, y: y + 0.27, w: 1.2, h: 1.2, fontSize: 40, fontFace: HEAD, color: WHITE, align: 'center', valign: 'middle' });
        const runs = o[1] ? [en(o[0], { fontSize: o[0].length > 26 ? 22 : 26, breakLine: true }), zh(o[1], { fontSize: 19 })] : [en(o[0], { fontSize: 36 })];
        T(s, runs, { x: x + 1.6, y: y + 0.1, w: w - 1.8, h: h - 0.2, valign: 'middle' });
      });
      T(s, [en(`Question ${num} of 24 `, { fontSize: 12, color: MUTED, bold: false }), zh(`第${num}题，共24题`, { fontSize: 12 })], { x: 0.6, y: 6.95, w: 5, h: 0.32 });
      s.addNotes(`Read aloud: "${q.en}" Then the Chinese: ${q.zh}\nAnswer (do not say yet): ${q.a}, ${q.ans}.`);
    });
    // answers
    {
      const s = base(`Round ${ri + 1}`, `第${ri + 1}轮`, `Round ${ri + 1} answers`, `第${ri + 1}轮答案`);
      r.qs.forEach((q, qi) => {
        const num = ri * 6 + qi + 1, col = qi % 2, row = Math.floor(qi / 2);
        const x = 0.6 + col * 6.17, y = 2.2 + row * 1.5, w = 5.95, h = 1.38;
        const li = 'ABCD'.indexOf(q.a);
        card(s, x, y, w, h);
        T(s, String(num), { x: x + 0.12, y: y + 0.12, w: 0.5, h: 0.4, fontSize: 16, bold: true, color: MUTED, fontFace: BODY });
        s.addShape(pres.ShapeType.roundRect, { x: x + 0.15, y: y + 0.5, w: 0.75, h: 0.75, rectRadius: 0.1, fill: { color: OPT[li][1] }, line: { color: OPT[li][1] } });
        T(s, q.a, { x: x + 0.15, y: y + 0.5, w: 0.75, h: 0.75, fontSize: 26, fontFace: HEAD, color: WHITE, align: 'center', valign: 'middle' });
        T(s, [en(q.ans + '  ', { fontSize: q.ans.length > 26 ? 15 : 19 }), zh(q.ansZh, { fontSize: 15, breakLine: true }), en(q.fact, { fontSize: 13, color: '33415C', bold: false, breakLine: true }), zh(q.factZh, { fontSize: 12 })],
          { x: x + 1.08, y: y + 0.1, w: w - 1.2, h: h - 0.18, valign: 'middle' });
      });
      T(s, [en('Tick your correct answers. Add up your score, plus the calm bonus. ', { fontSize: 14, bold: false }), zh('给答对的题打勾，算出得分，再加上安静加分。', { fontSize: 13 })], { x: 0.6, y: 6.75, w: 11.6, h: 0.5 });
      s.addNotes(`Go through the answers one by one; a student can read each fact. Students tick their own answers in a different colour and write the round score (out of 6). Then give the calm team bonus point for Round ${ri + 1} and say which team and why (they tick the box: up to 7 for the round).`);
    }
  });

  // tie-breaker
  {
    const s = base('Tie-breaker', '决胜题', 'Tie-breaker', '决胜题');
    card(s, 0.6, 2.3, 12.13, 3.0, TINT, AMBER);
    T(s, pairRuns(C.TIEBREAK.en, C.TIEBREAK.zh, 30), { x: 1.0, y: 2.55, w: 11.3, h: 2.6, valign: 'middle' });
    T(s, pairRuns('Write your guess on your answer sheet.', '把你们的猜测写在答题卡上。', 20), { x: 0.6, y: 5.6, w: 12, h: 0.9 });
    s.addNotes('Only needed if two or more teams have the same total. Each team writes a number; the closest wins. Answer on the next slide.');
  }
  {
    const s = base('Results', '结果', 'Tie-breaker answer and results', '决胜题答案与结果');
    card(s, 0.6, 2.3, 5.6, 3.8, TINT, AMBER);
    T(s, '10', { x: 0.6, y: 2.45, w: 5.6, h: 1.9, fontSize: 110, fontFace: HEAD, color: NAVY, align: 'center' });
    T(s, [en('hurdles in a 110 m hurdles race', { fontSize: 20, breakLine: true }), zh('110米栏比赛共有10个栏架', { fontSize: 17 })], { x: 0.8, y: 4.5, w: 5.2, h: 1.3, align: 'center' });
    card(s, 6.5, 2.3, 6.23, 3.8);
    T(s, [en('Add up your total', { fontSize: 24, breakLine: true }), zh('算出你们的总分', { fontSize: 18, breakLine: true }), en(' ', { fontSize: 10, breakLine: true }),
      en('Rounds 1 to 4 + calm bonus = ', { fontSize: 20, bold: false }), en('/ 28', { fontSize: 28, breakLine: true }), zh('第1至4轮得分 + 安静加分，满分28分', { fontSize: 16, breakLine: true }), en(' ', { fontSize: 10, breakLine: true }),
      en('Which team won?', { fontSize: 24, color: '1D7A46', breakLine: true }), zh('哪个小组获胜？', { fontSize: 18 })], { x: 6.8, y: 2.55, w: 5.7, h: 3.4 });
    s.addNotes('Ask each team for its total; write the top three on the board. Announce the winners and give them a round of applause. Write the winning team on the top answer sheet for the PE teacher.');
  }
  // box breathing
  {
    const s = base('Calm down', '放松', 'Box breathing', '方形呼吸');
    const bx = 2.3, by = 2.75, bs = 3.1;
    s.addShape(pres.ShapeType.roundRect, { x: bx, y: by, w: bs, h: bs, rectRadius: 0.2, fill: { color: SKY }, line: { color: NAVY, width: 5 } });
    const lab = [[bx, by - 0.65, bs, 0.6, 0], [bx + bs + 0.12, by, 1.7, bs, 1], [bx, by + bs + 0.08, bs, 0.6, 2], [bx - 1.82, by, 1.7, bs, 3]];
    lab.forEach(([x, y, w, h, i]) => T(s, [en(C.BREATHING.steps[i].en, { fontSize: 15, breakLine: true }), zh(C.BREATHING.steps[i].zh, { fontSize: 12 })], { x, y, w, h, align: 'center', valign: 'middle' }));
    T(s, '4', { x: bx, y: by, w: bs, h: bs, fontSize: 110, fontFace: HEAD, color: NAVY, align: 'center', valign: 'middle' });
    card(s, 7.4, 2.3, 5.33, 4.1, TINT, AMBER);
    T(s, [en('Count slowly to 4 on each side of the box.', { fontSize: 20, breakLine: true }), zh('沿着方框的每条边，慢慢数到4。', { fontSize: 15, breakLine: true }), en(' ', { fontSize: 8, breakLine: true }),
      en(C.BREATHING.repeat.en, { fontSize: 20, breakLine: true }), zh(C.BREATHING.repeat.zh, { fontSize: 15, breakLine: true }), en(' ', { fontSize: 8, breakLine: true }),
      en(C.BREATHING.why.en, { fontSize: 18, bold: false, breakLine: true }), zh(C.BREATHING.why.zh, { fontSize: 14 })], { x: 7.7, y: 2.5, w: 4.8, h: 3.8 });
    s.addNotes('About 1 minute. Lights down if you can. Say: "Sit tall, feet flat, hands still. Eyes closed or looking at the desk." Then count slowly out loud: "In, 2, 3, 4. Hold, 2, 3, 4. Out, 2, 3, 4. Hold, 2, 3, 4." Four rounds. Link: this is the cool-down for the mind; athletes use it before a penalty or a serve.');
  }
  // mindful colouring
  {
    const s = base('Colouring', '涂色', 'Mindful colouring', '静心涂色');
    card(s, 0.6, 2.25, 4.9, 4.7);
    C.COLOURING_RULES.forEach((r, i) => T(s, pairRuns(r.en, r.zh, 18), { x: 0.85, y: 2.42 + i * 0.88, w: 4.5, h: 0.85 }));
    const th = [['t1', 'Sports mandala', '运动曼陀罗', 1], ['t2', 'Sports honeycomb', '运动蜂巢', 0.8], ['t3', 'Breathe, focus, play', '呼吸 · 专注 · 运动', 0.8], ['t4', 'Team kit', '设计队服', 1.1]];
    th.forEach(([k, e, z, ar], i) => {
      const cx = 5.75 + (i % 2) * 3.55, cy = 2.25 + Math.floor(i / 2) * 2.2, cw = 3.43, ch = 2.05, ih = 1.8, iw = Math.min(1.85, ih * ar), ihh = iw / ar;
      s.addShape(pres.ShapeType.roundRect, { x: cx, y: cy, w: cw, h: ch, rectRadius: 0.1, fill: { color: WHITE }, line: { color: LINE, width: 1 } });
      s.addImage({ path: A[k], x: cx + 0.12 + (1.85 - iw) / 2, y: cy + (ch - ihh) / 2, w: iw, h: ihh });
      T(s, [en(String(i + 1), { fontSize: 22, color: AMBER, breakLine: true }), en(e, { fontSize: 15, breakLine: true }), zh(z, { fontSize: 13 })], { x: cx + 2.07, y: cy + 0.15, w: cw - 2.15, h: ch - 0.3, valign: 'middle' });
    });
    T(s, pairRuns('Optional: quiet music.', '可以播放轻音乐。', 14, { bold: false }), { x: 5.75, y: 6.68, w: 6.9, h: 0.6 });
    s.addNotes('Lay the four designs out at the front or pass them round; each student picks one. Silent for the first 5 minutes, then quiet whispers only. Early finishers take a bonus sheet or start a second design. Students keep their colouring or leave it for display.');
  }
  // exit ticket
  {
    const s = base('Exit ticket', '离场小测', 'Exit ticket', '离场小测');
    card(s, 0.6, 2.25, 7.2, 4.7);
    T(s, pairRuns('On your answer sheet, at the bottom:', '在答题卡底部写：', 18), { x: 0.85, y: 2.4, w: 6.8, h: 0.8 });
    C.EXIT.forEach((e, i) => T(s, [en((i + 1) + '. ' + e.en, { fontSize: 22, breakLine: true }), zh(e.zh, { fontSize: 17 })], { x: 0.85, y: 3.35 + i * 1.3, w: 6.8, h: 1.2 }));
    T(s, pairRuns('Tick the goals you met. Hand in your sheet.', '勾选你达成的目标，然后交上答题卡。', 17), { x: 0.85, y: 5.95, w: 6.8, h: 0.9 });
    card(s, 8.1, 2.25, 4.63, 4.7, TINT);
    T(s, [en('Today I can ', { fontSize: 17 }), zh('今天我能', { fontSize: 15 })], { x: 8.35, y: 2.4, w: 4.2, h: 0.45 });
    C.GOALS.forEach((g, i) => {
      s.addShape(pres.ShapeType.rect, { x: 8.35, y: 3.05 + i * 1.75, w: 0.38, h: 0.38, fill: { color: WHITE }, line: { color: NAVY, width: 1.5 } });
      T(s, pairRuns(g.en, g.zh, 17), { x: 8.9, y: 2.95 + i * 1.75, w: 3.65, h: 1.65 });
    });
    s.addNotes('Last 3 minutes. Students write the two exit ticket answers at the bottom of the answer sheet (any language is fine) and tick the goals they met. Collect all answer sheets and leave them for the PE teacher.');
  }
  // bonus
  {
    const s = base('Extra time', '额外时间', 'Extra time? Bonus sheet', '还有时间？做附加题');
    card(s, 0.6, 2.25, 6.0, 4.7);
    T(s, [en('A. Sport scramble', { fontSize: 22, breakLine: true }), zh('运动名称拼字', { fontSize: 16, breakLine: true }), en(' ', { fontSize: 8, breakLine: true }),
      en('Unscramble 10 sports. The Chinese is a clue.', { fontSize: 18, bold: false, breakLine: true }), zh('把10个运动名称的字母排好。中文是提示。', { fontSize: 15, breakLine: true }), en(' ', { fontSize: 8, breakLine: true }),
      en('LABLTOOF  =  ?', { fontSize: 26, fontFace: HEAD, color: '1D7A46' })], { x: 0.9, y: 2.45, w: 5.5, h: 4.3 });
    card(s, 6.73, 2.25, 6.0, 4.7);
    T(s, [en('B. Word search', { fontSize: 22, breakLine: true }), zh('找单词', { fontSize: 16, breakLine: true }), en(' ', { fontSize: 8, breakLine: true }),
      en('Find 12 PE words: across, down or diagonally.', { fontSize: 18, bold: false, breakLine: true }), zh('找出12个体育单词：横向、纵向或斜向。', { fontSize: 15 })], { x: 7.03, y: 2.45, w: 5.5, h: 2.4 });
    s.addImage({ path: A.trophy, x: 8.9, y: 4.85, w: 1.7, h: 1.7 });
    s.addNotes('Only if there is time left over (or for early finishers during colouring). Answers to the scramble are on the next slide; the word search solution is on the teacher sheet.');
  }
  {
    const s = base('Extra time', '额外时间', 'Bonus answers: sport scramble', '附加题答案：运动名称拼字');
    const rows = C.SCRAMBLE.map(([sc, w, z], i) => [{ text: String(i + 1), options: { bold: true, color: MUTED } }, { text: sc, options: { color: MUTED } }, { text: w, options: { bold: true, color: NAVY } }, { text: z, options: { fontFace: ZH, color: MUTED } }]);
    const opt = { w: 5.95, colW: [0.5, 2.0, 2.15, 1.3], rowH: 0.62, fontSize: 18, fontFace: BODY, border: { type: 'solid', pt: 0.5, color: LINE }, fill: { color: WHITE }, valign: 'middle' };
    s.addTable(rows.slice(0, 5), { ...opt, x: 0.6, y: 2.3 });
    s.addTable(rows.slice(5), { ...opt, x: 6.78, y: 2.3 });
    s.addNotes('Students mark their own. The word search solution is on page 2 of the teacher sheet.');
  }

  const file = path.join(OUT, 'Y8CI_PE_Cover_Slides.pptx');
  await pres.writeFile({ fileName: file });
  console.log('slides:', n, file);
  fs.rmSync(TMP, { recursive: true, force: true });
})();
