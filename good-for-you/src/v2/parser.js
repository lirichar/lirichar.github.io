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

const MOTIF_NAMES = {
  better_life: "过得比父母更好",
  achievement: "成绩与成就",
  obedience: "听话与秩序",
  happiness: "快乐与自由",
  security: "稳定与安全",
  wealth: "财富与成功",
  talent: "天赋与热爱",
  relationship: "亲密与陪伴",
  ordinary: "开放的好生活"
};

const EXTRA_WORDS = {
  better_life: ["有出息", "少走弯路", "活得更好", "不重蹈覆辙"],
  achievement: ["分数", "学业", "高考", "考研", "学历", "重点大学", "学霸"],
  obedience: ["服从", "守规矩", "听我的", "别惹事", "安分"],
  happiness: ["身心健康", "平凡", "普通", "随心", "自在", "不内耗"],
  security: ["公务员", "编制", "有保障", "安稳", "别冒险"],
  wealth: ["财富", "经济独立", "财务自由", "事业有成", "逆袭"],
  talent: ["热爱", "梦想", "创作", "特长", "理想"],
  relationship: ["不孤独", "有人陪", "信任", "愿意回家", "回来的家", "好好相处", "秘密"]
};

const NEGATION_CUES = ["不是非得", "没必要", "不要求", "不强求", "不在乎", "不看重", "不需要", "不希望", "不必", "不用", "无需", "不求", "不要", "不想", "别", "无所谓"];
const CONTRAST_MARKERS = /(?:但是|不过|然而|可是|而是|但|只是)/g;
const SELF_NEGATING_PHRASES = new Set(["别受苦", "不要像我", "别太累", "别让我操心", "不孤独", "不内耗", "不重蹈覆辙", "别冒险"]);

function normalizeWish(input) {
  return String(input || "")
    .replace(/[０-９Ａ-Ｚａ-ｚ]/gu, character => String.fromCharCode(character.charCodeAt(0) - 0xfee0))
    .replace(/[\u200B-\u200D\uFEFF]/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
}

function splitClauses(wish) {
  const marked = wish.replace(CONTRAST_MARKERS, marker => `。${marker}`);
  return marked
    .split(/[。！？!?；;，,]+/u)
    .map((text, index) => {
      const clean = text.trim();
      const contrast = /^(但是|不过|然而|可是|而是|但|只是)/u.test(clean);
      const priority = contrast || /(?:只希望|只要|真正|最重要|归根结底|说到底)/u.test(clean);
      const concession = /^(虽然|即使|哪怕)/u.test(clean);
      return { text: clean, index, weight: priority ? 1.65 : concession ? 0.65 : 1 };
    })
    .filter(clause => clause.text);
}

function isNegated(text, index, word) {
  if (SELF_NEGATING_PHRASES.has(word)) return false;
  const prefix = text.slice(Math.max(0, index - 8), index);
  return NEGATION_CUES.some(cue => {
    const cueIndex = prefix.lastIndexOf(cue);
    return cueIndex >= 0 && prefix.length - cueIndex - cue.length <= 4;
  });
}

function wordEvidence(clause, word) {
  let cursor = 0;
  let positive = 0;
  let negative = 0;
  let found = false;
  while (cursor < clause.text.length) {
    const index = clause.text.indexOf(word, cursor);
    if (index < 0) break;
    found = true;
    const base = 2 + Math.min(2, Math.floor(word.length / 3));
    const emphasis = /(?:最|更|一定要|必须|特别|真正)$/u.test(clause.text.slice(Math.max(0, index - 4), index)) ? 1.25 : 1;
    const suffix = clause.text.slice(index + word.length, index + word.length + 6);
    const postNegated = /^(?:不重要|无所谓|不在乎|不算|不是重点|都行|都可以)/u.test(suffix);
    if (isNegated(clause.text, index, word) || postNegated) negative += base * clause.weight;
    else positive += base * clause.weight * emphasis;
    cursor = index + Math.max(1, word.length);
  }
  return { found, positive, negative };
}

function scoreMotif(clauses, motif) {
  const words = [...motif.words, ...(EXTRA_WORDS[motif.id] || [])];
  const activeWords = [];
  const negatedWords = [];
  let positive = 0;
  let negative = 0;
  clauses.forEach(clause => words.forEach(word => {
    const evidence = wordEvidence(clause, word);
    positive += evidence.positive;
    negative += evidence.negative;
    if (evidence.positive > 0) activeWords.push(word);
    if (evidence.negative > 0) negatedWords.push(word);
  }));
  return {
    motif,
    score: Math.max(0, positive - negative * 1.15),
    positive,
    negative,
    activeWords: [...new Set(activeWords)],
    negatedWords: [...new Set(negatedWords)]
  };
}

function hasActiveCue(clauses, cues) {
  return clauses.some(clause => cues.some(cue => {
    const index = clause.text.indexOf(cue);
    if (index < 0) return false;
    return !isNegated(clause.text, index, cue);
  }));
}

function semanticConfidence(scored, primary) {
  if (primary.id === FALLBACK.id) return "开放语义";
  const first = scored[0]?.score || 0;
  const second = scored[1]?.score || 0;
  if (scored.length === 1) return first >= 3 ? "语义明确" : "语义较弱";
  if (first >= 5 && first >= second * 1.45) return "语义明确";
  return "复合期待";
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
  const wish = normalizeWish(input);
  const clauses = splitClauses(wish);
  const scored = MOTIFS
    .map(motif => scoreMotif(clauses, motif))
    .filter(item => item.positive > 0 || item.negative > 0)
    .sort((left, right) => right.score - left.score || MOTIFS.indexOf(left.motif) - MOTIFS.indexOf(right.motif));
  const positiveScored = scored.filter(item => item.score > 0.5);
  const primaryItem = positiveScored[0];
  const primary = primaryItem?.motif || FALLBACK;
  const secondaryItem = positiveScored.find((item, index) => index > 0 && item.score >= Math.max(2, (primaryItem?.score || 0) * 0.35));
  const secondary = secondaryItem?.motif || null;
  const command = hasActiveCue(clauses, ["必须", "一定", "只能", "不许", "不能", "给我", "务必", "绝对"]);
  const compensation = /别像我|比我|我当年|我吃过|替我|没做到|不要像我/.test(wish);
  const gentle = /希望|愿意|可以|只要|就好|喜欢/.test(wish) && !command;

  let tone = "愿望";
  if (command && compensation) tone = "补偿式命令";
  else if (command) tone = "命令式愿望";
  else if (compensation) tone = "补偿式愿望";
  else if (gentle) tone = "托底式愿望";

  const pullScores = Object.fromEntries(MOTIFS.map(motif => {
    const evidence = scored.find(item => item.motif.id === motif.id);
    return [motif.pull, Math.round((evidence?.score || 0) * 100) / 100];
  }));
  const matchedWords = [...new Set(positiveScored.flatMap(item => item.activeWords))];
  const negatedWords = [...new Set(scored.flatMap(item => item.negatedWords))];
  const confidence = semanticConfidence(positiveScored, primary);
  const semanticLabel = secondary
    ? `${MOTIF_NAMES[primary.id]}，兼有${MOTIF_NAMES[secondary.id]}`
    : MOTIF_NAMES[primary.id];

  return {
    wish,
    id: [primary.id, secondary?.id, command ? "command" : "", compensation ? "compensation" : ""].filter(Boolean).join("+"),
    primary: primary.id,
    secondary: secondary?.id || "",
    pull: primary.pull,
    secondaryPull: secondary?.pull || "",
    pullScores,
    matchedWords,
    negatedWords,
    clauses: clauses.map(clause => clause.text),
    confidence,
    semanticLabel,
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

export { FALLBACK, MOTIFS, MOTIF_NAMES, parseExpectation };
