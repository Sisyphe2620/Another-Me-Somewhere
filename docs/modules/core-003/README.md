# CORE-003 · V2.9.3 图片分离验证

正式入口为 `sticker-lab-02.html`。基线 main `a40c33e1e5581caf0acdd0e6edfc442357d56836` 的入口 blob 为 `d3727a8a8248df64b4e37d26b0a2ec3d29a6ae42`。测试期间 [正式 Pages](https://sisyphe2620.github.io/Another-Me-Somewhere/sticker-lab-02.html) 返回 HTTP 200，V2.9.2 响应字节与基线一致。

## 栅格素材清单

HTML 由 **2,231,653 B** 降至 **67,266 B**（减少 **96.99%**）。16 个独立文件合计 **1,623,327 B**，各自与源数据 URI 的 Base64 解码结果逐字节相同，未发现完全相同的重复素材。把相对 URL 与两个版本标识还原后，正式入口与基线逐字节一致。CSS 和 Three.js 共用原封面及章节贴图的引用，原纹理加载 / 回退、sRGB、采样和材质参数均由原代码处理。内嵌 SVG 布纹与程序生成纹理属于原渲染实现。

| 路径 | 格式 · 尺寸 · Alpha | 字节 | 原始解码 SHA-256 | 输出 SHA-256 |
| --- | --- | ---: | --- | --- |
| `assets/journal/cafe.webp` | WEBP · 436×244 · 有 | 31858 | `442b16d8a3c19d73340e04dc6ab93afe2bea653719f8ae82659e32c3d4d03dcc` | `442b16d8a3c19d73340e04dc6ab93afe2bea653719f8ae82659e32c3d4d03dcc` |
| `assets/journal/camera.webp` | WEBP · 346×236 · 有 | 24650 | `eb592a183768190db68872ebaff31cf7b504f4923807b539977d55f4cb39ca50` | `eb592a183768190db68872ebaff31cf7b504f4923807b539977d55f4cb39ca50` |
| `assets/journal/clock.webp` | WEBP · 361×255 · 有 | 23468 | `1a1163d83d63bdd9fc77209e638336a749ccb6d2ac9774fa4bff08508559ea23` | `1a1163d83d63bdd9fc77209e638336a749ccb6d2ac9774fa4bff08508559ea23` |
| `assets/journal/cover.webp` | WEBP · 1000×1250 · 无 | 510132 | `fd493784fd24b35c06d1605ed91674806483c0533b83c63c0398a3ba6a0f542d` | `fd493784fd24b35c06d1605ed91674806483c0533b83c63c0398a3ba6a0f542d` |
| `assets/journal/garden.webp` | WEBP · 310×217 · 有 | 22092 | `557917d43ed5fbbd1cb8e2764b0964c786f25d9ba02d73aa779e7acf9ad44c78` | `557917d43ed5fbbd1cb8e2764b0964c786f25d9ba02d73aa779e7acf9ad44c78` |
| `assets/journal/map.webp` | WEBP · 398×187 · 有 | 20998 | `37cf778333aa0192a5fa41fd05d52e97c157a8fd68a2717ecbbee775875e6d21` | `37cf778333aa0192a5fa41fd05d52e97c157a8fd68a2717ecbbee775875e6d21` |
| `assets/journal/music.webp` | WEBP · 425×230 · 有 | 30806 | `51dd7d1bdb11168698e2eb179eb3631cb0762def81195ea765438bdc57d213ee` | `51dd7d1bdb11168698e2eb179eb3631cb0762def81195ea765438bdc57d213ee` |
| `assets/toolbar/icon-0.webp` | WEBP · 108×111 · 无 | 2752 | `4a48e6a37f0be7f1f8b2a1d1f5673d7d26438aa93289f1b3848f0f4dc28b4261` | `4a48e6a37f0be7f1f8b2a1d1f5673d7d26438aa93289f1b3848f0f4dc28b4261` |
| `assets/toolbar/icon-1.webp` | WEBP · 108×111 · 无 | 2280 | `bf583d93a8e985c83e429282fcd61fb28757458c82ac7dd745a2f43313fdc2ca` | `bf583d93a8e985c83e429282fcd61fb28757458c82ac7dd745a2f43313fdc2ca` |
| `assets/toolbar/icon-2.webp` | WEBP · 108×111 · 无 | 2824 | `b67cf1e2a3827f8d912b36ccff879db2937b7ab777d93e681c67a73fd9ebb3f5` | `b67cf1e2a3827f8d912b36ccff879db2937b7ab777d93e681c67a73fd9ebb3f5` |
| `assets/toolbar/icon-3.webp` | WEBP · 108×111 · 无 | 2850 | `b305fa36f97965d7a3c9d0f26c2d228a4c8d9c0a66038bfc5cdb72cb19aacaac` | `b305fa36f97965d7a3c9d0f26c2d228a4c8d9c0a66038bfc5cdb72cb19aacaac` |
| `assets/toolbar/icon-4.webp` | WEBP · 108×111 · 无 | 2662 | `dd475f5866abd62ec34854e6aef510b4c7f27eec5bbd0e37021828afc5207b7d` | `dd475f5866abd62ec34854e6aef510b4c7f27eec5bbd0e37021828afc5207b7d` |
| `assets/toolbar/icon-5.webp` | WEBP · 108×111 · 无 | 2890 | `368dc20ae1d63c31c33a8675e1851a869d1c643677abcbc02219cda5eb98e9f4` | `368dc20ae1d63c31c33a8675e1851a869d1c643677abcbc02219cda5eb98e9f4` |
| `assets/train/train.webp` | WEBP · 970×149 · 有 | 53420 | `dc58d539728e3ea68f819b5e3d4e5af4c6c86e933c5384e027162e0181149595` | `dc58d539728e3ea68f819b5e3d4e5af4c6c86e933c5384e027162e0181149595` |
| `assets/train/tunnel.webp` | WEBP · 334×218 · 有 | 15018 | `50149d4771a71b00c1cf981de1f64671db25487f8a0067ba1d33620a08eb3fb6` | `50149d4771a71b00c1cf981de1f64671db25487f8a0067ba1d33620a08eb3fb6` |
| `assets/wallpaper/fuji-sakura.jpg` | JPEG · 1672×941 · 无 | 874627 | `370b7aa351af4389e63a128c4d69222279a83fe72cbf7e6b8d4b57ff36fe9233` | `370b7aa351af4389e63a128c4d69222279a83fe72cbf7e6b8d4b57ff36fe9233` |

## Chromium 回归

- Chromium 156.0.8078.79、Playwright 1.62.1、Linux、ANGLE/SwiftShader。基线和候选均经 HTTP 的 `/Another-Me-Somewhere/sticker-lab-02.html` 子路径加载。WebGL 使用从生产 CDN 下载的 Three.js 0.160.1 原文件（SHA-256 `76dea8151bc9352aef3528b4262e249b2604f62543828328db978d060d61a495`），CSS 路径主动阻断相同 CDN URL。
- 两条路径均通过六枚书签指针点击、合书直达、开合、翻页及 01–12 页码、旋转/俯仰后点击及重置。列车通过渐停、静止、重启、蒸汽、轮组和视差变化验证。候选 16 个素材请求均为 HTTP 200，14 个 DOM 图片均成功解码，两版本无页面脚本异常。
- 候选通过封面资源注入 404 后保留 CSS 交互，WebGL 上下文丢失后也可切换至 CSS 并继续开书选章。封面资源被拦截时，CSS 同样无法显示缺失贴图。Chromium 另测 768×540 的 CSS 减少动态效果、390×844 的两路模拟触控及键盘切章。
- 三个旧入口及其本地依赖源码无变动，HTTP 冒烟对照 V2.9.2 请求状态一致。`index.html` 的 `bedroom-v05.webp` 在基线与候选均返回 404，正式入口与新素材均无 404。
- Safari、硬件 GPU、真机触控及合并后的 Pages 尚待核验。

## 同姿态截图

以 1440×900、DPR 1、固定时钟和相同 RAF 时间步进采集 PNG。两种渲染路径均对比合书、半开、旋转后咖啡章、列车重启四种状态。

- Chromium 关闭 GPU 栅格化（`--disable-gpu-rasterization`，WebGL 仍由 SwiftShader 渲染）时，8 对 PNG 的像素差异都只在右下角版本号（差异区域为 x=1405–1415、y=880–893）。[WebGL 并排截图](webgl-comparison.jpg) · [CSS 并排截图](css-comparison.jpg)
- 默认栅格化下，WebGL 路径的壁纸出现轻微 RGB 差异。以全帧 1,296,000 像素计，各状态在版本号外约 3,251–3,344 像素的单通道差值超过 5/255，最大 18/255。CSS 路径仅旋转咖啡章额外出现微差，最大 2/255。
- 在 WebGL 隔离对照中，仅恢复原内嵌壁纸 URL 就复现原壁纸的 Canvas RGBA SHA-256。关闭 GPU 栅格化后，内嵌与 HTTP 加载的同一 JPEG 得到相同的 RGBA SHA-256。图片文件的原始字节已单独校验，候选仍用相对 URL 加载。
