const MOTIFS = [
  {
    id: "better_life",
    words: ["比我好", "过得好", "少吃苦", "别受苦", "不要像我"],
    promise: "让孩子拥有一种比自己更宽的生活",
    fear: "孩子重复你吃过的苦",
    blindSpot: "你可能会先替孩子定义什么才算更好",
    pull: "security",
    lens: "这件事会不会让孩子重走你曾经吃苦的旧路",
    childTranslation: "我要证明自己过得比你更好，才算没有辜负你",
    counterQuestion: "如果我的“更好”和你想的不一样，也算更好吗",
    startingEffects: { competence: 2, agency: -2, vitality: -2, safety: 1, openness: -1 }
  },
  {
    id: "achievement",
    words: ["清华", "北大", "名校", "985", "211", "第一", "优秀", "上岸", "考上", "成绩"],
    promise: "替孩子争取更多不会轻易关上的门",
    fear: "一次落后会变成一生没有选择",
    blindSpot: "你容易把可比较的成绩当成最可靠的答案",
    pull: "achievement",
    lens: "这件事会不会影响成绩，以及以后还能拥有多少选择",
    childTranslation: "只有做得足够好，我才配得上你为我准备的一切",
    counterQuestion: "如果我没有赢，但仍然知道自己想要什么，你会失望吗",
    startingEffects: { competence: 5, agency: -3, vitality: -4, safety: -2, openness: -2 }
  },
  {
    id: "obedience",
    words: ["听话", "懂事", "省心", "乖", "别让我操心", "不许", "必须", "规矩"],
    promise: "教孩子成为一个能在规则里站稳的人",
    fear: "失控、惹事和别人对这个家的评价",
    blindSpot: "孩子的反对可能先被你听成不懂事",
    pull: "obedience",
    lens: "孩子有没有学会规矩、责任和不给别人添麻烦",
    childTranslation: "不让你操心，比告诉你真话更重要",
    counterQuestion: "我不同意你的时候，还能算一个好孩子吗",
    startingEffects: { competence: 3, agency: -6, vitality: -2, safety: -3, openness: -5 }
  },
  {
    id: "happiness",
    words: ["快乐", "幸福", "健康", "自由", "开心", "松弛", "别太累"],
    promise: "给孩子一个不必靠痛苦证明价值的人生",
    fear: "你的期待本身也会成为孩子的负担",
    blindSpot: "你可能在真正需要立界限时过早退开",
    pull: "happiness",
    lens: "这件事会不会让孩子失去快乐、自由或照顾自己的能力",
    childTranslation: "只要我看起来开心，你就不会担心自己做错了",
    counterQuestion: "我难过、失败和不自由的时候，你还愿意听吗",
    startingEffects: { competence: -2, agency: 4, vitality: 6, safety: 5, openness: 4 }
  },
  {
    id: "security",
    words: ["稳定", "体面", "铁饭碗", "安全", "顺利", "平安", "稳妥"],
    promise: "替孩子把未来的风险尽量挡在门外",
    fear: "孩子因为一次选择失去重新开始的余量",
    blindSpot: "陌生的道路容易被你提前判定为危险",
    pull: "security",
    lens: "这件事最坏会失去什么，以及有没有可以回头的余地",
    childTranslation: "陌生的选择会让你害怕，所以我最好选不会出错的那一个",
    counterQuestion: "如果一条路不够稳，但我愿意承担，你能不能先别替我拒绝",
    startingEffects: { competence: 3, agency: -3, vitality: -1, safety: 3, openness: -1 }
  },
  {
    id: "wealth",
    words: ["赚钱", "发财", "有钱", "成功", "出人头地", "搞钱", "生意", "人上人"],
    promise: "让孩子不再为钱放弃重要的东西",
    fear: "孩子被现实困在和你相同的位置",
    blindSpot: "你容易先问一件事值不值钱，再问孩子喜不喜欢",
    pull: "wealth",
    lens: "这件事能不能变成能力、收入或一次向上的机会",
    childTranslation: "没法换回钱和结果的喜欢，可能只是浪费",
    counterQuestion: "我可以认真赚钱，也保留一点暂时不划算的东西吗",
    startingEffects: { competence: 4, agency: 2, vitality: -2, safety: -2, openness: -1, money: 4 }
  },
  {
    id: "talent",
    words: ["画画", "音乐", "写作", "跳舞", "艺术", "天赋", "喜欢的事", "做自己", "兴趣"],
    promise: "认真对待孩子身上不标准的那一点光",
    fear: "天赋被耽误，或者热爱最后养不活自己",
    blindSpot: "一旦看见天赋，你可能忍不住把喜欢做成项目",
    pull: "talent",
    lens: "这件事会不会保护天赋，还是让那一点光被过早消耗",
    childTranslation: "喜欢一旦被你看见，就必须做出一点成绩",
    counterQuestion: "如果我不再擅长，或者不想靠它成功，还能继续喜欢吗",
    startingEffects: { competence: 1, agency: 5, vitality: 3, safety: 1, openness: 2, money: -2 }
  },
  {
    id: "relationship",
    words: ["被爱", "有人爱", "陪伴", "朋友", "恋爱", "家庭", "和我说", "亲密"],
    promise: "让孩子知道自己一直有地方可以回来",
    fear: "孩子长大以后不再需要这个家",
    blindSpot: "你可能把亲密理解成孩子应该向你毫无保留",
    pull: "relationship",
    lens: "这件事会不会让孩子更愿意靠近、开口和继续相信关系",
    childTranslation: "保留秘密可能会让你觉得我不再爱这个家",
    counterQuestion: "我有不告诉你的部分，也仍然可以和你亲近吗",
    startingEffects: { competence: -1, agency: 1, vitality: 2, safety: 6, openness: 6 }
  }
];

const FALLBACK = {
  id: "ordinary",
  promise: "让孩子拥有一个比愿望本身更完整的人生",
  fear: "你没有及时替孩子准备好未来",
  blindSpot: "越朴素的期待，越容易被你当成不需要解释的正确",
  pull: "security",
  lens: "这件事会不会让孩子以后少走一点弯路",
  childTranslation: "你已经替我想过未来，我最好别让这份好意落空",
  counterQuestion: "在你的好意之外，我还能不能慢慢长出自己的答案",
  startingEffects: { competence: 1, agency: -1, safety: 1 }
};

function motifScore(wish, motif) {
  return motif.words.reduce((score, word) => {
    if (!wish.includes(word)) return score;
    return score + 2 + Math.min(2, Math.floor(word.length / 3));
  }, 0);
}

function mergeEffects(primary, secondary, command, compensation) {
  const effects = { ...(primary.startingEffects || {}) };
  if (secondary) {
    Object.entries(secondary.startingEffects || {}).forEach(([key, value]) => {
      effects[key] = (effects[key] || 0) + Math.round(value * 0.45);
    });
  }
  if (command) {
    effects.agency = (effects.agency || 0) - 3;
    effects.openness = (effects.openness || 0) - 3;
    effects.vitality = (effects.vitality || 0) - 2;
  }
  if (compensation) {
    effects.competence = (effects.competence || 0) + 2;
    effects.vitality = (effects.vitality || 0) - 2;
  }
  return effects;
}

function parseExpectation(input) {
  const wish = input.trim();
  const scored = MOTIFS
    .map(motif => ({ motif, score: motifScore(wish, motif) }))
    .filter(item => item.score > 0)
    .sort((left, right) => right.score - left.score || MOTIFS.indexOf(left.motif) - MOTIFS.indexOf(right.motif));
  const primary = scored[0]?.motif || FALLBACK;
  const secondary = scored.find(item => item.motif.id !== primary.id)?.motif || null;
  const command = /必须|一定|只能|不许|不能|给我|务必|绝对/.test(wish);
  const compensation = /别像我|比我|我当年|我吃过|替我|没做到|不要像我/.test(wish);
  const gentle = /希望|愿意|可以|只要|就好|喜欢/.test(wish) && !command;

  let tone = "愿望";
  if (command && compensation) tone = "补偿式命令";
  else if (command) tone = "命令式愿望";
  else if (compensation) tone = "补偿式愿望";
  else if (gentle) tone = "托底式愿望";

  const pullScores = Object.fromEntries(MOTIFS.map(motif => [motif.pull, motifScore(wish, motif)]));
  const matchedWords = [...new Set(scored.flatMap(item => item.motif.words.filter(word => wish.includes(word))))];

  return {
    wish,
    id: [primary.id, secondary?.id, command ? "command" : "", compensation ? "compensation" : ""].filter(Boolean).join("+"),
    primary: primary.id,
    secondary: secondary?.id || "",
    pull: primary.pull,
    secondaryPull: secondary?.pull || "",
    pullScores,
    matchedWords,
    promise: secondary ? `${primary.promise}，也${secondary.promise}` : primary.promise,
    fear: compensation ? `${primary.fear}，尤其怕那些旧日辛苦再次发生` : primary.fear,
    blindSpot: command ? `${primary.blindSpot}；语气越确定，孩子越难告诉你不同答案` : primary.blindSpot,
    lens: primary.lens,
    childTranslation: command ? `${primary.childTranslation}，而且最好不要公开反对` : primary.childTranslation,
    counterQuestion: primary.counterQuestion,
    startingEffects: mergeEffects(primary, secondary, command, compensation),
    tone,
    command,
    compensation,
    echo: wish.replace(/[。！？!?]+$/u, "")
  };
}

export { FALLBACK, MOTIFS, parseExpectation };
