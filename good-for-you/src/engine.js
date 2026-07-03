import content from "../data/packs.js";
import { applyEffects, clamp, parseWish } from "./parser.js";

function hashString(input) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed) {
  let stateValue = hashString(seed) || 1;
  return () => {
    stateValue += 0x6d2b79f5;
    let value = stateValue;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSeed() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

const CHILD_TRAITS = [
  { id: "sensitive", name: "高敏感", description: "更容易受压力影响，但也更能感知关系温度。", effects: { self: 2, bond: 4, pressure: 6 }, resources: { patience: -4 } },
  { id: "stubborn", name: "硬骨头", description: "不容易被安排，冲突更多，主体性也更强。", effects: { self: 10, pressure: 4, bond: -4 }, resources: { patience: -8 } },
  { id: "exam", name: "考试型", description: "适合标准路径，但容易把价值感绑在分数上。", effects: { academic: 12, self: -4, pressure: 5 }, resources: { time: 2 } },
  { id: "creative", name: "支线型", description: "会不断长出兴趣支线，非标准路线更容易成型。", effects: { self: 12, academic: -4 }, resources: { time: -3 } },
  { id: "social", name: "关系型", description: "同伴关系会更强烈地影响成长路线。", effects: { bond: 4, self: 5, pressure: 2 }, resources: { patience: 3 } },
  { id: "late", name: "晚熟型", description: "前期慢热，后期更可能突然开窍。", effects: { academic: -6, self: 4, pressure: -2 }, resources: { time: -2, patience: 6 } }
];

const FAMILY_PROFILES = [
  { id: "dual_income", name: "双职工赶路家庭", description: "钱勉强够，时间很紧。", effects: { pressure: 4 }, resources: { money: 56, time: 38, patience: 48 } },
  { id: "grandparent", name: "隔代协助家庭", description: "有人帮忙照看，但教育理念容易分裂。", effects: { bond: 3, pressure: 3 }, resources: { money: 46, time: 58, patience: 44 } },
  { id: "middle_class", name: "中产规划家庭", description: "资源较多，也更容易把人生做成项目。", effects: { academic: 5, pressure: 6 }, resources: { money: 70, time: 48, patience: 42 } },
  { id: "tight_budget", name: "预算紧绷家庭", description: "每个选择都要算账，试错成本更高。", effects: { pressure: 5, self: 2 }, resources: { money: 32, time: 50, patience: 46 } },
  { id: "single_parent", name: "单人撑伞家庭", description: "亲密可能很强，但疲惫也更真实。", effects: { bond: 6, pressure: 5 }, resources: { money: 40, time: 36, patience: 52 } },
  { id: "loose_home", name: "松散自由家庭", description: "边界宽，标准路径支持较少。", effects: { self: 8, pressure: -6, academic: -3 }, resources: { money: 45, time: 64, patience: 62 } }
];

const RUN_CHALLENGES = [
  { id: "moving", name: "搬家转学", description: "中途环境会变，亲密和自我会受到考验。" },
  { id: "health", name: "健康警报", description: "某些阶段必须在成绩和身体之间取舍。" },
  { id: "viral", name: "意外出圈", description: "兴趣可能突然被看见，也可能被流量绑架。" },
  { id: "layoff", name: "家庭收入波动", description: "资源会突然收紧，原本的规划要重算。" },
  { id: "teacher", name: "关键老师", description: "会遇到一个改变孩子自我认知的大人。" },
  { id: "none", name: "平稳暗流", description: "没有大灾大喜，但日常选择会缓慢累积。" }
];

const TWIST_EVENTS = {
  moving: [
    { title: "突然转学", type: "同伴关系", body: "家里因为工作搬到另一个区。孩子重新进入一个班级，也重新学习怎么介绍自己。", tags: ["同伴关系", "自我边界"], base: { academic: -4, self: 5, pressure: 6, bond: -2 }, choices: ["protect", "listen", "handover"], twist: true },
    { title: "旧朋友断线", type: "同伴关系", body: "旧同学的聊天慢慢变少。孩子说没事，但头像很久没有再亮。", tags: ["关系想象", "情绪价值"], base: { self: 3, pressure: 4, bond: -4 }, choices: ["listen", "protect", "explain"], twist: true }
  ],
  health: [
    { title: "身体按下暂停键", type: "日常生活", body: "医生建议休息一段时间。那一天，所有计划都被迫给身体让路。", tags: ["松弛感", "活人感"], base: { academic: -7, pressure: -6, bond: 4, self: 3 }, choices: ["press", "pause", "repair"], twist: true },
    { title: "失眠周", type: "日常生活", body: "孩子连续几天睡不好。你终于发现，努力也需要一具能撑住的身体。", tags: ["情绪价值", "鸡娃内卷"], base: { academic: -3, pressure: 8, bond: -2 }, choices: ["press", "pause", "listen"], twist: true }
  ],
  viral: [
    { title: "作品突然出圈", type: "兴趣天赋", body: "孩子的一条作品被很多人转发。高兴之后，你们很快发现，被看见也会变成新的压力。", tags: ["主理人家庭", "谷子经济"], base: { self: 9, pressure: 7, academic: -3 }, choices: ["press", "protect", "sideQuest"], twist: true },
    { title: "评论区第一次很吵", type: "兴趣天赋", body: "陌生人的夸奖和挑刺一起涌来。孩子第一次知道，公共评价没有下课铃。", tags: ["情绪价值", "活人感"], base: { self: 4, pressure: 8, bond: -2 }, choices: ["protect", "repair", "handover"], twist: true }
  ],
  layoff: [
    { title: "家里收入变少", type: "金钱职业", body: "一个成年人带回坏消息。补课、兴趣班和旅行突然都需要重新排序。", tags: ["赛博对账", "补偿人生"], base: { academic: -3, pressure: 9, bond: -3 }, choices: ["invest", "explain", "repair"], twist: true, resourceDelta: { money: -18, patience: -5 } },
    { title: "预算会议", type: "金钱职业", body: "你们第一次认真讨论钱。孩子没有完全听懂，却听懂了有些愿望要排队。", tags: ["阶层跃迁", "赛博对账"], base: { self: 4, pressure: 6, bond: -1 }, choices: ["explain", "handover", "repair"], twist: true, resourceDelta: { money: -10, time: -3 } }
  ],
  teacher: [
    { title: "关键老师出现", type: "兴趣天赋", body: "一个老师没有只看成绩，而是认真指出孩子哪里有光。那句话在孩子心里待了很久。", tags: ["天赋下注", "情绪价值"], base: { academic: 3, self: 10, pressure: -4, bond: 2 }, choices: ["press", "protect", "sideQuest"], twist: true },
    { title: "一次被认真对待", type: "兴趣天赋", body: "孩子交上去的东西没有被敷衍。有人认真看完，也认真给了反馈。", tags: ["活人感", "主理人家庭"], base: { self: 9, pressure: -2, bond: 2 }, choices: ["listen", "sideQuest", "handover"], twist: true }
  ],
  none: [
    { title: "平静的一年", type: "日常生活", body: "这一年没有大事。只是一些很小的反应，悄悄把关系推向不同方向。", tags: ["日常生活"], base: { pressure: -2, bond: 2, self: 2 }, choices: ["listen", "explain", "handover"], twist: true }
  ]
};

const CONTEXTUAL_CHOICES = {
  invest: {
    label: "动用资源",
    text: "你用钱、关系或额外安排把问题往前推。效果明显，但资源和压力都会被消耗。",
    effects: { academic: 7, pressure: 4, self: -2, bond: -1 },
    resources: { money: -12, time: -3, patience: -3 }
  },
  repair: {
    label: "修复关系",
    text: "你暂时不解决问题本身，先处理你们之间的裂缝。进度慢了，但家没有继续漏风。",
    effects: { academic: -2, pressure: -5, self: 4, bond: 10 },
    resources: { time: -6, patience: -8 }
  },
  sideQuest: {
    label: "允许支线",
    text: "你允许孩子把时间放到一条看起来不稳定的支线上。它不保分，但会长出新的自我。",
    effects: { academic: -4, pressure: -3, self: 11, bond: 2 },
    resources: { time: -5, money: -4 }
  },
  pause: {
    label: "暂停一轮",
    text: "你承认现在继续冲刺只会透支，于是把节奏放慢。成绩可能掉一点，人先被接住。",
    effects: { academic: -5, pressure: -11, self: 4, bond: 5 },
    resources: { time: -4, patience: -4 }
  }
};

function pickOne(items, random) {
  return items[Math.floor(random() * items.length)];
}

function makeTwistSteps(length, random, count) {
  const candidates = Array.from({ length: Math.max(0, length - 10) }, (_, index) => index + 5);
  const steps = new Set();
  while (steps.size < count && candidates.length) {
    const index = Math.floor(random() * candidates.length);
    steps.add(candidates.splice(index, 1)[0]);
  }
  return steps;
}

function applyResourceDelta(resources, delta = {}) {
  Object.entries(delta).forEach(([key, value]) => {
    resources[key] = clamp((resources[key] || 0) + value);
  });
}

function describeParent(score) {
  if (score.tags.includes("名校执念")) return "升学雷达型父母";
  if (score.tags.includes("服从期待")) return "秩序维护型父母";
  if (score.tags.includes("温柔托底")) return "安全基地型父母";
  if (score.tags.includes("阶层跃迁")) return "逆袭项目型父母";
  if (score.tags.includes("补偿人生")) return "补偿人生型父母";
  if (score.tags.includes("天赋下注")) return "天赋下注型父母";
  if (score.tags.includes("家产路径")) return "家业交接型父母";
  if (score.tags.includes("鸡娃内卷")) return "家长群卷王型父母";
  if (score.tags.includes("松弛感")) return "努力学习松弛型父母";
  if (score.tags.includes("情绪价值")) return "高共情陪伴型父母";
  if (score.tags.includes("DeepSeek陪跑")) return "大模型陪跑型父母";
  if (score.tags.includes("具身智能")) return "未来赛道押注型父母";
  if (score.tags.includes("AI托管")) return "算法托管型父母";
  if (score.tags.includes("小孩哥小孩姐")) return "神童热搜型父母";
  if (score.tags.includes("去班味")) return "反班味预防型父母";
  if (score.tags.includes("丝瓜汤家庭")) return "为你好压迫型父母";
  if (score.tags.includes("数字游民")) return "反工位游牧型父母";
  if (score.tags.includes("谷子经济")) return "爱好消费观察型父母";
  if (score.tags.includes("赛博对账")) return "人生账本型父母";
  if (score.tags.includes("活人感")) return "活人感守护型父母";
  if (score.tags.includes("浪浪山小妖怪")) return "出山焦虑型父母";
  if (score.tags.includes("助我破鼎")) return "爽文逆袭型父母";
  if (score.tags.includes("基础不基础")) return "基础审判型父母";
  if (score.tags.includes("邪修成长")) return "野路子放养型父母";
  if (score.tags.includes("主理人家庭")) return "个人品牌型父母";
  if (score.tags.includes("预制人生")) return "模板人生型父母";
  if (score.tags.includes("来财许愿")) return "搞钱许愿型父母";
  if (score.tags.includes("赛博邪修")) return "赛博邪修型父母";
  if (score.tags.includes("人机共学")) return "人机共学型父母";
  return "把爱说成任务的父母";
}

function describeChild(score) {
  if (score.self >= 64 && score.pressure < 50) return "好奇、敢试、不太服管";
  if (score.academic >= 64 && score.self < 45) return "擅长考试，也擅长隐藏自己";
  if (score.bond >= 64) return "愿意沟通，但需要被认真听见";
  if (score.pressure >= 66) return "敏感、用力、容易把爱听成命令";
  return "普通、摇摆、正在长出自己";
}

function eventSubject(event) {
  if (!event) return "这件事";
  const text = `${event.title}${event.body}`;
  if (/玩水|衣服弄湿|一地水/.test(text)) return "这一地水";
  if (/玩具|拼装|照片|校服|奶茶|家常饭|蛋糕|生日会/.test(text)) return "这个日常小场面";
  if (/志愿|专业|录取|通知书|大学/.test(text)) return "这张入场券";
  if (/排名|分数|月考|错题|考试|一模|刷题/.test(text)) return "这次成绩";
  if (/兴趣|作品|社团|账号|谷子|比赛|工作室|主理人/.test(text)) return "这条支线";
  if (/朋友|同桌|同学|恋爱|生日会|小组/.test(text)) return "这段关系";
  if (/AI|DeepSeek|算法|软件|智能体|机器人/.test(text)) return "这个新工具";
  if (/合同|家业|工作室|合租|简历|职业/.test(text)) return "这条路";
  if (/钱|账|预算|费用|订单/.test(text)) return "这笔账";
  if (/发烧|睡|身体|失眠|请假|撑不住/.test(text)) return "这次停顿";
  if (/房门|撒谎|沉默|小号|头像|顶嘴/.test(text)) return "这道门";
  return "这件事";
}

function eventTone(event) {
  if (event?.type && TYPE_TO_TONE[event.type]) return TYPE_TO_TONE[event.type];
  const text = `${event?.title || ""}${event?.body || ""}`;
  if (/玩水|衣服弄湿|一地水|玩具|照片|校服|奶茶|家常饭|蛋糕|生日会/.test(text)) return "daily";
  if (/排名|分数|月考|错题|考试|一模|高考|中考|刷题|补课|择校|证书/.test(text)) return "academic";
  if (/兴趣|作品|社团|账号|谷子|比赛|器材|教程|工作室|主理人|短视频/.test(text)) return "interest";
  if (/朋友|同桌|同学|恋爱|小组|关系|值日|生日会/.test(text)) return "relation";
  if (/AI|DeepSeek|算法|软件|智能体|机器人/.test(text)) return "tech";
  if (/钱|账|预算|费用|合同|家业|订单|复读机构|合租/.test(text)) return "resource";
  if (/发烧|睡|身体|失眠|请假|撑不住|暂停/.test(text)) return "health";
  if (/房门|撒谎|沉默|小号|头像|顶嘴|反锁|吵/.test(text)) return "conflict";
  return "general";
}

function highStakesName(tone) {
  return {
    academic: "成绩",
    interest: "兴趣",
    relation: "关系",
    tech: "工具",
    resource: "现实成本",
    health: "身体",
    conflict: "冲突"
  }[tone] || "问题";
}

const CORE_CHOICE_IDS = ["press", "explain", "listen", "bargain", "protect", "handover"];
const DISPLAY_CHOICE_COUNT = 4;

const TYPE_TO_TONE = {
  学业压力: "academic",
  家庭控制: "conflict",
  亲子关系: "relation",
  自我边界: "conflict",
  兴趣天赋: "interest",
  同伴关系: "relation",
  技术未来: "tech",
  金钱职业: "resource",
  日常生活: "daily"
};

function toneVerb(tone) {
  return {
    academic: "成绩",
    interest: "兴趣",
    relation: "关系",
    tech: "工具",
    resource: "现实",
    health: "身体",
    conflict: "边界",
    daily: "日常"
  }[tone] || "问题";
}

function makeToneCopy(tone, choiceId, event, subject) {
  const title = event.title;
  const copies = {
    daily: {
      press: ["立刻立规矩", `你先看见湿衣服、脏地面和接下来要收拾的麻烦，于是把笑声按回规矩里。孩子很快停下来了，也很快确认：开心最好不要弄出痕迹。`],
      explain: ["说明为什么要收拾", `你没有直接吼停，而是告诉孩子水会滑、衣服会冷、玩完要一起收拾。规矩还是规矩，但它不再像突然落下来的审判。`],
      listen: ["先看见他的高兴", `你把“快停下”往后放了一步，先问他刚才为什么那么开心。水还是要擦，衣服还是要换，但那一下午没有立刻变成一场批评。`],
      bargain: ["约好玩完一起收拾", `你没有禁止玩水，只约好范围、时间和最后谁来擦地。孩子得到了一点自由，也第一次知道自由后面跟着一块抹布。`],
      protect: ["不把小事上纲上线", `你没有把${subject}直接翻译成“不懂事”。你先把旁人的皱眉挡在外面，让孩子知道，一次弄乱不等于整个人都错了。`],
      handover: ["让他参与收尾", `你把毛巾递给孩子，让他决定先做哪一步。选择很小，但他第一次感觉到：闯出来的快乐，也可以由自己收尾。`],
      invest: ["换个能尽兴的地方", `你没有继续在客厅里较劲，而是给孩子找了一个更适合弄湿、弄乱、弄脏的地方。快乐被允许了，但家里的时间和精力也被多花了一点。`]
    },
    academic: {
      press: ["立刻补上短板", `你把“${title}”拆成分数、排名和下一步计划。孩子得到了一条清楚的路，也听见自己被放进了一个需要修正的表格里。`],
      explain: ["摊开你的焦虑", `你承认自己紧张，不再把焦虑包装成绝对正确。你讲清楚为什么在意${subject}，也给孩子留了一点反驳的位置。`],
      listen: ["先问他哪里卡住", `你没有马上分析卷面或结果，而是问孩子：最难受的是哪一段？${subject}还在，但它不再是房间里唯一有声音的东西。`],
      bargain: ["订一轮小目标", `你们把${subject}压缩成一个短周期目标。它能让人动起来，也会让孩子感觉自由又被拿去抵押了一次。`],
      protect: ["把外界比较挡掉", `你没有把家长群、亲戚和别人家的进度全部转交给孩子。关于“${title}”，家里至少暂时不是第二个考场。`],
      handover: ["让他改一次计划", `你把复盘和下一步交给孩子自己写。计划未必漂亮，但那上面终于有了他的笔迹。`],
      invest: ["追加一笔学习资源", `你为${subject}投入课程、资料或时间。效率被推高了，孩子也更清楚地看见：家里正在为他的结果下注。`],
      pause: ["先把人从分数里拿出来", `你暂停了一轮追问，让孩子先吃饭、睡觉、把身体放回生活里。成绩没有消失，但人没有继续被它吞掉。`]
    },
    interest: {
      press: ["把喜欢变成赛道", `你开始追问“${title}”能不能比赛、能不能证明、能不能走远。喜欢被你看重了，也被你悄悄装上了计分器。`],
      explain: ["讲清投入和代价", `你把时间、钱和机会成本摊开说，没有把支持伪装成无限。孩子第一次知道，被允许喜欢也需要面对现实。`],
      listen: ["问他到底喜欢什么", `你没有只问值不值得，而是问孩子喜欢的是过程、同伴、成果，还是被看见的那一刻。${subject}因此变得具体了一点。`],
      bargain: ["给热爱设试用期", `你们约定一段时间认真试。它保住了${subject}，也让孩子知道热爱在家里需要先通过试用。`],
      protect: ["先护住那点亮", `你没有急着让评价、流量或证书定义“${title}”。那一点亮暂时还属于孩子，不急着拿出去证明。`],
      handover: ["让他自己做方案", `你把课程、预算、时间表或发布节奏交给孩子。你还在旁边，但这条支线开始由他自己主理。`],
      invest: ["为支线追加资源", `你为${subject}多付出一笔资源。孩子看见你认真支持，也看见这份支持背后会变成期待。`],
      sideQuest: ["允许它长成支线", `你没有马上把${subject}塞回主线，而是允许它占用一点时间。它不保证分数，却可能长出一个更像孩子自己的方向。`]
    },
    relation: {
      press: ["要求立刻处理清楚", `你把“${title}”当成一个必须马上纠正的关系问题。孩子照做了一部分，也更谨慎地收起了没说完的话。`],
      explain: ["说出你的边界", `你没有直接审判，而是把担心、底线和信任讲出来。孩子未必服气，但知道这不是一场单方面判决。`],
      listen: ["先听完整经过", `你没有抢着替孩子定性，而是让他把人、话和当时的尴尬说完。${subject}开始从“问题”变回一个真实场景。`],
      bargain: ["约定一条相处规则", `你们没有解决所有情绪，只先约定下一次怎么说、怎么退、怎么求助。规则很小，但比互相猜测好一点。`],
      protect: ["替他保留体面", `你没有把“${title}”闹到所有人都知道。孩子可能还会犯错，但至少体面没有被你亲手撕开。`],
      handover: ["让他自己回应一次", `你把关系里的下一句话交给孩子自己说。你很想替他稳妥处理，但这一次只站在后面。`],
      repair: ["先修补你们之间", `你暂时不急着解决${subject}，而是先承认这件事已经伤到你们的关系。进度慢了，但孩子看见你没有只维护自己的正确。`]
    },
    tech: {
      press: ["把工具纳入成绩", `你马上追问“${title}”能不能提高效率、能不能变成优势。新工具被接纳了，也迅速被并入了竞争。`],
      explain: ["讨论边界和风险", `你把作弊、依赖、隐私和判断力都摆到桌面上。孩子听得有点烦，但至少知道你不是只会说“不许用”。`],
      listen: ["让他演示一次", `你没有先下结论，而是让孩子把流程、提示词或作品打开给你看。你不一定全懂，但开始看见他怎么思考。`],
      bargain: ["约定使用规则", `你们给${subject}设了规则：能辅助，不能替代；能提速，不能省掉判断。规则不完美，但比暗中使用好。`],
      protect: ["不把新工具妖魔化", `你没有把“${title}”直接归为偷懒或投机。孩子松了一口气，也更愿意告诉你他到底怎么用。`],
      handover: ["让他保留判断", `你提醒孩子最后要自己署名、自己负责，然后把选择权还给他。工具在场，但人没有退场。`],
      invest: ["补一门工具课", `你为${subject}投入课程、设备或资料。孩子获得了更好的入口，也感到这门新技能从兴趣变成了任务。`]
    },
    resource: {
      press: ["按现实成本决策", `你把“${title}”放进预算、稳定性和回报里衡量。孩子听见现实，也感觉自己的愿望被先折算成了一笔账。`],
      explain: ["把账摊开讲", `你没有只说贵或不靠谱，而是把家里的余量、风险和取舍讲清楚。孩子第一次看见选择背后的现实地板。`],
      listen: ["先听他的理由", `你让孩子把为什么想要${subject}说完。你仍然担心，但至少没有把所有陌生路线直接判成不懂事。`],
      bargain: ["设一个试错期限", `你们给${subject}设了期限、预算和退出条件。它不浪漫，但为未知留下了一小块可以试的地方。`],
      protect: ["不急着否定体面", `你没有马上用稳定、名声或亲戚眼光压下“${title}”。孩子暂时不用为了你的体面放弃自己的解释。`],
      handover: ["让他承担一部分成本", `你把一部分预算、时间或后果交给孩子自己管理。支持还在，但不再是无底线代付。`],
      invest: ["动用家庭资源", `你动用钱、时间或关系，把“${title}”往前推了一截。效果很快出现，代价也很快出现：家里的余量被削薄了一层。`]
    },
    health: {
      press: ["继续往前推", `你把“${title}”理解成可以忍一忍的插曲。计划没有停，但孩子开始怀疑自己的不舒服是不是不够重要。`],
      explain: ["讲清为什么担心", `你承认自己怕耽误，也承认身体不是机器。孩子听见你的矛盾，比只听见命令要轻一点。`],
      listen: ["先问身体怎么了", `你没有急着判断真假，而是让孩子描述哪里累、哪里痛、哪里撑不住。身体第一次被认真当作答案的一部分。`],
      bargain: ["定一个恢复条件", `你们约定休息、复查和恢复后的节奏。它仍然有目标感，但至少不是硬扛到底。`],
      protect: ["替他挡掉催促", `你帮孩子挡住一些打卡、比较和外界进度。那一刻，身体不用再为所有人的焦虑让路。`],
      handover: ["让他学着报告状态", `你把一部分身体管理交给孩子：什么时候停、什么时候说、什么时候求助。自由从照顾自己开始。`],
      pause: ["先让人停下来", `你承认现在继续推进只会透支，于是给“${title}”按下暂停。世界没有因此让路，但孩子终于不用立刻证明自己没事。`]
    },
    conflict: {
      press: ["把边界压回规矩", `你把“${title}”当成必须纠正的越界。秩序很快恢复了一点，孩子也更清楚哪里不能再让你看见。`],
      explain: ["把底线说清楚", `你没有只靠音量赢，而是说清楚什么不能接受、你为什么害怕。孩子未必认同，但争吵少了一点审判味。`],
      listen: ["先听反抗背后是什么", `你把火气往后压了一步，问孩子为什么非要这样。答案不一定好听，但比沉默更接近真实。`],
      bargain: ["换一条可执行约定", `你们把冲突改写成一条具体约定：什么时候说、怎么说、做到什么程度。它不解决全部，但先止住失控。`],
      protect: ["不把冲突公开处刑", `你没有把“${title}”拿去群聊、饭桌或亲戚面前审判。孩子保住一点体面，也保住一点回来谈的可能。`],
      handover: ["让他承担后果", `你把选择和后果一起交出去。孩子第一次发现，自由不是没人管，而是要自己接住。`],
      repair: ["先修补你们之间", `你暂时不急着证明谁对，而是先处理裂缝。问题还在，但家没有继续漏风。`]
    },
    general: {
      press: ["立刻处理问题", `你把“${title}”变成一个需要马上解决的任务。事情推进了，孩子也听见你的在意首先落在结果上。`],
      explain: ["把你的想法讲清楚", `你尽量把担心、期待和现实说完整。孩子未必马上接受，但至少没有只收到一句命令。`],
      listen: ["先听孩子说完", `你把判断往后放了一步，让孩子先说完这件事在他那里是什么样子。房间里多了一点余地。`],
      bargain: ["定一个临时办法", `你们先订下一个能执行的小办法。它不完美，但让双方都能从僵住的地方往前挪一点。`],
      protect: ["先挡掉外部噪音", `你没有把所有评价都转交给孩子。家短暂地像一个可以退回来的地方。`],
      handover: ["让孩子试着决定", `你把一小部分决定权递给孩子，也把不确定性递了出去。你仍在旁边，但没有替他签字。`]
    }
  };
  const contextual = {
    invest: [`为${subject}追加资源`, `你动用钱、时间或关系，把“${title}”往前推了一截。效果很快出现，代价也很快出现：家里的余量被削薄了一层。`],
    repair: ["先修补你们之间", `你暂时不急着解决${subject}，而是先承认这件事已经伤到你们的关系。进度慢了，但孩子看见你没有只维护自己的正确。`],
    sideQuest: ["允许它长成支线", `你没有马上把${subject}塞回主线，而是允许它占用一点时间。它不保证分数，却可能长出一个更像孩子自己的方向。`],
    pause: ["让这一轮慢下来", `你承认现在继续推进只会透支，于是给“${title}”按下暂停。世界没有因此让路，但孩子终于不用立刻证明自己没事。`]
  };
  return (copies[tone] && copies[tone][choiceId]) || contextual[choiceId] || copies.general[choiceId] || null;
}

function makeChoiceCopy(stage, event, choiceId, base, run) {
  if (!event) return null;
  const subject = eventSubject(event);
  const tone = eventTone(event);
  const copy = makeToneCopy(tone, choiceId, event, subject);
  if (!copy) return null;
  const traitLine = run?.trait?.id === "stubborn" && ["press", "bargain"].includes(choiceId)
    ? " 这个孩子不太会乖乖吞下安排，所以反弹来得更快。"
    : "";
  return [copy[0], `${copy[1]}${traitLine}`];
}

function makeChildFeedback(choiceId, event, score, run) {
  const subject = eventSubject(event);
  const tone = eventTone(event);
  if (tone === "daily") {
    const dailyLines = {
      press: ["孩子很快不笑了，低头看着水迹，像在确认自己是不是又添了麻烦。", "孩子停下来换衣服，之后很久都没有再把快乐弄得那么响。"],
      explain: ["孩子点点头，抱着毛巾说：“那我擦这里。”规矩第一次没有完全盖住开心。", "孩子听懂了一半，至少知道你不是讨厌他开心。"],
      listen: ["孩子立刻讲起水花像什么，讲得乱七八糟，但眼睛还亮着。", "孩子笑着说：“刚才真的很好玩。”然后愿意跟你一起收拾。"],
      bargain: ["孩子认真点头，像签下一份关于水和抹布的儿童版合约。", "孩子答应收拾，只是偷偷问：“那下次还能玩吗？”"],
      protect: ["孩子看了看你，像确认这次没有被小题大做。", "孩子松了一口气，快乐没有被立刻判成错误。"],
      handover: ["孩子接过毛巾，擦得很慢，但那是他第一次给自己的快乐收尾。", "孩子选了先换衣服，再回来擦地，选择很小，却很像练习负责。"],
      invest: ["孩子听见还能换个地方玩，眼睛亮了一下，也看见你为这份尽兴多绕了一步。"]
    };
    const pool = dailyLines[choiceId] || ["孩子看着你，等你决定这到底是一场错误，还是一个下午。"];
    return pool[Math.floor((run?.random?.() || Math.random()) * pool.length)];
  }
  const toneFeedback = {
    academic: {
      press: [`孩子说：“我知道要提分，可我有时候觉得自己只剩下分数。”`, `孩子把${subject}记进计划表，也把害怕藏进了下一页。`],
      explain: [`孩子听完后说：“你可以担心，但能不能别一担心就像我完了？”`, "孩子没有立刻轻松，但愿意继续把卷子摊开。"],
      listen: [`孩子说：“我不是不想学，我是不知道从哪里开始不怕。”`, "孩子第一次先说状态，再说分数。"],
      bargain: [`孩子点头接受目标，也小声问：“如果没做到，是不是又要重新证明我值得？”`, `孩子把${subject}换算成了下一次交换。`],
      protect: [`孩子松了一口气：“今天能不能先不要问别人考多少？”`, "外面的比较被关小后，孩子终于敢承认自己累。"],
      handover: [`孩子盯着自己写的计划，说：“那这次我自己改。”`, "计划没有更完美，但孩子的手没有立刻缩回去。"],
      invest: [`孩子看见你投入的资源，压力也跟着变得更贵了一点。`],
      pause: [`孩子说：“我睡醒以后再学，行吗？”`]
    },
    interest: {
      press: [`孩子说：“我只是喜欢，不是每个喜欢都想拿奖。”`, `孩子继续做了，只是作品里少了一点乱来的劲。`],
      explain: [`孩子问：“如果它暂时没用，你还会让我继续吗？”`, "孩子第一次把热爱和成本放在同一句话里。"],
      listen: [`孩子讲起细节时越说越快，你发现他不是三分钟热度，而是真的有一个小世界。`],
      bargain: [`孩子保住了支线，也学会了先交成绩再换喜欢。`],
      protect: [`孩子说：“谢谢你没有马上拿它去跟别人比。”`],
      handover: [`孩子开始自己排时间表，排得不成熟，但很认真。`],
      invest: [`孩子眼睛亮了一下，又很快问：“那我是不是必须做出点什么？”`],
      sideQuest: [`孩子说：“那我能不能真的试到做完？”`]
    },
    relation: {
      press: [`孩子说“知道了”，但把最关键的那一段关系藏了起来。`],
      explain: [`孩子听见了你的底线，也试探着说出自己的底线。`],
      listen: [`孩子终于把人名、委屈和难堪说完整，没有马上退回“没事”。`],
      bargain: [`孩子接受规则，也确认有些亲密需要先写成条款才被允许。`],
      protect: [`孩子说：“这次你没有让我当众难堪。”`],
      handover: [`孩子问：“如果我处理得不好，你会不会又说早知道？”`],
      repair: [`孩子说：“你先听我这件事，我就还愿意听你下一句。”`]
    },
    tech: {
      press: [`孩子说：“所以连这个也要变成提分工具吗？”`],
      explain: [`孩子开始认真区分辅助和代替，虽然嘴上还嫌你想太多。`],
      listen: [`孩子把屏幕转向你，第一次像给同伴一样解释自己的方法。`],
      bargain: [`孩子接受规则，也偷偷松了一口气：至少不用再躲着用了。`],
      protect: [`孩子说：“我以为你会直接说这是偷懒。”`],
      handover: [`孩子点点头：“那最后算我的判断，不算工具的。”`],
      invest: [`孩子得到了更好的工具，也感觉这个兴趣突然正式得有点重。`]
    },
    resource: {
      press: [`孩子安静下来，像在学习把愿望先换算成成本。`],
      explain: [`孩子听懂了一部分账，也听懂了你不是单纯反对。`],
      listen: [`孩子把想法说完以后，第一次不像是在请求批准，而像是在提出方案。`],
      bargain: [`孩子接受期限，也知道这条路暂时还在试用期。`],
      protect: [`孩子说：“你可以不懂，但谢谢你没马上说丢人。”`],
      handover: [`孩子开始算自己的那一份，算得慢，却很郑重。`],
      invest: [`孩子看见家里为他让出来的余量，开心里多了一点亏欠。`]
    },
    health: {
      press: [`孩子没有再说不舒服，只是动作慢得像没电。`],
      explain: [`孩子听见你的矛盾，终于不用把身体不适解释成偷懒。`],
      listen: [`孩子小声描述哪里难受，像终于获得了报告身体的资格。`],
      bargain: [`孩子接受恢复计划，也确认休息不是彻底掉队。`],
      protect: [`孩子说：“今天可以先不追上别人吗？”`],
      handover: [`孩子开始学着说“我现在不行”，这句话很小，也很难。`],
      pause: [`孩子说：“我不是放弃，我只是想先睡一觉。”`]
    },
    conflict: {
      press: [`孩子服从了，但眼神里把下一次沟通往后撤了一步。`],
      explain: [`孩子没有马上认错，但至少知道你不是只想压过他。`],
      listen: [`孩子说得很冲，可你听见冲撞下面还有没被接住的委屈。`],
      bargain: [`孩子接受了约定，也试探这次规则会不会只约束他一个人。`],
      protect: [`孩子保住了体面，才勉强保住回来谈的可能。`],
      handover: [`孩子接住后果时有点慌，但没有把选择还给你。`],
      repair: [`孩子说：“我不是要赢，我只是想让你知道我也会痛。”`]
    }
  };
  const specific = toneFeedback[tone]?.[choiceId];
  if (specific) return specific[Math.floor((run?.random?.() || Math.random()) * specific.length)];
  const stressed = score.pressure >= 72;
  const distant = score.bond < 42;
  const selfStrong = score.self >= 66 || run?.trait?.id === "stubborn";
  const lines = {
    press: stressed
      ? [`孩子说：“我知道要努力，可我现在一听见${subject}就喘不过气。”`, "孩子没有反驳，只是把下一句话咽了回去。"]
      : [`孩子点点头，说：“好，我再试一次。”但声音里少了一点亮。`, `孩子把${subject}收进书包，也把委屈一起收了进去。`],
    explain: distant
      ? [`孩子说：“你讲得都对，可我还是觉得你没站在我这边。”`, "孩子听完了，但没有立刻靠近。"]
      : [`孩子说：“那你下次能不能先这样跟我说？”`, "孩子没有完全同意，但愿意继续谈。"],
    listen: selfStrong
      ? [`孩子说：“你先别急着帮我定义，我可以自己说。”`, "孩子第一次把话说完整，没有马上退回沉默里。"]
      : [`孩子小声说：“我以为你会骂我。”`, "孩子多说了两句，像试探一块地面能不能站。"],
    bargain: [`孩子说：“所以我还是要先证明自己，才配有一点选择。”`, `孩子接受了条件，也学会了把${subject}换算成筹码。`],
    protect: [`孩子说：“这次你没有把我推出去。”`, "孩子松了一口气，但也在看你会不会秋后算账。"],
    handover: [`孩子说：“那如果我选错了，你还会在吗？”`, `孩子接过${subject}，手有点抖，但没有还回来。`],
    invest: [`孩子看见你花掉的余量，小声说：“是不是因为我，家里又紧了一点？”`, "资源把路垫平了一些，也让孩子背上新的亏欠感。"],
    repair: [`孩子说：“我不是一定要你让步，我只是想知道你还听得见我。”`, "你们没有立刻解决问题，但门缝重新开了一点。"],
    sideQuest: [`孩子眼睛亮了一下：“那我能不能真的试到做完？”`, `这条支线暂时没有成绩，却让孩子像自己多了一点。`],
    pause: [`孩子说：“我不是不想努力，我只是想先睡一觉。”`, "暂停让计划慢了下来，也让人重新回到计划前面。"]
  };
  const pool = lines[choiceId] || [`孩子沉默了一会儿，像在重新理解${subject}和你的关系。`];
  return pool[Math.floor((run?.random?.() || Math.random()) * pool.length)];
}

function collectDeltas(beforeScore, afterScore, beforeResources, afterResources) {
  const names = { academic: "学业", self: "自我", bond: "亲密", pressure: "压力", money: "金钱", time: "时间", patience: "耐心" };
  return Object.keys(names)
    .map(key => {
      const before = beforeScore[key] ?? beforeResources[key];
      const after = afterScore[key] ?? afterResources[key];
      const delta = (after || 0) - (before || 0);
      return delta ? `${names[key]}${delta > 0 ? "+" : ""}${delta}` : "";
    })
    .filter(Boolean);
}

function weightedEvent(stage, score, random, records = [], run = null) {
  const usedTitles = new Set(records.map(record => record.title));
  const stageKeys = [stage.id, ...(stage.routeKeys || [])];

  if (run?.twistSteps?.has(records.length)) {
    const twists = TWIST_EVENTS[run.challenge.id] || TWIST_EVENTS.none;
    const availableTwists = twists.filter(event => !usedTitles.has(event.title));
    if (availableTwists.length) {
      return { ...pickOne(availableTwists, random), routeTag: run.challenge.name };
    }
  }

  const corePool = content.stages
    .filter(coreStage => stageKeys.includes(coreStage.id))
    .flatMap(coreStage => coreStage.events);
  const supplementalPool = stageKeys.flatMap(key =>
    (content.supplementalEvents?.[key] || []).map(event => ({ ...event, supplemental: true }))
  );
  const rawRoutePool = score.tags.flatMap(tag =>
    stageKeys.flatMap(key =>
      (content.routeEvents[tag]?.[key] || []).map(event => ({ ...event, routeTag: tag }))
    )
  );
  const routePool = rawRoutePool.filter(event => !usedTitles.has(event.title));
  let pool = stage.events.concat(corePool, supplementalPool, routePool).filter(event => !usedTitles.has(event.title));

  if (!pool.length) {
    pool = stage.events.concat(corePool, supplementalPool, rawRoutePool);
  }

  if (supplementalPool.length && random() < 0.34) {
    const availableSupplemental = supplementalPool.filter(event => !usedTitles.has(event.title));
    if (availableSupplemental.length) {
      return pickOne(availableSupplemental, random);
    }
  }

  if (routePool.length && random() < 0.38) {
    return routePool[Math.floor(random() * routePool.length)];
  }

  const weighted = [];
  pool.forEach(event => {
    let weight = 3;
    event.tags.forEach(tag => {
      if (score.tags.includes(tag)) weight += routePool.includes(event) ? 14 : 5;
    });
    if (routePool.includes(event)) weight += 8;
    if (event.supplemental) weight += 9;
    if (score.pressure >= 68 && /排名|重点|离家|退场|撒谎/.test(event.title)) weight += 3;
    if (score.self >= 62 && /秘密|兴趣|小摊|入场券|退赛/.test(event.title)) weight += 3;
    if (score.bond >= 62 && /故事|作文|和解|空房间/.test(event.title)) weight += 3;
    if (run?.trait?.id === "creative" && /作品|兴趣|社团|画|支线|账号|谷子|邪修/.test(event.title)) weight += 5;
    if (run?.trait?.id === "exam" && /考试|排名|分数|错题|复习|录取/.test(event.title)) weight += 5;
    if (run?.trait?.id === "social" && /朋友|同桌|聊天|同学|小组|关系/.test(event.title)) weight += 5;
    if ((run?.resources?.money || 0) < 35 && /钱|账|预算|补课|费用|性价比|订单/.test(event.title)) weight += 5;
    if ((run?.resources?.patience || 0) < 30 && /顶嘴|反锁|撒谎|沉默|房门|争/.test(event.title)) weight += 4;
    for (let index = 0; index < weight; index += 1) weighted.push(event);
  });
  return weighted[Math.floor(random() * weighted.length)];
}

function buildRun(wish, seed, mode) {
  const random = createRandom(`${wish}|${seed}`);
  const score = parseWish(wish, content.keywordRules);
  const trait = pickOne(CHILD_TRAITS, random);
  const family = pickOne(FAMILY_PROFILES, random);
  const challenge = pickOne(RUN_CHALLENGES, random);
  const resources = { ...family.resources };

  applyEffects(score, trait.effects);
  applyEffects(score, family.effects);
  applyResourceDelta(resources, trait.resources);

  applyEffects(score, {
    academic: Math.floor(random() * 17) - 7,
    self: Math.floor(random() * 17) - 8,
    bond: Math.floor(random() * 17) - 8,
    pressure: Math.floor(random() * 15) - 5
  });

  const selectedStages = mode === "quick" ? content.stages : content.detailedStages;
  const planned = selectedStages.map(stage => ({ stage, event: null }));
  const twistSteps = makeTwistSteps(planned.length, random, mode === "quick" ? 1 : 4);

  return {
    wish,
    seed,
    mode,
    random,
    score,
    parent: describeParent(score),
    child: describeChild(score),
    trait,
    family,
    challenge,
    resources,
    twistSteps,
    planned,
    step: 0,
    records: [],
    ending: null
  };
}

function getChoice(stage, choiceId, event = null, run = null) {
  const base = content.responseTypes[choiceId] || CONTEXTUAL_CHOICES[choiceId];
  const copyKey = [stage.id, ...(stage.routeKeys || [])].find(key => content.stageResponseCopy[key]?.[choiceId]);
  const copy = content.stageResponseCopy[copyKey]?.[choiceId];
  const eventCopy = makeChoiceCopy(stage, event, choiceId, base, run);
  return {
    id: choiceId,
    label: eventCopy?.[0] || copy?.[0] || base.label,
    text: eventCopy?.[1] || copy?.[1] || base.text,
    effects: base.effects,
    resources: base.resources || {},
    feedback: makeChildFeedback(choiceId, event, run?.score || {}, run)
  };
}

function getChoicePoolIds(event, run) {
  const ids = [...event.choices, ...CORE_CHOICE_IDS];
  const tone = eventTone(event);
  const canInvest = ["academic", "interest", "resource", "tech"].includes(tone) || /报名|续费|器材|补课|择校|志愿|软件|合同|家业|工作室|复读|预算|费用/.test(`${event.title}${event.body}`);
  const canRepair = ["relation", "conflict", "health"].includes(tone) || (event.base?.bond || 0) <= -4;
  const canSideQuest = ["interest", "tech", "resource"].includes(tone) || /作品|账号|社团|支线|教程|工作室|短视频|谷子|车票|合同/.test(`${event.title}${event.body}`);
  const canPause = ["academic", "health", "conflict"].includes(tone) || (event.base?.pressure || 0) >= 7;

  if (canInvest && (run.resources.money || 0) >= 45 && (run.score.academic < 58 || run.score.pressure >= 65)) ids.push("invest");
  if (canRepair && (run.resources.patience || 0) >= 35 && (run.score.bond < 55 || run.score.pressure >= 68)) ids.push("repair");
  if (canSideQuest && (run.trait.id === "creative" || run.score.self >= 62) && (run.resources.time || 0) >= 30) ids.push("sideQuest");
  if (canPause && (run.score.pressure >= 74 || run.challenge.id === "health")) ids.push("pause");

  const unique = [...new Set(ids)];
  const missingCore = CORE_CHOICE_IDS.filter(choiceId => !unique.includes(choiceId));
  return unique.concat(missingCore).slice(0, Math.max(6, unique.length));
}

function choiceWeight(choiceId, event, run) {
  const tone = eventTone(event);
  let weight = 10;

  if (event.choices.includes(choiceId)) weight += 8;
  if (run.score.pressure >= 70 && ["listen", "protect", "pause", "repair"].includes(choiceId)) weight += 4;
  if (run.score.bond < 45 && ["listen", "repair", "explain"].includes(choiceId)) weight += 4;
  if (run.score.academic >= 65 && ["press", "bargain", "invest"].includes(choiceId)) weight += 3;
  if (run.score.self >= 64 && ["handover", "sideQuest", "listen"].includes(choiceId)) weight += 4;
  if (run.resources.money < 38 && choiceId === "invest") weight -= 8;
  if (run.resources.patience < 32 && choiceId === "repair") weight -= 5;
  if (run.trait.id === "stubborn" && ["press", "bargain"].includes(choiceId)) weight -= 2;
  if (run.trait.id === "exam" && tone === "academic" && ["press", "bargain", "invest"].includes(choiceId)) weight += 3;
  if (run.trait.id === "creative" && ["sideQuest", "handover", "listen"].includes(choiceId)) weight += 3;
  if (tone === "daily" && ["invest", "pause", "sideQuest"].includes(choiceId)) weight -= 6;

  return Math.max(1, weight);
}

function weightedSampleChoiceIds(pool, count, event, run) {
  const available = [...pool];
  const picked = [];
  while (picked.length < count && available.length) {
    const total = available.reduce((sum, choiceId) => sum + choiceWeight(choiceId, event, run), 0);
    let roll = run.random() * total;
    const index = available.findIndex(choiceId => {
      roll -= choiceWeight(choiceId, event, run);
      return roll <= 0;
    });
    picked.push(available.splice(index < 0 ? available.length - 1 : index, 1)[0]);
  }
  return picked;
}

function getChoiceIds(event, run) {
  const pool = getChoicePoolIds(event, run);
  const count = Math.min(pool.length, DISPLAY_CHOICE_COUNT + (run.score.pressure >= 82 ? 1 : 0));
  return weightedSampleChoiceIds(pool, count, event, run);
}

function pickEnding(score) {
  score.tags = [...new Set(score.tags)];
  const defaultEnding = content.endings.find(ending => ending.id === "unnamed");
  const matches = content.endings.filter(ending => ending.id !== "unnamed" && ending.condition(score));
  return matches[matches.length - 1] || defaultEnding;
}

function describeRouteLine(tags) {
  const active = tags.filter(tag => content.routeEvents[tag]);
  if (!active.length) return "普通家庭日常线";
  if (active.length === 1) return `${active[0]}路线`;
  return `${active.slice(0, 2).join(" + ")}混合路线`;
}

function getEndingCount() {
  return content.endings.length;
}

export {
  applyEffects,
  applyResourceDelta,
  buildRun,
  clamp,
  describeChild,
  describeRouteLine,
  collectDeltas,
  getChoice,
  getChoiceIds,
  getChoicePoolIds,
  getEndingCount,
  makeSeed,
  pickEnding,
  weightedEvent
};
