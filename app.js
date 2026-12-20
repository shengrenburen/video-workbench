import { Muxer, ArrayBufferTarget } from './vendor/mp4-muxer.mjs';

const $ = (id) => document.getElementById(id);

const els = {
  duration: $('duration'),
  topic: $('topic'),
  audience: $('audience'),
  stuck: $('stuck'),
  style: $('style'),
  resolution: $('resolution'),
  fps: $('fps'),
  buildPrompt: $('buildPrompt'),
  prompt: $('prompt'),
  copyPrompt: $('copyPrompt'),
  copyHint: $('copyHint'),
  code: $('code'),
  loadSample: $('loadSample'),
  renderBtn: $('renderBtn'),
  cancelBtn: $('cancelBtn'),
  envHint: $('envHint'),
  storyboardBox: $('storyboardBox'),
  storyboardMeta: $('storyboardMeta'),
  storyboardList: $('storyboardList'),
  status: $('status'),
  progress: $('progress'),
  result: $('result'),
  preview: $('preview'),
  download: $('download'),
  sizeHint: $('sizeHint'),
};

const SEGMENTS = [
  { name: '起手', pct: 0.15, prompt: '用“你”的口吻写他此刻正在做的事（拆成 1–2 句短句）。' },
  { name: '常识地基', pct: 0.18, prompt: '说一句他本来就知道的常识（拆成 1–2 句短句）。' },
  { name: '唯一反转', pct: 0.18, prompt: '全片唯一一次认知转折，能被观众用自己的话复述（拆成 1–2 句短句）。' },
  { name: '动作', pct: 0.22, prompt: '只给一个动作（拆成 1–2 句短句，动作本身只能有一个）。' },
  { name: '一句实证', pct: 0.12, prompt: '以“我试过”开头，最多一句，不展开经过。' },
  { name: '收尾问句', pct: 0.15, prompt: '用他自己的原话提一个问题，不反问、不感叹、不替他回答。' },
];

const HARD_RULES = [
  '起手用观众自己的口吻写他已经在做的事，主语是“你”，不写“我做过什么”。',
  '全片只允许一次认知转折，转折句必须能被观众用自己的话复述。',
  '不出现任何结果数字、版本号、文件名、项目内部术语与工具名。',
  '实证最多一句，用“我试过”起头，不得展开成经过。',
  '全片“我”字只允许出现在“我试过”那一句。',
  '转折词（其实 / 只是 / 不是……而是）全片只允许出现一处。',
  '动作段只给一个动作，不出现“第一、第二”这类分点。',
  '收尾必须是一个问句；问句后不出现“你觉得呢 / 你学会了吗 / 下期见”，且问句之后画面静止 2 秒。',
];

let rendering = false;
let cancelRequested = false;
let currentObjectUrl = null;

function sleep(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setStatus(text, type = '') {
  els.status.textContent = text;
  els.status.className = 'status' + (type ? ' ' + type : '');
}

function getConfig() {
  const duration = Number(els.duration.value);
  const [width, height] = els.resolution.value.split('x').map(Number);
  return {
    duration: Number.isFinite(duration) ? Math.min(100, Math.max(60, Math.round(duration))) : 80,
    topic: els.topic.value.trim() || '（未填写主题）',
    audience: els.audience.value.trim() || '（未填写人群）',
    stuck: els.stuck.value.trim() || '（未填写卡点）',
    style: els.style.value.trim(),
    width,
    height,
    fps: Number(els.fps.value) || 30,
  };
}

function segmentSeconds(duration) {
  let elapsed = 0;
  const result = [];
  SEGMENTS.forEach((seg, index) => {
    let seconds = index === SEGMENTS.length - 1 ? duration - elapsed : Math.round(duration * seg.pct);
    elapsed += seconds;
    result.push({ ...seg, seconds });
  });
  return result;
}

function buildPrompt() {
  const cfg = getConfig();
  const segments = segmentSeconds(cfg.duration);
  let cursor = 0;
  const segmentLines = segments.map((seg, i) => {
    const start = cursor;
    cursor += seg.seconds;
    return `${i + 1}. ${seg.name}（约 ${Math.round(seg.pct * 100)}%，${start}–${cursor} 秒）：${seg.prompt}`;
  }).join('\n');

  const minWords = Math.round(cfg.duration * 4);
  const maxWords = Math.round(cfg.duration * 4.5);
  const styleLine = cfg.style ? `画面风格参考：${cfg.style}。` : '画面风格由你按主题自定。';

  const lines = [
    `用代码从零做一条 ${cfg.duration} 秒的口播短片，讲「${cfg.topic}」；说给「${cfg.audience}」听，他此刻卡在「${cfg.stuck}」。`,
    styleLine,
    '',
    '【第一原则：字幕是时间轴，画面要解释概念】',
    '一句口播 = 一个独立场景。字幕每换一句，画面必须换成专门解释这一句的视觉；禁止同一套通用动画从片头跑到片尾、只换底部字幕。',
    '每个场景的画面都要从这句话里长出来：把句子里的核心名词、动作、因果、对比、数字，做成能让观众一眼看懂的东西（示意图、仿真界面、物件、小实验、对比图等）。观众不看字幕，也能大致猜到这一句在说什么。',
    '例：句子说“十分钟过去，杯子已经洗了”，画面就该出现时钟和杯子；说“大脑在躲开开始”，就要画出一个一眼能认出的大脑。不要整段只用同一条光带或粒子动画，也不要拿两个椭圆拼成大脑。',
    '遇到具体形象（大脑、杯子、时钟、键盘、人物、动物等）必须画到一眼能认出：要有标志性轮廓和关键结构，不能只是两三个几何图形拼起来；文字标签只能辅助，不能代替形状。',
    '手、人物这类容易画坏的形象，优先用完整的开源图标轮廓（如 Lucide / Tabler 的线性图标）；手不要用两个方块加一个指甲盖。实在画不好手，就换成抹布、光标或正在被操作的东西来承担这个动作。',
    '每屏至少一个非文字视觉主体；画面上的字宁少勿多，完整句子只放底部字幕，画面内最多 5 个文字元素。',
    '相邻两屏的构图或视觉主语必须变化；一屏不要把内容全部提前铺满，元素要随语义逐个出现。',
    '',
    '【动作：必须流畅，不能抽搐】',
    '所有位移、缩放、旋转、透明度变化都要经过缓动或弹簧，不要匀速硬走，不要在相邻帧突然换方向、跳位置或闪一下。',
    '页面会自动注入 window.VideoMotion，直接用这套开源缓动/弹簧工具，不要再引入别的动画库：',
    '· 插值：VideoMotion.interpolate(t, [开始秒, 结束秒], [起始值, 结束值], VideoMotion.easeInOutCubic)',
    '· 弹簧：VideoMotion.spring(本地秒, VideoMotion.Springs.Smooth)（会轻微过冲，适合 pop / 强调；透明度请用 interpolate 或 clamp）',
    '· 缓动可选：linear、easeOutCubic、easeInOutCubic、easeOutQuint、easeOutBack、easeInOutSine 等。',
    '· 进场动效 0.25–0.45 秒（位移 + 透明度 + 轻微缩放），同场景相邻元素错开至少 0.12 秒；持续动效幅度要小；强调用短促 spring。',
    '· 禁止 Math.random() 生成每帧随机值（需要随机时用固定种子或提前算好）；禁止 CSS animation/transition、requestAnimationFrame、setInterval、setTimeout、Date.now()。',
    '· 运动坐标用浮点数，不要四舍五入到整数像素；不要每帧重新随机形状或位置。',
    '',
    '【画面规格】',
    `16:9，${cfg.width}×${cfg.height}，${cfg.fps}fps。画面、字幕、图形全部由 Canvas 2D 代码逐帧绘制，不使用外部视频素材。第一版不生成音频。成片时长必须为 ${cfg.duration} 秒。`,
    '',
    '【口播脚本：固定六段，顺序不能动，全片只讲这一件事】',
    `全文 ${minWords}–${maxWords} 字；按约 4.2 字/秒估算，每句不超过 24 字。`,
    '建议全片 12–24 句，每句对应一个画面；每段 1–4 句。',
    segmentLines,
    '',
    '【口播硬约束：八条，逐条验收，违反任一条即返工】',
    ...HARD_RULES.map((rule, i) => `${['一', '二', '三', '四', '五', '六', '七', '八'][i]}、${rule}`),
    '',
    '【逐句分镜表（必须做）】',
    '写代码前先逐句想清楚：这一句要让观众看到什么？画面主体是什么？它怎么解释这句的意思？',
    '把分镜放进代码：window.__video.scenes = [{ start: 0, end: 3.5, text: "这一句的字幕原文", visual: "画面主体 + 这个画面怎么解释这句" }, ...]',
    'scenes 必须按时间顺序覆盖 0 到全片时长，不能重叠、不能有空洞；每个 visual 都要具体，不能写“展示动画”这种空话。',
    '各段总时长按上面百分比分配；段内再按每句字数比例切分，句间留 0.2–0.4 秒停顿。',
    '',
    '【实现契约：必须严格遵守，否则网页渲染会失败】',
    '1. 只输出一个完整 HTML 文件（从 <!doctype html> 到 </html>），不要 Markdown 代码围栏，不要解释。',
    `2. 画布必须是 <canvas id="stage" width="${cfg.width}" height="${cfg.height}"></canvas>；可见尺寸与内部分辨率一致，html/body 无滚动条。`,
    '3. 用普通 <script> 定义同步函数 window.renderFrame(t)，t 为秒，范围 0 ≤ t < 视频时长。不要用 CSS animation/transition、requestAnimationFrame、setInterval、setTimeout 或 Date.now() 驱动画面；每一帧的画面只能由 t 决定，保证可逐帧重复渲染。',
    '4. 只使用 Canvas 2D API；除页面自动注入的 VideoMotion 外，不要依赖 WebGL、外部 JS 库或网络请求。图片与字体如需使用，必须内嵌为 data URI 或使用允许 CORS 的 https 地址。',
    `5. 定义一个全局对象：window.__video = { duration: ${cfg.duration}, fps: ${cfg.fps}, width: ${cfg.width}, height: ${cfg.height}, scenes: scenes, renderFrame };`,
    '6. 字幕已烧录进画面：放在底部约 12% 的安全区，左右各留 6% 边距；字号在 1080p 下不小于 42px。中文字体用 sans-serif。',
    '7. 字幕文字必须与口播脚本逐句一致；每句字幕的出现时间必须与该句的 scene.start 一致。',
    '8. 页面加载后不需要点击任何按钮；不要放播放键、进度条、全屏按钮等播放器控件，因为导出时只会调用 renderFrame(t) 逐帧截图。',
    `9. 首帧（t=0）就是成片第一个画面，不要留白；最后一帧（t=${cfg.duration} 之前）保持收尾问句的画面。`,
    '10. 代码不要抛错、不要死循环、不要使用 alert/confirm/prompt；不要尝试访问父页面。',
    '',
    '【脚本内容自己写，不要照抄我的例子】',
    '脚本要像对一个人说话，短句、口语、不绕弯；把“他此刻卡住的事”写成具体动作，不要写抽象道理。每句都要能被画出来。',
    '结尾问句不替观众回答。',
    '',
    '再次强调：只回一个完整 HTML 文件，不要输出其他文字。',
  ];
  els.prompt.value = lines.join('\n');
  els.copyHint.textContent = '';
}

function makeSampleHtml(cfg) {
  const w = cfg.width;
  const h = cfg.height;
  const fps = cfg.fps;
  const duration = 8;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; width: ${w}px; height: ${h}px; background: #0b0e14; overflow: hidden; }
  canvas { display: block; width: ${w}px; height: ${h}px; }
</style>
</head>
<body>
<canvas id="stage" width="${w}" height="${h}"></canvas>
<script>
(function () {
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var W = canvas.width;
  var H = canvas.height;
  var DURATION = ${duration};
  var FPS = ${fps};
  var SCENES = [
    { start: 0, end: 2, text: '打开文档，先擦一遍键盘。', visual: '左边是空白文档，右边一只开源轮廓的手拿着抹布，在键盘上平滑地来回擦；文档进度条停住。' },
    { start: 2, end: 4, text: '十分钟过去，杯子已经洗了。', visual: '墙上的时钟指针用缓动平滑走过十分钟，水槽里的杯子不断冒泡。' },
    { start: 4, end: 6, text: '你以为自己在拖延。', visual: '待办清单全是空框，人靠在椅子里刷手机。' },
    { start: 6, end: 8, text: '其实，是大脑在躲开开始。', visual: '大脑图标和“开始”按钮之间隔着一道栏杆，按钮够不到。' }
  ];
  // Lucide "hand" 图标轮廓（ISC 许可）——完整手形，不用方块拼。
  var HAND_PATHS = [
    'M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2',
    'M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2',
    'M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8',
    'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'
  ];

  function roundRect(x, y, rw, rh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, r);
    ctx.arcTo(x + rw, y + rh, x, y + rh, r);
    ctx.arcTo(x, y + rh, x, y, r);
    ctx.arcTo(x, y, x + rw, y, r);
    ctx.closePath();
  }

  function drawHandIcon(cx, cy, size, rotation) {
    var scale = size / 24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation || 0);
    ctx.scale(scale, scale);
    ctx.translate(-12, -12);
    ctx.strokeStyle = '#ffe2c6';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var i = 0; i < HAND_PATHS.length; i++) {
      ctx.stroke(new Path2D(HAND_PATHS[i]));
    }
    ctx.restore();
  }

  function easeOut(p) {
    return VideoMotion.easeOutCubic(p);
  }

  function wrapText(text, maxWidth) {
    var lines = [];
    var line = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (line && ctx.measureText(line + ch).width > maxWidth) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawSubtitle(text) {
    var fontSize = Math.round(H * 0.045);
    ctx.save();
    ctx.font = '600 ' + fontSize + 'px sans-serif';
    var lines = wrapText(text, W * 0.84);
    var lineHeight = fontSize * 1.35;
    var totalH = lines.length * lineHeight;
    var padX = W * 0.035;
    var padY = H * 0.02;
    var maxWidth = 0;
    for (var i = 0; i < lines.length; i++) maxWidth = Math.max(maxWidth, ctx.measureText(lines[i]).width);
    var boxW = Math.min(W * 0.92, maxWidth + padX * 2);
    var boxH = totalH + padY * 2;
    var bx = (W - boxW) / 2;
    var by = H - H * 0.055 - boxH;
    ctx.fillStyle = 'rgba(0,0,0,0.64)';
    roundRect(bx, by, boxW, boxH, 20);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var j = 0; j < lines.length; j++) {
      ctx.fillText(lines[j], W / 2, by + padY + lineHeight * (j + 0.5));
    }
    ctx.restore();
  }

  function drawScene1(e, p) {
    // 空白文档窗口
    var x = W * 0.08;
    var y = H * 0.19;
    var ww = W * 0.43;
    var wh = H * 0.5;
    ctx.fillStyle = 'rgba(238, 244, 255, 0.97)';
    roundRect(x, y, ww, wh, 28);
    ctx.fill();
    ctx.fillStyle = '#dbe6f8';
    roundRect(x, y, ww, H * 0.055, 28);
    ctx.fill();
    var dots = ['#ff6b6b', '#f5b84b', '#35c98a'];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = dots[i];
      ctx.beginPath();
      ctx.arc(x + W * 0.035 + i * W * 0.03, y + H * 0.028, H * 0.009, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#14213d';
    ctx.font = '700 ' + Math.round(H * 0.042) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('新文档', x + W * 0.035, y + H * 0.15);
    ctx.fillStyle = '#b7c4da';
    ctx.font = Math.round(H * 0.027) + 'px sans-serif';
    for (var j = 0; j < 4; j++) {
      var lineY = y + H * 0.23 + j * H * 0.06;
      var lineW = j === 3 ? ww * 0.36 : ww * (0.72 - j * 0.06);
      roundRect(x + W * 0.035, lineY, lineW, H * 0.018, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#7c5cff';
    ctx.fillRect(x + W * 0.035, y + H * 0.23, 4, H * 0.04 + H * 0.03);

    // 键盘
    var kx = W * 0.57;
    var ky = H * 0.54;
    var kw = W * 0.33;
    var kh = H * 0.2;
    ctx.fillStyle = 'rgba(20, 29, 47, 0.96)';
    roundRect(kx, ky, kw, kh, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140, 164, 209, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    var cols = 7;
    var rows = 3;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var keyW = kw / cols;
        ctx.fillStyle = 'rgba(231, 238, 252, 0.16)';
        roundRect(kx + keyW * 0.18 + c * keyW, ky + kh * 0.16 + r * kh * 0.25, keyW * 0.68, kh * 0.16, 6);
        ctx.fill();
      }
    }

    // 抹布 + 手（手用开源图标轮廓，不用方块拼）
    var wipe = VideoMotion.interpolate(p, [0, 0.5, 1], [0, 1, 0], VideoMotion.easeInOutCubic);
    var clothX = kx + kw * 0.30 + wipe * kw * 0.40;
    var clothY = ky + kh * 0.05;
    ctx.fillStyle = 'rgba(124, 92, 255, 0.86)';
    roundRect(clothX - kw * 0.14, clothY, kw * 0.28, kh * 0.23, 18);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    roundRect(clothX - kw * 0.10, clothY + kh * 0.04, kw * 0.20, kh * 0.045, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    for (var m = -1; m <= 1; m++) {
      ctx.beginPath();
      ctx.moveTo(clothX + m * kw * 0.09, clothY + kh * 0.01);
      ctx.lineTo(clothX + m * kw * 0.09, clothY + kh * 0.055);
      ctx.stroke();
    }
    var handSize = H * 0.2;
    drawHandIcon(clothX, clothY - handSize * 0.4167, handSize, Math.PI + (wipe - 0.5) * 0.24);
  }

  function drawScene2(e, p) {
    // 时钟
    var cx = W * 0.29;
    var cy = H * 0.46;
    var radius = H * 0.2;
    ctx.fillStyle = 'rgba(235, 241, 255, 0.96)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#22304d';
    ctx.lineWidth = Math.max(6, H * 0.012);
    ctx.stroke();
    ctx.strokeStyle = '#43577a';
    ctx.lineWidth = Math.max(3, H * 0.006);
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * radius * 0.82, cy + Math.sin(a) * radius * 0.82);
      ctx.lineTo(cx + Math.cos(a) * radius * 0.93, cy + Math.sin(a) * radius * 0.93);
      ctx.stroke();
    }
    // 10 分钟：分针从 12 平滑走到 2（60°），不再高速打转
    var clockProgress = VideoMotion.easeInOutCubic(Math.min(1, p / 0.86));
    var minuteAngle = -Math.PI / 2 + (Math.PI * 2 / 6) * clockProgress;
    var hourAngle = -Math.PI / 2 + (Math.PI * 2 / 12) * (clockProgress / 6);
    ctx.strokeStyle = '#1d2a44';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(5, H * 0.009);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAngle) * radius * 0.48, cy + Math.sin(hourAngle) * radius * 0.48);
    ctx.stroke();
    ctx.lineWidth = Math.max(3, H * 0.006);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minuteAngle) * radius * 0.72, cy + Math.sin(minuteAngle) * radius * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#7c5cff';
    ctx.beginPath();
    ctx.arc(cx, cy, H * 0.018, 0, Math.PI * 2);
    ctx.fill();

    // 水槽/杯子
    var cupX = W * 0.65;
    var cupY = H * 0.48;
    var cupW = W * 0.16;
    var cupH = H * 0.22;
    ctx.fillStyle = 'rgba(37, 51, 79, 0.85)';
    roundRect(cupX - W * 0.07, H * 0.68, W * 0.37, H * 0.08, 24);
    ctx.fill();
    ctx.fillStyle = 'rgba(142, 202, 255, 0.75)';
    roundRect(cupX, cupY, cupW, cupH, 20);
    ctx.fill();
    ctx.strokeStyle = '#dceaff';
    ctx.lineWidth = Math.max(6, H * 0.01);
    ctx.beginPath();
    ctx.ellipse(cupX + cupW, cupY + cupH * 0.38, cupW * 0.32, cupH * 0.26, 0, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 ' + Math.round(H * 0.04) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('杯', cupX + cupW / 2, cupY + cupH * 0.55);
    for (var b = 0; b < 7; b++) {
      var bubbleProgress = (p * 1.4 + b / 7) % 1;
      var bubbleX = cupX - W * 0.015 + (b % 3) * W * 0.045 + Math.sin(b * 2.3) * W * 0.012;
      var bubbleY = cupY + cupH * (0.85 - bubbleProgress * 1.1);
      ctx.globalAlpha = Math.max(0, Math.sin(bubbleProgress * Math.PI));
      ctx.strokeStyle = 'rgba(214, 239, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bubbleX, bubbleY, H * (0.008 + (b % 3) * 0.004), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawScene3(e, p) {
    // 待办清单
    var x = W * 0.09;
    var y = H * 0.19;
    var ww = W * 0.34;
    var wh = H * 0.49;
    ctx.fillStyle = 'rgba(245, 247, 255, 0.96)';
    roundRect(x, y, ww, wh, 24);
    ctx.fill();
    ctx.fillStyle = '#1a2740';
    ctx.font = '700 ' + Math.round(H * 0.042) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('待办清单', x + W * 0.035, y + H * 0.12);
    for (var i = 0; i < 4; i++) {
      var rowY = y + H * 0.24 + i * H * 0.075;
      ctx.strokeStyle = '#7c8aa5';
      ctx.lineWidth = 3;
      roundRect(x + W * 0.035, rowY, H * 0.04, H * 0.04, 4);
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#7c5cff' : '#9aa9c2';
      roundRect(x + W * 0.035 + H * 0.075, rowY + H * 0.012, ww * (0.52 - i * 0.04), H * 0.014, 7);
      ctx.fill();
    }

    // 椅子
    var chairX = W * 0.615;
    var chairY = H * 0.34;
    ctx.fillStyle = '#1a2740';
    roundRect(chairX, chairY, W * 0.035, H * 0.32, 16);
    ctx.fill();
    ctx.fillStyle = '#20304d';
    roundRect(chairX - W * 0.004, chairY + H * 0.29, W * 0.19, H * 0.06, 18);
    ctx.fill();
    ctx.fillStyle = '#0f1726';
    roundRect(chairX + W * 0.004, chairY + H * 0.34, W * 0.015, H * 0.05, 6);
    ctx.fill();
    roundRect(chairX + W * 0.166, chairY + H * 0.34, W * 0.015, H * 0.05, 6);
    ctx.fill();

    // 坐在椅子上刷手机的人
    var px = W * 0.69;
    var hipY = H * 0.62;

    // 腿
    ctx.strokeStyle = '#4d6b98';
    ctx.lineWidth = H * 0.042;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(px, hipY);
    ctx.lineTo(W * 0.77, H * 0.65);
    ctx.lineTo(W * 0.82, H * 0.70);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + W * 0.014, hipY - H * 0.012);
    ctx.lineTo(W * 0.78, H * 0.625);
    ctx.lineTo(W * 0.835, H * 0.665);
    ctx.stroke();

    // 鞋
    ctx.fillStyle = '#111a2b';
    roundRect(W * 0.812, H * 0.685, W * 0.036, H * 0.028, 12);
    ctx.fill();
    roundRect(W * 0.826, H * 0.652, W * 0.036, H * 0.028, 12);
    ctx.fill();

    // 躯干（向后靠）
    ctx.save();
    ctx.translate(px, H * 0.51);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#3d5a80';
    roundRect(-W * 0.041, -H * 0.10, W * 0.082, H * 0.195, 30);
    ctx.fill();
    ctx.restore();

    // 手臂
    ctx.strokeStyle = '#3d5a80';
    ctx.lineWidth = H * 0.032;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px + W * 0.025, H * 0.46);
    ctx.lineTo(W * 0.735, H * 0.515);
    ctx.lineTo(W * 0.752, H * 0.495);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px - W * 0.025, H * 0.47);
    ctx.lineTo(px - W * 0.045, H * 0.58);
    ctx.stroke();
    // 手
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.arc(W * 0.753, H * 0.492, H * 0.018, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px - W * 0.045, H * 0.59, H * 0.018, 0, Math.PI * 2);
    ctx.fill();

    // 手机
    ctx.fillStyle = '#9fd0ff';
    roundRect(W * 0.742, H * 0.43, W * 0.028, H * 0.09, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(38, 82, 132, 0.8)';
    roundRect(W * 0.747, H * 0.445, W * 0.018, H * 0.06, 5);
    ctx.fill();

    // 头
    var hx = px + W * 0.004;
    var hy = H * 0.39;
    // 头发
    ctx.fillStyle = '#1c1c24';
    ctx.beginPath();
    ctx.arc(hx, hy - H * 0.008, H * 0.052, Math.PI * 1.04, Math.PI * 1.96);
    ctx.fill();
    // 脸
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.arc(hx, hy, H * 0.045, 0, Math.PI * 2);
    ctx.fill();
    // 眼睛、嘴
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(hx + H * 0.013, hy - H * 0.005, H * 0.0045, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx + H * 0.031, hy - H * 0.005, H * 0.0045, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a4b3a';
    ctx.lineWidth = Math.max(3, H * 0.004);
    ctx.beginPath();
    ctx.moveTo(hx + H * 0.015, hy + H * 0.021);
    ctx.lineTo(hx + H * 0.029, hy + H * 0.021);
    ctx.stroke();
    // 脖子
    ctx.fillStyle = '#ffd9b8';
    roundRect(hx - H * 0.012, hy + H * 0.034, H * 0.024, H * 0.036, 10);
    ctx.fill();
    // 漂浮的“拖延”标签
    var tagX = W * 0.73;
    var tagY = H * 0.25;
    ctx.fillStyle = 'rgba(124, 92, 255, 0.9)';
    roundRect(tagX, tagY, W * 0.13, H * 0.075, 18);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 ' + Math.round(H * 0.038) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('拖延？', tagX + W * 0.065, tagY + H * 0.05);
  }

  function drawBrain(cx, cy, radius) {
    // Lucide "brain" 图标轮廓（ISC 许可），比两个椭圆更容易一眼认出。
    var paths = [
      'M12 18V5',
      'M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4',
      'M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294',
      'M17.996 5.125a4 4 0 0 1 2.526 5.77',
      'M18 18a4 4 0 0 0 2-7.465',
      'M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517',
      'M6 18a4 4 0 0 1-2-7.465',
      'M6.004 5.125a4 4 0 0 0-2.526 5.77'
    ];
    var scale = radius / 10;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-12, -12);
    ctx.strokeStyle = '#e7ddff';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var i = 0; i < paths.length; i++) {
      ctx.stroke(new Path2D(paths[i]));
    }
    ctx.restore();
  }

  function drawScene4(e, p) {
    // 大脑
    var cx = W * 0.28;
    var cy = H * 0.46;
    var radius = H * 0.19;
    drawBrain(cx, cy, radius);
    ctx.fillStyle = '#d8c9ff';
    ctx.font = '700 ' + Math.round(H * 0.04) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('大脑', cx, cy + radius + H * 0.08);

    // 栏杆
    var bx = W * 0.52;
    var by = H * 0.22;
    var bh = H * 0.5;
    ctx.fillStyle = '#40345f';
    for (var i = 0; i < 4; i++) {
      roundRect(bx + i * W * 0.035, by, W * 0.014, bh, 8);
      ctx.fill();
    }
    ctx.fillStyle = '#22183a';
    roundRect(bx - W * 0.015, by + bh * 0.35, W * 0.17, H * 0.04, 10);
    ctx.fill();
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = Math.max(6, H * 0.01);
    ctx.beginPath();
    ctx.arc(bx + W * 0.072, by + bh * 0.36, H * 0.02, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + W * 0.06, by + bh * 0.36 + H * 0.002);
    ctx.lineTo(bx + W * 0.084, by + bh * 0.36 - H * 0.018);
    ctx.stroke();

    // 开始按钮
    var btnX = W * 0.72;
    var btnY = H * 0.42;
    var btnW = W * 0.2;
    var btnH = H * 0.16;
    var pop = VideoMotion.spring(p * 2, VideoMotion.Springs.Smooth);
    var btnScale = 0.84 + 0.16 * pop;
    ctx.save();
    ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
    ctx.scale(btnScale, btnScale);
    ctx.translate(-(btnX + btnW / 2), -(btnY + btnH / 2));
    ctx.shadowColor = 'rgba(255, 184, 75, 0.6)';
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#ffb84b';
    roundRect(btnX, btnY, btnW, btnH, 30);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1a1230';
    ctx.font = '800 ' + Math.round(H * 0.06) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('开始', btnX + btnW / 2, btnY + btnH / 2);
    ctx.restore();
  }

  function renderFrame(t) {
    var scene = SCENES[SCENES.length - 1];
    for (var i = 0; i < SCENES.length; i++) {
      if (t >= SCENES[i].start && t < SCENES[i].end) {
        scene = SCENES[i];
        break;
      }
    }
    var idx = SCENES.indexOf(scene);
    var p = Math.min(1, Math.max(0, (t - scene.start) / (scene.end - scene.start)));
    var e = easeOut(p);
    var bg = ctx.createLinearGradient(0, 0, W, H);
    var colors = [
      ['#101a30', '#1a1530'],
      ['#0f1d2b', '#1c162d'],
      ['#141426', '#201a33'],
      ['#141428', '#241437']
    ];
    bg.addColorStop(0, colors[idx][0]);
    bg.addColorStop(1, colors[idx][1]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    var glow = ctx.createRadialGradient(W * 0.72, H * 0.18, 0, W * 0.72, H * 0.18, H * 0.9);
    glow.addColorStop(0, 'rgba(124, 92, 255, 0.24)');
    glow.addColorStop(1, 'rgba(124, 92, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 每个场景内容用 0.32 秒缓动进场；背景和字幕不参与，避免整屏闪。
    var enter = VideoMotion.interpolate(p, [0, 0.16], [0, 1], VideoMotion.easeOutCubic);
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(0, (1 - enter) * H * 0.02);
    if (idx === 0) drawScene1(e, p);
    else if (idx === 1) drawScene2(e, p);
    else if (idx === 2) drawScene3(e, p);
    else drawScene4(e, p);
    ctx.restore();

    // 顶部小标
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.font = '600 ' + Math.round(H * 0.026) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('逐句一个画面 · 示例', W * 0.06, H * 0.09);
    for (var s = 0; s < SCENES.length; s++) {
      ctx.fillStyle = s === idx ? '#c9beff' : 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.arc(W * 0.86 + s * W * 0.025, H * 0.08, H * 0.008, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawSubtitle(scene.text);
  }

  window.renderFrame = renderFrame;
  window.__video = { duration: DURATION, fps: FPS, width: W, height: H, scenes: SCENES, renderFrame: renderFrame };
})();
</script>
</body>
</html>`;
}

function loadSample() {
  const cfg = getConfig();
  els.code.value = makeSampleHtml(cfg);
  setStatus('已载入 8 秒示例，可直接点「渲染并导出 MP4」测试。示例时长与上方设置不同时，会按代码内声明的时长渲染。', 'warn');
  els.result.hidden = true;
  els.progress.hidden = true;
  els.storyboardBox.hidden = true;
  els.storyboardMeta.textContent = '';
  els.storyboardList.textContent = '';
}

async function copyPrompt() {
  const text = els.prompt.value;
  if (!text) {
    els.copyHint.textContent = '先生成提示词';
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    els.copyHint.textContent = '已复制';
  } catch (err) {
    els.prompt.focus();
    els.prompt.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    els.copyHint.textContent = ok ? '已复制' : '复制失败，请手动全选复制';
  }
  setTimeout(() => { els.copyHint.textContent = ''; }, 1800);
}

function chooseCodec(width, height, fps) {
  const fullHd = width * height >= 1920 * 1080;
  const highFps = fps > 30;
  // 1080p@60 needs H.264 level 4.2; 720p@60 needs level 3.2.
  const level = fullHd ? (highFps ? '2a' : '28') : (highFps ? '20' : '1f');
  const avcCandidates = ['42', '4d', '64'].map((profile) => `avc1.${profile}00${level}`);
  const candidates = [
    ...avcCandidates.map((codec) => ({ codec, muxer: 'avc' })),
    { codec: 'vp09.00.10.08', muxer: 'vp9' },
    { codec: 'av01.0.08M.08', muxer: 'av1' },
  ];
  return candidates;
}

async function pickCodec(width, height, fps, bitrate) {
  if (!('VideoEncoder' in window)) {
    throw new Error('此浏览器不支持 WebCodecs VideoEncoder，无法在网页内导出 MP4。请换用新版 Chrome / Chromium / Tabbit。');
  }
  const candidates = chooseCodec(width, height, fps);
  for (const candidate of candidates) {
    const config = {
      codec: candidate.codec,
      width,
      height,
      bitrate,
      framerate: fps,
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support.supported) return { ...candidate, config };
    } catch (err) {
      // 继续尝试下一个
    }
  }
  throw new Error('浏览器不支持可用的 MP4 视频编码器（H.264 / VP9 / AV1）。请换用桌面 Chrome 或升级浏览器。');
}

function withMotionKit(html) {
  // The generated HTML may use window.VideoMotion for eased/spring motion.
  // Inject the helper before the model's own scripts so it is always available.
  const src = new URL('./motion-kit.js', location.href).href;
  const tag = `<script src="${src}"></script>`;
  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, (match) => `${match}\n${tag}`);
  }
  if (/<body\b[^>]*>/i.test(html)) {
    return html.replace(/<body\b[^>]*>/i, (match) => `${tag}\n${match}`);
  }
  return `${tag}\n${html}`;
}

async function loadStageFrame(html, width, height) {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe');
    iframe.id = 'stage-frame';
    iframe.width = width;
    iframe.height = height;
    iframe.style.cssText = [
      'position:fixed',
      'left:-20000px',
      'top:0',
      'border:0',
      'opacity:0',
      'pointer-events:none',
      `width:${width}px`,
      `height:${height}px`,
    ].join(';');
    let finished = false;
    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      iframe.remove();
      reject(new Error('HTML 加载超时（20 秒）。检查代码里是否有死循环或阻塞加载的脚本。'));
    }, 20000);
    iframe.onload = async () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        await sleep(350);
        resolve(iframe);
      } catch (err) {
        reject(err);
      }
    };
    iframe.onerror = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      iframe.remove();
      reject(new Error('HTML 加载失败'));
    };
    iframe.srcdoc = withMotionKit(html);
    document.body.appendChild(iframe);
  });
}

function waitForFonts(frame) {
  return new Promise((resolve) => {
    try {
      const doc = frame.contentDocument;
      if (doc && doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
        doc.fonts.ready.then(() => resolve()).catch(() => resolve());
        setTimeout(resolve, 1500);
      } else {
        resolve();
      }
    } catch (err) {
      resolve();
    }
  });
}

function setBusy(busy) {
  rendering = busy;
  els.renderBtn.disabled = busy;
  els.loadSample.disabled = busy;
  els.buildPrompt.disabled = busy;
  els.cancelBtn.hidden = !busy;
  els.progress.hidden = !busy && !els.progress.dataset.keep;
}

function updateProgress(percent, label) {
  els.progress.hidden = false;
  els.progress.value = Math.max(0, Math.min(100, percent));
  if (label) setStatus(label);
}

function showStoryboard(win, duration) {
  els.storyboardBox.hidden = false;
  els.storyboardMeta.textContent = '';
  els.storyboardList.textContent = '';
  let video = null;
  try {
    video = win.__video;
  } catch (err) {
    video = null;
  }
  const scenes = video && Array.isArray(video.scenes) ? video.scenes : null;
  if (!scenes || !scenes.length) {
    els.storyboardMeta.textContent = '没有在 window.__video.scenes 里找到逐句分镜，无法自动核对「一句一个画面」。请把提示词里的「逐句分镜表」要求再发 M4 一遍，让它补上 scenes 数组。';
    return;
  }

  const warnings = [];
  const expected = Math.max(4, Math.floor(duration / 8));
  if (scenes.length < expected) {
    warnings.push(`只有 ${scenes.length} 个场景，按 ${duration} 秒看偏少，画面可能盖住多句字幕`);
  }
  let prevEnd = 0;
  let hasGap = false;
  let hasOverlap = false;
  let longScene = false;
  const visualCounts = new Map();
  scenes.forEach((scene) => {
    const start = Number(scene && scene.start);
    const end = Number(scene && scene.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      warnings.push('有场景的 start/end 无效');
      return;
    }
    if (Math.abs(start - prevEnd) > 0.15) hasGap = true;
    if (start < prevEnd - 0.05) hasOverlap = true;
    prevEnd = end;
    if (end - start > 12) longScene = true;
    const visual = String(scene.visual || '').trim();
    if (!visual) warnings.push(`场景 ${Math.round(start)}–${Math.round(end)} 秒缺少 visual 描述`);
    else visualCounts.set(visual, (visualCounts.get(visual) || 0) + 1);
  });
  if (hasGap) warnings.push('场景之间有时间空洞');
  if (hasOverlap) warnings.push('场景时间有重叠');
  if (longScene) warnings.push('有场景超过 12 秒，画面可能盖住多句字幕');
  if (scenes.length >= 3) {
    let same = 0;
    visualCounts.forEach((count, visual) => {
      if (count > 1) same += count - 1;
    });
    if (same > 0) warnings.push(`有 ${same} 个场景的 visual 描述重复，可能用了同一套画面`);
  }
  if (prevEnd > 0 && Math.abs(prevEnd - duration) > 0.5) {
    warnings.push(`scenes 结束于 ${prevEnd.toFixed(1)} 秒，与视频时长 ${duration} 秒不一致`);
  }

  els.storyboardMeta.textContent = warnings.length
    ? `共 ${scenes.length} 个场景，需要再看一眼：${warnings.join('；')}。`
    : `共 ${scenes.length} 个场景，均为独立画面描述；逐句分镜检查通过。`;

  scenes.forEach((scene) => {
    const li = document.createElement('li');
    const start = Number(scene && scene.start);
    const end = Number(scene && scene.end);
    const time = document.createElement('span');
    time.className = 'scene-time';
    time.textContent = `${Number.isFinite(start) ? start.toFixed(1) : '?'}–${Number.isFinite(end) ? end.toFixed(1) : '?'}s`;
    li.appendChild(time);
    li.appendChild(document.createTextNode(String((scene && scene.text) || '（没有 text）')));
    if (scene && scene.visual) {
      const visual = document.createElement('span');
      visual.className = 'scene-visual';
      visual.textContent = `画面：${scene.visual}`;
      li.appendChild(visual);
    }
    els.storyboardList.appendChild(li);
  });
}

async function startRender() {
  if (rendering) return;
  const cfg = getConfig();
  const code = els.code.value.trim();

  if (!code) {
    setStatus('请先把 M4 返回的完整 HTML 贴到上面的文本框。', 'error');
    return;
  }
  if (!window.isSecureContext) {
    setStatus('WebCodecs 需要 HTTPS 或 localhost 环境。请通过 https 地址打开这个页面后再导出。', 'error');
    return;
  }
  if (!('VideoEncoder' in window)) {
    setStatus('这个浏览器不支持 WebCodecs，无法导出 MP4。', 'error');
    return;
  }

  cancelRequested = false;
  setBusy(true);
  els.result.hidden = true;
  els.progress.hidden = false;
  els.progress.value = 0;
  els.sizeHint.textContent = '';
  els.storyboardBox.hidden = true;
  els.storyboardMeta.textContent = '';
  els.storyboardList.textContent = '';
  setStatus('正在加载 HTML 舞台…');
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }

  let frame = null;
  let encoder = null;
  let muxer = null;
  try {
    frame = await loadStageFrame(code, cfg.width, cfg.height);
    const win = frame.contentWindow;
    const doc = frame.contentDocument;
    if (!win || !doc) throw new Error('无法访问舞台 iframe');
    await waitForFonts(frame);
    await sleep(250);

    const renderFrame = win.renderFrame || (win.__video && win.__video.renderFrame);
    let canvas = doc.getElementById('stage');
    if (!canvas || typeof canvas.getContext !== 'function') {
      canvas = doc.querySelector('canvas');
    }
    if (typeof renderFrame !== 'function') {
      throw new Error('HTML 里没有找到 window.renderFrame(t) 函数。请把 M4 提示词中的「实现契约」再发它一遍，要求它按契约重写。');
    }
    if (!canvas || typeof canvas.getContext !== 'function') {
      throw new Error('HTML 里没有找到 <canvas id="stage"> 画布。请让 M4 按实现契约重写。');
    }
    if (canvas.width !== cfg.width || canvas.height !== cfg.height) {
      throw new Error(`画布分辨率是 ${canvas.width}×${canvas.height}，与页面设置的 ${cfg.width}×${cfg.height} 不一致。请让 M4 按设置的分辨率重写。`);
    }

    const declared = win.__video && Number(win.__video.duration);
    let duration = cfg.duration;
    if (Number.isFinite(declared) && declared > 0 && declared <= 600) {
      duration = declared;
      if (Math.abs(declared - cfg.duration) > 0.5) {
        setStatus(`注意：代码声明的时长是 ${declared} 秒，与页面设置不一致，将按代码时长渲染。`, 'warn');
      }
    } else if (win.__video && !Number.isFinite(declared)) {
      setStatus('注意：代码里的 __video.duration 不是有效数字，已按页面设置时长渲染。', 'warn');
    }

    showStoryboard(win, duration);

    const bitrate = Math.round(Math.min(10000000, Math.max(1500000, cfg.width * cfg.height * cfg.fps * 0.08)));
    const chosen = await pickCodec(cfg.width, cfg.height, cfg.fps, bitrate);
    els.envHint.textContent = `编码器：${chosen.codec === 'avc1.420028' || chosen.codec === 'avc1.4d0028' || chosen.codec === 'avc1.640028' || chosen.codec.startsWith('avc1.') ? 'H.264' : chosen.muxer.toUpperCase()} · ${bitrate / 1000000} Mbps`;

    muxer = new Muxer({
      target: new ArrayBufferTarget(),
      video: { codec: chosen.muxer, width: cfg.width, height: cfg.height, frameRate: cfg.fps },
      fastStart: 'in-memory',
    });

    let encodeError = null;
    encoder = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          muxer.addVideoChunk(chunk, meta);
        } catch (err) {
          encodeError = err;
        }
      },
      error: (err) => {
        encodeError = err;
      },
    });
    encoder.configure(chosen.config);

    const totalFrames = Math.round(duration * cfg.fps);
    setStatus(`开始渲染：${duration} 秒，${totalFrames} 帧，${cfg.width}×${cfg.height} @ ${cfg.fps}fps`);

    for (let i = 0; i < totalFrames; i++) {
      if (cancelRequested) throw new Error('已取消渲染');
      if (encodeError) throw encodeError;
      const t = i / cfg.fps;
      try {
        await renderFrame(t);
      } catch (err) {
        throw new Error(`第 ${i + 1} 帧调用 renderFrame(${t.toFixed(3)}) 时出错：${err && err.message ? err.message : err}`);
      }
      if (canvas.width !== cfg.width || canvas.height !== cfg.height) {
        throw new Error('渲染过程中画布尺寸发生了变化，导出已中止。');
      }
      const videoFrame = new VideoFrame(canvas, {
        timestamp: Math.round(i * 1e6 / cfg.fps),
        duration: Math.round(1e6 / cfg.fps),
      });
      encoder.encode(videoFrame, { keyFrame: i % (cfg.fps * 2) === 0 });
      videoFrame.close();

      while (encoder.encodeQueueSize > 6) {
        if (cancelRequested) throw new Error('已取消渲染');
        if (encodeError) throw encodeError;
        await sleep(1);
      }
      if (i % 10 === 0 || i === totalFrames - 1) {
        const pct = Math.round((i + 1) / totalFrames * 100);
        updateProgress(pct, `渲染中：${i + 1} / ${totalFrames} 帧（${pct}%）`);
        await sleep(0);
      }
    }

    setStatus('正在收尾：冲刷编码器并封装 MP4…');
    await encoder.flush();
    if (encodeError) throw encodeError;
    encoder.close();
    encoder = null;
    muxer.finalize();
    const buffer = muxer.target.buffer;
    if (!buffer) throw new Error('MP4 封装失败：没有拿到视频数据。');

    const blob = new Blob([buffer], { type: 'video/mp4' });
    currentObjectUrl = URL.createObjectURL(blob);
    els.preview.src = currentObjectUrl;
    els.preview.load();
    els.download.href = currentObjectUrl;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    els.download.download = `口播短片-${cfg.width}x${cfg.height}-${stamp}.mp4`;
    els.sizeHint.textContent = `${(blob.size / 1024 / 1024).toFixed(2)} MB · ${duration} 秒`;
    els.result.hidden = false;
    els.progress.value = 100;
    setStatus(`完成：${duration} 秒 · ${cfg.width}×${cfg.height} @ ${cfg.fps}fps · ${(blob.size / 1024 / 1024).toFixed(2)} MB。可以先预览，再点下载。`, 'ok');
  } catch (err) {
    if (String(err && err.message).includes('已取消渲染')) {
      setStatus('已取消渲染。', 'warn');
    } else {
      console.error(err);
      setStatus(`渲染失败：${err && err.message ? err.message : err}`, 'error');
    }
    if (encoder) {
      try { encoder.close(); } catch (e) {}
    }
  } finally {
    if (frame) frame.remove();
    setBusy(false);
    cancelRequested = false;
  }
}

async function checkEnvironment() {
  const secure = window.isSecureContext;
  const hasEncoder = 'VideoEncoder' in window;
  if (!secure) {
    els.envHint.textContent = '⚠ 当前页面不是 HTTPS / localhost，浏览器会关闭 WebCodecs，无法导出 MP4。';
    return;
  }
  if (!hasEncoder) {
    els.envHint.textContent = '⚠ 当前浏览器不支持 WebCodecs VideoEncoder，无法导出 MP4。';
    return;
  }
  try {
    const support = await VideoEncoder.isConfigSupported({
      codec: 'avc1.420028',
      width: 1920,
      height: 1080,
      bitrate: 5000000,
      framerate: 30,
    });
    els.envHint.textContent = support.supported
      ? '环境检查通过：浏览器支持 H.264 1080p 编码，可导出 MP4。'
      : '浏览器没有报告支持 H.264 1080p，渲染时会自动尝试其他可用编码器。';
  } catch (err) {
    els.envHint.textContent = '环境检查未完成；渲染时会自动检测编码器。';
  }
}

els.buildPrompt.addEventListener('click', buildPrompt);
els.copyPrompt.addEventListener('click', copyPrompt);
els.loadSample.addEventListener('click', loadSample);
els.renderBtn.addEventListener('click', startRender);
els.cancelBtn.addEventListener('click', () => {
  cancelRequested = true;
  setStatus('正在取消，请稍等…', 'warn');
});

els.duration.addEventListener('change', () => {
  const v = Number(els.duration.value);
  if (!Number.isFinite(v)) els.duration.value = 80;
  else els.duration.value = Math.min(100, Math.max(60, Math.round(v)));
});

// 初始化示例值
buildPrompt();
checkEnvironment();
