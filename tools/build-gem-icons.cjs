#!/usr/bin/env node
/* build-gem-icons.cjs — 下載攻略頁需要的技能／輔助寶石官方圖示到 tree-app/assets/gems/
 *
 * 圖示索引來源：WebPoB 的 gem-icons/poe2.json（社群整理，圖檔本身為 GGG 官方 Art/2DArt 圖，
 * 由 PoEDB 鏡像；授權為 GGG 所有，非 WebPoB 的 MIT 碼）。每個寶石記錄官方圖檔 URL 與 sha256。
 *   目錄：https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/poe2.json
 *   圖檔：https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/art/<hash>.<ext>
 *
 * 用法：node tools/build-gem-icons.cjs [poe2-gem-icons-catalog.json]
 *   省略參數時自動抓取目錄；只下載 guide-data.js 用到的寶石（目前 50 個），已存在就略過。
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const WS = path.resolve(__dirname, '..');
const OUT = path.join(WS, 'tree-app', 'assets', 'gems');
const CAT_URL = 'https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/poe2.json';
const ART_BASE = 'https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/art/';

function fetchBuf(url, asText) {
  return new Promise((res, rej) => {
    const req = https.get(url, { headers: { 'User-Agent': 'poe2-guide-build' } }, (r) => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return fetchBuf(new URL(r.headers.location, url).href, asText).then(res, rej); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode + ' ' + url)); }
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => { const b = Buffer.concat(chunks); res(asText ? b.toString('utf8') : b); });
    });
    req.on('error', rej);
    req.setTimeout(60000, () => { req.destroy(new Error('timeout ' + url)); });
  });
}

(async () => {
  const arg = process.argv[2];
  const cat = JSON.parse(arg ? fs.readFileSync(arg, 'utf8') : await fetchBuf(CAT_URL, true));
  const gdTxt = fs.readFileSync(path.join(WS, 'guide-data.js'), 'utf8');
  const GD = JSON.parse(gdTxt.slice(gdTxt.indexOf('=') + 1).replace(/;\s*$/, ''));
  const ids = Object.keys(GD.gems || {});
  fs.mkdirSync(OUT, { recursive: true });
  let got = 0, skip = 0, fail = 0;
  for (const id of ids) {
    const ent = cat.icons && cat.icons[id];
    if (!ent) { console.warn('目錄沒有圖示：', id); fail++; continue; }
    const file = path.basename(ent);                 // <hash>.webp / .png
    const ext = path.extname(file);
    const dest = path.join(OUT, id + ext);
    if (fs.existsSync(dest)) { skip++; continue; }
    try {
      const buf = await fetchBuf(ART_BASE + file);
      if (buf.length < 200 || buf.length > 250 * 1024) throw new Error('unexpected size ' + buf.length);
      fs.writeFileSync(dest, buf);
      got++;
    } catch (e) { console.warn('下載失敗', id, e.message); fail++; }
  }
  console.log('gem icons →', OUT, '| ids', ids.length, '| downloaded', got, '| skipped', skip, '| failed', fail);
  process.exit(fail ? 1 : 0);
})();
