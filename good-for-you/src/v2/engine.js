import { childArcs, childProfiles, familyArcs, finalScene, openingScene } from "../../data/v2/core.js";
import internet2026Pack from "../../data/v2/dlc-2026.js";
import { getExpectationProfile } from "../../data/v2/expectations.js";
import { parseExpectation } from "./parser.js";
import { makeSeed, pickAt, randomAt, shuffled } from "./random.js";

const SLOT_META = [
  { age: "2岁", chapter: "幼年", season: "一个赶时间的上午", chapterIndex: 0 },
  { age: "5岁", chapter: "幼儿园", season: "大班下学期", chapterIndex: 1 },
  { age: "7岁", chapter: "小学", season: "二年级上学期", chapterIndex: 2 },
  { age: "9岁", chapter: "小学", season: "四年级下学期", chapterIndex: 2 },
  { age: "11岁", chapter: "小学", season: "六年级上学期", chapterIndex: 2 },
  { age: "12岁", chapter: "初中", season: "小升初暑假", chapterIndex: 3 },
  { age: "14岁", chapter: "初中", season: "初二上学期", chapterIndex: 3 },
  { age: "15岁", chapter: "初中", season: "初三下学期", chapterIndex: 3 },
  { age: "16岁", chapter: "高中", season: "高一寒假", chapterIndex: 4 },
  { age: "17岁", chapter: "高中", season: "高二下学期", chapterIndex: 4 },
  { age: "18岁", chapter: "高中", season: "高三最后一个月", chapterIndex: 4 },
  { age: "高考后", chapter: "下一站", season: "志愿截止前夜", chapterIndex: 5 }
];

const CHAPTERS = ["幼年", "幼儿园", "小学", "初中", "高中", "下一站"];
const METRIC_KEYS = ["competence", "agency", "vitality", "safety", "openness", "money", "time", "energy"];
const PULL_STANCES = {
  achievement: ["control", "plan", "spend"],
  obedience: ["control", "boundary", "bargain"],
  happiness: ["listen", "protect", "handover"],
  security: ["plan", "protect", "boundary"],
  wealth: ["plan", "spend", "bargain"],
  talent: ["handover", "spend", "listen"],
  relationship: ["listen", "protect", "truth"]
};
const SCRIPT_STANCES = {
  achievement: ["control", "plan", "spend"],
  obedience: ["control", "bargain", "boundary"],
  happiness: ["protect", "avoid", "control"],
  security: ["control", "protect", "plan"],
  wealth: ["control", "plan", "spend", "bargain"],
  talent: ["control", "plan", "spend"],
  relationship: ["control", "protect"]
};
const COUNTER_STANCES = {
  achievement: ["listen", "handover", "truth"],
  obedience: ["listen", "truth", "handover"],
  happiness: ["boundary", "truth", "plan"],
  security: ["handover", "listen", "truth"],
  wealth: ["listen", "truth", "handover"],
  talent: ["listen", "truth", "handover"],
  relationship: ["boundary", "handover", "truth"]
};
const STANCE_PATTERN = {
  control: "control",
  protect: "rescue",
  spend: "rescue",
  plan: "bargain",
  bargain: "bargain",
  truth: "honesty",
  repair: "honesty",
  listen: "curiosity",
  handover: "trust",
  boundary: "trust",
  avoid: "avoid"
};

function clamp(value, minimum = 0, maximum = 100) {
  return Math.max(minimum, Math.min(maximum, Math.round(value)));
}

function applyEffects(metrics, effects = {}) {
  Object.entries(effects).forEach(([key, amount]) => {
    if (!METRIC_KEYS.includes(key)) return;
    const isResource = ["money", "time", "energy"].includes(key);
    metrics[key] = clamp((metrics[key] || 0) + amount, isResource ? 0 : 5, isResource ? 100 : 95);
  });
}

function makeWorld(seed) {
  const childProfile = pickAt(childProfiles, seed, "child-profile");
  const selectedChildArcs = shuffled(childArcs, seed, "child-arcs").slice(0, 2);
  const familyArc = pickAt(familyArcs, seed, "family-arc");
  const eraArc = pickAt(internet2026Pack.eraArcs, seed, "era-arc");
  return { childProfile, childArcs: selectedChildArcs, familyArc, eraArc };
}

function attachScene(sourceScene, slot, route) {
  return {
    ...sourceScene,
    ...SLOT_META[slot],
    slot,
    routeId: route.id,
    routeName: route.name,
    nodeStart: slot * 3 + 1,
    nodeEnd: slot * 3 + 3
  };
}

function buildScenes(world, analysis, expectationProfile) {
  const firstChild = world.childArcs[0];
  const secondChild = world.childArcs[1];
  const expectationFinal = {
    ...finalScene,
    body: `${finalScene.body} ${expectationProfile.finalIntro}`,
    choices: [
      ...finalScene.choices,
      ...expectationProfile.finalChoices.map(option => ({ ...option, expectationSpecific: true }))
    ],
    expectationId: analysis.primary
  };
  return [
    attachScene(openingScene, 0, { id: "common", name: "家庭开场" }),
    attachScene(world.familyArc.scenes[0], 1, world.familyArc),
    attachScene(firstChild.scenes[0], 2, firstChild),
    attachScene(secondChild.scenes[0], 3, secondChild),
    attachScene(expectationProfile.scene, 4, { id: analysis.primary, name: expectationProfile.name }),
    attachScene(world.familyArc.scenes[1], 5, world.familyArc),
    attachScene(firstChild.scenes[1], 6, firstChild),
    attachScene(secondChild.scenes[1], 7, secondChild),
    attachScene(world.eraArc.scenes[1], 8, world.eraArc),
    attachScene(firstChild.scenes[2], 9, firstChild),
    attachScene(secondChild.scenes[2], 10, secondChild),
    attachScene(expectationFinal, 11, { id: analysis.primary, name: `${expectationProfile.name}终章` })
  ];
}

function buildRun(wish, seed = makeSeed()) {
  const cleanSeed = (seed || makeSeed()).trim().toUpperCase();
  const analysis = parseExpectation(wish);
  const world = makeWorld(cleanSeed);
  const expectationProfile = getExpectationProfile(analysis.primary);
  const metrics = {
    competence: 48,
    agency: 48,
    vitality: 57,
    safety: 52,
    openness: 50,
    ...world.familyArc.resources
  };

  applyEffects(metrics, world.childProfile.effects);
  applyEffects(metrics, world.familyArc.effects);
  applyEffects(metrics, analysis.startingEffects);
  ["competence", "agency", "vitality", "safety", "openness"].forEach((key, index) => {
    metrics[key] = clamp(metrics[key] + Math.floor(randomAt(cleanSeed, `initial-${index}`) * 7) - 3, 5, 95);
  });

  return {
    version: 2,
    wish: analysis.wish,
    seed: cleanSeed,
    analysis,
    world,
    expectationProfile,
    scenes: buildScenes(world, analysis, expectationProfile),
    step: 0,
    metrics,
    patterns: { control: 0, rescue: 0, bargain: 0, honesty: 0, curiosity: 0, trust: 0, avoid: 0 },
    flags: [],
    entered: [],
    timeline: [],
    records: [],
    memories: [],
    script: {
      momentum: (analysis.command ? 2 : 0) + (analysis.compensation ? 1 : 0),
      impulseChoices: 0,
      counterChoices: 0,
      echoes: []
    },
    pending: null,
    ending: null
  };
}

function getCurrentScene(run) {
  return run.scenes[run.step] || null;
}

function getSceneBody(run, targetScene = getCurrentScene(run)) {
  if (!targetScene) return "";
  const callback = (targetScene.callbacks || []).find(item => run.flags.includes(item.flag));
  return callback ? `${targetScene.body} ${callback.text}` : targetScene.body;
}

function getExpectationLens(run, targetScene = getCurrentScene(run)) {
  if (!targetScene) return "";
  const isExpectationScene = targetScene.routeId === run.analysis.primary;
  if (isExpectationScene) {
    return `“${run.analysis.echo}。” 十一年后，这句话第一次完整地回到你们中间。孩子可能一直把它听成：“${run.analysis.childTranslation}。”`;
  }
  return `“${run.analysis.echo}。” 在“${targetScene.title}”里，你最先看见的是：${run.analysis.lens}。孩子可能把它听成：“${run.analysis.childTranslation}。”`;
}

function enterCurrentScene(run) {
  const targetScene = getCurrentScene(run);
  if (!targetScene || run.entered.includes(targetScene.id)) return targetScene;
  run.entered.push(targetScene.id);
  run.timeline.push(
    {
      node: targetScene.nodeStart,
      age: targetScene.age,
      chapter: targetScene.chapter,
      kind: "life",
      title: targetScene.season,
      text: targetScene.before
    },
    {
      node: targetScene.nodeStart + 1,
      age: targetScene.age,
      chapter: targetScene.chapter,
      kind: "decision",
      title: targetScene.title,
      text: getSceneBody(run, targetScene)
    }
  );
  return targetScene;
}

function choiceAvailable(choice, run) {
  return Object.entries(choice.requires || {}).every(([key, minimum]) => (run.metrics[key] || 0) >= minimum);
}

function choiceWeight(choice, run) {
  let weight = 10;
  const primary = PULL_STANCES[run.analysis.pull] || [];
  const secondary = PULL_STANCES[run.analysis.secondaryPull] || [];
  if (primary.includes(choice.stance)) weight += 9;
  if (secondary.includes(choice.stance)) weight += 4;
  const pattern = STANCE_PATTERN[choice.stance];
  if (pattern) weight += Math.min(6, run.patterns[pattern] || 0);
  if (choice.stance === "spend" && run.metrics.money < 35) weight -= 7;
  if (["listen", "truth", "handover"].includes(choice.stance) && run.metrics.openness < 38) weight += 3;
  if (["protect", "avoid"].includes(choice.stance) && run.metrics.vitality < 38) weight += 3;
  return Math.max(1, weight);
}

function weightedSample(pool, count, run, sceneId, excludedIds = []) {
  const available = pool.filter(item => !excludedIds.includes(item.id));
  const picked = [];
  while (picked.length < count && available.length) {
    const total = available.reduce((sum, item) => sum + choiceWeight(item, run), 0);
    let roll = randomAt(run.seed, `${run.analysis.id}|${sceneId}|option-${picked.length}|${run.records.length}`) * total;
    let index = available.findIndex(item => {
      roll -= choiceWeight(item, run);
      return roll <= 0;
    });
    if (index < 0) index = available.length - 1;
    picked.push(available.splice(index, 1)[0]);
  }
  return picked;
}

function getChoiceOptions(run, targetScene = getCurrentScene(run)) {
  if (!targetScene) return [];
  const pool = targetScene.choices.filter(item => choiceAvailable(item, run));
  const impulseStances = SCRIPT_STANCES[run.analysis.pull] || [];
  const impulsePool = pool.filter(item => impulseStances.includes(item.stance));
  const impulse = impulsePool.length
    ? pickAt(impulsePool, run.seed, `${run.analysis.id}|${targetScene.id}|impulse`)
    : pickAt(pool, run.seed, `${run.analysis.id}|${targetScene.id}|fallback-impulse`);
  const expectationPool = pool.filter(item => item.expectationSpecific && item.id !== impulse.id);
  const expectationOption = expectationPool.length
    ? pickAt(expectationPool, run.seed, `${run.analysis.id}|${targetScene.id}|expectation-option`)
    : null;
  const forced = [impulse, expectationOption].filter(Boolean);
  const rest = weightedSample(pool, Math.min(4 - forced.length, pool.length - forced.length), run, targetScene.id, forced.map(item => item.id));
  return shuffled([...forced, ...rest], run.seed, `${run.analysis.id}|${targetScene.id}|display-order`)
    .map(item => ({ ...item, impulse: item.id === impulse.id }));
}

function applyScriptChoice(run, selected, targetScene) {
  const counterStances = COUNTER_STANCES[run.analysis.pull] || [];
  let echo;
  if (selected.impulse) {
    run.script.momentum += 2;
    run.script.impulseChoices += 1;
    echo = `这一次，那句“${run.analysis.echo}”按原来的方向落了下来。孩子更确信：${run.analysis.childTranslation}。`;
  } else if (counterStances.includes(selected.stance) || selected.flags.includes("script_final_rewritten") || selected.flags.includes("script_final_released")) {
    run.script.momentum -= 1;
    run.script.counterChoices += 1;
    echo = `这一次，那句“${run.analysis.echo}”没有替你做完决定。孩子开始敢问：${run.analysis.counterQuestion}？`;
  } else {
    echo = `那句“${run.analysis.echo}”仍在旁边，但这一次，它没有成为房间里唯一的解释。`;
  }
  run.script.momentum = clamp(run.script.momentum, -8, 24);
  const scriptEcho = { sceneId: targetScene.id, age: targetScene.age, text: echo, impulse: Boolean(selected.impulse) };
  run.script.echoes.push(scriptEcho);
  return echo;
}

function resolveChoice(run, choiceId) {
  if (run.pending) return run.pending;
  const targetScene = getCurrentScene(run);
  if (!targetScene) throw new Error("No active scene");
  const visible = getChoiceOptions(run, targetScene);
  const selected = visible.find(item => item.id === choiceId);
  if (!selected) throw new Error(`Choice ${choiceId} is not available for ${targetScene.id}`);

  applyEffects(run.metrics, selected.effects);
  const scriptEcho = applyScriptChoice(run, selected, targetScene);
  const pattern = STANCE_PATTERN[selected.stance];
  if (pattern) run.patterns[pattern] += 2;
  selected.flags.forEach(flag => {
    if (!run.flags.includes(flag)) run.flags.push(flag);
  });

  const memory = {
    sceneId: targetScene.id,
    age: targetScene.age,
    title: targetScene.title,
    text: selected.memory
  };
  run.memories.push(memory);
  run.records.push({
    sceneId: targetScene.id,
    routeId: targetScene.routeId,
    routeName: targetScene.routeName,
    age: targetScene.age,
    title: targetScene.title,
    choiceId: selected.id,
    choice: selected.label,
    stance: selected.stance,
    action: selected.action,
    child: selected.child,
    notice: selected.notice,
    memory: selected.memory,
    consequence: selected.consequence,
    impulse: Boolean(selected.impulse),
    scriptEcho,
    scriptMomentum: run.script.momentum
  });
  run.timeline.push({
    node: targetScene.nodeEnd,
    age: targetScene.age,
    chapter: targetScene.chapter,
    kind: "consequence",
    title: `后来：${selected.label}`,
    text: selected.consequence
  });
  run.pending = {
    child: selected.child,
    notice: selected.notice,
    memory: selected.memory,
    consequence: selected.consequence,
    scriptEcho
  };
  return run.pending;
}

function advanceRun(run) {
  if (!run.pending) return false;
  run.pending = null;
  run.step += 1;
  return run.step < run.scenes.length;
}

function hasAnyFlag(run, flags) {
  return flags.some(flag => run.flags.includes(flag));
}

function makeTicket(run) {
  const childRouteIds = run.world.childArcs.map(arc => arc.id);
  if (run.metrics.vitality <= 30 || hasAnyFlag(run, ["academic_burnout_named"]) && run.metrics.vitality < 38) {
    return { id: "pause", label: "另一张入场券", title: "一张先停下来的申请", text: "下一站不是冲刺，而是一段重新学会睡觉、吃饭和感受自己的时间。它不够体面，却可能是这段人生最及时的一次录取。" };
  }
  if (childRouteIds.includes("practical")) {
    if (hasAnyFlag(run, ["practical_contract_supported", "practical_contract_owned", "practical_contract_trial", "practical_contract_checked"])) {
      return { id: "apprentice", label: "另一张入场券", title: "工作室学徒合同", text: "这张纸没有校徽，只有工时、师傅和一份不算高的工资。孩子要从真实任务里继续学习，也第一次为自己的选择签名。" };
    }
    if (run.flags.includes("practical_family_invested")) {
      return { id: "workshop", label: "另一张入场券", title: "个人工作室的第一张订单", text: "家庭资源替他搭出一个入口。真正困难的部分从现在开始：谁是支持者，谁是老板，亏损时谁拥有最后决定。" };
    }
  }
  if (childRouteIds.includes("creative") && hasAnyFlag(run, ["creative_audition_protected", "creative_choice_owned", "creative_both_negotiated", "creative_audition_bargained"])) {
    return { id: "portfolio", label: "另一张入场券", title: "作品集复试通过函", text: "它承认的不是一次标准考试，而是那些曾经被拆掉、撤展和重新贴回墙上的作品。路仍然窄，但这一次确实通向孩子自己的问题。" };
  }
  if (run.world.eraArc.id === "creator" && hasAnyFlag(run, ["creator_contract_reviewed", "creator_single_deal", "creator_contract_owned"])) {
    return { id: "creator", label: "另一张入场券", title: "创作者合作确认书", text: "表达开始同时成为劳动、收入和公共身份。孩子没有被一次流量定义，却需要继续学习怎样不把自己全部交给数据。" };
  }
  if (run.world.eraArc.id === "ai" && run.metrics.competence >= 62 && hasAnyFlag(run, ["ai_weights_seen", "ai_two_models", "ai_human_veto", "ai_agent_audited"])) {
    return { id: "ai_program", label: "大学录取通知书", title: "人机共学实验项目", text: "录取材料里既有成绩，也有孩子搭过、拆过和拒绝照单全收的系统。工具会继续变聪明，判断仍然需要一个愿意负责的人。" };
  }
  if (run.flags.includes("friend_city_owned")) {
    return { id: "same_city", label: "大学录取通知书", title: "远方城市的录取通知", text: "孩子把关系也写进了地图。那段友情可能变化，但这份选择并不因此自动变成错误，它会成为他学习独自站立的一部分。" };
  }
  if (childRouteIds.includes("academic") && run.metrics.competence >= 67) {
    return { id: "key_university", label: "大学录取通知书", title: "重点大学录取通知书", text: "结果足够让亲友群热闹几天。真正留到更久以后的，是孩子是否知道除了完成答案，自己还能提出什么问题。" };
  }
  if (run.metrics.competence >= 51) {
    return { id: "ordinary_college", label: "大学录取通知书", title: "普通大学录取通知书", text: "学校名字没有让所有人惊呼，但门确实打开了。孩子带着能力、犹豫和还没完成的自己，进入下一段生活。" };
  }
  return { id: "unnamed", label: "另一张入场券", title: "一段暂时没有名字的路", text: "它可能是复读、短期工作、重新准备，或者先离开所有人的答案一会儿。没有名字不等于没有方向，只是方向还需要本人继续说。" };
}

function makeInnerState(run) {
  if (run.metrics.vitality < 36) return { id: "drained", title: "会完成，但已经很累", text: "孩子学会了把任务做完，也学会了在做完之前不报告自己快撑不住。" };
  if (run.metrics.agency >= 65 && run.metrics.vitality >= 50) return { id: "alive", title: "知道自己正在选择", text: "他不保证每次选对，但已经能分辨哪些答案来自自己，哪些只是害怕让别人失望。" };
  if (run.metrics.competence >= 68 && run.metrics.agency < 45) return { id: "capable", title: "很会给出正确答案", text: "能力足够带他走远，真正陌生的问题是：没有标准答案时，他愿不愿意相信自己的感觉。" };
  if (run.metrics.agency < 38) return { id: "waiting", title: "仍在等别人先确认", text: "孩子并非没有想法，只是习惯在说出口前先判断这个家更希望听见哪一种。" };
  return { id: "growing", title: "还没有定型，也没有停下", text: "他带着一些笃定和一些摇摆离开家。普通、反复、会改主意，这些都仍然属于活着。" };
}

function makeRelationship(run) {
  if (run.metrics.safety >= 64 && run.metrics.openness >= 62) return { id: "open", title: "小事和大事都还愿意说", text: "孩子不会事无巨细地汇报，但遇到真正难堪的事，仍相信家里可以听见完整版本。" };
  if (run.metrics.safety >= 54 && run.metrics.openness >= 44) return { id: "important", title: "大事会说，小事留给自己", text: "你们保留着联系，也接受亲密不等于没有边界。很多日常已经不再需要父母参与。" };
  if (run.metrics.safety >= 52 && run.metrics.openness < 44) return { id: "shelter", title: "会回家，但不一定会解释", text: "家仍然像一个能休息的地方，却不总是一个能讲真话的地方。孩子更常带回结果，少带回过程。" };
  if (run.metrics.openness < 32) return { id: "polite", title: "只剩礼貌而稳定的联系", text: "节日会回复，重要决定往往在完成后才通知。关系没有彻底断，只是很少再冒险说出不同意见。" };
  return { id: "boundary", title: "带着边界慢慢靠近", text: "你们之间还有没谈完的账，也还有愿意重新开口的时刻。和解不是结案，而是下一次不照旧反应。" };
}

const PORTRAITS = {
  control: { id: "control", title: "把爱写成路线图的人", text: "你很少缺席，也很少允许事情没有方向。孩子得到过推进的力量，也花了很久分辨自己的路和你画的路。" },
  rescue: { id: "rescue", title: "总想先替孩子挡一下的人", text: "你愿意付钱、付时间、替他面对外面。被保护很温暖，成长的难题是有一天双方都要相信他也能自己接住。" },
  bargain: { id: "bargain", title: "习惯用条件换安心的人", text: "你擅长把混乱变成计划和可执行约定。它帮助家庭前进，也让一些喜欢和自由总要先证明值得。" },
  honesty: { id: "honesty", title: "会承认自己也会害怕的人", text: "你没有每次都让步，但越来越少把焦虑包装成真理。孩子因此能反对一个真实的人，而不是一堵永远正确的墙。" },
  curiosity: { id: "curiosity", title: "愿意等孩子把话说完的人", text: "你给过许多事情完整出现的时间。代价是有些机会变慢，有些问题没有立刻解决，但家里保留了真实信息。" },
  trust: { id: "trust", title: "练习把决定权还回去的人", text: "你愿意让孩子选择，也要求他看见后果。真正困难的不是松手，而是在孩子选错以后忍住那句“早知道”。" },
  avoid: { id: "avoid", title: "把冲突放轻，也常把问题放远的人", text: "你不喜欢把家变成战场，很多难过因此没有升级。另一些本该被处理的事，也在轻描淡写里慢慢失去了名字。" }
};

function makeParentPortrait(run) {
  const entries = Object.entries(run.patterns).sort((left, right) => right[1] - left[1]);
  return PORTRAITS[entries[0]?.[0] || "honesty"];
}

function makeExpectationOutcome(run) {
  const outcomes = run.expectationProfile.outcomes;
  let level = "contested";
  if (run.flags.includes("script_final_rewritten") || run.flags.includes("script_final_released")) {
    level = "rewritten";
  } else if (run.flags.includes("script_final_inherited")) {
    level = "inherited";
  } else if (run.script.impulseChoices >= 5 || run.script.momentum >= 9) {
    level = "inherited";
  } else if (run.script.counterChoices >= 5 || run.script.momentum <= -1) {
    level = "rewritten";
  }
  return {
    id: level,
    title: outcomes[level].title,
    text: outcomes[level].text,
    original: run.analysis.echo,
    childTranslation: run.analysis.childTranslation,
    counterQuestion: run.analysis.counterQuestion
  };
}

function makeChildLetter(run, relationship, expectation) {
  const first = run.memories[0];
  const laterPool = run.memories.slice(Math.max(1, run.memories.length - 5));
  const later = laterPool.length ? pickAt(laterPool, run.seed, "ending-memory") : first;
  const relationLine = {
    open: "所以以后真的遇到麻烦，我想我还是会先给你打电话。",
    important: "以后我不会把每件事都告诉你，但真正重要的时候，我希望我们还能坐下来谈。",
    shelter: "我还是会回来，只是有些过程可能要等我准备好才说。",
    polite: "我知道你爱我，也希望有一天我们不只在结果出来以后才说话。",
    boundary: "我们都还在学，下次意见不一样时，也许可以不从旧的那一句开始。"
  }[relationship.id];
  const expectationLine = expectation.id === "rewritten"
    ? `现在我想把“${run.analysis.echo}”改写成一个问题：${run.analysis.counterQuestion}？`
    : expectation.id === "inherited"
      ? `这些年，我常把“${run.analysis.echo}”听成：${run.analysis.childTranslation}。`
      : `我们还在争论“${run.analysis.echo}”到底应该由谁解释。`;
  return `我记得${first?.age || "小时候"}那次，家里留下的是：“${first?.text || "这件事可以被说出来"}” 后来在${later?.title || "另一个路口"}，我又记住了：“${later?.text || "决定可以重新谈"}” ${expectationLine}${relationLine}`;
}

function finishRun(run) {
  const ticket = makeTicket(run);
  const inner = makeInnerState(run);
  const relationship = makeRelationship(run);
  const parent = makeParentPortrait(run);
  const expectation = makeExpectationOutcome(run);
  run.ending = {
    id: `${ticket.id}.${inner.id}.${relationship.id}.${parent.id}.${run.analysis.primary}.${expectation.id}`,
    ticket,
    inner,
    relationship,
    parent,
    expectation,
    letter: makeChildLetter(run, relationship, expectation),
    reflection: `你最初想要的是：${run.analysis.promise}。十八年后，这句话变成了：${expectation.title}。`,
    hook: `${ticket.title} / ${expectation.title} / ${parent.title}`
  };
  return run.ending;
}

function getProgress(run) {
  const scene = getCurrentScene(run);
  if (!scene) return { node: 36, chapterIndex: 5, percent: 100 };
  const node = run.pending ? scene.nodeEnd : scene.nodeStart + 1;
  return { node, chapterIndex: scene.chapterIndex, percent: Math.round((node / 36) * 100) };
}

function getScriptState(run) {
  if (!run.script.impulseChoices && !run.script.counterChoices) {
    return "还只是一句带着好意、也带着未知后果的愿望";
  }
  if (run.script.impulseChoices >= 4 || run.script.momentum >= 9) {
    return "越来越像一条孩子会提前替你执行的家规";
  }
  if (run.script.counterChoices >= run.script.impulseChoices + 2 || run.script.momentum <= 0) {
    return "正在被你们重新解释，原句不再拥有最后决定权";
  }
  return "在承诺与命令之间摇摆，还没有定型";
}

function getWorldSummary(run) {
  return {
    child: run.world.childProfile,
    family: { name: run.world.familyArc.name, description: run.world.familyArc.description },
    expectation: { name: run.expectationProfile.name, description: `孩子可能把这句话听成：“${run.analysis.childTranslation}。”` },
    routes: [...run.world.childArcs, run.world.eraArc].map(route => ({ id: route.id, name: route.name, description: route.description }))
  };
}

export {
  CHAPTERS,
  advanceRun,
  applyEffects,
  buildRun,
  enterCurrentScene,
  finishRun,
  getChoiceOptions,
  getCurrentScene,
  getExpectationLens,
  getProgress,
  getSceneBody,
  getScriptState,
  getWorldSummary,
  makeSeed,
  makeWorld,
  resolveChoice
};
