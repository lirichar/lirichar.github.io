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
    { title: "突然转学", body: "家里因为工作搬到另一个区。孩子重新进入一个班级，也重新学习怎么介绍自己。", tags: ["同伴关系", "自我边界"], base: { academic: -4, self: 5, pressure: 6, bond: -2 }, choices: ["protect", "listen", "handover"], twist: true },
    { title: "旧朋友断线", body: "旧同学的聊天慢慢变少。孩子说没事，但头像很久没有再亮。", tags: ["关系想象", "情绪价值"], base: { self: 3, pressure: 4, bond: -4 }, choices: ["listen", "protect", "explain"], twist: true }
  ],
  health: [
    { title: "身体按下暂停键", body: "医生建议休息一段时间。那一天，所有计划都被迫给身体让路。", tags: ["松弛感", "活人感"], base: { academic: -7, pressure: -6, bond: 4, self: 3 }, choices: ["press", "pause", "repair"], twist: true },
    { title: "失眠周", body: "孩子连续几天睡不好。你终于发现，努力也需要一具能撑住的身体。", tags: ["情绪价值", "鸡娃内卷"], base: { academic: -3, pressure: 8, bond: -2 }, choices: ["press", "pause", "listen"], twist: true }
  ],
  viral: [
    { title: "作品突然出圈", body: "孩子的一条作品被很多人转发。高兴之后，你们很快发现，被看见也会变成新的压力。", tags: ["主理人家庭", "谷子经济"], base: { self: 9, pressure: 7, academic: -3 }, choices: ["press", "protect", "sideQuest"], twist: true },
    { title: "评论区第一次很吵", body: "陌生人的夸奖和挑刺一起涌来。孩子第一次知道，公共评价没有下课铃。", tags: ["情绪价值", "活人感"], base: { self: 4, pressure: 8, bond: -2 }, choices: ["protect", "repair", "handover"], twist: true }
  ],
  layoff: [
    { title: "家里收入变少", body: "一个成年人带回坏消息。补课、兴趣班和旅行突然都需要重新排序。", tags: ["赛博对账", "补偿人生"], base: { academic: -3, pressure: 9, bond: -3 }, choices: ["invest", "explain", "repair"], twist: true, resourceDelta: { money: -18, patience: -5 } },
    { title: "预算会议", body: "你们第一次认真讨论钱。孩子没有完全听懂，却听懂了有些愿望要排队。", tags: ["阶层跃迁", "赛博对账"], base: { self: 4, pressure: 6, bond: -1 }, choices: ["explain", "handover", "repair"], twist: true, resourceDelta: { money: -10, time: -3 } }
  ],
  teacher: [
    { title: "关键老师出现", body: "一个老师没有只看成绩，而是认真指出孩子哪里有光。那句话在孩子心里待了很久。", tags: ["天赋下注", "情绪价值"], base: { academic: 3, self: 10, pressure: -4, bond: 2 }, choices: ["press", "protect", "sideQuest"], twist: true },
    { title: "一次被认真对待", body: "孩子交上去的东西没有被敷衍。有人认真看完，也认真给了反馈。", tags: ["活人感", "主理人家庭"], base: { self: 9, pressure: -2, bond: 2 }, choices: ["listen", "sideQuest", "handover"], twist: true }
  ],
  none: [
    { title: "平静的一年", body: "这一年没有大事。只是一些很小的反应，悄悄把关系推向不同方向。", tags: ["日常生活"], base: { pressure: -2, bond: 2, self: 2 }, choices: ["listen", "explain", "handover"], twist: true }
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
  if (/钱|账|预算|费用|合同|家业|订单/.test(text)) return "这笔账";
  if (/发烧|睡|身体|失眠|请假|撑不住/.test(text)) return "这次停顿";
  if (/房门|撒谎|沉默|小号|头像|顶嘴/.test(text)) return "这道门";
  return "这件事";
}

function eventTone(event) {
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

function makeChoiceCopy(stage, event, choiceId, base, run) {
  if (!event) return null;
  const subject = eventSubject(event);
  const tone = eventTone(event);
  const highStakes = highStakesName(tone);
  const copies = {
    press: [
      tone === "daily" ? "立刻立规矩" : `把${subject}拉回正轨`,
      tone === "daily"
        ? `你先看见湿衣服、脏地面和接下来要收拾的麻烦，于是把笑声按回规矩里。孩子很快停下来了，也很快确认：开心最好不要弄出痕迹。`
        : `你把“${event.title}”重新解释成需要立刻处理的${highStakes}问题。孩子也听懂了：这一次，结果比感受更先被看见。`
    ],
    explain: [
      tone === "daily" ? "说明为什么要收拾" : `把你的担心讲明白`,
      tone === "daily"
        ? `你没有直接吼停，而是告诉孩子水会滑、衣服会冷、玩完要一起收拾。规矩还是规矩，但它不再像突然落下来的审判。`
        : `你没有只丢下一句“我是为你好”，而是把害怕、现实和底线摊开说。孩子未必同意，但至少知道你不是只想赢过他。`
    ],
    listen: [
      tone === "daily" ? "先看见他的高兴" : `先听孩子怎么说`,
      tone === "daily"
        ? `你把“快停下”往后放了一步，先问他刚才为什么那么开心。水还是要擦，衣服还是要换，但那一下午没有立刻变成一场批评。`
        : `你把判断往后放了一步，让孩子先说完“${event.title}”到底怎么发生在他身上。问题没有立刻消失，但房间里多了一点能呼吸的空隙。`
    ],
    bargain: [
      tone === "daily" ? "约好玩完一起收拾" : `订一个临时约定`,
      tone === "daily"
        ? `你没有禁止玩水，只约好范围、时间和最后谁来擦地。孩子得到了一点自由，也第一次知道自由后面跟着一块抹布。`
        : `你们把${subject}写成一份短合同：可以试，但要有条件。它暂时管用，也悄悄提醒孩子，自由常常需要拿表现来换。`
    ],
    protect: [
      tone === "daily" ? "不把小事上纲上线" : `先替孩子挡一下`,
      tone === "daily"
        ? `你没有把这一地水直接翻译成“不懂事”。你先把旁人的皱眉挡在外面，让孩子知道，一次弄乱不等于整个人都错了。`
        : `你没有把外面的评价原封不动转交给孩子。关于“${event.title}”，你先关小了噪音，让家短暂地像一个能退回来的地方。`
    ],
    handover: [
      tone === "daily" ? "让他参与收尾" : `把决定权递过去`,
      tone === "daily"
        ? `你把毛巾递给孩子，让他决定先换衣服还是先擦地。选择很小，但他第一次感觉到：闯出来的快乐，也可以由自己收尾。`
        : `你把${subject}的一部分选择交给孩子，也把不确定性一起交出去。你仍然在旁边，但这一次没有替他签字。`
    ],
    invest: [
      tone === "daily" ? "换个能尽兴的地方" : `为${subject}追加资源`,
      tone === "daily"
        ? `你没有继续在客厅里较劲，而是给孩子找了一个更适合弄湿、弄乱、弄脏的地方。快乐被允许了，但家里的时间和精力也被多花了一点。`
        : `你动用钱、时间或关系，把“${event.title}”往前推了一截。效果很快出现，代价也很快出现：家里的余量被削薄了一层。`
    ],
    repair: [
      `先修补你们之间`,
      `你暂时不急着解决${subject}，而是先承认这件事已经伤到你们的关系。进度慢了，但孩子看见你没有只维护自己的正确。`
    ],
    sideQuest: [
      `允许它长成支线`,
      `你没有马上把${subject}塞回主线，而是允许它占用一点时间。它不保证分数，却可能长出一个更像孩子自己的方向。`
    ],
    pause: [
      `让这一轮慢下来`,
      `你承认现在继续推进只会透支，于是给“${event.title}”按下暂停。世界没有因此让路，但孩子终于不用立刻证明自己没事。`
    ]
  };
  const copy = copies[choiceId];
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

function getChoiceIds(event, run) {
  const ids = [...event.choices];
  const tone = eventTone(event);
  const canInvest = ["academic", "interest", "resource", "tech"].includes(tone) || /报名|续费|器材|补课|择校|志愿|软件|合同|家业|工作室|复读|预算|费用/.test(`${event.title}${event.body}`);
  const canRepair = ["relation", "conflict", "health"].includes(tone) || (event.base?.bond || 0) <= -4;
  const canSideQuest = ["interest", "tech", "resource"].includes(tone) || /作品|账号|社团|支线|教程|工作室|短视频|谷子|车票|合同/.test(`${event.title}${event.body}`);
  const canPause = ["academic", "health", "conflict"].includes(tone) || (event.base?.pressure || 0) >= 7;

  if (canInvest && (run.resources.money || 0) >= 45 && (run.score.academic < 58 || run.score.pressure >= 65)) ids.push("invest");
  if (canRepair && (run.resources.patience || 0) >= 35 && (run.score.bond < 55 || run.score.pressure >= 68)) ids.push("repair");
  if (canSideQuest && (run.trait.id === "creative" || run.score.self >= 62) && (run.resources.time || 0) >= 30) ids.push("sideQuest");
  if (canPause && (run.score.pressure >= 74 || run.challenge.id === "health")) ids.push("pause");

  return [...new Set(ids)].slice(0, 4);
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
  getEndingCount,
  makeSeed,
  pickEnding,
  weightedEvent
};
