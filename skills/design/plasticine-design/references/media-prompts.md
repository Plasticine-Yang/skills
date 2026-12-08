# 视觉媒体提示词模板（可选外围）

仅当页面确实需要生成真实配图、产品场景插画或首屏背景短视频时读取本文件；纯 UI 布局与组件任务不需要打开此文档。

## 1. 通用对齐原则

- 所有视觉素材必须对齐 `DESIGN.md` 声明的底色明度、主强调色色相与界面模式（`persuade` / `operate` / `read`）。
- 避免“赛博霓虹紫粉发光大脑/浮动全息地球”等典型 AI 废图；优先具体物体、真实材质光影或克制几何构图。
- 在页面中使用生成图时，固定容器 `aspect-ratio` 并提供准确 `alt` 文本；装饰性背景图置 `alt=""` 且确保叠加文字对比度 ≥ 4.5:1。

## 2. 图像提示词公式（适配 Nano Banana 等生图模型）

按 6 段槽位拼装，每一段写具体可见事实，不堆砌“8k masterpiece”空词：

```text
[Subject 具体主体与动作] +
[Composition 景别、机位与负空间位置（例如留出左侧 40% 干净负空间放标题）] +
[Material & Texture 材质细节（哑光陶瓷、拉丝铝、纹理纸张等）] +
[Lighting 光线方向与质感（柔光箱侧逆光、清晨自然窗光等）] +
[Palette 呼应 DESIGN.md 的主底色与克制点缀色] +
[Constraints 排除项：无文字水印、无杂乱背景、无霓虹紫粉光晕]
```

### UI 配图实用微调
- **Hero 背景图**：明确要求一侧大面积干净负空间（clean negative space on the left/top），便于文字直接叠放且不脏乱。
- **产品卡片插画**：全套插画固定同一镜头角度（如 30° 等距俯视）与同一光源方向，保证多卡并排风格统一。

## 3. 短视频提示词公式（适配 Veo 3.1 等生视频模型）

用于营销页首屏循环氛围视频（静音、`autoplay muted loop playsinline`，且在 `prefers-reduced-motion: reduce` 下回退为静态首帧图）：

```text
[Scene & Subject 画面主体与环境] +
[Motion 极慢且单一的物理运动（如光斑缓慢漂移、织物轻拂）] +
[Camera 固定机位或极缓单向推镜，避免急切镜头] +
[Lighting & Palette 与 DESIGN.md 统一的色温与明暗阶梯] +
[Loop & Restraint 4–6 秒平稳节奏，无文字叠加，无闪烁频闪]
```
