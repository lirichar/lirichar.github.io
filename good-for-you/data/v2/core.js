const choice = (id, stance, label, action, child, notice, memory, consequence, effects = {}, flags = [], requires = {}) => ({
  id,
  stance,
  label,
  action,
  child,
  notice,
  memory,
  consequence,
  effects,
  flags,
  requires
});

const scene = config => config;

const childProfiles = [
  { id: "sensitive", name: "高敏感的观察者", description: "很快听见语气里的变化，也很久才忘掉一句无心的话。", effects: { openness: 4, vitality: -2, safety: 3 } },
  { id: "stubborn", name: "不肯轻易点头的人", description: "会和安排正面相撞，但也很难被别人替代自己的判断。", effects: { agency: 7, openness: -2, safety: -2 } },
  { id: "steady", name: "慢热的稳定派", description: "不擅长抢先出现，熟悉以后却能把一件事做得很久。", effects: { competence: 4, agency: 2, vitality: 3 } },
  { id: "social", name: "靠关系充电的人", description: "朋友和家里的气氛会直接改变状态，也很会从别人那里获得力量。", effects: { openness: 6, safety: 2, vitality: 2 } },
  { id: "restless", name: "总想拐去支线的人", description: "很难只沿着一条规定路线走，新的兴趣总比计划先到。", effects: { agency: 7, competence: -2, vitality: 4 } },
  { id: "late", name: "晚一点才开花的人", description: "早期经常显得普通，真正的能力需要更长的时间才会被看见。", effects: { competence: -4, agency: 3, vitality: 5 } }
];

const openingScene = scene({
  id: "common_shoes",
  mode: "日常边界",
  type: "日常生活",
  title: "穿反的两只鞋",
  before: "孩子两岁半，已经会用一句“不”让整个出门计划停下来。",
  body: "鞋穿反了。你伸手想换，孩子把脚缩回去，说这样才对。离预约时间只剩十五分钟。",
  prompt: "这一刻，你先处理什么？",
  choices: [
    choice("redo", "control", "直接换回来", "你按住乱动的脚，把鞋换正。迟到的风险消失了，孩子的反对也被一起处理掉。", "孩子一路踢着座椅，没有再说鞋的事。", "他学会了大人的时间比自己的感觉更急。", "赶时间时，反对可以被直接越过去。", "你们准时到了，孩子进门前又低头把鞋尖碰了碰。", { competence: 2, agency: -5, openness: -2, time: 2 }, ["opening_overruled"]),
    choice("explain", "truth", "把迟到讲明白", "你蹲下来告诉他为什么着急，也承认鞋是他的脚在穿。你们约好走到楼下再决定。", "孩子问：“楼下还是反的，也可以吗？”", "他没有马上同意，但开始把规则和原因连在一起。", "大人的着急可以说出来，不必伪装成绝对正确。", "你们晚了三分钟，孩子在电梯镜子前主动看了一次鞋。", { competence: 1, agency: 2, openness: 4, safety: 2, time: -2 }, ["opening_explained"]),
    choice("feel", "handover", "让脚先试一段", "你决定让孩子穿到楼下。如果真的不舒服，再由他自己换。", "走到单元门，孩子小声说：“有一点挤。”", "体验替你说了一部分道理，但预约时间也更紧了。", "有些错误可以用身体的小代价换来自己的判断。", "孩子在门口坐下换鞋，比你动手慢，却没有再把脚缩回去。", { competence: 2, agency: 6, openness: 2, time: -4 }, ["opening_tried"]),
    choice("choice", "plan", "给出两双鞋", "你拿来另一双，让孩子在“换正这双”和“穿另一双”之间选。", "孩子抱走了另一双，还认真把鞋舌捋平。", "事情被解决了，但选择的边界仍由你划定。", "选择不一定无限，有限的选择也可能是真的。", "出门没有再争，旧鞋被留在门口，像一场没有判输赢的争执。", { agency: 4, competence: 2, safety: 1, time: -1 }, ["opening_bounded_choice"]),
    choice("secret", "protect", "趁他看窗外时换掉", "你用一个玩具转移注意，迅速把鞋换正。冲突没有发生，决定也没有被孩子看见。", "孩子低头看了一会儿，问：“刚才不是这样。”", "你保护了出门的气氛，也让他开始怀疑自己的记忆。", "被保护的平静，有时建立在孩子不知道发生过什么。", "这一路很安静。后来孩子每次穿鞋，都会多看你一眼。", { safety: 1, openness: -4, agency: -3, time: 3 }, ["opening_secret_fix"]),
    choice("cancel", "listen", "先不催，改掉预约", "你听完他关于鞋子的完整理论，打电话把预约往后改。", "孩子高兴地走了两圈，最后仍然穿着反鞋出了门。", "他被认真听见了，家庭时间也确实为这件小事付了代价。", "被倾听不是免费的，家里有人真的让出过时间。", "那天下午没有迟到焦虑，但你取消了原本要做的另一件事。", { openness: 6, safety: 5, agency: 3, time: -7, energy: -2 }, ["opening_time_given"])
  ]
});

const finalScene = scene({
  id: "common_final_form",
  mode: "共同决策",
  type: "升学与未来",
  title: "志愿表最后一格",
  before: "十八岁之后，所有人突然要求孩子在几天里回答以后要成为什么人。",
  body: "截止时间是今晚。表格里有一条稳妥路线，也有一条你直到最近才知道的路。孩子把鼠标停在提交按钮上，看向你。",
  callbacks: [
    { flag: "opening_overruled", text: "你忽然想起那双被你直接换正的鞋。" },
    { flag: "opening_tried", text: "你想起孩子曾经穿着反鞋走到楼下，再自己把它换回来。" },
    { flag: "opening_time_given", text: "你想起很久以前，自己曾为一双反鞋改掉整个下午。" }
  ],
  prompt: "这一次，谁来按下提交？",
  choices: [
    choice("safe", "control", "替他选稳妥的那格", "你把就业、城市和失败成本再算一遍，告诉孩子这一步不能只凭感觉。", "孩子说：“那就按你的。”说完便离开了椅子。", "表格更稳了，孩子却没有看提交成功的页面。", "你替人生最后校对了一次，也替孩子签下了一部分答案。", "提交成功。家里很快松了一口气，只有浏览记录里还留着另一所学校。", { competence: 5, agency: -8, openness: -5, safety: -2 }, ["final_parent_signed"]),
    choice("first", "handover", "让他先填第一志愿", "你要求孩子自己填第一志愿，再一起讨论后面的保底。", "孩子握着鼠标说：“那你先别替我后悔。”", "决定权真的交出去了，风险也不再只由你管理。", "自由不是一句随便你，而是有人允许第一格由本人填写。", "第一志愿不够稳，后面的保底却是你们一起逐项确认的。", { agency: 8, openness: 5, competence: 1, safety: 2 }, ["final_child_signed"]),
    choice("budget", "boundary", "只划出家庭能承担的线", "你不评价哪条路更体面，只说清学费、城市和家里最多能支持到哪里。", "孩子重新算了一遍，说：“那剩下的我来想办法。”", "现实没有消失，但它第一次不是用来冒充你的偏好。", "父母可以给边界，不必替孩子给答案。", "表格里多了一个成本更合适的选项，也保留了孩子最想去的那一格。", { agency: 5, competence: 4, openness: 3, money: 2 }, ["final_clear_boundary"]),
    choice("fear", "truth", "承认你真正害怕什么", "你没有继续列数据，只说自己怕他选错以后吃苦，也怕有一天他会怪你没有拦。", "孩子沉默了一会儿：“我可能会怪，但那也得先是我的选择。”", "你把焦虑还原成了焦虑，没有再把它包装成唯一答案。", "当父母承认害怕，孩子才有机会回应一个真实的人。", "你们仍然有分歧，却第一次在截止时间前没有提高音量。", { openness: 8, safety: 5, agency: 3, energy: -2 }, ["final_fear_named"]),
    choice("deal", "bargain", "约定一年后的复盘", "你同意孩子先走陌生路线，但约定一年后用结果决定是否继续。", "孩子说：“一年可以，但别每天都提醒我还剩几天。”", "试错获得了期限，也从第一天起背上倒计时。", "有条件的支持仍是支持，只是孩子会记住条件。", "表格提交了。你在日历里写下复盘日，又把提醒设成了仅自己可见。", { competence: 4, agency: 3, openness: 1, safety: 1 }, ["final_trial_year"]),
    choice("wait", "listen", "再听他完整讲一次", "你让孩子从头讲：为什么想去、最坏会怎样、如果失败准备怎么回来。截止时间因此变得非常近。", "孩子讲到最后说：“我不是临时起意，我只是以前没敢讲完。”", "你听见了计划，也听见了这条路被隐瞒了多久。", "最后一次倾听不会抹掉过去，但能让过去终于有证词。", "你们在截止前七分钟提交。页面转圈时，两个人都没有催刷新。", { openness: 9, agency: 5, safety: 4, time: -4, energy: -2 }, ["final_story_heard"])
  ]
});

const childArcs = [
  {
    id: "academic",
    name: "慢热学业线",
    description: "成绩不是一路向上，关键是孩子会把失败理解成什么。",
    scenes: [
      scene({
        id: "academic_red_crosses",
        mode: "学习现场",
        type: "学业压力",
        title: "口算本上的一排红叉",
        before: "学校第一次把“会不会”变成整齐排列的红叉。",
        body: "老师写下“基础不牢”。孩子却说自己知道答案，只是铃声一响，脑子就像被擦掉。",
        prompt: "今晚，这本口算本怎么处理？",
        choices: [
          choice("twenty", "control", "再做二十道同类题", "你认为熟练能压住慌张，把新的练习纸铺到桌上。", "孩子问：“做完这些，脑子就不会被擦掉了吗？”", "手开始更快，听见计时器时肩膀也更紧。", "害怕可以被练习暂时盖住。", "第二天正确率提高了，孩子也开始在铃响前反复看钟。", { competence: 7, vitality: -5, openness: -3 }, ["academic_drilled"]),
          choice("three", "plan", "只挑三道慢慢重做", "你让孩子把思路说出来，不计时，只找出从哪一步开始乱。", "孩子做到第三题时说：“这里我其实会，是怕来不及。”", "错误变得具体，今晚的进度却没有追上老师要求。", "先找到卡点，比把整页擦干净更重要。", "练习册仍有大片空白，孩子第一次给“不会”和“来不及”分了类。", { competence: 5, openness: 4, vitality: 1, time: -3 }, ["academic_diagnosed"]),
          choice("teacher", "truth", "把他说的话写给老师", "你没有替他改成“粗心”，而是原样告诉老师：铃声会让他的大脑空白。", "孩子确认了两次：“你真的这样写了？”", "问题被带到学校，也可能让孩子在老师面前显得特别。", "父母可以相信孩子对自己状态的描述。", "老师第二天让他单独补做，没有计时；同桌问他为什么有特殊待遇。", { openness: 6, safety: 3, competence: 2 }, ["academic_teacher_told"]),
          choice("hide", "protect", "先不让家里其他人看见", "你把口算本收进抽屉，挡住饭桌上的比较，说明天再说。", "孩子松口气：“别给爷爷看。”", "羞耻被挡住了，问题也被一起推迟。", "家可以暂时不做第二个教室。", "那晚很平静。三天后，抽屉里又多了一张没有签字的卷子。", { safety: 6, vitality: 3, competence: -2, openness: 1 }, ["academic_hidden"]),
          choice("own_plan", "handover", "让他自己定补救办法", "你只提出必须回应老师，具体做多少、找谁帮忙由孩子写。", "孩子写下“每天五道，不计时”，又问：“少不少？”", "计划不够激进，却第一次是本人对错误的回应。", "改进方案上有孩子自己的笔迹。", "一周后练习量不多，但五道题真的每天都完成了。", { agency: 6, competence: 4, openness: 2 }, ["academic_owned"]),
          choice("skip", "avoid", "今晚先当没看见", "你签完字，没有追问。你想给孩子松口气，也想给自己松口气。", "孩子很快合上本子，像逃过一次天气预警。", "冲突消失得很快，困难也没有得到名字。", "不施压和不在场，有时只隔一张签名。", "下一次铃声响起时，孩子仍然空白，只是已经不准备回家说了。", { vitality: 3, competence: -5, openness: -4, safety: -1 }, ["academic_avoided"])
        ]
      }),
      scene({
        id: "academic_edge_class",
        mode: "机会取舍",
        type: "学业压力",
        title: "重点班的临时座位",
        before: "一次意外的进步让孩子拿到两周试读资格。",
        body: "重点班节奏更快，老师说这是难得的窗口。孩子担心跟不上，也舍不得现在的朋友。",
        callbacks: [
          { flag: "academic_drilled", text: "孩子已经习惯把不安塞进更多练习里。" },
          { flag: "academic_owned", text: "他把当年那张“每天五道”的小计划也找了出来。" },
          { flag: "academic_teacher_told", text: "那位曾经取消计时的老师建议他先试两周。" }
        ],
        prompt: "这张临时座位，要不要坐？",
        choices: [
          choice("must_go", "control", "机会来了就必须去", "你强调窗口不会等人，朋友以后还能联系。", "孩子点头：“我去。但跟不上时你别问我为什么没抓住。”", "他进入了更快的轨道，也提前为可能的失败准备解释。", "机会一旦稀缺，就很容易替孩子作答。", "两周后成绩没有掉，孩子午饭却总是一个人吃。", { competence: 8, agency: -5, vitality: -5, openness: -3 }, ["academic_class_forced"]),
          choice("trial", "plan", "把两周真的当试读", "你们列出退出条件：睡眠、情绪和是否还想继续，而不只看排名。", "孩子说：“那我可以中途说不行？”", "试读有了出口，也可能让他在最难的时候过早离开。", "机会可以试，不必一开始就变成不能失败的承诺。", "第一周很累，第二周孩子主动要求再延长一周。", { competence: 6, agency: 4, safety: 3, vitality: -2 }, ["academic_class_trial"]),
          choice("friend", "listen", "先问舍不得的到底是谁", "你没有急着谈前途，先听他讲那位每天一起吃饭的朋友。", "孩子说：“他不是拖累我，他是我在学校能喘气的人。”", "你获得了真实信息，报名确认时间也只剩半天。", "成绩路线之外，也有人在支撑孩子活过学校。", "最后孩子还是去试读，但约好每周三回原班和朋友吃饭。", { openness: 7, safety: 4, competence: 2, time: -2 }, ["academic_friend_seen"]),
          choice("stay", "protect", "替他拒绝这次调班", "你告诉老师孩子状态比窗口重要，不需要每次机会都证明敢抓。", "孩子先松了口气，后来又问：“我是不是其实不行？”", "压力被挡住了，能力是否足够却成了新的疑问。", "保护孩子不被推走，也可能让他怀疑自己是否被低估。", "原班生活恢复正常。下一次名单公布时，孩子看了很久。", { safety: 6, vitality: 5, competence: -4, agency: -2 }, ["academic_class_declined"]),
          choice("decide", "handover", "由他在截止前自己回复", "你提供班级作息和退回机制，不替他发最后那条消息。", "孩子把接受短信写了又删，最后按下发送。", "决定属于他，犹豫也完整地属于他。", "重要选择第一次没有被父母代发。", "他去了重点班。第一天放学只说累，第二天开始讲某一道有意思的题。", { agency: 7, competence: 4, openness: 3, vitality: -2 }, ["academic_class_owned"]),
          choice("course", "spend", "先请老师补齐差距", "你付费安排短期衔接，让孩子在进班前把缺口补上。", "孩子看着缴费页面：“那我得值回这些钱吧？”", "准备更充分，机会也被标上了家庭成本。", "资源能垫高入口，也会让失败显得更贵。", "孩子跟上了前两周，只是不再轻易说想退出。", { competence: 9, vitality: -3, safety: -1, money: -8, time: -2 }, ["academic_class_funded"], { money: 28 })
        ]
      }),
      scene({
        id: "academic_lights_out",
        mode: "高压时刻",
        type: "身心状态",
        title: "最后六十天，他提前熄了灯",
        before: "倒计时牌翻到六十，学校把每一分钟都解释成可能丢掉的分数。",
        body: "晚上十点，孩子合上卷子说今天到此为止。你知道同班同学大多还会学两个小时。",
        callbacks: [
          { flag: "academic_class_forced", text: "这些年，他很少再主动说跟不上。" },
          { flag: "academic_class_trial", text: "你们曾经约过，睡眠也是退出条件之一。" },
          { flag: "academic_class_declined", text: "那次拒绝调班之后，他一直想证明自己不是因为不行。" }
        ],
        prompt: "这盏灯，现在要不要重新打开？",
        choices: [
          choice("open", "control", "把灯打开，再完成一套", "你说六十天以后想睡多久都可以，现在不能在最后一段松。", "孩子坐回桌前：“那你别在门口看着。”", "任务完成了，疲惫从此不再需要被报告。", "冲刺能换来结果，也会教人把身体放到截止日期之后。", "凌晨卷子写完了。第二天早餐，孩子说自己不饿。", { competence: 8, vitality: -9, openness: -5 }, ["academic_final_push"]),
          choice("sleep", "protect", "替他关掉所有催促", "你把班级群静音，也告诉另一位家长今晚不再讨论进度。", "孩子躺下前说：“明早别用这件事夸你开明。”", "他获得了休息，也防着休息被包装成新的育儿成绩。", "真正的保护不需要孩子负责感谢。", "第二天他起得很早，自己完成了一套卷子，但没有告诉你分数。", { vitality: 8, safety: 5, competence: 1, openness: 2 }, ["academic_rest_protected"]),
          choice("ask", "listen", "问今天究竟发生了什么", "你没有讨论别人学到几点，只问是哪一刻让他决定停下。", "孩子说：“下午那场模拟，我看到题就想吐。”", "答案比困倦更严重，也意味着计划必须真的改变。", "身体说出口以后，家庭不能再假装只缺意志力。", "你们取消了明天的加练，联系老师重新安排节奏。", { openness: 9, safety: 6, vitality: 4, competence: -2, time: -3 }, ["academic_burnout_named"]),
          choice("minimum", "plan", "一起划出今晚最低任务", "你们删掉大半计划，只保留两道必须订正的题。", "孩子说：“做完这两道，就真的结束？”", "节奏仍然有人管理，但终点第一次可信。", "计划可以收缩，而不是只能完成或失败。", "十点半灯熄了。那两道题第二天确实没有再错。", { competence: 5, vitality: 2, safety: 3, agency: 2 }, ["academic_minimum_set"]),
          choice("decide", "handover", "让他为今晚和明早负责", "你提醒明天的安排，把学习与睡眠的决定交还给他。", "孩子说：“如果我明天后悔，你也别说早知道。”", "自主权回来时，也带着真实的考试风险。", "父母不替孩子消灭后悔，只保证后悔时不补上一刀。", "灯没有再开。第二天孩子晚起了二十分钟，还是自己去了学校。", { agency: 8, vitality: 5, competence: -2, openness: 3 }, ["academic_rest_owned"]),
          choice("doctor", "truth", "把这当成状态警报", "你说明天先去做一次专业评估，不再用“最后阶段都这样”解释。", "孩子问：“去看了，会不会就证明我真的有问题？”", "求助带来支持，也让孩子面对自己可能需要帮助的事实。", "承认撑不住，不等于承认自己坏掉了。", "评估没有给出简单答案，却让学校同意减少一部分夜间任务。", { vitality: 7, safety: 5, openness: 5, competence: -1, money: -4 }, ["academic_help_sought"], { money: 18 })
        ]
      })
    ]
  },
  {
    id: "creative",
    name: "非标准创作线",
    description: "喜欢会不会被认真对待，也会不会被过早做成赛道。",
    scenes: [
      scene({
        id: "creative_paper_city",
        mode: "兴趣与规则",
        type: "兴趣天赋",
        title: "作业本背面的纸城",
        before: "孩子开始把所有空白处都当成材料，而学校把空白处称为要保持整洁。",
        body: "他剪下作业本后面的几页，搭了一座歪歪扭扭的纸城。第二天老师会检查本子。",
        prompt: "这座城今晚留下吗？",
        choices: [
          choice("tear", "control", "拆掉，重新补好本子", "你说明喜欢不能建立在破坏规则上，让他重新抄写缺页。", "孩子一边抄一边问：“那城里的人住哪里？”", "规则恢复完整，纸城从此只出现在不需要交出去的纸上。", "创造要先学会不留下麻烦。", "本子通过了检查。垃圾桶里那座城被压得很平。", { competence: 4, agency: -6, vitality: -4, openness: -3 }, ["creative_city_torn"]),
          choice("photo", "plan", "拍照留档，再拆掉补页", "你承认它值得留下，也要求把作业本恢复到能交的样子。", "孩子拍了很多角度，最后自己拆了最高的塔。", "作品被看见了，规则也没有消失。", "喜欢可以留下证据，也要学习修复它占用过的东西。", "老师没有发现缺页。照片后来成了孩子第一个作品文件夹的封面。", { competence: 4, agency: 3, safety: 2, vitality: 2, time: -3 }, ["creative_city_archived"]),
          choice("explain_teacher", "truth", "让他带着纸城向老师解释", "你不替他藏，也不替老师定罪，让孩子自己说明为什么剪下那些纸。", "孩子问：“老师生气的时候，你还站我这边吗？”", "他需要承担规则后果，也知道自己的理由可以进入现场。", "被支持不等于不用解释。", "老师批评了缺页，却把纸城留在教室展示了一周。", { agency: 5, competence: 3, openness: 5, safety: 2 }, ["creative_city_explained"]),
          choice("new_book", "spend", "买一本专门做城市的本子", "你把新本子放在桌上，说明作业本不能再剪，这一本随便用。", "孩子先翻了新本子很久：“真的每一页都可以？”", "资源保护了兴趣，也把创造划进一个指定区域。", "家里愿意为混乱准备一块合法的空地。", "纸城被搬进新本子，之后长出了车站和河流。", { vitality: 5, agency: 4, safety: 4, money: -3 }, ["creative_space_bought"], { money: 8 }),
          choice("keep", "protect", "今晚不拆，明天替他和老师谈", "你决定先护住作品，愿意承担老师对家长纵容的评价。", "孩子问：“如果老师说我故意捣乱呢？”", "作品保住了，孩子也可能错过亲自处理规则的机会。", "有人会替喜欢挡一下，但不能永远代替本人说话。", "老师把电话打给了你。孩子在旁边听着，没有插话。", { safety: 6, vitality: 5, agency: -2, competence: -1 }, ["creative_city_defended"]),
          choice("repair", "handover", "把胶带和新纸递给他", "你不决定拆不拆，只要求明早本子必须能交，由他自己想办法。", "孩子把纸城拆了一半，用塔楼背面补回缺页。", "结果不整齐，却同时保住了一部分作品和责任。", "创造不是被放任，而是学会处理自己留下的洞。", "老师在补过的页面写了一个问号。孩子回家后又做了一座不用剪本子的城。", { agency: 7, competence: 5, vitality: 2, time: -2 }, ["creative_city_repaired"])
        ]
      }),
      scene({
        id: "creative_removed",
        mode: "公开评价",
        type: "兴趣天赋",
        title: "被撤下的社团作品",
        before: "作品第一次离开家，进入一个需要被别人决定能不能挂出来的地方。",
        body: "校园展览前，老师撤下了孩子的作品，说主题太压抑，不适合公开展示。孩子回家后说无所谓。",
        callbacks: [
          { flag: "creative_city_torn", text: "这是第二次，他做的东西因为“不合适”消失。" },
          { flag: "creative_city_archived", text: "那个纸城的照片还在作品文件夹第一页。" },
          { flag: "creative_city_explained", text: "他曾经成功向老师解释过一次自己的作品。" }
        ],
        prompt: "你相信这句“无所谓”吗？",
        choices: [
          choice("complain", "protect", "直接联系学校要求挂回去", "你强调审美不能成为随意否定学生的理由。", "孩子急了：“你别让全校都知道是我的。”", "作品可能回来，孩子的体面却被放进更大的冲突。", "替孩子出头之前，也要问他愿不愿意站在冲突中央。", "学校同意重新评估。第二天社团里所有人都知道有家长投诉。", { safety: 3, agency: -4, openness: -2, competence: 1 }, ["creative_parent_complained"]),
          choice("portfolio", "plan", "先收进自己的作品集", "你告诉孩子一次撤展不决定作品的价值，帮他记录创作说明和修改过程。", "孩子问：“作品集是为了以后让谁选我？”", "被否定的作品获得了去处，也开始被纳入下一场评选。", "疗伤和准备下一次竞争，有时会发生在同一个文件夹。", "作品没有回到墙上，却在半年后帮孩子通过另一个社团面试。", { competence: 6, vitality: 2, agency: 2, time: -3 }, ["creative_removed_archived"]),
          choice("meaning", "listen", "问画里发生了什么", "你没有先评价老师，而是让孩子从第一笔讲到最后一笔。", "孩子说：“那不是压抑，是一个人终于可以安静。”", "你听懂了作品，也发现孩子对“安静”的需要比想象中更大。", "先理解作品在说什么，再决定要不要替它辩护。", "那晚画没有被修改。孩子第一次把没画进去的部分也讲了出来。", { openness: 8, safety: 5, vitality: 3, competence: 1 }, ["creative_meaning_heard"]),
          choice("revise", "control", "按展览标准改到能挂", "你指出公开表达需要考虑观众，建议把颜色和标题变得明亮一点。", "孩子问：“那挂上去的是我的画，还是能过审的画？”", "他学会了适配要求，也更谨慎地判断哪些作品不能给你看。", "表达获得位置时，可能已经先改变了自己。", "修改版被挂在走廊。孩子路过时没有停下来。", { competence: 7, agency: -5, vitality: -4, openness: -4 }, ["creative_revised_for_show"]),
          choice("decide", "handover", "让他决定申诉、修改或退出", "你说明每条路的后果，不替他向老师发消息。", "孩子想了一晚，选择把原作带回家，另交一幅新画。", "他没有赢回原来的位置，却练习了怎样保留自己又完成任务。", "决定不是非要硬碰硬，也可以是本人选择的绕路。", "新画挂上了，原作被贴在卧室门后。", { agency: 7, competence: 4, safety: 2, vitality: 2 }, ["creative_response_owned"]),
          choice("joke", "avoid", "把它说成老师看不懂", "你用一句玩笑帮孩子把难堪变轻，说真正的艺术常常不被理解。", "孩子笑了一下，没有再说那幅画。", "情绪被快速安慰，具体的委屈也失去继续存在的机会。", "夸奖有时和否定一样，会跳过作品本人。", "后来有人问为什么撤展，孩子也只说老师没品。", { vitality: 2, safety: 1, openness: -4, competence: -2 }, ["creative_removed_joked"])
        ]
      }),
      scene({
        id: "creative_portfolio",
        mode: "路线分叉",
        type: "升学与未来",
        title: "作品集和模拟成绩摆在一起",
        before: "孩子终于把那些不标准的作品整理成了一条看得见的路。",
        body: "艺术项目的复试邀请来了，时间与学校最后一次重要模拟考试重合。两边都说缺席意味着放弃。",
        callbacks: [
          { flag: "creative_meaning_heard", text: "作品集里保留着那幅关于“终于可以安静”的画。" },
          { flag: "creative_revised_for_show", text: "孩子删掉了几幅最容易通过评审、却最不像自己的画。" },
          { flag: "creative_response_owned", text: "卧室门后的原作被他重新取了下来。" }
        ],
        prompt: "哪一个缺席，由谁承担？",
        choices: [
          choice("exam", "control", "先保住模拟考试", "你认为升学底盘不能因为一次不确定邀请被打穿。", "孩子说：“那我会去考试，但别再说你一直支持我画。”", "标准路线被保住了，支持这件事却需要重新命名。", "口头上的支持，最终会在时间冲突时接受检验。", "模拟成绩不错。复试名单公布时，孩子把群消息设成了免打扰。", { competence: 7, agency: -7, openness: -5, vitality: -4 }, ["creative_exam_chosen"]),
          choice("portfolio", "protect", "替他向学校请假去复试", "你愿意承担老师的不认同，让孩子完整走一次作品路线。", "孩子说：“如果没过，你也别替我把它说成宝贵经历。”", "机会被护住了，失败也因此变得更真实。", "支持不是保证值得，而是允许结果可能不漂亮。", "复试结束时孩子说发挥一般，却第一次主动问下一次还能怎么改。", { agency: 7, vitality: 5, competence: 3, safety: 4 }, ["creative_audition_protected"]),
          choice("ask_options", "truth", "分别向两边争取替代安排", "你让孩子自己写邮件说明冲突，也一起准备可接受的替代方案。", "孩子说：“他们都拒绝的话，我再选。”", "你们可能两边都留下不够坚定的印象，但没有提前接受二选一。", "规则值得先问一次，不必把所有冲突都当成天命。", "学校允许提前考试，项目方没有改时间。孩子第一次发现制度也有可谈的缝。", { competence: 6, agency: 5, openness: 3, time: -5, energy: -3 }, ["creative_both_negotiated"]),
          choice("decide", "handover", "把缺席决定交给孩子", "你只确认他理解两边的后果，不要求他选你更容易接受的那一个。", "孩子说：“我选复试。考砸了也算我选的。”", "他承担方向，也可能把未来的遗憾一起带走。", "人生路线第一次不是由家庭替本人避免后悔。", "他去了复试。模拟考场上空着的座位被拍进了班级群。", { agency: 9, openness: 4, safety: 2, competence: 1 }, ["creative_choice_owned"]),
          choice("deal", "bargain", "用文化课目标换复试", "你同意去复试，条件是之后补考达到约定分数。", "孩子答应得很快：“先让我去，之后都可以谈。”", "机会保住了，热爱也再次需要拿成绩作抵押。", "条件能让家庭松手，也会跟着孩子一起走进考场。", "复试当天他发挥稳定，回来后第一件事是问补考日期。", { competence: 5, agency: 3, vitality: -2, safety: 1 }, ["creative_audition_bargained"]),
          choice("coach", "spend", "请专业老师评估值不值得去", "你花钱买一次外部判断，希望把选择从家庭争执变成专业结论。", "孩子听完评估问：“如果老师说不值得，你就会让我不去吗？”", "信息更多了，决定也可能被新的权威接管。", "专业意见能照亮风险，不能替本人承受结果。", "老师认为值得尝试。你松了口气，孩子却盯着那句“潜力中上”看了很久。", { competence: 7, agency: -1, money: -7, time: -2 }, ["creative_expert_asked"], { money: 25 })
        ]
      })
    ]
  },
  {
    id: "friendship",
    name: "同伴与秘密线",
    description: "孩子如何交朋友，也取决于家是不是一个可以讲难堪的地方。",
    scenes: [
      scene({
        id: "friendship_lone_bag",
        mode: "关系观察",
        type: "同伴关系",
        title: "放学后只剩一个书包",
        before: "孩子第一次拥有一个每天都等自己放学的人，也第一次被那个人丢下。",
        body: "校门口快没人了。孩子抱着朋友的书包等了四十分钟，对方却早已从另一扇门离开。孩子说也许只是忘了。",
        prompt: "你先相信哪一部分？",
        choices: [
          choice("call_parent", "protect", "立刻给对方家长打电话", "你认为让一个孩子空等四十分钟必须得到解释。", "孩子急忙说：“别说是我告状，我明天还要见他。”", "你替他追回应有的交代，也把这段关系带进了成年人之间。", "出头能阻止一次轻慢，也可能让孩子失去自己修补关系的机会。", "对方家长当晚道歉。第二天朋友问孩子为什么什么都要告诉家里。", { safety: 4, agency: -4, openness: -2, competence: 1 }, ["friend_parent_called"]),
          choice("facts", "truth", "先把发生过的事问完整", "你从上一次见面、今天的约定问起，不急着把对方叫成坏朋友。", "孩子讲到一半停住：“我上午也说了很难听的话。”", "等待不再只是受害故事，孩子也必须看见自己的部分。", "被委屈的人也可能做错过事，家里容得下完整版本。", "回家路上，孩子自己发了一条既道歉又追问的消息。", { openness: 8, competence: 4, safety: 3, energy: -2 }, ["friend_full_story"]),
          choice("forget", "control", "告诉他别再和这种人玩", "你把这次失约解释成识人不清，要求孩子及时止损。", "孩子说：“可他不是一直都这样。”", "边界被迅速划清，复杂的人也被迅速分成值得和不值得。", "离开一段关系很利落，理解它为什么坏掉却需要更久。", "孩子答应了。之后他仍然偷偷等那位朋友，只是不再告诉你。", { agency: -3, openness: -6, safety: 1, vitality: -2 }, ["friend_banned"]),
          choice("wait", "listen", "陪他再等十分钟", "你没有立刻解决，只说十分钟后无论如何一起回家。", "孩子靠着你问：“朋友是不是也会突然不喜欢我？”", "你给了难过停留的时间，也让晚饭和后面的安排全部推迟。", "有些关系问题没有即时答案，陪着等本身就是回答。", "十分钟后人没有出现。孩子自己拎起了两个书包。", { safety: 7, openness: 7, vitality: 2, time: -5 }, ["friend_waited_together"]),
          choice("message", "handover", "让他自己决定发什么", "你把手机递过去，只提醒不辱骂、不连发、不拿秘密威胁。", "孩子写了很久：“我生气，但我也想知道你为什么走。”", "话由他发出，后果也需要他第二天面对。", "父母可以守住表达底线，不必代写关系里的每一句话。", "消息半夜才得到回复。两个人都承认自己在等对方先道歉。", { agency: 7, openness: 4, competence: 4, safety: 1 }, ["friend_message_owned"]),
          choice("icecream", "avoid", "先去吃点东西，把这事放小", "你买了孩子喜欢的东西，说朋友之间闹别扭很正常。", "孩子点点头，很快聊起了别的事。", "难过被安抚了，也没有获得被认真命名的机会。", "情绪可以被甜味盖住，但不会因此知道下一步怎么走。", "回家后孩子把那只书包放在门口，一整晚没有再碰。", { vitality: 4, safety: 2, openness: -3, competence: -2, money: -2 }, ["friend_pain_distracted"])
        ]
      }),
      scene({
        id: "friendship_screenshot",
        mode: "秘密与责任",
        type: "同伴关系",
        title: "截图里那个刺眼的笑脸",
        before: "青春期的关系搬进群聊以后，一句话可以在本人后悔之前就被保存。",
        body: "班主任发来一张截图。有人嘲笑同学的口音，孩子在下面回了一个笑脸。孩子说自己只是怕不跟着笑就会成为下一个。",
        callbacks: [
          { flag: "friend_parent_called", text: "孩子先问你：“这次也要直接找别人家长吗？”" },
          { flag: "friend_full_story", text: "你知道，他愿意讲出的版本通常不会只把自己放在无辜位置。" },
          { flag: "friend_banned", text: "他已经很久没有主动告诉你朋友之间发生了什么。" }
        ],
        prompt: "这个笑脸算不算伤害？",
        choices: [
          choice("confiscate", "control", "没收手机并要求退出群聊", "你强调旁观和附和都要付出后果，先切断继续发生的条件。", "孩子说：“退群以后，他们会觉得是我把截图交出去的。”", "伤害被立刻叫停，孩子也独自面对群体的猜疑。", "规则能阻止下一次点击，不能自动教会人如何承受不合群。", "手机安静了三天。返校后，孩子午休时一个人坐在楼梯间。", { competence: 3, agency: -4, openness: -5, safety: -3, vitality: -2 }, ["friend_phone_taken"]),
          choice("apology", "plan", "写一封正式道歉", "你要求孩子说明自己做了什么、造成什么影响，不准用“只是一个表情”缩小责任。", "孩子写到第三遍说：“我道歉以后，他就必须原谅我吗？”", "责任变得清楚，道歉也可能被完成成另一份作业。", "道歉不是换取原谅的表格，而是承认伤害已经发生。", "同学收下了信，没有回复。孩子第一次知道道歉不能控制结果。", { competence: 6, agency: 1, openness: 2, vitality: -1 }, ["friend_apology_written"]),
          choice("fear", "listen", "先问他到底在怕谁", "你暂时不讨论处分，先让孩子说清群里谁决定什么可以笑。", "孩子说出一个你从没听过的名字：“他一句话就能让全班不理人。”", "你看见了孩子的怯懦，也看见了教室里真实的权力。", "理解恐惧不会取消责任，却能找到责任之后还要处理什么。", "你们把情况告诉老师时，没有隐去孩子的笑脸，也没有隐去长期的排挤。", { openness: 9, safety: 5, competence: 3, energy: -3 }, ["friend_group_fear_named"]),
          choice("contact", "handover", "让他自己联系被嘲笑的人", "你不替他写内容，只要求不要辩解、不要催对方表态。", "孩子盯着对话框说：“他不回也算我该受的吗？”", "修复由本人开始，也可能换不回任何关系。", "承担后果包括接受对方暂时不想听。", "消息一直未读。第二天孩子主动把座位旁的嘲笑拦了一次。", { agency: 7, competence: 5, openness: 4, vitality: -2 }, ["friend_repair_owned"]),
          choice("defend", "protect", "先替他向老师解释从众压力", "你担心学校只处理截图里的最后一层，要求老师同时调查群体排挤。", "孩子说：“你可以解释，但别说得像我没有错。”", "他没有被简化成坏孩子，也可能把责任藏在处境后面。", "替孩子补全上下文，不等于替孩子删除自己做过的事。", "学校扩大了调查，处分变轻了。孩子却坚持自己去向那位同学道歉。", { safety: 5, competence: 2, agency: 1, openness: 3 }, ["friend_context_defended"]),
          choice("public", "boundary", "要求他在群里公开承认", "你认为伤害发生在公开场合，修复也不能只在私下。", "孩子问：“那他们以后都知道是我先认错的。”", "公开承担能改变群体气氛，也会把孩子推到新的风险里。", "有些正确选择并不安全，父母必须承认代价由谁承担。", "孩子发出消息后，有两个人跟着删除了自己的话，也有人回了一个嘲笑表情。", { competence: 6, agency: 3, vitality: -4, safety: -2, openness: 2 }, ["friend_public_accountability"])
        ]
      }),
      scene({
        id: "friendship_same_city",
        mode: "关系与未来",
        type: "升学与未来",
        title: "“我们一定去同一个城市”",
        before: "毕业临近，最重要的朋友开始被写进未来地图。",
        body: "孩子和朋友约定填同一座城市，甚至愿意放弃更合适的学校。他说一个人在陌生地方撑不住。",
        callbacks: [
          { flag: "friend_group_fear_named", text: "你知道他曾经为了不被丢下，跟着别人笑过。" },
          { flag: "friend_repair_owned", text: "那次没有得到回复的道歉，让他更珍惜后来留下的人。" },
          { flag: "friend_phone_taken", text: "他对“一个人”这三个字的害怕，你们一直没有真正谈完。" }
        ],
        prompt: "这份约定是支持，还是新的依赖？",
        choices: [
          choice("forbid", "control", "明确禁止为朋友改志愿", "你说关系会变，专业和学校才是自己要承担的未来。", "孩子说：“你说得都对，所以我以后不告诉你为谁做决定。”", "风险被说清了，关系也被排除在“理性选择”之外。", "父母可以阻止一次跟随，却不能靠否定教会孩子独自站稳。", "孩子改回了更好的学校，也把朋友的名字从所有讨论里删掉。", { competence: 6, agency: -5, openness: -6, safety: -2 }, ["friend_city_forbidden"]),
          choice("two_lists", "plan", "先各自填一张独立志愿表", "你要求两个人暂时不看对方答案，各自完成选择后再比较交集。", "孩子说：“如果完全不一样呢？”", "关系被允许进入决策，但不能先覆盖本人的答案。", "好的同行要先有两个各自站立的人。", "两张表有一座城市重合，却不是两个人原本说的那座。", { competence: 6, agency: 6, openness: 3, time: -3 }, ["friend_independent_lists"]),
          choice("lonely", "listen", "先谈他为什么怕一个人", "你没有立刻拆散约定，而是问陌生城市里最让他害怕的场景。", "孩子说：“我怕回宿舍以后，一整天没人知道我说过什么。”", "志愿问题露出关系需求，也可能让提交进度暂时停住。", "先处理孤独，才能知道约定到底在保护什么。", "你们一起查了两所学校的社团和支持资源，孩子开始考虑不只依靠一个人的方案。", { openness: 8, safety: 6, agency: 3, competence: 2 }, ["friend_loneliness_heard"]),
          choice("support", "protect", "允许把同城列为重要条件", "你承认有人陪伴本身就是现实资源，不把它贬成不成熟。", "孩子问：“那我以后后悔，你会不会说都是那个朋友害的？”", "关系被认真计入未来，也可能让孩子低估关系变化的速度。", "情感不是志愿表里的噪音，但也不能成为唯一坐标。", "孩子保留了同城选项，同时主动加上两所自己的保底学校。", { safety: 6, vitality: 4, agency: 2, competence: -1 }, ["friend_city_supported"]),
          choice("decision", "handover", "由他承担跟随的后果", "你说明放弃了什么，不要求他证明这段友情永远不会变。", "孩子说：“我知道可能会散，但现在这是我愿意承担的。”", "选择属于他，家庭必须忍住把未来的变化都叫成教训。", "成熟不是预测关系永远，而是知道不永远也仍然做过选择。", "孩子选择了同城。收到录取消息时，朋友那边还没有结果。", { agency: 9, openness: 4, competence: 1, safety: 1 }, ["friend_city_owned"]),
          choice("year", "bargain", "约定不为同城牺牲专业底线", "你同意考虑同城，但要求学校和专业至少达到双方先定的范围。", "孩子说：“可以，别把那个范围一天改一次。”", "关系获得位置，也被家庭标准围出边界。", "妥协要可信，边界不能在结果不合心意时不断移动。", "最终同城没有实现，两个人却都选到了能接受的专业。", { competence: 5, agency: 4, safety: 2, openness: 2 }, ["friend_city_bounded"])
        ]
      })
    ]
  },
  {
    id: "practical",
    name: "技能与现实线",
    description: "孩子擅长把手弄脏、把问题做出来，但标准答案未必认识这种能力。",
    scenes: [
      scene({
        id: "practical_fan",
        mode: "安全与好奇",
        type: "兴趣天赋",
        title: "被拆开的旧风扇",
        before: "家里坏掉的东西开始对孩子产生一种比新玩具更大的吸引力。",
        body: "你回家时，旧风扇已经被拆成二十多个零件。孩子说想看看为什么不转，电源插头还放在手边。",
        prompt: "先保护什么，安全还是这股好奇？",
        choices: [
          choice("throw", "control", "全部收走，旧电器直接扔掉", "你强调电不是可以试错的东西，终止这次拆解。", "孩子问：“那坏掉的东西只能变垃圾吗？”", "危险消失了，好奇也学会等大人不在时再出现。", "安全如果只剩禁止，孩子会把实验搬到看不见的地方。", "风扇被扔掉。几周后，你在书包里发现一把小螺丝刀。", { safety: 2, agency: -6, openness: -5, vitality: -2 }, ["practical_fan_thrown"]),
          choice("unplug", "boundary", "断电后一起检查", "你先收走插头，再让孩子说明每个零件从哪里拆下。", "孩子立刻开始介绍：“这个我不知道，但我猜是控制快慢的。”", "安全边界明确，好奇没有被判成麻烦。", "危险需要硬边界，边界以内仍然可以探索。", "风扇没有修好，但孩子把零件按顺序装回了大半。", { competence: 6, agency: 4, safety: 4, openness: 4, time: -4 }, ["practical_fan_together"]),
          choice("course", "spend", "报名一个正规动手课程", "你认为兴趣需要工具和老师，避免他在家里乱试。", "孩子问：“报名以后，我还能自己拆吗？”", "入口更安全，也让原本自由的好奇变成有课表的活动。", "资源能保护天赋，也可能顺手把它做成任务。", "课程里他学会了万用表，回家却很少再碰那台旧风扇。", { competence: 8, vitality: -1, agency: -1, money: -7, time: -3 }, ["practical_course_bought"], { money: 24 }),
          choice("diagram", "plan", "先画拆解图再继续", "你要求他记录位置、工具和风险，完成后才能再动下一颗螺丝。", "孩子嫌麻烦，却把每根线画得很认真。", "速度慢了，胡乱尝试开始变成可复盘的方法。", "计划不是为了消灭动手，而是让失败留下线索。", "第二天他凭图装回风扇，剩下两颗螺丝不知道属于哪里。", { competence: 7, agency: 3, vitality: 1, time: -3 }, ["practical_diagram_made"]),
          choice("explain", "listen", "让他先讲已经发现了什么", "你忍住对插头的后怕，先听他说明为什么觉得是开关坏了。", "孩子越讲越快：“我没有插电，我知道那个危险。”", "你获得了重要事实，也看见他并非完全没有安全判断。", "先听不等于不设边界，信息会让边界更准确。", "你们最后仍然收起了电源线，但保留整晚研究机械部分。", { openness: 8, competence: 4, safety: 3, agency: 3, time: -4 }, ["practical_reasoning_heard"]),
          choice("own", "handover", "给他一套安全工具和清单", "你列出绝不能碰的部分，其余由孩子自己拆、装、承担损坏。", "孩子确认：“装不回去也不会骂？”", "自主权扩大了，家里也必须接受东西可能真的报废。", "负责包括允许结果不漂亮，也包括清楚哪些风险不能试。", "风扇最后转了十秒又停下。孩子把那十秒录了下来。", { agency: 8, competence: 6, vitality: 3, money: -3 }, ["practical_tools_given"], { money: 10 })
        ]
      }),
      scene({
        id: "practical_first_order",
        mode: "金钱与规则",
        type: "金钱职业",
        title: "八十元的第一笔订单",
        before: "孩子开始发现，自己会做的东西可以从别人那里换回钱。",
        body: "同学转来八十元，请孩子帮忙完成一份模型作业。孩子说自己只是负责制作，对方会自己讲解。",
        callbacks: [
          { flag: "practical_fan_thrown", text: "那些被禁止的拆解，后来还是长成了熟练的手艺。" },
          { flag: "practical_diagram_made", text: "孩子拿出了完整的制作步骤和报价清单。" },
          { flag: "practical_tools_given", text: "那套安全工具已经被他用得掉漆。" }
        ],
        prompt: "这是劳动、帮忙，还是代做？",
        choices: [
          choice("return", "control", "退钱并终止订单", "你判断只要成果交给别人署名，就是越过了底线。", "孩子说：“那我教他做，可以收钱吗？”", "规则被守住了，孩子也开始认真追问规则的边界。", "直接叫停可以保护底线，之后仍要回答能力怎样合法换回价值。", "钱退了。同学第二天找了另一个人，成品比孩子原计划的更像代做。", { competence: 2, agency: -4, openness: 1, safety: 1 }, ["practical_order_stopped"]),
          choice("teach", "boundary", "改成付费辅导，让对方亲手完成", "你要求孩子只做示范和教学，最终模型必须由同学自己装。", "孩子重新报价：“那教不会算谁的？”", "交易从卖结果变成卖过程，也需要更高的沟通成本。", "边界不是不许赚钱，而是清楚谁应该拥有最后的成果。", "同学做得歪歪扭扭，却真的能在课堂上解释每个结构。", { competence: 7, agency: 5, openness: 3, time: -4 }, ["practical_order_taught"]),
          choice("why", "listen", "先问他为什么这么想挣钱", "你没有立刻审判订单，先问八十元准备拿来做什么。", "孩子说想换一套你一直觉得没必要的工具。", "动机被看见了，但作业署名的问题仍然没有消失。", "理解需求不会自动让做法正确，却能找到更好的替代路线。", "你们最后退掉一半钱，改成共同制作；工具则由孩子再攒一部分。", { openness: 8, agency: 4, competence: 3, money: 1 }, ["practical_money_reason_seen"]),
          choice("business", "plan", "把服务范围写成一张清单", "你们明确什么能做、什么只能教、什么绝不接，并记录工时和材料。", "孩子写下第一条：“不能替别人假装会。”", "挣钱开始有规则，也更像一件需要经营的事。", "现实能力不必躲着成长，但要在第一笔钱时学会边界。", "之后的小订单变少了，留下来的客户却愿意为讲解过程付费。", { competence: 8, agency: 5, openness: 2, money: 4, time: -3 }, ["practical_rules_written"]),
          choice("allow", "avoid", "只要老师没发现，就当一次小生意", "你觉得社会本来就有人买服务，八十元不值得上纲上线。", "孩子笑了：“那我下次可以接更贵的吗？”", "现实感被鼓励了，底线也被交给“会不会被发现”来判断。", "赚钱如果只剩风险计算，会慢慢挤掉对责任的判断。", "订单顺利交付。后来孩子开始删除和客户的聊天记录。", { competence: 5, agency: 3, openness: -6, money: 6, safety: -2 }, ["practical_secret_orders"]),
          choice("own_decision", "handover", "让他自己决定，并承担学校后果", "你说清自己的判断，不替他退钱，也不承诺出事后替他解释。", "孩子想了一晚，第二天把订单改成了辅导。", "选择没有被夺走，责任也没有被父母代付。", "交还决定权不等于假装没有立场。", "他少赚了三十元，却第一次在记账本里写下“为什么没赚”。", { agency: 8, competence: 5, openness: 4, safety: 1 }, ["practical_order_owned"])
        ]
      }),
      scene({
        id: "practical_contract",
        mode: "路线分叉",
        type: "升学与未来",
        title: "录取页面旁边的学徒合同",
        before: "标准路线给出了一张普通大学录取通知，另一条路给出一份立即开始工作的合同。",
        body: "一家小型工作室愿意收孩子做带薪学徒。工资不高、没有漂亮头衔，但做的正是他这些年一直在做的东西。",
        callbacks: [
          { flag: "practical_rules_written", text: "那张服务清单后来变成了孩子作品履历的第一页。" },
          { flag: "practical_secret_orders", text: "你们都知道，他已经在你看不见的地方接过更多订单。" },
          { flag: "practical_order_owned", text: "记账本里那句“为什么没赚”还被他保留着。" }
        ],
        prompt: "这份不标准的合同，值得放弃大学吗？",
        choices: [
          choice("college", "control", "先读大学，合同以后还会有", "你认为学历是最低限度的安全垫，工作机会不该只看眼前。", "孩子说：“以后还有的，可能是合同，不一定还是这件事。”", "安全垫保住了，正在发热的方向却需要先冷却四年。", "稳妥路线也有机会成本，只是它通常不被写在通知书上。", "孩子去报到，工具箱被留在家里，直到第一个长假才重新打开。", { competence: 5, agency: -6, vitality: -4, safety: 1 }, ["practical_college_chosen"]),
          choice("verify", "truth", "一起把合同逐条查清", "你不先讨论体面，先核对工时、师傅、保险、退出机制和真正能学到什么。", "孩子说：“查完还不靠谱，我就不去。”", "陌生路线从梦想变成了可以被验证的现实。", "尊重一条路，不等于跳过尽职调查。", "合同里确实有两处含糊。工作室愿意修改一处，拒绝了另一处。", { competence: 8, agency: 5, openness: 4, time: -5, energy: -3 }, ["practical_contract_checked"]),
          choice("trial", "bargain", "申请保留学籍，先试三个月", "你们尝试为两条路线争取重叠期，约定用具体标准复盘。", "孩子说：“别把三个月变成每天一次验收。”", "试错有了退路，也可能让他始终无法完全投入。", "留后路能降低风险，后路也会不断提醒人前路可能不被相信。", "学校同意延迟报到。第一个月，孩子每天累得倒头就睡。", { competence: 7, agency: 4, vitality: -3, safety: 3 }, ["practical_contract_trial"]),
          choice("go", "protect", "支持他先去工作室", "你愿意替这条路线承受亲戚和老师的质疑，不要求孩子把选择包装成逆袭故事。", "孩子说：“没做成的时候，也别替我编一个成功学结尾。”", "他得到一次完整尝试，也会面对同龄人继续升学时的动摇。", "支持非标准道路，也包括允许它最后只是一次普通失败。", "孩子签了合同。第一周做的全是整理工具和打扫台面。", { agency: 8, vitality: 5, competence: 4, safety: 5 }, ["practical_contract_supported"]),
          choice("decide", "handover", "把两份文件都交给他", "你说明家庭能提供的底线，不要求孩子用未来证明你今天开明。", "孩子说：“我选合同，但通知书我想留着。”", "决定权完整交出，怀疑和纪念也可以同时存在。", "一个人可以坚定地选择，也可以舍不得另一条没有走的路。", "通知书被收进抽屉，合同上第一次出现孩子自己的签名。", { agency: 10, openness: 5, competence: 2, safety: 2 }, ["practical_contract_owned"]),
          choice("invest", "spend", "出钱买设备，让他独立接单", "你不信任小工作室的条件，提出由家庭提供设备，直接试着做自己的项目。", "孩子问：“你是支持我，还是想把老板换成你？”", "资源扩大了可能，也让家庭更深入地进入孩子的事业。", "父母出资以后，支持和控制会变得更难分开。", "设备到了，第一笔订单也到了。每次亏损都同时出现在家庭账本里。", { competence: 7, agency: 1, money: -12, safety: -1, openness: 1 }, ["practical_family_invested"], { money: 38 })
        ]
      })
    ]
  }
];

const familyArcs = [
  {
    id: "budget",
    name: "预算会突然收紧的家",
    description: "钱够过日子，但每一次长期投入都需要有人放弃别的东西。",
    resources: { money: 48, time: 44, energy: 50 },
    effects: { competence: 1, vitality: -1 },
    scenes: [
      scene({
        id: "budget_renewal",
        mode: "家庭资源",
        type: "金钱职业",
        title: "兴趣班续费单",
        before: "孩子第一次持续喜欢一件需要按季度付费的事。",
        body: "老师说下季度要升级课程，费用几乎翻倍。孩子刚学会一个新动作，每天回家都要演示一遍。",
        prompt: "家里的钱，要不要替这份喜欢继续下注？",
        choices: [
          choice("pay", "spend", "先续一年，不让孩子知道压力", "你从别的开支里挪出费用，只告诉孩子安心继续。", "孩子高兴地问：“那我可以一直学吗？”", "喜欢没有被打断，家庭代价却没有进入孩子的世界。", "被保护的童年，也可能误以为资源从来不需要选择。", "课续上了。接下来几个月，你取消了自己的几次安排。", { vitality: 5, competence: 5, safety: 3, money: -12, energy: -4 }, ["budget_paid_silently"], { money: 28 }),
          choice("stop", "control", "到这一期为止", "你认为家庭不能被一项兴趣长期绑住，趁沉没成本还不高及时停。", "孩子问：“是不是我学得不够好，所以不值得？”", "账目恢复安全，孩子却把资源决定理解成对自己的评价。", "父母说的是预算，孩子听见的常常是值不值得。", "最后一节课上，孩子没有再举手展示新动作。", { money: 6, competence: -4, vitality: -6, openness: -3 }, ["budget_class_stopped"]),
          choice("month", "bargain", "只续一个月，看投入程度", "你把出勤和练习写进约定，做到再继续。", "孩子认真问：“生病请假也算没做到吗？”", "机会被保留，也从喜欢变成了一份每周验收的合同。", "条件能延长资源，也会改变喜欢的味道。", "这个月孩子一天没漏练，月底却说有点不想去了。", { competence: 5, vitality: -2, money: -4, agency: -1 }, ["budget_class_bargained"]),
          choice("tell", "truth", "把预算讲成孩子能懂的版本", "你说清这笔钱意味着少一次旅行或少买另一件东西，让他参与选择。", "孩子想了很久：“那我选上课，旅行以后再去。”", "他接触到家庭现实，也可能过早为大人的钱感到负责。", "让孩子参与，不等于把养家的焦虑全部交给孩子。", "课程续了半年。后来每次请假，孩子都会先说那节课很贵。", { agency: 5, openness: 5, competence: 3, vitality: -1, money: -6 }, ["budget_opened"]),
          choice("alternatives", "plan", "找更便宜的替代课程", "你们比较社区课、线上课和原老师，承认价格也是条件之一。", "孩子问：“换老师以后，我现在的朋友还在吗？”", "路线得以继续，但喜欢里的关系成本第一次被看见。", "便宜的替代不是同一件东西，选择时要承认失去的部分。", "孩子转去社区课，进度慢了，却意外喜欢上新老师的方式。", { competence: 3, agency: 3, money: -3, safety: 2, time: -3 }, ["budget_alternative_found"]),
          choice("choose", "handover", "给出总预算，由他选择怎么用", "你告诉孩子这半年能用于兴趣的总额，让他在课程、器材和其他活动之间分配。", "孩子把数字改了很多次，最后只续了一个季度。", "自由变得具体，也意味着有些愿望必须由本人亲手划掉。", "钱的边界可以限制选择，也可以第一次让选择属于孩子。", "剩下的钱被他留着，没有立刻花掉。", { agency: 7, competence: 3, openness: 3, money: -5 }, ["budget_child_allocated"])
        ]
      }),
      scene({
        id: "budget_income_drop",
        mode: "家庭危机",
        type: "家庭资源",
        title: "家里突然少了一份工资",
        before: "大人的工作变动第一次直接撞上孩子已经习惯的生活。",
        body: "一位家长失业了。补课、社团旅行和刚谈好的新电脑不可能全部保留。孩子还不知道发生了什么。",
        callbacks: [
          { flag: "budget_paid_silently", text: "这些年，孩子几乎没见过家庭为他的投入犹豫。" },
          { flag: "budget_opened", text: "他曾经参与过一次预算选择，也记得自己后来总怕浪费。" },
          { flag: "budget_child_allocated", text: "那次没有花完的兴趣预算还剩下一小部分。" }
        ],
        prompt: "这次变化，要让孩子知道多少？",
        choices: [
          choice("hide", "protect", "先瞒住，维持原来的安排", "你用储蓄和借款撑住几个月，不想让孩子在关键阶段分心。", "孩子只问：“你们最近为什么总在半夜说话？”", "生活表面没变，家里的紧张却失去了可以解释的名字。", "隐瞒能买到一段平静，也会让孩子用自己猜测原因。", "课程都保住了。孩子却开始小心观察每一次快递和外卖。", { competence: 4, safety: -2, openness: -4, money: -12, energy: -7 }, ["budget_crisis_hidden"], { money: 20 }),
          choice("cut_all", "control", "一次性停掉所有非必要开支", "你把生活迅速切换到最低成本，认为全家必须共同承担。", "孩子看着被取消的安排：“我连哪一个最重要都不能选吗？”", "现金压力立刻下降，孩子也把家庭危机体验成突然失去决定权。", "危机需要快，但快不必意味着所有人的声音都被删掉。", "账面稳了下来。孩子之后很久不再主动提出需要花钱的事。", { money: 12, competence: -4, agency: -6, openness: -4, vitality: -5 }, ["budget_everything_cut"]),
          choice("meeting", "truth", "召开一次不过度细讲的家庭会议", "你说明收入暂时减少、哪些底线不会变，也明确失业不是孩子造成的。", "孩子问：“那我现在少要一点，会不会有帮助？”", "现实被说清了，孩子仍然会想替家里承担。", "告诉真相时，也要反复把不属于孩子的责任拿回来。", "家庭列出三项必须保留的开支，孩子把自己的需求放在了第二项。", { openness: 8, safety: 5, agency: 3, energy: -3 }, ["budget_crisis_told"]),
          choice("prioritize", "plan", "让每个人保留一件最重要的事", "你们不按谁更辛苦排序，每个人都说出最不愿失去的一项。", "孩子说出社团旅行，又在听完大人的选择后想改口。", "家庭获得了共同规则，也暴露出牺牲并不会自然公平。", "资源收紧时，公平不是平均取消，而是让每个人都被计入。", "旅行被保留，新电脑延期。孩子回来后把剩下的零花钱放在餐桌上。", { agency: 5, safety: 4, openness: 5, money: 5, vitality: 2 }, ["budget_one_thing_kept"]),
          choice("child_choice", "handover", "只让他在自己的项目里取舍", "你给出孩子可用的预算，不让他参与房贷和成年人开支。", "孩子划掉补课，保留社团：“这个后果我来承担。”", "选择范围被保护住了，也真的会影响之后的成绩或机会。", "参与家庭现实，不等于成为家庭财务的共同负责人。", "社团保住了。第一次月考退步时，孩子没有拿失业当借口。", { agency: 7, competence: -2, safety: 4, openness: 3, money: 7 }, ["budget_child_scope"]),
          choice("borrow", "spend", "向亲友借钱撑过关键期", "你决定先保住眼前路线，把家庭压力推迟到以后偿还。", "孩子后来从亲戚口中听见：“你爸妈为了你借了不少。”", "机会没有断，支持却被别人说成了一笔亲情债。", "资源可以跨过低谷，叙述资源的人也会改变孩子怎样理解这份爱。", "关键安排都继续了。每次家庭聚会，孩子开始主动帮忙收拾到最后。", { competence: 7, safety: -3, vitality: -3, money: 4, energy: -6 }, ["budget_money_borrowed"])
        ]
      })
    ]
  },
  {
    id: "grandparents",
    name: "隔代共同养育的家",
    description: "时间更充足，但爱孩子的人对什么叫为他好并没有同一答案。",
    resources: { money: 52, time: 62, energy: 43 },
    effects: { safety: 3, openness: 1 },
    scenes: [
      scene({
        id: "grandparents_hidden_homework",
        mode: "照护分歧",
        type: "家庭关系",
        title: "奶奶替他藏起了没写完的作业",
        before: "孩子很早就发现，不同大人那里有不同版本的规则。",
        body: "你在沙发缝里找到没写完的练习。奶奶说孩子昨天太困，是她让先睡，也答应替他向你保密。",
        prompt: "先谈作业、撒谎，还是那份心疼？",
        choices: [
          choice("punish", "control", "要求孩子补完，并为隐瞒道歉", "你强调心疼不能成为破坏规则的理由，谁参与隐瞒谁都要说清楚。", "孩子看着奶奶：“是我求她别说的。”", "规则重新统一，孩子也确认大人之间的矛盾可能由自己引爆。", "家庭一致很重要，但不能让孩子负责修复所有大人的分歧。", "作业补完了。之后孩子不再请奶奶保密，也很少向她讲学校的事。", { competence: 5, agency: -4, openness: -5, safety: -3 }, ["grandparents_secret_punished"]),
          choice("adult_talk", "protect", "先让孩子离开，再和奶奶谈", "你不让孩子站在两个大人中间选边，先单独讨论以后如何处理疲惫和作业。", "孩子在门外问：“你们是不是因为我吵架？”", "冲突没有公开审判他，但关上的门也会让孩子猜。", "不让孩子夹在中间，还需要事后告诉他哪些不是他的责任。", "你们订下新规则：可以先睡，但第二天由孩子自己向老师说明。", { safety: 5, competence: 3, openness: 2, energy: -4 }, ["grandparents_adults_aligned"]),
          choice("why_tired", "listen", "先问昨天为什么困成那样", "你把练习放下，让孩子讲完学校、兴趣班和回家后的整个晚上。", "孩子说：“我知道没写不对，但我真的睁不开眼。”", "身体被听见了，隐瞒仍然需要之后处理。", "理解原因不是免除责任，而是让责任落在真实处境里。", "你们决定补一半，并由孩子自己写说明。奶奶第一次没有替他签字。", { openness: 8, safety: 5, competence: 2, vitality: 4 }, ["grandparents_tiredness_heard"]),
          choice("rule_card", "plan", "三个人一起写一张例外规则", "你们规定什么情况能先睡、谁通知老师、第二天怎样补，不再靠临时结盟。", "孩子认真加了一条：“不能背着另一个人答应。”", "家庭规则更复杂，却第一次把所有照护者都写进同一张纸。", "一致不是一个人赢，而是例外也有共同承认的办法。", "规则贴在冰箱上。第一次启用时，奶奶提醒孩子自己发消息。", { competence: 5, agency: 4, openness: 5, safety: 3 }, ["grandparents_rule_written"]),
          choice("grandma_right", "avoid", "这次算了，别伤老人心", "你接受奶奶的处理，觉得一晚作业不值得把家里弄僵。", "孩子很快把练习收起来：“那今天也可以先不写吗？”", "气氛被保住，规则却变成取决于谁当天在家。", "回避冲突不会消除分歧，只会把分歧变成孩子可利用的地图。", "之后每次你加班，孩子都会先问今晚是谁来管。", { safety: 2, competence: -5, openness: -1, energy: 2 }, ["grandparents_difference_avoided"]),
          choice("own", "handover", "让孩子自己告诉老师并补救", "你说明大人们都会停止替他圆谎，何时补、怎样解释由他安排。", "孩子说：“老师骂我的时候，你们不能突然说早知道。”", "责任回到本人，大人也必须克制事后证明自己正确。", "自由处理后果，需要家人不在失败时围上来复盘。", "孩子第二天主动留下补作业。回家后只说老师没有想象中生气。", { agency: 7, competence: 5, openness: 3, safety: 1 }, ["grandparents_consequence_owned"])
        ]
      }),
      scene({
        id: "grandparents_two_plans",
        mode: "家庭拉扯",
        type: "家庭关系",
        title: "冰箱上的两张中考时间表",
        before: "升学临近，过去的小分歧都获得了一个看似不能耽误的理由。",
        body: "你贴了一张冲刺计划，外公第二天又贴上一张“每天必须散步和睡够”的计划。孩子两张都没有撕，只是什么也没执行。",
        callbacks: [
          { flag: "grandparents_rule_written", text: "冰箱上还留着小时候那张三个人一起写的例外规则。" },
          { flag: "grandparents_difference_avoided", text: "孩子早已熟悉怎样在不同大人的规则之间获得空白。" },
          { flag: "grandparents_consequence_owned", text: "他曾经自己向老师承担过一次后果。" }
        ],
        prompt: "这个家需要一张谁的时间表？",
        choices: [
          choice("mine", "control", "撤掉外公那张，执行冲刺计划", "你强调关键阶段必须由最了解升学的人统一指挥。", "孩子说：“那我能不能也先退出这场指挥？”", "计划恢复单一，家庭支持也更像一条单向命令。", "统一能提高执行力，也会让不同的关心只剩服从或反对。", "成绩短期上升。外公不再谈学习，只在深夜把水果放在门口。", { competence: 8, vitality: -6, openness: -4, safety: -2 }, ["grandparents_exam_controlled"]),
          choice("theirs", "protect", "采用外公的休息方案", "你承认自己可能把焦虑写得太满，先保住睡眠和身体。", "孩子问：“考差了以后，你会不会怪这张表？”", "节奏松下来，保护也带着未来可能追责的不安。", "真正选择休息，意味着结果不理想时不能把责任推回休息。", "睡眠恢复了，成绩没有明显上升，也没有继续下降。", { vitality: 8, safety: 5, competence: -2, openness: 3 }, ["grandparents_rest_chosen"]),
          choice("blank", "listen", "问孩子为什么两张都不做", "你让两个大人暂时闭嘴，先听孩子描述一天真正怎样过去。", "孩子说：“你们每个人都在等自己的方案赢。”", "问题从时间管理变成了家庭竞争，也让所有人都不太舒服。", "孩子不执行，有时不是懒，而是不想替大人判输赢。", "两张表都被取下。孩子自己写了一张只有四项的版本。", { openness: 9, agency: 6, safety: 4, competence: 3, energy: -3 }, ["grandparents_child_heard"]),
          choice("merge", "plan", "三方只保留各自最重要的一项", "你保留练习，外公保留睡眠，孩子保留一段不被安排的时间。", "孩子问：“这次真的不会越加越多？”", "妥协获得结构，也需要大人持续忍住临时追加。", "共同计划的难点不在写出来，而在每个人都不偷偷扩张。", "一周后计划仍在运行。你删掉了一次原本想临时加上的测试。", { competence: 5, vitality: 5, agency: 4, safety: 4 }, ["grandparents_plan_merged"]),
          choice("child_plan", "handover", "由孩子交一张方案，三人只提问题", "你们不允许直接修改，只能问他怎样应对落下、疲惫和手机。", "孩子写完说：“你们可以不同意，但别各做一张新的。”", "决定权提升了，计划也可能不够应对真正的考试强度。", "把方案交给孩子，不等于大人失去提问和支持的责任。", "执行并不完美，但孩子第一次主动报告哪一项需要调整。", { agency: 8, competence: 4, openness: 5, vitality: 2 }, ["grandparents_plan_owned"]),
          choice("deal", "bargain", "用下一次成绩决定采用哪张", "你把两种教育方案变成一次短期对照，约定看结果再选。", "孩子说：“所以我这次考多少，决定你们谁是对的？”", "争执获得了衡量标准，孩子也成了两套爱之间的实验结果。", "数据能比较方案，却不能让孩子承担证明哪个大人更会爱。", "考试结果处在中间，没有任何一方真正服气。", { competence: 5, vitality: -3, openness: -3, safety: -4 }, ["grandparents_plans_competed"])
        ]
      })
    ]
  },
  {
    id: "moving",
    name: "不断换地图的家",
    description: "家庭机会变多，孩子却需要反复重新介绍自己。",
    resources: { money: 58, time: 38, energy: 46 },
    effects: { agency: 2, safety: -2, openness: -1 },
    scenes: [
      scene({
        id: "moving_no_goodbye",
        mode: "家庭决定",
        type: "同伴关系",
        title: "没来得及说再见的转园通知",
        before: "大人的工作获得了新机会，孩子的地图却要在一个周末内清空。",
        body: "下周就要搬家。孩子刚在幼儿园交到第一个每天一起玩的朋友，而新的工作机会无法再等一个月。",
        prompt: "这个决定里，孩子能拥有哪一部分？",
        choices: [
          choice("announce", "control", "直接告诉他必须搬", "你说明这是全家的重要机会，难过可以有，决定不会改变。", "孩子问：“那你为什么还问我舍不舍得？”", "现实边界很清楚，孩子也听懂了自己的感受不进入决策。", "无法改变的决定仍可以留出尊重，而不是假装征求意见。", "搬家顺利完成。孩子到新园第一周每天都说没人好玩。", { competence: 2, agency: -5, openness: -4, safety: -3 }, ["moving_announced"]),
          choice("goodbye", "plan", "安排一场正式告别", "你无法改变搬家，但把剩余时间用来交换地址、做小礼物和说再见。", "孩子反复问：“说了再见，他就不会忘记我吗？”", "失去没有被取消，却获得了一个可以记住的形状。", "告别不能保证关系不断，只能让离开不必像突然消失。", "最后一天朋友哭了。孩子在新家把合照放在枕头边。", { safety: 5, openness: 5, vitality: -1, time: -5 }, ["moving_goodbye_made"]),
          choice("choice", "handover", "让他决定最后几天怎么过", "你给出不能改变的搬家日期，其余告别方式、带走什么由孩子安排。", "孩子选择最后一天不说再见：“我不想在学校哭。”", "选择被尊重，也可能留下以后无法补回的遗憾。", "拥有告别权，也包括选择暂时不告别。", "他没有当面告别，搬家后却录了十几次语音都没有发出。", { agency: 7, openness: 2, safety: 1, vitality: -2 }, ["moving_goodbye_owned"]),
          choice("promise", "protect", "保证以后经常带他回来", "你想减轻失去，答应每个月都安排见面。", "孩子立刻开始数下一次见面的天数。", "希望被保住了，也可能建立在家庭无法长期兑现的频率上。", "安慰里的承诺一旦具体，就会成为孩子认真等待的日期。", "第一次见面实现了，第二个月因为加班取消。孩子没有发脾气。", { safety: 4, vitality: 2, time: -3, openness: -2 }, ["moving_return_promised"]),
          choice("why", "truth", "承认这是大人的选择和收益", "你没有说全是为了孩子，而是说明工作、收入和你自己的愿望都参与了决定。", "孩子问：“所以你也有自己想要的东西？”", "家庭决定第一次没有被包装成全部为孩子牺牲。", "父母承认自己的欲望，孩子才不用为所有变化背负感恩。", "孩子仍然不愿搬，却开始问新城市有没有同样大的滑梯。", { openness: 8, safety: 4, agency: 3 }, ["moving_adult_desire_named"]),
          choice("delay", "spend", "付出代价，把搬家推迟两周", "你和新单位协商并承担额外房租，让孩子完成这一段学期。", "孩子问：“是因为我，所以你工作会更难吗？”", "告别完整了，孩子也看见家庭为他的关系支付了真实成本。", "让出资源可以表达重视，也要避免把成本变成孩子日后的债。", "两周后孩子亲手关上教室储物柜，没有再问为什么突然走。", { safety: 7, openness: 5, money: -8, energy: -5, time: -4 }, ["moving_delayed"], { money: 24 })
        ]
      }),
      scene({
        id: "moving_again",
        mode: "命运回声",
        type: "同伴关系",
        title: "又一张转学申请表",
        before: "多年以后，家庭再次遇到一份更好的工作机会，而孩子已经有了不能轻易带走的生活。",
        body: "新城市的学校更强，家庭收入也会提高。孩子说这一次不走，甚至愿意暂时留在亲戚家。",
        callbacks: [
          { flag: "moving_announced", text: "孩子把申请表推回来：“上一次你也说决定不会变。”" },
          { flag: "moving_goodbye_made", text: "旧合照还在抽屉里，但照片里的人早已很少联系。" },
          { flag: "moving_adult_desire_named", text: "孩子问得很直接：“这一次，你自己到底有多想去？”" }
        ],
        prompt: "家庭应该一起移动，还是允许孩子留下？",
        choices: [
          choice("together", "control", "一家人必须一起走", "你认为未成年阶段家庭完整比眼前关系更重要，新学校也并不差。", "孩子说：“你要的是一家人在一起，还是所有人都在你决定的地方？”", "家庭形式被保住了，孩子的根再次由大人拔起。", "一起生活不自动等于彼此靠近。", "转学手续完成。孩子在新学校表现正常，却不再带同学回家。", { competence: 4, agency: -7, openness: -6, safety: -3, vitality: -3 }, ["moving_again_forced"]),
          choice("stay", "protect", "支持他暂时留下", "你接受分居和照护安排的复杂，让孩子保住学校与关系。", "孩子问：“你们走了以后，我后悔还能改吗？”", "生活连续性被保护，家庭日常却真的出现了距离。", "保护孩子的根，也要承担不再每天参与他生活的失落。", "孩子留了下来。第一次视频通话时，你们都只聊了天气和作业。", { agency: 6, vitality: 4, safety: -1, openness: 1, money: -5, time: -5 }, ["moving_child_stayed"]),
          choice("trial", "plan", "用一个学期做双城试运行", "你们约定评估学习、照护、情绪和家庭成本，不把坚持或回来解释成输。", "孩子说：“回来不是证明我当初选错，对吗？”", "两条路都有试错空间，也意味着全家长期消耗。", "可逆的决定会更诚实，但维持可逆需要真实资源。", "三个月里你们往返很多次。孩子最终主动提出完成学年后再搬。", { agency: 5, safety: 4, openness: 5, money: -8, energy: -6 }, ["moving_dual_city_trial"], { money: 22 }),
          choice("what_stays", "listen", "先问他真正不能离开的是什么", "你不把答案预设成朋友或学校，让孩子把具体的人和事一一说出来。", "孩子说到最后：“还有一个在这里比较像我的我。”", "搬家问题变成身份问题，也不再能只靠学校排名解决。", "孩子舍不得的可能不是地点，而是在那里长出来的自己。", "你们把决定推迟一周。孩子带你走了一遍他每天放学的路。", { openness: 9, safety: 5, agency: 4, time: -4 }, ["moving_identity_heard"]),
          choice("adult_cost", "truth", "把大人的收益和代价全部摊开", "你说明薪水、职业机会、分居成本，也承认这不是单纯为了孩子。", "孩子说：“那我们是在谈每个人想要什么，不是在谈谁更懂事。”", "家庭第一次以多个主体讨论，而不是要求孩子配合唯一大局。", "诚实不会自动产生共识，但能让牺牲不再被冒名。", "最终没人完全满意，却没人再说这一切都是为了另一个人。", { openness: 8, agency: 5, safety: 4, energy: -3 }, ["moving_tradeoffs_named"]),
          choice("child_vote", "handover", "把最后一票交给孩子", "大人先给出能承担的两个方案，让孩子决定自己去或留。", "孩子说：“我选留下，但你们不要把想我变成我的错。”", "决定权巨大，孩子也可能背负家庭分开是自己造成的感觉。", "把票交出去时，大人必须继续承担方案本身的责任。", "孩子留下。你们每次离开都明确说，这是全家的安排，不是他拆散了家。", { agency: 9, openness: 6, safety: 3, vitality: 2 }, ["moving_choice_owned"])
        ]
      })
    ]
  }
];

export { childArcs, childProfiles, choice, familyArcs, finalScene, openingScene, scene };
