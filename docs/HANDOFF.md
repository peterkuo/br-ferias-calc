# br-ferias-calc 接手紀錄

## 專案定位與地區標記
- **產品名稱**：Férias e Abono CLT（BR Férias & Abono Calc／巴西特休假與賣假試算）
- **Slug / Repo**：`br-ferias-calc` / `peterkuo/br-ferias-calc`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（公開清單 `webApps` 標記 `data-region="BR"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `pt` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附巴西地區標示。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，頁首純文字低調顯示 `v002 · Beta by TaiOne`）。
- **雙導流按鈕**：`#moreApps` 置於「？」彈窗底部（`#feedback` 旁）；依 R053 純個人試算定位，將 `#share` 置於「？」彈窗頂端。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-ferias-calc --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-ferias-calc
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**本機驗收通過並已完成乾淨 commit，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，開發對話不自行呼叫 `gh repo create` 或推送）。
- **預計 GitHub 儲存庫**：`https://github.com/peterkuo/br-ferias-calc`（Public，主分支 `main`）
- **預計 Pages 正式網址**：`https://peterkuo.github.io/br-ferias-calc/`（`main` `/` 根目錄部署，HTTPS 強制）
- **公開清單投遞預備**：`data-region="BR"`、`v001 · Beta`、`tools/directory-names.json` 全 18 語系已齊備。
- **Local 測試清單**：已透過 `catalog.mjs --add br-ferias-calc "BR Férias & Abono Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（生成 180 / 192 / 512 px 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 30d/20d、Abono Pecuniário 免稅、2025/2026 INSS 與 Lei 15.270/2025 IRRF 驗證、`pt`+`en` 語系回退、18 語系 `directory-names.json`、離線單檔與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-ferias-calc --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-ferias-calc`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`pt`/`en`、`file://offline.html`、20d/30d 與 Abono 切換、13º 預支、Reset+Undo、`?` 彈窗 `#share`/`#moreApps`/2025–2026 切換）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：CLT Art. 129/130/143/144、CF/88 Art. 7º XVII、STF Tema 985（休假 1/3 須計入 INSS）、ADI RFB nº 28/2009（Abono Pecuniário 與其 1/3 免課 INSS 與 IRRF）、INSS 2026（Portaria Interministerial MPS/MF nº 13/2026，下限 R$ 1.621,00、上限 R$ 8.475,55）與 2025（Portaria nº 6/2025，上限 R$ 8.157,41）、IRRF 2026（Lei nº 15.270/2025，R$ 5.000 以下免稅、R$ 5.000,01–7.350 線性減免，並自動比較法定扣除與簡化扣除 R$ 607,20）。

## 已知限制與下一步
- 本試算以標準 CLT 月薪計算（未計入加班費／夜班津貼平均、特殊企業協議或跨月拆分兩段休假之細部邊界）。
- 待 GH 發布員統一建倉推送與上線後，轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T00:45:40.999Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-ferias-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-ferias-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-ferias-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002）
- 將 `app.js` 內 32 處單次 `.replace('{...}', ...)` 全數改為 `.replaceAll('{...}', ...)`，修復綠色 Abono 按鈕重複佔位符 `Sell 10d (20d rest + {sold}d tax-free)` 裸露問題（R128/R149）與全部 10 筆 lint 錯誤；核對 `en` / `pt` 鍵集合與佔位符完全一致。
- 補上全域 `[hidden] { display: none !important; }`（R105）與 `#toast:not(:popover-open):not(.show) { display: none; }`（R154）。
- 升版至 `v002`、重建 `offline.html`、封存 `history/v001.html`；`verify.mjs` 19/19、`stability-lint` 0 error、`stability-smoke` 通過。
