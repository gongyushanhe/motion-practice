# Motion 练习

## 午夜来信 · After Hours

两张中文默契问答卡在酒红色光影中悬浮、换位和翻面。成片为 9:16 竖屏，1080 × 1920，30 fps，6.2 秒，配原创音轨。

[观看或下载 MP4](media/after-hours-9x16.mp4?raw=true)

<img src="media/after-hours-cover.jpg" width="280" alt="《午夜来信》封面，酒红背景中的中文问答卡">

## 本地预览与渲染

```powershell
npm ci
npm run dev
npm run render
npm run still
```

在 Remotion Studio 选择 `AfterHours`。在 `src/Composition.tsx` 修改两张卡的文案或将 `audio` 改为 `false`。`src/AfterHours.tsx` 保存卡片的运动轨迹，`src/Card.tsx` 保存正面和背面图案。运行 `npm run audio` 可重新生成音轨。

成片渲染至 `out/after-hours-9x16.mp4`，封面渲染至 `out/after-hours-cover.png`。如需指定本机 Chrome，可给渲染命令追加 `-- --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"`。

动效参考 [Idol Power Couple 的 Remotion 项目](https://github.com/sxhzju/idol-power-couple-remotion)。内置的 Manrope 和 Noto Serif SC 字体片段使用 SIL Open Font License，许可文件位于 `public/fonts`。当前中文文案使用随工程打包的字形，替换文案时其余字形由系统中文字体补齐。
