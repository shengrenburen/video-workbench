# 口播短片工作台 · M4

给「浏览器里的模型访问网站做视频」用的网页工作台。模型只负责写脚本和生成一个 HTML 动画文件，网页负责逐帧渲染、时间轴剪辑并导出 MP4；不依赖任何本地文件能力。

## 在线地址

**https://shengrenburen.github.io/video-workbench/**

由 GitHub Pages 托管，静态页面，不需要服务器常开。

## 版本与更新

当前版本 **v0.7**。各版本实际改了什么、怎么验证过、还剩什么限制，见 [CHANGELOG.md](CHANGELOG.md)。

2026-12-21 用真实 80 秒工程试跑了一遍：硬校验和体检全部通过，但自动检查没有抓到机械匀速和“热身”标签提前出现的问题；记录见 [真实 80 秒短片试跑记录](docs/real-test-2026-12-21.md)。

## 当前能力

- 四句话定方向：时长、主题、说给谁、他卡住的事。
- 一键生成给 M4 的提示词：固定六段口播结构 + 三件成片目标（钩子 / 口播节奏 / 画面对应）+ SHOTBOOK 镜头卡契约 + Canvas 与缓动契约。旧的八条内容硬约束已移除。
- 页面自动注入 `motion-kit.js`：`VideoMotion.interpolate`、`VideoMotion.spring` 和 Motion Canvas 风格的 easing 曲线，模型不需要自己写缓动公式。
- 要求模型在代码里声明 `window.__video.scenes`，每句带 `text`、`visual` 和 `shot`；页面会自动做逐句分镜检查。
- 10 张镜头卡库（开场钩子、人物动作、比喻物件、时间/步骤、前后对比、局部放大、因果流程、要点堆叠、金句放大、慢推近），每句口播必须选一张。
- 单条片体检：按钩子（前 3 秒）、口播节奏、画面对应三项给当前这条片出报告；可以复制报告直接发给 M4 返修。
- 工程自动保存：脚本、提示词、scenes、素材库、时间轴、体检/回执和发布反馈记录保存在本浏览器，刷新自动恢复；可以导出/导入 JSON 工程文件。
- 成片硬校验回执：每次代码渲染或时间轴导出后自动检查时长闭合、帧率/分辨率、场景/片段空洞或重叠、字幕越界、首尾帧和运行错误，并显示通过 / 注意 / 未通过；回执可复制。
- 渲染挂起保护：HTML 加载、逐帧 `renderFrame`、抽查抽帧和时间轴合成都有超时；如果卡住，会明确报出第几帧超时，而不是一直等待。
- 发布反馈记录：每片记录选题、钩子句、镜头卡版本、封面、互动数据、评论疑问和单变量复盘；记录带版本指纹，会随工程文件导出。
- 提示词和页面流程都明确要求成片不出现 GitHub、仓库链接、联系方式、项目宣传或引流信息；体检会标出字幕里的疑似外链/联系方式。
- 粘贴 M4 返回的 HTML 后，在浏览器内用 WebCodecs 逐帧渲染为 MP4（H.264，不可用时自动尝试 VP9/AV1）。
- 预览 + 下载。
- 剪辑时间轴：代码渲染成功后自动把「整片 + 按 `scenes` 拆出的分镜」收进素材库，支持拖到主画面 / 叠加层轨道、拖动片段、数值调整入点/时长、时间轴预览和二次导出。
- 时间轴的素材库、轨道、片段和导出都在浏览器内完成，导出用原始代码逐帧重画，不依赖把 H.264 解码回来。
- 「如何用、需要什么模型」：时间轴是网页交互功能，**需要模型能点击、拖动网页（Computer Use / 浏览器操作）才能操作**；只能生成文字或代码的模型无法直接使用剪辑界面。
- 体检会标出首镜未用 `hook-open`、单句过长、场景过长或过短、估速过快/过慢、缺 shot、未知镜头卡、重复 visual 等问题。
- 完全静态页面，不需要登录、数据库或模型 API key。
- 8 秒示例已用 ffmpeg 校验：H.264、1920×1080、30fps、8.00 秒，可完整解码。

## 风格模板（网页上点卡片一键设置）

网页第 1 步有预览卡片；点一下会同时设置**风格、背景、底色和字幕样式**，并自动写进给 M4 的提示词。默认还保留「自动」，由 M4 按主题决定。

| 模板 | 背景 / 底色 / 强调 | 字幕样式 | 适合 |
|---|---|---|---|
| 自动 | 由 M4 按主题决定 | 由 M4 按主题决定 | 不确定时 |
| 积木风 BlockFrame | 奶油 #F6EEDD / 纸白 #FFFDF7，黑描边硬阴影 | 纸白底近黑字、粗黑描边；当前词珊瑚底 | 通用科技/工具 |
| 暗夜科技 HUD | 深蓝黑 #0A0F1E / 面板 #111A2E，霓虹青紫、网格 | 深色药丸青色边；当前词青底 | AI/编程/数码 |
| 编辑杂志风 | 纸白 #FAF6EE / #FFFFFF，黑白+红，细线分栏 | 白底黑字细黑边；当前词红底 | 深度解读/财经/历史 |
| 终端极客风 | 黑绿 #070907 / #0B120C，等宽、扫描线 | 黑底绿字，可加 echo « » | 编程/CLI/开源工具 |
| 手绘白板风 | 白底 #FEFEFB / 纸白，手写、涂鸦、墨线 | 白底墨字手绘边；当前词黄底 | 教学/科普 |
| 极简瑞士风 | 浅灰白 #F4F3EF / #FFFFFF，大留白、网格、红色点缀 | 白底黑字直角；当前词红底 | 商业/观点/方法论 |
| 国潮水墨风 | 宣纸 #F5EDDC / #FBF6EA，朱砂/墨/描金 | 宣纸底墨字、楷宋；当前词朱砂底 | 国学/历史/文化 |
| 玻璃拟态 | 极光渐变 #EEF1FF，磨砂白卡片、大圆角 | 磨砂半透明、圆角；当前词紫粉渐变 | 产品/效率/设计 |
| 黏土拟态 | 粉彩 #F1ECFF / #F8F5FF，软胶、药丸 | 纸白药丸、蓬松阴影 | 轻松科普/生活 |
| 蓝图工程风 | 工程蓝 #123C6B，白色细网格/虚线框 | 深蓝底浅蓝白字、虚线方角、※ | 原理/架构/硬核科普 |
| 像素复古游戏 | 夜蓝 #1A1C2C / 面板 #293173，硬边硬阴影 | 蓝面板白字粗黑边；当前词黄底 | 游戏/怀旧/轻松极客 |
| 深蓝舞台风 | 深夜蓝 #0B1120 / 面板 #141E33，蓝紫渐变 | 深色底浅字、细蓝边；当前词浅蓝底 | 产品发布/数据讲解 |

颜色、版式和字幕样式来自 [voice-to-video 的风格 kits](https://github.com/wwwzhouhui/skills_collection/tree/main/voice-to-video)（MIT），按我们 Canvas 2D 的渲染方式改写为提示词规范。

## 镜头卡与单条片体检

- 提示词要求每句口播从 10 张镜头卡里选一张，并写进 `window.__video.scenes[].shot`。第 1 句必须用 `hook-open`。
- 渲染后，网站自动按代码里的 `scenes` 生成「单条片体检」：
  - **钩子**：首句、首镜、首镜时长、镜头卡和钩子形式。
  - **口播节奏**：场景数、字数、估算字/秒、最长镜头；会标出单句超过 24 字、镜头超过 8 秒或短于 1 秒、估速过快/过慢等。
  - **画面对应**：缺 shot、未知镜头卡、缺 visual、重复 visual、镜头卡过于单一等。
- 每个场景一行，显示字幕、镜头卡和画面描述；报告可以复制后直接发给 M4 返修。
- 现在没有真实配音，节奏只是按字幕字数和场景时长估算；要验证真实语速、停顿和语气，还需要接 TTS/真人配音和字级时间戳。

镜头卡思路来自 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) 的镜头库（Apache-2.0），这里是按 Canvas 2D 重写的 10 张配方，不包含原项目代码。

## 剪辑时间轴与素材库

1. 上方渲染代码成功后，整片和逐句分镜会自动进入底部素材库。
2. 把素材卡的「⠿ 拖动」拖到主画面 / 叠加层轨道；或者先点当前轨道名，再点「＋」追加到该轨道末尾。
3. 点片段可以数值调整开始、素材入点、时长、轨道，也可以直接拖动片段。
4. 点「播放」预览；点「导出时间轴 MP4」会把当前排列重新逐帧合成成片。

**这个功能需要模型有屏幕点击/拖动能力**（Computer Use / 浏览器操作）。只能生成文字或代码、不能操作网页的模型无法使用时间轴。网站页面顶部也有同样的警告。

素材库会自动收录「整片 + 按 `window.__video.scenes` 拆出的分镜」；叠加层需要透明底素材，默认带背景的素材会盖住下层。当前版本还没有音频轨；刷新页面会自动恢复素材库和时间轴，但整片 MP4 需要重新渲染或导出。

## 工程保存、发布反馈与硬校验（v0.7）

- 顶部「工程保存」会自动保存当前工作台到浏览器 IndexedDB，并支持导出 / 导入 JSON 工程文件。文件包含提示词、代码、scenes、片源 HTML 和版本信息、素材缩略图/片段信息、时间轴、最近体检/回执和发布反馈记录。
- 整片 MP4 的二进制不写进工程文件；刷新或导入后，素材源代码和时间轴还在，但下载用的 MP4 需要重新渲染 / 导出。
- 版本指纹由提示词、代码、风格和镜头卡库计算，显示在工程卡片和反馈记录里；每个素材源也会保存当时的提示词与版本信息，后面更容易追溯哪版片对应哪版提示词。
- 成片硬校验回执：
  - 代码渲染：时长闭合 / 目标时长、帧率 / 分辨率、场景无重叠或空洞、字幕越界（`fillText` 边界抽查）、首尾帧非空且不完全相同、HTML 运行错误。
  - 时间轴导出：时长、格式、片段空洞 / 同轨重叠、片源字幕回执汇总、合成首尾帧、时间轴运行错误。
- 发布反馈记录包含：选题、钩子句、镜头卡 / 版本、版本指纹、封面说明、平台、发布日期、播放量、完播率、收藏、评论、分享、评论里的疑问 / 观察、本版只改的变量、下一版只改的变量。支持用当前片子预填、编辑和删除；下一次预填会默认带入上一条的「下一版只改」。

## 限制

- 第一版**没有声音**：配音 / 配乐待接。
- 当前「单条片体检」的口播节奏按字幕字数和场景时长估算，不是真实配音数据；要验证真实语速、停顿和重音，需要接 TTS/真人配音和字级时间戳。
- 工程自动保存只在当前浏览器本地；跨设备或长期归档请导出工程 JSON。整片 MP4 不在工程文件里，刷新后需要重新渲染 / 导出。当前时间轴没有音频轨。
- 硬校验回执是浏览器内的技术抽查：字幕越界依赖 `fillText` 记录，用图片、描边或特殊方式画字幕时可能查不到；首尾帧和场景检查也不是 ffmpeg/OCR 级别的独立验收。
- 发布反馈数据是手工记录在浏览器里，没有接平台数据接口；跨设备需要工程文件。
- 叠加层要放透明底素材；当前自动收进素材库的是整片和分镜。要得到背景、主体、字幕各自独立的透明图层，需要让 M4 按层输出代码。
- 需要浏览器支持 WebCodecs，并且页面必须在 HTTPS 或 localhost 下打开；手机 Chrome / vivo 浏览器实测可编码 H.264 1080p。vivo 浏览器内置播放器对本地 MP4 显示「无法播放媒体」（连手机自带录像也一样），文件本身经 ffmpeg 校验可完整解码。
- 实测手机 8 秒 1080p@30 的示例渲染约几十秒；60–100 秒成片会明显更久，建议先做 1280×720 或 24fps/30fps 的测试版。动作多时可选 60fps。
- 页面用 `iframe srcdoc` 执行模型生成的 HTML；只应让可信的模型代码跑在这个页面里。
- 当前 Tabbit 免费云端任务只测试到「能读取网页」，没有实际点击按钮；需要等专业版 / M4 解锁后验证真正的网页操作。

## 从 GitHub 模板学到的关键做法

**共同结论：字幕/配音是唯一的时钟，一句口播对应一个场景，画面为这一句服务。**

- [liangdabiao/video-skills-toolkit](https://github.com/liangdabiao/video-skills-toolkit)：字幕文件是整条视频的唯一基准；禁止 PPT 式整页出现，口播说到哪个内容，哪个元素才出现；每屏至少一个非文字视觉主体，丰富度靠非文字层。
- [wwwzhouhui/skills_collection / voice-to-video](https://github.com/wwwzhouhui/skills_collection/tree/main/voice-to-video)：一句口播 = 一个 `.scene`；先用 TTS 得到 `timeline.json`，场景、字幕和元素出现时间都对齐到句子/词级时间戳；同样的输入逐帧可复现。
- [Maartenlouis/remotion-ads](https://github.com/Maartenlouis/remotion-ads)：整个片子由一条 `BEAT_TIMELINE` 驱动，每个 beat 同时指定字幕和这一拍的画面类型/素材，渲染时只按当前时间查表。
- [vargHQ/code2video-templates](https://github.com/vargHQ/code2video-templates)：每个模板是一个文件夹，包含 `SKILL.md`、配置和代码；Agent 读指令、填输入，再用本地 HTML/Canvas/WebGL/Python + 无头浏览器 + ffmpeg 渲染。
- [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft)：124 张镜头卡 / 150 个镜头的画面编排库，带分镜、卡点、逐帧 QA 和 Motion Workbench；本项目的 10 张 Canvas 2D 镜头卡受它启发。
- [Vincentwei1021/video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft)：口播篇，把口播稿对齐到字级时间戳、把每个语义拍写进 SHOTBOOK，并先做首镜确认；它使用 PolyForm Noncommercial，非商用许可，代码未直接搬入。
- [chevgan/watchreel](https://github.com/chevgan/watchreel)：给 AI agent 读成片的本地工具，输出 transcript、OCR、关键帧和 hook / cuts / pace / loop 报告；适合以后接完成片体检。
- [MartinDelophy/ai-video-editor](https://github.com/MartinDelophy/ai-video-editor)（Timeline Studio）：浏览器多轨编辑器 + `.timeline` 工程 + Agent Skill/MCP；可参考它让 agent 操作时间轴的方式。
- [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas)：代码动画的缓动曲线（`easeOutCubic`、`easeInOutCubic` 等）和弹簧物理（mass / stiffness / damping / initialVelocity），本项目的 `motion-kit.js` 采用了它的 MIT 许可实现和弹簧预设。
- [Remotion 的 timing 指南](https://www.remotion.dev/docs/spring)：`interpolate` + `Easing` + `spring` 的确定性逐帧用法；`motion-kit.js` 的 `interpolate/spring` API 按同样的思路设计。
- [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)：支持把 anime.js timeline 以 seek 方式逐帧驱动，并用 seeded random 保证可复现；说明“动画引擎 + 确定性 seek”是代码动画的成熟路线。

这个工作台现在把提示词压到三件成片目标：钩子、口播节奏、画面对应；具体画面交给 10 张 SHOTBOOK 镜头卡，代码里的 `scenes[].shot` 是可选机检形式。真正的验收放到渲染后的「单条片体检」。动作层面统一用 `VideoMotion` 做缓动/弹簧。

## 本地运行

```bash
cd /root/workspace/video-workbench
npm install
npm start
# http://127.0.0.1:8787
```

可选参数：`PORT=8787 HOST=127.0.0.1 npm start`。

## 公网地址

当前使用 tunnelmole（免账号临时隧道）：

```bash
cd /root/workspace/video-workbench
npx --yes tunnelmole 8787
```

得到 `https://xxxx.tunnelmole.net`。这个地址是临时的，进程/网络变化后会失效；正式使用建议部署到固定域名或服务器。

## 给 Tabbit 的用法

1. 在 Tabbit 里打开公网地址。
2. 把网页顶部「怎么用」和第一步生成的提示词交给模型。
3. 让模型只返回一个完整 HTML（需要遵守提示词里的 Canvas 契约和逐句分镜要求）。
4. 把 HTML 贴回网页并点「渲染并导出 MP4」，在结果区下载。
5. 先看网页自动展开的「逐句分镜检查」，再到底部「单条片体检」看钩子、口播节奏、画面对应；报告可以复制给 M4 返修。

## 目录

```
public/
  index.html      页面
  styles.css      样式
  app.js          提示词生成、逐句分镜检查、舞台加载、VideoMotion 注入、WebCodecs 渲染、MP4 封装
  motion-kit.js   Motion Canvas 风格的缓动 / 插值 / 弹簧工具
  vendor/         mp4-muxer.mjs
server.mjs        静态文件服务器
```

## 下一步

- 接入配音：TTS 或上传音轨，与视频合成。
- 可选：把页面部署到固定公网域名，避免临时隧道失效。
- 可选：把提示词生成和验收做成更明确的 agent 操作流程。
