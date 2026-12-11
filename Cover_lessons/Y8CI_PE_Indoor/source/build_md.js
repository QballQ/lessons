// Write the lesson as markdown (Y8CI_PE_Indoor_Cover.md) from content.js, so the text matches the slides and PDFs.
// Usage: node build_md.js [outDir]
const fs = require('fs'), path = require('path');
const C = require('./content.js');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const L = [];
const p = (...x) => L.push(...x);
p(`# Year 8 ${C.CLASS} PE | Indoor cover lesson | ${C.TITLE.zh}`, '',
  `${C.TITLE.en} | 40 minutes | In the classroom: no kit, no equipment`,
  'Chinese text status: draft, needs native-speaker check', '',
  '## Files', '',
  '| File | What it is | Print |', '|---|---|---|',
  '| `Y8CI_PE_Cover_Teacher_sheet.pdf` | Plan, tips and answer key (2 pages) | 1 copy |',
  '| `Y8CI_PE_Cover_Slides.pptx` | 42 slides, one question per slide, speaker notes for the cover teacher | On the board |',
  '| `Y8CI_PE_Cover_Question_booklet.pdf` | All 24 questions and the tie-breaker (2 pages) | 1 per team, double-sided (about 8) |',
  '| `Y8CI_PE_Cover_Answer_sheet.pdf` | Answer grid, scores and exit ticket (1 page) | 1 per student |',
  '| `Y8CI_PE_Cover_Colouring_sheets.pdf` | 4 designs: sports mandala, sports honeycomb, "Breathe, focus, play", design your team kit | About 10 of each |',
  '| `Y8CI_PE_Cover_Bonus_sheet.pdf` | Sport scramble and word search, for early finishers or a longer lesson | About 10 |', '',
  'Rebuild everything from `source/` (see the comment at the top of each script): `build_print.js` (PDFs), `build_slides.js` (PowerPoint), `build_md.js` (this file). All text lives in `source/content.js`.', '',
  '## Learning goals', '');
C.GOALS.forEach(g => p(`- ${g.en} ${g.zh}`));
p('', '## Timeline', '', '| Min | What happens |', '|---|---|');
C.PLAN.forEach(x => p(`| ${x.min} | ${x.en} ${x.zh} |`));
p('', '## Quiz rules', '');
C.RULES.forEach(r => p(`- ${r.en} ${r.zh}`));
p('', 'Scoring: 6 questions per round plus 1 calm team bonus point = 7 per round, 28 in all.', '');
C.ROUNDS.forEach((r, ri) => {
  p(`## Round ${ri + 1}: ${r.en} | 第${ri + 1}轮：${r.zh}`, '');
  r.qs.forEach((q, i) => {
    p(`${ri * 6 + i + 1}. ${q.en} ${q.zh}`);
    p('   ' + q.opts.map((o, k) => `${'ABCD'[k]}) ${o[0]}${o[1] ? ' ' + o[1] : ''}`).join(' · '));
    p(`   **Answer: ${q.a}, ${q.ans}** (${q.ansZh}). ${q.fact} ${q.factZh}`, '');
  });
});
p('## Tie-breaker', '', `${C.TIEBREAK.en} ${C.TIEBREAK.zh}`, '', `**Answer: ${C.TIEBREAK.ans}** (${C.TIEBREAK.ansZh}).`, '');
p('## Box breathing', '');
C.BREATHING.steps.forEach(s => p(`- ${s.en} ${s.zh}`));
p(`- ${C.BREATHING.repeat.en} ${C.BREATHING.repeat.zh}`, '', `${C.BREATHING.why.en} ${C.BREATHING.why.zh}`, '');
p('## Mindful colouring', '');
C.COLOURING_RULES.forEach(r => p(`- ${r.en} ${r.zh}`));
p('', '## Exit ticket (on the answer sheet)', '');
C.EXIT.forEach(e => p(`- ${e.en} ${e.zh}`));
p('- Today I can 今天我能: Goal 1 目标1 ☐ Goal 2 目标2 ☐', '');
p('## Bonus sheet', '', '**A. Sport scramble** (answers)', '');
C.SCRAMBLE.forEach(([s, w, z], i) => p(`${i + 1}. ${s} = **${w}** ${z}`));
p('', '**B. Word search**: ' + C.WORDS.map(([w, z]) => `${w} ${z}`).join(', ') + '. Solution grid on page 2 of the teacher sheet.', '');
fs.writeFileSync(path.join(OUT, 'Y8CI_PE_Indoor_Cover.md'), L.join('\n'));
console.log('markdown written');
