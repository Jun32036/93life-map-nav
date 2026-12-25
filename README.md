# 自強路93號 生活圈導航地圖

單一檔案的網頁地圖，線上版：https://jun32036.github.io/93life-map-nav/

`index.html` 是建置產物，不要直接改；改 `src/` 之後執行 `node build.mjs`

## 結構

```
src/
  index.html      頁面骨架，用 @@include(路徑)@@ 決定各模組的順序
  styles/         樣式：base、map、sheet、nav、theme
  engine/         可重用的引擎
    core/           座標、儲存、圖示、步行估算
    routing/        路線評分：易肇事路段、問題路口、少左轉、不迴轉
    map/            2.5D 繪圖、地標模型、畫在地圖上的介面
    ui/             手勢、鏡頭、底部面板、分頁、日出日落
    nav/            定位、導航、中繼點
  app/            這個產品的功能：任務、主線任務、天氣、各分頁內容
  profile/        這個地址與這個人的資料：地點、問題路口、作息、裝備、租約、主線任務
  data/           產生出來的地圖資料（道路、建築、內建路線），不要手改
build.mjs         把 src/ 組成 index.html，不需要安裝套件
tools/            generate.mjs：輸入地址，產出地點與地圖資料；bake-routes.js：替新地點算內建路線
tests/            Playwright 檢查、路線服務的回應快取、已知失敗清單
```

所有模組最後接成同一段 `<script>`，共用同一個作用域，順序以 `src/index.html` 為準

## 指令

```bash
node build.mjs                      # 建出 index.html
node build.mjs --check              # 檢查 index.html 是否和 src/ 一致
node build.mjs --artifact out.html  # 另存不含 noindex 的版本，給 Claude artifact 用
node tests/run.mjs                  # 跑全部檢查（需要 playwright 與 Chromium）
node tests/run.mjs quests           # 只跑檔名含 quests 的
node tools/bake-routes.js <地點id>  # 新增地點後，算好往返租屋處的內建路線
node tools/generate.mjs "<地址>"     # 產生另一個地址的地點與地圖資料
```

## 常見修改

| 要改什麼 | 改哪裡 |
|---|---|
| 新增或修正地點 | `src/profile/places.js`，再跑 `tools/bake-routes.js` |
| 主線任務 | `src/profile/quests.js`，用到的地點在 `src/profile/places-quests.js` |
| 問題路口、騎車禁區 | `src/profile/junctions.js`、`src/profile/no-ride-zones.js` |
| 作息、裝備、租約 | `src/profile/daily.js`、`gear.js`、`rental.js` |
| 依時間建議去哪 | `src/app/missions.js` |
| 選路規則 | `src/engine/routing/pick-route.js` |

## 產生器

```bash
node tools/generate.mjs "新竹市東區光復路二段101號"
node tools/generate.mjs "某某路1號" --lat 24.79 --lon 120.99   # 門牌查不到時直接給座標
```

產出放在 `profiles/<地址>/`（不進版控）：

| 檔案 | 內容 |
|---|---|
| `profile.json` | 原點、定位依據、參數、資料來源與查詢日期 |
| `places.json` | 食衣住行育樂的地點，走得到的附步行距離，走不到的附騎車距離與可搭的公車 |
| `coverage.json` | 走路 10 分鐘內能不能滿足八個生活基本項目，不能的建議機車或公車 |
| `data/` | `geo.json`、`landmarks.json`、`safety.json`，格式和 `src/data/` 相同 |
| `report.md` | 給人看的摘要 |

- 地址要對到 OpenStreetMap 的門牌才接受；查不到或對到多個位置就停下來，不會用路段中點代替
- 資料來自 OpenStreetMap，小店常有缺漏，所以每個地點都標「待實地確認」，缺的項目寫「沒有紀錄」
- 公車只有站牌與路線，班次不在 OpenStreetMap 裡
- 易肇事路段要另外給警政署交通事故 CSV（`--accidents`），沒給就沒有
- 步行預設時速 4.5 公里、10 分鐘，可用 `--walk-kmh`、`--walk-min` 調整；地圖範圍用 `--radius`、`--detail`
- 選項與分類規則分別在 `tools/generate.mjs` 開頭與 `tools/gen/needs.mjs`

## 延伸成其他地址

`engine/` 是打算重用的部分，`profile/` 與 `data/` 換成另一個地址的資料，`app/` 換成新產品的功能

產生器已經能產出另一個地址的 `data/` 與地點；還沒做的是讓頁面讀它：

- `engine/` 裡有 38 處直接寫了 `home` 或「租屋處」，15 處直接讀 `app/` 的狀態（任務、主線任務、少去的店）
- 座標原點寫死在 `profile/origin.js`，問題路口、推薦路口這些是手工整理的，產生器不會產生
- 分類（`profile/categories.js`）與各分頁內容是為這個地址寫的，還不是食衣住行育樂
