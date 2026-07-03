const EVENT_TYPES = {
  academic: {
    label: "学业压力",
    tags: ["名校执念", "鸡娃内卷", "助我破鼎"],
    keywords: /排名|考试|分数|错题|月考|周测|复习|清北|奥数|择校|中考|高考|录取|证书|补课/
  },
  family: {
    label: "家庭控制",
    tags: ["控制语气", "丝瓜汤家庭", "服从期待", "预制人生"],
    keywords: /必须|只能|为你好|听妈妈|听爸爸|孝顺|模板|安排|牺牲|顶嘴|反锁/
  },
  bond: {
    label: "亲子关系",
    tags: ["温柔托底", "情绪价值", "补偿人生"],
    keywords: /和解|早餐|小纸条|陪|拥抱|哭声|饭桌|委屈|沉默|边界/
  },
  self: {
    label: "自我边界",
    tags: ["活人感", "去班味", "松弛感", "浪浪山小妖怪"],
    keywords: /不要|自己|边界|活人感|松弛|出山|普通|不基础|睡到|发呆|自由/
  },
  talent: {
    label: "兴趣天赋",
    tags: ["天赋下注", "谷子经济", "邪修成长", "主理人家庭"],
    keywords: /兴趣|画|作品|社团|艺考|工作室|谷子|痛包|账号|主理人|邪修|教程|摊位/
  },
  relation: {
    label: "同伴关系",
    tags: ["关系想象"],
    keywords: /朋友|同桌|聊天|恋|置顶|小组|没人等|关系|同学/
  },
  futureTech: {
    label: "技术未来",
    tags: ["AI托管", "DeepSeek陪跑", "具身智能", "赛博邪修", "人机共学"],
    keywords: /AI|DeepSeek|智能体|机器人|算法|提示词|编程|人形|赛博|工具|模型/
  },
  moneyWork: {
    label: "金钱职业",
    tags: ["阶层跃迁", "家产路径", "数字游民", "来财许愿", "赛博对账"],
    keywords: /钱|账|店|家业|兼职|订单|预算|开张|远程|工位|游民|接班|职业|专业|性价比/
  },
  daily: {
    label: "日常生活",
    tags: ["日常生活"],
    keywords: /暑假|寒假|校服|玩具|书包|作息|客厅|火锅|牛奶|照片|车票|快递|玩水|衣服|一地水|家常饭|奶茶|蛋糕|生日会/
  }
};

const TYPE_ORDER = [
  "futureTech",
  "family",
  "academic",
  "bond",
  "self",
  "talent",
  "moneyWork",
  "relation",
  "daily"
];

function scoreType(event, stage, type) {
  let score = 0;
  const haystack = `${event.title} ${event.body} ${(event.tags || []).join(" ")} ${stage.age} ${stage.name}`;

  if (type.keywords.test(haystack)) score += type.label === "日常生活" ? 11 : 3;
  if ((event.tags || []).some(tag => type.tags.includes(tag))) score += 4;

  if (type.label === "学业压力" && (event.base?.academic || 0) > 3) score += 2;
  if (type.label === "亲子关系" && Math.abs(event.base?.bond || 0) >= 3) score += 2;
  if (type.label === "自我边界" && (event.base?.self || 0) >= 5) score += 2;
  if (type.label === "家庭控制" && (event.base?.pressure || 0) >= 7 && (event.base?.bond || 0) < 0) score += 2;
  if (type.label === "日常生活" && /寒假|暑假|上半年|下半年/.test(stage.age)) score += 1;

  return score;
}

function classifyEvent(event, stage) {
  let best = { key: "daily", label: EVENT_TYPES.daily.label, score: 0 };

  TYPE_ORDER.forEach(key => {
    const type = EVENT_TYPES[key];
    const score = scoreType(event, stage, type);
    if (score > best.score) {
      best = { key, label: type.label, score };
    }
  });

  return best.label;
}

export { EVENT_TYPES, classifyEvent };
