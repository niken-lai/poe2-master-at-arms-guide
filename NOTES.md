# 進階資料與查證（原攻略完整版）

> 開荒時請看精簡版 **[README.md](README.md)**；本檔保留完整 PoB2 復檢報告、6 份參考 PoB 一覽、終局雙藍本、PDF《決鬥者超爽鎚形態開荒》交叉分析、PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》（1–31 級過渡改寫）與所有原始數據，供查證用。

---

## 原攻略完整版（2026-12-16 封存）

> **攻略定位與版本基準**：Path of Exile 2 **1.0.0（Conquerors of Wraeclast）** 完整六章戰役（已移除 EA 時期 Interludes）。
> **終局目標藍本**：結合 6 份 1.0 前段玩家實戰配置（[Labor_MAA](pob/Labor_MAA.txt) / [wednesdany](pob/wednesdany.txt) / [Prozuuuuu](pob/Prozuuuuu.txt) 等，詳見第一節一覽表），目標鎖定「**後期強度最高 ＋ 清圖強 ＋ 生存高**」的 **雙手錘猛擊／大地震擊（Sunder）武器大師**。
> **結構對標**：格式與細節完整對齊 Mobalytics Starter Guide（含第 5 節「分階段技能寶石配置圖」與第 6 節「分階段被動天賦樹配置圖」），並已透過 **`pob2`** 完成分級模擬復檢。
> **互動天賦樹規劃器（重做版 v2，移植 PoB2 天賦樹系統）**：開啟 [tree.html](tree.html) 可載入 1.0 天賦樹（5,425 節點 / 2,015 群組 / 6,436 連線、26 個昇華起點）與 6 份 PoB 預設構築，支援 Act 1→6 階段切換（19／35／51／65／77／88 點）、**攻略 §三 昇華配點（Act 2 百藝大師 → Act 3 年少歷練 → Act 4 戰鬥傳統／卡魯遺物 → Act 5 防禦招式＋免費專精；8 點制，免費專精與多選選項不計點；攻略舊譯對照：多重大師／成長歲月／卡魯神器／防禦架勢）**、**節點名稱與詞綴中英對照（官方 GGG zh-TW overlay＋ PoB2 英文原文；hover／iPad 面板／樹上標籤／搜尋皆雙語）**、武器組 I／II（／III）分配、左鍵配置／自動連通最短路徑、右鍵取消子樹（Shift＝只退自己）、搜尋（中／英／中文詞綴）、迷你地圖、匯出 JSON／匯入 PoB 分享碼或 PoB2 XML；**iPad／觸控：單指拖曳、雙指縮放、空白雙擊放大、點節點彈出底部詳情面板（配置／取消按鈕）與 ☰ 操作面板**。直達連結：[Act 1](tree.html?stage=act1) ｜ [Act 2](tree.html?stage=act2) ｜ [Act 3](tree.html?stage=act3) ｜ [Act 4](tree.html?stage=act4) ｜ [Act 5](tree.html?stage=act5) ｜ [Act 6](tree.html?stage=act6) ｜ [昇華樹](tree.html?view=asc) ｜ [6 份 PoB 預設](tree.html?build=b5) ｜ [自由配置](tree.html?stage=free)。
>
> **最後復檢**：2026-12-15，`pob2 0.2.9`（engine pin `3d6df1a66009`）。終局對照表以直接載入 `pob/` 內 POB 的 `pob2 diagnose`／`pob2 compare` 為準；分級模擬曲線仍為 `what-if` 模擬，詳見第 2 節註解；清圖向天賦優化與逐點段樹見 6.3–6.4。
> **2026-12-16 追加**：以本機 `pob2 0.2.6`（同一 engine pin `3d6df1a66009`）對 PDF《決鬥者超爽鎚形態開荒！亂殺劇情秒殺》做交叉分析，實測並新增終局優化檔 `pob/optimized-endgame-ws2*.txt`（武器組 2 免費 10 點、有利形勢格擋叢集、Consideration 專精）；詳見第 7 節。
>
> **2026-12-18 追加**：使用者提供 PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》（9 頁）。**1–31 級過渡改為 `浴血之刃` ＋ `充能斬`（雙手劍，準備姿態）**，Lv31 才轉回 `大地震擊` ＋ `鍛造之錘`；Act 1–2 的技能／輔助／裝備與 §5.2 階段 A 已改寫，`buildplanner/` 的 Act 1／Act 2 `.build` 同步重生。詳見第九節。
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
3. 原攻略採「**錘系猛擊一貫制**」，從 Act 1 到終局不必中途大洗武器類型；**但 2026-12-18 依您提供的 PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》，1–31 級改回「雙手劍 `浴血之刃`→`充能斬`」過渡**（Lv31 再轉錘），見第九節。
   - 備註：Charged Slash 的 Ancestral Call 問題是 1.0 初期實測；若現行版本仍遇到，可改回本節的雙手錘開荒（舊 Act 1–2 連線：`轟動猛擊`＋`七傷破`，在 git 歷史）。Act 1–2 的主天賦樹不變，兩套都能用。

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
> **2026-12-16 終局優化（PDF 交叉分析，見第 7 節）**：推薦 [optimized-endgame-ws2-block.txt](pob/optimized-endgame-ws2-block.txt)（389,316.9 DPS／11,920.6 EHP）；攻擊向 [optimized-endgame-ws2.txt](pob/optimized-endgame-ws2.txt)（395,953.2／9,799.5）；生存向 [optimized-endgame-ws2-block-consideration.txt](pob/optimized-endgame-ws2-block-consideration.txt)（350,056.5／14,304.7）。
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

5. **PoE2 1.0 規則提醒**：無幻色石/連結石（主動技自帶 2 輔助孔，靠工匠石升至 6 連）；一般輔助寶石不同組可重複使用（唯血脈輔助限全構築 1 顆）；`大地震擊`/`鍛造之錘`/`躍擊`/`充能斬` 雙持皆有 **-30% 總傷懲罰**，請使用雙手武器（Lv1–30 雙手劍、Lv31 後雙手錘）或「巨人之血配單手雙手錘＋塔盾」。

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
- **玩法節奏（2026-12-18 起依 PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》）**：
  - 起手：第一章拿到 `浴血之刃`（初始技能）與 `充能斬`（回城第二個技能）就成形；兩招都限**劍**，全段用雙手劍。
  - 循環：按 `浴血之刃` 進「準備姿態」→ 按 `充能斬`（準備姿態＝旋斬＋連鎖閃電投射物）。普通形態 `充能斬` 有 325% 更多感電機率（打王可先上感電；準備姿態旋斬不會感電）。
  - 輔助：`浴血之刃`←疾速攻擊 I、盛怒 I；`充能斬`←元素武裝 I、疾速攻擊 I（裝備冰／火點傷少 → `閃電同調`）。
  - 第一章輔助取得順序（PDF）：① 盛怒 → ② 元素武裝 I → ③ 疾速攻擊 → ④ 疾速攻擊（可重複）或 `閃電同調`。
  - 精魂（Freythorn 三祭壇 +30 後）：二選一 — `灰燼之捷 (30)` 刷圖／`戰爭之旗 (30)` 打王。
  - 裝備：雙手劍一直換更高基礎物理（或元素）傷害；手套「攻擊附加 XX–XX 傷害」；鞋子移動速度；戒指找鍛鐵戒指；武器打孔上物理／閃電傷害符文；項鍊 `+1 近戰技能等級` 最好。
  - 天賦：PDF 提醒前期先補暈眩閾值（連招怕被打斷）；本攻略 Act 1 樹的 `鎮壓`（+15% 暈眩累積、+25% 雙手武器傷害）與通用雙手武器點不洗，Lv31 轉錘可直接沿用。
- **必拿永久獎勵**：
  1. Clearfell 擊敗 `Beira of the Rotten Pack` → **+10% 冰抗**
  2. Hunting Grounds 擊敗 `The Crowbell` → **+2 武器組天賦**
  3. Ogham Farmlands 撿 `Una's Lute` 回城交給 Una → **+2 武器組天賦**
  4. Freythorn 啟動 3 祭壇擊敗 `迷霧之王` → **+30 精魂**（+ Lv4 精魂石，立刻開 `灰燼之捷`）
  5. Ogham Manor 1F 擊敗 `Candlemass` → **+20 最大生命**
- **Boss 提醒**：打 Act 1 尾王伯爵前向商人買藍寶石戒指撐高冰抗。

### Act 2：瓦斯提里沙漠（Lv 16–28）
- **玩法節奏**：維持 `浴血之刃` → `充能斬`；多一顆 `風切突刺（Rending Dash）`（位移＋低血斬殺，可在準備姿態使用、不破姿態）。第二章第一個低階工匠石先給 `充能斬` 開連線。
  - 連線：`充能斬`←元素武裝 II、疾速攻擊 I、元素專注；`浴血之刃`←疾速攻擊 I、盛怒 I、防禦姿態；`風切突刺`←疾速攻擊 I；精魂仍是 `灰燼之捷` 或 `戰爭之旗`（30）。
- **必拿永久獎勵**：主線/遺物任務 **+4 武器組天賦**、**+10% 電抗**、**+1 護符欄位＆永久屬性選項**；絲克瑪試煉首次擊敗 `Rattlecage` 必掉未切割精魂石，並拿下 **第 1 次昇華（`多重大師`）**。
- **Boss 提醒**：進尾王前優先補齊閃電抗性，每 6–8 等更換更高基礎傷害的雙手劍。
- **⚠ 昇華差異**：PDF 是「騎士」昇華（第 1 次 `召喚侍從` → 侍從 `裂地斬`＋`劇變`；第 2 次 `卡古蘭戰旗`）。本攻略職業是「武器大師」，**沒有侍從**，第 1 次昇華仍是 `多重大師`（第三節）；侍從相關不採用。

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

#### 階段 A：Act 1–2（Lv 1–30，雙手劍充能斬過渡期）— 2026-12-18 改

> **來源**：使用者提供的 PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》（9 頁）。PDF 走的是**騎士**昇華（第 1 次 `召喚侍從` → 侍從 `裂地斬`＋`劇變`；第 2 次 `卡古蘭戰旗`）；本攻略是**武器大師**，所以只採用「充能斬循環／支援連線／裝備思路」，**侍從、裂地斬、劇變、卡古蘭戰旗不採用**，昇華照第三節（Act 2 `多重大師`／`百藝大師`）。完整對照見第九節。
>
> **簡中 → 繁中**：浸血之刃＝`浴血之刃（Bloodied Blade）`、充能挥砍＝`充能斬（Charged Slash）`、元素军械＝`元素武裝（Elemental Armament）`、快速攻击＝`疾速攻擊（Rapid Attacks）`、狂怒＝`盛怒（Rage）`、元素集中＝`元素專注（Elemental Focus）`、防御姿态＝`防禦姿態（Defensive Stance）`、闪电协调＝`閃電同調（Lightning Attunement）`、撕裂冲刺＝`風切突刺（Rending Dash）`、战旗＝`戰爭之旗（War Banner）`。
>
> **核心循環**：按 `浴血之刃`（進準備姿態）→ 按 `充能斬`（準備姿態＝旋斬＋連鎖閃電投射物）。普通形態 `充能斬` 有 325% 更多感電機率（打王用），準備姿態旋斬不會感電。兩招都限**劍** → 1–30 級用雙手劍，Lv31 轉雙手錘（階段 B）。`浴血之刃` 可留一顆 Lv1 副本，中期不需要它輸出時換回降耗魔。

**Act 1（Lv 1–16）**

| 技能組 | 主動 / 精魂技 | 輔助寶石順序（依工匠石孔數填入） | 武器組 / 精魂 |
| :--- | :--- | :--- | :--- |
| **起手（準備姿態）** | **浴血之刃** *(初始技能)* | ① `疾速攻擊 I` → ② `盛怒 I` | 雙手劍 |
| **主要輸出** | **充能斬** *(第一章第二個技能)* | ① `元素武裝 I` → ② `疾速攻擊 I`（裝備冰／火點傷少 → 改 `閃電同調`） | 雙手劍 |
| **精魂光環（2 選 1）** | **灰燼之捷**／**戰爭之旗** | 無輔助 | **30 精魂** |

**Act 2（Lv 16–28）**

| 技能組 | 主動 / 精魂技 | 輔助寶石順序（依工匠石孔數填入） | 武器組 / 精魂 |
| :--- | :--- | :--- | :--- |
| **主要輸出** | **充能斬** | ① `元素武裝 II` → ② `疾速攻擊 I` → ③ `元素專注`（上它後不能再造成元素異常，不必再打感電） | 雙手劍（第 2 章第一個低階工匠石先開這裡） |
| **起手（準備姿態）** | **浴血之刃** | ① `疾速攻擊 I` → ② `盛怒 I` → ③ `防禦姿態`（進準備姿態獲得護衛：5% 最大生命、4 秒） | 雙手劍 |
| **位移／斬殺** | **風切突刺** | ① `疾速攻擊 I` | 雙手劍（可在準備姿態用、不破姿態；擊殺得狂怒球） |
| **精魂光環（2 選 1）** | **灰燼之捷**／**戰爭之旗** | 無輔助 | **30 精魂** |

**裝備思路（PDF，Lv1–31）**

- 武器：雙手劍，一直換更高基礎物理傷害（權重：物理傷害 > 閃電傷害 ≈ 近戰技能等級）；打孔上物理或閃電傷害符文。
- 手套／戒指：物理傷害 > 閃電傷害 > 抗性 ≥ 生命；手套優先「攻擊附加 XX–XX 傷害」，戒指撿鍛鐵戒指。
- 鞋子：移動速度 > 生命 > 抗性。項鍊：近戰技能等級 +1 > 生命 > 抗性。其他防具：生命 > 抗性（護甲高更好）。
- 每升幾等回城看商人有沒有更好的雙手劍；藥劑換高級（Act 3 任務選紅藥加暈眩門檻）。
- PDF 提醒：前期天賦先補**暈眩閾值**，否則連招（準備姿態循環）容易被怪打斷。本攻略 Act 1–2 樹為通用雙手武器（`鎮壓` +15% 暈眩累積／+25% 雙手武器傷害、`近戰暈眩累積`），**未改樹**；若常被打斷可先用裝備詞綴補。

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
| **Set 1（PDF 尖刺戰吼，選配）** | **碎地重擊** (L20/Q20) | `疾速攻擊 II` + `餘震 II` + `分量` + `拳霸 II` + `沉重揮擊`（血脈版可換 `梅德偉的殞落` + `沃拉娜的圍攻`） | PDF 2026-12-16 推薦的單體技能；**需天賦餘震機率 80–90%**；`[PoB2未模拟]` 猛擊餘震（見 7.3–7.4） |

> **PDF 交叉分析（2026-12-16）**：PDF 指 1.0.0b 後 `鍛造之錘` 削弱，改用 `碎地重擊（Earthshatter，簡中「尖刺戰吼」）` 打單體、`大地震擊` 清圖；但 `pob2` 未模擬猛擊餘震／裂縫額外機率，因此本攻略**預設仍保留** `大地震擊（阿特路伊的出血）` 與 `鍛造之錘`，另列 7.4 的轉型條件與路徑成本。詳見第七節。

---

## 六、分階段被動天賦樹配置圖（對標 Mobalytics 第 6 節）

> 下方天賦節點名稱與 `#NodeID` 皆由 `pob2 tree inspect` 與 `pob2 data tree` 實測核對自 [Labor_MAA](pob/Labor_MAA.txt) 與 [wednesdany](pob/wednesdany.txt)。
>
> 🧭 **互動開荒天賦樹（重做版 v2）**：[tree.html](tree.html) ｜ [Act 1](tree.html?stage=act1) ｜ [Act 2](tree.html?stage=act2) ｜ [Act 3](tree.html?stage=act3) ｜ [Act 4](tree.html?stage=act4) ｜ [Act 5](tree.html?stage=act5) ｜ [Act 6（88 點）](tree.html?stage=act6) ｜ [昇華樹](tree.html?view=asc)
> 只放**本攻略第 6.3 節這一套開荒主天賦（88 點）＋ 第三節的昇華配點**：預設載入 Act 6 完整點法（主天賦 88／88、昇華 8／8），上方階段列可切換 Act 1→6 累積進度（主天賦 19／35／51／65／77／88 點；昇華 0／2／4／6／8／8 點）。**中英對照**：節點名稱與詞綴以 GGG 官方 zh-TW overlay（WebPoB `poe2-i18n-zh-TW.json`，`source: ggg-cdn-0.5.5.10`＋`treeOverlays 1_0`）對照 PoB2 `tree_1_0.lua` 英文原文；資料存於 `tree-app/zh-tw-data.js`（由 `tools/build-zh-tw-data.cjs` 產生），缺官方譯名的少數節點退回英文。資料：PoB2 `tree_1_0.lua`（5,425 節點／2,015 群組／6,436 連線、26 個昇華起點）＋ 6 份 PoB 構築 ＋ README 6.3／§三。功能：縮放拖曳／hover 提示／點擊配置與自動補路徑／右鍵取消子樹／主天賦與武器組 I・II（III）分配與點數上限計數／昇華配點與建議步驟／中英雙語搜尋／迷你地圖／相對基準；並支援 PoB 分享碼與 PoB2 XML 匯入。**觸控（iPad）**：單指平移、雙指 pinch、空白雙擊放大、點節點顯示底部詳情面板與配置按鈕、☰ 面板。深層連結：`?stage=act1..act6`、`?build=b1..b6`、`?view=asc|main`、`?focus=<id>&zoom=0.5`、`?ws=1..3`、`#c=<share>`。

---

## 七、PDF《決鬥者超爽鎚形態開荒！亂殺劇情秒殺》交叉分析與終局優化（2026-12-16）

> **資料來源**：使用者提供的 PDF（56 頁，內容為騰訊文檔《決鬥者超爽鎚形態開荒！亂殺劇情秒殺》完整匯出）＋本機 `pob2 0.2.6`（engine pin `3d6df1a66009`）實測。PDF 的天賦截圖沒有節點 ID，本節所有節點名稱／數值都以 PoB2 1.0 樹資料回查，不從截圖猜測。
>
> **簡中 → PoB2 繁中對照**：`尖刺战吼＝碎地重擊（Earthshatter）`、`势大力沉＝分量（Heft）`、`沉重挥舞＝沉重揮擊（Heavy Swing）`、`快速攻击 II＝疾速攻擊 II（Rapid Attacks II）`、`余震 II＝餘震 II（Aftershock II）`、`战争铁拳 II＝拳霸 II（Fist of War II）`、`狂怒 III／盛怒 III＝Rage III`、`冈姆的疯狂＝岡姆的癲狂（Kaom's Madness）`、`冷酷＝孜孜不倦（Tireless）`、`包围头＝限制之令（Constricting Command）`。

### 7.1 PDF 的重點與本攻略差異

| 面向 | PDF（2026-12-16 版） | 本攻略現行 | 判斷 |
| :--- | :--- | :--- | :--- |
| 開荒 1–30 級 | 「老孤獨」左右鍵（浸血之刃＋充能揮砍）；**31 級拿到 9 級技能石才轉錘** | **2026-12-18 已改為同一套**：Act 1–2 `浴血之刃`＋`充能斬`（見第九節），Lv31 轉 `大地震擊`＋`鍛造之錘` | 已對齊；只剩昇華差異（PDF 是騎士 `召喚侍從`，本攻略是武器大師 `多重大師`） |
| 主技能 | 大地震擊清圖；鍛造之錘打王；**1.0.0b 削弱鍛造之錘後，70–80 級轉「尖刺戰吼」打單體、大地震擊保留清圖** | 終局大地震擊（阿特路伊的出血）＋鍛造之錘 | PDF 未提阿特路伊；本攻略的 +22.9% 已實測保留。尖刺戰吼的傷害核心是猛擊餘震，`[PoB2未模拟]` |
| 餘震／裂縫 | **左側拿餘震機率到 80–90% 才轉尖刺戰吼**；加裂縫讓大地震擊範圍變大 | 目前 4 個餘震機率節點合計 **41%**（#13937 8%、#13980 20%、#14693 8%、#52829 5%），沒有裂縫分支節點 | 要追 PDF 路線需重配 12–19 點（7.4） |
| 武器組雙天賦 | 紅（雙手錘／攻擊）＋綠（戰吼）兩組分開點，對應技能也要設武器組 | WS1 11/30、WS2 1/30 | **本次補到 WS1 11/30、WS2 11/30**（見 7.2，免費 10 點） |
| 昇華 | 前期 `烏旗守衛之刃`／`競技場之血` 吸血；`多重大師`＋**武器專精：審慎（Consideration）給錘組**、`毀滅（Ruin）` 給戰吼組 | 多重大師、卡魯神器、成長歲月、防禦架勢、武器專精：信念＋毀滅 | 可選把「信念」換「審慎」（7.2 ③），生存大幅提升但面板 DPS 下降 |
| 包圍頭（限制之令） | **「-4」最好**（少 4 個敵人即視為被包圍） | 已有 `限制之令`，詞條正是 **Require 4 fewer enemies to be Surrounded** | 符合，免換 |
| 神龕錘（信仰之錘） | 2–5D 高性價比；**帶神龕錘後不要切換武器組**（切換會清掉神龕效果） | 已有 `信仰之錘（The Hammer of Faith）` ＋ `五芒屏障（Chernobog's Pillar）` | 本次 WS2 配點在目前生效組內，**不需要切換武器組** |
| 抗性 | 三抗 50%+ 夠打劇情，之後補 75% | 火 75% ✓、混沌 75% ✓、**冰 62%／電 64% 未滿** | 進圖前仍需用戒指／護符補滿（既有待辦） |

### 7.2 本次已套用的終局優化（PoB2 實測）

基準為 [pob/optimized-endgame-atului.txt](pob/optimized-endgame-atului.txt)（Lv94 決鬥者／武器大師）。下表全部直接載入 PoB2 以 `pob2 summary` 重算：

| 版本（新檔） | 改動 | CombinedDPS | TotalEHP | 生命 | 護甲／格擋 | 主天賦 | WS1／WS2 |
| :--- | :--- | ---: | ---: | ---: | :---: | :---: | :---: |
| 原版 `optimized-endgame-atului.txt` | — | 344,895.4 | 9,619.4 | 2,060 | 6,794 / 30% | 123/124 | 11／1 |
| **① WS2 免費點** `optimized-endgame-ws2.txt` | 只加 10 點 WS2（不花主天賦點） | **395,953.2（+14.8%）** | 9,799.5（+1.9%） | 2,070 | 6,794 / 31% | 123/124 | 11／11 |
| **② 平衡版（推薦）** `optimized-endgame-ws2-block.txt` | ①＋拔 3 點火穿換「有利形勢」3 點 | **389,316.9（+12.9%）** | **11,920.6（+23.9%）** | 2,070 | **8,225 / 40%** | 123/124 | 11／11 |
| **③ 生存版** `optimized-endgame-ws2-block-consideration.txt` | ②＋「武器專精：信念」→「武器專精：審慎」 | 350,056.5（+1.5%） | **14,304.7（+48.7%）** | 2,070 | 8,225 / **50%** | 123/124 | 11／11（精魂 51） |

**① WS2 免費 10 點（零主天賦成本）**
- `pob2` 計點規則：`weaponSetPointsShared = Σused − max(used)`；目前 WS1 已用 11/30，因此 **WS2 從 1 點補到 11 點不需要付出主天賦點**（summary 警告也寫「You have 10 Weapon set 2 passives available」）。
- 以 `pob2 tree weapon-set` 的候選池逐點實測（每次 `what-if tree --tree-node <id> --alloc-mode 2` 看 DPS），選出 10 點路徑：`#7668 Crushing Fear`（4 點，Empowered Attacks +35%）、`#40292 Nimble Strength`（4 點，+10% 攻擊傷害、命中＝力量）、`#11037 Combatant`（決鬥者選項，2 點，持盾攻擊 +20% 傷害）。
- 路徑上自動一併點到的 `#5800/#43149 Attack Damage and Accuracy`、`#21982/#47371 Empowered Attack Damage`、`#14572 Block and Parry Debuff Magnitude`（3% 格擋率）、`#22975/#37612 +5 力量` 也都是有效詞條（所以總計 11 個 WS2 節點）。

**② 平衡版：3 點火穿 → 3 點「有利形勢」格擋叢集**
- 移除 3 個純傷害節點：`#11275 Fire Penetration`（6% 火穿）、`#13893 Fire Penetration and Stun Buildup`（5% 火穿）、`#42390 Overheating Blow`（對重暈敵人 +25% 物理轉火）→ 換 `#45585`、`#55617 Armour and Evasion while Surrounded` ＋ `#19546 Favourable Odds`（被包圍時 +30% 格擋率、+40% 異常/暈眩門檻、+10% 偏斜）。
- 我們的盾 `Chernobog's Pillar` 有「每 1% 格擋率 → 1% 傷害轉火」，因此 +30% 格擋率同時補回傷害；實測 **DPS 只 −1.7%（395,953→389,317），EHP +21.6%、護甲 6,794→8,225、格擋 31%→40%**。沒有犧牲 PDF 重視的「Boosted Skill Area／裂縫範圍」節點。

**③ 生存版：把「信念」換成 PDF 推薦的「審慎（Consideration）」**
- `#13437 Weapon Mastery: Conviction` → `#18262 Weapon Mastery: Consideration`（`+15% 格擋率、+10% 精魂、裂縫分支 +1`；最後一項 `[PoB2未模拟]`）。
- 實測（在 ② 的基礎上）：**DPS −10.1%（389,317→350,057），EHP +20.0%（11,921→14,305），格擋 40%→50%，精魂 46→51**。代價是少了「物理擊中幸運」與失血吸血，換來 PDF 所說的「審慎給錘組、毀滅給戰吼組」與更高承傷上限。

### 7.3 PDF 技能配置在 PoB2 的實測（含未模擬限制）

以下全部在 `optimized-endgame-ws2-block.txt`（②）的樹與裝備上量測：

| 主技能配置 | PoB2 面板 | 相對現行 | 說明 |
| :--- | ---: | ---: | :--- |
| 現行：`大地震擊`＋`阿特路伊的出血`＋疾速 II＋拳霸 II＋沉重揮擊＋分量 | 389,316.9 | — | 主技能命中；阿特路伊貢獻 +22.9%（見 §5.2 階段 C） |
| 同上，`沉重揮擊`→`餘震 II` | 305,509.2 | −21.5% | 面板只算命中；餘震本身 `[PoB2未模拟]` |
| PDF 舊版 6L：`大地震擊`＋疾速 II＋拳霸 II＋沉重揮擊＋分量＋餘震 II | 315,834.2 | −18.9% | 同上 |
| PDF 最新 6L：`大地震擊`＋拳霸 II＋盛怒 III＋**岡姆的癲狂**＋分量＋餘震 II | 209,745.9 | −46.1% | 岡姆的癲狂「額外裂縫」／餘震 `[PoB2未模拟]`；PDF 這是**清圖向**（5–6 條裂縫全屏） |
| PDF 推薦單體：`碎地重擊`＋疾速 II＋餘震 II＋分量＋拳霸 II＋沉重揮擊 | Slam 63,968.7 ／ Explosion 248,189.6 | — | 用 6L 血脈版（梅德偉的殞落＋沃拉娜的圍攻）＝ Slam 53,151.7 ／ Explosion 206,927.3；**兩者都未含餘震／裂縫分支**（`[PoB2未模拟]`） |

> **重要**：`pob2 0.2.6` 引擎原始碼中沒有 `aftershock` 的計算路徑（grep `Modules`／`Classes` 無結果），所以上表**不能用來判斷尖刺戰吼流派強弱**。PDF 的實戰主張（1.0.0b 後鍛造之錘削弱、餘震 80–90% 時尖刺戰吼單體更強）必須以遊戲內實測驗證；本攻略預設不把未經 PoB2 量化的技能組設為主技能。

### 7.4 若要走 PDF 的「尖刺戰吼」路線（可選）

- 目前主樹的猛擊餘震機率合計 **41%**：`#13937 Mace Aftershock Chance 8%`、`#14693 同 8%`、`#13980 Split the Earth 20%`、`#52829 Mace Aftershock Chance 5%`。
- PDF 要求 **80–90%**。用 `pob2 tree steiner` 從目前樹量到的路徑成本（含路徑節點）：

| 節點 | 效果 | 花費 | 加上後餘震機率 |
| :--- | :--- | ---: | ---: |
| `#12276 Mace Aftershock Chance` | +8% 猛擊餘震 chance | **1 點** | **49%** |
| `#42275 Earthbreaker` | +35% 猛擊餘震 chance | 12 點 | 76% |
| `#56959 Groundbreaking` | +15% 猛擊餘震 chance、+25% 鋸齒地面 | 7 點 | 56% |
| `#1466 Clawed Hammer` | +10% 餘震 chance、+15% 額外裂縫 | 7 點 | 51% |
| `#5642 Behemoth` | +10% 餘震 chance、+3% 生命、+8% 攻擊範圍 | 6 點 | 51% |
| `#20251 Splitting Ground` | +20% 額外裂縫 chance、+10 力量 | 6 點 | 41%（只加裂縫） |
| `#1155 Devastation` | +30% 額外裂縫 chance | 5 點 | 41%（只加裂縫） |

- 例：`#42275`（12 點）→ 76%；`#56959＋#1466＋#5642` 合計 18 點 → 76%；`#42275＋#56959` 合計 19 點 → 91%。目前主天賦 123/124，要裝這些必須先退款；`pob2 tree plan` 可考慮的零面板損失節點有 `為了戰鬥` 4 點、`工匠之焰` 3 點等，但這些在遊戲內是 Boosted 範圍／點燃範圍，**不是真的沒用**（只是 PoB2 面板不計），請自行取捨。
- ⚠ **`pob2 tree steiner` 不分辨武器組身分**（它把 WS 節點也當成已配置根）。`#15738`／`#52403`（各 +5%）雖然 steiner 會算出 1–2 點，但兩者其實掛在 **WS1 的 `#12418`** 後面：主樹（`allocMode 0`）與 WS2（攻擊組）的連通圖都走不到它們；要硬裝就得把 `#3988`、`#12418` 一起從 WS1 搬進 WS2，反而多花 3 點。**不建議。** 想補餘震請直接點上面的 `#12276`（1 點、接在珠寶插槽 `#26725` 上）。
- PDF 的武器組設定：攻擊類技能設武器組 1、戰吼類設武器組 2；若使用神龕錘（信仰之錘）則**不要切換武器組**。本攻略的 WS2 配點不需要切組即可生效。

### 7.5 新增檔案與對照

| 檔案 | 用途 | 實測（PoB2） |
| :--- | :--- | :--- |
| [pob/optimized-endgame-ws2.txt](pob/optimized-endgame-ws2.txt) | 只補 WS2 免費 10 點（攻擊向） | 395,953.2 DPS／9,799.5 EHP |
| [pob/optimized-endgame-ws2-block.txt](pob/optimized-endgame-ws2-block.txt) | **推薦**：WS2 免費點＋有利形勢格擋叢集 | 389,316.9 DPS／11,920.6 EHP／40% 格擋 |
| [pob/optimized-endgame-ws2-block-consideration.txt](pob/optimized-endgame-ws2-block-consideration.txt) | 生存向：再加 Consideration 專精 | 350,056.5 DPS／14,304.7 EHP／50% 格擋／51 精魂 |
| [pob/optimized-endgame-atului.txt](pob/optimized-endgame-atului.txt) | 原版保留（基準與對照） | 344,895.4 DPS／9,619.4 EHP |
| [pob/optimized-endgame-ws2-block-earthshock.txt](pob/optimized-endgame-ws2-block-earthshock.txt) | **碎地重擊變體**：②＋`#12276`（1 點）＋碎地重擊 6 連（含餘震 II）＝ **84% 餘震** | 同 ②（389,316.9／11,920.6）；餘震 `[PoB2未模拟]` |

> 驗證方式：三個新檔都是 `pob2 export --format code` 匯出的分享碼，再以 `pob2 load <檔> --quiet` ＋ `pob2 summary` 重新載入核對，數字與上表一致。`pob2` 無法單獨驗證 `.build`（BuildPlanner）格式；`buildplanner/` 的 `.build` 已於 2026-12-18 由 `tools/build-buildplanner.cjs` 重建（見第八節）。

### 7.6 碎地重擊變體：84% 餘震，零退款（2026-12-17）

檔案：[pob/optimized-endgame-ws2-block-earthshock.txt](pob/optimized-endgame-ws2-block-earthshock.txt)（以 ② `optimized-endgame-ws2-block.txt` 為底）。改動只有兩處：

1. **主天賦加 1 點 `#12276 Mace Aftershock Chance`（+8%）**：它與已配置的珠寶插槽 `#26725` 相鄰，`1` 點可達，主天賦從 123/124 → **124/124**，**不用退款**。
2. **新增第 14 組技能**：`碎地重擊 Earthshatter (20/20)` ＋ `餘震 II` ＋ `疾速攻擊 II` ＋ `分量` ＋ `拳霸 II` ＋ `沉重揮擊`（label `Earthshatter 6L (aftershock build)`，`set2=true`，與大地震擊同組設定）。原本第 6 組 `大地震擊`（阿特路伊的出血）保持不變、仍是主技能組。

**餘震機率合計 = 84%**（PDF 要求 80–90%）

| 來源 | 數值 |
| :--- | ---: |
| `#13937 Mace Aftershock Chance` | 8% |
| `#14693 Mace Aftershock Chance` | 8% |
| `#13980 Split the Earth` | 20% |
| `#52829 Mace Aftershock Chance and Stun Buildup` | 5% |
| `#12276 Mace Aftershock Chance`（本次新增） | 8% |
| **天賦小計** | **49%** |
| `餘震 II Aftershock II` 輔助寶石 | 35% |
| **總計** | **84%** |

- **不改 DPS／EHP 面板的理由**：`#12276` 只給「餘震機率」，`pob2` 完全不把猛擊餘震計入面板（`surpassing-slam-aftershocks-unsimulated`，`AftershockChance` 0 引用），所以樹上的這一動在 PoB2 是 0% 變動；第 14 組不是主技能組，也不影響主技能的面板。因此這個檔案沿用的面板仍與 ② 相同：**389,316.9 DPS／11,920.6 EHP／40% 格擋**。切到第 14 組看碎地重擊時，面板（Slam 63,968.7／Explosion 248,189.6）**仍然不含餘震那一段**，不能拿它跟 389,316.9 比。
- **武器組計算方式（重要）**：引擎用 `GetSocketGroupWeaponSet(mainSocketGroup)` 決定要算哪一組（`CalcSetup.lua:1082`）。你的主技能 `大地震擊` 是 `set2=true`，所以面板只算 **WS2（11 點）**；WS1 那 11 點（戰吼冷卻／Empowered Attack）在這個數字裡是 0。`#12276` 放在**主樹**，任何武器組都生效，所以不受此影響。
- **為什麼不建議 `#15738`＋`#52403`（各 +5%）**：它們掛在 WS1 的 `#12418` 後面，主樹／WS2 都不可達；硬把 `#3988/#12418` 搬到 WS2 會讓 `weaponSetPointsShared`（`used − min(ws1,ws2)`，見 `Build.lua:1030`）失衡，要退 3 點才裝得下。
- **驗證（2026-12-18 已用 `pob2` 引擎重算）**：`pob2 load` ＋ `pob2 summary` 這份變體檔 → **CombinedDPS 389,316.9／TotalEHP 11,920.6**，與 ② 完全相同（符合上面「`#12276` 不被模擬 → 0% 面板」的預期）；`pob2 tree inspect` → **Passives 124/124、WS1 11/30、WS2 11/30、148 節點**；`pob2 skills` → 14 組、主技能 `#6 大地震擊`、`#14 Earthshatter 6L (aftershock build)` 內容正確。
  - 同日也修正了先前的環境問題：當 `pob2` 回 `spawn EPERM` 時，是**舊的 PoB2 daemon（由低完整性 shell 起的）在 spawn 計算用 worker 時被拒**。解法：`pob2 stop`，然後在較寬權限的環境（或你自己的一般 PowerShell 視窗）跑一次任何 `pob2` 指令讓 daemon 重起即可；之後在受限 shell 的 `pob2` 也能正常算。
  - 靜態檢查也一致：`#12276` 存在且與已配置 `#26725` 相鄰、`餘震 II` 用官方 gemId `SupportGemAftershockTwo`、主樹 126/126 與 WS2 137/137 全部連通。

## 八、BuildPlanner（`.build`）配點檔（2026-12-18 重建）

[buildplanner/](buildplanner/) 是遊戲內 Build Planner 用的 `.build` 檔（8 個），**沒有自動更新**——改完 build 要自己重跑產生器（見下）。這一節取代 15/12 的舊 7 檔（舊檔名 `Master at Arms - Level … - Guide.build` 已移除）。

| 檔案（＝遊戲內顯示名稱） | 對應 | 節點數 | 技能組 |
| :--- | :--- | ---: | ---: |
| `武器大師 Lv16 Act1（19點）開荒.build` | Act 1 主天賦（§5.2 階段 A） | 19 | 3 |
| `武器大師 Lv28 Act2（35點）開荒.build` | Act 2（§5.2 階段 A） | 35 | 4 |
| `武器大師 Lv40 Act3（51點）開荒.build` | Act 3（階段 B，不含緊急時刻） | 51 | 7 |
| `武器大師 Lv50 Act4（65點）開荒.build` | Act 4（同上） | 65 | 7 |
| `武器大師 Lv58 Act5（77點）開荒.build` | Act 5（階段 B 全 8 組） | 77 | 8 |
| `武器大師 Lv65 Act6（88點）開荒.build` | Act 6（同上） | 88 | 8 |
| `武器大師 Lv94 終局推薦（格擋 40%）.build` | [pob/optimized-endgame-ws2-block.txt](pob/optimized-endgame-ws2-block.txt)（124/124、WS1 11／WS2 11） | 146 | 13 |
| `武器大師 Lv94 碎地重擊（餘震 84%）.build` | [pob/optimized-endgame-ws2-block-earthshock.txt](pob/optimized-endgame-ws2-block-earthshock.txt)（124/124） | 147 | 14 |

> **開荒階段的技能／輔助**：依 §5.2 連線表寫入，資料在 `tools/buildplanner/stage-skills.json`（每個 gemId 都用 `pob2 data gem` 核對）。**2026-12-18 起 Act 1、Act 2 改讀各自的新條目**（`act1`／`act2`：`浴血之刃`＋`充能斬`＋`風切突刺`＋精魂二選一），Act 3–6 仍用階段 B（依等級門檻略去 Act 3–4 的 `緊急時刻`；`疾速攻擊 I/II`、`盛怒 II/III` 取後者，震波圖騰的 `應急圖騰 II／堅韌圖騰 II` 取前者，備選記在 JSON 的 `alt`）。終局兩檔的技能組則照舊由 PoB2 分享碼 XML 解出。

**重新產生**

```powershell
# 這個環境沒有 node 在 PATH；可用 Harness 內建 Node：
$node = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\DeepSeek Harness.exe"   # ELECTRON_RUN_AS_NODE=1
& $node tools/build-buildplanner.cjs                 # 寫 buildplanner/*.build ＋ 複製到 Documents\My Games\Path of Exile 2\BuildPlanner
& $node tools/build-buildplanner.cjs --no-game-copy  # 只寫 repo 內
& $node tools/build-buildplanner.cjs --refresh-ids "<GGG poe2-skilltree-export data.json>"   # 更新 tools/buildplanner/passive-ids.json
```

- 輸入（都在 repo 內）：`tools/buildplanner/stages.json`（Act 1–6 共 88 點；由舊 `tree/stages.json` 原樣搬入）、`tools/buildplanner/stage-skills.json`（Act 1／Act 2 各自條目＋Act 3–6 的階段 B 技能＋輔助連線與 `minLevel`）、`tools/buildplanner/passive-ids.json`（PoB2 節點數字 ID → `.build` 字串 ID，5,422 個；源自 GGG 官樹匯出）、`tree_1_0.lua`（節點連線，用來檢查連通性）、`pob/optimized-endgame-ws2-block*.txt`（終局樹與技能組直接從分享碼解出：`<Spec nodes>` ＋ `<SkillSet><Skill>` 的 `gemId`）。
- 產生時會驗證：每個節點都對得到字串 ID（本次 missing=0）、全部節點可從職業起點連通（unreachable=0）、JSON 可解析；報告寫在 `tools/buildplanner/last-report.json`。
- 終局清單含所有已配置節點（昇華＋武器組＋主樹），只略去職業起點（遊戲內隱含）——與舊產生器相同；遊戲內 Build Planner **沒有**武器組／昇華點數模型，所以 `.build` 只是「一次點完的清單」，不代表遊戲內可以照點數配。
- 仍屬「未驗證」產出：本次沒有在遊戲客戶端 Build Planner 實際載入。
- 舊的 scratch 腳本 `build/gen_buildplanner.py`（不在 repo）已被 `tools/build-buildplanner.cjs` 取代。

---

## 九、1–31 級「充能斬」過渡改寫（PDF《決鬥者 騎士輪椅充能揮砍開荒攻略》，2026-12-18）

> **來源**：使用者提供的 PDF `决斗者 骑士充能挥砍.pdf`（9 頁，標題「决斗者 骑士轮椅充能挥砍开荒攻略」）。以 PDF 文字層抽取後整理；寶石名稱、gemId 與效果逐項用 `pob2 data gem` 核對（PoE2 1.0）。PDF 也附了天賦截圖（第一章：`舉重若輕`／`鎮壓` 局部放大；第二、三章：整樹截圖），但**沒有節點 ID**；截圖已抽出並嵌入 §9.3，主天賦樹仍未改。
>
> **簡中 → 官方繁中（攻略用）**：浸血之刃＝`浴血之刃（Bloodied Blade，SkillGemBloodiedBlade）`、充能挥砍＝`充能斬（Charged Slash，SkillGemChargedSlash）`、元素军械＝`元素武裝（Elemental Armament）`、快速攻击＝`疾速攻擊（Rapid Attacks）`、狂怒＝`盛怒（Rage）`、元素集中＝`元素專注（Elemental Focus）`、防御姿态＝`防禦姿態（Defensive Stance）`、闪电协调＝`閃電同調（Lightning Attunement）`、撕裂冲刺＝`風切突刺（Rending Dash）`、裂地斩＝`裂地斬（Earthrend）`、剧变＝`動盪（Upheaval）`、电光之刃 II＝`雷導利刃 II`、战旗＝`戰爭之旗（War Banner）`、卡古兰战旗＝`卡古蘭戰旗`、就绪姿态＝`準備姿態（Ready Stance）`。

### 9.1 採用與不採用

| PDF 內容 | 本攻略 | 備註 |
| :--- | :--- | :--- |
| `浴血之刃` → 準備姿態 → `充能斬`（旋斬＋連鎖電投射物） | **採用**（Act 1–2，雙手劍） | `充能斬` 限劍；普通形態 325% 更多感電機率，準備姿態旋斬不會感電 |
| Act 1 輔助：`浴血之刃`←疾速攻擊 I、盛怒 I；`充能斬`←元素武裝 I、疾速攻擊 I（冰／火點傷少 → `閃電同調`） | **採用** | 已寫入 §5.2、[README.md](README.md)、`tools/buildplanner/stage-skills.json` |
| Act 2 輔助：`充能斬`←元素武裝 II、疾速攻擊 I、元素專注；`浴血之刃`←疾速攻擊 I、盛怒 I、防禦姿態；`風切突刺`←疾速攻擊 I | **採用** | 第 2 章第一個低階工匠石給 `充能斬` |
| 精魂 2 選 1：`灰燼之捷`（刷圖）／`戰爭之旗`（打王） | **採用** | `.build` 預設 `灰燼之捷`；`戰爭之旗` 記在 `stage-skills.json` 的 `alt` |
| 裝備思路（雙手劍、附加傷害手套、移速鞋、鍛鐵戒指、武器符文、項鍊 +1 近戰技能） | **採用** | 寫入 README Act 1／2 與 §5.2 |
| 天賦先點暈眩閾值（PDF 第一章截圖＝`舉重若輕`） | **辨識出節點**：`不痛不癢`（#44836）的決鬥者選項 **`舉重若輕`（Effortless Grace）**：+20% 暈眩閾值／+10% 攻擊消耗效能／近期擊中敵人 +20% 閃避；起點到此 7 點。**主樹不改**：Act 1–2 仍是通用雙手武器樹（`鎮壓`、`近戰暈眩累積`…） | 截圖與逐點見 §9.3；要不要照 PDF 圖改樹待確認 |
| 昇華 `召喚侍從` → 侍從 `裂地斬`＋`劇變`（埋藏之刃聯動） | **不採用** | PDF 是「騎士」昇華；本攻略是「武器大師」，沒有侍從 |
| 第 2 次昇華 `卡古蘭戰旗` | **不採用** | 同上；仍走第三節（`年少歷練`…） |
| Act 3 起：`先祖怒嚎 I`、`疾速攻擊 II`、`盛怒 II`、`戰旗`＋`灰燼之捷` 雙開 | **不採用** | 本攻略 Lv31 已轉雙手錘（階段 B） |
| 異界 T10「雙天賦」（單手劍＋盾的 `浴血之刃` 組） | **不採用** | 終局是錘系 WS1／WS2（見 7.6） |

### 9.2 換上的內容（摘要）

- **核心循環**：按 `浴血之刃`（進準備姿態）→ 按 `充能斬`。準備姿態的 `充能斬` 是旋斬＋連鎖閃電投射物；普通形態有 325% 更多感電機率（打王可先普通形態上感電）。
- **Lv1 `浴血之刃` 副本**：PDF 建議額外留一顆 Lv1 `浴血之刃`（中期不需它輸出時換回 1 級降耗魔；要輸出再換高級）。
- **Act 1 技能**：`浴血之刃`（初始）—`疾速攻擊 I`—`盛怒 I`；`充能斬`（第一章第二個技能）—`元素武裝 I`—`疾速攻擊 I`；精魂（Freythorn +30）二選一 `灰燼之捷 (30)`／`戰爭之旗 (30)`。
- **Act 2 技能**：`充能斬`—`元素武裝 II`—`疾速攻擊 I`—`元素專注`；`浴血之刃`—`疾速攻擊 I`—`盛怒 I`—`防禦姿態`；`風切突刺`—`疾速攻擊 I`；精魂同上。
- **Lv31 轉型不變**：拿到 Tier 9 技能石後換 `大地震擊`＋`鍛造之錘`（雙手錘）；`浴血之刃`／`充能斬`／`風切突刺` 可移除。
- **`buildplanner/`**：`stage-skills.json` 改為 `act1`、`act2` 各自條目（`tools/build-buildplanner.cjs` 的 `skillsForStage` 先讀 `stages[stageId]`，其餘仍用階段 `B`）；8 個 `.build` 已重跑 —— Act 1 3 組技能、Act 2 4 組技能。
- **`guide-data.js`**：追加 5 個新寶石的彈窗資料＋別名（`浴血之刃`、`元素專注`、`防禦姿態`、`閃電同調`、`風切突刺`；資料來自 `pob2 data gem`＋`gem-icons.json`）；`build-guide-data.cjs` 的 `GEM_ALIASES` 同步補上（含簡體別名）。
- **驗證**：`pob2 data gem --json` 逐項核對 gemId／繁中名／效果；`tools/build-buildplanner.cjs` 重跑 `missing=0`、`unreachable=0`（6 個開荒檔 passives 仍 19/35/51/65/77/88）；`guide-data.js` 通過 `node --check` 與 `JSON.parse`；`.build` 仍屬「未在遊戲 Build Planner 實載」的產出。

### 9.3 PDF 天賦截圖與節點辨識（2026-12-19）

> **圖片來源**：`决斗者 骑士充能挥砍.pdf` 抽取（`pypdf` 解出嵌入圖，已存入 `img/pdf-charged-slash/`）。四張皆為 **PoB2 天賦樹截圖**（深色底、彩色節點圖示、作者用黃線畫路線／紅線標重點），不是遊戲內建天賦頁；截圖沒有節點 ID。

| 圖 | PDF 頁 | 內容 |
| :--- | :---: | :--- |
| [act1_effortless_grace.png](img/pdf-charged-slash/act1_effortless_grace.png) | 5 | 第一章局部放大：`舉重若輕`（決鬥者選項）與其連線 |
| [act1_taunt_path.png](img/pdf-charged-slash/act1_taunt_path.png) | 5 | 第一章局部放大：起點一帶路線（黃線），tooltip 為 `鎮壓`，紅線標重點路段 |
| [act2_tree.png](img/pdf-charged-slash/act2_tree.png) | 6 | 第二章天賦：整樹截圖（黃線＝已配路線；紅箭頭標重點） |
| [act3_tree.png](img/pdf-charged-slash/act3_tree.png) | 7 | 第三章天賦：整樹截圖（紅圈／紅箭頭標重點） |

**節點辨識（可確認者）**

- PDF 原文：「第一章天賦加點：優先點到**暈眩閾值**，否則攻擊動作前搖太長，被打斷後無法進入就緒姿勢…後續一路向下點出**傷害加成**。」
- 截圖 tooltip 的 `举重若轻` → 對照 PoB2 `tree_1_0.lua` ＝ **#44836 `不痛不癢` 的決鬥者選項 `Effortless Grace`（#49869）**：+20% 暈眩閾值、+10% 攻擊消耗效能、近期擊中敵人 +20% 閃避。
- 由決鬥者起點（#50986）到 #44836 的最短路徑為 **7 點**（以 `tree-embed` 相鄰圖 BFS；同長路線不只一條，例如）：
  - 例 A：`護甲和閃避` #59779 → `攻擊速度` #97 → `攻擊速度` #52442 → `護甲和閃避` #34061 → `固守戰場` #56910 → `護甲和閃避` #47150 → `不痛不癢` #44836
  - 例 B：`投射物傷害` #59915 → `攻擊速度` #97 → `攻擊速度` #14254 → `投射物傷害` #13081 → `殘酷無情` #44605 → `護甲和閃避` #38779 → `不痛不癢` #44836
  - 途中 `護甲和閃避` 的「決鬥者」選項可改為 `暈眩門檻`（+12% 暈眩閾值）；哪一條才是 PDF 原圖的路線，仍在逐點對位。
- 之後「一路向下點出傷害加成」：由 #44836 再往南到 `雙手武器：傷害` ×5 → `鎮壓` #25513（11 點），或到 `雙手武器效果範圍` #11410（9 點）等。本攻略 §6 的 Act 1–2 主樹是另一套（通用雙手武器＋屬性點路線），**未替換**。
- ⚠ 第二、三章兩張整樹截圖是 **PoB2 局部放大**（節點間距約 10–15px）且無 UI 座標可對齊，目前**未**逐點還原，只保留原圖供對照。若要整棵 Act 1–3 樹都照 PDF 換，需要先做全樹節點對位，再重算 BuildPlanner（`missing=0`／`unreachable=0` 驗證與 6 段模擬曲線都要重跑）。

### 9.4 使用者提供的 QQ 文檔天賦截圖（2026-12-19）

- 兩張截圖來自《決鬥者超爽錘形態開荒！亂殺劇情秒殺》QQ 文檔（`docs.qq.com/doc/DZUhuY0dSZkZyeUNi`）：
  - `2/101`：該文「1–31 級過渡」用的天賦樹；與 12/16 由舊 PDF 抽出的 `p4_3.png`／`p4_4.png`（1051×705）是同一棵樹（`p4_3` 視野較大）。
  - `8/101`：較後期天賦樹；底部 tooltip 文字「無法被輕度暈眩／衝刺時受到的擊中只會造成 35% 的嚴重暈眩積蓄值／衝刺提供的移動速度加成減半」→ 對照 zh-TW 樹資料＝ **#14540 `烈士意志`（Unwavering）**（keystone，座標 −6864, 3653；唯一相鄰節點 #16845）。
- **已核對**：本攻略 `tools/buildplanner/stages.json` 的 Act 2–6 已含 #16845；終局 `pob/optimized-endgame-ws2-block*.txt` 也已含 **#14540**＋#16845（即文檔後期樹的重點 keystone，終局已有）。README Act 4 的「往烈士意志」與資料一致。
- ⚠ **未完成**：`2/101` 嗰棵 1–30 過渡樹的逐點 node list 未還原。遊戲內天賦截圖冇節點 ID；試過圈形節點偵測＋縮放／平移投票（8 種方向）自動對位，未成功。要完全跟圖改 Act 1–2 主天賦（`stages.json`／`tree.html`／BuildPlanner），需要：該文檔的 PoB2 分享碼（或 wegame BD link 全文——舊 PDF 只顯示 `…/share/m6Any6zlFjblNGWmMGEsX…` 被截斷）、或遊戲天賦頁逐個節點 hover 的 tooltip 截圖。
