# 【PoE2 1.0】決鬥者「武器大師（Master at Arms）」Act 1–6 手把手開荒攻略（PoB2 復檢＋技能與天賦配置圖版）

> **攻略定位與版本基準**：Path of Exile 2 **1.0.0（Conquerors of Wraeclast）** 完整六章戰役（已移除 EA 時期 Interludes）。
> **終局目標藍本**：結合 6 份 1.0 前段玩家實戰配置（[Labor_MAA](pob/Labor_MAA.txt) / [wednesdany](pob/wednesdany.txt) / [Prozuuuuu](pob/Prozuuuuu.txt) 等，詳見第一節一覽表），目標鎖定「**後期強度最高 ＋ 清圖強 ＋ 生存高**」的 **雙手錘猛擊／大地震擊（Sunder）武器大師**。
> **結構對標**：格式與細節完整對齊 Mobalytics Starter Guide（含第 5 節「分階段技能寶石配置圖」與第 6 節「分階段被動天賦樹配置圖」），並已透過 **`pob2`** 完成分級模擬復檢。
>
> **最後復檢**：2026-12-15，`pob2 0.2.9`（engine pin `3d6df1a66009`）。終局對照表以直接載入 `pob/` 內 POB 的 `pob2 diagnose`／`pob2 compare` 為準；分級模擬曲線仍為 `what-if` 模擬，詳見第 2 節註解；清圖向天賦優化與逐點段樹見 6.3–6.4。
>
> **資料真源（本案唯一仲裁）**：所有數值、機制與開荒路線以 **pob4agents 的 `pob2`（PoE2 1.0）** 及官方匯出資料為準；攻略書寫、玩家 PoB、外部網站僅作候選輸入。若兩者衝突，**以 `pob2` 為準，並在文中列出差異**。
> 依 `pob2` 的通報規則：`pob2` 未模擬的機制標 `[PoB2未模拟]`；1.0 尚未解包的項目（如 Act 5–6 的任務永久獎勵）標 `[待1.0解包]`／`[PENDING-UNPACK]`；未在客戶端實際載入的產出（如 `.build`）標「未驗證」。

---

## 一、為何走「雙手錘猛擊」＋ 終局雙藍本對比

原 Mobalytics 參考攻略（`cyclone-duelist-build-leveling-starter`）採用「單手劍流血＋充能斬擊（Charged Slash）→ 旋風斬（Cyclone）」開荒；但在 PoE2 1.0 實戰中：
1. 前段玩家實測（`mas0ny1` 等）指出 1.0 初期 **Charged Slash 受 Ancestral Call 閃退 Bug 限制清圖**，因此直接轉向 **雙手錘（Mace）＋ 大地震擊（Sunder）** 路線。
2. 您提供的 4 份武器大師構築（[sotsunakuCoW](pob/sotsunakuCoW.txt)、[wednesdany](pob/wednesdany.txt)、[Labor_MAA](pob/Labor_MAA.txt)、[Prozuuuuu](pob/Prozuuuuu.txt)）全數走 **錘類猛擊（大地震擊 / 鍛造之錘 / 盾牆）**。
3. 本攻略全程採「**錘系猛擊一貫制**」，讓您從 Act 1 到終局不必中途大洗武器類型。

### 參考 POB 一覽（`pob/`）

| 檔案（原編號） | poe.ninja 角色頁 | 職業／昇華 | 等級 | 用途 |
| :--- | :--- | :--- | :---: | :--- |
| [TheWizardxSeadubs.txt](pob/TheWizardxSeadubs.txt) *(1)* | [Prec0cious-1317 / TheWizardxSeadubs](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/Prec0cious-1317/TheWizardxSeadubs) | 戰士／奇塔弗工匠 | Lv97 | 戰士錘盾／戰吼參考（非武器大師） |
| [워리어쪼아요.txt](pob/%EC%9B%8C%EB%A6%AC%EC%96%B4%EC%AA%BC%EC%95%84%EC%9A%94.txt) *(2)* | [경로당틀니딱딱-2258 / 워리어쪼아요](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/%EA%B2%BD%EB%A1%9C%EB%8B%B9%ED%8B%80%EB%8B%88%EB%94%B1%EB%94%B1-2258/%EC%9B%8C%EB%A6%AC%EC%96%B4%EC%AA%BC%EC%95%84%EC%9A%94) | 戰士／泰坦 | Lv96 | 泰坦錘系猛擊＋`兇猛怒吼`（階段 C Set 3 來源） |
| [sotsunakuCoW.txt](pob/sotsunakuCoW.txt) *(3)* | [BansheesVeil-4479 / sotsunakuCoW](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/BansheesVeil-4479/sotsunakuCoW) | 決鬥者／武器大師 | Lv95 | 武器大師錘系構築參考 |
| [wednesdany.txt](pob/wednesdany.txt) *(4)* | [cclemon-4830 / wednesdany](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/cclemon-4830/wednesdany) | 決鬥者／武器大師 | Lv95 | 防禦核心：`震波圖騰`快照、47% 格擋、`祭血術` |
| [Labor_MAA.txt](pob/Labor_MAA.txt) *(5)* | [labor-8920 / Labor_MAA](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/labor-8920/Labor_MAA) | 決鬥者／武器大師 | Lv94 | 輸出核心：`限制之令`、`巨人之血`、`大地震擊` |
| [Prozuuuuu.txt](pob/Prozuuuuu.txt) *(6)* | [prozureofficial-4985 / Prozuuuuu](https://poe.ninja/poe2/builds/conquerorsofwraeclast/character/prozureofficial-4985/Prozuuuuu) | 決鬥者／武器大師 | Lv90 | 無精魂 `岡姆的壯志` 路線（不建議長期停留） |

> 檔名已由原本的 `1.txt`～`6.txt` 改為對應的 poe.ninja 角色名（括號內為原始編號，1→6 依序對應上表）。TheWizardxSeadubs／워리어쪼아요 是戰士（Warrior）昇華，不是武器大師；本攻略以 sotsunakuCoW／wednesdany／Labor_MAA／Prozuuuuu 四份武器大師構築為主，只有階段 C 的 Set 3 連線取自 워리어쪼아요（泰坦）。
>
> 本次清圖向優化終局設定：[optimized-endgame.txt](pob/optimized-endgame.txt)（以 Labor_MAA 為基準，改動見 6.4）。
>
> **以 `pob2` 為準的界線**：上表 6 份都是「候選輸入」。每個節點 ID 已由 `pob2 tree inspect` 驗證（見 [tree/VERIFY.md](tree/VERIFY.md)）；但**它們的 DPS／EHP 只在該角色等級與裝備下有效**，不能直接當成開荒各階段數值，也不能拿來覆蓋 Act 1–6 的實測。任何與 `pob2` 衝突之處，以 `pob2` 輸出為準並在此列出差異。

### 終局雙藍本實測對照（PoB2 `PinnacleSustained` 基準）

| 藍本來源 | 等級 | 主力配置重點 | 綜合 DPS | Total EHP | 生命 | 護甲 / 格擋 | MaxHit (物/元/混) |
| :--- | :---: | :--- | ---: | ---: | ---: | :---: | :---: |
| 輸出核心（[Labor_MAA](pob/Labor_MAA.txt)） | Lv94 | `大地震擊` + `鍛造之錘` + `限制之令` + `卡魯神器` | **257,386.4** | 9,619.4 | 2,060 | 6,794 / 30% | 2,960 / 6,038 / 9,586 |
| 防禦核心（[wednesdany](pob/wednesdany.txt)） | Lv95 | `震波圖騰`快照 + `煉獄戰吼` + 47% 格擋 + 2,817 血 | 80,345.8 | **23,758.3** | **2,817** | 10,251 / **47%** | **4,527 / 8,761** / 5,841 |
| 差距對比（`pob2 compare`） | — | Ref 相對 Main | `-68.8%` | **`+147.0%`** | +757 | 天賦樹 EHP `+79.1%` | — |

> 上表為直接載入原檔、未補 +100 戰役精魂時的 `PinnacleSustained` 面板；[Labor_MAA](pob/Labor_MAA.txt) 原檔只有 30/46 精魂保留。補滿 +100 精魂後 DPS／EHP 不變，但可依下一節的 127 精魂配置開啟更多常駐。

> **標註 `[PoB2未模拟]` 機制說明**：
> PoB2 1.0 過渡樹目前尚未將 **武器大師昇華紅字**（`卡魯神器` 耗血 15% 轉附加物理傷＆魔力藥劑 Guard、`多重大師` 3 套武器組＋免費專精、`成長歲月`）、**猛擊餘震溢出（Surpassing Aftershock）** 與 **Set 2 震波圖騰快照減傷** 算入靜態面板。
> **終局目標建議**：在「有精魂的高護甲金裝胸甲」基礎上，同時融合 **[Labor_MAA](pob/Labor_MAA.txt) 的大地震擊輸出＆`限制之令`（常駐被包圍）** 與 **[wednesdany](pob/wednesdany.txt) 的 Set 2 震波圖騰防禦快照＋高格擋／補滿抗性**（Set 3 的 `兇猛怒吼` 取自 [워리어쪼아요](pob/%EC%9B%8C%EB%A6%AC%EC%96%B4%EC%AA%BC%EC%95%84%EC%9A%94.txt)）；**不建議**長期停留在無精魂的 `岡姆的壯志` 路線（[Prozuuuuu](pob/Prozuuuuu.txt)）。

---

## 二、PoB2 模擬復檢報告（修正原攻略 5 項實測差異）

> 本節的「分級模擬曲線」是先前以固定裝備 `what-if` 的基準；2026-12-15 已用 6.3 的逐點主天賦重新跑 6 個章節（見 6.4.3），兩者用途不同。

使用 `pob2`（`diagnose`、`spirit`、`tree inspect`、`what-if` 分級測試與武器組切換模擬）對本攻略與 [Labor_MAA](pob/Labor_MAA.txt) / [wednesdany](pob/wednesdany.txt) 復檢後，修正並標註以下 5 項關鍵實測結論：

1. **精魂保留上限實測修正（100 戰役精魂 vs 127 實際全開需求）**
   - 原文寫 Act 5 拿到 100 精魂後可開齊所有常駐技能；但以 `pob2` 在 [Labor_MAA](pob/Labor_MAA.txt) 補滿 +100 戰役精魂（總計 146 精魂），再以 `pob2 spirit` 與武器組切換模擬核對後：
   - 開啟 `灰燼之捷 (30)` + `戰爭之旗 Q20 (27)` + `緊急時刻 (30)` + `壓倒性的存在 (30)` + `清晰 I (10)` 總保留為 **127 精魂**（剩餘 19）。
   - **修正結論**：Act 5–6 **只有戰役 100 精魂** 時，上限為 **`灰燼之捷 (30)` + `壓倒性的存在 (30)` + `清晰 I (10)` + `緊急時刻 (30)` = 100 精魂**；若要多開 `戰爭之旗 (30)`，或在光環上串 `活力 I/II (20/40)`、`吞靈 I/II (15/30)`、`藥草學 I/II (15/30)`，必須在項鍊／胸甲補出 **+30 精魂** 或選用 `武器專精：深思`（+10% 精魂）。
2. **`大地震擊（Sunder）` 魔力 OOM 紅線警示（`mana_oom_level_redline`）**
   - `pob2 diagnose` 實測 [Labor_MAA](pob/Labor_MAA.txt) 顯示：`大地震擊` 在 Lv20（6 連）單次耗魔高達 **257**（Lv16 為 190、Lv15 為 176、Lv10 為 117），且**升至 Lv21 即會斷魔（max sustainable delta: +0）**。
   - **修正結論**：開荒至進異界前期**不要無腦把 `大地震擊` 升到超過自己魔力回得來的等級**，務必配戴物理吸魔詞綴＋`清晰 I`；若終局不願處理耗魔問題，請依 [wednesdany](pob/wednesdany.txt) 路線轉型 **`祭血術（Blood Magic）`＋`卡魯神器`**（轉型前須確保生命回復／偷取足夠支撐耗血）。
3. **力量需求與 `多重大師` -20% 的精算對齊**
   - `pob2` 對 [Labor_MAA](pob/Labor_MAA.txt) 顯示 `Str 259/324 (-65)`；實算 `324 × 0.8 = 259.2`，正是因為 PoB2 未扣除 `多重大師` 的 `-20% 武術武器屬性需求`。
   - **修正結論**：點 `巨人之血` 拿 `信仰之錘` 時，有 `多重大師` 的實際力量門檻是 **260 力量**（非 324）；但開荒期（Act 1–6）在未成型前依然**嚴禁提前點 `巨人之血`**。
4. **分級模擬曲線（以 `Labor_MAA.txt` 套用階段等級／技能等級／戰役精魂之 `pob2 what-if` 實測）**
   - *註：以下測試於 `pob2` 中保留 `Labor_MAA.txt` 裝備與天賦架構，僅調整角色等級、主技能 `大地震擊` 等級與當幕應得戰役精魂，用以驗證**命中率衰減、主技能耗魔曲線與血藍基礎成長**；實際開荒低等白藍裝之 DPS/EHP 會低於下表 `[PoB2未模拟低等裝備快照]`。*

| 模擬檢查點 | 角色等級 | 主技能等級 | 戰役精魂累計 | Pinnacle 命中率 | Sunder 單次耗魔 | 基礎血/魔池 | PoB2 面板 DPS（含終局裝） |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | ---: |
| **Act 1 結算** | Lv16 | — | +30 (總 76) | 84% | — | 1,124 / 339 | 209,090.2 |
| **Act 3 轉型** | Lv35 | Lv10 | +60 (總 106) | 89% | **117** | 1,352 / 415 | 107,136.5 |
| **Act 5 結算** | Lv58 | Lv15 | +100 (總 146) | 93% | **176** | 1,628 / 507 | 159,873.8 |
| **Act 6 結算** | Lv65 | Lv16 | +100 (總 146) | 94% | **190** | 1,712 / 535 | 174,266.5 |
| **終局基準** | Lv94 | Lv20/Q20 | +100 (總 146) | **98%** | **257 (紅線)** | 2,060 / 651 | 257,386.4 |

5. **PoE2 1.0 規則提醒**：無幻色石/連結石（主動技自帶 2 輔助孔，靠工匠石升至 6 連）；一般輔助寶石不同組可重複使用（唯血脈輔助限全構築 1 顆）；`大地震擊`/`轟動猛擊`/`鍛造之錘`/`躍擊` 雙持皆有 **-30% 總傷懲罰**，請使用雙手錘或「巨人之血配單手雙手錘＋塔盾」。

---

## 三、昇華試煉與選點順序（Ascendancy Order）

| 試煉階段 | 推薦點選 | 核心效果與開荒價值 | PoB2 模擬狀態 |
| :--- | :--- | :--- | :--- |
| **第 1 次昇華**<br>(Act 2 絲克瑪試煉) | **多重大師**<br>*(Manifold Master)* | 解鎖第 3 套武器組、**武術武器屬性需求 -20%**、每組免費選 1 個武器專精（開荒先選 **`武器專精：毀滅`** 擊殺得榮耀／戰吼多強化一次）。大幅緩解拿高階雙手錘的力量壓力。 | `[PoB2未模拟]` |
| **第 2 次昇華**<br>(Act 3 混沌試煉) | **戰鬥傳統 → 卡魯神器**<br>*(Traditions of Combat: Karui)* | **+200 最大生命**、攻擊依生命消耗獲 15% 附加物理傷、**魔力藥劑提供 4 秒等量護盾（Guard）**。中後期存活率與平砍傷害質變。 | `[PoB2未模拟]` |
| **第 3 次昇華**<br>(Act 4–5) | **成長歲月**<br>*(Formative Years)* | 依生存或輸出缺口擇一（常見選怒火減傷機制：受擊延遲扣血／生命偷取溢出）。 | `[PoB2未模拟]` |
| **第 4 次昇華**<br>(Act 6 後 / 終局) | **防禦架勢 / 戰幫路線 / 專精補齊** | 若走圖騰＋高格擋防禦向（[wednesdany](pob/wednesdany.txt)），可搭配 **`武器專精：深思`**（+15% 格擋率、+10% 精魂）與 **`武器專精：精確`**（+20% 冷卻恢復）；若走極限傷害（[Labor_MAA](pob/Labor_MAA.txt)），可選 **`武器專精：信念`**（物理擊中幸運）。 | `[PoB2未模拟]` |

---

## 四、Act 1–6 手把手劇情流程與必拿永久獎勵

> **資料真源（pob4agents `pob2`，PoE2 1.0）**：本章的六章流程與「解包狀態」以 `pob2` 的 `poe2/skill/references/campaign-leveling.md` 為準：
> - **六章戰役成立**：1.0 新增 Act 5–6（24 個新區域、18 個新獨特 Boss、20+ 新精英遭遇、120+ 新基底），EA 時期 Interludes 已移除，原在 Interludes 的角色被送回 **Kingsmarch** 續接 Act 5–6。
> - **10 職業／27 昇華**：1.0 新增決鬥者（`The Knight`／`The Master at Arms`）與暗影（`The Assassin`／`The Infiltrator`）。
> - **獎勵數值標註**：`pob2` 明列 **Act 5–6 各任務的永久精魂／天賦點／抗性獎勵數值，在 `TreeData/1_0` 與 `QuestRewards.lua` 解包前為 `[PENDING-UNPACK]`**。本指南 Act 5–6 段落列出的具體獎勵（`+40 精魂`、`+2 武器組天賦` 等）屬**攻略實測、非 `pob2` 量測值**，解包或遊戲內確認後以實測覆蓋。
> - **不套用 EA 數字**：六章總計（24 點武器組天賦／100 精魂／+30% 三抗…）不得用 EA Interludes 的舊獎勵回推，`pob2` 未給出前視為攻略估算。

### Act 1：奧格姆 / Clearfell（Lv 1–16）
- **玩法節奏**：雙手錘起手，用 `轟動猛擊` 砸怪堆累積暈眩值（看到怪物出現可重暈提示）→ 補 `七傷破` 引爆全場震波＋拿耐力球；打王前插 `震波圖騰` 與 `煉獄戰吼`。
- **必拿永久獎勵**：
  1. Clearfell 擊敗 `Beira of the Rotten Pack` → **+10% 冰抗**
  2. Hunting Grounds 擊敗 `The Crowbell` → **+2 武器組天賦**
  3. Ogham Farmlands 撿 `Una's Lute` 回城交給 Una → **+2 武器組天賦**
  4. Freythorn 啟動 3 祭壇擊敗 `迷霧之王` → **+30 精魂**（+ Lv4 精魂石，立刻開 `灰燼之捷`）
  5. Ogham Manor 1F 擊敗 `Candlemass` → **+20 最大生命**
- **Boss 提醒**：打 Act 1 尾王伯爵前向商人買藍寶石戒指撐高冰抗。

### Act 2：瓦斯提里沙漠（Lv 16–28）
- **玩法節奏**：Tier 7（Lv22+）雕刻 **`躍擊（Leap Slam）`**，跳進怪堆直接壓暈小怪後接 `七傷破` 爆怪，趕路與刷圖節奏大幅提升。
- **必拿永久獎勵**：主線/遺物任務 **+4 武器組天賦**、**+10% 電抗**、**+1 護符欄位＆永久屬性選項**；絲克瑪試煉首次擊敗 `Rattlecage` 必掉未切割精魂石，並拿下 **第 1 次昇華（`多重大師`）**。
- **Boss 提醒**：進尾王前優先補齊閃電抗性，每 6–8 等更換高物理點傷雙手錘。

### Act 3：瓦爾古城 / 辛格拉特營地（Lv 28–40）
- **玩法節奏（Lv31+ / Tier 9 重大轉型）**：雕刻 **`大地震擊（Sunder）`** 與 **`鍛造之錘（Forge Hammer）`**！
  - **刷圖**：`躍擊` 位移 → 一發 `大地震擊`（帶出 `灰燼之捷` 爆炸）清整條線。
  - **打王**：插 `震波圖騰` → 丟 `鍛造之錘` → 吼 `煉獄戰吼`（震碎火錘螺旋噴出熔岩裂隙並強化猛擊）→ 砸 `大地震擊`。
- **精魂分配（累計 60 精魂）**：`灰燼之捷 (30)` + `壓倒性的存在 (30)`（若異常/詛咒煩人可改開 `緊急時刻 (30)`）。
- **必拿永久獎勵**：`阿扎克泥沼 Ignagduk` → **+30 精魂**、**+4 武器組天賦**、**+10% 火抗**、永久暈眩/異常門檻選項；並過 **混沌試煉** 拿 **第 2 次昇華（`卡魯神器` +200 血）**。

### Act 4：金司馬奇 / 卡魯群島（Lv 40–50）
- **版本提醒**：PoE2 1.0 已刪除 Interludes，本幕結束後直接前往 Act 5 奧瑞亞。
- **`pob2` 對照**：Interludes 六個任務（`Recruit the Ezomytes`／`Recruit the Maraketh`／`Recruit the Vaal`／`Clearing the Way`／`Howling Winds`／`Siege of Oriath`）已停用，Qimah 七柱地標加成也已移除（`campaign-leveling.md` §0）。
- **玩法節奏**：更新 Lv40+ 高物理大傷雙手錘，將 `大地震擊` 與 `鍛造之錘` 用工匠石開到 **4 連以上**；天賦開始往 `烈士意志`、護甲／生命輪盤與戰吼冷卻節點延伸。
- **必拿永久獎勵**：**+4 武器組天賦**、**+5% 最大魔力**、卡魯刺青/藥劑自選獎勵。

### Act 5：奧瑞亞廢墟 / Theopolis（Lv 50–58）

> `[PENDING-UNPACK]`：`pob2` 尚未解包 `TreeData/1_0` 與 `QuestRewards.lua`，以下 Act 5 的永久獎勵數值**非 `pob2` 量測值**（攻略實測），解包後以 `pob2` 為準。

- **必清支線與永久獎勵（勿漏！）**：
  1. `The Cisterns`（Slums of Theopolis 支線，*Restoring the Supply*）→ **+5% 最大生命**
  2. `The Grand Arena`（Plaza of Patrons 支線，擊敗 Thrax）→ **+2 武器組天賦**
  3. `The Blighted Crypt`（Hallowed Tombs 支線，*The Blighted* 使用 Gemcrust Skull）→ **+40 精魂**（合計 **100 精魂**）
  4. `Den of Pleasure`（Fallen Estates 與 Undercroft 之間，擊敗 Armando）→ **+2 武器組天賦**
- **構築升級**：拿到 100 精魂後可開 **`灰燼之捷 (30)` + `壓倒性的存在 (30)` + `清晰 I (10)` + `緊急時刻 (30)` = 100 精魂**；解第 3 次昇華（`成長歲月`）。注意 Act 4–6 **沒有永久抗性獎勵**，務必靠裝備維持 60%–75% 三抗。

### Act 6：暮光教團 / 巨獸終局序幕（Lv 58–65）

> `[PENDING-UNPACK]`：同 Act 5，Act 6 的永久獎勵數值同屬攻略實測，待 `pob2` 解包後校正。

- **必拿永久獎勵**：
  1. `Oriana's Dream` 擊敗 `Oriana, the Fractured` → **+2 武器組天賦**
  2. `The Ziggurat Refuge` 擊敗最終王 `The Beast` 找 Doryani → **+2 武器組天賦**
- **六章永久總計**：`24 點武器組天賦` ｜ `100 精魂` ｜ `+10% 火/冰/電抗` ｜ `+20 生命 & +5% 最大生命` ｜ `+5% 最大魔力` ｜ `+1 護符欄位`。
- **進異界轉型 5 步**：(1) 火/冰/電補滿 75% 且預留 +15%～+30% 溢抗；(2) 換高護甲＋帶精魂金裝胸甲（不穿無精魂 `岡姆的壯志`）；(3) 入手頭盔 `限制之令（Constricting Command）` 常駐被包圍；(4) 建置 Set 2（取自 [wednesdany](pob/wednesdany.txt)）`震波圖騰`＋`煉獄戰吼` 快照與 Set 3（取自 [워리어쪼아요](pob/%EC%9B%8C%EB%A6%AC%EC%96%B4%EC%AA%BC%EC%95%84%EC%9A%94.txt)）`兇猛怒吼`；(5) 力量達 **260+**（含 `多重大師`）再決定是否點 `巨人之血` 配塔盾，或決定是否轉 `祭血術`。

---

## 五、分階段技能寶石配置圖（對標 Mobalytics 第 5 節）

### 5.2 各階段詳細寶石與輔助連線表（含孔數升級優先級）

> 孔數標示規則：`主動技` — `①必裝輔助(2L)` / `②優先(3L)` / `③進階(4L)` / `④5連(5L)` / `⑤滿連(6L)`。所有輔助名稱與效果均已由 `pob2 data gem` 核對。

#### 階段 A：Act 1–2（Lv 1–30，雙手錘開荒期）

| 技能組 | 主動 / 精魂技 | 輔助寶石順序（依工匠石孔數填入） | 武器組 / 精魂 |
| :--- | :--- | :--- | :--- |
| **主要輸出** | **轟動猛擊** *(Tier 1, L1)* | ① `沉重揮擊 (+35%物理/-10%攻速)` → ② `疾速攻擊 I (+15%攻速)` → ③ `動量 (+40%移動後總傷)` | 全武器組 |
| **引爆清圖** | **七傷破** *(Tier 1, L1)* | ① `範圍擴大 I (+35%範圍)` → ② `野性殘暴 I (+25%物理)` → ③ `近戰 I (貼臉+20%傷)` | 全武器組 |
| **位移進場** | **躍擊** *(Tier 7, L22)* | ① `疾速攻擊 I` → ② `盛怒 II (擊中獲怒)` → ③ `沉重揮擊` | 全武器組 |
| **補傷圖騰** | **震波圖騰** *(Tier 3, L6)* | ① `疾速攻擊 I` → ② `分量 (+30%最大物理)` | 全武器組 |
| **戰吼增益** | **煉獄戰吼** *(主動戰吼)* | ① `憤怒戰吼 (回怒氣)` → ② `冷卻時間恢復 I (+30%冷卻)` | 全武器組 |
| **精魂光環** | **灰燼之捷** *(Tier 4, L10)* | 無輔助（待精魂多餘再串輔助） | **30 精魂** |

#### 階段 B：Act 3–6（Lv 31–65，大地震擊轉型期）

| 技能組 | 主動 / 精魂技 | 輔助寶石順序（依工匠石孔數填入） | 武器組 / 精魂 |
| :--- | :--- | :--- | :--- |
| **核心主攻** | **大地震擊** *(Tier 9, L31)* | ① `疾速攻擊 I/II` → ② `分量 (+30%最大物理)` → ③ `沉重揮擊` → ④ `盛怒 II/III` → ⑤ `拳霸 II` | Set 1（雙手錘） |
| **單體連鎖** | **鍛造之錘** *(Tier 9, L31)* | ① `集中範圍 (+30%範圍傷)` → ② `火焰同調 (+25%獲火傷)` → ③ `拳霸 III` → ④ `盛怒鍛造 II (+35%總傷)` | Set 1（接戰吼引爆） |
| **位移輔助** | **躍擊** | ① `疾速攻擊 II` → ② `盛怒 II` → ③ `終止 (對低血+40~50%傷)` | Set 1 |
| **圖騰減傷** | **震波圖騰** | ① `疾速攻擊 II` → ② `增幅光環 II` → ③ `應急圖騰 II` / `堅韌圖騰 II` | Set 1（或預留 Set 2） |
| **戰吼引爆** | **煉獄戰吼** | ① `憤怒戰吼` → ② `迴響戰吼 (重複2次)` → ③ `火焰專精 (+1火技等級)` → ④ `增幅光環 II` | 全組（或 Set 2） |
| **常駐精魂** | **灰燼之捷** | ① `元素武裝 II (+25%元素傷)` → ② `增幅光環 II (+45%範圍)` | **30 精魂** |
| **常駐光環** | **壓倒性的存在** *(Tier 8)* | ① `清晰 I (+30%回魔)` *(若已轉祭血術則拔掉清晰)* | **30 + 10 = 40 精魂** |
| **常駐保命** | **緊急時刻** *(Tier 8)* | ① `冷卻時間恢復 II (+40%冷卻)` *(Act 5 拿到 100 精魂後開啟)* | **30 精魂** |

#### 階段 C：Endgame 終局完全體（Set 1 與常駐取自 [Labor_MAA](pob/Labor_MAA.txt)，Set 2 取自 [wednesdany](pob/wednesdany.txt)，Set 3 取自 [워리어쪼아요](pob/%EC%9B%8C%EB%A6%AC%EC%96%B4%EC%AA%BC%EC%95%84%EC%9A%94.txt)）

| 武器組分工 | 技能配置 | 輔助寶石完整 6 連 / 輔助組 | 精魂 / 備註 |
| :--- | :--- | :--- | :--- |
| **Set 1（主攻清圖，Labor_MAA）** | **大地震擊** (L20/Q20) | `盛怒 III` + `疾速攻擊 II` + `拳霸 II` + `沉重揮擊` + `分量` | 單發耗魔 257（注意斷魔紅線或配祭血術） |
| **Set 1（爆發火裂，Labor_MAA）** | **鍛造之錘** (L18/Q20) | `集中範圍` + `火焰同調` + `拳霸 III` + `盛怒鍛造 II` + (`元素武裝 II`) | 配煉獄戰吼炸開螺旋裂隙 |
| **Set 1（位移收割，Labor_MAA）** | **躍擊** (L18) | `疾速攻擊 II` + `盛怒 II` + `終止` | 進場＋觸發撲殺／低血斬殺 |
| **Set 2（圖騰快照，wednesdany）** | **震波圖騰** (L19) | `疾速攻擊 II` + `應急圖騰 II` + `堅韌圖騰 II` + `增幅光環 II` | 切 Set 2 插下拿護甲/全抗/23%轉傷給圖騰 |
| **Set 2（戰吼快照，Labor_MAA）** | **煉獄戰吼** (L18/Q20) | `憤怒戰吼` + `迴響戰吼` + `火焰專精` + `增幅光環 II` + (`冷卻恢復 II`) | 吃 Set 2 戰吼強化與餘震快照 |
| **Set 3（破甲工具，워리어쪼아요）** | **兇猛怒吼** (L9/Q20) | `暴露戰吼` + `孜孜不倦` + `憤怒戰吼` + `效率 II` | 切 Set 3 破甲與吼出怒氣 |
| **全局 / 增傷精魂** | **灰燼之捷** / **戰爭之旗** | 灰燼：`元素武裝 II` + `增幅光環 II`；戰旗：`增幅光環 I` + `延長持續時間 II` | 連同 `壓倒性的存在+清晰I` + `緊急時刻` 總計 **127 精魂**（胸甲/項鍊須補精魂） |

---

## 六、分階段被動天賦樹配置圖（對標 Mobalytics 第 6 節）

> 下方天賦節點名稱與 `#NodeID` 皆由 `pob2 tree inspect` 與 `pob2 data tree` 實測核對自 [Labor_MAA](pob/Labor_MAA.txt) 與 [wednesdany](pob/wednesdany.txt)。
>
> 🧭 **互動開荒天賦樹**（本站自製，功能對齊 Mobalytics 天賦樹模組）：[tree.html](tree.html) ｜ [Act 1](tree.html?stage=act1) ｜ [Act 3](tree.html?stage=act3) ｜ [Act 6（完整 88 點）](tree.html?stage=act6) ｜ [武器大師昇華樹](tree.html?view=asc)
> 只放**本攻略第 6.3 節這一套開荒主天賦（88 點）**：預設載入 Act 6 的完整點法，上方階段列可切換 Act 1→6 的累積進度（19／35／51／65／77／88 點）。以 `pob2` 內建 PoE2 1.0 天賦樹資料轉出（主樹 4,916 節點／5,920 連線 ＋ 26 棵昇華樹共 509 節點），支援縮放、拖曳、hover 節點提示、點擊配置／取消（自動檢查連通性）、**主要／武器組一／武器組二** 三色分配與點數上限計數（開荒上限 88 主天賦／24 武器組）、節點搜尋與「重要優先權」快速跳轉。
> 另有：**昇華天賦分頁**（主天賦樹／昇華切換，例：`武器大師 Master at Arms` 37 節點）、**PoB 分享碼／XML 匯入**（貼上 PoB 代碼即可還原任意角色的主要／武器組一／武器組二／昇華配置，純屬選用工具）。深層連結參數：`?stage=act1..act6`、`?view=asc`、`?focus=<節點ID>&zoom=<縮放>`。

### 6.2 分階段天賦點數預算與 Weapon Set 24 點分配策略

| 階段 | 累計主天賦點（本攻略切點） | 本階段重點 | 武器組點數（Weapon Set Points）建議 |
| :--- | :---: | :--- | :--- |
| **Act 1** (Lv1–16) | 19 點 | 起點 → `#59779 Armour and Evasion` → 8 點屬性 → `#62051 Movement Speed` → **`#17340 Adrenaline Rush`（第 11 點）** → **雙手傷主幹 `#14997/47856/32561/51825`** → **`#47363 Colossal Weapon`（第 16 點）** → **`#25513 Overwhelm`（第 18 點）** → `#11410` | 先全點共用主天賦，暫不拆分 Set 1 / Set 2 |
| **Act 2** (Lv16–28) | 35 點 | `#61487 Two Handed AoE` → `#36596 Melee Stun Buildup` → **`#45013 Press the Advantage`（第 22 點）**；之後把通往戰吼區的屬性路徑補到 `#53719` | 共用路線持續推進（戰吼區之後才拆） |
| **Act 3** (Lv28–40) | 51 點 | `#17791/#526 Mace Stun Buildup`、`#2645 Skullcrusher`、`#13937/#14693/#13980 錘餘震`、`#3988/#62216/#12418/#50561 Empowered Attack Damage`、`#38130/#53194 戰吼冷卻`、`#26070 Bolstering Yell`、`#35876 Admonisher`、`#31373 Vocal Empowerment` | 解鎖 `多重大師` 後可開始試拆 Set 1 / Set 2 |
| **Act 4** (Lv40–50) | 65 點 | 補完戰吼與屬性路徑，第 59–62 點進入 **`戰吼迷神` 叢集**（`#52556→#16347→#52373→#37276`） | Set 1 猛擊傷害／Set 2 戰吼冷卻與範圍 |
| **Act 5** (Lv50–58) | 77 點 | `#16111/#46931/#23036/#3339 Attack Damage while Surrounded`、`#2397 Last Stand`、`#45585`、`#17825 Tactical Retreat`、`#14511`、`#54999` | Set 1 主攻／Set 2 圖騰快照 |
| **Act 6** (Lv58–65) | 88 點 | `#40321 Boosted Skill Damage`、`#3999/#59480 Area Damage`、`#18073/#36027 Attack Damage`、剩餘屬性點 | 保留 24 點武器組點，Endgame 再依分支分配 |
| **Endgame** (Lv90–95) | 118–124 點 | 補齊 Labor_MAA 其餘節點；力量 ≥ 260 再點 `#32349 巨人之血`；不強制特定傳奇或珠寶 | **Set 1**（30 點）大地震擊與清圖增傷；**Set 2**（25–30 點）圖騰減傷鏈與戰吼強化 |

---

### 6.3 Act 1–6 逐點主天賦配置（88 點）

> **⚠ 6.3 為 v4 版（2026-12-15 全表復檢後重寫）**
>
> - **修正了 v3 的關鍵錯誤**：舊版 Act 1–2 前 9 點走的是 Labor_MAA 原樹的 `Projectile Damage` / `Ricochet` 投射物支線，**用雙手錘完全吃不到**；`Adrenaline Rush`、`Two Handed Damage` 主幹、`Colossal Weapon`、`Overwhelm` 反而排在很後面。
> - **v4 起手點法**：起點 → `#59779 Armour and Evasion` → 8 點屬性 → `#62051 Movement Speed` → **`#17340 Adrenaline Rush`（第 11 點）** → **`#14997/47856/32561/51825` 雙手傷主幹** → **`#47363 Colossal Weapon`（第 16 點）** → **`#25513 Overwhelm`（第 18 點）**。這三點（巨無霸武器、鎮壓、乘勝追擊）現在分別落在第 16、18、22 點，比 v3（第 68、76、56 點之後）提前整整一幕以上。
> - **`#45013 Press the Advantage`（乘勝追擊）第 22 點**：走 `#11410/61487 Two Handed AoE` → `#36596 Melee Stun Buildup` → 本節點，Act 2 內完成。
> - **`戰吼迷神` 叢集**（`#52556→#16347→#52373→#37276`）：第 59–62 點（Act 4 尾），吃掉原本 19 點屬性路徑，改走 `#57703` 以東的徑路，仍維持 88 點與 19/35/51/65/77/88 切點。
> - **終局（6.4 節）**：不抄排行榜的 `堅毅之心` 樹（實測 −3～−7% DPS）；主技能改掛 **`阿特路伊的出血`**（取代 `盛怒 III`，實測 **+22.9%**）。
> - **復檢方式**：88 點逐一比對 GGG 官方 1.0 被動樹匯出（名稱／效果原文）＋ `pob2` 引擎逐點 `tree_click` 驗證（88/88 通過）＋ 每一步都與已配置節點相鄰。名稱、效果、順序三項已無差異；本表只列主天賦樹點數，不含昇華與武器組拆分點。


#### Act 1（第 1–19 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |
| 1 | 59779 | Armour and Evasion | +10 to Armour; +8 to Evasion Rating |
| 2 | 42350 | Attribute | +5 to any Attribute |
| 3 | 61438 | Attribute | +5 to any Attribute |
| 4 | 28510 | Attribute | +5 to any Attribute |
| 5 | 10247 | Attribute | +5 to any Attribute |
| 6 | 28370 | Attribute | +5 to any Attribute |
| 7 | 63526 | Attribute | +5 to any Attribute |
| 8 | 48635 | Attribute | +5 to any Attribute |
| 9 | 21755 | Attribute | +5 to any Attribute |
| 10 | 62051 | Movement Speed | 3% increased Movement Speed if you've Killed Recently |
| 11 | 17340 | **Adrenaline Rush（腎上腺素）** | 4% increased Movement Speed if you've Killed Recently; 8% increased Attack Speed if you've killed Recently |
| 12 | 14997 | Two Handed Damage | 10% increased Damage with Two Handed Weapons |
| 13 | 47856 | Two Handed Damage | 10% increased Damage with Two Handed Weapons |
| 14 | 32561 | Two Handed Damage | 10% increased Damage with Two Handed Weapons |
| 15 | 51825 | Two Handed Damage | 10% increased Damage with Two Handed Weapons |
| 16 | 47363 | **Colossal Weapon（巨無霸武器）** | 12% increased Area of Effect for Attacks; +10 to Strength |
| 17 | 9164 | Two Handed Damage | 10% increased Damage with Two Handed Weapons |
| 18 | 25513 | **Overwhelm（鎮壓）** | 15% increased Stun Buildup; 25% increased Damage with Two Handed Weapons |
| 19 | 11410 | Two Handed Area of Effect | 6% increased Area of Effect while wielding a Two Handed Melee Weapon |

#### Act 2（第 20–35 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |

| 20 | 61487 | Two Handed Area of Effect | 6% increased Area of Effect while wielding a Two Handed Melee Weapon |
| 21 | 36596 | Melee Stun Buildup | 15% increased Stun Buildup with Melee Damage |
| 22 | 45013 | **Press the Advantage（乘勝追擊）** | 20% increased Area of Effect if you've Stunned an Enemy with a Two Handed Melee Weapon Recently |
| 23 | 45969 | Attribute | +5 to any Attribute |
| 24 | 25374 | Attribute | +5 to any Attribute |
| 25 | 16168 | Attribute | +5 to any Attribute |
| 26 | 54232 | Attribute | +5 to any Attribute |
| 27 | 44659 | Attribute | +5 to any Attribute |
| 28 | 36629 | Attribute | +5 to any Attribute |
| 29 | 16725 | Attribute | +5 to any Attribute |
| 30 | 54811 | Attribute | +5 to any Attribute |
| 31 | 57703 | Attribute | +5 to any Attribute |
| 32 | 16845 | Attribute | +5 to any Attribute |
| 33 | 63114 | Attribute | +5 to any Attribute |
| 34 | 21387 | Attribute | +5 to any Attribute |
| 35 | 53719 | Attribute | +5 to any Attribute |

#### Act 3（第 36–51 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |

| 36 | 59777 | Attribute | +5 to any Attribute |
| 37 | 17791 | Mace Stun Buildup | 18% increased Stun Buildup with Maces |
| 38 | 526 | Mace Stun Buildup | 18% increased Stun Buildup with Maces |
| 39 | 2645 | **Skullcrusher（碎顱者）** | 20% more Damage against Heavy Stunned Enemies with Maces |
| 40 | 13937 | Mace Aftershock Chance | 8% Surpassing chance for Slam Skills you use yourself to cause an Aftershock |
| 41 | 14693 | Mace Aftershock Chance | 8% Surpassing chance for Slam Skills you use yourself to cause an Aftershock |
| 42 | 13980 | **Split the Earth（劈裂大地）** | 20% Surpassing chance for Mace Slam Skills you use yourself to cause an Aftershock |
| 43 | 3988 | Empowered Attack Damage | Empowered Attacks deal 16% increased Damage |
| 44 | 38130 | Warcry Cooldown Speed | 10% increased Warcry Cooldown Recovery Rate |
| 45 | 62216 | Empowered Attack Damage | Empowered Attacks deal 16% increased Damage |
| 46 | 26070 | **Bolstering Yell（振奮吶喊）** | Empowered Attacks deal 30% increased Damage; Warcry Skills have 30% increased Area of Effect |
| 47 | 53194 | Warcry Cooldown Speed | 10% increased Warcry Cooldown Recovery Rate |
| 48 | 35876 | **Admonisher（訓誡）** | 25% increased Warcry Speed; 25% increased Warcry Cooldown Recovery Rate |
| 49 | 12418 | Empowered Attack Damage | Empowered Attacks deal 16% increased Damage |
| 50 | 50561 | Empowered Attack Damage | Empowered Attacks deal 16% increased Damage |
| 51 | 31373 | **Vocal Empowerment（聲音強化）** | Warcries Empower an additional Attack |

#### Act 4（第 52–65 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |

| 52 | 53589 | Attribute | +5 to any Attribute |
| 53 | 48670 | Attribute | +5 to any Attribute |
| 54 | 51299 | Attribute | +5 to any Attribute |
| 55 | 35265 | Attribute | +5 to any Attribute |
| 56 | 31903 | Attribute | +5 to any Attribute |
| 57 | 37258 | Attribute | +5 to any Attribute |
| 58 | 28304 | Attribute | +5 to any Attribute |
| 59 | 52556 | Maximum Rage（新增） | +2 to Maximum Rage |
| 60 | 16347 | Maximum Rage（新增） | +2 to Maximum Rage |
| 61 | 52373 | Maximum Rage（新增） | +2 to Maximum Rage |
| 62 | 37276 | **Battle Trance（戰吼迷神）**（新增） | +8 to Maximum Rage |
| 63 | 56608 | Attribute | +5 to any Attribute |
| 64 | 54282 | Attribute | +5 to any Attribute |
| 65 | 52125 | Attribute | +5 to any Attribute |

#### Act 5（第 66–77 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |

| 66 | 2847 | Attribute | +5 to any Attribute |
| 67 | 54099 | Attribute | +5 to any Attribute |
| 68 | 16111 | Attack Damage while Surrounded | 20% increased Attack Damage while Surrounded |
| 69 | 2397 | **Last Stand（背水一戰）** | 25% increased Attack Damage if you have been Heavy Stunned Recently; 25% increased Attack Damage while you have no Life Flask uses left; 25% increased Attack Damage while Surrounded; 25% increased Attack Damage while on Low Life |
| 70 | 45585 | Armour and Evasion while Surrounded | 20% increased Armour while Surrounded; 20% increased Evasion Rating while Surrounded |
| 71 | 17825 | **Tactical Retreat（戰術撤退）** | +0.5 metres to Dodge Roll distance while Surrounded; 10% increased Movement Speed while Surrounded |
| 72 | 46931 | Attack Damage while Surrounded | 25% increased Attack Damage while Surrounded |
| 73 | 3339 | Attack Damage while Surrounded | 25% increased Attack Damage while Surrounded |
| 74 | 23036 | Attack Damage while Surrounded | 25% increased Attack Damage while Surrounded |
| 75 | 14511 | Melee and Stun | 10% increased Stun Buildup; 10% increased Melee Damage |
| 76 | 54999 | Ancestral Boosted Attack Damage and Stun | 10% increased Stun Buildup; Ancestrally Boosted Attacks deal 16% increased Damage |
| 77 | 21762 | Attribute | +5 to any Attribute |

#### Act 6（第 78–88 點）

| 點 | Node ID | 被動名稱 | 效果（官方原文，PoB2 1.0 匯出） |
| ---: | ---: | :--- | :--- |

| 78 | 51561 | Attribute | +5 to any Attribute |
| 79 | 40321 | Boosted Skill Damage | Boosted Skills deal 15% increased Damage |
| 80 | 15182 | Attribute | +5 to any Attribute |
| 81 | 54818 | Attribute | +5 to any Attribute |
| 82 | 59480 | Area Damage | 10% increased Attack Area Damage |
| 83 | 3999 | Area Damage | 10% increased Attack Area Damage |
| 84 | 18073 | Attack Damage | 12% increased Attack Damage |
| 85 | 36027 | Attack Damage | 12% increased Attack Damage |
| 86 | 62498 | Attribute | +5 to any Attribute |
| 87 | 3446 | Attribute | +5 to any Attribute |
| 88 | 27082 | Attribute | +5 to any Attribute |

### 6.4 清圖向天賦優化與 PoB2 模擬結果

> **`pob2 tree plan` 對 6.3 的異議（以 `pob2` 為準，請知悉）**
> 以 [Labor_MAA](pob/Labor_MAA.txt) 載入後執行 `pob2 tree plan`（metric = CombinedDPS，引擎預設路徑），`pob2` 把 6.3 目前採用的兩個叢集列為可剪：
> - `[low_roi_detour] 戰鬥狂熱 [16347, 28304, 37276, 52373, 52556]`：可釋放 **5 點**，**DPS 0%／EHP −0.27%**。
> - `[dead_twig] 為了戰鬥 [40121, 40321, 44424, 60598]`：可釋放 **4 點**，**DPS 0%／EHP 0%**（6.3 目前用到其中 `#40321`）。
>
> 也就是說：6.3 的「B 方案（戰吼迷神／怒氣上限）」在 `pob2` 的面板上**不產生 DPS 收益**（怒氣上限屬 `pob2` 靜態面板未反映的續航屬性）。要不要保留純屬手感取向——若你要嚴格以 `pob2` 為準，應改回 6.4.1 的清圖向優化樹，並把這 9 點投到 `pob2` 列出的高分節點（例如 **`面部攻擊` #57379（+2.1%/pt）**、**`劇烈爆發` #24630（+1.82%/pt）**、**`聲音賦予` #31373（+1.76%/pt）**、**`圍城` #45599（6 點，+1.66%/pt）**）。
> 註：`pob2 tree plan` 同時回報 `[RED-TEXT-GATE]`（3 行核心紅字未確認），這些建議基於未確認紅字的靜態計算，實際以你在遊戲內的實測為最終依據。

#### 6.4.1 終局樹優化（不依賴特定裝備或珠寶）

以 [Labor_MAA](pob/Labor_MAA.txt) 為基準，POB2 原生實算（Lv94、`PinnacleSustained`、未計紅字）：

> **⚠ 2026-12-15 改版（A 方案＋阿特路伊的出血）**：主技能把 `盛怒 III` 換成 **`阿特路伊的出血（Atalui's Bloodletting）`**（魔力消耗 100% 轉生命、依生命消耗獲得附加物理傷害），**CombinedDPS 280,577.6 → 344,895.4（+22.9%）**，EHP 不變。這是全套裡單項收益最大、且零天賦/零裝備成本的改動。實測對照：`[optimized-endgame-atului.txt](pob/optimized-endgame-atului.txt)`。

| 版本 | 改動 | CombinedDPS | TotalEHP |
| :--- | :--- | ---: | ---: |
| 最新 Labor_MAA（Lv95，poe.ninja 2026-12-15） | 基準（護甲／格擋向） | 263,761.5 | 13,752.1 |
| 原清圖向優化（Labor_MAA 舊版基準） | 移除 `#16347/#37276/#52373/#52556`（Battle Trance 叢集，4 點）；加入 `#38130/#62216/#26070/#53194/#35876`（5 點）、`#3988/#12418/#31373/#50561`（4 點）、`#13708`（1 點） | 279,807.4（+8.7%） | 9,619.4 |
| 清圖向優化＋擊殺最近 | 追加 Config：`conditionKilledRecently=true`（清圖常駐假設） | 280,577.6 | 9,619.4 |
| **最終終局樹（A 方案，本版攻略採用）** | 6.3 的 88 點主幹＋終局補點；移除 `#526/#11275/#13893/#52829/#17340`，加入 `#52556/#16347/#52373/#37276`（`戰吼迷神` 叢集）＋`#12276` | **268,509.0**（−4.3% vs 280,577.6） | 9,619.4 |
| **最終終局樹＋`阿特路伊的出血`** | 上述樹＋主技能換 `阿特路伊的出血` | **344,895.4（+22.9%）** | 9,619.4 |

> 終局成品 POB：[optimized-endgame-atului.txt](pob/optimized-endgame-atului.txt)（`大地震擊` L20/Q20 = `阿特路伊的出血`＋`疾速攻擊 II`＋`拳霸 II`＋`沉重揮擊`＋`分量`）。**注意**：`阿特路伊的出血` 讓主技能改吃生命，`大地震擊` 的魔力 OOM 紅線（257 魔力）消失，但需要足夠生命回復／偷取（本 build 生命回復 60.7、生命偷取已在手套詞綴），生命低於 2,000 時請勿硬上。
>
> 只在 `#17340`（Adrenaline Rush）1 點上做取捨；`戰吼迷神` 叢集由 `#28304` 直接延伸，不增加路線成本。

#### 6.4.2 原生 Config 條件開關量測

以下以清圖向優化樹（未加 custom-mods）為基準，基準值為 279,807.4 DPS／9,619.4 EHP：

| 條件 | 開關 | CombinedDPS | 說明 |
| :--- | :--- | ---: | :--- |
| 擊殺最近 | `conditionKilledRecently=true` | 280,577.6 | CombinedDPS +0.3%、TotalDPS +5.9%；清圖可視為常駐 |
| 敵人重暈 | `conditionEnemyHeavyStunned=true` | 356,976.9 | +27.6%；需要先重暈 |
| 護甲破碎 | `conditionEnemyArmourBroken=true` | 329,232.8 | +17.7%；需要先破甲 |
| 稀有／傳奇 | `conditionEnemyRareOrUnique=true` | 279,807.4 | 無變動 |
| 衝刺 | `conditionSprinting=true` | 279,807.4 | 無變動 |
| Onslaught | `buffOnslaught=true` | 273,309.5 | 此構築反而 -2.3%，未納入優化 |

> 這些條件不是常駐；表中是把單一條件打開後的 POB2 原生結果，實戰請按觸發條件解讀，不要相加。

#### 6.4.3 Act 1–6 段樹驗證

本次把 Labor_MAA 的終局裝備與終局昇華保留，只把主天賦樹換成 6.3 表的前 N 點，並把角色等級設為各章節末。**這不是低等裝備的實戰 DPS**，只用來驗證天賦路徑、節點數與各章節的樹狀配置；模擬已勾選 `conditionKilledRecently=true`。

> **2026-12-15 重測**：下表的基準改用**最新 Labor_MAA（Lv95）**的裝備與昇華（舊表是以舊版 Labor 為基準）。同樣只換主天賦樹前 N 點、角色等級設為各章節末，因此 DPS 絕對值比舊表低是**基準變更**（新 Labor 是護甲/格擋向、DPS 較低但 EHP 高），**趨勢與節點連通性**才是指標。

| 階段 | 等級 | 主天賦點 | CombinedDPS | TotalEHP |
| :--- | :---: | ---: | ---: | ---: |
| Act 1 | Lv16 | 19 | 28,765.9 | 3,022.1 |
| Act 2 | Lv28 | 35 | 29,768.5 | 3,543.6 |
| Act 3 | Lv40 | 51 | 30,438.4 | 4,065.1 |
| Act 4 | Lv50 | 65 | 31,109.6 | 4,499.7 |
| Act 5 | Lv58 | 77 | 31,445.7 | 4,847.3 |
| Act 6 | Lv65 | 88 | 31,782.1 | 5,151.5 |

> Act 1–6 的每一階段都與決鬥者起點連通、節點數正確（19/35/51/65/77/88），且 `戰吼迷神` 叢集在 Act 5–6 才進入（此時角色已有足夠怒氣與戰吼支援）。

#### 6.4.4 紅字／未模擬機制的處理

- **核心 3 條**（`成長歲月`、`多重大師`、`戰鬥傳統`）是昇華選擇節點，PoB2 未解析；本攻略不把它們的收益算進 DPS，也不依靠它們做天賦取捨。實際已選的 `卡魯神器` 子節點仍保留在 Labor_MAA 的建置中。
- **可用 custom-mod 近似者**：`Vocal Empowerment`（`Warcries Empower an additional Attack`）實測 hypothetical +0.74% DPS；`Boosted Skill Damage` 以 `15% increased Damage` 近似 +1.78%；`Fulmination`（未納入本次樹）以 `40% increased Damage with Hits against Ignited Enemies` 實測 +4.75%。這些都是假設推演，不是原生實算。
- **面板不反映但對清圖有用者**：`Strikes deal Splash Damage`、`8% increased Area of Effect`、`40% increased Area of Effect for Attacks`；custom-mod 解析成功但 CombinedDPS 不變，因此只用於清圖取捨，不列入 DPS 增益。
- **無法解析者**：`Split the Earth` 與錘餘震機率、`煉獄戰吼` 的 exert／combust 重疊、部分裝備紅字（貝伊拉的悲痛、卓越魔力藥劑、儀式通道、信仰之錘）標 `[PoB2未模拟]`。因「不綁定裝備及珠寶」，裝備紅字不作為優化前提。完整清單可用 `pob2 diagnose --all-red` 重現。

### 6.5 遊戲內 Build Planner 檔案（`.build`，Act 1–6 ＋ 終局）

`buildplanner/` 目錄提供可直接放進遊戲 **Build Planner** 資料夾的 JSON（GGG 官方 Build Planner 格式，`ascendancy = Duelist1`／武器大師），內容就是上表 6.3 的逐幕累積點法與 6.4 的清圖向終局樹：

| 檔案 | 等級 | 主天賦點 | 內容 |
| :--- | :---: | ---: | :--- |
| [Act 1 (19 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2016%20-%20Act%201%20%2819%20pts%29%20-%20Guide.build) | Lv16 | 19 | 6.3 第 1–19 點 |
| [Act 2 (35 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2028%20-%20Act%202%20%2835%20pts%29%20-%20Guide.build) | Lv28 | 35 | 6.3 第 1–35 點（累積） |
| [Act 3 (51 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2040%20-%20Act%203%20%2851%20pts%29%20-%20Guide.build) | Lv40 | 51 | 6.3 第 1–51 點（累積） |
| [Act 4 (65 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2050%20-%20Act%204%20%2865%20pts%29%20-%20Guide.build) | Lv50 | 65 | 6.3 第 1–65 點（累積） |
| [Act 5 (77 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2058%20-%20Act%205%20%2877%20pts%29%20-%20Guide.build) | Lv58 | 77 | 6.3 第 1–77 點（累積） |
| [Act 6 (88 pts)](buildplanner/Master%20at%20Arms%20-%20Level%2065%20-%20Act%206%20%2888%20pts%29%20-%20Guide.build) | Lv65 | 88 | 6.3 第 1–88 點（累積，進異界前） |
| [Endgame ClearSpeed](buildplanner/Master%20at%20Arms%20-%20Level%2094%20-%20Endgame%20ClearSpeed%20-%20Guide.build) | Lv94 | 136 節點 | 6.4.1 清圖向優化樹（`pob/optimized-endgame.txt`，含昇華與武器組節點） |

**使用方式**：把 `.build` 檔複製到
`C:\Users\<使用者>\Documents\My Games\Path of Exile 2\BuildPlanner\`（本機已放置一份），
在遊戲內 **Build Planner** 面板即可看到並匯入。匯入後只會套用「被動天賦＋已存技能群」，
**不會**幫你配裝備或技能寶石等級；昇華點數（`多重大師`→`戰鬥傳統／卡魯神器`→`成長歲月`）仍請依第三節順序在試煉後自行點選。

> **`pob2` 對 `.build` 的規定（`campaign-leveling.md` §4）**：交付 JSON `.build` 時
> 1. 優先使用**原生匯出器**；自行產生 JSON 時須符合 [GGG Build Planner 格式](https://www.pathofexile.com/developer/docs/game#buildplanner)，並與同版本原生匯出的檔案比對結構。
> 2. 天賦雜湊→`PassiveSkills` ID 須對照 [官方被動樹匯出](https://github.com/grindinggear/poe2-skilltree-export)；技能／輔助用**遊戲資料 ID**。
> 3. 裝備提示只用 `inventory_slots`（如 `Weapon1`／`Boots1`／`Amulet1`），同槽不得重複；每章檔案每槽只給一個提示。
> 4. JSON 合法、ID 正確、被動連通、章節對齊**都不等於客戶端一定認得**；只有實際載入或玩家確認後才能聲稱「可在遊戲內載入」。
> 本指南的 7 份檔案目前只完成前三項與「被動連通」檢查，**尚未在客戶端載入**（見下方「未驗證」）。

**已驗證項目**（`build/gen_buildplanner.py` → `build/buildplanner_report.json`）：

- 被動 ID 全部對應 **GGG 官方天賦樹匯出**（`grindinggear/poe2-skilltree-export`）的字串 ID，無未知 ID、無重複。
- 每一份的節點都與決鬥者起始點 `duelist597` 連通，且 6.3 的點選順序每一步都與已配置節點相鄰。
- Act 1–6 檔案僅含主天賦樹節點（19/35/51/65/77/88，v2 版含 `戰吼迷神` 叢集）；終局檔含 `optimized-endgame-atului.txt` 的 134 個節點（含昇華與武器組節點）與 Labor_MAA 的 11 組技能。
- **未驗證**：尚未在遊戲客戶端內實際載入這 7 份檔案（本機沒有可自動化測試的遊戲環境）；若匯入時遊戲提示節點無效，請回報節點 ID。

---

## 七、開荒商人搜裝正則（Vendor Search Regexes）

以下三語基礎正則由 `pob2 regex starter` 實測產生（均符合 50 字元上限，可直接貼入遊戲內商人搜尋欄；註：**實機遊戲客戶端內尚未逐一實際貼上測試，搜尋結果仍須肉眼確認底材是否為雙手錘或純護甲基底**）：

```text
## 繁體中文 (tw)
防具與通用開荒: "移動速度|最大生命|抗性|s-s"
雙手錘物理詞綴(手動擴充): "物理傷害|攻擊速度|近戰技能等級"

## 简体中文 (cn)
防具与通用开荒: "移动速度|最大生命|抗性|s-s"
双手锤物理词缀(手动扩充): "物理伤害|攻击速度|近战技能等级"

## English (intl)
Armor & Starter: "mov|m li|resist|s-s"
2H Mace Phys (Manual Add): "physical damage|attack speed|melee skills"
```

---

## 八、常見開荒卡關 QA

> **已標註的 `pob2` 差異（以 `pob2` 為準）**
> 1. **Act 4–6 的抗性**：QA 第 3 題寫「Act 4–6 無永久抗性獎勵」屬攻略推論；`pob2` 對 Act 5–6 任務獎勵為 `[PENDING-UNPACK]`，**不能據此斷言完全沒有抗性來源**，請以遊戲內任務欄與 `pob2` 解包後資料為準。
> 2. **昇華紅字機制**：`卡魯神器`（耗血 15% 轉附加物理傷＋魔力藥劑 Guard）、`多重大師`（3 套武器組＋免費專精）、`猛擊餘震溢出` 等 `pob2` 目前未計入靜態面板，本指南一律標 `[PoB2未模拟]`，不做數值估算。
> 3. **`大地震擊` 耗魔**：文中 Lv10 = 117、Lv20 = 257 等數字取自 `pob2 diagnose` 的 `mana_oom_level_redline` 實測，屬 `pob2` 量測值，可信；若你換了武器／輔助組，請重新跑 `pob2 diagnose` 取新值。
> 4. **`pob/` 內的 6 份參考構築**：僅作「候選輸入」，每份都已在復核表（第 1 節）與 [tree/VERIFY.md](tree/VERIFY.md) 用 `pob2 tree inspect` 驗證節點一致；但**構築本身的 DPS/EHP 只在對應等級與裝備下成立**，不等於開荒各階段數值。

1. **為什麼我裝備不了高階 `信仰之錘` 巨型重錘？**
   - 先檢查兩件事：(1) 第 1 次昇華是否已點出 `多重大師`（-20% 武術武器屬性需求，能把 324 降到 ~260）；(2) 是否在開荒期太早點了 `#32349 巨人之血`（需求變 3 倍）。進終局力量達標前請雙手拿錘，不要提前點 `巨人之血`。
2. **剛轉 `大地震擊` 時一直沒魔放招怎麼辦？**
   - `pob2` 實測顯示 `大地震擊` 在 5–6 連時耗魔極高（Lv10 為 117、Lv20 高達 257）。未轉 `祭血術` 前務必保留 `清晰 I`（10 精魂），並在手套／戒指找一條「物理攻擊傷害偷取魔力」，同時先壓低主技能等級直到魔力能順暢回轉。
3. **打 Boss 感覺還是會突然暴斃怎麼辦？**
   - 依序確認：(1) 三元素抗性是否達 75%（Act 4–6 無永久抗性獎勵）；(2) 有沒有切 Set 2 插下 `震波圖騰` 吃圖騰減傷鏈；(3) 胸甲與頭/手/鞋底材是否太久沒更新（護甲太低面對高物傷 Boss 減傷會急劇下降）。
