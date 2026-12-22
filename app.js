import { Muxer, ArrayBufferTarget } from './vendor/mp4-muxer.mjs';

const $ = (id) => document.getElementById(id);

const els = {
  duration: $('duration'),
  topic: $('topic'),
  audience: $('audience'),
  stuck: $('stuck'),
  style: $('style'),
  styleGrid: $('styleGrid'),
  styleHint: $('styleHint'),
  shotCards: $('shotCards'),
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
  timelinePreview: $('timelinePreview'),
  timelineCard: $('timelineCard'),
  timelinePlay: $('timelinePlay'),
  timelineStop: $('timelineStop'),
  timelineExport: $('timelineExport'),
  timelineClear: $('timelineClear'),
  timelineReadout: $('timelineReadout'),
  timelineProgress: $('timelineProgress'),
  timelineStatus: $('timelineStatus'),
  timelineResult: $('timelineResult'),
  timelineVideo: $('timelineVideo'),
  timelineDownload: $('timelineDownload'),
  timelineSizeHint: $('timelineSizeHint'),
  timelineScroll: $('timelineScroll'),
  timelineContent: $('timelineContent'),
  timelineRuler: $('timelineRuler'),
  timelineLaneMain: $('timelineLaneMain'),
  timelineLaneOverlay: $('timelineLaneOverlay'),
  timelinePlayhead: $('timelinePlayhead'),
  timelineClipEditor: $('timelineClipEditor'),
  clipEditorName: $('clipEditorName'),
  clipStart: $('clipStart'),
  clipSourceIn: $('clipSourceIn'),
  clipDuration: $('clipDuration'),
  clipTrack: $('clipTrack'),
  clipApply: $('clipApply'),
  clipDelete: $('clipDelete'),
  trackLabelMain: $('trackLabelMain'),
  trackLabelOverlay: $('trackLabelOverlay'),
  assetLibrary: $('assetLibrary'),
  reviewEmpty: $('reviewEmpty'),
  reviewContent: $('reviewContent'),
  reviewHook: $('reviewHook'),
  reviewRhythm: $('reviewRhythm'),
  reviewMapping: $('reviewMapping'),
  reviewScenes: $('reviewScenes'),
  copyReview: $('copyReview'),
  copyReviewHint: $('copyReviewHint'),
  exportProject: $('exportProject'),
  importProject: $('importProject'),
  importProjectFile: $('importProjectFile'),
  saveHint: $('saveHint'),
  versionFingerprint: $('versionFingerprint'),
  receiptEmpty: $('receiptEmpty'),
  receiptContent: $('receiptContent'),
  receiptSummary: $('receiptSummary'),
  receiptChecks: $('receiptChecks'),
  copyReceipt: $('copyReceipt'),
  copyReceiptHint: $('copyReceiptHint'),
  fbTopic: $('fbTopic'),
  fbHook: $('fbHook'),
  fbShots: $('fbShots'),
  fbVersion: $('fbVersion'),
  fbCover: $('fbCover'),
  fbPlatform: $('fbPlatform'),
  fbPublished: $('fbPublished'),
  fbViews: $('fbViews'),
  fbCompletion: $('fbCompletion'),
  fbFavorites: $('fbFavorites'),
  fbComments: $('fbComments'),
  fbShares: $('fbShares'),
  fbQuestions: $('fbQuestions'),
  fbVariable: $('fbVariable'),
  fbNextVariable: $('fbNextVariable'),
  fbId: $('fbId'),
  fbPrefill: $('fbPrefill'),
  fbSave: $('fbSave'),
  fbClear: $('fbClear'),
  fbStatus: $('fbStatus'),
  fbRecords: $('fbRecords'),
  feedbackCard: $('feedbackCard'),
};

const SEGMENTS = [
  { name: '起手', pct: 0.15, prompt: '用“你”的口吻写他正在做的事（1–2 句）。' },
  { name: '常识地基', pct: 0.18, prompt: '说一句他本来就知道的常识（1–2 句）。' },
  { name: '唯一反转', pct: 0.18, prompt: '全片唯一一次认知转折，能被他复述（1–2 句）。' },
  { name: '动作', pct: 0.22, prompt: '只给一个动作（1–2 句）。' },
  { name: '一句实证', pct: 0.12, prompt: '以“我试过”起头，最多一句。' },
  { name: '收尾问句', pct: 0.15, prompt: '用他的原话提问，不替他回答。' },
];

const STYLE_PRESETS = [
  {
    id: 'auto',
    name: '自动',
    desc: '按主题自动决定',
    preview: {
      bg: 'linear-gradient(135deg, #1b2438, #392a5f 55%, #23325a)',
      ink: '#f0f4ff',
      accent: '#a78bfa',
      subBg: 'rgba(0,0,0,.55)',
      subInk: '#ffffff',
      subBorder: 'rgba(255,255,255,.22)',
      subRadius: '8px',
      pattern: 'pv-grid',
      title: '自动',
      caption: '按主题',
    },
    promptLines: [],
  },
  {
    id: 'blockframe',
    name: '积木风 BlockFrame',
    desc: '奶油底 · 黑描边 · 糖果色',
    preview: {
      bg: '#F6EEDD',
      ink: '#191714',
      accent: '#FF6B57',
      subBg: 'rgba(255,253,247,.94)',
      subInk: '#191714',
      subBorder: '#191714',
      subRadius: '8px',
      pattern: 'pv-paper',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：奶油底 #F6EEDD，可加很淡的纸感或格子；内容主要放在纸白 #FFFDF7 卡片上。',
      '主色/强调：主文字近黑 #191714；纸白 #FFFDF7；强调色珊瑚 #FF6B57、黄 #FFC53D、薄荷 #3ECF8E、蓝 #4DABF7、紫 #B197FC，同一屏选 1–2 个。',
      '造型：积木/贴纸风——3px 粗黑描边、4–8px 硬边投影、14–20px 圆角；像积木或贴纸，不要写实渐变。',
      '字幕：底部居中，纸白 rgba(255,253,247,.92) 底、近黑字、2.5px 黑描边、14px 圆角、4px 硬阴影；当前词用珊瑚底白字。',
      '字体：圆润粗体无衬线中文；标题和数字可以更大。',
    ],
  },
  {
    id: 'dark-hud',
    name: '暗夜科技 HUD',
    desc: '深蓝黑 · 霓虹青紫 · 网格',
    preview: {
      bg: '#0A0F1E',
      ink: '#E6F1FF',
      accent: '#38BDF8',
      subBg: 'rgba(5,7,15,.86)',
      subInk: '#E6F1FF',
      subBorder: 'rgba(56,189,248,.55)',
      subRadius: '6px',
      pattern: 'pv-grid',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：深蓝黑 #0A0F1E；可加极淡网格、扫描线、边缘发光；卡片用深蓝 #111A2E。',
      '主色/强调：主文字 #E6F1FF；辅助 #7C8DB0；强调青 #38BDF8、薄荷 #2DD4BF、紫 #A78BFA、黄 #FFD166，亮色不要大面积铺满。',
      '造型：细线框、低透明度发光、圆角 10–14px；HUD/仪表/科技界面感，保持克制。',
      '字幕：底部居中，深色半透明药丸 rgba(5,7,15,.82)，1px 青色边，10px 圆角；字色 #E6F1FF；当前词青底深色字。',
      '字体：无衬线中文；小标签/数字可用等宽。',
    ],
  },
  {
    id: 'editorial',
    name: '编辑杂志风',
    desc: '纸白 · 衬线 · 黑白红',
    preview: {
      bg: '#FAF6EE',
      ink: '#141414',
      accent: '#B33A3A',
      subBg: 'rgba(255,255,255,.95)',
      subInk: '#141414',
      subBorder: '#141414',
      subRadius: '2px',
      pattern: 'pv-paper',
      title: '标题',
      caption: '字幕样式',
      font: 'Georgia, "Source Han Serif SC", SimSun, serif',
    },
    promptLines: [
      '背景：米白纸 #FAF6EE；纸白 #FFFFFF 版面；细黑线分栏；不要大圆角卡片和厚阴影。',
      '主色/强调：墨黑 #141414；强调红 #B33A3A（一屏最多一处）；辅助赭石 #C98B2D、藏蓝 #33506B。',
      '版式：杂志/报刊感——超大衬线标题偏一侧、窄栏、细线、大引号、页码/期号；不要霓虹和彩色贴纸。',
      '字幕：底部居中，纸白半透明底、黑字、1px 黑细边、2px 小圆角；当前词红底白字。',
      '字体：标题和正文用衬线（Georgia/思源宋体/宋体）；等宽只用于编号/页码。动作慢而稳。',
    ],
  },
  {
    id: 'terminal',
    name: '终端极客风',
    desc: '黑绿 · 等宽 · 打字',
    preview: {
      bg: '#070907',
      ink: '#B8FFCC',
      accent: '#39FF6E',
      subBg: 'rgba(0,0,0,.88)',
      subInk: '#B8FFCC',
      subBorder: '#1E3B26',
      subRadius: '5px',
      pattern: 'pv-scan',
      title: '> title',
      caption: '字幕样式',
      font: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    },
    promptLines: [
      '背景：#070907；面板 #0B120C；可加很淡的扫描线。',
      '主色/强调：荧光绿 #39FF6E / 浅绿 #B8FFCC；辅助青 #4DD0E1、黄 #FFB000、紫 #B388FF；全套等宽字体。',
      '版式：一个终端会话——以 `$ 命令` 打字机、输出逐行显示、日志/进度行呈现；不要圆角彩色卡片。',
      '字幕：底部居中，黑底 rgba(0,0,0,.85)、绿字、1px 暗绿边、6px 圆角；可在两侧加 echo « »；当前词荧光绿底黑字。',
      '动效：打字为主，短淡入；光标可以用正弦呼吸，但不能用 CSS 动画。',
    ],
  },
  {
    id: 'whiteboard',
    name: '手绘白板风',
    desc: '白底 · 手写 · 涂鸦',
    preview: {
      bg: '#FEFEFB',
      ink: '#1F2430',
      accent: '#E3402F',
      subBg: 'rgba(255,255,255,.95)',
      subInk: '#1F2430',
      subBorder: '#1F2430',
      subRadius: '10px',
      title: '标题',
      caption: '字幕样式',
      font: '"Segoe Print", "Comic Sans MS", KaiTi, cursive',
    },
    promptLines: [
      '背景：白底 #FEFEFB；纸白卡片；要有手绘/白板感。',
      '主色/强调：墨黑 #1F2430；强调红 #E3402F、黄 #F5B700、绿 #2F9E63、蓝 #2B6CB0；手写字体回退（Comic Sans/KaiTi）。',
      '造型：3px 墨线、歪歪扭扭的圆角、轻硬阴影、便利贴/便签/箭头/圈注/打勾；元素要像手画出来的。',
      '字幕：底部居中，纸白底、墨黑字、手绘感 3px 墨边、歪圆角；当前词黄底黑字。',
      '版式：白板逐步填满，像有人边讲边画；不要正规网格和工业感。',
    ],
  },
  {
    id: 'swiss',
    name: '极简瑞士风',
    desc: '留白 · 网格 · 一点红',
    preview: {
      bg: '#F4F3EF',
      ink: '#0A0A0A',
      accent: '#E63946',
      subBg: 'rgba(255,255,255,.95)',
      subInk: '#0A0A0A',
      subBorder: '#0A0A0A',
      subRadius: '0px',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：浅灰白 #F4F3EF；纯白 #FFFFFF 版面；大留白；无渐变、无纹理。',
      '主色/强调：黑 #0A0A0A；强调红 #E63946（一屏只出现一次）；辅助黄 #F2C230、深绿 #2A9D8F、藏蓝 #1D4ED8；Helvetica/Arial 无衬线。',
      '版式：严格网格、细线分栏、编号表格、巨大数字/单词当图形主体；无圆角、无阴影、无卡片。',
      '字幕：底部居中，白底黑字、2px 黑边、直角；当前词红底白字。',
      '动效：快而脆，淡入/上移 0.12–0.3s；不要弹跳。',
    ],
  },
  {
    id: 'ink',
    name: '国潮水墨风',
    desc: '宣纸 · 朱砂 · 楷宋',
    preview: {
      bg: '#F5EDDC',
      ink: '#26221C',
      accent: '#B7412E',
      subBg: 'rgba(251,246,234,.95)',
      subInk: '#26221C',
      subBorder: '#26221C',
      subRadius: '4px',
      pattern: 'pv-paper',
      title: '标题',
      caption: '字幕样式',
      font: 'KaiTi, "STKaiti", "Source Han Serif SC", SimSun, serif',
    },
    promptLines: [
      '背景：宣纸 #F5EDDC；纸白 #FBF6EA；可加水墨晕染、界格、细墨线、留白。',
      '主色/强调：墨 #26221C；朱砂 #B7412E；藤黄 #D9A404；描金 #C9A227；字体用楷体/宋体衬线。',
      '版式：可竖排标题或对联式两栏（阅读顺序右→左）、印章红块、汉字编号一二三、月洞窗；不要现代渐变/霓虹。',
      '字幕：底部居中，宣纸底、墨字、2px 墨边、4px 圆角、楷体/宋体；当前词朱砂底白字。',
      '动效：墨晕开式慢淡入，钤印式轻 pop；整体雅、慢、稳。',
    ],
  },
  {
    id: 'glass',
    name: '玻璃拟态',
    desc: '极光 · 磨砂 · 圆角',
    preview: {
      bg: '#EEF1FF',
      ink: '#1E1B3A',
      accent: '#7C3AED',
      subBg: 'rgba(255,255,255,.66)',
      subInk: '#1E1B3A',
      subBorder: 'rgba(255,255,255,.8)',
      subRadius: '14px',
      pattern: 'pv-aurora',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：极光色场——浅底 #EEF1FF 上加紫/粉/蓝 radial-gradient 色斑，可以随 t 缓慢漂移。',
      '主色/强调：深紫墨 #1E1B3A；半透明白磨砂卡片 rgba(255,255,255,.42)；大圆角 20px+、细白边、柔和投影；强调紫 #7C3AED、粉 #EC4899、蓝 #2563EB。',
      '造型：磨砂玻璃层、通透、居中英雄式；不要纯色大块和硬边；文字/字幕条也用玻璃面板。',
      '字幕：底部居中，白色磨砂半透明底、深色字、20px 圆角、柔和阴影；当前词紫→粉渐变底白字。',
      '动效：柔和淡入/上移 0.5–0.7s；弹入轻微、少用。',
    ],
  },
  {
    id: 'clay',
    name: '黏土拟态',
    desc: '粉彩 · 软胶 · 药丸',
    preview: {
      bg: '#F1ECFF',
      ink: '#4A4458',
      accent: '#FF8FA3',
      subBg: 'rgba(248,245,255,.95)',
      subInk: '#4A4458',
      subBorder: 'rgba(255,255,255,.55)',
      subRadius: '999px',
      pattern: 'pv-clay',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：粉彩 #F1ECFF；卡片 #F8F5FF；无描边、无锐角。',
      '主色/强调：灰紫 #4A4458；珊瑚粉 #FF8FA3、黄 #FFD166、薄荷 #8BE8CB、天蓝 #9EC5FF、淡紫 #C9B6FF。',
      '造型：黏土/软胶玩具——大圆角、胶囊/圆形、同色系底，双层阴影（外投影 + 内高光/内暗边）；不要黑描边。',
      '字幕：底部居中，纸白半透明底、粗字、999px 药丸、蓬松阴影；当前词珊瑚→紫渐变底白字。',
      '动效：pop 有回弹感但别过火；元素像被捏出来。',
    ],
  },
  {
    id: 'blueprint',
    name: '蓝图工程风',
    desc: '工程蓝 · 细网格 · 白线',
    preview: {
      bg: '#123C6B',
      ink: '#DCEBFF',
      accent: '#FFC857',
      subBg: 'rgba(18,60,107,.9)',
      subInk: '#DCEBFF',
      subBorder: '#DCEBFF',
      subRadius: '0px',
      pattern: 'pv-blueprint',
      title: '标题',
      caption: '字幕样式',
      font: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    },
    promptLines: [
      '背景：工程蓝 #123C6B；白色制图细网格（细格约 24px、粗格约 120px 的两层网格）；图框和角部十字规线。',
      '主色/强调：浅蓝白 #DCEBFF；辅助 #7FA3CC；强调只用琥珀黄 #FFC857；文字多用等宽。',
      '造型：虚线框、FIG. 图号、尺寸标注、引线、注释块、线框图；不要厚圆角卡片和柔和渐变。',
      '字幕：底部居中，深蓝半透明底、浅蓝白字、1px 白色虚线边、方角；前面可加 ※；当前词黄底深蓝字。',
      '动效：像描图纸展开的 wipe/fade，0.3–0.5s，干脆利落。',
    ],
  },
  {
    id: 'pixel',
    name: '像素复古游戏',
    desc: '8-bit · 硬边 · 对话框',
    preview: {
      bg: '#1A1C2C',
      ink: '#F4F4F4',
      accent: '#FFCD75',
      subBg: '#293173',
      subInk: '#F4F4F4',
      subBorder: '#F4F4F4',
      subRadius: '0px',
      pattern: 'pv-pixel',
      title: 'TITLE',
      caption: '字幕样式',
      font: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    },
    promptLines: [
      '背景：夜蓝 #1A1C2C；面板 #293173；粗黑边和硬阴影。',
      '主色/强调：白 #F4F4F4；PICO-8 色板红 #FF004D、黄 #FFCD75、绿 #00E436、蓝 #29ADFF、粉 #FF77A8；全套等宽粗体。',
      '造型：8-bit 游戏 UI——4px 黑粗边、5–8px 硬投影、方角、像素对话框/任务清单/血条；不要柔和模糊。',
      '字幕：底部居中，蓝色面板底、白字、4px 黑边、5px 硬阴影、方角；可用 ❝ ❞ 装饰；当前词黄底深色字。',
      '动效：硬切/短弹（0.25–0.35s），不要拖尾和慢缓动。',
    ],
  },
  {
    id: 'stage',
    name: '深蓝舞台风',
    desc: '深夜蓝 · 大面板 · 渐变',
    preview: {
      bg: '#0B1120',
      ink: '#E8EEFB',
      accent: '#4DA3FF',
      subBg: 'rgba(10,16,30,.82)',
      subInk: '#E8EEFB',
      subBorder: 'rgba(120,160,255,.35)',
      subRadius: '8px',
      pattern: 'pv-grid',
      title: '标题',
      caption: '字幕样式',
    },
    promptLines: [
      '背景：深夜蓝 #0B1120；极淡网格、中心暗角；内容装进大圆角深蓝面板 #141E33（细亮边）。',
      '主色/强调：浅蓝白 #E8EEFB；强调浅蓝 #4DA3FF → 紫 #8B7CFF 渐变；金色 #FFB454 用于数据/影视段；辅助 #8494B8。',
      '版式：发布会/能力展示——左上节号标题、面板底部细进度线、巨大数字/渐变词；留白从容。',
      '字幕：底部居中，深色半透明底、浅色字、1px 淡蓝边、12px 圆角；当前词浅蓝底深色字。',
      '动效：fade/up 0.4–0.6s；数字上滚；场景过渡自然，不要硬闪。',
    ],
  },
];

const SHOT_CARDS = [
  {
    id: 'hook-open',
    name: '开场钩子',
    when: '第 1 句 / 前 3 秒',
    prompt: '首帧出主体，0.3–0.5 秒轻推近或弹入；前 3 秒不换场，别用 Logo、标题、空镜。',
  },
  {
    id: 'person-action',
    name: '人物动作',
    when: '“你 / 他”正在做的事、动作段',
    prompt: '完整人物或手做一个具体动作并给出结果；优先 Lucide / Tabler 轮廓，手不要方块拼。',
  },
  {
    id: 'metaphor-object',
    name: '比喻物件',
    when: '抽象概念、反转句',
    prompt: '抽象词换成具体物件或小实验（大脑/栏杆/杯子/开关），用状态变化说明因果。',
  },
  {
    id: 'timeline-step',
    name: '时间 / 步骤',
    when: '时间流逝、先后步骤',
    prompt: '时钟/日历/时间线逐格推进；当前节点高亮，数字和指针用缓动。',
  },
  {
    id: 'before-after',
    name: '前后对比',
    when: '开始 / 拖延、前 / 后、旧 / 新',
    prompt: '左右或上下放同一主体的两个状态，中间用箭头/滑块连接；先出对比框架。',
  },
  {
    id: 'spotlight-detail',
    name: '局部放大',
    when: '关键细节、证据、容易忽略的点',
    prompt: '先全景，再用聚光圈/放大镜/推近看一个细节；放大 1.5–2 倍，一屏只强调一点。',
  },
  {
    id: 'flow-reveal',
    name: '因果流程',
    when: '因为……所以……、两步因果',
    prompt: '2–4 个节点用箭头按因果逐个出现；当前节点高亮，前面的变淡。',
  },
  {
    id: 'card-stack',
    name: '要点堆叠',
    when: '多个理由、清单、并列',
    prompt: '3–5 张卡依次堆叠或扇形展开，每张一句短要点；别遮住文字。',
  },
  {
    id: 'quote-focus',
    name: '金句放大',
    when: '反转、结论、收尾问句',
    prompt: '一句关键判断居中，关键词用强调色/下划线；背景安静。',
  },
  {
    id: 'camera-push',
    name: '慢推近',
    when: '情绪、沉浸、长句',
    prompt: '主体持续在画面中，镜头缓慢推近（约 1.0→1.04 倍）或平移，速度稳定。',
  },
];


let selectedStyleId = 'auto';

let rendering = false;
let cancelRequested = false;
let currentObjectUrl = null;

const TIMELINE_TRACKS = [
  { id: 'main', name: '主画面' },
  { id: 'overlay', name: '叠加层' },
];
const TIMELINE_PX_PER_SECOND = 48;
const WORKSPACE_SCHEMA_VERSION = 1;
const APP_VERSION = 'v0.7';
const SHOT_CARD_LIBRARY_VERSION = 'v0.6-10cards';
const timelineSources = new Map();
const timelineAssets = [];
const timelineAssetsById = new Map();
const timelineSourceStages = new Map();
const timeline = {
  tracks: { main: [], overlay: [] },
  selectedClipId: null,
  activeTrack: 'main',
  playhead: 0,
  duration: 0,
  project: { width: 1920, height: 1080, fps: 30 },
  projectSet: false,
  playing: false,
  exporting: false,
  cancelExport: false,
};
let timelineSourceCounter = 0;
let timelineAssetCounter = 0;
let timelineClipCounter = 0;
let timelineResultUrl = null;
let assetDragState = null;
let timelinePlaybackToken = 0;
let latestScenes = null;
let latestReceipt = null;
let latestSourceId = null;
let feedbackRecords = [];
let feedbackEditingId = null;
let feedbackVersionMeta = null;
let feedbackSourceId = null;
let workbenchDbPromise = null;
let workspaceReady = false;
let workspaceRestoring = false;
let workspaceSaveTimer = null;
let workspaceSaving = false;
let workspaceSaveQueued = false;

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

function updateStyleHint() {
  const preset = STYLE_PRESETS.find((item) => item.id === selectedStyleId) || STYLE_PRESETS[0];
  els.styleHint.textContent = preset.id === 'auto'
    ? '当前：自动（由 M4 按主题决定风格）'
    : `当前：${preset.name}（已写入给 M4 的提示词）`;
}

function selectStyle(id) {
  if (!STYLE_PRESETS.some((item) => item.id === id)) return;
  selectedStyleId = id;
  els.styleGrid.querySelectorAll('.style-card').forEach((card) => {
    const active = card.dataset.style === id;
    card.classList.toggle('selected', active);
    card.setAttribute('aria-checked', active ? 'true' : 'false');
  });
  updateStyleHint();
  buildPrompt();
}

function renderStyleCards() {
  els.styleGrid.textContent = '';
  STYLE_PRESETS.forEach((preset) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'style-card';
    button.dataset.style = preset.id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', preset.id === selectedStyleId ? 'true' : 'false');
    if (preset.id === selectedStyleId) button.classList.add('selected');

    const swatch = document.createElement('span');
    swatch.className = 'style-swatch' + (preset.preview.pattern ? ` ${preset.preview.pattern}` : '');
    swatch.style.setProperty('--pv-bg', preset.preview.bg);
    swatch.style.setProperty('--pv-ink', preset.preview.ink);
    swatch.style.setProperty('--pv-accent', preset.preview.accent);
    swatch.style.setProperty('--pv-sub-bg', preset.preview.subBg);
    swatch.style.setProperty('--pv-sub-ink', preset.preview.subInk);
    swatch.style.setProperty('--pv-sub-border', preset.preview.subBorder);
    swatch.style.setProperty('--pv-sub-radius', preset.preview.subRadius);
    if (preset.preview.font) swatch.style.setProperty('--pv-title-font', preset.preview.font);

    const title = document.createElement('span');
    title.className = 'pv-title';
    title.textContent = preset.preview.title || '标题';
    const accent = document.createElement('span');
    accent.className = 'pv-accent';
    const caption = document.createElement('span');
    caption.className = 'pv-caption';
    caption.textContent = preset.preview.caption || '字幕样式';
    swatch.append(title, accent, caption);

    const name = document.createElement('span');
    name.className = 'style-name';
    name.textContent = preset.name;
    const desc = document.createElement('span');
    desc.className = 'style-desc';
    desc.textContent = preset.desc;
    button.append(swatch, name, desc);
    button.addEventListener('click', () => selectStyle(preset.id));
    els.styleGrid.appendChild(button);
  });
  updateStyleHint();
}

function renderShotCards() {
  if (!els.shotCards) return;
  els.shotCards.textContent = '';
  SHOT_CARDS.forEach((card) => {
    const item = document.createElement('div');
    item.className = 'shot-card';
    const head = document.createElement('div');
    head.className = 'shot-card-head';
    const name = document.createElement('span');
    name.className = 'shot-name';
    name.textContent = card.name;
    const id = document.createElement('code');
    id.className = 'shot-id';
    id.textContent = card.id;
    head.append(name, id);
    const when = document.createElement('div');
    when.className = 'shot-when';
    when.textContent = card.when;
    const motion = document.createElement('div');
    motion.className = 'shot-motion';
    motion.textContent = card.prompt;
    item.append(head, when, motion);
    els.shotCards.appendChild(item);
  });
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
  const preset = STYLE_PRESETS.find((item) => item.id === selectedStyleId) || STYLE_PRESETS[0];
  const customStyle = cfg.style.trim();
  let styleLines;
  if (preset.id === 'auto') {
    styleLines = [customStyle ? `画面风格参考：${customStyle}。` : '画面风格由你按主题自定。'];
  } else {
    styleLines = [
      `【视觉风格模板：${preset.name}】`,
      '必须严格使用这个模板的画面风格、背景、主色、字幕样式和版式特征；不要换成其他风格，也不要只换颜色不改版式。',
      ...preset.promptLines,
    ];
    if (customStyle) styleLines.push(`额外风格补充（在不破坏模板的前提下）：${customStyle}。`);
  }

  const shotLines = SHOT_CARDS.map((card) => `- ${card.id}（${card.name}）：${card.prompt}`).join('\n');
  const lines = [
    `用代码从零做一条 ${cfg.duration} 秒的口播短片，讲「${cfg.topic}」；说给「${cfg.audience}」听，他此刻卡在「${cfg.stuck}」。`,
    ...styleLines,
    '',
    '【只验收三件事】',
    '1. 钩子：前 3 秒。第 1 句 + 第一镜要有看下去的理由（问题、反差、结果或具体动作）；第一帧就出主体，不要 Logo、标题页、空镜。',
    '2. 节奏：按下面六段时间和约 4–4.5 字/秒；单句 ≤24 字，单镜 2–8 秒；超过会被体检标出，优先删字不动结构。',
    '3. 画面对应：一句 = 一个场景 + 一张镜头卡；画面要解释这句，不看字幕也能猜出意思；具体形象要一眼能认出。',
    '',
    '【口播：固定六段，顺序不动，只讲这一件事】',
    `全文 ${minWords}–${maxWords} 字；建议 12–24 句，每段 1–4 句。`,
    segmentLines,
    '',
    '【SHOTBOOK：每句一张镜头卡】',
    '写代码前先想清：这句讲什么、画面主体是什么、选哪张卡。放进代码：',
    'window.__video.scenes = [{ start: 0, end: 2, text: "字幕原文", visual: "主体 + 它怎么解释这句", shot: "hook-open" }, ...]',
    'shot 填下面卡库的 id；第 1 句必须用 hook-open。同一张卡可复用，但画面/动作要变。',
    'scenes 覆盖 0 到全片时长，不重叠、不空洞；visual 要具体。段内按句字数比例切分，句间留 0.2–0.4 秒停顿。',
    shotLines,
    '',
    '【画面与动作】',
    '每屏至少一个非文字主体；画面文字最多 5 个；相邻两屏构图要变；元素随语义逐个出现。',
    '手/人物优先用开源图标轮廓（Lucide / Tabler），不要用方块拼；大脑、杯子、时钟等要一眼认出。',
    '动作全部用缓动或弹簧；页面会自动注入 window.VideoMotion（interpolate / spring），不要引其他动画库。进场 0.25–0.45 秒，元素错开 ≥0.12 秒；不要匀速硬走、跳位置、闪一下或每帧随机；禁止 CSS animation/transition、requestAnimationFrame、setInterval、setTimeout、Date.now。',
    '· VideoMotion.interpolate(t, [开始秒, 结束秒], [起始值, 结束值], VideoMotion.easeInOutCubic)',
    '· VideoMotion.spring(本地秒, VideoMotion.Springs.Smooth)（透明度用 interpolate 或 clamp）',
    '· 缓动可用 linear / easeOutCubic / easeInOutCubic / easeOutQuint / easeOutBack / easeInOutSine 等。',
    '',
    '【实现契约：不遵守网页会渲染失败】',
    '1. 只回一个完整 HTML（<!doctype html> 到 </html>），不要代码围栏，不要解释。',
    `2. 画布必须是 <canvas id="stage" width="${cfg.width}" height="${cfg.height}"></canvas>；可见尺寸与内部分辨率一致，html/body 无滚动条。`,
    '3. 用普通 <script> 定义同步 window.renderFrame(t)；每帧只由 t 决定，不用 CSS animation/requestAnimationFrame/setInterval/setTimeout/Date.now 驱动。',
    '4. 只用 Canvas 2D；不使用外部视频/音频素材或网络；除自动注入的 VideoMotion 外，不依赖 WebGL 或外部 JS 库；图片/字体必须 data URI 或允许 CORS 的 https。',
    `5. 定义 window.__video = { duration: ${cfg.duration}, fps: ${cfg.fps}, width: ${cfg.width}, height: ${cfg.height}, scenes, renderFrame }；并给 scenes 填好 shot。`,
    '6. 字幕烧录在底部约 12% 安全区，左右各留 6%，1080p 字号不小于 42px；字幕与口播逐句一致，出现时间等于该 scene.start；不要播放器控件。',
    '7. 首帧不留白；最后保持收尾问句画面；不要抛错、死循环、alert/confirm/prompt，也不要访问父页面。',
    '',
    '【写脚本】',
    '像对人说话，短句口语；把卡点写成具体动作，每句都能画；结尾问句不替观众回答。',
    '成片和字幕里不出现 GitHub、仓库链接、联系方式、项目宣传或引流信息。',
    '',
    '交付前自检：前 3 秒有钩子吗？节奏拖或赶吗？每句的画面和镜头卡是不是只解释这一句？只回一个完整 HTML 文件，不要输出其他文字。',
  ];
  els.prompt.value = lines.join('\n');
  els.copyHint.textContent = '';
  updateVersionFingerprint();
  scheduleWorkspaceSave();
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
    { start: 0, end: 2, text: '打开文档，先擦一遍键盘。', visual: '左边是空白文档，右边一只开源轮廓的手拿着抹布，在键盘上平滑地来回擦；文档进度条停住。', shot: 'hook-open' },
    { start: 2, end: 4, text: '十分钟过去，杯子已经洗了。', visual: '墙上的时钟指针用缓动平滑走过十分钟，水槽里的杯子不断冒泡。', shot: 'timeline-step' },
    { start: 4, end: 6, text: '你以为自己在拖延。', visual: '待办清单全是空框，人靠在椅子里刷手机。', shot: 'person-action' },
    { start: 6, end: 8, text: '其实，是大脑在躲开开始。', visual: '大脑图标和“开始”按钮之间隔着一道栏杆，按钮够不到。', shot: 'metaphor-object' }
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
  setReviewEmpty('载入示例后点「渲染并导出 MP4」，体检结果会出现在这里。');
  updateVersionFingerprint();
  scheduleWorkspaceSave();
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
  updateTimelineButtons();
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
    els.storyboardMeta.textContent = '没有在 window.__video.scenes 里找到逐句分镜，无法核对「一句一个画面」和镜头卡。请把提示词里的「SHOTBOOK」要求再发 M4 一遍，让它补上 scenes 数组。';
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
    if (scene && scene.shot) {
      const shot = document.createElement('span');
      shot.className = 'scene-shot';
      const card = SHOT_CARDS.find((item) => item.id === scene.shot);
      shot.textContent = `镜头卡：${card ? `${card.name}（${card.id}）` : `${scene.shot}（不在镜头卡库）`}`;
      li.appendChild(shot);
    }
  });
}

let latestReview = null;

function countNarrationChars(text) {
  return String(text || '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').length;
}

function shotCardFor(id) {
  return SHOT_CARDS.find((card) => card.id === id) || null;
}

function shotLabel(id) {
  if (!id) return '未填 shot';
  const card = shotCardFor(id);
  return card ? `${card.name}（${card.id}）` : `${id}（不在镜头卡库）`;
}

function classifyHookType(text) {
  const value = String(text || '');
  if (/[?？]|为什么|怎么|凭什么|难道|是不是/.test(value)) return '提问 / 悬念';
  if (/你以为|其实|不是|而是|反而|却/.test(value)) return '反差 / 反转';
  if (/结果|最后|终于|竟然|发现/.test(value)) return '结果';
  return '具体场景 / 动作';
}

function normalizeReviewScenes(rawScenes, duration) {
  const scenes = [];
  rawScenes.forEach((scene, index) => {
    const start = Number(scene && scene.start);
    const end = Number(scene && scene.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
    const safeStart = Math.max(0, start);
    const safeEnd = Math.min(duration, end);
    if (safeEnd - safeStart < 0.05) return;
    scenes.push({
      originalIndex: index,
      start: safeStart,
      end: safeEnd,
      duration: safeEnd - safeStart,
      text: String((scene && scene.text) || '').trim(),
      visual: String((scene && scene.visual) || '').trim(),
      shot: String((scene && scene.shot) || '').trim(),
      chars: countNarrationChars(scene && scene.text),
      flags: [],
    });
  });
  return scenes.sort((a, b) => a.start - b.start);
}

function findAnticipatedVisualTerms(scene, nextScene) {
  if (!scene || !nextScene) return [];
  const current = compactText(scene.text);
  const visual = compactText(scene.visual);
  const next = compactText(nextScene.text);
  if (!current || !visual || !next) return [];
  const stopTerms = new Set([
    '一个', '什么', '这个', '那个', '没有', '可以', '已经', '自己', '我们', '你们', '他们',
    '这里', '那里', '然后', '但是', '因为', '所以', '如果', '开始', '一句', '第一', '第二',
    '最后', '里面', '上面', '下面', '左右', '中间', '右边', '左边', '两侧', '右侧', '左侧',
    '画面', '镜头', '这样', '那样', '时候', '现在', '之后', '之前', '出来', '起来', '下来',
    '一下', '一起', '不是', '只是', '还是', '就是', '真的', '可能', '需要', '应该', '直接',
    '进行', '使用', '出现', '看到', '一张', '一条', '一次', '一点', '两只', '一只',
  ]);
  const candidates = new Set();
  for (let len = 2; len <= 4; len++) {
    for (let i = 0; i + len <= visual.length; i++) {
      const term = visual.slice(i, i + len);
      if (!current.includes(term) && next.includes(term)) candidates.add(term);
    }
  }
  const ordered = [...candidates]
    .filter((term) => !stopTerms.has(term))
    .sort((a, b) => b.length - a.length);
  const picked = [];
  for (const term of ordered) {
    if (picked.some((existing) => existing.includes(term))) continue;
    picked.push(term);
    if (picked.length >= 3) break;
  }
  return picked;
}

function analyzeReview(rawScenes, duration) {
  const scenes = normalizeReviewScenes(rawScenes, duration);
  if (!scenes.length) return null;

  const timingFlags = [];
  if (rawScenes.length > scenes.length) {
    timingFlags.push(`有 ${rawScenes.length - scenes.length} 个场景的 start/end 无效`);
  }
  if (scenes[0].start > 0.2) timingFlags.push('第一个场景不是在 0 秒开始');
  let prevEnd = 0;
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    if (i > 0 && scene.start < prevEnd - 0.05) timingFlags.push('有场景时间重叠');
    if (i > 0 && scene.start - prevEnd > 0.15) timingFlags.push('有场景之间留了空洞');
    prevEnd = scene.end;
  }
  if (Math.abs(prevEnd - duration) > 0.5) {
    timingFlags.push(`scenes 结束于 ${prevEnd.toFixed(1)} 秒，与视频时长 ${duration} 秒不一致`);
  }

  const rhythmFlags = [...timingFlags];
  let totalChars = 0;
  let totalSceneDuration = 0;
  let longest = 0;
  scenes.forEach((scene) => {
    scene.rate = scene.chars / scene.duration;
    totalChars += scene.chars;
    totalSceneDuration += scene.duration;
    longest = Math.max(longest, scene.duration);
    if (scene.chars > 24) {
      const flag = `字数 ${scene.chars}，超过 24 字`;
      scene.flags.push(flag);
      rhythmFlags.push(flag);
    }
    if (scene.duration > 8) {
      const flag = `场景 ${scene.duration.toFixed(1)} 秒，超过 8 秒`;
      scene.flags.push(flag);
      rhythmFlags.push(flag);
    }
    if (scene.duration < 1) {
      const flag = `场景 ${scene.duration.toFixed(1)} 秒，不到 1 秒`;
      scene.flags.push(flag);
      rhythmFlags.push(flag);
    }
    if (scene.rate > 6.5) {
      const flag = `估算 ${scene.rate.toFixed(1)} 字/秒，偏赶`;
      scene.flags.push(flag);
      rhythmFlags.push(flag);
    } else if (scene.rate < 2.5) {
      const flag = `估算 ${scene.rate.toFixed(1)} 字/秒，偏拖`;
      scene.flags.push(flag);
      rhythmFlags.push(flag);
    }
  });
  const avgRate = totalSceneDuration > 0 ? totalChars / totalSceneDuration : 0;
  const rates = scenes.map((scene) => scene.rate);
  const rateMin = Math.min(...rates);
  const rateMax = Math.max(...rates);
  const rateVariance = rates.reduce((sum, rate) => sum + Math.pow(rate - avgRate, 2), 0) / rates.length;
  const rateCv = avgRate > 0 ? Math.sqrt(rateVariance) / avgRate : 0;
  if (scenes.length >= 5 && rateCv <= 0.015 && rateMax - rateMin <= 0.35) {
    rhythmFlags.push(
      `各句估算语速几乎一致（${rateMin.toFixed(2)}–${rateMax.toFixed(2)} 字/秒，波动 ${(rateCv * 100).toFixed(1)}%），可能是按字数机械配时；没有真实配音，需人工确认停顿和重音`,
    );
  }

  const first = scenes[0];
  const hookType = classifyHookType(first.text);
  const hookFlags = [];
  if (first.duration > 4) hookFlags.push(`首镜 ${first.duration.toFixed(1)} 秒，超过 4 秒`);
  if (first.chars > 24) hookFlags.push(`首句 ${first.chars} 字，超过 24 字`);
  if (!first.visual) hookFlags.push('首镜没有写 visual 画面');
  if (!first.shot) hookFlags.push('首镜没有填 shot 镜头卡');
  else if (first.shot !== 'hook-open') hookFlags.push('首镜没有用 hook-open 开场钩子卡');
  if (/^(大家好|今天|我们|在这|随着|近年来|最近)/.test(first.text)) {
    hookFlags.push('首句可能像背景/寒暄，钩子不立刻');
  }
  first.flags.unshift(...hookFlags.map((flag) => `钩子：${flag}`));

  const mappingFlags = [];
  const shotCounts = new Map();
  const unknownShots = new Set();
  const visualSeen = new Map();
  let missingShot = 0;
  let unknownShot = 0;
  let missingVisual = 0;
  let duplicateVisualCount = 0;
  scenes.forEach((scene, index) => {
    if (!scene.shot) {
      missingShot += 1;
      scene.flags.push('缺 shot 镜头卡');
    } else if (!shotCardFor(scene.shot)) {
      unknownShot += 1;
      unknownShots.add(scene.shot);
      scene.flags.push(`未知镜头卡 ${scene.shot}`);
    } else {
      shotCounts.set(scene.shot, (shotCounts.get(scene.shot) || 0) + 1);
    }
    if (!scene.visual) {
      missingVisual += 1;
      scene.flags.push('缺 visual 画面描述');
    } else if (visualSeen.has(scene.visual)) {
      duplicateVisualCount += 1;
      scene.flags.push(`visual 与第 ${visualSeen.get(scene.visual) + 1} 句重复`);
    } else {
      visualSeen.set(scene.visual, index);
    }
  });
  const anticipatedFlags = [];
  for (let i = 0; i < scenes.length - 1; i++) {
    const terms = findAnticipatedVisualTerms(scenes[i], scenes[i + 1]);
    if (!terms.length) continue;
    const termText = terms.map((term) => `「${term}」`).join('');
    scenes[i].flags.push(`疑似提前带出下一句概念（visual：${termText}）`);
    mappingFlags.push(`第 ${i + 1} 句 visual 里出现下一句台词词${termText}，疑似提前带出下一句概念，需看片确认`);
    anticipatedFlags.push({ index: i + 1, terms });
  }
  if (missingShot) mappingFlags.push(`有 ${missingShot} 个场景没有填 shot`);
  if (unknownShot) mappingFlags.push(`有 ${unknownShot} 个场景用了未知镜头卡：${[...unknownShots].join('、')}`);
  if (missingVisual) mappingFlags.push(`有 ${missingVisual} 个场景没有写 visual`);
  if (duplicateVisualCount) mappingFlags.push(`有 ${duplicateVisualCount} 个场景的 visual 描述重复`);
  const uniqueShots = shotCounts.size;
  if (scenes.length >= 3 && uniqueShots <= 1) mappingFlags.push('全片只用了一张镜头卡');
  let topShot = '';
  let topShotCount = 0;
  shotCounts.forEach((count, id) => {
    if (count > topShotCount) {
      topShot = id;
      topShotCount = count;
    }
  });
  if (scenes.length >= 4 && topShotCount > scenes.length * 0.6) {
    mappingFlags.push(`镜头卡“${topShot}”占了 ${topShotCount}/${scenes.length} 句，镜头有点单调`);
  }
  const contactOrLinkPattern = /github\.com|https?:\/\/|www\.|微信|vx|QQ|电话|邮箱|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b1[3-9]\d{9}\b/i;
  const linkScenes = [];
  scenes.forEach((scene, index) => {
    if (contactOrLinkPattern.test(scene.text)) linkScenes.push(index + 1);
  });
  if (linkScenes.length) {
    mappingFlags.push(`字幕里出现外链、联系方式或引流词（第 ${linkScenes.join('、')} 句）`);
  }

  const avgScene = totalSceneDuration / scenes.length;
  const targetMin = Math.round(duration * 4);
  const targetMax = Math.round(duration * 4.5);
  const shotSummary = shotCounts.size
    ? [...shotCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => `${shotCardFor(id) ? shotCardFor(id).name : id}（${id}）×${count}`)
      .join('、')
    : '未使用镜头卡';

  const hook = {
    type: hookType,
    chars: first.chars,
    lines: [
      `首句：${first.text || '（没有 text）'}`,
      `首镜：${first.start.toFixed(1)}–${first.end.toFixed(1)} 秒 · ${shotLabel(first.shot)}`,
      `画面：${first.visual || '（没有 visual）'}`,
      `钩子形式：${hookType}`,
    ],
    flags: hookFlags,
    chips: [`首句 ${first.chars} 字`, `首镜 ${first.duration.toFixed(1)} 秒`],
    note: '机器只能检查形式；首镜抓不抓人，最后要看片或评审。',
  };

  const rhythm = {
    lines: [
      `全片约 ${totalChars} 字；按 4–4.5 字/秒目标 ${targetMin}–${targetMax} 字。`,
      `场景 ${scenes.length} 个；平均每镜 ${avgScene.toFixed(1)} 秒；平均估算 ${avgRate.toFixed(1)} 字/秒；最长 ${longest.toFixed(1)} 秒。`,
      `各句估算语速 ${rateMin.toFixed(2)}–${rateMax.toFixed(2)} 字/秒；波动 ${(rateCv * 100).toFixed(1)}%。`,
    ],
    flags: rhythmFlags,
    chips: [`场景 ${scenes.length}`, `平均 ${avgRate.toFixed(1)} 字/秒`, `最长 ${longest.toFixed(1)} 秒`, `语速差 ${(rateMax - rateMin).toFixed(2)}`],
    note: '没有真实配音，节奏按字幕字数 ÷ scene 时长估算；真实语速、停顿和重音要听成片。句速完全均匀时只作为提醒，不等于自动判错。',
  };

  const mapping = {
    lines: [
      `镜头卡：${shotSummary}`,
      `缺 shot ${missingShot} 个 / 未知 shot ${unknownShot} 个 / 缺 visual ${missingVisual} 个 / 重复 visual ${duplicateVisualCount} 个。`,
      ...(anticipatedFlags.length
        ? [`visual 与下一句台词出现重词 ${anticipatedFlags.length} 句，疑似提前带出下一句，需看片确认（${anticipatedFlags.map((item) => `第 ${item.index} 句`).join('、')}）。`]
        : []),
    ],
    flags: mappingFlags,
    chips: [`镜头卡 ${uniqueShots} 种`, `重复画面 ${duplicateVisualCount}`, ...(anticipatedFlags.length ? [`疑似提前 ${anticipatedFlags.length} 句`] : [])],
    note: '自动只检查结构、镜头卡使用和 visual 与下一句台词的重词；每句画面是否真的解释这句，需要看片或评审。',
  };

  const reportLines = [
    '单条片体检',
    `时长 ${duration.toFixed(2)} 秒；场景 ${scenes.length} 个。`,
    '说明：这版没有真实配音，口播节奏按字幕字数 ÷ scene 时长估算；语义画面对应需要看片/评审。',
    '',
    '【1. 钩子（前 3 秒）】',
    ...hook.lines,
    `自动提醒：${hook.flags.length ? hook.flags.join('；') : '无'}`,
    '说明：机器只检查形式；首镜抓不抓人需看片/评审判定。',
    '',
    '【2. 口播节奏（估算）】',
    ...rhythm.lines,
    `自动提醒：${rhythm.flags.length ? rhythm.flags.join('；') : '无'}`,
    '说明：未接真实配音，只是估算；真实语速、停顿和重音要听成片。',
    '',
    '【3. 画面对应】',
    ...mapping.lines,
    `自动提醒：${mapping.flags.length ? mapping.flags.join('；') : '无'}`,
    '说明：自动只检查结构、镜头卡使用和 visual 与下一句台词的重词；每句画面是否真的解释这句，需要看片或评审。',
    '',
    '【逐句】',
    ...scenes.map((scene, index) => {
      const parts = [
        `${index + 1}. ${scene.start.toFixed(1)}–${scene.end.toFixed(1)} 秒｜${scene.rate.toFixed(1)} 字/秒｜${shotLabel(scene.shot)}｜${scene.text || '（没有 text）'}`,
        `   画面：${scene.visual || '（没有 visual）'}`,
      ];
      if (scene.flags.length) parts.push(`   提醒：${scene.flags.join('；')}`);
      return parts.join('\n');
    }),
    '',
    '【给 M4 的返修要求】',
    '请优先修掉上面的自动提醒，不要改变六段结构、总时长和风格模板。前 3 秒必须有一个钩子；每一句的画面和镜头卡只能解释这一句。只返回一个完整 HTML。',
  ];

  return {
    duration,
    scenes,
    hook,
    rhythm,
    mapping,
    report: reportLines.join('\n'),
  };
}

function setReviewEmpty(text) {
  latestReview = null;
  els.reviewEmpty.textContent = text;
  els.reviewEmpty.hidden = false;
  els.reviewContent.hidden = true;
  els.reviewHook.textContent = '';
  els.reviewRhythm.textContent = '';
  els.reviewMapping.textContent = '';
  els.reviewScenes.textContent = '';
  els.copyReviewHint.textContent = '';
}

function fillReviewGate(container, title, gate) {
  container.textContent = '';
  container.className = 'review-gate' + (gate.flags.length ? ' warn' : '');
  const heading = document.createElement('h3');
  heading.appendChild(document.createTextNode(title));
  const status = document.createElement('span');
  status.className = 'review-status ' + (gate.flags.length ? 'warn' : 'ok');
  status.textContent = gate.flags.length ? '需关注' : (gate.passLabel || '通过');
  heading.appendChild(status);
  container.appendChild(heading);
  gate.lines.forEach((line) => {
    const p = document.createElement('p');
    p.textContent = line;
    container.appendChild(p);
  });
  if (gate.chips && gate.chips.length) {
    const metrics = document.createElement('div');
    metrics.className = 'review-metrics';
    gate.chips.forEach((text) => {
      const chip = document.createElement('span');
      chip.className = 'review-chip';
      chip.textContent = text;
      metrics.appendChild(chip);
    });
    container.appendChild(metrics);
  }
  if (gate.flags.length) {
    const list = document.createElement('ul');
    list.className = 'review-flags';
    gate.flags.forEach((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    });
    container.appendChild(list);
  }
  const note = document.createElement('p');
  note.className = 'review-note';
  note.textContent = gate.note;
  container.appendChild(note);
}

function renderReviewScenes(scenes) {
  els.reviewScenes.textContent = '';
  scenes.forEach((scene, index) => {
    const row = document.createElement('div');
    row.className = 'review-scene';
    const head = document.createElement('div');
    head.className = 'review-scene-head';
    const time = document.createElement('span');
    time.className = 'review-scene-time';
    time.textContent = `${scene.start.toFixed(1)}–${scene.end.toFixed(1)}s`;
    const rate = document.createElement('span');
    rate.className = 'review-scene-rate';
    rate.textContent = `${scene.rate.toFixed(1)} 字/秒`;
    const shot = document.createElement('span');
    shot.className = 'review-chip';
    shot.textContent = shotLabel(scene.shot);
    head.append(time, rate, shot);
    const text = document.createElement('div');
    text.className = 'review-scene-text';
    text.textContent = `${index + 1}. ${scene.text || '（没有 text）'}`;
    const visual = document.createElement('div');
    visual.className = 'review-scene-visual';
    visual.textContent = `画面：${scene.visual || '（没有 visual）'}`;
    row.append(head, text, visual);
    if (scene.flags.length) {
      const flags = document.createElement('div');
      flags.className = 'review-scene-flags';
      flags.textContent = `提醒：${scene.flags.join('；')}`;
      row.appendChild(flags);
    }
    els.reviewScenes.appendChild(row);
  });
}

function renderReviewAnalysis(analysis) {
  latestReview = analysis;
  els.reviewEmpty.hidden = true;
  els.reviewContent.hidden = false;
  els.copyReviewHint.textContent = '';
  analysis.hook.passLabel = '形式通过';
  analysis.rhythm.passLabel = '按场景估算通过';
  analysis.mapping.passLabel = '结构通过';

  fillReviewGate(els.reviewHook, '1. 钩子（前 3 秒）', analysis.hook);
  fillReviewGate(els.reviewRhythm, '2. 口播节奏（估算）', analysis.rhythm);
  fillReviewGate(els.reviewMapping, '3. 画面对应', analysis.mapping);
  renderReviewScenes(analysis.scenes);
}

function showReview(win, duration) {
  let video = null;
  try {
    video = win.__video;
  } catch (err) {
    video = null;
  }
  const rawScenes = video && Array.isArray(video.scenes) ? video.scenes : null;
  if (!rawScenes || !rawScenes.length) {
    setReviewEmpty('代码里没有找到 window.__video.scenes：先让 M4 按 SHOTBOOK 契约补上逐句分镜、visual 和 shot，再重新渲染。');
    return;
  }
  const analysis = analyzeReview(rawScenes, duration);
  if (!analysis) {
    setReviewEmpty('scenes 存在，但 start/end 都无效，无法生成体检。检查代码里的场景时间。');
    return;
  }
  renderReviewAnalysis(analysis);
}

async function copyReviewReport() {
  if (!latestReview) {
    els.copyReviewHint.textContent = '先渲染一条视频，才有体检报告。';
    return;
  }
  const text = latestReview.report;
  try {
    await navigator.clipboard.writeText(text);
    els.copyReviewHint.textContent = '已复制，可以直接发给 M4 返修';
  } catch (err) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      els.copyReviewHint.textContent = ok ? '已复制，可以直接发给 M4 返修' : '复制失败，请手动复制';
    } catch (copyErr) {
      els.copyReviewHint.textContent = '复制失败，请手动复制';
    }
  }
  setTimeout(() => { els.copyReviewHint.textContent = ''; }, 2200);
}


function hashString(value) {
  const text = String(value == null ? '' : value);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function withTimeout(value, ms, message) {
  let timer;
  return Promise.race([
    Promise.resolve(value),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

function currentVersionInfo() {
  const promptHash = hashString(els.prompt.value);
  const codeHash = hashString(els.code.value);
  const styleId = selectedStyleId;
  const fingerprint = hashString([promptHash, codeHash, styleId, SHOT_CARD_LIBRARY_VERSION].join('|'));
  return {
    promptHash,
    codeHash,
    styleId,
    shotLibraryVersion: SHOT_CARD_LIBRARY_VERSION,
    fingerprint,
  };
}

function updateVersionFingerprint() {
  if (!els.versionFingerprint) return;
  els.versionFingerprint.textContent = currentVersionInfo().fingerprint;
}

function codecDisplayName(chosen) {
  if (!chosen) return 'unknown';
  if (String(chosen.codec || '').startsWith('avc1.')) return 'H.264';
  if (String(chosen.codec || '').startsWith('vp09')) return 'VP9';
  if (String(chosen.codec || '').startsWith('av01')) return 'AV1';
  return String(chosen.muxer || chosen.codec || 'unknown').toUpperCase();
}

function makeReceiptCheck(id, label, status, detail) {
  return { id, label, status, detail: String(detail || '') };
}

function receiptOverall(checks) {
  if (checks.some((check) => check.status === 'fail')) return 'fail';
  if (checks.some((check) => check.status === 'warn')) return 'warn';
  return 'pass';
}

function setReceiptEmpty(text) {
  latestReceipt = null;
  els.receiptEmpty.textContent = text;
  els.receiptEmpty.hidden = false;
  els.receiptContent.hidden = true;
  els.receiptSummary.textContent = '';
  els.receiptChecks.textContent = '';
  els.copyReceiptHint.textContent = '';
}

function receiptTimeLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '';
  return date.toLocaleString('zh-CN', { hour12: false });
}

function renderReceipt(receipt) {
  if (!receipt || !Array.isArray(receipt.checks)) {
    setReceiptEmpty('还没有成片回执。先渲染一条视频。');
    return;
  }
  latestReceipt = receipt;
  els.receiptEmpty.hidden = true;
  els.receiptContent.hidden = false;
  els.receiptSummary.textContent = '';
  els.receiptChecks.textContent = '';
  els.copyReceiptHint.textContent = '';

  const meta = receipt.meta || {};
  const summary = document.createElement('div');
  const head = document.createElement('div');
  head.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const title = document.createElement('strong');
  title.textContent = `${receipt.label || (receipt.kind === 'timeline' ? '时间轴导出' : '代码渲染')}硬校验回执`;
  const badge = document.createElement('span');
  badge.className = 'receipt-status ' + receipt.overall;
  badge.textContent = receipt.overall === 'pass' ? '通过' : (receipt.overall === 'warn' ? '需关注' : '未通过');
  head.append(title, badge);
  summary.appendChild(head);
  const addLine = (text) => {
    const p = document.createElement('div');
    p.textContent = text;
    summary.appendChild(p);
  };
  addLine(`时间：${receiptTimeLabel(receipt.createdAt)}`);
  if (meta.versionFingerprint) addLine(`版本指纹：${meta.versionFingerprint}`);
  const specs = [];
  if (Number.isFinite(meta.duration)) specs.push(`${Number(meta.duration).toFixed(2)} 秒`);
  if (meta.width && meta.height) specs.push(`${meta.width}×${meta.height}`);
  if (meta.fps) specs.push(`${meta.fps}fps`);
  if (Number.isFinite(meta.frameCount)) specs.push(`${meta.frameCount} 帧`);
  if (meta.codec) specs.push(meta.codec);
  if (Number.isFinite(meta.fileSizeMB)) specs.push(`${Number(meta.fileSizeMB).toFixed(2)} MB`);
  if (specs.length) addLine(`成片：${specs.join(' · ')}`);
  if (meta.targetDuration && Number.isFinite(meta.duration)) {
    addLine(`目标时长：${Number(meta.targetDuration).toFixed(2)} 秒`);
  }
  els.receiptSummary.appendChild(summary);

  receipt.checks.forEach((check) => {
    const row = document.createElement('div');
    row.className = 'receipt-row';
    const status = document.createElement('span');
    status.className = 'receipt-status ' + check.status;
    status.textContent = check.status === 'pass' ? '通过' : (check.status === 'warn' ? '注意' : '未通过');
    const body = document.createElement('div');
    const label = document.createElement('div');
    label.className = 'receipt-label';
    label.textContent = check.label;
    const detail = document.createElement('div');
    detail.className = 'receipt-detail';
    detail.textContent = check.detail || '—';
    body.append(label, detail);
    row.append(status, body);
    els.receiptChecks.appendChild(row);
  });
  els.receiptContent.hidden = false;
}

function buildReceiptText(receipt) {
  if (!receipt) return '';
  const meta = receipt.meta || {};
  const lines = [
    `${receipt.label || '成片'}硬校验回执`,
    `时间：${receiptTimeLabel(receipt.createdAt)}`,
    `总评：${receipt.overall === 'pass' ? '通过' : (receipt.overall === 'warn' ? '需关注' : '未通过')}`,
  ];
  if (meta.versionFingerprint) lines.push(`版本指纹：${meta.versionFingerprint}`);
  const specs = [];
  if (Number.isFinite(meta.duration)) specs.push(`${Number(meta.duration).toFixed(2)} 秒`);
  if (meta.width && meta.height) specs.push(`${meta.width}×${meta.height}`);
  if (meta.fps) specs.push(`${meta.fps}fps`);
  if (Number.isFinite(meta.frameCount)) specs.push(`${meta.frameCount} 帧`);
  if (meta.codec) specs.push(meta.codec);
  if (Number.isFinite(meta.fileSizeMB)) specs.push(`${Number(meta.fileSizeMB).toFixed(2)} MB`);
  if (specs.length) lines.push(`成片：${specs.join(' · ')}`);
  if (meta.targetDuration && Number.isFinite(meta.duration)) lines.push(`目标时长：${Number(meta.targetDuration).toFixed(2)} 秒`);
  lines.push('');
  receipt.checks.forEach((check) => {
    lines.push(`${check.status === 'pass' ? '[通过]' : (check.status === 'warn' ? '[注意]' : '[未通过]')} ${check.label}：${check.detail || '—'}`);
  });
  lines.push('');
  lines.push('自动校验只覆盖技术项，不代表内容/审美通过。');
  return lines.join('\n');
}

async function copyReceiptText() {
  if (!latestReceipt) {
    els.copyReceiptHint.textContent = '先渲染一条视频，才有回执。';
    return;
  }
  const text = buildReceiptText(latestReceipt);
  try {
    await navigator.clipboard.writeText(text);
    els.copyReceiptHint.textContent = '已复制';
  } catch (err) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      els.copyReceiptHint.textContent = ok ? '已复制' : '复制失败，请手动复制';
    } catch (copyErr) {
      els.copyReceiptHint.textContent = '复制失败，请手动复制';
    }
  }
  setTimeout(() => { els.copyReceiptHint.textContent = ''; }, 2200);
}

function analyzeSceneCoverage(rawScenes, duration) {
  const scenes = Array.isArray(rawScenes) ? rawScenes : [];
  const valid = [];
  let invalid = 0;
  scenes.forEach((scene) => {
    const start = Number(scene && scene.start);
    const end = Number(scene && scene.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      invalid += 1;
      return;
    }
    valid.push({ start, end });
  });
  valid.sort((a, b) => a.start - b.start);
  const gaps = [];
  const overlaps = [];
  if (!valid.length) {
    return { count: scenes.length, validCount: 0, invalid, gaps, overlaps, firstStart: null, lastEnd: null, closed: false };
  }
  if (valid[0].start > 0.15) gaps.push({ start: 0, end: valid[0].start });
  for (let i = 1; i < valid.length; i++) {
    const prev = valid[i - 1];
    const cur = valid[i];
    if (cur.start < prev.end - 0.05) overlaps.push({ start: cur.start, end: Math.min(prev.end, cur.end) });
    else if (cur.start > prev.end + 0.15) gaps.push({ start: prev.end, end: cur.start });
  }
  const lastEnd = valid[valid.length - 1].end;
  if (lastEnd < duration - 0.15) gaps.push({ start: lastEnd, end: duration });
  if (lastEnd > duration + 0.15) overlaps.push({ start: duration, end: lastEnd });
  const closed = Math.abs(valid[0].start) <= 0.15 && Math.abs(lastEnd - duration) <= 0.15;
  return { count: scenes.length, validCount: valid.length, invalid, gaps, overlaps, firstStart: valid[0].start, lastEnd, closed };
}

function transformRectWithMatrix(matrix, left, top, right, bottom) {
  if (!matrix) return { left, top, right, bottom };
  const points = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  points.forEach(([x, y]) => {
    const tx = matrix.a * x + matrix.c * y + matrix.e;
    const ty = matrix.b * x + matrix.d * y + matrix.f;
    minX = Math.min(minX, tx);
    minY = Math.min(minY, ty);
    maxX = Math.max(maxX, tx);
    maxY = Math.max(maxY, ty);
  });
  return { left: minX, top: minY, right: maxX, bottom: maxY };
}

function compactText(value) {
  return String(value || '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').toLowerCase();
}

async function probeCodeSubtitleBounds(win, scenes, duration, fps, stageCanvas) {
  if (!win || !win.CanvasRenderingContext2D || !win.CanvasRenderingContext2D.prototype) {
    return { status: 'warn', detail: '无法检查：找不到 CanvasRenderingContext2D。' };
  }
  if (!scenes || !scenes.length) {
    return { status: 'warn', detail: '没有 scenes，无法抽查字幕。' };
  }
  const proto = win.CanvasRenderingContext2D.prototype;
  const originalFillText = proto.fillText;
  if (typeof originalFillText !== 'function') {
    return { status: 'warn', detail: '无法检查：fillText 不可用。' };
  }
  const width = Number(stageCanvas && stageCanvas.width) || 0;
  const height = Number(stageCanvas && stageCanvas.height) || 0;
  if (!width || !height) return { status: 'warn', detail: '无法检查：画布尺寸为 0。' };

  const records = [];
  let currentScene = null;
  let runtimeError = null;
  proto.fillText = function patchedFillText(text, x, y, maxWidth) {
    try {
      if (this.canvas === stageCanvas) {
        const value = String(text == null ? '' : text);
        if (value.trim() && currentScene) {
          const fontMatch = String(this.font || '').match(/([0-9]+(?:\.[0-9]+)?)px/);
          const fontPx = fontMatch ? Number(fontMatch[1]) : 16;
          const metrics = this.measureText(value);
          let textWidth = Number(metrics.width) || 0;
          if (maxWidth && textWidth > maxWidth) textWidth = maxWidth;
          const align = this.textAlign;
          let left = x;
          if (align === 'center') left = x - textWidth / 2;
          else if (align === 'right' || align === 'end') left = x - textWidth;
          let top = y - fontPx * 0.8;
          if (this.textBaseline === 'top' || this.textBaseline === 'hanging') top = y;
          else if (this.textBaseline === 'middle') top = y - fontPx * 0.5;
          else if (this.textBaseline === 'bottom' || this.textBaseline === 'ideographic') top = y - fontPx;
          let box = { left, top, right: left + textWidth, bottom: top + fontPx * 1.2 };
          if (typeof this.getTransform === 'function') {
            box = transformRectWithMatrix(this.getTransform(), box.left, box.top, box.right, box.bottom);
          }
          const normalized = compactText(value);
          records.push({
            sceneIndex: currentScene.index,
            sceneTextNorm: currentScene.textNorm,
            text: value,
            normalized,
            left: box.left,
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            isBottom: box.top > height * 0.55,
            matched: normalized.length > 0 && currentScene.textNorm.includes(normalized),
          });
        }
      }
    } catch (err) {
      // 探针记录失败不影响原绘制
    }
    return originalFillText.apply(this, arguments);
  };

  try {
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const textNorm = compactText(scene.text);
      currentScene = { index: i, textNorm };
      const sampleTime = Math.min(Math.max(0, duration - 1 / Math.max(1, fps)), scene.start + Math.min(0.55, scene.duration / 2));
      await withTimeout(
        win.renderFrame(sampleTime),
        15000,
        `第 ${i + 1} 句字幕抽查时 renderFrame 超过 15 秒未返回。`,
      );
    }
  } catch (err) {
    runtimeError = err;
  } finally {
    proto.fillText = originalFillText;
  }

  const bottomRecords = records.filter((record) => record.isBottom);
  const sceneCountWithText = scenes.filter((scene) => compactText(scene.text).length > 0).length;
  const matchedScenes = new Set(bottomRecords.filter((record) => record.matched).map((record) => record.sceneIndex));
  const missingScenes = scenes
    .map((scene, index) => ({ scene, index }))
    .filter(({ scene, index }) => compactText(scene.text).length > 0 && !matchedScenes.has(index))
    .map(({ scene, index }) => `${index + 1}（${truncateLabel(scene.text, 12)}）`);
  const marginX = width * 0.05;
  const marginBottom = height * 0.015;
  const violations = [];
  bottomRecords.forEach((record) => {
    const reasons = [];
    if (record.left < marginX) reasons.push('左边距不足');
    if (record.right > width - marginX) reasons.push('右边距不足');
    if (record.bottom > height - marginBottom) reasons.push('底部越界');
    if (record.top < 0) reasons.push('顶部越界');
    if (reasons.length) {
      violations.push({
        sceneIndex: record.sceneIndex,
        text: truncateLabel(record.text, 18),
        reasons: reasons.join('、'),
      });
    }
  });

  if (runtimeError) {
    return { status: 'fail', detail: `字幕抽查时 renderFrame 抛错：${runtimeError.message || runtimeError}` };
  }
  if (!bottomRecords.length) {
    return {
      status: 'warn',
      detail: `抽样 ${scenes.length} 个场景；没有检测到 fillText 底部文本，无法验证字幕是否越界（可能用图片、描边或特殊绘制）。`,
    };
  }
  if (violations.length) {
    const examples = violations.slice(0, 3).map((item) => `第 ${item.sceneIndex + 1} 句「${item.text}」${item.reasons}`).join('；');
    return {
      status: 'fail',
      detail: `抽样 ${scenes.length} 场；底部文本 ${bottomRecords.length} 条；字幕匹配 ${matchedScenes.size}/${sceneCountWithText} 场；越界 ${violations.length} 条。例：${examples}。安全边距按左右 5%、底部 1.5% 计算。`,
    };
  }
  if (missingScenes.length) {
    return {
      status: 'warn',
      detail: `抽样 ${scenes.length} 场；底部文本 ${bottomRecords.length} 条，未发现越界；但有 ${missingScenes.length} 场没有匹配到字幕文本：${missingScenes.slice(0, 5).join('、')}。`,
    };
  }
  return {
    status: 'pass',
    detail: `抽样 ${scenes.length} 场；底部文本 ${bottomRecords.length} 条，字幕匹配 ${matchedScenes.size}/${sceneCountWithText} 场；未发现越界（fillText 自动抽查，安全边距左右 5%、底部 1.5%）。`,
  };
}

function sampleCanvasStats(canvas) {
  const sample = document.createElement('canvas');
  sample.width = 96;
  sample.height = 54;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, sample.width, sample.height);
  ctx.drawImage(canvas, 0, 0, sample.width, sample.height);
  const data = ctx.getImageData(0, 0, sample.width, sample.height).data;
  const luma = new Float32Array(sample.width * sample.height);
  let sum = 0;
  let sumSq = 0;
  let min = 255;
  let max = 0;
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    const value = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    luma[j] = value;
    sum += value;
    sumSq += value * value;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  const mean = sum / luma.length;
  const variance = Math.max(0, sumSq / luma.length - mean * mean);
  return { luma, mean, stddev: Math.sqrt(variance), range: max - min };
}

function lumaDifferenceRatio(a, b) {
  if (!a || !b || a.length !== b.length) return 1;
  let changed = 0;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > 12) changed += 1;
  }
  return changed / a.length;
}

async function checkCodeFirstLast(win, canvas, duration, fps) {
  const errors = [];
  let first = null;
  let last = null;
  try {
    await withTimeout(win.renderFrame(0), 15000, '首帧抽查时 renderFrame 超过 15 秒未返回。');
    first = sampleCanvasStats(canvas);
  } catch (err) {
    errors.push(`首帧：${err.message || err}`);
  }
  try {
    await withTimeout(
      win.renderFrame(Math.max(0, duration - 1 / Math.max(1, fps))),
      15000,
      '尾帧抽查时 renderFrame 超过 15 秒未返回。',
    );
    last = sampleCanvasStats(canvas);
  } catch (err) {
    errors.push(`尾帧：${err.message || err}`);
  }
  if (errors.length) {
    return { status: 'warn', detail: `无法完成像素检查：${errors.join('；')}` };
  }
  const firstBlank = first.stddev < 1.5 && first.range < 12;
  const lastBlank = last.stddev < 1.5 && last.range < 12;
  const sameRatio = lumaDifferenceRatio(first.luma, last.luma);
  const details = [`首帧${firstBlank ? '接近空白' : '有内容'}（亮度范围 ${first.range.toFixed(0)}，标准差 ${first.stddev.toFixed(1)}）`, `尾帧${lastBlank ? '接近空白' : '有内容'}（亮度范围 ${last.range.toFixed(0)}，标准差 ${last.stddev.toFixed(1)}）`, `首尾差异 ${(sameRatio * 100).toFixed(1)}%`];
  if (firstBlank || lastBlank) {
    return { status: 'fail', detail: details.join('；') + '；首帧或尾帧几乎为空。' };
  }
  if (sameRatio < 0.005) {
    return { status: 'warn', detail: details.join('；') + '；首尾帧几乎相同，可能动画没有覆盖到最后一帧。' };
  }
  return { status: 'pass', detail: details.join('；') + '。' };
}

async function validateCodeOutput({ win, canvas, cfg, duration, rawScenes, totalFrames, chosen, blobSize }) {
  const checks = [];
  const version = currentVersionInfo();
  let meta = {};
  try {
    meta = win.__video || {};
  } catch (err) {
    meta = {};
  }
  const coverage = analyzeSceneCoverage(rawScenes, duration);
  const targetDuration = cfg.duration;
  const outputDuration = totalFrames / cfg.fps;
  const canvasOk = canvas.width === cfg.width && canvas.height === cfg.height;
  const metaWidth = Number(meta.width);
  const metaHeight = Number(meta.height);
  const metaFps = Number(meta.fps);
  const metaOk = Number.isFinite(metaWidth) && Number.isFinite(metaHeight) && Number.isFinite(metaFps);
  const formatMismatch = metaOk && (metaWidth !== cfg.width || metaHeight !== cfg.height || metaFps !== cfg.fps);
  const targetMismatch = Math.abs(targetDuration - duration) > 0.5;
  const closureOk = coverage.closed && Math.abs(outputDuration - duration) <= 0.05;

  let durationDetail = `目标 ${targetDuration} 秒；代码声明 ${duration.toFixed(2)} 秒；输出 ${totalFrames} 帧 = ${outputDuration.toFixed(2)} 秒；scenes ${coverage.firstStart === null ? '无' : coverage.firstStart.toFixed(2)} → ${coverage.lastEnd === null ? '无' : coverage.lastEnd.toFixed(2)} 秒`;
  let durationStatus = closureOk ? (targetMismatch ? 'warn' : 'pass') : 'fail';
  if (!coverage.validCount) {
    durationStatus = 'fail';
    durationDetail += '；没有有效 scenes，无法确认闭合。';
  } else if (!closureOk) {
    durationDetail += '；时间范围没有闭合到声明时长。';
  } else if (targetMismatch) {
    durationDetail += '；代码时长与页面目标不一致，已按代码时长渲染。';
  }
  checks.push(makeReceiptCheck('duration', '时长闭合', durationStatus, durationDetail));

  let formatStatus = 'pass';
  let formatDetail = `画布 ${canvas.width}×${canvas.height}；目标 ${cfg.width}×${cfg.height}@${cfg.fps}fps；输出 ${cfg.width}×${cfg.height}@${cfg.fps}fps · ${codecDisplayName(chosen)}`;
  if (!canvasOk) {
    formatStatus = 'fail';
    formatDetail += '；画布分辨率与目标不一致。';
  } else if (!metaOk) {
    formatStatus = 'warn';
    formatDetail += '；代码没有声明完整的 __video.width/height/fps。';
  } else if (formatMismatch) {
    formatStatus = 'fail';
    formatDetail += `；代码声明 ${metaWidth}×${metaHeight}@${metaFps}fps，与目标不一致。`;
  } else {
    formatDetail += `；代码声明 ${metaWidth}×${metaHeight}@${metaFps}fps`;
  }
  checks.push(makeReceiptCheck('format', '帧率 / 分辨率', formatStatus, formatDetail));

  const gapText = coverage.gaps.length
    ? coverage.gaps.slice(0, 4).map((gap) => `${gap.start.toFixed(2)}–${gap.end.toFixed(2)}s`).join('、')
    : '无';
  const overlapText = coverage.overlaps.length
    ? coverage.overlaps.slice(0, 4).map((overlap) => `${overlap.start.toFixed(2)}–${overlap.end.toFixed(2)}s`).join('、')
    : '无';
  const coverageStatus = coverage.invalid || coverage.gaps.length || coverage.overlaps.length ? 'fail' : 'pass';
  checks.push(makeReceiptCheck('scenes', '场景无重叠 / 空洞', coverageStatus, `有效场景 ${coverage.validCount}/${coverage.count}；无效 ${coverage.invalid}；空洞 ${coverage.gaps.length}（${gapText}）；重叠 ${coverage.overlaps.length}（${overlapText}）。`));

  let subtitleCheck;
  try {
    const scenes = normalizeReviewScenes(rawScenes, duration);
    subtitleCheck = await probeCodeSubtitleBounds(win, scenes, duration, cfg.fps, canvas);
  } catch (err) {
    subtitleCheck = { status: 'warn', detail: `字幕抽查失败：${err.message || err}` };
  }
  checks.push(makeReceiptCheck('subtitle', '字幕不越界', subtitleCheck.status, subtitleCheck.detail));

  let firstLastCheck;
  try {
    firstLastCheck = await checkCodeFirstLast(win, canvas, duration, cfg.fps);
  } catch (err) {
    firstLastCheck = { status: 'warn', detail: `首尾帧抽查失败：${err.message || err}` };
  }
  checks.push(makeReceiptCheck('first_last', '首尾帧', firstLastCheck.status, firstLastCheck.detail));

  checks.push(makeReceiptCheck('runtime', 'HTML 运行', 'pass', '原渲染完成；代码加载和 renderFrame 逐帧渲染未抛出异常。'));

  const overall = receiptOverall(checks);
  return {
    kind: 'code',
    label: '代码渲染',
    createdAt: new Date().toISOString(),
    overall,
    meta: {
      duration,
      targetDuration,
      width: cfg.width,
      height: cfg.height,
      fps: cfg.fps,
      frameCount: totalFrames,
      outputDuration,
      codec: codecDisplayName(chosen),
      fileSizeMB: blobSize / 1024 / 1024,
      versionFingerprint: version.fingerprint,
    },
    checks,
  };
}

function buildCodeReceiptFailure(error) {
  const check = makeReceiptCheck('runtime', 'HTML 运行', 'fail', `渲染失败，未生成成片回执：${error && error.message ? error.message : error}`);
  return {
    kind: 'code',
    label: '代码渲染',
    createdAt: new Date().toISOString(),
    overall: 'fail',
    meta: { versionFingerprint: currentVersionInfo().fingerprint },
    checks: [check],
  };
}

function analyzeTimelineCoverage() {
  const duration = timeline.duration;
  const intervals = [];
  const overlaps = [];
  let totalClips = 0;
  let invalidRefs = 0;
  let invalidTimes = 0;
  TIMELINE_TRACKS.forEach((trackDef) => {
    const clips = [...timeline.tracks[trackDef.id]]
      .filter((clip) => {
        if (!timelineAssetsById.has(clip.assetId)) invalidRefs += 1;
        return true;
      })
      .map((clip) => ({ ...clip }))
      .sort((a, b) => a.start - b.start);
    let previousEnd = -Infinity;
    clips.forEach((clip) => {
      totalClips += 1;
      if (!Number.isFinite(clip.start) || !Number.isFinite(clip.duration) || clip.start < 0 || clip.duration <= 0) {
        invalidTimes += 1;
        return;
      }
      if (clip.start < previousEnd - 0.05) overlaps.push({ track: trackDef.name, start: clip.start, end: Math.min(previousEnd, clip.start + clip.duration) });
      previousEnd = Math.max(previousEnd, clip.start + clip.duration);
      intervals.push([clip.start, clip.start + clip.duration]);
    });
  });
  intervals.sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let cursor = 0;
  intervals.forEach(([start, end]) => {
    if (start > cursor + 0.05) gaps.push({ start: cursor, end: start });
    cursor = Math.max(cursor, end);
  });
  if (cursor < duration - 0.05) gaps.push({ start: cursor, end: duration });
  return { totalClips, invalidRefs, invalidTimes, overlaps, gaps, duration };
}

async function checkTimelineFirstLast(duration, width, height, fps) {
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = width;
  probeCanvas.height = height;
  const ctx = probeCanvas.getContext('2d');
  let first = null;
  let last = null;
  try {
    await withTimeout(renderTimelineFrame(0, ctx, width, height), 20000, '时间轴首帧抽查超过 20 秒未返回。');
    first = sampleCanvasStats(probeCanvas);
    await withTimeout(
      renderTimelineFrame(Math.max(0, duration - 1 / Math.max(1, fps)), ctx, width, height),
      20000,
      '时间轴尾帧抽查超过 20 秒未返回。',
    );
    last = sampleCanvasStats(probeCanvas);
  } catch (err) {
    return { status: 'warn', detail: `无法对时间轴首尾帧做像素抽查：${err.message || err}` };
  }
  const firstBlank = first.stddev < 1.5 && first.range < 12;
  const lastBlank = last.stddev < 1.5 && last.range < 12;
  const sameRatio = lumaDifferenceRatio(first.luma, last.luma);
  const details = [`首帧${firstBlank ? '接近空白' : '有内容'}（亮度范围 ${first.range.toFixed(0)}，标准差 ${first.stddev.toFixed(1)}）`, `尾帧${lastBlank ? '接近空白' : '有内容'}（亮度范围 ${last.range.toFixed(0)}，标准差 ${last.stddev.toFixed(1)}）`, `首尾差异 ${(sameRatio * 100).toFixed(1)}%`];
  if (firstBlank || lastBlank) return { status: 'fail', detail: details.join('；') + '；首帧或尾帧几乎为空。' };
  if (sameRatio < 0.005) return { status: 'warn', detail: details.join('；') + '；首尾帧几乎相同。' };
  return { status: 'pass', detail: details.join('；') + '。' };
}

function aggregateTimelineSubtitleCheck() {
  const sourceIds = new Set();
  TIMELINE_TRACKS.forEach((trackDef) => {
    timeline.tracks[trackDef.id].forEach((clip) => {
      const asset = timelineAssetsById.get(clip.assetId);
      if (asset) sourceIds.add(asset.sourceId);
    });
  });
  if (!sourceIds.size) return { status: 'warn', detail: '时间轴里没有可识别的片源。' };
  let pass = 0;
  let warn = 0;
  let fail = 0;
  let missing = 0;
  const failures = [];
  sourceIds.forEach((sourceId) => {
    const source = timelineSources.get(sourceId);
    const receipt = source && source.receipt;
    const subtitleCheck = receipt && Array.isArray(receipt.checks)
      ? receipt.checks.find((check) => check.id === 'subtitle')
      : null;
    if (!subtitleCheck) {
      missing += 1;
      return;
    }
    if (subtitleCheck.status === 'pass') pass += 1;
    else if (subtitleCheck.status === 'warn') warn += 1;
    else {
      fail += 1;
      failures.push(sourceId);
    }
  });
  const detail = `片源 ${sourceIds.size} 个：字幕回执通过 ${pass}，注意 ${warn}，未通过 ${fail}，缺回执 ${missing}。${failures.length ? `未通过片源：${failures.join('、')}。` : ''}`;
  if (fail) return { status: 'fail', detail };
  if (warn || missing) return { status: 'warn', detail };
  return { status: 'pass', detail: detail + ' 这是对片源回执的汇总，不是对时间轴合成帧的逐帧 OCR。' };
}

async function validateTimelineOutput({ duration, width, height, fps, totalFrames, chosen, blobSize }) {
  const checks = [];
  const version = currentVersionInfo();
  const outputDuration = totalFrames / fps;
  const durationStatus = Math.abs(outputDuration - duration) <= 0.05 ? 'pass' : 'fail';
  checks.push(makeReceiptCheck('duration', '时长闭合', durationStatus, `时间轴总时长 ${duration.toFixed(2)} 秒；输出 ${totalFrames} 帧 = ${outputDuration.toFixed(2)} 秒。`));

  const formatStatus = width > 0 && height > 0 && fps > 0 ? 'pass' : 'fail';
  checks.push(makeReceiptCheck('format', '帧率 / 分辨率', formatStatus, `时间轴输出 ${width}×${height}@${fps}fps · ${codecDisplayName(chosen)}；${timeline.tracks.main.length + timeline.tracks.overlay.length} 个片段。`));

  const coverage = analyzeTimelineCoverage();
  let coverageStatus = 'pass';
  let coverageDetail = `片段 ${coverage.totalClips} 个；无效素材引用 ${coverage.invalidRefs}；无效时间 ${coverage.invalidTimes}；同轨重叠 ${coverage.overlaps.length}；全轨空洞 ${coverage.gaps.length}。`;
  if (coverage.invalidRefs || coverage.invalidTimes) coverageStatus = 'fail';
  else if (coverage.overlaps.length || coverage.gaps.length) coverageStatus = 'warn';
  if (coverage.gaps.length) {
    coverageDetail += ` 空洞示例：${coverage.gaps.slice(0, 3).map((gap) => `${gap.start.toFixed(2)}–${gap.end.toFixed(2)}s`).join('、')}。`;
  }
  if (coverage.overlaps.length) {
    coverageDetail += ` 重叠示例：${coverage.overlaps.slice(0, 3).map((item) => `${item.track} ${item.start.toFixed(2)}–${item.end.toFixed(2)}s`).join('、')}。`;
  }
  checks.push(makeReceiptCheck('scenes', '片段无重叠 / 空洞', coverageStatus, coverageDetail));

  const subtitleCheck = aggregateTimelineSubtitleCheck();
  checks.push(makeReceiptCheck('subtitle', '字幕不越界（片源回执）', subtitleCheck.status, subtitleCheck.detail));

  let firstLastCheck;
  try {
    firstLastCheck = await checkTimelineFirstLast(duration, width, height, fps);
  } catch (err) {
    firstLastCheck = { status: 'warn', detail: `首尾帧抽查失败：${err.message || err}` };
  }
  checks.push(makeReceiptCheck('first_last', '首尾帧', firstLastCheck.status, firstLastCheck.detail));

  checks.push(makeReceiptCheck('runtime', '时间轴运行', 'pass', '时间轴源素材已加载；逐帧合成和 MP4 编码未抛出异常。'));

  return {
    kind: 'timeline',
    label: '时间轴导出',
    createdAt: new Date().toISOString(),
    overall: receiptOverall(checks),
    meta: {
      duration,
      targetDuration: duration,
      width,
      height,
      fps,
      frameCount: totalFrames,
      outputDuration,
      codec: codecDisplayName(chosen),
      fileSizeMB: blobSize / 1024 / 1024,
      versionFingerprint: version.fingerprint,
    },
    checks,
  };
}

function buildTimelineReceiptFailure(error) {
  const check = makeReceiptCheck('runtime', '时间轴运行', 'fail', `时间轴导出失败，未生成成片回执：${error && error.message ? error.message : error}`);
  return {
    kind: 'timeline',
    label: '时间轴导出',
    createdAt: new Date().toISOString(),
    overall: 'fail',
    meta: { versionFingerprint: currentVersionInfo().fingerprint },
    checks: [check],
  };
}

function feedbackNumber(el) {
  const raw = String(el.value || '').trim();
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function todayLocalDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function currentShotSummary() {
  const scenes = latestReview && Array.isArray(latestReview.scenes)
    ? latestReview.scenes
    : (Array.isArray(latestScenes) ? latestScenes : []);
  const shots = scenes
    .map((scene) => (scene && scene.shot ? String(scene.shot).trim() : ''))
    .filter(Boolean);
  return shots.join(' → ');
}

function renderFeedbackRecords() {
  els.fbRecords.textContent = '';
  if (!feedbackRecords.length) {
    const empty = document.createElement('p');
    empty.className = 'feedback-empty';
    empty.textContent = '还没有发布记录。渲染一条片后，点「用当前片子预填」，发布后再回来记数据。';
    els.fbRecords.appendChild(empty);
    return;
  }
  feedbackRecords.forEach((record) => {
    const card = document.createElement('article');
    card.className = 'feedback-record';
    const head = document.createElement('div');
    head.className = 'feedback-record-head';
    const title = document.createElement('h3');
    title.textContent = record.topic || '（未填选题）';
    const date = document.createElement('span');
    date.className = 'hint';
    date.textContent = record.published || '';
    head.append(title, date);
    const versionLine = document.createElement('div');
    versionLine.className = 'feedback-record-meta';
    versionLine.textContent = `版本指纹：${record.versionFingerprint || '—'}${record.id ? ` · 记录 ID：${record.id}` : ''}`;
    card.append(head, versionLine);

    const addLine = (prefix, value) => {
      if (!value) return;
      const line = document.createElement('div');
      line.className = 'feedback-line';
      line.textContent = `${prefix}${value}`;
      card.appendChild(line);
    };
    addLine('钩子：', record.hook);
    addLine('镜头卡 / 版本：', record.shots);
    addLine('封面：', record.cover);
    if (record.platform) addLine('平台：', record.platform);

    const metrics = document.createElement('div');
    metrics.className = 'feedback-metrics';
    const addChip = (label, value, suffix = '') => {
      const chip = document.createElement('span');
      chip.className = 'feedback-chip';
      chip.textContent = `${label} ${value === null || value === undefined || value === '' ? '—' : value}${value === null || value === undefined || value === '' ? '' : suffix}`;
      metrics.appendChild(chip);
    };
    addChip('播放', record.views);
    addChip('完播', record.completion, '%');
    addChip('收藏', record.favorites);
    addChip('评论', record.comments);
    addChip('分享', record.shares);
    card.appendChild(metrics);

    addLine('评论疑问 / 观察：', record.questions);
    addLine('本版只改：', record.variable);
    addLine('下一版只改：', record.nextVariable);

    const actions = document.createElement('div');
    actions.className = 'feedback-record-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = '编辑';
    edit.addEventListener('click', () => editFeedbackRecord(record.id));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'danger';
    remove.textContent = '删除';
    remove.addEventListener('click', () => deleteFeedbackRecord(record.id));
    actions.append(edit, remove);
    card.appendChild(actions);
    els.fbRecords.appendChild(card);
  });
}

function resetFeedbackForm() {
  feedbackEditingId = null;
  feedbackVersionMeta = null;
  feedbackSourceId = null;
  els.fbId.value = '';
  [
    'fbTopic', 'fbHook', 'fbShots', 'fbVersion', 'fbCover', 'fbPlatform',
    'fbPublished', 'fbViews', 'fbCompletion', 'fbFavorites', 'fbComments',
    'fbShares', 'fbQuestions', 'fbVariable', 'fbNextVariable',
  ].forEach((key) => {
    if (els[key]) els[key].value = '';
  });
  els.fbStatus.textContent = '';
}

function prefillFeedbackFromCurrent() {
  const version = currentVersionInfo();
  els.fbTopic.value = els.topic.value || '';
  const scenes = latestReview && Array.isArray(latestReview.scenes)
    ? latestReview.scenes
    : (Array.isArray(latestScenes) ? latestScenes : []);
  const hook = scenes.length && scenes[0] ? (scenes[0].text || '') : '';
  els.fbHook.value = hook;
  const shotSequence = currentShotSummary();
  els.fbShots.value = shotSequence
    ? `镜头卡库 ${SHOT_CARD_LIBRARY_VERSION} · ${shotSequence}`
    : `镜头卡库 ${SHOT_CARD_LIBRARY_VERSION} · 尚未预填镜头卡`;
  els.fbVersion.value = version.fingerprint;
  feedbackVersionMeta = version;
  feedbackSourceId = latestSourceId;
  feedbackEditingId = null;
  els.fbId.value = '';
  if (!els.fbPublished.value) els.fbPublished.value = todayLocalDate();
  if (!els.fbVariable.value && feedbackRecords.length) {
    const latestRecord = feedbackRecords[0];
    if (latestRecord && latestRecord.nextVariable) els.fbVariable.value = latestRecord.nextVariable;
  }
  els.fbStatus.textContent = scenes.length
    ? '已用当前片子预填选题、钩子、镜头卡和版本指纹；发布后补上互动数据。'
    : '已预填选题和版本指纹；还没生成体检，所以钩子和镜头卡为空。';
}

function saveFeedbackRecord() {
  const topic = els.fbTopic.value.trim();
  if (!topic) {
    els.fbStatus.textContent = '先填选题，或者点「用当前片子预填」。';
    return;
  }
  const id = els.fbId.value || `fb-${Date.now().toString(36)}`;
  const existingIndex = feedbackRecords.findIndex((record) => record.id === id);
  const previous = existingIndex >= 0 ? feedbackRecords[existingIndex] : null;
  const now = new Date().toISOString();
  const version = feedbackVersionMeta || currentVersionInfo();
  const versionFingerprint = els.fbVersion.value.trim() || version.fingerprint;
  els.fbVersion.value = versionFingerprint;
  const record = {
    id,
    createdAt: previous ? previous.createdAt : now,
    updatedAt: now,
    topic,
    hook: els.fbHook.value.trim(),
    shots: els.fbShots.value.trim(),
    versionFingerprint,
    versionMeta: feedbackVersionMeta || (version.fingerprint === versionFingerprint ? version : null),
    sourceId: feedbackSourceId || latestSourceId || null,
    cover: els.fbCover.value.trim(),
    platform: els.fbPlatform.value.trim(),
    published: els.fbPublished.value || '',
    views: feedbackNumber(els.fbViews),
    completion: feedbackNumber(els.fbCompletion),
    favorites: feedbackNumber(els.fbFavorites),
    comments: feedbackNumber(els.fbComments),
    shares: feedbackNumber(els.fbShares),
    questions: els.fbQuestions.value.trim(),
    variable: els.fbVariable.value.trim(),
    nextVariable: els.fbNextVariable.value.trim(),
  };
  if (existingIndex >= 0) feedbackRecords.splice(existingIndex, 1, record);
  else feedbackRecords.unshift(record);
  feedbackEditingId = id;
  els.fbId.value = id;
  renderFeedbackRecords();
  els.fbStatus.textContent = existingIndex >= 0 ? '记录已更新。' : '记录已保存。';
  scheduleWorkspaceSave();
}

function editFeedbackRecord(id) {
  const record = feedbackRecords.find((item) => item.id === id);
  if (!record) return;
  feedbackEditingId = id;
  feedbackVersionMeta = record.versionMeta || null;
  feedbackSourceId = record.sourceId || null;
  els.fbId.value = id;
  els.fbTopic.value = record.topic || '';
  els.fbHook.value = record.hook || '';
  els.fbShots.value = record.shots || '';
  els.fbVersion.value = record.versionFingerprint || '';
  els.fbCover.value = record.cover || '';
  els.fbPlatform.value = record.platform || '';
  els.fbPublished.value = record.published || '';
  els.fbViews.value = record.views === null || record.views === undefined ? '' : String(record.views);
  els.fbCompletion.value = record.completion === null || record.completion === undefined ? '' : String(record.completion);
  els.fbFavorites.value = record.favorites === null || record.favorites === undefined ? '' : String(record.favorites);
  els.fbComments.value = record.comments === null || record.comments === undefined ? '' : String(record.comments);
  els.fbShares.value = record.shares === null || record.shares === undefined ? '' : String(record.shares);
  els.fbQuestions.value = record.questions || '';
  els.fbVariable.value = record.variable || '';
  els.fbNextVariable.value = record.nextVariable || '';
  els.fbStatus.textContent = '正在编辑已有记录。';
  els.feedbackCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteFeedbackRecord(id) {
  if (!window.confirm('删除这条发布记录？')) return;
  feedbackRecords = feedbackRecords.filter((record) => record.id !== id);
  if (feedbackEditingId === id) {
    resetFeedbackForm();
    els.fbStatus.textContent = '记录已删除。';
  }
  renderFeedbackRecords();
  scheduleWorkspaceSave();
}

function collectWorkspace() {
  const version = currentVersionInfo();
  return {
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    appVersion: APP_VERSION,
    savedAt: new Date().toISOString(),
    fields: {
      duration: els.duration.value,
      topic: els.topic.value,
      audience: els.audience.value,
      stuck: els.stuck.value,
      style: els.style.value,
      resolution: els.resolution.value,
      fps: els.fps.value,
    },
    selectedStyleId,
    prompt: els.prompt.value,
    code: els.code.value,
    version,
    latestScenes,
    latestReview,
    latestReceipt,
    latestSourceId,
    sources: [...timelineSources.values()].map((source) => ({ ...source })),
    assets: timelineAssets.map((asset) => ({
      id: asset.id,
      sourceId: asset.sourceId,
      kind: asset.kind,
      sceneIndex: asset.sceneIndex,
      name: asset.name,
      sourceIn: asset.sourceIn,
      duration: asset.duration,
      thumbnail: asset.thumbnail,
      size: asset.size,
      createdAt: asset.createdAt,
    })),
    timeline: {
      tracks: {
        main: timeline.tracks.main.map((clip) => ({ ...clip })),
        overlay: timeline.tracks.overlay.map((clip) => ({ ...clip })),
      },
      selectedClipId: timeline.selectedClipId,
      activeTrack: timeline.activeTrack,
      playhead: timeline.playhead,
      duration: timeline.duration,
      project: { ...timeline.project },
      projectSet: timeline.projectSet,
    },
    counters: {
      source: timelineSourceCounter,
      asset: timelineAssetCounter,
      clip: timelineClipCounter,
    },
    feedbackRecords: feedbackRecords.map((record) => ({ ...record })),
  };
}

function openWorkbenchDb() {
  if (!('indexedDB' in window)) {
    return Promise.reject(new Error('当前浏览器不支持 IndexedDB，自动保存不可用；请使用「导出工程文件」。'));
  }
  if (!workbenchDbPromise) {
    workbenchDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open('video-workbench', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('workspace')) db.createObjectStore('workspace');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('无法打开本地工程数据库'));
    });
  }
  return workbenchDbPromise;
}

async function writeWorkspaceToDb(data) {
  const db = await openWorkbenchDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('workspace', 'readwrite');
    tx.objectStore('workspace').put(data, 'current');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('保存失败'));
    tx.onabort = () => reject(tx.error || new Error('保存被中止'));
  });
}

async function readWorkspaceFromDb() {
  const db = await openWorkbenchDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('workspace', 'readonly');
    const request = tx.objectStore('workspace').get('current');
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error('读取失败'));
  });
}

function scheduleWorkspaceSave(delay = 350) {
  if (!workspaceReady || workspaceRestoring) return;
  updateVersionFingerprint();
  if (els.saveHint) els.saveHint.textContent = '自动保存中…';
  if (workspaceSaveTimer) clearTimeout(workspaceSaveTimer);
  workspaceSaveTimer = setTimeout(() => {
    workspaceSaveTimer = null;
    saveWorkspaceNow();
  }, delay);
}

async function saveWorkspaceNow() {
  if (!workspaceReady || workspaceRestoring) return;
  if (workspaceSaving) {
    workspaceSaveQueued = true;
    return;
  }
  workspaceSaving = true;
  try {
    const data = collectWorkspace();
    await writeWorkspaceToDb(data);
    const now = new Date();
    if (els.saveHint) {
      els.saveHint.textContent = `已自动保存 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    }
  } catch (err) {
    if (els.saveHint) els.saveHint.textContent = `自动保存失败：${err && err.message ? err.message : err}（请用「导出工程文件」）`;
  } finally {
    workspaceSaving = false;
    if (workspaceSaveQueued) {
      workspaceSaveQueued = false;
      scheduleWorkspaceSave(0);
    }
  }
}

async function restoreWorkspace(data) {
  if (!data || typeof data !== 'object') return false;
  workspaceRestoring = true;
  try {
    const fields = data.fields || {};
    if (fields.duration !== undefined) els.duration.value = fields.duration;
    if (fields.topic !== undefined) els.topic.value = fields.topic;
    if (fields.audience !== undefined) els.audience.value = fields.audience;
    if (fields.stuck !== undefined) els.stuck.value = fields.stuck;
    if (fields.style !== undefined) els.style.value = fields.style;
    if (fields.resolution) els.resolution.value = fields.resolution;
    if (fields.fps) els.fps.value = fields.fps;
    if (data.selectedStyleId && STYLE_PRESETS.some((preset) => preset.id === data.selectedStyleId)) {
      selectedStyleId = data.selectedStyleId;
    } else {
      selectedStyleId = 'auto';
    }
    if (data.code !== undefined) els.code.value = data.code;

    timeline.tracks = { main: [], overlay: [] };
    timelineSourceStages.forEach((record) => {
      if (record.iframe) record.iframe.remove();
    });
    timelineSourceStages.clear();
    timelineSources.clear();
    timelineAssets.length = 0;
    timelineAssetsById.clear();

    const sources = Array.isArray(data.sources) ? data.sources : [];
    sources.forEach((source) => {
      if (!source || !source.id || typeof source.html !== 'string') return;
      timelineSources.set(source.id, { ...source });
    });
    const assets = Array.isArray(data.assets) ? data.assets : [];
    assets.forEach((asset) => {
      if (!asset || !asset.id || !timelineSources.has(asset.sourceId)) return;
      const restored = { ...asset, blobUrl: null };
      timelineAssets.push(restored);
      timelineAssetsById.set(restored.id, restored);
    });

    const savedTimeline = data.timeline || {};
    const savedTracks = savedTimeline.tracks || {};
    ['main', 'overlay'].forEach((trackId) => {
      const clips = Array.isArray(savedTracks[trackId]) ? savedTracks[trackId] : [];
      timeline.tracks[trackId] = clips
        .filter((clip) => clip && timelineAssetsById.has(clip.assetId))
        .map((clip) => ({
          id: clip.id || `clip-restored-${Math.random().toString(36).slice(2, 8)}`,
          assetId: clip.assetId,
          trackId,
          start: Number(clip.start) || 0,
          in: Number(clip.in) || 0,
          duration: Number(clip.duration) || 0,
        }))
        .filter((clip) => clip.duration > 0);
    });
    timeline.selectedClipId = savedTimeline.selectedClipId || null;
    timeline.activeTrack = savedTimeline.activeTrack === 'overlay' ? 'overlay' : 'main';
    timeline.playhead = Number(savedTimeline.playhead) || 0;
    timeline.project = savedTimeline.project && savedTimeline.project.width && savedTimeline.project.height
      ? {
        width: Number(savedTimeline.project.width) || 1920,
        height: Number(savedTimeline.project.height) || 1080,
        fps: Number(savedTimeline.project.fps) || 30,
      }
      : { width: 1920, height: 1080, fps: 30 };
    timeline.projectSet = !!savedTimeline.projectSet;
    timeline.duration = Number(savedTimeline.duration) || 0;
    recalcTimelineDuration();

    const numericSuffix = (id) => Number(String(id || '').split('-').pop()) || 0;
    timelineSourceCounter = Math.max(Number(data.counters && data.counters.source) || 0, ...[...timelineSources.keys()].map(numericSuffix));
    timelineAssetCounter = Math.max(Number(data.counters && data.counters.asset) || 0, ...timelineAssets.map((asset) => numericSuffix(asset.id)));
    timelineClipCounter = Math.max(
      Number(data.counters && data.counters.clip) || 0,
      ...timeline.tracks.main.map((clip) => numericSuffix(clip.id)),
      ...timeline.tracks.overlay.map((clip) => numericSuffix(clip.id)),
    );

    latestScenes = Array.isArray(data.latestScenes) ? data.latestScenes : null;
    latestReceipt = data.latestReceipt || null;
    latestSourceId = data.latestSourceId || null;
    latestReview = data.latestReview || null;
    feedbackRecords = Array.isArray(data.feedbackRecords) ? data.feedbackRecords.map((record) => ({ ...record })) : [];
    feedbackEditingId = null;
    feedbackVersionMeta = null;
    feedbackSourceId = null;
    resetFeedbackForm();

    renderStyleCards();
    renderShotCards();
    if (data.prompt !== undefined && data.prompt !== null && data.prompt !== '') {
      els.prompt.value = data.prompt;
    } else {
      buildPrompt();
    }
    renderAssetLibrary();
    renderTimelineUI();
    if (latestReview && latestReview.scenes && latestReview.hook && latestReview.rhythm && latestReview.mapping) {
      renderReviewAnalysis(latestReview);
    } else {
      setReviewEmpty('先在上面渲染一条视频，这里会自动出现体检结果。');
    }
    if (latestReceipt && Array.isArray(latestReceipt.checks)) {
      renderReceipt(latestReceipt);
    } else {
      setReceiptEmpty('还没有成片回执。先渲染一条视频。');
    }
    renderFeedbackRecords();
    updateVersionFingerprint();
    if (els.saveHint) {
      els.saveHint.textContent = data.savedAt ? `已恢复 ${new Date(data.savedAt).toLocaleString('zh-CN', { hour12: false })}` : '已恢复上次自动保存';
    }
    return true;
  } finally {
    workspaceRestoring = false;
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportProjectFile() {
  const workspace = collectWorkspace();
  const payload = {
    format: 'video-workbench-project',
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    workspace,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const topic = (els.topic.value || '口播短片').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 24) || '口播短片';
  downloadBlob(blob, `${topic}-工程-${todayLocalDate()}.json`);
  if (els.saveHint) els.saveHint.textContent = '工程文件已导出';
}

async function importProjectFile(event) {
  const input = event.currentTarget;
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const workspace = parsed && parsed.workspace ? parsed.workspace : parsed;
    if (!workspace || typeof workspace !== 'object' || (!workspace.fields && !workspace.code && !workspace.prompt)) {
      throw new Error('文件不像这个工作台的工程文件');
    }
    if (!window.confirm('导入工程会覆盖当前工作台，继续？')) {
      input.value = '';
      return;
    }
    workspaceReady = false;
    await writeWorkspaceToDb(workspace);
    input.value = '';
    location.reload();
  } catch (err) {
    input.value = '';
    if (els.saveHint) els.saveHint.textContent = `导入失败：${err && err.message ? err.message : err}`;
  }
}

function roundTimelineTime(value) {
  return Math.round(value * 100) / 100;
}

function truncateLabel(value, max = 18) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function setTimelineStatus(text, type = '') {
  els.timelineStatus.textContent = text;
  els.timelineStatus.className = 'status' + (type ? ' ' + type : '');
}

function normalizeTimelineScenes(rawScenes, duration) {
  if (!Array.isArray(rawScenes)) return [];
  const list = [];
  rawScenes.forEach((scene) => {
    const start = Number(scene && scene.start);
    const end = Number(scene && scene.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const safeStart = Math.max(0, start);
    const safeEnd = Math.min(duration, end);
    if (safeEnd - safeStart < 0.1) return;
    list.push({
      start: safeStart,
      end: safeEnd,
      text: String((scene && scene.text) || '').trim(),
      visual: String((scene && scene.visual) || '').trim(),
    });
  });
  return list.sort((a, b) => a.start - b.start);
}

async function captureFrameThumb(win, canvas, time, duration) {
  try {
    const renderFrame = win.renderFrame || (win.__video && win.__video.renderFrame);
    if (typeof renderFrame === 'function') {
      await withTimeout(
        renderFrame(Math.max(0, Math.min(time, Math.max(0, duration - 0.001)))),
        10000,
        '缩略图抽帧超过 10 秒未返回。',
      );
    }
    const thumb = document.createElement('canvas');
    thumb.width = 320;
    thumb.height = 180;
    const ctx = thumb.getContext('2d');
    ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
    return thumb.toDataURL('image/jpeg', 0.72);
  } catch (err) {
    return '';
  }
}

async function registerRenderedSource({ code, cfg, duration, rawScenes, win, canvas, blob }) {
  const sourceId = `src-${++timelineSourceCounter}`;
  const version = currentVersionInfo();
  const source = {
    id: sourceId,
    html: code,
    width: cfg.width,
    height: cfg.height,
    fps: cfg.fps,
    duration,
    scenes: normalizeTimelineScenes(rawScenes, duration),
    prompt: els.prompt.value,
    styleId: selectedStyleId,
    version,
    receipt: null,
    createdAt: Date.now(),
  };
  timelineSources.set(sourceId, source);
  latestSourceId = sourceId;

  const scenes = source.scenes;
  const fullThumbTime = scenes.length ? (scenes[0].start + scenes[0].end) / 2 : duration / 2;
  const fullThumb = await captureFrameThumb(win, canvas, fullThumbTime, duration);
  const newAssets = [];
  const fullAsset = {
    id: `asset-${++timelineAssetCounter}`,
    sourceId,
    kind: 'full',
    sceneIndex: null,
    name: `整片 · ${truncateLabel(cfg.topic || '代码渲染', 18)}`,
    sourceIn: 0,
    duration,
    thumbnail: fullThumb,
    blobUrl: URL.createObjectURL(blob),
    size: blob.size,
    createdAt: Date.now(),
  };
  newAssets.push(fullAsset);

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const thumb = await captureFrameThumb(win, canvas, (scene.start + scene.end) / 2, duration);
    newAssets.push({
      id: `asset-${++timelineAssetCounter}`,
      sourceId,
      kind: 'scene',
      sceneIndex: i,
      name: `分镜 ${i + 1} · ${truncateLabel(scene.text || scene.visual || '未命名', 18)}`,
      sourceIn: scene.start,
      duration: scene.end - scene.start,
      thumbnail: thumb,
      blobUrl: null,
      size: null,
      createdAt: Date.now(),
    });
  }

  newAssets.forEach((asset) => {
    timelineAssetsById.set(asset.id, asset);
  });
  timelineAssets.unshift(...newAssets);
  renderAssetLibrary();
  setTimelineStatus(`已加入素材库：整片 + ${scenes.length} 个分镜（共 ${newAssets.length} 个素材）。`, 'ok');
  return { source, assets: newAssets };
}

function renderAssetLibrary() {
  els.assetLibrary.textContent = '';
  if (!timelineAssets.length) {
    const empty = document.createElement('p');
    empty.className = 'asset-empty';
    empty.textContent = '还没有素材。先在上方渲染一次代码，整片和逐句分镜会出现在这里。';
    els.assetLibrary.appendChild(empty);
    scheduleWorkspaceSave();
    return;
  }

  timelineAssets.forEach((asset) => {
    const source = timelineSources.get(asset.sourceId);
    const card = document.createElement('article');
    card.className = 'asset-card';
    card.dataset.assetId = asset.id;
    card.title = asset.name;

    const top = document.createElement('div');
    top.className = 'asset-card-top';
    const badge = document.createElement('span');
    badge.className = 'asset-badge';
    badge.textContent = asset.kind === 'full' ? '整片' : `分镜 ${asset.sceneIndex + 1}`;
    const tools = document.createElement('div');
    tools.className = 'asset-tools';
    if (asset.kind === 'full' && asset.blobUrl) {
      const dl = document.createElement('a');
      dl.className = 'asset-download';
      dl.href = asset.blobUrl;
      dl.download = '口播整片.mp4';
      dl.title = '下载整片 MP4';
      dl.setAttribute('aria-label', `下载整片 ${asset.name}`);
      dl.textContent = '⤓';
      tools.appendChild(dl);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'asset-delete';
    del.textContent = '×';
    del.title = '从素材库删除这个素材';
    del.setAttribute('aria-label', `删除素材 ${asset.name}`);
    del.addEventListener('click', (event) => {
      event.stopPropagation();
      removeAsset(asset.id);
    });
    tools.appendChild(del);
    top.append(badge, tools);

    const thumb = document.createElement('img');
    thumb.className = 'asset-thumb';
    thumb.alt = asset.name;
    if (asset.thumbnail) thumb.src = asset.thumbnail;

    const name = document.createElement('div');
    name.className = 'asset-name';
    name.textContent = asset.name;

    const meta = document.createElement('div');
    meta.className = 'asset-meta';
    meta.textContent = `${asset.duration.toFixed(1)} 秒${source ? ` · ${source.width}×${source.height} @ ${source.fps}fps` : ''}`;

    const actions = document.createElement('div');
    actions.className = 'asset-actions';
    const handle = document.createElement('span');
    handle.className = 'asset-handle';
    handle.textContent = '⠿ 拖动';
    handle.title = '拖到时间轴轨道上';
    handle.addEventListener('pointerdown', (event) => startAssetDrag(event, asset));
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = '＋';
    add.title = '追加到当前轨道末尾';
    add.setAttribute('aria-label', `把素材 ${asset.name} 追加到当前轨道末尾`);
    add.addEventListener('click', (event) => {
      event.stopPropagation();
      const trackClips = timeline.tracks[timeline.activeTrack] || [];
      const trackEnd = trackClips.reduce((max, clip) => Math.max(max, clip.start + clip.duration), 0);
      addClipFromAsset(asset.id, timeline.activeTrack, trackEnd);
    });
    actions.append(handle, add);

    card.append(top, thumb, name, meta, actions);
    els.assetLibrary.appendChild(card);
  });
  scheduleWorkspaceSave();
}

async function removeAsset(assetId) {
  if (timeline.exporting) {
    setTimelineStatus('正在导出时间轴，先等导出完成再删素材。', 'warn');
    return;
  }
  const asset = timelineAssetsById.get(assetId);
  if (!asset) return;
  stopTimelinePlayback();
  await waitForTimelinePreviewIdle();
  if (timeline.exporting) return;
  if (!timelineAssetsById.has(assetId)) return;
  for (const trackId of Object.keys(timeline.tracks)) {
    const clips = timeline.tracks[trackId];
    for (let i = clips.length - 1; i >= 0; i--) {
      if (clips[i].assetId !== assetId) continue;
      if (timeline.selectedClipId === clips[i].id) timeline.selectedClipId = null;
      clips.splice(i, 1);
    }
  }
  timelineAssetsById.delete(assetId);
  const index = timelineAssets.findIndex((item) => item.id === assetId);
  if (index >= 0) timelineAssets.splice(index, 1);
  if (asset.blobUrl) URL.revokeObjectURL(asset.blobUrl);

  const sourceStillUsed = timelineAssets.some((item) => item.sourceId === asset.sourceId);
  if (!sourceStillUsed) {
    const record = timelineSourceStages.get(asset.sourceId);
    if (record) {
      record.disposed = true;
      if (record.iframe) record.iframe.remove();
      timelineSourceStages.delete(asset.sourceId);
    }
    timelineSources.delete(asset.sourceId);
  }

  recalcTimelineDuration();
  renderAssetLibrary();
  renderTimelineUI();
  updateClipEditor();
  updateTimelineReadout();
  renderTimelinePreview();
  setTimelineStatus(timelineAssets.length ? '素材已删除。' : '素材库为空：先在上方渲染一段代码。');
}

function ensureSourceStage(sourceId) {
  const existing = timelineSourceStages.get(sourceId);
  if (existing) return existing.readyPromise;
  const source = timelineSources.get(sourceId);
  if (!source) return Promise.reject(new Error('找不到素材源代码'));

  const record = {
    sourceId,
    ready: false,
    disposed: false,
    error: null,
    iframe: null,
    canvas: null,
    renderFrame: null,
  };
  record.readyPromise = (async () => {
    const iframe = await loadStageFrame(source.html, source.width, source.height);
    if (record.disposed) {
      iframe.remove();
      throw new Error('素材已删除');
    }
    record.iframe = iframe;
    await waitForFonts(iframe);
    await sleep(150);
    if (record.disposed) {
      iframe.remove();
      throw new Error('素材已删除');
    }
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) throw new Error('无法访问时间轴素材 iframe');
    const renderFrame = win.renderFrame || (win.__video && win.__video.renderFrame);
    let canvas = doc.getElementById('stage');
    if (!canvas) canvas = doc.querySelector('canvas');
    if (typeof renderFrame !== 'function') throw new Error('素材 HTML 缺少 renderFrame(t)');
    if (!canvas || typeof canvas.getContext !== 'function') throw new Error('素材 HTML 缺少 canvas');
    record.canvas = canvas;
    record.renderFrame = renderFrame;
    record.ready = true;
    return record;
  })().catch((err) => {
    record.error = err;
    if (record.iframe) record.iframe.remove();
    record.iframe = null;
    record.ready = false;
    throw err;
  });
  timelineSourceStages.set(sourceId, record);
  return record.readyPromise;
}

async function ensureTimelineStages() {
  const sourceIds = new Set();
  for (const clips of Object.values(timeline.tracks)) {
    for (const clip of clips) {
      const asset = timelineAssetsById.get(clip.assetId);
      if (asset) sourceIds.add(asset.sourceId);
    }
  }
  const results = await Promise.allSettled([...sourceIds].map((sourceId) => ensureSourceStage(sourceId)));
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
}

async function renderTimelineFrame(time, ctx, width, height) {
  ctx.save();
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  for (const track of TIMELINE_TRACKS) {
    const clips = [...timeline.tracks[track.id]].sort((a, b) => a.start - b.start);
    for (const clip of clips) {
      if (time < clip.start || time >= clip.start + clip.duration) continue;
      const asset = timelineAssetsById.get(clip.assetId);
      if (!asset) continue;
      const source = timelineSources.get(asset.sourceId);
      const record = timelineSourceStages.get(asset.sourceId);
      if (!source || !record || !record.ready) continue;
      const localTime = asset.sourceIn + clip.in + (time - clip.start);
      const maxTime = Math.max(0, source.duration - 1 / Math.max(1, source.fps));
      await record.renderFrame(Math.max(0, Math.min(localTime, maxTime)));
      ctx.drawImage(record.canvas, 0, 0, width, height);
    }
  }
  ctx.restore();
}

let timelinePreviewBusy = false;
let timelinePreviewDirty = false;

async function drawTimelinePreviewNow() {
  const ctx = els.timelinePreview.getContext('2d');
  const lastFrameTime = Math.max(0, timeline.duration - 1 / Math.max(1, timeline.project.fps));
  const time = Math.min(timeline.playhead, lastFrameTime);
  await renderTimelineFrame(time, ctx, els.timelinePreview.width, els.timelinePreview.height);
}

function renderTimelinePreview() {
  if (timeline.exporting) return;
  if (timelinePreviewBusy) {
    timelinePreviewDirty = true;
    return;
  }
  timelinePreviewBusy = true;
  (async () => {
    try {
      do {
        timelinePreviewDirty = false;
        try {
          await drawTimelinePreviewNow();
        } catch (err) {
          setTimelineStatus(`时间轴预览出错：${err && err.message ? err.message : err}`, 'error');
        }
      } while (timelinePreviewDirty);
    } finally {
      timelinePreviewBusy = false;
      if (timelinePreviewDirty) renderTimelinePreview();
    }
  })();
}

async function waitForTimelinePreviewIdle() {
  while (timelinePreviewBusy) await sleep(10);
}

function getTimelineDisplayDuration() {
  return Math.max(20, Math.ceil((timeline.duration + 4) / 2) * 2);
}

function recalcTimelineDuration() {
  let max = 0;
  for (const clips of Object.values(timeline.tracks)) {
    for (const clip of clips) max = Math.max(max, clip.start + clip.duration);
  }
  timeline.duration = Math.round(max * 1000) / 1000;
  if (timeline.playhead > timeline.duration) timeline.playhead = timeline.duration;
  if (timeline.duration === 0) {
    timeline.projectSet = false;
    timeline.project = { width: 1920, height: 1080, fps: 30 };
  }
}

function updateTimelineReadout() {
  const { width, height, fps } = timeline.project;
  els.timelineReadout.textContent = `${timeline.playhead.toFixed(2)} / ${timeline.duration.toFixed(2)} 秒 · ${width}×${height} @ ${fps}fps`;
}

function updateTimelinePlayheadUI() {
  els.timelinePlayhead.style.left = `${timeline.playhead * TIMELINE_PX_PER_SECOND}px`;
  updateTimelineReadout();
}

function updateActiveTrackUI() {
  [els.trackLabelMain, els.trackLabelOverlay].forEach((label) => {
    const active = label.dataset.track === timeline.activeTrack;
    label.classList.toggle('active', active);
    label.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function setActiveTrack(trackId) {
  if (!timeline.tracks[trackId]) return;
  timeline.activeTrack = trackId;
  updateActiveTrackUI();
  scheduleWorkspaceSave();
}

function renderTimelineRuler() {
  const display = getTimelineDisplayDuration();
  const widthPx = display * TIMELINE_PX_PER_SECOND;
  els.timelineContent.style.width = `${widthPx}px`;
  els.timelineContent.style.setProperty('--timeline-sec', `${TIMELINE_PX_PER_SECOND}px`);
  els.timelineRuler.textContent = '';
  for (let t = 0; t <= display; t += 2) {
    const tick = document.createElement('span');
    tick.className = 'timeline-tick' + (t === 0 ? ' first' : '');
    tick.style.left = `${t * TIMELINE_PX_PER_SECOND}px`;
    tick.textContent = `${t}s`;
    els.timelineRuler.appendChild(tick);
  }
  updateTimelinePlayheadUI();
}

function findClip(clipId) {
  if (!clipId) return null;
  for (const trackId of Object.keys(timeline.tracks)) {
    const clip = timeline.tracks[trackId].find((item) => item.id === clipId);
    if (clip) return { clip, trackId };
  }
  return null;
}

function updateSelectedClipClasses() {
  els.timelineContent.querySelectorAll('.timeline-clip').forEach((el) => {
    el.classList.toggle('selected', el.dataset.clipId === timeline.selectedClipId);
  });
}

function updateClipEditor() {
  const found = findClip(timeline.selectedClipId);
  if (!found) {
    els.timelineClipEditor.hidden = true;
    return;
  }
  const { clip, trackId } = found;
  const asset = timelineAssetsById.get(clip.assetId);
  if (!asset) {
    els.timelineClipEditor.hidden = true;
    return;
  }
  els.timelineClipEditor.hidden = false;
  els.clipEditorName.textContent = asset.name;
  els.clipEditorName.title = asset.name;
  els.clipStart.value = clip.start.toFixed(2);
  els.clipSourceIn.value = clip.in.toFixed(2);
  els.clipDuration.value = clip.duration.toFixed(2);
  els.clipTrack.value = trackId;
  els.clipSourceIn.max = Math.max(0, asset.duration - 0.02).toFixed(2);
  els.clipDuration.max = Math.max(0.02, asset.duration - clip.in).toFixed(2);
}

function selectClip(clipId) {
  const found = findClip(clipId);
  if (!found) {
    timeline.selectedClipId = null;
    updateSelectedClipClasses();
    updateClipEditor();
    return;
  }
  timeline.selectedClipId = clipId;
  timeline.activeTrack = found.trackId;
  updateActiveTrackUI();
  updateSelectedClipClasses();
  updateClipEditor();
  scheduleWorkspaceSave();
}

function renderTimelineLanes() {
  for (const track of TIMELINE_TRACKS) {
    const lane = track.id === 'main' ? els.timelineLaneMain : els.timelineLaneOverlay;
    lane.textContent = '';
    const clips = [...timeline.tracks[track.id]].sort((a, b) => a.start - b.start);
    for (const clip of clips) {
      const asset = timelineAssetsById.get(clip.assetId);
      if (!asset) continue;
      const el = document.createElement('div');
      el.className = 'timeline-clip' + (clip.id === timeline.selectedClipId ? ' selected' : '');
      el.dataset.clipId = clip.id;
      el.style.left = `${clip.start * TIMELINE_PX_PER_SECOND}px`;
      el.style.width = `${Math.max(26, clip.duration * TIMELINE_PX_PER_SECOND)}px`;
      el.title = asset.name;
      const label = document.createElement('span');
      label.className = 'clip-label';
      label.textContent = asset.name;
      const meta = document.createElement('span');
      meta.className = 'clip-meta';
      meta.textContent = `${clip.start.toFixed(1)}s · ${clip.duration.toFixed(1)}s`;
      el.append(label, meta);
      el.addEventListener('pointerdown', (event) => startClipDrag(event, clip.id));
      lane.appendChild(el);
    }
  }
}

function updateTimelineButtons() {
  const hasClips = timeline.duration > 0;
  const busy = timeline.exporting || rendering;
  els.timelinePlay.disabled = !hasClips || busy || timeline.playing;
  els.timelineStop.hidden = !timeline.playing;
  els.timelineStop.disabled = !timeline.playing;
  els.timelineExport.disabled = !hasClips || busy || timeline.playing;
  els.timelineClear.disabled = !hasClips || timeline.exporting;
}

function renderTimelineUI() {
  updateActiveTrackUI();
  renderTimelineRuler();
  renderTimelineLanes();
  updateTimelinePlayheadUI();
  updateTimelineButtons();
  updateClipEditor();
  scheduleWorkspaceSave();
}

function applyClipEdit() {
  if (timeline.exporting) return;
  const found = findClip(timeline.selectedClipId);
  if (!found) return;
  const { clip, trackId } = found;
  const asset = timelineAssetsById.get(clip.assetId);
  if (!asset) return;
  const start = Number(els.clipStart.value);
  const inPoint = Number(els.clipSourceIn.value);
  const duration = Number(els.clipDuration.value);
  const newTrackId = els.clipTrack.value;
  if (!Number.isFinite(start) || start < 0) {
    setTimelineStatus('开始时间必须大于等于 0。', 'error');
    return;
  }
  if (!Number.isFinite(inPoint) || inPoint < 0) {
    setTimelineStatus('素材入点必须大于等于 0。', 'error');
    return;
  }
  if (!Number.isFinite(duration) || duration <= 0) {
    setTimelineStatus('时长必须大于 0。', 'error');
    return;
  }
  if (inPoint + duration > asset.duration + 0.02) {
    setTimelineStatus(`素材入点 + 时长不能超过素材长度 ${asset.duration.toFixed(2)} 秒。`, 'error');
    return;
  }
  if (!timeline.tracks[newTrackId]) {
    setTimelineStatus('轨道选择无效。', 'error');
    return;
  }
  stopTimelinePlayback();
  clip.start = roundTimelineTime(start);
  clip.in = roundTimelineTime(Math.min(inPoint, asset.duration - 0.01));
  clip.duration = roundTimelineTime(Math.min(duration, asset.duration - clip.in));
  if (newTrackId !== trackId) {
    timeline.tracks[trackId] = timeline.tracks[trackId].filter((item) => item.id !== clip.id);
    timeline.tracks[newTrackId].push(clip);
  }
  timeline.activeTrack = newTrackId;
  recalcTimelineDuration();
  renderTimelineUI();
  updateTimelineReadout();
  renderTimelinePreview();
  setTimelineStatus('片段已更新。', 'ok');
}

function deleteSelectedClip() {
  if (timeline.exporting) return;
  const found = findClip(timeline.selectedClipId);
  if (!found) return;
  stopTimelinePlayback();
  timeline.tracks[found.trackId] = timeline.tracks[found.trackId].filter((item) => item.id !== found.clip.id);
  timeline.selectedClipId = null;
  recalcTimelineDuration();
  renderTimelineUI();
  updateTimelineReadout();
  renderTimelinePreview();
  setTimelineStatus('片段已删除。', 'ok');
}

function addClipFromAsset(assetId, trackId, startTime) {
  if (timeline.exporting) {
    setTimelineStatus('正在导出时间轴，先等导出完成。', 'warn');
    return null;
  }
  const asset = timelineAssetsById.get(assetId);
  const source = asset && timelineSources.get(asset.sourceId);
  if (!asset || !source) {
    setTimelineStatus('找不到这个素材。', 'error');
    return null;
  }
  stopTimelinePlayback();
  const targetTrack = timeline.tracks[trackId] ? trackId : 'main';
  if (!timeline.projectSet) {
    timeline.project = { width: source.width, height: source.height, fps: source.fps };
    timeline.projectSet = true;
  }
  const startPoint = Number.isFinite(startTime) ? Math.max(0, startTime) : timeline.playhead;
  const clip = {
    id: `clip-${++timelineClipCounter}`,
    assetId,
    trackId: targetTrack,
    start: roundTimelineTime(startPoint) || 0,
    in: 0,
    duration: roundTimelineTime(asset.duration),
  };
  timeline.tracks[targetTrack].push(clip);
  timeline.selectedClipId = clip.id;
  timeline.activeTrack = targetTrack;
  timeline.playhead = roundTimelineTime(clip.start);
  recalcTimelineDuration();
  updateActiveTrackUI();
  renderTimelineUI();
  updateTimelineReadout();
  setTimelineStatus('正在加载素材舞台…');
  renderTimelinePreview();
  ensureSourceStage(source.id)
    .then(() => {
      renderTimelinePreview();
      updateTimelineButtons();
      setTimelineStatus(`已添加：${asset.name}。`, 'ok');
    })
    .catch((err) => {
      setTimelineStatus(`素材舞台加载失败：${err && err.message ? err.message : err}`, 'error');
    });
  return clip;
}

function startClipDrag(event, clipId) {
  if (timeline.exporting) return;
  if (event.button !== undefined && event.button !== 0) return;
  const found = findClip(clipId);
  if (!found) return;
  event.preventDefault();
  event.stopPropagation();
  stopTimelinePlayback();
  selectClip(clipId);
  const { clip } = found;
  const el = event.currentTarget;
  const startX = event.clientX;
  const startAt = clip.start;
  const pointerId = event.pointerId;
  let moved = false;

  const onMove = (moveEvent) => {
    if (moveEvent.pointerId !== pointerId) return;
    const dx = moveEvent.clientX - startX;
    if (Math.abs(dx) < 2) return;
    moved = true;
    const next = Math.max(0, roundTimelineTime(startAt + dx / TIMELINE_PX_PER_SECOND));
    clip.start = next;
    el.style.left = `${next * TIMELINE_PX_PER_SECOND}px`;
  };
  const onEnd = (endEvent) => {
    if (endEvent.pointerId !== pointerId) return;
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onEnd);
    el.removeEventListener('pointercancel', onEnd);
    try {
      el.releasePointerCapture(pointerId);
    } catch (err) {
      // ignore
    }
    if (moved) {
      recalcTimelineDuration();
      renderTimelineUI();
      updateTimelineReadout();
      renderTimelinePreview();
      setTimelineStatus('片段位置已更新。', 'ok');
    }
  };
  el.setPointerCapture?.(pointerId);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onEnd);
  el.addEventListener('pointercancel', onEnd);
}

function startRulerScrub(event) {
  if (timeline.exporting) return;
  if (event.button !== undefined && event.button !== 0) return;
  if (timeline.duration <= 0) return;
  event.preventDefault();
  event.stopPropagation();
  stopTimelinePlayback();
  const pointerId = event.pointerId;
  const rect = els.timelineRuler.getBoundingClientRect();
  const update = (moveEvent) => {
    if (moveEvent.pointerId !== pointerId) return;
    const time = Math.max(0, Math.min(timeline.duration, (moveEvent.clientX - rect.left) / TIMELINE_PX_PER_SECOND));
    timeline.playhead = time;
    updateTimelinePlayheadUI();
    renderTimelinePreview();
  };
  const end = (endEvent) => {
    if (endEvent.pointerId !== pointerId) return;
    window.removeEventListener('pointermove', update);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
  };
  window.addEventListener('pointermove', update);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  update(event);
}

function startAssetDrag(event, asset) {
  if (timeline.exporting) return;
  if (assetDragState || (event.button !== undefined && event.button !== 0)) return;
  event.preventDefault();
  event.stopPropagation();
  stopTimelinePlayback();
  assetDragState = {
    assetId: asset.id,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
    ghost: null,
    lane: null,
  };

  const onMove = (moveEvent) => {
    const drag = assetDragState;
    if (!drag || moveEvent.pointerId !== drag.pointerId) return;
    const dx = moveEvent.clientX - drag.startX;
    const dy = moveEvent.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      const ghost = document.createElement('div');
      ghost.className = 'asset-drag-ghost';
      ghost.textContent = asset.name;
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      document.body.classList.add('asset-dragging');
    }
    drag.ghost.style.left = `${moveEvent.clientX + 12}px`;
    drag.ghost.style.top = `${moveEvent.clientY + 12}px`;
    const target = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
    const lane = target ? target.closest('.timeline-lane') : null;
    if (drag.lane && drag.lane !== lane) drag.lane.classList.remove('drop-target');
    if (lane) lane.classList.add('drop-target');
    drag.lane = lane;
  };

  const onEnd = (endEvent) => {
    const drag = assetDragState;
    if (!drag || endEvent.pointerId !== drag.pointerId) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    if (drag.lane) drag.lane.classList.remove('drop-target');
    document.body.classList.remove('asset-dragging');
    if (drag.ghost) drag.ghost.remove();
    if (endEvent.type === 'pointerup' && drag.moved) {
      const target = document.elementFromPoint(endEvent.clientX, endEvent.clientY);
      const lane = target ? target.closest('.timeline-lane') : drag.lane;
      if (lane) {
        const rect = lane.getBoundingClientRect();
        const start = Math.max(0, (endEvent.clientX - rect.left) / TIMELINE_PX_PER_SECOND);
        assetDragState = null;
        addClipFromAsset(drag.assetId, lane.dataset.track, start);
        return;
      }
    }
    assetDragState = null;
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
}

function stopTimelinePlayback() {
  if (!timeline.playing) return;
  timeline.playing = false;
  timelinePlaybackToken++;
  updateTimelineButtons();
}

async function startTimelinePlayback() {
  if (timeline.playing || timeline.exporting) return;
  if (rendering) {
    setTimelineStatus('正在渲染代码，稍后再播放时间轴。', 'warn');
    return;
  }
  if (timeline.duration <= 0) {
    setTimelineStatus('时间轴还是空的，先把素材加到轨道。', 'warn');
    return;
  }
  if (timeline.playhead >= timeline.duration - 0.001) timeline.playhead = 0;
  timeline.playing = true;
  const token = ++timelinePlaybackToken;
  updateTimelineButtons();
  setTimelineStatus('正在准备素材舞台…');
  try {
    await ensureTimelineStages();
  } catch (err) {
    if (token === timelinePlaybackToken) {
      timeline.playing = false;
      updateTimelineButtons();
      setTimelineStatus(`播放准备失败：${err && err.message ? err.message : err}`, 'error');
    }
    return;
  }
  if (!timeline.playing || token !== timelinePlaybackToken) return;

  const startAt = timeline.playhead;
  const startNow = performance.now();
  setTimelineStatus('播放中…');
  const loop = () => {
    if (!timeline.playing || token !== timelinePlaybackToken) return;
    const elapsed = (performance.now() - startNow) / 1000;
    timeline.playhead = Math.min(timeline.duration, startAt + elapsed);
    updateTimelinePlayheadUI();
    renderTimelinePreview();
    if (timeline.playhead >= timeline.duration - 0.0001) {
      stopTimelinePlayback();
      setTimelineStatus('播放结束。');
      return;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function clearTimeline() {
  if (timeline.exporting) return;
  stopTimelinePlayback();
  timeline.tracks.main = [];
  timeline.tracks.overlay = [];
  timeline.selectedClipId = null;
  timeline.activeTrack = 'main';
  timeline.playhead = 0;
  recalcTimelineDuration();
  renderTimelineUI();
  updateTimelineReadout();
  renderTimelinePreview();
  setTimelineStatus('时间轴已清空，素材还在素材库。');
}

async function exportTimeline() {
  if (timeline.exporting) return;
  if (rendering) {
    setTimelineStatus('正在渲染上面的代码，等渲染结束后再导出时间轴。', 'warn');
    return;
  }
  if (timeline.duration <= 0) {
    setTimelineStatus('时间轴还是空的，先把素材加到轨道。', 'warn');
    return;
  }
  if (!window.isSecureContext) {
    setTimelineStatus('WebCodecs 需要 HTTPS 或 localhost 环境。', 'error');
    return;
  }
  if (!('VideoEncoder' in window)) {
    setTimelineStatus('这个浏览器不支持 WebCodecs，无法导出时间轴。', 'error');
    return;
  }

  stopTimelinePlayback();
  timeline.exporting = true;
  els.timelineCard.classList.add('is-exporting');
  els.timelineProgress.hidden = false;
  els.timelineProgress.value = 0;
  updateTimelineButtons();
  setTimelineStatus('正在准备时间轴素材…');
  setReceiptEmpty('正在导出时间轴，成片硬校验回执会在结束后生成…');

  let encoder = null;
  let muxer = null;
  let succeeded = false;
  try {
    await ensureTimelineStages();
    await waitForTimelinePreviewIdle();
    const { width, height, fps } = timeline.project;
    const duration = timeline.duration;
    const bitrate = Math.round(Math.min(10000000, Math.max(1500000, width * height * fps * 0.08)));
    const chosen = await pickCodec(width, height, fps, bitrate);
    const totalFrames = Math.max(1, Math.round(duration * fps));

    muxer = new Muxer({
      target: new ArrayBufferTarget(),
      video: { codec: chosen.muxer, width, height, frameRate: fps },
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

    const composite = document.createElement('canvas');
    composite.width = width;
    composite.height = height;
    const ctx = composite.getContext('2d');
    setTimelineStatus(`开始导出时间轴：${duration.toFixed(2)} 秒，${totalFrames} 帧，${width}×${height} @ ${fps}fps`);

    for (let i = 0; i < totalFrames; i++) {
      if (timeline.cancelExport) throw new Error('已取消导出');
      if (encodeError) throw encodeError;
      const t = i / fps;
      await withTimeout(
        renderTimelineFrame(t, ctx, width, height),
        20000,
        `时间轴第 ${i + 1} 帧合成超过 20 秒未返回。`,
      );
      const videoFrame = new VideoFrame(composite, {
        timestamp: Math.round(i * 1e6 / fps),
        duration: Math.round(1e6 / fps),
      });
      encoder.encode(videoFrame, { keyFrame: i % (fps * 2) === 0 });
      videoFrame.close();
      while (encoder.encodeQueueSize > 6) {
        if (timeline.cancelExport) throw new Error('已取消导出');
        if (encodeError) throw encodeError;
        await sleep(1);
      }
      if (i % 5 === 0 || i === totalFrames - 1) {
        const pct = Math.round((i + 1) / totalFrames * 100);
        els.timelineProgress.value = pct;
        if (i % 10 === 0 || i === totalFrames - 1) {
          setTimelineStatus(`时间轴导出中：${i + 1} / ${totalFrames} 帧（${pct}%）`);
        }
        await sleep(0);
      }
    }

    setTimelineStatus('正在收尾：冲刷编码器并封装 MP4…');
    await encoder.flush();
    if (encodeError) throw encodeError;
    encoder.close();
    encoder = null;
    muxer.finalize();
    const buffer = muxer.target.buffer;
    if (!buffer) throw new Error('MP4 封装失败：没有拿到视频数据。');

    const blob = new Blob([buffer], { type: 'video/mp4' });
    if (timelineResultUrl) URL.revokeObjectURL(timelineResultUrl);
    timelineResultUrl = URL.createObjectURL(blob);
    els.timelineVideo.src = timelineResultUrl;
    els.timelineVideo.load();
    els.timelineDownload.href = timelineResultUrl;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    els.timelineDownload.download = `剪辑-${width}x${height}-${stamp}.mp4`;
    els.timelineSizeHint.textContent = `${(blob.size / 1024 / 1024).toFixed(2)} MB · ${duration.toFixed(2)} 秒`;
    els.timelineResult.hidden = false;
    els.timelineProgress.value = 100;
    succeeded = true;
    setTimelineStatus(`时间轴导出完成：${duration.toFixed(2)} 秒 · ${width}×${height} @ ${fps}fps · ${(blob.size / 1024 / 1024).toFixed(2)} MB。`, 'ok');
    try {
      const receipt = await validateTimelineOutput({
        duration,
        width,
        height,
        fps,
        totalFrames,
        chosen,
        blobSize: blob.size,
      });
      renderReceipt(receipt);
      setTimelineStatus(`时间轴导出完成：${duration.toFixed(2)} 秒 · ${width}×${height} @ ${fps}fps · ${(blob.size / 1024 / 1024).toFixed(2)} MB。硬校验：${receipt.overall === 'pass' ? '通过' : (receipt.overall === 'warn' ? '需关注' : '未通过')}。`, receipt.overall === 'fail' ? 'warn' : 'ok');
    } catch (receiptErr) {
      console.error(receiptErr);
      const failure = buildTimelineReceiptFailure(receiptErr);
      renderReceipt(failure);
      setTimelineStatus(`时间轴导出完成，但硬校验回执生成失败：${receiptErr && receiptErr.message ? receiptErr.message : receiptErr}`, 'warn');
    }
  } catch (err) {
    if (String(err && err.message).includes('已取消导出')) {
      setTimelineStatus('已取消导出。', 'warn');
      setReceiptEmpty('已取消时间轴导出，本次没有成片回执。');
    } else {
      console.error(err);
      setTimelineStatus(`时间轴导出失败：${err && err.message ? err.message : err}`, 'error');
      setReceiptEmpty(`时间轴导出失败，未生成成片回执：${err && err.message ? err.message : err}`);
    }
    if (encoder) {
      try { encoder.close(); } catch (closeErr) { /* ignore */ }
    }
  } finally {
    timeline.exporting = false;
    timeline.cancelExport = false;
    els.timelineCard.classList.remove('is-exporting');
    if (!succeeded) els.timelineProgress.hidden = true;
    updateTimelineButtons();
    renderTimelinePreview();
    scheduleWorkspaceSave();
  }
}

async function startRender() {
  if (rendering) return;
  if (timeline.exporting) {
    setStatus('正在导出时间轴，等导出结束后再渲染代码。', 'warn');
    return;
  }
  stopTimelinePlayback();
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
  setReviewEmpty('正在渲染，体检结果会在这里出现…');
  setReceiptEmpty('正在渲染，成片硬校验回执会在结束后生成…');
  latestScenes = null;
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

    let rawScenes = [];
    try {
      rawScenes = win.__video && Array.isArray(win.__video.scenes) ? win.__video.scenes : [];
    } catch (err) {
      rawScenes = [];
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
        await withTimeout(
          renderFrame(t),
          20000,
          `第 ${i + 1} 帧 renderFrame(${t.toFixed(3)}) 超过 20 秒未返回。检查代码是否有未完成的 Promise、死循环或阻塞操作。`,
        );
      } catch (err) {
        const message = err && err.message ? err.message : err;
        if (String(message).includes('超过 20 秒未返回')) throw err;
        throw new Error(`第 ${i + 1} 帧调用 renderFrame(${t.toFixed(3)}) 时出错：${message}`);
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
    latestScenes = rawScenes;
    try {
      showReview(win, duration);
    } catch (reviewErr) {
      console.error(reviewErr);
      setReviewEmpty(`体检失败：${reviewErr && reviewErr.message ? reviewErr.message : reviewErr}`);
    }
    let registeredSource = null;
    try {
      const registered = await registerRenderedSource({ code, cfg, duration, rawScenes, win, canvas, blob });
      registeredSource = registered.source;
      latestSourceId = registered.source.id;
      setStatus(`完成：${duration} 秒 · ${cfg.width}×${cfg.height} @ ${cfg.fps}fps · ${(blob.size / 1024 / 1024).toFixed(2)} MB。已加入素材库（整片 + ${registered.source.scenes.length} 个分镜）。可以先预览，再点下载。`, 'ok');
    } catch (assetErr) {
      console.error(assetErr);
      setStatus(`完成：${duration} 秒，但加入素材库失败：${assetErr && assetErr.message ? assetErr.message : assetErr}`, 'warn');
    }
    try {
      const receipt = await validateCodeOutput({
        win,
        canvas,
        cfg,
        duration,
        rawScenes,
        totalFrames,
        chosen,
        blobSize: blob.size,
      });
      renderReceipt(receipt);
      if (registeredSource) registeredSource.receipt = receipt;
      const assetNote = registeredSource
        ? `已加入素材库（整片 + ${registeredSource.scenes.length} 个分镜）`
        : '素材库未更新';
      const reviewGates = latestReview
        ? [latestReview.hook, latestReview.rhythm, latestReview.mapping].filter(Boolean)
        : [];
      const reviewFlagCount = reviewGates.reduce((count, gate) => count + (Array.isArray(gate.flags) ? gate.flags.length : 0), 0);
      const reviewLabel = !latestReview ? '未生成' : (reviewFlagCount ? '需关注' : '通过');
      const receiptLabel = receipt.overall === 'pass' ? '通过' : (receipt.overall === 'warn' ? '需关注' : '未通过');
      const statusTone = receipt.overall !== 'pass' || reviewFlagCount ? 'warn' : 'ok';
      setStatus(`完成：${duration} 秒 · ${cfg.width}×${cfg.height} @ ${cfg.fps}fps · ${(blob.size / 1024 / 1024).toFixed(2)} MB。${assetNote}，体检：${reviewLabel}，硬校验：${receiptLabel}。`, statusTone);
    } catch (receiptErr) {
      console.error(receiptErr);
      const failure = buildCodeReceiptFailure(receiptErr);
      renderReceipt(failure);
      setStatus(`渲染完成，但成片硬校验回执生成失败：${receiptErr && receiptErr.message ? receiptErr.message : receiptErr}`, 'warn');
    }
  } catch (err) {
    if (String(err && err.message).includes('已取消渲染')) {
      setStatus('已取消渲染。', 'warn');
      setReviewEmpty('已取消渲染，本次没有体检结果。');
      setReceiptEmpty('已取消渲染，本次没有成片回执。');
    } else {
      console.error(err);
      setStatus(`渲染失败：${err && err.message ? err.message : err}`, 'error');
      setReviewEmpty('渲染失败，无法生成本次体检。修复后重新渲染。');
      setReceiptEmpty(`渲染失败，未生成成片回执：${err && err.message ? err.message : err}`);
    }
    if (encoder) {
      try { encoder.close(); } catch (e) {}
    }
  } finally {
    if (frame) frame.remove();
    setBusy(false);
    cancelRequested = false;
    scheduleWorkspaceSave();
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
els.timelinePlay.addEventListener('click', startTimelinePlayback);
els.timelineStop.addEventListener('click', () => {
  stopTimelinePlayback();
  setTimelineStatus('已停止播放。');
});
els.timelineExport.addEventListener('click', exportTimeline);
els.timelineClear.addEventListener('click', clearTimeline);
els.clipApply.addEventListener('click', applyClipEdit);
els.clipDelete.addEventListener('click', deleteSelectedClip);
els.timelineRuler.addEventListener('pointerdown', startRulerScrub);
els.copyReview.addEventListener('click', copyReviewReport);
els.copyReceipt.addEventListener('click', copyReceiptText);
els.exportProject.addEventListener('click', exportProjectFile);
els.importProject.addEventListener('click', () => els.importProjectFile.click());
els.importProjectFile.addEventListener('change', importProjectFile);
els.fbPrefill.addEventListener('click', prefillFeedbackFromCurrent);
els.fbSave.addEventListener('click', saveFeedbackRecord);
els.fbClear.addEventListener('click', resetFeedbackForm);
['duration', 'topic', 'audience', 'stuck', 'style', 'resolution', 'fps', 'code'].forEach((key) => {
  if (!els[key]) return;
  els[key].addEventListener('input', () => {
    updateVersionFingerprint();
    scheduleWorkspaceSave();
  });
});

[els.trackLabelMain, els.trackLabelOverlay].forEach((label) => {
  label.addEventListener('click', () => setActiveTrack(label.dataset.track));
});

[els.timelineLaneMain, els.timelineLaneOverlay].forEach((lane) => {
  lane.addEventListener('pointerdown', (event) => {
    if (timeline.exporting) return;
    if (event.target.closest('.timeline-clip')) return;
    if (event.button !== undefined && event.button !== 0) return;
    setActiveTrack(lane.dataset.track);
    if (timeline.duration <= 0) return;
    stopTimelinePlayback();
    const rect = lane.getBoundingClientRect();
    const time = Math.max(0, Math.min(timeline.duration, (event.clientX - rect.left) / TIMELINE_PX_PER_SECOND));
    timeline.playhead = time;
    updateTimelinePlayheadUI();
    renderTimelinePreview();
  });
});

els.duration.addEventListener('change', () => {
  const v = Number(els.duration.value);
  if (!Number.isFinite(v)) els.duration.value = 80;
  else els.duration.value = Math.min(100, Math.max(60, Math.round(v)));
});

async function initWorkbench() {
  let saved = null;
  let restored = false;
  try {
    saved = await readWorkspaceFromDb();
  } catch (err) {
    console.error(err);
    if (els.saveHint) els.saveHint.textContent = `自动保存不可用：${err && err.message ? err.message : err}`;
  }
  if (saved) {
    try {
      await restoreWorkspace(saved);
      restored = true;
    } catch (err) {
      console.error(err);
      if (els.saveHint) els.saveHint.textContent = `恢复工程失败：${err && err.message ? err.message : err}`;
    }
  } else {
    renderStyleCards();
    renderShotCards();
    buildPrompt();
    renderAssetLibrary();
    renderTimelineUI();
    renderFeedbackRecords();
    setReviewEmpty('先在上面渲染一条视频，这里会自动出现体检结果。');
    setReceiptEmpty('还没有成片回执。先渲染一条视频。');
    if (els.saveHint) els.saveHint.textContent = '自动保存已开启（当前浏览器）';
  }
  workspaceReady = true;
  updateVersionFingerprint();
  checkEnvironment();
  if (timeline.tracks.main.length || timeline.tracks.overlay.length) {
    ensureTimelineStages()
      .then(() => renderTimelinePreview())
      .catch((err) => setTimelineStatus(`恢复后加载素材失败：${err && err.message ? err.message : err}`, 'error'));
  }
  if (!restored) scheduleWorkspaceSave(450);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && workspaceReady) saveWorkspaceNow();
});

initWorkbench();
