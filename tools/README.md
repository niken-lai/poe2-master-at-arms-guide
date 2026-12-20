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
| `build-switchable-variants.cjs` | 把 PoB2 `isSwitchable` 節點的 `options` 職業／昇華鍵（`opk`）與選項專屬圖示 rect（`op[].r`）補進 `../tree.html` 內嵌 payload（原本轉換時 class key／icon 被丟掉，導致天賦內容顯示成別的職業）。來源：repo `tree_1_0.lua`（經 `parse-lua.mjs`）＋ `<TreeData>/tree.lua.json` 的 `spriteCoords['skills.webp']`。用法：`node tools/build-switchable-variants.cjs "<TreeDataDir>"` |
| `verify-tree-pob.cjs` | 以 PoB2 資料全面複檢 `../tree.html` 天賦樹：5,425 節點 ×（12 職業＋27 昇華）＝211,575 筆比對名稱／詞綴／圖示 rect（含 `isSwitchable` 變體）＋ 175 個 switch 節點 `opk` 順序 ＋ zh-TW 選項譯名覆蓋。用法：`node tools/verify-tree-pob.cjs "<TreeDataDir>"` |
| `build-guide-data.cjs` | 由 WebPoB `poe2-gems.json`／`poe2-classes.json`＋`../tree.html` 天賦樹＋`../tree-app/zh-tw-data.js` 產生 `../guide-data.js`：攻略頁名詞點擊彈窗（技能、輔助寶石、天賦、職業昇華）的中英名稱、等級、消耗、需求、詞綴、傷害範圍與說明 |
| `build-gem-loadouts.cjs` | 由 `buildplanner/stage-skills.json`＋`../guide-data.js` 產生 `../gem-loadout-data.js`（`window.POE2_GEM_LOADOUTS`）：`../gems.html` 每幕技能寶石配置（Act 1–6 技能組／輔助連線／替代、武器組、精神預算與已用、支援寶石容量、寶石優先級、循環、備註） |
| `build-gem-icons.cjs` | 下載**全部** PoE2 技能／輔助寶石官方圖示（WebPoB `gem-icons/poe2.json` 目錄：1,360 個 gem id → 1,119 個唯一圖檔，內容雜湊命名放 `../tree-app/assets/gems/`，約 3.2MB）＋產生 `../tree-app/gem-icons.json` 對照表；`--prune` 可清掉目錄外的舊檔。來源為 PoEDB 鏡像的 GGG `Art/2DArt/SkillIcons` 圖 |
| `build-tree-art.cjs` | 由 PoB2 `TreeData`（`skills.webp`、`frame.webp`、`tree.lua.json`）產生 `../tree-app/art-data.js` 與 `../tree-app/assets/{skills,frame}.webp`：**PoE2 遊戲原版節點圖示／外框**（與 poe2db.tw 顯示的是同一批 GGG `Art/2DArt` 圖），含節點 → 圖示 rect／外框種類對照（`icon`／`nodeOverlay`／`node.type`，共 4,990 個活節點）|
| `build-asc-art.cjs` | 由 PoB2 `TreeData`（`background-<class>.webp`、`group-background.webp`、`tree.lua.json`）匯出**所有職業／昇華立繪**：`../tree-app/assets/asc/<class>-<asc>.webp`（27 昇華＋10 職業，512×512 webp）＋官方圓框 `ring-tree.webp`／`ring-tree-active.webp`，並產生 `../tree-app/asc-art.js`（`window.POE2_ASC_ART`）。編碼用無頭 Chrome（需 Node 22＋本機 Chrome/Edge，可用環境變數 `CHROME` 指定）|

**資料集摘要**：`tree_1_0.lua`（263,634 B gz）→ 5,425 節點（4,916 主樹 ＋ 509 昇華）、2,015 群組、6,436 條連線、68 個珠寶插槽、2,182 個名稱、2,887 條詞綴；
座標公式沿用 PoB2：`x = group.x + R[orbit]·sin(2π·orbitIndex / skillsPerOrbit[orbit])`，`y = group.y − R[orbit]·cos(...)`。

## 注意事項（已知限制）

- 節點名稱與詞綴是 **PoE2 1.0 英文原文**（PoB2 內嵌的 `tree_1_0.lua` 不含繁中譯名）。
- 中英對照所需繁中譯名取自 `tree-app/zh-tw-data.js`（`window.POE2_ZH_TW`，來源為 GGG 官方 zh-TW overlay＋1.0 treeOverlays，透過 WebPoB 的 `poe2-i18n-zh-TW.json`）；少數無官方譯名節點（3 個 1.0 戰幫選項與 Sinister Jewel Socket）退回英文。
- 昇華天賦（Ascendancy）的平面座標在本資料中與主樹重疊（源自上游資料）；`tree.html` 目前以「只顯示本昇華」選項與昇華角色預設（Master at Arms）呈現。
- 6 份預設構築取自攻略裡的 `1.xml`～`6.txt`（經 `pob2 import --format xml`），其中部分為 Warrior（Titan／Warbringer）角色，切換職業下拉即可對應。
- 天賦點計數為單純計數（不模擬「多重大師」+6 武器組點數之換算）；屬性為職業基礎 ＋ 節點選項（力量／敏捷／智慧 +5）與昇華屬性節點累計的估算。

## v2（重做版）資料包

- `tree.html` 內嵌 `{v:3, tree, stages, builds}`：`tree` 為 PoB2 1.0 tree_1_0.lua 轉出的節點/群組/連線/名稱/詞綴；`stages` 為 README「天賦與昇華速查」的 Act 1–6 逐點清單（19/35/56/70/77/88 點；2026-12-19 起 Act 1–3 跟文檔 1–30 天賦圖（NOTES §9.5）、Act 4 跟 8/101 後期圖（§9.6），`act4.remove` 為退款節點）；`builds` 為 `tools/_builds/b1..b6.xml` 的 6 份 PoB 構築。
- 由 `extract3.cjs`（README 6.3 表格＋XML 抽取）與 `bundle-v3.cjs` 合成 `tree-v3.gz.b64`，輸出 `tree-v3.gz.b64` 內嵌於 `tree.html`（`bundle-v3.cjs` 重跑出的 payload 除了 `meta.built` 日期外與現有內嵌完全一致）；重建流程見 `build-tree-data.ps1`（舊版）與 git 歷史中的 `bundle-v3.cjs`、`extract3.cjs`。
- 節點座標公式與 PoB2 相同（group 中心 + orbit 半徑、角度），只在載入時計算。

## 天賦樹美術（tree-app/art-data.js ＋ tree-app/assets/）

- 素材：`<PoB2>/TreeData/skills.webp`（節點圖示圖集 1176×1606，663 張）、`frame.webp`（外框圖集 603×571，40 個外框：小點／核心／基石／珠寶／昇華／Oracle／Blighted…）。
- 節點外框種類（`kinds`）依 PoB2 `PassiveTree.lua` 判定順序：`ClassStart` → `AscendClassStart` → `OnlyImage`（本站略過）→ `Socket` → `Keystone` → `Notable` → `Normal`，並優先採用節點自帶的 `nodeOverlay`（昇華／Oracle／Blighted／JewelSocketAlt）。
- 圖示與外框的**世界尺寸**沿用 PoB2 `GetNodeTargetSize`：小點 圖示 37／外框 54、核心 54／80、基石 82／120、珠寶 76／76、昇華 37／80 與 54／100、昇華起點（AscendancyMiddle）50。
- 重建方式（需要 PoB2 原始 `TreeData`，本機路徑 `build/pob_src/TreeData`）：
  `node tools/build-tree-art.cjs "<TreeData 目錄>"`（會覆寫 `tree-app/art-data.js`、`tree-app/assets/*.webp`）。
- 站上內嵌的樹（`tree-embed.gz.b64`，5,425 節點）比 pob_src 快照多 3 個 1.0.0b 節點（Master at Arms 戰幫選項 Redblade／Mutewind／Brinerot，官方資料 `icon=""`）：腳本會讀 `tree-embed.gz.b64` 補種類，並借用同群組多選項母節點（Lessons in War）的圖示。
- 顯示風格參數（`tree-app/app.js` `PAL`）：底色 `#111113`、預設連線 `rgba(155,162,175,.42)`、已配置 `#ffd54f`、武器組 `#ff6b6b`／`#4ade80`／`#58b4ff`、搜尋 `#38bdf8`、hover `#ffffff`（皆取自 poe2db.tw 天賦樹；同軌道相鄰節點沿軌道畫弧）。

## 中央立繪（tree-app/assets/asc/ ＋ tree-app/asc-art.js）

- 來源：`TreeData/background-<class>.webp`（每張 3000×3000，sprite 名 `class<Class>:Class0..3`，每格 1500×1500；女巫 4500×3000 有 Class0..4）。
  `Class0` = 職業立繪；`Class1..N` = 各昇華立繪，對照取自 `tree.lua.json` 的 `classes[].background.image` / `classes[].ascendancies[].background.image`。
- 產出：`asc-art.js` 的 `asc[昇華 id]`（27 個，含 `Abyssal Lich`）／`cls[職業名]`（10 個）→ `assets/asc/` 檔名；`rings.tree`／`rings.active` = `group-background.webp` 的 `BGTree`／`BGTreeActive`（官方 2000 圓框與金色細環）。
- 繪製（`tree-app/app.js` 的 draw）：主天賦樹在樹心 `(0,0)` 畫所選昇華立繪（1500×1500 世界單位，同 PoB2 `class.background` 尺寸）＋圓框 2000（旋轉對準職業起點）；昇華樹則把立繪置中於該昇華節點範圍。切換「昇華」下拉即換圖（`ascArtFor()`）。
- 重建：`node tools/build-asc-art.cjs "<TreeData 目錄>"`（覆寫 `tree-app/assets/asc/*` 與 `tree-app/asc-art.js`）。

## 攻略頁彈窗 logo（官方圖片）

- `guide-data.js` 每個項目多了圖片欄位：`gems[].icon`（`tree-app/assets/gems/<hash>.<ext>`，由 `gem-icons.json` 雜湊檔名對照）、`gems[].color`（寶石顏色 → 徽章外框色 red／green／blue／white）、
  `passives[].icon`＋`frame`（`tree-app/assets/skills.webp`／`frame.webp` 的 rect，取「已配置」外框）＋`iconSize`／`frameSize`（PoB2 `GetNodeTargetSize`，用來算圖示與外框比例）、
  `ascendancies[].art`／`classes[].art`（`tree-app/assets/asc/*.webp`，512×512）；頂層 `art` 為圖集尺寸。
- `guide-data.js` 另有完整索引（不影響頁面，給將來其他昇華／職業攻略直接引用）：
  `artIndex.ascendancies`（全部 **27 昇華**：en／zh／classEn／classNameZh／art）、`artIndex.classes`（全部 **10 職業**：en／zh／art）、
  `gemIconIndex`（`base`／`manifest`／`gemIds` 1360／`files` 1119）。
- `index.html` 彈窗：寶石＝圓形（主動）／圓角方（輔助）官方圖示＋顏色外框；天賦＝官方節點圖示（依比例縮小）＋官方外框（上層）；昇華／職業＝官方立繪＋金環；缺圖時退回原本的字母徽章。

- 重建：先 `node tools/build-gem-icons.cjs [poe2-gem-icons-catalog.json] [--prune]`（下載全部圖示＋更新 `gem-icons.json`），再跑 `node tools/build-guide-data.cjs <poe2-gems.json> <poe2-classes.json>`。
- **2026-12-18 補**：`guide-data.js` 追加 5 個 1–31 充能斬開荒寶石彈窗（`浴血之刃`／`元素專注`／`防禦姿態`／`閃電同調`／`風切突刺`；資料取自 `pob2 data gem`＋`gem-icons.json`）；`build-guide-data.cjs` 的 `GEM_ALIASES` 已補同名 alias 與簡體別名（浸血之刃等），下次用 WebPoB `poe2-gems.json` 重建時會一併帶入（本次來源檔不在本機，是以一次性腳本寫入 JSON）。
- **2026-12-19 補（56 節點天賦樹）**：Act 1–3 改用文檔 1–30 天賦圖後，README 新提到的節點與 PDF 技能都補進彈窗：`PASSIVE_ALIASES` 新增 `投射物傷害` #59915、`殘酷無情` #44605、`彈射` #41210、`雙手武器：傷害` #14997、`擊中時獲得盛怒` #55746、`鎮壓` #25513、`不痛不癢`／`舉重若輕` #44836；`VE_ZH[44836]` 與 `n.op` 支援多選項節點（舉重若輕＝Effortless Grace／不痛不癢＝Feel no Pain 的繁中詞綴）。`GEM_ALIASES` 新增 `召喚侍從`（`poe2_summonsquire`）、`裂地斬`（`poe2_earthrend`）、`劇變`（`poe2_upheavalsupport`）、`卡古蘭戰旗`（`poe2_kalguuranstandard`）。另補 `分量`（`poe2_heftsupport`／`Heft`／`势大力沉`）——stage-skills 有用到但之前沒有對照。以 WebPoB `poe2-gems.json` 重跑 `build-guide-data.cjs` → `guide-data.js` **60 寶石／19 天賦／197 別名**（原本 55／12／165）。**注意**：來源 JSON 不在 repo，重跑前先下載 `https://raw.githubusercontent.com/zhnpeng/WebPoB/main/apps/web/public/data/{poe2-gems,poe2-classes}.json`。
- **天賦樹階段預算**：`tree-app/app.js` 的 `stageBudget()` 主天賦上限改為直接讀內嵌 `DB.stages[].pointEnd`（不再硬寫 51），且 `state.budget.mode === 'auto'` 現在真的套用階段預算（主天賦 19／35／56／70／77／88、武器組 4／8／12／16／24／24、昇華 0／2／4／6／8／8）；之前 `state.budget` 固定 88／24／8 會蓋掉它。說明視窗的階段點數也由 `DB.stages` 動態產生。
- **內嵌 stages 改回累計**：`d43698b` 把 `tree.html` 的 `stages[].nodes` 換成「每幕新增節點」（如 `tools/buildplanner/stages.json` 的格式）後，`applyStage()` 在 Act 2+ 只拿到當幕 16～21 個節點、缺少前面各幕路徑，`sanitizeSet()` 會把主天賦整段丟掉（只留昇華點，預算顯示 `主天賦 0`）。現在 `boot()` 會把 `DB.stages[].nodes` 依序聯集成 `nodesCum`，`applyStage()` 改讀 `nodesCum`（若 payload 本來就是累計，聯集結果不變）。**之後改 `stages.json` 再更新 `tree.html` 內嵌時，不必再手動轉累計**。
- 全部官方圖片素材現況：寶石圖示 **1,119 檔／1,360 gem id**（WebPoB `poe2-gems.json` 的 1,366 個 id 中 1,352 有圖；缺的 14 個是內部 meta／player 佔位 id，如 `poe2_supportmetacast…player`、`poe2_thornsplayer`）、節點圖示 **5,425 節點（4,990 活節點）＋34 外框＋2 圓框**、昇華立繪 **27**、職業立繪 **10**。

## 技能寶石欄目（`gems.html`，2026-12-19 新增）

參照 Mobalytics「技能寶石」分頁排版，在攻略站新增 `../gems.html`（攻略首頁導覽與 README 都有入口）：

| 元素 | 內容 |
| :--- | :--- |
| 分頁 | **Act 1–6** 六幕（附 Lv 區間）；`?act=act3` 可深層連結，會記住上次分頁 |
| 統計列 | **支援寶石容量** `Str／Dex／Int`（每顆唯一輔助 = 5 點對應顏色屬性；紅力量／綠敏捷／藍智慧，與 Mobalytics 同算法）、**精神預算**（已用／該幕可得）、技能組／唯一輔助數 |
| 技能卡 | 官方寶石圖示（圓形主動／圓角方輔助＋紅綠藍白外框）、組別編號徽章、名稱（可點開詳情）、武器組標籤、`N 連`、`精神 N`、一行說明、輔助列（圓形圖示＋名稱）、`↔` 替代／二選一（Act 1 `閃電同調`、`戰爭之旗`；震波圖騰 `堅韌圖騰 II`；Act 3–4 `清晰 I` 待 Act 5 100 精魂） |
| 寶石優先級 | 可收合；該幕用到的唯一寶石圓形圖示＋順序編號（主技能 → 輔助 → 替代） |
| 循環 | 清圖／打王／位移／保命等列，寶石以小膠囊（圖示＋名稱）內嵌，可點 |
| 備註 | 該幕取得順序、精魂分配、轉型時機 |
| 右側 | 本幕快照、各幕快速切換、相關頁面；< 980px 收合到主欄下方 |
| 互動 | 分頁切換、`折疊技能／展開技能`、優先權收合、點任何寶石開官方詳情彈窗（沿用 `guide-data.js`）、Esc 關閉 |

- 資料：`../gem-loadout-data.js`（`node tools/build-gem-loadouts.cjs` 產生；來源 `buildplanner/stage-skills.json`＋`guide-data.js`）。
- 規則：Act 1／Act 2 用 stage-skills `act1`／`act2`；Act 3–6 用階段 `B`，依各幕等級上限過濾 `minLevel`（Act 3–4 不含 Lv58 `緊急時刻`；`清晰 I` 需 100 精魂，Act 5 起才列入）。精魂合計驗證：30／30／60／60／100／100。
- 產生器會檢查：所有 skill／support／alt 名稱都對得到 `guide-data.js` 的 gem id、每幕 `spiritUsed === spiritBudget`；有問題會列出並以非 0 結束。
- **共用網站 Header（`#siteTop`，2026-12-19）**：`gems.html` 與 `tree.html` 用同一個 Header（品牌 `PoE2 1.0 武器大師 開荒攻略`＋`攻略首頁／技能寶石／天賦樹規劃器／純文字 MD`，目前頁面 `aria-current="page"` 高亮）。`tree-app/style.css` 的 `--siteH` 預設 58px（`app.js` `layoutChrome()` 量測 `#siteTop` 實際高度後覆寫）；`#topbar`、`#stagebar`、`#canvaswrap`、`#right`、`#focus-banner` 全部加上 `--siteH` 位移，桌機／iPad 實測不重疊。
- **核心天賦順序列（`#orderbar`，2026-12-20）**：`tree.html` 階段列下方新增 Mobalytics 風格的順序列：`app.js` `boot()` 由 `stages[].nodes`／`remove` 累積出 `nodesOrder`，`orderListForState()` **只保留核心天賦（`fl.notable`）＋基石天賦（`fl.keystone`）**（依使用者要求，不含小型天賦／屬性點），`renderOrderBar()` 按攻略逐點順序排成 **1→N**（圓形官方節點圖示 `skills.webp` 精靈圖＋順序編號；Act 1–6 = **2／6／11／15／15／15** 個核心天賦；title 另註「攻略第 N 點」）。**點擊** → `locateOrderNode()`：`focusNode(id, ≥0.72)` 置中、畫布金色光環＋focus banner、顯示節點 tooltip（觸控開底部面板）、該項高亮並 `scrollIntoView`；**hover** 顯示詞綴提示；左右按鈕／滾輪可捲動。非 Act 模式（自由／構築）顯示提示文字；在昇華樹點順序會先切回主天賦樹再定位。CSS 新增 `--orderH`（`layoutChrome()` 量測 `#orderbar` 高度），`#canvaswrap`／`#right`／`#focus-banner` 一併加位移。

## 2026-12-20：可切換天賦（`isSwitchable`）內容錯誤修正＋PoB2 全樹複檢

- **錯誤現象**：天賦樹 tooltip 把 `#59915` 顯示成 `投射物傷害 Projectile Damage`（10% increased Projectile Damage），`#44605` 顯示 `殘酷無情 Remorseless`，`#41210` 顯示 `彈射 Ricochet`；下面再列「可選：Attack Damage／Projectile Damage」。但決鬥者（Duelist）在遊戲／PoB2 實際得到的是 **攻擊傷害（Attack Damage）**、**勇氣和榮耀（Guts and Glory）**、**攻擊傷害和速度（Armed to the Teeth）**（連圖示都不同）。
- **根因**：PoB2 `PassiveSpec.lua:1669-1675` 會對 `isSwitchable` 節點取 `options[curClassName]`（沒有才取 `options[curAscendClassName]`）取代基礎節點。1.0 樹有 **175 個 switch 節點、240 個選項**（選項間 95 個名稱不同、92 組詞綴不同、105 個圖示不同）。舊的 payload 轉換把 `options` 的職業鍵與 `icon` 丟掉、只留下陣列（`op`），前端也只讀基礎節點（多為傭兵版本），並把 `op` 當成使用者的「可選」；另外 `n.op` 有值就當屬性點的判斷也把 switch 小型節點誤判成「屬性點」。
- **修正**：
  1. `build-switchable-variants.cjs`：payload 的 175 個 switch 節點補 `opk`（與 `op` 同序的職業／昇華鍵）及 `op[i].r`（選項專屬圖示 rect，105 個）。
  2. `tree-app/app.js`：`applyClassVariants()` 在每次 `sync()` 依 `state.className` → `state.ascendancy` 解析選項，設定 `_name/_s/_optId/_icon`；`nameOf/statsOf/zhNameOf/zhStatsOf/nodeIconRect` 使用解析結果；`renderTip` 對 switch 節點不再顯示「可選」，改標「內容依職業／昇華切換」；`isAttrNode` 排除 switch 節點。切換職業／昇華即時更新（例：Mercenary 回到基礎 Projectile Damage／Remorseless；Druid #1143→Life Regeneration；Abyssal Lich #2516→Steward of Kulemak）。
  3. `build-zh-tw-data.cjs` 可加第二個參數（poe2db 1.0 `data_tw.json`）→ 用 `skillOverrides` 補 318 個選項 id 的繁中譯名（GGG zh-TW overlay 只有基礎節點）；`zh-tw-data.js` names 5,300／stats 5,199。
  4. `build-guide-data.cjs`：攻略頁天賦彈窗改依決鬥者解析（`typeOfNode` 用 flags、`buildPassive` 取 `options.Duelist` 的名稱／詞綴／圖示／繁中），`PASSIVE_ALIASES` 加入決鬥者名稱（攻擊傷害／勇氣和榮耀／近戰傷害／攻擊傷害和速度／從容優雅），保留舊名查詢；重建後 guide-data 60 寶石／20 天賦／206 別名。
  5. README／NOTES 的 Act 1 天賦名稱同步更正（舊稱保留於勘誤註記）。
- **複檢結果**（`node tools/verify-tree-pob.cjs "<TreeDataDir>"`）：payload 5,425 節點、switch 175／選項 240、opk 順序 0 不符；**39 情境（12 職業＋27 昇華）×5,425 節點 = 211,575 筆**：名稱 0 不符、詞綴 0 不符、圖示 0 不符（3 個 PoB2 TreeData 未收錄的 1.0.0b 節點略過圖示，117 筆）；zh-TW 選項需翻譯 95/95 全覆蓋。
- **決鬥者 Act 1–6 路線受影響的 9 個節點**：`59915／2455／48588／13081` Projectile Damage→**Attack Damage**；`44605` Remorseless→**Guts and Glory**；`8092／59028／43578` Projectile Damage→**Melee Damage**；`41210` Ricochet→**Armed to the Teeth**（另 #44836 → Effortless Grace／從容優雅）。

## BuildPlanner `.build` 產生器（`build-buildplanner.cjs`，2026-12-18 新增）

- 產生 `../buildplanner/*.build`（8 檔：6 幕開荒 19–88 點 ＋ `武器大師 Lv94 終局推薦（格擋 40%）` ＋ `武器大師 Lv94 碎地重擊（餘震 84%）`），並複製到 `Documents\My Games\Path of Exile 2\BuildPlanner`。
- 輸入：`buildplanner/stages.json`（Act 1–6 共 88 點，舊 `tree/stages.json` 原樣搬入）、`buildplanner/stage-skills.json`（**2026-12-18 起 Act 1、Act 2 讀各自的 `act1`／`act2` 條目**：`浴血之刃`＋`充能斬`＋`風切突刺`＋精魂二選一；Act 3–6 仍用階段 `B`，依 `minLevel` 略過 Act 3–4 的緊急時刻）、`buildplanner/passive-ids.json`（數字節點 ID → `.build` 字串 ID，5,422 個，源自 GGG `poe2-skilltree-export`）、`tree_1_0.lua`（連通性）、`../pob/optimized-endgame-ws2-block*.txt`（終局樹＋技能組，直接解 PoB2 分享碼）。
- 指令：`node tools/build-buildplanner.cjs`；選項 `--no-game-copy`、`--out-dir <dir>`、`--refresh-ids "<GGG data.json>"`。報告在 `tools/buildplanner/last-report.json`；舊的 15/12 `.build`（`Master at Arms - Level … - Guide.build`）由腳本自動清除。
- 注意：遊戲內 Build Planner 沒有武器組／昇華點數模型；`.build` 只是「一次點完的清單」。輸出檔名與 `name` 皆為中文（`武器大師 Lv94 …`）。
