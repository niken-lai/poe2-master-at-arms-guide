# tree/ — 互動開荒天賦樹模組資料與程式（v1.3）

`tree.html`（站台根目錄）使用的被動天賦樹模組，功能對齊 Mobalytics 的天賦樹區塊：
**只呈現本攻略第 6.3 節的那一套開荒主天賦（88 點）**，預設載入 Act 6 的完整點法。

| 檔案 | 說明 |
| :--- | :--- |
| `poe2-tree.json` | PoE2 1.0 資料：主天賦樹 4,916 節點／5,920 連線（x/y 座標、名稱、詞綴、類型）＋ 12 職業起始點 ＋ **26 棵昇華樹**（509 節點、36 連線／棵，另附自動排版座標） |
| `stages.json` | 攻略 6.3 的 Act 1–6 逐點主天賦配置（19／16／16／14／12／11 = 88 點，累積後為 19/35/51/65/77/88） |
| `assets/ui-assets.json` | 原版遊戲圖片對照表：節點圖示座標、外框座標、職業／昇華畫像路徑、群組底圖與軌道半徑 |
| `assets/ui/icons.jpg` | 由 PoE2 原版 `skills.webp` 圖集裁切重排的節點圖示（602 張，含昇華與武器專精圖示） |
| `assets/ui/frames.jpg` | 原版 `frame.webp` 節點外框（已配置節點使用） |
| `assets/ui/<class>-class.jpg`、`assets/ui/<class><ascendancy>.jpg` | 原版職業與昇華畫像（各 480px，畫在主天賦樹／昇華樹的起點上） |
| `tree.js` | Canvas 2D 渲染器＋互動邏輯（縮放、平移、hover、配置／取消、連通性檢查、三組武器天賦、階段分頁、昇華分頁、PoB 匯入、搜尋、重點節點跳轉） |
| `tree.css` | 模組樣式 |

## 圖片資源來源（與 Mobalytics 天賦樹相同的遊戲原版美術）

- 取自 Path of Building: Path of Exile 2 內建的 1.0 圖集：`src/TreeData/1_0/skills.webp`（節點圖示）、`frame.webp`（節點外框）、`background-<class>.webp`（職業／昇華畫像）。
- 切圖座標來自 `tree.lua` 的 `spriteCoords`（技能圖示 49×49、外框 `PSSkillFrame` 51×51、畫像 1500×1500 分格）。
- 本機建置流程：`build/build_ui_assets.ps1`（萃取座標→`ui.json`）→ `build/crop_assets.ps1`（裁切圖集與畫像）→ `build/pack_assets.ps1`（輸出 `ui-assets.json` 並同步到 repo）。
- 遊戲美術版權屬 Grinding Gear Games，本頁僅作攻略示意、非商業用途。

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
- 階段（唯一預設配置）：解析 `README.md` 第 6.3 節的逐點表格產生 `stages.json`；節點 ID 已與 `pob/*.txt` 交叉驗證，但模組本身不再載入任何角色配置。

## 功能一覽

- **縮放／平移**：滾輪（游標為中心）、`＋`／`－`、雙指 pinch、拖曳、`⛶` 全樹、`◎` 回起點、鍵盤 `+` `-` `0`。
- **互動**：hover 顯示名稱／類型／詞綴／節點 ID／狀態；點擊配置、再點取消；配置需與已配置節點相鄰；取消時若會切斷其他已配置節點會被拒絕。
- **主要／武器組一／武器組二**：點右侧模式鈕決定新配置要進哪一組，三色區分；開荒上限 88 主天賦 / 24 武器組（套用階段時主天賦上限＝該幕點數）。
- **昇華分頁**：狀態列「主天賦樹 / 昇華：<職業昇華>」切換；顯示該昇華的完整節點圖與已配置狀態，可點擊配置（不限點數，僅顯示節點數）。
- **Act 1→6 階段分頁**：預設載入 Act 6（88 點）；按下其他 Act 按鈕即載入該幕為止的累積點法（19/35/51/65/77/88 點），上限同步調整。
- **PoB 匯入**：貼上 PoB 分享碼（base64 + zlib，用 `DecompressionStream('deflate')` 解壓）或 PoB2 XML，自動填入主要／武器組一／武器組二／昇華。
- **其他**：節點搜尋（中英文）、重點節點優先權列（23 個，會標示已配置）、匯出目前配置節點 JSON、全螢幕。

## 深層連結

- `tree.html?stage=act3` — 直接載入 Act 3 的 51 點配置（`act1`～`act6`）
- `tree.html?view=asc` — 直接開啓昇華天賦分頁
- `tree.html?focus=2645&zoom=0.3` — 聚焦到指定節點 ID
- 可組合：`tree.html?stage=act6&view=asc`

## 遊戲規則對應與已知限制

- 三種配色：主要（金）、武器組一（藍）、武器組二（綠），對應遊戲中 Main / Weapon Set 1 / Weapon Set 2 被動點數。
- 武器組節點目前只檢查「與任何已配置節點相鄰」，未嚴格要求必須連在「主要」天賦上。
- 昇華分頁不設點數上限；顯示的「昇華 N 點」= 已配置昇華節點數（含 `多重大師` 提供的免費武器專精）。
- 預設上限：主天賦 88（攻略 6.3 的總點數）、武器組 24；匯入外部 PoB 時會依該角色自動放寬。
- 套用階段時會同時配置職業起點（不計點數），以維持連通性判斷正確。
- 節點沒有遊戲原版圖標（資料的 `icon` 欄位為空），以形狀／顏色區分節點類型。
