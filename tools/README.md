# tools/ — PoB2 1.0 天賦樹資料製作腳本

這個目錄保存「把 PoB2 1.0 天賦樹（`tree_1_0.lua`）＋ 6 份 PoB 構築轉成 `tree.html` 內嵌資料」的一次性腳本；
所有產出都已內嵌於 `../tree.html`，**開啟規劃器不需要任何腳本或伺服器**。若日後要換 PoB2 版本重建資料，可在此重跑：

| 檔案 | 用途 |
| :--- | :--- |
| `parse-lua.mjs` | 解析 PoB2 `tree_1_0.lua`（Lua table literal）→ JSON（節點、群組、`constants`、`classes`、`jewelSlots`、`skillOverrides` 等） |
| `finalize2.mjs` / `finalize-tree.mjs` / `merge-final.mjs` | 由 raw JSON 抽出檢視用幾何（`g,o,i`）與描述欄位（`N,s,f,a,cs,ve,op,uc,ga,gpp`），合併連線 `edges` |
| `stringify-tree.mjs` / `normalize-str.mjs` | 字串 interning：名稱表 `names`、詞綴表 `stats`，節點只存索引 |
| `builds-meta.mjs` | 從 `tools/_builds/b1..b6.xml`（`pob2 import <PoB> --format xml` 匯出）抽出各構築的 `nodes` 清單、等級與職業 |
| `assemble-data.mjs` | 把樹資料＋6 份構築組成 `{v:2, tree, builds}` JSON |
| `encode-tree.mjs` / `encode-str.mjs` | gzip + base64 可直接貼入 `tree.html` 的 `<script id="tree-data">` |
| `prune-groups.mjs` / `slim2.mjs` / `slim-tree.mjs` / `export-tree.mjs` / `validate-edges*.cjs` / `check-pob-pos.cjs` / `pob-note.cjs` | 開發過程中用到的中間實驗腳本（保留備查，可刪） |
| `_builds/` | 6 份 PoB 經 `pob2 import --format xml` 匯出的 XML 與 `builds-meta.json` |
| `build-tree-data.ps1` | 重建流程的 PowerShell 入口（依序呼叫上述 `.mjs`，需 Node 22） |
| `build-zh-tw-data.cjs` | 由官方 zh-TW overlay（`poe2-i18n-zh-TW.json`，WebPoB／GGG CDN 0.5.5.10，含 `treeOverlays["1_0"]`）抽出 1.0 天賦樹節點的中文名稱與詞綴，產生 `../tree-app/zh-tw-data.js`（中英對照用）|
| `build-guide-data.cjs` | 由 WebPoB `poe2-gems.json`／`poe2-classes.json`＋`../tree.html` 天賦樹＋`../tree-app/zh-tw-data.js` 產生 `../guide-data.js`：攻略頁名詞點擊彈窗（技能、輔助寶石、天賦、職業昇華）的中英名稱、等級、消耗、需求、詞綴、傷害範圍與說明 |

**資料集摘要**：`tree_1_0.lua`（263,634 B gz）→ 5,425 節點（4,916 主樹 ＋ 509 昇華）、2,015 群組、6,436 條連線、68 個珠寶插槽、2,182 個名稱、2,887 條詞綴；
座標公式沿用 PoB2：`x = group.x + R[orbit]·sin(2π·orbitIndex / skillsPerOrbit[orbit])`，`y = group.y − R[orbit]·cos(...)`。

## 注意事項（已知限制）

- 節點名稱與詞綴是 **PoE2 1.0 英文原文**（PoB2 內嵌的 `tree_1_0.lua` 不含繁中譯名）。
- 中英對照所需繁中譯名取自 `tree-app/zh-tw-data.js`（`window.POE2_ZH_TW`，來源為 GGG 官方 zh-TW overlay＋1.0 treeOverlays，透過 WebPoB 的 `poe2-i18n-zh-TW.json`）；少數無官方譯名節點（3 個 1.0 戰幫選項與 Sinister Jewel Socket）退回英文。
- 昇華天賦（Ascendancy）的平面座標在本資料中與主樹重疊（源自上游資料）；`tree.html` 目前以「只顯示本昇華」選項與昇華角色預設（Master at Arms）呈現。
- 6 份預設構築取自攻略裡的 `1.xml`～`6.txt`（經 `pob2 import --format xml`），其中部分為 Warrior（Titan／Warbringer）角色，切換職業下拉即可對應。
- 天賦點計數為單純計數（不模擬「多重大師」+6 武器組點數之換算）；屬性為職業基礎 ＋ 節點選項（力量／敏捷／智慧 +5）與昇華屬性節點累計的估算。

## v2（重做版）資料包

- `tree.html` 內嵌 `{v:3, tree, stages, builds}`：`tree` 為 PoB2 1.0 tree_1_0.lua 轉出的節點/群組/連線/名稱/詞綴；`stages` 為 README 6.3 的 Act 1–6 逐點清單（19/35/51/65/77/88 點）；`builds` 為 `tools/_builds/b1..b6.xml` 的 6 份 PoB 構築。
- 由 `extract3.cjs`（README 6.3 表格＋XML 抽取）與 `bundle-v3.cjs` 合成 `tree-v3.gz.b64`，輸出 `tree-v3.gz.b64` 內嵌於 `tree.html`（`bundle-v3.cjs` 重跑出的 payload 除了 `meta.built` 日期外與現有內嵌完全一致）；重建流程見 `build-tree-data.ps1`（舊版）與 git 歷史中的 `bundle-v3.cjs`、`extract3.cjs`。
- 節點座標公式與 PoB2 相同（group 中心 + orbit 半徑、角度），只在載入時計算。
