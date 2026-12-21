# 更新记录

在线使用：**https://shengrenburen.github.io/video-workbench/**  
仓库：**https://github.com/shengrenburen/video-workbench**

这里记录每个版本实际改了什么、怎么验证过、还剩什么限制。

## v0.6 — 2026-12-21 — 镜头卡库和单条片体检

提交：[f1f581b](https://github.com/shengrenburen/video-workbench/commit/f1f581b)

### 改了什么

- 删掉提示词里的八条内容硬约束；提示词从约 3375 字压到约 2806 字（默认自动风格）。
- 提示词只保留三件成片目标：
  - 钩子：前 3 秒的第一句和第一镜。
  - 口播节奏：按六段时间分配和约 4–4.5 字/秒；单句 ≤24 字，单镜 2–8 秒。
  - 画面对应：一句口播 = 一个场景 + 一张镜头卡。
- 新增 SHOTBOOK：代码里的 `window.__video.scenes` 现在每句要写 `text`、`visual`、`shot`；`shot` 从 10 张镜头卡里选，第 1 句必须用 `hook-open`。
- 新增 10 张 Canvas 2D 镜头卡：
  `hook-open`（开场钩子）、`person-action`（人物动作）、`metaphor-object`（比喻物件）、`timeline-step`（时间/步骤）、`before-after`（前后对比）、`spotlight-detail`（局部放大）、`flow-reveal`（因果流程）、`card-stack`（要点堆叠）、`quote-focus`（金句放大）、`camera-push`（慢推近）。
- 网页第 1 步可以展开镜头卡库；每张卡显示用途、适用场景和运动配方。
- 旧的十项肉眼验收清单删除，换成渲染后自动生成的「单条片体检」：
  - 钩子（前 3 秒）：首句、首镜、镜头卡、钩子形式、首镜时长。
  - 口播节奏（估算）：场景数、字数、估速、最长镜头，标出超长句、超长/过短镜头、估速异常。
  - 画面对应：缺 shot、未知镜头卡、缺 visual、重复 visual、镜头卡过于单一。
  - 逐句明细和「复制体检报告（发给 M4 返修）」按钮。
- 示例代码的 `scenes` 补了 `shot` 字段；逐句分镜明细也会显示每句所用的镜头卡。

### 验证

- 线上 GitHub Pages 回归：示例渲染成功；素材库自动收进 1 个整片 + 4 个分镜；体检三栏和逐句明细正常显示；体检报告复制成功；时间轴仍能追加素材。
- 本地无头浏览器回归：提示词无旧的「口播硬约束：八条」；10 张镜头卡可见；示例体检通过。

### 已知限制

- 没有真实配音，口播节奏仍按字幕字数 ÷ scene 时长估算；要验证真实语速、停顿、重音，下一步要接 TTS/真人配音和字级时间戳。
- 钩子抓不抓人、每句画面是否真的解释这句，自动检查只能看形式；最后仍需要看片或评审。
- 仍然没有音频轨，没有迁移到 Remotion 渲染。

### 截图

- [单条片体检](docs/screenshots/review-2026-12-21.png)
- [镜头卡库](docs/screenshots/shot-cards-2026-12-21.png)

## v0.5 — 2026-12-21 — 时间轴与素材库

提交：[70cdc11](https://github.com/shengrenburen/video-workbench/commit/70cdc11)

### 新增

- 底部素材库：代码渲染成功后自动收进「整片 + 按 `window.__video.scenes` 拆出的分镜」；整片可下载。
- 时间轴：主画面 / 叠加层两条轨；素材可拖到轨道，或先点当前轨道名再点「＋」追加到该轨道末尾。
- 片段编辑：可拖动片段，也可用片段编辑栏修改开始时间、素材入点、时长和轨道。
- 时间轴预览和「导出时间轴 MP4」；导出按时间轴排列重新逐帧执行原始代码，不是录屏。
- 网页顶部、帮助和时间轴区域都明确写了：**这个功能需要模型能点击、拖动网页（Computer Use）；只会生成文字或代码的模型不能直接操作它。**

### 验证

- 8 秒示例渲染后素材库出现 1 个整片 + 4 个分镜。
- 4 个分镜按「＋」依次追加到 0 / 2 / 4 / 6 秒，素材拖到叠加层、拖动片段、数值修剪、播放预览和时间轴导出 8 秒 1920×1080@30 都通过。
- 修复了手机宽度下素材库内容把页面撑宽的问题。

### 已知限制

- 没有音频轨；素材库和时间轴只保存在当前页面会话，刷新会清空。
- 自动收进素材库的是「整片 + 分镜」，不是透明图层；叠加层要放透明底素材，否则会盖住下层。
- 真正做背景 / 主体 / 字幕的透明分层，需要后续让 M4 按层输出代码。

### 截图

- [时间轴界面](docs/screenshots/timeline-2026-12-21.png)
- [手机宽度界面](docs/screenshots/timeline-mobile-2026-12-21.png)

## v0.4 — 2026-12-21 — 风格模板一键设置

提交：[80ebf40](https://github.com/shengrenburen/video-workbench/commit/80ebf40)

### 新增

- 13 张风格预览卡片：自动 + 12 套风格。
- 点一张卡片可同时设置风格、背景、底色和字幕样式，并写入给 M4 的提示词。
- 风格包括：积木风 BlockFrame、暗夜科技 HUD、编辑杂志风、终端极客风、手绘白板风、极简瑞士风、国潮水墨风、玻璃拟态、黏土拟态、蓝图工程风、像素复古游戏、深蓝舞台风。
- 风格颜色、版式和字幕规范来自 [voice-to-video 的风格 kits](https://github.com/wwwzhouhui/skills_collection/tree/main/voice-to-video)（MIT），按 Canvas 2D 的渲染方式改写。

### 验证

- 手机浏览器打开 GitHub Pages 固定地址，加载示例并渲染通过；风格卡片可以点选并更新提示词。

### 已知限制

- 风格卡片改变的是给 M4 的提示词；页面里的 8 秒示例代码是固定渲染测试，不随卡片换色。

## v0.3 — 2026-12-21 — 首个可部署版本

提交：[0755fa5](https://github.com/shengrenburen/video-workbench/commit/0755fa5)

- 四句话生成给 M4 的口播短片提示词。
- 粘贴模型返回的 HTML，在浏览器里用 WebCodecs 逐帧渲染并导出 MP4。
- 带 8 秒示例；经 ffmpeg 校验：H.264、1920×1080、30fps、8.00 秒，可完整解码。
- 部署到 GitHub Pages，之后不再依赖临时隧道。
- 第一版无声；没有风格卡片、素材库和时间轴。

## 后续

- 接 TTS 或真人配音，并做字级时间戳，把口播节奏从估算变成真实数据。
- 做背景 / 主体 / 字幕的透明分层，让叠加层能真正分层合成。
- 如果 Canvas 2D 的画面质量仍不够，再评估迁移到 Remotion / 镜头卡工作流。

## 研究参考

- [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)：镜头库、分镜和逐帧 QA 思路；Apache-2.0。
- [video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)：口播、SHOTBOOK、字级配音同步；PolyForm Noncommercial，仅借鉴方法，不搬代码。
- [chevgan/watchreel](https://github.com/chevgan/watchreel)：成片 hook / cuts / pace 分析方向，MIT。
- [MartinDelophy/ai-video-editor](https://github.com/MartinDelophy/ai-video-editor)（Timeline Studio）：浏览器时间轴和 Agent 操作工程的方向，MIT。
