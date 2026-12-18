#!/usr/bin/env node
/* build-gem-icons.cjs — 下載「全部」PoE2 技能／輔助寶石官方圖示到 tree-app/assets/gems/
 *
 * 目的：不只目前攻略用到的 50 顆，而是把官方目錄裡的**所有**寶石圖示都準備好，
 *       將來寫其他昇華／職業的攻略時可直接用（`tree-app/gem-icons.json` 有 id → 檔名對照）。
 *
 * 圖示索引來源：WebPoB 的 gem-icons/poe2.json（社群整理；圖檔本身是 GGG 官方 Art/2DArt 圖，
 * 由 PoEDB 鏡像；授權屬 GGG，非 WebPoB 的 MIT 碼）。每個 gem id 記錄圖檔 URL 與 sha256。
 *   目錄：https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/poe2.json
 *   圖檔：https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/art/<hash>.<ext>
 *
 * 產出：
 *   tree-app/assets/gems/<hash>.<ext>   唯一圖檔（內容雜湊命名、去重；約 1,100 張）
 *   tree-app/gem-icons.json            { v, source, base, icons: { gemId: "<hash>.<ext>" }, stats }
 *
 * 用法：node tools/build-gem-icons.cjs [poe2-gem-icons-catalog.json]
 *   省略參數 = 自動抓目錄。已存在的圖檔會略過；--prune 會刪掉 assets/gems 內不在目錄的舊檔。
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const WS = path.resolve(__dirname, '..');
const OUT = path.join(WS, 'tree-app', 'assets', 'gems');
const MANIFEST = path.join(WS, 'tree-app', 'gem-icons.json');
const CAT_URL = 'https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/poe2.json';
const ART_BASE = 'https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/gem-icons/art/';
const CONCURRENCY = 8;

const agent = new https.Agent({ keepAlive: true, maxSockets: CONCURRENCY });
function fetchBuf(url, asText, tries = 3) {
  return new Promise((resolve, reject) => {
    const go = (left) => {
      const req = https.get(url, { headers: { 'User-Agent': 'poe2-guide-build' }, agent }, (r) => {
        if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
          r.resume();
          return fetchBuf(new URL(r.headers.location, url).href, asText, left).then(resolve, reject);
        }
        if (r.statusCode !== 200) {
          r.resume();
          if (left > 0) return setTimeout(() => go(left - 1), 400);
          return reject(new Error('HTTP ' + r.statusCode + ' ' + url));
        }
        const chunks = [];
        r.on('data', (c) => chunks.push(c));
        r.on('end', () => { const b = Buffer.concat(chunks); resolve(asText ? b.toString('utf8') : b); });
      });
      req.on('error', (e) => { if (left > 0) setTimeout(() => go(left - 1), 400); else reject(e); });
      req.setTimeout(60000, () => req.destroy(new Error('timeout ' + url)));
    };
    go(tries);
  });
}
async function mapLimit(items, limit, fn) {
  let i = 0; const out = new Array(items.length);
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  });
  await Promise.all(workers);
  return out;
}

(async () => {
  const args = process.argv.slice(2);
  const prune = args.includes('--prune');
  const catArg = args.find((a) => !a.startsWith('--'));
  const cat = JSON.parse(catArg ? fs.readFileSync(catArg, 'utf8') : await fetchBuf(CAT_URL, true));
  const icons = cat.icons || {};
  const ids = Object.keys(icons);
  const unique = [...new Set(Object.values(icons).map((p) => path.basename(p)))];

  fs.mkdirSync(OUT, { recursive: true });
  let got = 0, skip = 0, fail = 0; const failed = [];
  await mapLimit(unique, CONCURRENCY, async (file) => {
    const dest = path.join(OUT, file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 200) { skip++; return; }
    try {
      const buf = await fetchBuf(ART_BASE + file, false);
      if (buf.length < 200 || buf.length > 250 * 1024) throw new Error('unexpected size ' + buf.length);
      fs.writeFileSync(dest, buf); got++;
    } catch (e) { fail++; failed.push(file + ': ' + e.message); }
  });

  // 對照表（只收實際存在的圖檔）
  const map = {};
  for (const id of ids) {
    const file = path.basename(icons[id]);
    if (fs.existsSync(path.join(OUT, file))) map[id] = file;
  }
  const manifest = {
    v: 1,
    source: 'WebPoB gem-icons/poe2.json（圖檔為 GGG 官方 Art/2DArt，PoEDB 鏡像；© Grinding Gear Games）',
    catalog: CAT_URL,
    base: 'tree-app/assets/gems/',
    stats: { gemIds: ids.length, mapped: Object.keys(map).length, files: unique.length, uniquePresent: unique.filter((f) => fs.existsSync(path.join(OUT, f))).length },
    icons: map,
  };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest) + '\n', 'utf8');

  if (prune) {
    const keep = new Set(unique);
    for (const f of fs.readdirSync(OUT)) if (!keep.has(f)) { fs.unlinkSync(path.join(OUT, f)); console.log('pruned', f); }
  }
  console.log('gem icons →', OUT);
  console.log('catalog ids', ids.length, '| unique files', unique.length, '| downloaded', got, '| skipped', skip, '| failed', fail);
  console.log('manifest', MANIFEST, '| mapped', Object.keys(map).length, '| present', manifest.stats.uniquePresent);
  if (failed.length) { console.warn('failed sample:', failed.slice(0, 8)); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
