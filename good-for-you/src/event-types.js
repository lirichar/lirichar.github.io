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

const EVENT_TYPE_LABELS = Object.fromEntries(Object.values(EVENT_TYPES).map(type => [type.label, type.label]));

const STAGE_TYPE_MAP = {
  birth: "日常生活",
  school: "同伴关系",
  interest: "兴趣天赋",
  ranking: "学业压力",
  teen: "自我边界",
  exam: "学业压力",
  after: "金钱职业"
};

const TITLE_TYPE_MAP = {
  玩水的一下午: "日常生活",
  睡前故事: "亲子关系",
  亲戚饭桌: "家庭控制",
  玩具被收走: "家庭控制",
  入学面试: "学业压力",
  第一次反抗: "自我边界",
  奖状墙: "学业压力",
  校门口哭声: "亲子关系",
  兴趣班升级: "兴趣天赋",
  作文获奖: "亲子关系",
  同桌风波: "同伴关系",
  小摊计划: "金钱职业",
  排名短信: "学业压力",
  秘密账号: "自我边界",
  竞赛退场: "学业压力",
  家业暑假: "金钱职业",
  重点班门口: "学业压力",
  早恋传闻: "同伴关系",
  退赛申请: "兴趣天赋",
  第一次撒谎: "家庭控制",
  最后一百天: "学业压力",
  志愿表: "学业压力",
  离家一周: "自我边界",
  深夜和解: "亲子关系",
  通知书快递: "学业压力",
  另一张入场券: "金钱职业",
  空房间: "亲子关系",
  朋友圈草稿: "家庭控制",
  突然转学: "同伴关系",
  旧朋友断线: "同伴关系",
  身体按下暂停键: "日常生活",
  失眠周: "日常生活",
  作品突然出圈: "兴趣天赋",
  评论区第一次很吵: "兴趣天赋",
  家里收入变少: "金钱职业",
  预算会议: "金钱职业",
  关键老师出现: "兴趣天赋",
  一次被认真对待: "兴趣天赋",
  平静的一年: "日常生活"
};

function classifyEvent(event, stage) {
  if (EVENT_TYPE_LABELS[event.type]) return event.type;
  if (TITLE_TYPE_MAP[event.title]) return TITLE_TYPE_MAP[event.title];
  const stageKeys = [stage.id, ...(stage.routeKeys || [])];
  const stageType = stageKeys.map(key => STAGE_TYPE_MAP[key]).find(Boolean);
  return stageType || EVENT_TYPES.daily.label;
}

export { EVENT_TYPES, classifyEvent };
