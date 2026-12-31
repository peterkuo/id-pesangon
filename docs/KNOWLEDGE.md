# id-pesangon 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `id-pesangon` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓印尼勞工（PKWTT）與 HR 在手機或桌機上 1 秒試算 PP 35/2021 離職補償（Uang Pesangon、UPMK、UPH）與離職原因倍率，並直接算出 PP 68/2009 一次給付 PPh 21 Final 最終分離課稅後的實際淨領金額。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ID`)**：僅針對印尼（Indonesia）PP 35/2021 與 PP 68/2009 設計，公開清單標記 `data-region="ID"`。
- **Beta 期語系規則**：產品內文 UI 僅維護 `id`（Bahasa Indonesia）＋ `en`（英文），其餘語系自動回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。轉正前依規範再評估補齊全 18 語系 UI。
- **100% 本機試算＋明確免責**：所有薪資與年資只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 法規依據。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indonesia PP 35/2021 severance calculator: Uang Pesangon (1-9 months), UPMK (2-10 months), UPH, and reason multiplier (0.5x/0.75x/1x/1.75x/2x) + final PPh 21」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜離職原因倍率只乘在 UP（Uang Pesangon），不乘在 UPMK｜依印尼 PP 35/2021 第 41–57 條，0.5×、0.75×、1×、1.75×（退休）、2×（長病／失能／身故）倍率僅套用於基本 Uang Pesangon（1–9 個月），UPMK（3 年起 2–10 個月）維持 1×；PPh 21 Final（PP 68/2009）則針對一次給付（或 2 曆年內領畢）的總額不扣 PTKP 直接按 0%/5%/15%/25% 累進分離課稅。｜主畫面分項與 SVG 拆解清楚區分 UP 倍率與 UPMK 1×，並在「？」說明明確標示適用 PKWTT（非 PKWT 合約補償金）。
- `2026-12-27`｜離線封存與雙導流按鈕白名單｜`offline.html` 必須同時保留 `#moreApps`（固定 `https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`），且 `tools/history.mjs` 與 `tools/verify.mjs` 僅精確放行此二連結；`#share` 依 R053 置於「？」彈窗頂端，守住主頁極簡。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜UPH 未休假換算基數（1/21 vs 1/25）收進「？」設定區｜印尼 5 天制企業常用 21 個工作日、6 天制用 25 個工作日換算日薪；主畫面保持 80/20 簡潔只輸入天數與其他 UPH 金額，將 21/25 切換按鈕收進「？」說明彈窗並持久化至 `localStorage`。
- `2026-12-27`｜純內聯 SVG 堆疊長條圖｜無任何外部圖表依賴，零網路與 `file://` 離線單檔皆即時重繪 UP / UPMK / UPH 構成與 PPh 21 扣稅佔比。
- `2027-01-01`｜A 軌同位取代改採 `calculator-kit` 單一引擎（`v003`）｜`calc.js` 改為 `calc-kit.js`＋`calc-descriptor.js` 薄層（保留 `LAW_META` 與舊函式介面），`lookup.range` 回傳字串值需經 `math.add(..., { int: "0" })` 轉 `BigInt` 以通過 `R230` 邊界型別嚴格核對；儲存改用 `createRevisionSafeStorage` 無損遷移 `id-pesangon.state.v1` → `v2` 並同步鏡射保回退。

### 踩坑解法
- `2027-01-01`｜`ID-PP68-EXACT-50M-ROUNDING-EDGE`（50,000,009 IDR 邊界突變）｜整億／整千萬級距算例容易把 `49,999,999` 的 1 盾偏差四捨五入掩蓋；補 `50,000,009`（`9×5%=0.45→0`）Oracle 後，`M10` 1 盾偏移即刻變紅攔截。
- `2027-01-01`｜桌機單屏零捲動＋手機 Hero 置頂｜利用 `.result-stack { display: contents; }` 搭配 CSS `order` 在手機將 Hero 淨領金額提前至首屏（header `44px`），桌機 `≥960px` 還原雙欄一屏 `1280×800` 零捲動；`offline.html` 外部連結白名單僅放行 `#moreApps` 與 `#feedback`，官方條文來源改以純文字顯示於說明彈窗。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
