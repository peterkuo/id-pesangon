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
