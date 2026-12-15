# tree/ — 互動天賦樹模組資料與程式

`tree.html`（站台根目錄）使用的被動天賦樹模組，功能對齊 Mobalytics 的天賦樹區塊：

| 檔案 | 說明 |
| :--- | :--- |
| `poe2-tree.json` | PoE2 1.0 主天賦樹資料：4,916 個節點（x/y 座標、名稱、詞綴、類型）＋ 5,920 條連線 ＋ 12 職業起始點與昇華清單 |
| `presets.json` | 6 份 PoB 角色配置（主要／武器組一／武器組二 節點清單、點數上限、poe.ninja 連結） |
| `tree.js` | Canvas 2D 渲染器＋互動邏輯（縮放、平移、hover、配置／取消、連通性檢查、三組武器天賦、搜尋、重點節點跳轉） |
| `tree.css` | 模組樣式 |

## 資料來源

- 天賦樹：`pob2`（0.2.x）內建的 PoE2 1.0 資源 `assets/ssot/data/tree_1_0.lua.gz`，
  以 Lua→JSON 解析後精簡為 `poe2-tree.json`。
  節點座標 = 所屬 group 的 (x, y) + `orbitRadii[orbit]` × (cos, sin)(`orbitAnglesByOrbit[orbit][orbitIndex]`)。
  昇華節點（509 個）與 isOnlyImage 的 masteries 重疊圖示未纳入主樹。
- 配置：`pob/*.txt`（PoB2 匯入碼）解出 `<Spec nodes>`、`<WeaponSet1 nodes>`、`<WeaponSet2 nodes>`，
  點數上限取自 `pob2 tree inspect --fields points`。

## 深層連結

- `tree.html?preset=Labor_MAA` — 指定預設配置（`TheWizardxSeadubs` / `워리어쪼아요` / `sotsunakuCoW` / `wednesdany` / `Labor_MAA` / `Prozuuuuu`）
- `tree.html?focus=2645&zoom=0.3` — 載入後直接聚焦到某個節點 ID

## 遊戲規則對應

- 三種配色：主要（金）、武器組一（藍）、武器組二（綠），對應遊戲中 Main / Weapon Set 1 / Weapon Set 2 被動點數。
- 配置時必須與已配置節點相鄰；取消時若會切斷其他已配置節點會拒絕（與遊戲同樣不允許斷開連通）。
- 點數上限取自各 PoB 的角色資料（例如 `wednesdany` 因 `多重大師` 而為 武器組 30／30；`TheWizardxSeadubs` 為 24／24）。
- 主要／武器組節點計算方式與 `pob2 tree inspect` 的 `points.used` 一致（例：`Labor_MAA` 117 點）。
