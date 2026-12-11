// Chromium with Google Fonts served through curl (the sandbox browser does not use the proxy itself).
// Fonts are cached in FONT_CACHE (default: ./fontcache next to this file, not committed).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const FC = process.env.FONT_CACHE || path.join(__dirname, 'fontcache');
fs.mkdirSync(FC, { recursive: true });
function get(u, ua) {
  const k = crypto.createHash('sha1').update(u).digest('hex'), b = path.join(FC, k), m = b + '.ct';
  if (!fs.existsSync(b)) fs.writeFileSync(m, execFileSync('curl', ['-sS', '-L', '--max-time', '60', '-A', ua, '-o', b, '-w', '%{content_type}', u]).toString());
  return { body: fs.readFileSync(b), ct: fs.readFileSync(m, 'utf8') };
}
async function open() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const ua = await (await ctx.newPage()).evaluate(() => navigator.userAgent);
  await ctx.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async r => {
    try { const x = get(r.request().url(), ua); await r.fulfill({ status: 200, body: x.body, headers: { 'content-type': x.ct, 'access-control-allow-origin': '*' } }); } catch { await r.abort(); }
  });
  return { browser, ctx };
}
module.exports = { open };
