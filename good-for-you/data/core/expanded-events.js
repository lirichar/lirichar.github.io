function event(title, body, tags, base, choices, feedback = {}) {
  return { title, body, tags, base, choices, feedback };
}

const supplementalEvents = {
  birth: [
    event("月嫂的第一句评价", "月嫂说孩子“很会要人”。你听见的不是观察，而像一份提前到来的性格鉴定。", ["服从期待", "情绪价值"], { pressure: 3, bond: -1, self: 2 }, ["explain", "listen", "protect"]),
    event("育儿群打卡", "群里每天晒抬头、翻身、识字卡。你本来只是看看，后来也开始怕自己落下。", ["鸡娃内卷", "赛博对账"], { academic: 3, pressure: 6, bond: -2 }, ["press", "explain", "protect"]),
    event("早教试听课", "试听老师夸孩子专注，又熟练地递来续费二维码。你突然觉得天赋也有标价。", ["名校执念", "赛博对账"], { academic: 4, pressure: 4, self: -1 }, ["press", "bargain", "listen"]),
    event("第一次说不", "孩子把勺子推开，小脸皱成一团。你第一次发现，边界感出现得比成绩单早。", ["自我边界", "活人感"], { self: 6, pressure: 2, bond: -1 }, ["press", "listen", "handover"]),
    event("爷爷奶奶的经验", "长辈说“孩子都是这么带大的”。你夹在经验和新知识中间，像夹在两个家长群。", ["隔代协助家庭", "丝瓜汤家庭"], { pressure: 5, bond: -2 }, ["explain", "protect", "repair"]),
    event("睡眠训练", "你在门外数分钟，孩子在门里哭。科学方法和心软在同一个夜里反复拉扯。", ["基础不基础", "情绪价值"], { pressure: 5, bond: -3, self: 2 }, ["press", "listen", "pause"]),
    event("第一张照片墙", "照片被打印出来贴满客厅。孩子还不知道自己已经成为一个家庭叙事的主角。", ["主理人家庭", "补偿人生"], { self: 2, pressure: 3, bond: 1 }, ["explain", "protect", "handover"]),
    event("玩水的一下午", "孩子把衣服弄湿，笑得非常不划算。你看着一地水迹，忽然不知道要不要立刻纠正。", ["松弛感", "活人感"], { self: 5, pressure: -2, bond: 3 }, ["press", "listen", "handover"]),
    event("亲戚的天才滤镜", "有人说这孩子一看就聪明。你明知道是客套，却还是把那句话悄悄存了起来。", ["小孩哥小孩姐", "名校执念"], { academic: 3, pressure: 5, self: -1 }, ["press", "explain", "protect"]),
    event("绘本角的沉默", "别人家的孩子抢着回答，孩子只是摸着书角。沉默也许不是落后，只是还没准备好上台。", ["晚熟型", "温柔托底"], { pressure: 4, self: 2, bond: -1 }, ["press", "listen", "protect"]),
    event("第一次摔倒", "孩子摔了一跤，先看你的脸色，再决定要不要哭。你突然意识到，你也是环境的一部分。", ["情绪价值", "控制语气"], { pressure: 3, bond: -2, self: 2 }, ["press", "listen", "protect"]),
    event("玩具说明书", "你按说明书教孩子拼装，孩子偏要把轮子装在屋顶。那不像错误，更像世界第一次被重写。", ["邪修成长", "活人感"], { academic: -1, self: 7, pressure: 1 }, ["press", "explain", "handover"])
  ],
  school: [
    event("班级群第一晚", "老师发来十几条通知，家长们秒回收到。你还没适应，秩序已经开始点名。", ["服从期待", "鸡娃内卷"], { academic: 3, pressure: 6, bond: -2 }, ["press", "explain", "protect"]),
    event("铅笔盒风波", "孩子因为一支自动铅笔被同学围观。你担心攀比，也担心他从此学会羡慕。", ["同伴关系", "谷子经济"], { self: 3, pressure: 3, bond: -1 }, ["explain", "listen", "handover"]),
    event("值日表漏名", "孩子没有被排进值日小组，回家说“没关系”。那句没关系听起来很用力。", ["关系想象", "情绪价值"], { pressure: 4, bond: -2, self: 2 }, ["protect", "listen", "explain"]),
    event("识字量测试", "一张小测把孩子分成快和慢。你看见分数，也看见孩子开始偷看别人的卷子。", ["名校执念", "基础不基础"], { academic: 5, pressure: 6, self: -3 }, ["press", "explain", "listen"]),
    event("课间的游戏规则", "孩子说大家都不让他当队长。小小的操场，已经有了社会的雏形。", ["同伴关系", "关系想象"], { pressure: 4, self: 3, bond: -2 }, ["protect", "listen", "handover"]),
    event("兴趣贴纸榜", "墙上的贴纸越贴越高，孩子开始问：如果今天没有贴纸，是不是就不棒了？", ["服从期待", "名校执念"], { academic: 4, pressure: 5, self: -4 }, ["press", "explain", "protect"]),
    event("第一次被批评", "老师说孩子上课走神。你回家路上想了很多，孩子只记得你一路没说话。", ["控制语气", "情绪价值"], { pressure: 5, bond: -4 }, ["press", "explain", "listen"]),
    event("校服尺码", "校服买大了一号，说是明年还能穿。孩子拽着袖子，像提前穿上了未来。", ["赛博对账", "补偿人生"], { pressure: 2, bond: 1 }, ["explain", "listen", "protect"]),
    event("课堂展示", "孩子终于举手，却因为声音太小被跳过。你想冲进去替他把那只手举高。", ["情绪价值", "小孩哥小孩姐"], { self: -1, pressure: 4, bond: -1 }, ["protect", "listen", "handover"]),
    event("同学的生日会", "全班很多人都去了，孩子回来只说蛋糕很好吃。你不确定他有没有被邀请到中心。", ["关系想象", "同伴关系"], { pressure: 3, bond: -1, self: 2 }, ["listen", "explain", "protect"]),
    event("家长开放日", "你坐在教室后排，看见孩子频繁回头确认你在不在。那一刻你既安心，又有点心酸。", ["温柔托底", "服从期待"], { bond: 3, pressure: 3, self: -1 }, ["listen", "protect", "handover"]),
    event("第一次请假", "孩子说不想上学。你听见了偷懒、适应不良、还是一声求救，全看你当时多累。", ["活人感", "控制语气"], { pressure: 6, bond: -2 }, ["press", "listen", "pause"])
  ],
  interest: [
    event("试课后的沉默", "老师夸得很专业，孩子却在回家路上没说话。喜欢和适合，并不总是同一件事。", ["天赋下注", "情绪价值"], { self: 3, pressure: 4, academic: -1 }, ["press", "listen", "handover"]),
    event("作品被收藏", "孩子的小作品被陌生人点赞收藏。你第一次看见他的高兴不是因为排名。", ["主理人家庭", "活人感"], { self: 8, pressure: 2, academic: -2 }, ["press", "protect", "sideQuest"]),
    event("买谷预算", "孩子认真给喜欢的角色做预算表。你看见消费，也看见一种笨拙的热爱管理。", ["谷子经济", "赛博对账"], { self: 5, pressure: 2, academic: -1 }, ["press", "explain", "handover"]),
    event("社团招新", "孩子站在社团摊位前犹豫。那张报名表不像升学材料，却像另一种入口。", ["天赋下注", "关系想象"], { self: 6, pressure: -1, academic: -2 }, ["press", "explain", "handover"]),
    event("DeepSeek 作业", "孩子用大模型改了一段作文。句子顺了，却少了一点他原本别扭但真实的声音。", ["DeepSeek陪跑", "AI托管"], { academic: 5, self: -2, pressure: 3 }, ["press", "explain", "listen"]),
    event("野路子教程", "孩子跟着网上教程做东西，步骤不标准，成果却真的跑起来了。你很难判断这算不算学习。", ["邪修成长", "赛博邪修"], { self: 8, academic: -1, pressure: 2 }, ["press", "explain", "handover"]),
    event("比赛报名截止", "报名截止前一晚，孩子突然说不想参加。你分不清这是怯场，还是终于说了实话。", ["天赋下注", "控制语气"], { pressure: 6, self: 3, bond: -2 }, ["press", "listen", "protect"]),
    event("兴趣班同伴", "孩子喜欢的不是课程本身，而是课后一起走到路口的朋友。你发现支撑人的东西常常不在课表里。", ["同伴关系", "关系想象"], { bond: 2, self: 5, pressure: -1 }, ["press", "listen", "handover"]),
    event("器材升级", "老师建议换更好的设备。你看着价格，开始在支持和投资之间来回改名。", ["赛博对账", "天赋下注"], { academic: -1, self: 4, pressure: 5 }, ["invest", "explain", "bargain"]),
    event("短视频小火", "孩子发的一段练习被转发。热度来得太快，像一阵不讲道理的风。", ["主理人家庭", "活人感"], { self: 7, pressure: 6, academic: -3 }, ["protect", "listen", "handover"]),
    event("放弃一门课", "孩子说想停掉一门坚持很久的课。你心疼钱，也心疼那些年被命名为坚持的沉没成本。", ["补偿人生", "赛博对账"], { pressure: 5, self: 5, bond: -1 }, ["press", "explain", "handover"]),
    event("被老师点亮", "老师说孩子不是最快的，但有自己的眼睛。那句话比奖状轻，却在孩子心里放了很久。", ["情绪价值", "天赋下注"], { self: 9, pressure: -2, bond: 2 }, ["listen", "protect", "sideQuest"])
  ],
  ranking: [
    event("错题本第一页", "你买了很厚的错题本。孩子翻开第一页，像翻开一本专门记录失败的书。", ["名校执念", "基础不基础"], { academic: 5, pressure: 6, self: -3 }, ["press", "explain", "listen"]),
    event("补课试听", "老师三十分钟指出一堆问题。你感到被拯救，孩子感到自己被拆开。", ["鸡娃内卷", "赛博对账"], { academic: 6, pressure: 7, bond: -3 }, ["press", "bargain", "protect"]),
    event("排名截图", "家长群有人发了排名截图又撤回。撤回没有用，焦虑已经被所有人保存。", ["鸡娃内卷", "名校执念"], { pressure: 8, bond: -2 }, ["press", "protect", "listen"]),
    event("同桌突然领先", "孩子说同桌最近进步很快。你听见了竞争，他可能只是失去一个能一起慢的人。", ["同伴关系", "名校执念"], { academic: 3, pressure: 6, self: -2 }, ["press", "explain", "listen"]),
    event("刷题软件周报", "软件把薄弱点总结得很精准，却没有写孩子为什么一看到提醒就胃疼。", ["AI托管", "算法笼子"], { academic: 6, pressure: 7, bond: -3 }, ["press", "explain", "repair"]),
    event("月考后的奶茶", "成绩不好，你还是买了奶茶。孩子捧着杯子，很久才说：我以为你今天不会理我。", ["情绪价值", "温柔托底"], { pressure: -4, bond: 7, academic: -1 }, ["listen", "protect", "explain"]),
    event("证书夹变厚", "证书越来越多，孩子的抽屉越来越满。你突然分不清哪些是他的成果，哪些是你的安全感。", ["名校执念", "预制人生"], { academic: 5, pressure: 6, self: -3 }, ["press", "explain", "handover"]),
    event("择校群暗语", "群里每个人都说“随缘”，又每个人都在私聊资源。你学会了新词，也丢了一点睡眠。", ["鸡娃内卷", "阶层跃迁"], { pressure: 8, academic: 3, bond: -2 }, ["invest", "explain", "pause"]),
    event("孩子改了目标", "孩子把目标学校往下调了一档。你觉得可惜，他说那样他可能还能笑着毕业。", ["松弛感", "名校执念"], { pressure: -4, self: 5, academic: -2 }, ["press", "listen", "handover"]),
    event("老师的私信", "老师说孩子最近状态不对。那条消息没有批评，却比批评更让你不安。", ["情绪价值", "控制语气"], { pressure: 5, bond: -1 }, ["press", "listen", "repair"]),
    event("竞赛名单", "名单上没有孩子的名字。他看了一眼就关掉页面，熟练得让你心里一沉。", ["天赋下注", "名校执念"], { pressure: 6, self: -3, bond: -1 }, ["press", "protect", "listen"]),
    event("基础不基础之夜", "你们因为一个专业、一个班型、一道题是不是基础吵起来。真正吵的不是基础，是谁有解释人生的权力。", ["基础不基础", "控制语气"], { pressure: 8, bond: -5, self: 3 }, ["press", "explain", "handover"])
  ],
  teen: [
    event("房门反锁", "门锁咔哒一声，像青春期给家里装上的标点。你站在门外，第一次不知道怎么敲才合适。", ["控制语气", "自我边界"], { pressure: 6, bond: -6, self: 5 }, ["press", "listen", "repair"]),
    event("头像换了", "孩子换了一个你看不懂的头像。你想问，又怕一开口就像审查。", ["关系想象", "活人感"], { self: 4, pressure: 2, bond: -2 }, ["press", "listen", "handover"]),
    event("朋友比家重要", "孩子把很多话讲给朋友听，却在家里只说“嗯”。你难过，也必须承认这不是一天形成的。", ["同伴关系", "情绪价值"], { bond: -5, self: 5, pressure: 3 }, ["press", "listen", "repair"]),
    event("班味预防针", "孩子说以后不想当大人那样累。你听着刺耳，因为那几乎是在描述你。", ["去班味", "补偿人生"], { self: 7, pressure: -2, bond: -1 }, ["press", "explain", "listen"]),
    event("恋爱聊天记录", "手机屏幕亮了一下，你看见半句话。信任和担心同时伸手，你只来得及选择先抓哪一个。", ["关系想象", "控制语气"], { pressure: 6, self: 4, bond: -4 }, ["press", "explain", "listen"]),
    event("社交平台小号", "孩子的小号里有抱怨、有梗图，也有你从没见过的轻松。你突然像一个误入者。", ["活人感", "主理人家庭"], { self: 6, bond: -3, pressure: 3 }, ["press", "protect", "handover"]),
    event("晚自习请假", "孩子说今天真的撑不住。你脑子里同时跳出排名、纪律、身体和那句“别太累”。", ["松弛感", "鸡娃内卷"], { pressure: 7, academic: -1, bond: -1 }, ["press", "pause", "listen"]),
    event("第一次顶嘴完整句", "孩子终于把反驳说完整。你很生气，也隐约知道这意味着他还没有彻底放弃沟通。", ["自我边界", "丝瓜汤家庭"], { self: 7, pressure: 5, bond: -4 }, ["press", "explain", "listen"]),
    event("短暂出圈的同学", "班里有人因为视频火了。孩子看见另一种成功样子，你看见另一种失控风险。", ["主理人家庭", "阶层跃迁"], { self: 5, pressure: 5, academic: -2 }, ["press", "protect", "handover"]),
    event("AI 代写传闻", "班里开始讨论谁用了 AI。孩子问你：会用工具和作弊的边界到底在哪？", ["AI托管", "DeepSeek陪跑"], { academic: 4, self: 3, pressure: 5 }, ["press", "explain", "handover"]),
    event("沉默的饭桌", "一家人都在吃饭，只有筷子碰碗的声音。你们没有吵架，但亲密像被调成了静音。", ["情绪价值", "控制语气"], { pressure: 5, bond: -6 }, ["press", "listen", "repair"]),
    event("浪浪山作文", "孩子写自己像山里的小角色，想出去看看。你读完后突然发现，所谓稳定也可能是一座山。", ["浪浪山小妖怪", "补偿人生"], { self: 7, pressure: 3, bond: 1 }, ["press", "explain", "handover"])
  ],
  exam: [
    event("一模失手", "卷子发下来，孩子笑了一下说“完了”。那个笑太轻，轻得像怕把自己说碎。", ["名校执念", "情绪价值"], { academic: -4, pressure: 9, bond: -2 }, ["press", "listen", "protect"]),
    event("倒计时牌", "教室后面的数字每天少一个。你也开始在心里倒数，像倒数一个家庭的审判日。", ["鸡娃内卷", "补偿人生"], { academic: 4, pressure: 9, bond: -2 }, ["press", "explain", "pause"]),
    event("志愿软件推荐", "软件给出最优解，你却发现孩子盯着一个不够稳的专业看了很久。", ["AI托管", "基础不基础"], { academic: 3, pressure: 6, self: -1 }, ["press", "explain", "handover"]),
    event("凌晨错题", "台灯亮到凌晨，错题像没有尽头。你想劝他睡，又怕一睡就输给别人。", ["名校执念", "活人感"], { academic: 5, pressure: 8, bond: -2 }, ["press", "pause", "listen"]),
    event("考前发烧", "体温计的数字比排名更刺眼。人生忽然变得很具体：先退烧，还是先刷题。", ["健康警报", "活人感"], { academic: -5, pressure: 7, bond: -1 }, ["press", "pause", "protect"]),
    event("同学保送", "有人提前拿到了入场券。孩子说恭喜，语气里却有一点自己都不愿承认的空。", ["名校执念", "同伴关系"], { pressure: 7, self: -2, academic: 2 }, ["press", "listen", "explain"]),
    event("准考证照片", "照片里的孩子看起来很陌生，像被十八年的期待压成了证件规格。", ["预制人生", "控制语气"], { pressure: 6, self: -2, bond: -1 }, ["press", "listen", "repair"]),
    event("考场外等待", "你站在树荫下，手里攥着水和纸巾。你帮不上忙，只能练习不把紧张递过去。", ["温柔托底", "情绪价值"], { pressure: -2, bond: 5 }, ["protect", "listen", "explain"]),
    event("估分之夜", "答案一对，空气就变薄了。孩子说别问了，你却已经把城市和分数线排了一遍。", ["名校执念", "赛博对账"], { pressure: 8, bond: -4, academic: 2 }, ["press", "explain", "listen"]),
    event("专业争夺战", "你说就业，他说喜欢。你们像在同一张志愿表上争夺十八岁的署名权。", ["基础不基础", "自我边界"], { pressure: 7, self: 5, bond: -4 }, ["press", "explain", "handover"]),
    event("最后一次家长会", "老师说冲刺阶段家长要稳定。你点头，心里却比任何一次考试都不稳定。", ["鸡娃内卷", "情绪价值"], { academic: 3, pressure: 6, bond: -1 }, ["press", "pause", "repair"]),
    event("出分前一小时", "页面还没刷新出来，家里已经没人说完整句子。十八年像一根网线，卡在加载中。", ["名校执念", "活人感"], { pressure: 9, bond: -2 }, ["press", "listen", "protect"])
  ],
  after: [
    event("通知书开箱", "你们拆开快递，红纸很漂亮。孩子先看专业，你先想这名字发出去响不响。", ["名校执念", "主理人家庭"], { academic: 4, pressure: 2, bond: -1 }, ["press", "explain", "listen"]),
    event("没有庆功宴", "结果不坏，却也没有值得大张旗鼓的叙事。你们学着把普通的一天过完。", ["松弛感", "活人感"], { pressure: -4, bond: 3, self: 3 }, ["listen", "protect", "handover"]),
    event("复读机构电话", "电话那头说还有提升空间。你握着手机，像握着另一条很贵的时间线。", ["名校执念", "赛博对账"], { academic: 3, pressure: 8, bond: -3 }, ["press", "explain", "pause"]),
    event("Gap Year 车票", "孩子说想先停一年。你听见风险，他说想听见自己。", ["松弛感", "数字游民"], { academic: -4, self: 8, pressure: 3 }, ["press", "explain", "handover"]),
    event("第一份合同", "那不是通知书，是一份短期合同。你问靠谱不靠谱，孩子问能不能先开始。", ["阶层跃迁", "主理人家庭"], { academic: -3, self: 9, pressure: 4 }, ["press", "explain", "handover"]),
    event("工作室合租", "孩子和朋友租了一个很小的房间。墙皮不新，但他介绍时眼睛很亮。", ["天赋下注", "主理人家庭"], { academic: -4, self: 10, bond: 2 }, ["press", "protect", "handover"]),
    event("家业账本", "孩子第一次完整看见家里的账。继承不再像爽文，更像一堆明天早上要处理的事。", ["家产路径", "赛博对账"], { self: 6, pressure: 5, academic: -2 }, ["press", "explain", "handover"]),
    event("朋友圈九宫格", "你选了很久照片。孩子说能不能别发太满，他不想刚开始就被包装成结果。", ["主理人家庭", "控制语气"], { pressure: 4, bond: -3, self: 2 }, ["press", "listen", "protect"]),
    event("离家行李箱", "行李箱合上的声音很轻。你忽然发现，十八年里很多争执都是为了这一次放手。", ["温柔托底", "补偿人生"], { bond: 4, pressure: -2, self: 3 }, ["listen", "protect", "handover"]),
    event("专业调剂", "录取到了一个不在计划里的专业。你们需要决定，这是失败的旁支，还是新地图的入口。", ["基础不基础", "预制人生"], { academic: 2, pressure: 5, self: -1 }, ["press", "explain", "handover"]),
    event("暑假第一份简历", "孩子写简历时删了又改，像在学习怎么把自己翻译给世界。你差点忍不住替他写完。", ["阶层跃迁", "活人感"], { self: 5, pressure: 3, bond: -1 }, ["press", "explain", "handover"]),
    event("最后一顿家常饭", "开学前夜，你们吃了一顿很普通的饭。没有大道理，只有谁把最后一块菜夹给谁。", ["情绪价值", "温柔托底"], { bond: 7, pressure: -3 }, ["listen", "protect", "explain"])
  ]
};

export { supplementalEvents };
