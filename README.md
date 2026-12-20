# 口播短片工作台

在线使用：**https://shengrenburen.github.io/video-workbench/**

一个给代码动画模型使用的网页工作台：模型写脚本和 HTML/Canvas 动画，网页负责逐帧渲染并导出 MP4。纯静态页面，不需要服务器或 API key。

## 用法

1. 填四个空：时长、主题、说给谁、他此刻卡住的事。
2. 点「生成给 M4 的提示词」，把提示词交给模型。
3. 让模型只返回一个完整 HTML 文件，贴回网页。
4. 点「渲染并导出 MP4」，预览并下载。
5. 看页面自动给出的逐句分镜检查，再按验收清单检查。

## 当前特性

- 口播固定六段结构 + 八条口播硬约束。
- 一句口播一个场景；要求用 `window.__video.scenes` 声明逐句分镜。
- 具体形象要一眼能认出（大脑、手、杯子、时钟等），避免用几个方块拼。
- 页面自动注入 `motion-kit.js`，模型可以用 `VideoMotion.interpolate()` 和 `VideoMotion.spring()` 做缓动/弹簧；提示词里写了进场、持续、强调、示意四类动效要求和动作验收项。
- 支持 H.264/VP9/AV1 编码回退，可选 24/30/60fps。
- 第一版无声；配音/音乐待接。

## 许可

- 部分字体/缓动/弹簧思路来自 Motion Canvas（MIT）和 Remotion 的公开文档，详见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
- 示例使用 Lucide 的 `brain` 和 `hand` 图标轮廓（ISC）。
