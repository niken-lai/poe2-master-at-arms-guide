# 【PoE2 1.0】決鬥者「武器大師（Master at Arms）」Act 1–6 手把手開荒攻略（PoB2 復檢＋技能與天賦配置圖版）

> **攻略定位與版本基準**：Path of Exile 2 **1.0.0（Conquerors of Wraeclast）** 完整六章戰役（已移除 EA 時期 Interludes）。
> **終局目標藍本**：結合 6 份 1.0 前段玩家實戰配置（[Labor_MAA](pob/Labor_MAA.txt) / [wednesdany](pob/wednesdany.txt) / [Prozuuuuu](pob/Prozuuuuu.txt) 等，詳見第一節一覽表），目標鎖定「**後期強度最高 ＋ 清圖強 ＋ 生存高**」的 **雙手錘猛擊／大地震擊（Sunder）武器大師**。
> **結構對標**：格式與細節完整對齊 Mobalytics Starter Guide（含第 5 節「分階段技能寶石配置圖」與第 6 節「分階段被動天賦樹配置圖」），並已透過 **`pob2`** 完成分級模擬復檢。
> **互動天賦樹規劃器（重做版 v2，移植 PoB2 天賦樹系統）**：開啟 [tree.html](tree.html) 可載入 1.0 天賦樹（5,425 節點 / 2,015 群組 / 6,436 連線、26 個昇華起點）與 6 份 PoB 預設構築，支援 Act 1→6 階段切換（19／35／51／65／77／88 點）、武器組 I／II（／III）分配、左鍵配置／自動連通最短路徑、右鍵取消子樹（Shift＝只退自己）、搜尋、迷你地圖、匯出 JSON／匯入 PoB 分享碼或 PoB2 XML。直達連結：[Act 1](tree.html?stage=act1) ｜ [Act 2](tree.html?stage=act2) ｜ [Act 3](tree.html?stage=act3) ｜ [Act 4](tree.html?stage=act4) ｜ [Act 5](tree.html?stage=act5) ｜ [Act 6](tree.html?stage=act6) ｜ [昇華樹](tree.html?view=asc) ｜ [6 份 PoB 預設](tree.html?build=b5) ｜ [自由配置](tree.html?stage=free)。
>
> **最後復檢**：2026-12-15，`pob2 0.2.9`（engine pin `3d6df1a66009`）。終局對照表以直接載入 `pob/` 內 POB 的 `pob2 diagnose`／`pob2 compare` 為準；分級模擬曲線仍為 `what-if` 模擬，詳見第 2 節註解；清圖向天賦優化與逐點段樹見 6.3–6.4。
>
> **資料真源（本案唯一仲裁）**：所有數值、機制與開荒路線以 **pob4agents 的 `pob2`（PoE2 1.0）** 及官方匯出資料為準；攻略書寫、玩家 PoB、外部網站僅作候選輸入。若兩者衝突，**以 `pob2` 為準，並在文中列出差異**。
> 依 `pob2` 的通報規則：`pob2` 未模擬的機制標 `[PoB2未模拟]`；1.0 尚未解包的項目（如 Act 5–6 的任務永久獎勵）標 `[待1.0解包]`／`[PENDING-UNPACK]`；未在客戶端實際載入的產出（如 `.build`）標「未驗證」。
>
> **⚠ 1.0.0b Hotfix 餘震修正（2026-12-16，影響 `鍛造之錘` 的裂隙爆發數字）**：官方 1.0.0b 修掉了「裂隙餘震錯用技能優先擊中倍率」的 Bug。修正前裂隙（Fissures）的餘震被錯算成技能優先擊中傷害，實際傷害比官方預期高好幾倍；修正後恢復正常的餘震懲罰（1.0.0 Notes：所有會產生 Molten Fissure 的技能，餘震傷害 **70% less**）。
> - **受影響**：`鍛造之錘` 的裂隙餘震（螺旋裂隙被戰吼／猛擊引爆的爆發），以及任何走「裂隙＋餘震」的數字。開荒可照 5.2 保留 `鍛造之錘` 連線，但**不要把 1.0.0b 前的面板或攻略數字當成現在的實戰倍率**。
> - **不受影響**：`大地震擊` 主體；`阿特路伊的出血（Atalui's Bloodletting）` 的 +22.9% 面板（那是主技能命中，不是裂隙餘震）；`Split the Earth`／`Mace Aftershock Chance` 這類猛擊自身餘震機率的天賦。
> - **`pob2` 的限制**：引擎（0.2.9／engine pin `3d6df1a66009`）未模擬裂隙餘震（`surpassing-slam-aftershocks-unsimulated`），無法用面板比較 Hotfix 前後；請以遊戲內實測為準。
> - **攻略結論**：5.2 的 `鍛造之錘` 連線照舊保留（戰吼引爆的補充爆發），終局單體主力仍以 `大地震擊（阿特路伊的出血）` 為準，不建議為裂隙繼續投資裂隙天賦。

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
| **Set 1（爆發火裂，Labor_MAA）** | **鍛造之錘** (L18/Q20) | `集中範圍` + `火焰同調` + `拳霸 III` + `盛怒鍛造 II` + (`元素武裝 II`) | 配煉獄戰吼炸開螺旋裂隙（1.0.0b Hotfix：餘震恢復正常懲罰，見版本基準註記） |
| **Set 1（位移收割，Labor_MAA）** | **躍擊** (L18) | `疾速攻擊 II` + `盛怒 II` + `終止` | 進場＋觸發撲殺／低血斬殺 |
| **Set 2（圖騰快照，wednesdany）** | **震波圖騰** (L19) | `疾速攻擊 II` + `應急圖騰 II` + `堅韌圖騰 II` + `增幅光環 II` | 切 Set 2 插下拿護甲/全抗/23%轉傷給圖騰 |
| **Set 2（戰吼快照，Labor_MAA）** | **煉獄戰吼** (L18/Q20) | `憤怒戰吼` + `迴響戰吼` + `火焰專精` + `增幅光環 II` + (`冷卻恢復 II`) | 吃 Set 2 戰吼強化與餘震快照 |
| **Set 3（破甲工具，워리어쪼아요）** | **兇猛怒吼** (L9/Q20) | `暴露戰吼` + `孜孜不倦` + `憤怒戰吼` + `效率 II` | 切 Set 3 破甲與吼出怒氣 |
| **全局 / 增傷精魂** | **灰燼之捷** / **戰爭之旗** | 灰燼：`元素武裝 II` + `增幅光環 II`；戰旗：`增幅光環 I` + `延長持續時間 II` | 連同 `壓倒性的存在+清晰I` + `緊急時刻` 總計 **127 精魂**（胸甲/項鍊須補精魂） |

---

## 六、分階段被動天賦樹配置圖（對標 Mobalytics 第 6 節）

> 下方天賦節點名稱與 `#NodeID` 皆由 `pob2 tree inspect` 與 `pob2 data tree` 實測核對自 [Labor_MAA](pob/Labor_MAA.txt) 與 [wednesdany](pob/wednesdany.txt)。
>
> 🧭 **互動開荒天賦樹（重做版 v2）**：[tree.html](tree.html) ｜ [Act 1](tree.html?stage=act1) ｜ [Act 2](tree.html?stage=act2) ｜ [Act 3](tree.html?stage=act3) ｜ [Act 4](tree.html?stage=act4) ｜ [Act 5](tree.html?stage=act5) ｜ [Act 6（88 點）](tree.html?stage=act6) ｜ [昇華樹](tree.html?view=asc)
> 只放**本攻略第 6.3 節這一套開荒主天賦（88 點）**：預設載入 Act 6 完整點法，上方階段列可切換 Act 1→6 累積進度（19／35／51／65／77／88 點）。資料：PoB2 `tree_1_0.lua`（5,425 節點／2,015 群組／6,436 連線、26 個昇華起點）＋ 6 份 PoB 構築 ＋ README 6.3。功能：縮放拖曳／hover 提示／點擊配置與自動補路徑／右鍵取消子樹／主天賦與武器組 I・II（III）分配與點數上限計數／搜尋／迷你地圖／相對基準；並支援 PoB 分享碼與 PoB2 XML 匯入。深層連結：`?stage=act1..act6`、`?build=b1..b6`、`?view=asc|main`、`?focus=<id>&zoom=0.5`、`?ws=1..3`、`#c=<share>`。
