# tree/ — 互動天賦樹模組資料與程式（v1.1）

`tree.html`（站台根目錄）使用的被動天賦樹模組，功能對齊 Mobalytics 的天賦樹區塊：

| 檔案 | 說明 |
| :--- | :--- |
| `poe2-tree.json` | PoE2 1.0 資料：主天賦樹 4,916 節點／5,920 連線（x/y 座標、名稱、詞綴、類型）＋ 12 職業起始點 ＋ **26 棵昇華樹**（509 節點、36 連線／棵，另附自動排版座標） |
| `presets.json` | 6 份 PoB 角色配置（主要／武器組一／武器組二 節點清單、點數上限、poe.ninja 連結、昇華名稱） |
| `stages.json` | 攻略 6.3 的 Act 1–6 逐點主天賦配置（19／16／16／14／12／11 = 88 點，累積後為 19/35/51/65/77/88） |
| `tree.js` | Canvas 2D 渲染器＋互動邏輯（縮放、平移、hover、配置／取消、連通性檢查、三組武器天賦、昇華分頁、階段分頁、PoB 匯入、搜尋、重點節點跳轉） |
| `tree.css` | 模組樣式 |

## 資料來源與座標公式

- 天賦樹：`pob2`（0.2.x）內建的 PoE2 1.0 資源 `assets/ssot/data/tree_1_0.lua.gz`，以 Lua→JSON 解析後精簡為 `poe2-tree.json`。
- 主樹節點座標採 **PathOfBuilding-PoE2**（`src/Classes/PassiveTree.lua` 第 573 行）的公式：

  ```
  angle  = orbitAnglesByOrbit[orbit + 1][orbitIndex + 1]
  radius = orbitRadii[orbit + 1]
  x = group.x + sin(angle) * radius
  y = group.y - cos(angle) * radius
  ```

  （Lua 1-based 索引 → JSON 內 `orbitAnglesByOrbit` / `orbitRadii` 的 key 就是 1 起始，故取 `orbit+1`、`orbitIndex+1`。）
- 昇華節點在原始資料中沒有可直接使用的平面座標（選擇群全部疊在同一 group 中心），因此改由建置腳本做分層排版：
  BFS 深度 → 以「父節點 → 所屬 group（選擇群）→ id」排序 → 每個選擇群排成 2 欄（>6 個排 3 欄）網格 → 各列置中。
- 未纳入主樹：`isOnlyImage` 的 masteries（重疊圖示，435 個）與昇華節點（改放 `ascendancies` 區塊）。
- 配置：`pob/*.txt`（PoB2 匯入碼）解出 `<Spec nodes>`、`<WeaponSet1 nodes>`、`<WeaponSet2 nodes>`，點數上限取自 `pob2 tree inspect --fields points`。
- 階段：解析 `README.md` 第 6.3 節的逐點表格產生 `stages.json`。

## 功能一覽

- **縮放／平移**：滾輪（游標為中心）、`＋`／`－`、雙指 pinch、拖曳、`⛶` 全樹、`◎` 回起點、鍵盤 `+` `-` `0`。
- **互動**：hover 顯示名稱／類型／詞綴／節點 ID／狀態；點擊配置、再點取消；配置需與已配置節點相鄰；取消時若會切斷其他已配置節點會被拒絕。
- **主要／武器組一／武器組二**：點右侧模式鈕決定新配置要進哪一組，三色區分，各自計算點數上限（上限取自 PoB 的 `usedMax`、`weaponSets[].max`）。
- **昇華分頁**：狀態列「主天賦樹 / 昇華：<職業昇華>」切換；顯示該昇華的完整節點圖與已配置狀態，可點擊配置（不限點數，僅顯示節點數）。
- **Act 1→6 階段分頁**：按下 Act 按鈕即載入該幕為止的累積點法（19/35/51/65/77/88 點），上限同步調整。
- **PoB 匯入**：貼上 PoB 分享碼（base64 + zlib，用 `DecompressionStream('deflate')` 解壓）或 PoB2 XML，自動填入主要／武器組一／武器組二／昇華。
- **其他**：節點搜尋（中英文）、重點節點優先權列（23 個，會標示已配置）、匯出目前配置節點 JSON、全螢幕。

## 深層連結

- `tree.html?preset=Labor_MAA` — 指定預設配置（`TheWizardxSeadubs` / `워리어쪼아요` / `sotsunakuCoW` / `wednesdany` / `Labor_MAA` / `Prozuuuuu`）
- `tree.html?stage=act3` — 直接載入 Act 3 的 51 點配置
- `tree.html?view=asc` — 直接開啓昇華天賦分頁
- `tree.html?focus=2645&zoom=0.3` — 聚焦到指定節點 ID
- 可組合：`tree.html?preset=wednesdany&view=asc`

## 遊戲規則對應與已知限制

- 三種配色：主要（金）、武器組一（藍）、武器組二（綠），對應遊戲中 Main / Weapon Set 1 / Weapon Set 2 被動點數。
- 武器組節點目前只檢查「與任何已配置節點相鄰」，未嚴格要求必須連在「主要」天賦上。
- 昇華分頁不設點數上限；顯示的「昇華 N 點」= 已配置昇華節點數（含 `多重大師` 提供的免費武器專精）。
- 節點沒有遊戲原版圖標（資料的 `icon` 欄位為空），以形狀／顏色區分節點類型。
