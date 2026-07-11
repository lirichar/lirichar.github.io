const MOTIFS = [
  {
    id: "better_life",
    words: ["比我好", "过得好", "少吃苦", "别受苦"],
    promise: "让孩子拥有一种比自己更宽的生活",
    fear: "孩子重复你吃过的苦",
    blindSpot: "你可能会先替孩子定义什么才算更好",
    pull: "security"
  },
  {
    id: "achievement",
    words: ["清华", "北大", "名校", "985", "211", "第一", "优秀", "上岸", "考上"],
    promise: "替孩子争取更多不会轻易关上的门",
    fear: "一次落后会变成一生没有选择",
    blindSpot: "你容易把可比较的成绩当成最可靠的答案",
    pull: "achievement"
  },
  {
    id: "obedience",
    words: ["听话", "懂事", "省心", "乖", "别让我操心", "不许", "必须"],
    promise: "教孩子成为一个能在规则里站稳的人",
    fear: "失控、惹事和别人对这个家的评价",
    blindSpot: "孩子的反对可能先被你听成不懂事",
    pull: "obedience"
  },
  {
    id: "happiness",
    words: ["快乐", "幸福", "健康", "自由", "开心", "松弛"],
    promise: "给孩子一个不必靠痛苦证明价值的人生",
    fear: "你的期待本身也会成为孩子的负担",
    blindSpot: "你可能在真正需要立界限时过早退开",
    pull: "happiness"
  },
  {
    id: "security",
    words: ["稳定", "体面", "铁饭碗", "安全", "顺利", "平安"],
    promise: "替孩子把未来的风险尽量挡在门外",
    fear: "孩子因为一次选择失去重新开始的余量",
    blindSpot: "陌生的道路容易被你提前判定为危险",
    pull: "security"
  },
  {
    id: "wealth",
    words: ["赚钱", "发财", "有钱", "成功", "出人头地", "搞钱", "生意"],
    promise: "让孩子不再为钱放弃重要的东西",
    fear: "孩子被现实困在和你相同的位置",
    blindSpot: "你容易先问一件事值不值钱，再问孩子喜不喜欢",
    pull: "wealth"
  },
  {
    id: "talent",
    words: ["画画", "音乐", "写作", "跳舞", "艺术", "天赋", "喜欢的事", "做自己"],
    promise: "认真对待孩子身上不标准的那一点光",
    fear: "天赋被耽误，或者热爱最后养不活自己",
    blindSpot: "一旦看见天赋，你可能忍不住把喜欢做成项目",
    pull: "talent"
  },
  {
    id: "relationship",
    words: ["被爱", "有人爱", "陪伴", "朋友", "恋爱", "家庭", "和我说"],
    promise: "让孩子知道自己一直有地方可以回来",
    fear: "孩子长大以后不再需要这个家",
    blindSpot: "你可能把亲密理解成孩子应该向你毫无保留",
    pull: "relationship"
  }
];

const FALLBACK = {
  id: "ordinary",
  promise: "让孩子拥有一个比愿望本身更完整的人生",
  fear: "你没有及时替孩子准备好未来",
  blindSpot: "越朴素的期待，越容易被你当成不需要解释的正确",
  pull: "security"
};

function parseExpectation(input) {
  const wish = input.trim();
  const matches = MOTIFS.filter(motif => motif.words.some(word => wish.includes(word)));
  const primary = matches[0] || FALLBACK;
  const secondary = matches.find(motif => motif.id !== primary.id) || null;
  const command = /必须|一定|只能|不许|不能|给我|务必/.test(wish);
  const compensation = /别像我|比我|我当年|我吃过|替我|没做到/.test(wish);
  const gentle = /希望|愿意|可以|只要|就好|喜欢/.test(wish) && !command;

  let tone = "愿望";
  if (command) tone = "命令式愿望";
  else if (compensation) tone = "补偿式愿望";
  else if (gentle) tone = "托底式愿望";

  return {
    wish,
    id: [primary.id, secondary?.id, command ? "command" : ""].filter(Boolean).join("+"),
    primary: primary.id,
    secondary: secondary?.id || "",
    pull: primary.pull,
    secondaryPull: secondary?.pull || "",
    promise: secondary ? `${primary.promise}，也${secondary.promise}` : primary.promise,
    fear: compensation ? `${primary.fear}，尤其怕那些旧日辛苦再次发生` : primary.fear,
    blindSpot: command ? `${primary.blindSpot}；语气越确定，孩子越难告诉你不同答案` : primary.blindSpot,
    tone,
    command,
    compensation,
    echo: wish.replace(/[。！？!?]+$/u, "")
  };
}

export { MOTIFS, parseExpectation };
