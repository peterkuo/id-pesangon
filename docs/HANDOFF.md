# id-pesangon 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID Pesangon & UPMK Calc（中文：印尼勞動法離職補償試算／印尼文：Kalkulator Pesangon & UPMK Indonesia）
- **Slug / Repo**：`id-pesangon` / `peterkuo/id-pesangon`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia；公開清單 `webApps` 投遞標記為 `data-region="ID"`）。
- **語系政策**：Beta 期依 `webapp-kit/languages.md` 豁免條款，產品內文 UI 提供目標國母語（`id` Bahasa Indonesia）與英文（`en`），其餘首選語系自動回退至 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用印尼（ID）。轉正前可評估補齊全 18 語系 UI。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生 PNG 圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留精確白名單外部連結：`https://peterkuo.github.io/webApps/`（`#moreApps`，僅置於「？」彈窗底部）與 `https://peterkuo.github.io/webApps/feedback/`（`#feedback`），並附完整 MIT License。
- `#share` 依 R053 置於「？」說明彈窗頂端，守住主頁極簡。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-pesangon --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-pesangon
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **GitHub 儲存庫**：`https://github.com/peterkuo/id-pesangon`（Public，主分支 `main`，Pages 來源 `main` `/` 根目錄）
- **目前狀態**：已完成本機獨立 Git 初始化與乾淨提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（嚴守單線解耦規範，本開發對話未執行 `gh repo create` 或 `git push`）。
- **Local 測試清單**：已透過 `catalog.mjs --add id-pesangon "ID Pesangon & UPMK Calc"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：18/18 PASS（含 PP 35/2021 UP 1–9 月、UPMK 0/2–10 月、5 種倍率 `0.5x/0.75x/1x/1.75x/2x`、UPH 21/25 日換算、PP 68/2009 最終 PPh 21 累進級距、`id+en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-pesangon --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-pesangon`：PASS（5/5 gates，於併發閘門保護下完成並已歸還槽位）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（2025–2026）：Indonesia PP 35/2021 Pasal 40(2) UP (1–9 mo)、Pasal 40(3) UPMK (2–10 mo)、Pasal 40(4) UPH、Pasal 41–57 PHK 倍率 (`0.5× / 0.75× / 1× / 1.75× / 2×`)，以及 PP 68/2009 一次給付 PPh 21 Final（0% / 5% / 15% / 25%，無 PTKP 減除）。

## 已知限制與下一步
- 本試算適用 PKWTT（正式無限期契約勞工）之 PP 35/2021 標準情境；PKWT 合約期滿補償金或企業內規優於法令之 Uang Pisah 另計。
- 下一步：由「GH 發布員」單線執行建倉、推送、啟用 Pages 與投遞 `directory-queue`（標記 `data-region="ID"` 與 `Beta`）；轉正（移除 `Beta`）前再依規範執行 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:30:09.001Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-pesangon（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-pesangon/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-pesangon --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 3 CSS 回補（v002，2026-12-27）
- 補齊全域 `[hidden] { display: none !important; }`（R105）及 `#toast:not(.show):not(:popover-open) { display: none; }`（R154），修正 `tools/verify.mjs` 寫死 `v001` 封存版號斷言改讀 `version.js`，升版 `v001 -> v002` 並重建 `offline.html`。
- 驗證：`node --test tools/verify.mjs`、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。

## v003 本機候選

phase6 wave2 ID-PESANGON-P1-001 6 年 12 月和 7 年差 760 萬盾 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave2/T4/id-pesangon.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/id-pesangon.json。未提交、發布或獨立驗收。

## A 軌 `calculator-kit` 同位取代完成（v003，2027-01-01）
- **三方基準**：線上 `origin/main` `0987175`（`v002`）→ 本機 `HEAD` `6e4e2ec` + 未提交 `v003`（含 `ID-PESANGON-P1-001` 年資進位與 `data-region="ID"`／R100 移入「？」）→ `calculator-kit` 單一引擎同位取代候選（維持 `v003` 並重建 `offline.html`）。
- **Parity Matrix（零功能閹割）**：
  - `ID-01` PP 35/2021 UP 1–9 月表＋`6y 12m === 7y 0m`（`tenureMonths` 0..600 進位、總上限 600 月）：`preserved`
  - `ID-02` PP 35/2021 UPMK 0 / 2–10 月表：`preserved`
  - `ID-03` 5 段 PHK 原因倍率（`0.5× / 0.75× / 1× / 1.75× / 2×`，僅乘 UP）：`preserved`
  - `ID-04` UPH 未休假換算（`1/21` vs `1/25`）＋其他 UPH（改純 BigInt `mulDivRound` 零浮點誤差）：`improved`
  - `ID-05` PP 68/2009 一次給付 PPh 21 Final 4 級距（`tier.progressive` `perTier` `HALF_UP` + 4 級明細節點）：`improved`
  - `ID-06` `LAW_META` 與跨年度 `reviewDue`（`2027-01-01` 觸發低調黃色警示條並維持開放試算）：`improved`
  - `ID-07` 嚴格輸入撤回（非法／空值／負數／小數／超界立即撤回全部衍生值為 `—` 並停用複製鈕）：`improved`
  - `ID-08` `id-pesangon.state.v1` 無損遷移至 `v2`（`createRevisionSafeStorage`）＋ R245 跨分頁衝突防護＋雙向回退演練：`preserved`
  - `ID-09` 純內聯 SVG 長條圖、快捷月薪鈕、複製摘要（附 fallback）、重設 Toast Undo、`id+en` 雙語、`#share`/`#moreApps` 歸位、`sw.js` 雙快取與 `offline.html`：`preserved`
  - `ID-10` 桌機 `1280×800` 雙欄一屏零捲動（`scrollHeight: 800`）、手機 `390×844` `<header>` `44px`＋Hero 置頂＋全控制項 `≥44×44px`＋R161 `@media screen { [hidden] }`：`improved`
- **新增與升級檔案**：`calc-kit.js`、`calc-descriptor.js`、`calc.js`（單引擎薄層，保留原匯出介面與 `LAW_META`）、`app.js`、`index.html`、`style.css`、`locales.js`、`sw.js`、`offline.html`、`tools/calculator-kit/descriptor.json`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/runtime/*`、`tools/oracles/index.json`（14 組獨立 Oracle）、`tools/oracles/legacy-calc-baseline.cjs`、`tools/batch-profile.json`、`tools/batch-probes.mjs`、`tools/regression.test.mjs`、`tools/verify.mjs`。
- **驗收結果（全綠）**：
  - `check-law-spec.mjs id-pesangon --require-r0-verified`：`R0-VERIFIED`（PASS）
  - 三方對拍（`tools/regression.test.mjs`）：**4/4 PASS**（含 14 組獨立 Oracle、2,200 組有效對拍 0 誤差、320 組非法撤回、200 組變形／進位測試、v1→v2 無損遷移／回退演練／R245 跨分頁衝突防護、`LAW_META` 跨年警示）
  - 突變測試（10 類人為錯誤含 `M10` 50M 邊界差 1 IDR 與 `M6` 年資上限退化）：**10/10 攔截**
  - `node --test tools/verify.mjs`：**19/19 PASS**
  - `verify-calc-app.mjs id-pesangon --require-law-spec --smoke`：**PASS**（14 Oracles、8 R230 probes、`stability-lint --strict` **0 error(s), 0 warn(s), 1 info**、`stability-smoke` **8/8 gates**）
  - 雙端實機截圖與 `file://` 離線檢查（無頭 Chrome）：`desktop 1280×800`（`header 44px`, `scrollWidth 1280`, `scrollHeight 800`, `tinyUnder44 []`, `errors []`）、`mobile 390×844`（`header 44px`, `scrollWidth 390`, `tinyUnder44 []`, `errors []`）、`offline.html` 一致；實測 `6y 12m` → `Rp 86.100.000` / 失焦正規化 `7y 0m`、`-1` 立即撤回為 `—` 且複製停用、切換 `id` 語系正常。
  - **自評分數（評審團 2.1 視角）**：**94 / 100（0 P0 / 0 P1）**。
- **備註**：本案屬 `v003` 同位取代，因 `reviewDue = 2027-01-01` 且當日為 `2027-01-01`，畫面顯示低調黃色警示條並維持 2026 基線開放試算；後續跨年法規更新（如印尼 2027 新規）再依 `LAW-SPEC.md` 獨立查核更新。
