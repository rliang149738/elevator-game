# 十六樓｜網頁版新增的場景模型

以下五款模型及其基礎色貼圖均來自 [Poly Haven](https://polyhaven.com/en/license)，採用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。本清單只涵蓋下列新增素材。

|場景|來源|作者|遊戲三角形數|
|---|---|---|---:|
|一樓信箱旁|[Potted Plant 01](https://polyhaven.com/a/potted_plant_01)|Rico Cilliers|7895|
|玄關鞋櫃|[Potted Plant 04](https://polyhaven.com/a/potted_plant_04)|James Ray Cock|1342|
|辦公桌|[Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01)|Yann Kervran、Kuutti Siitonen|1720|
|辦公桌|[Office Notepads](https://polyhaven.com/a/office_notepads)|Ulan Cabanilla|12|
|床頭櫃|[Alarm Clock 01](https://polyhaven.com/a/alarm_clock_01)|Yann Kervran、James Ray Cock|1566|

由官方 1K glTF 匯入 Blender 5.1.2。選取需要的零件，刪減花盆碎石、透明外殼及其他非必要細節，簡化網格，量化位置、法線及 UV。保留 256 × 256 WebP 基礎色貼圖，使用 Three.js 材質參數控制粗糙度及金屬度。未引入原始法線與 ARM 貼圖。資源存於 props.js，由 interiors.js 放置。Residence.blend 不包含這五款獨立道具。商用授權說明不涵蓋其他既有遊戲素材。
