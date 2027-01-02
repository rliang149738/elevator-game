## 最新資源
- Desk.py、Desk.blend、Desk.glb 為原創 Blender 幾何，已內嵌 interiors.js。採用使用者提供的檯燈、文具、Free3D 多角度及線框截圖作造型參考，未匯入網站模型、貼圖或商標。
- voice.js 目前為 26 個內嵌單聲道 WAV，沿用本機 Windows Microsoft Zhiwei 台灣華語，內容來自 events.js。取代舊版混合聲線。尚未核實商業散布授權。

## 按鍵手勢

依玩家手勢影片使用 Blender 原創建模，Pointer.py、Pointer.blend、Pointer.glb，模型壓縮內嵌 story.js。影片未放入遊戲包。走廊使用既有模型，於 interiors.js 載入時調整。

# V0.4 試玩版

本版使用專案內 C2、C3、C7、C9 參考照片及試玩規格，自建 Blender C_sensor、C_frame、C_keys，沿用 inox 貼圖。數字、HUD 與按鍵圖示由遊戲介面繪製。無外部素材匯入，無新增配音。下列為檢索到的候選參考，授權依公開頁面所列，未下載模型或取得原始網格。若日後匯入 CC BY 素材須保留作者、來源、授權和修改說明。

- [the3dCartel · Vintage Elevator](https://sketchfab.com/3d-models/vintage-elevator-for-game-office-hospital-2fbce7341f554861955eb3cc6bb532d7) · CC BY
- [TacoProductions · Elevator Button](https://sketchfab.com/3d-models/elevator-button-7fce86b5bee7451a9e69d98aff927ec7) · CC BY，單鍵約 9,900 三角形，避免重複載入。
- [Renend Studio · Security Cameras](https://sketchfab.com/3d-models/security-cameras-low-polygon-game-ready-d7ff3d89fcda42f189064a7b2eadabd1) · CC BY
- [ambientCG · Metal 011](https://ambientcg.com/view?id=Metal011) · [CC0](https://docs.ambientcg.com/license/)

---

# 一樓大廳更新

B_portal 與 B_leaf 由 Blender 5.1.2 自建，使用原有 inox 材質，Three.js 排版標牌。參考 Free3D 公開文字規格 https://free3d.com/3d-model/elevator-door-7132.html 和 https://free3d.com/zh/3d-model/european-vintage-elevator-9423.html 。未匯入其模型或貼圖。

# GLB 人物更新

使用者提供 male lead.glb、nightwatchman.glb、male.glb、girl.glb。依序為主角、警衛、男鄰居、小女孩。manager.glb 為備選，未放入遊戲。原始 GLB 仍在 Downloads。來源授權由提供者管理，未驗證商用或再散布權利，不屬於 CC0.md。用 Blender 背景執行 packCast.py 及同目錄 weights.py 可由原檔重新建立 cast.js。保留原網格與基礎色貼圖，使用 1024 WebP、量化頂點、共用幾何及簡化材質，未嵌入原法線與金屬粗糙度貼圖。rig.js 提供蒙皮與眼部著色，原動畫控制由 person.js、story.js 和 events.js 驅動。

# 網頁素材輕量化

新增五款 Poly Haven CC0 道具，作者、授權與處理細節見 [CC0.md](CC0.md)。原有 11 張圖集改用同解析度 WebP，原 PNG 保存在改版前備份。

# V0.3.1 靜態場景重製

## 模型、材質與授權

Blender 5.1.2 背景 Python API 建立新增幾何。Residence.blend 依集合分區供檢視。Residence.glb 是供程式分件掛載的資源庫，直接整包預覽時局部座標會重疊。完整場景請看遊戲或實機截圖。以 Blender 背景模式執行 assemble.py 可重建，會覆寫同目錄的模型及 residence.js。既有 Blender 檔與場景圖集仍是底層資源。

模型及材質為本專案製作，GLB 內含 PBR 參數，遊戲在載入後共用原有貼圖、材質與光源。原有貼圖收錄在 art.js、after.js、night.js 等檔案，來源見 ASSET_LIST.md。本次未另外生成或匯入第三方圖片。246 張參考圖只用於觀察比例、物件與配色，授權未確認，未收錄至遊戲。Three.js r160 採 MIT，詳見 LICENSE.txt。原語音與既有素材的商業發行權不在此次驗證範圍。



---

# 素材與授權

- three.min.js 為 Three.js r160 的本機發行檔，MIT 授權見 LICENSE.txt。未連外載入 CDN。
- art.js 保存內嵌 PNG。既有 ads、notice、surfaces、feet 由本專案前次生圖產生。新 actor 用於人物眼睛、臉與衣物，extra 用於手印、碎裂玻璃、抓痕與刊物，cast 用於三位事件角色及電梯材質，rooms 用於劇情場景牆面與物件。圖像均來自本專案使用的 OpenAI 生圖模型。沿用素材中的印刷文字為場景道具。
- 3D 幾何、攝影機、分節人物、材質控制、動畫與鏡面渲染在 scene.js、person.js、visual.js、events.js 和 story.js。角色為專案製作的簡化模型，未採用外部角色包。原靜態倒影及站立下半身圖片不再載入。
- audio.js 透過 Web Audio 合成電流、低頻馬達、紙張聲、碰撞、提示音與呼吸等效果。voice.js 內嵌 19 句已合成的中文台詞，來自本機 Microsoft Windows zh-TW Zhiwei 與 Yating 語音，無真人錄音。解碼異常時嘗試瀏覽器中文朗讀。台詞來源為遊戲企劃及本版轉場。系統語音的使用受相應產品條款約束，本次只做本機交付，未核實商業發行權利。
- 介面使用系統字型，沒有附帶字型或音樂檔。

## 16F 住家鑰匙

- ApartmentKey.blend 與 ApartmentKey.glb 為本專案新建，約 64 mm，1,228 個三角形。齒形為虛構設計。鑰匙圈和吊牌由 story.js 另行建立及驅動。
- Blender 網格以四組材質內嵌於 story.js，離線執行無須額外下載。造型與握姿參考使用者提供的影片。
- 僅查閱 [Sketchfab 免費款](https://sketchfab.com/3d-models/metal-door-key-94695efe7fb94aa588540f658d956d51) 和 [CGTrader 住宅鑰匙規格](https://www.cgtrader.com/3d-models/household/household-tools/house-key)。未匯入或散布第三方模型及貼圖。


## 2027-01-02 走廊和開場
- lake.jpg、rice.jpg 為本專案使用 OpenAI 生圖模型製作的兩幅原創風景畫，遊戲使用 768 × 512 JPEG。
- Landing.py 讀取同目錄 Residence.py 內的共用幾何函式，Blender 匯出 Landing.blend、Landing.glb。燈具參考 [aparksproject 的 Fluorescent Ceiling Light01](https://sketchfab.com/3d-models/fluorescent-ceiling-light01-30cbdec40e9743bab362ecde48f83507) 公開說明，模型自行建立，未匯入網站檔案。網格和畫作內嵌 interiors.js。
- voice.js 的 office 台詞由本機 Microsoft Zhiwei 語音合成，沿用既有語音授權注意事項。移除已停用的 wait、in、fin4 語音。
