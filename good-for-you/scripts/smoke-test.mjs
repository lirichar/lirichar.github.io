import { buildRun, getChoice, getChoiceIds, getChoicePoolIds, weightedEvent, applyEffects, applyResourceDelta, pickEnding, collectDeltas } from "../src/engine.js";
import { classifyEvent } from "../src/event-types.js";
import content from "../data/packs.js";

function play(wish, seed, mode = "standard") {
  const state = buildRun(wish, seed, mode);
  while (state.step < state.planned.length) {
    const plan = state.planned[state.step];
    plan.event = weightedEvent(plan.stage, state.score, state.random, state.records, state);
    const choicePoolIds = getChoicePoolIds(plan.event, state);
    if (choicePoolIds.length < 6) {
      throw new Error(`${plan.event.title} has fewer than 6 candidate choices`);
    }
    const choiceIds = getChoiceIds(plan.event, state);
    if (choiceIds.length >= choicePoolIds.length) {
      throw new Error(`${plan.event.title} displayed every candidate choice`);
    }
    if (choiceIds.length < 3) {
      throw new Error(`${plan.event.title} displayed too few choices`);
    }
    const choiceId = choiceIds[state.step % choiceIds.length];
    const choice = getChoice(plan.stage, choiceId, plan.event, state);
    const eventResourceDelta = plan.event.resourceDelta || {};
    const beforeScore = { ...state.score };
    const beforeResources = { ...state.resources };
    applyEffects(state.score, plan.event.base);
    applyEffects(state.score, choice.effects);
    applyResourceDelta(state.resources, eventResourceDelta);
    applyResourceDelta(state.resources, choice.resources);
    const changes = collectDeltas(beforeScore, state.score, beforeResources, state.resources);
    state.records.push({
      age: plan.stage.age,
      title: plan.event.title,
      body: plan.event.body,
      eventType: classifyEvent(plan.event, plan.stage),
      routeTag: plan.event.routeTag || "",
      choice: choice.label,
      response: choice.text,
      childFeedback: choice.feedback,
      changes,
      resources: { ...state.resources }
    });
    state.step += 1;
  }
  state.ending = pickEnding(state.score);
  return state;
}

const runs = [
  play("我希望你考上清华北大，别像我一样辛苦。", "SMOKE1"),
  play("我希望你有松弛感，慢慢来。", "SMOKE2"),
  play("我希望你学DeepSeek和AI智能体，跟上时代。", "SMOKE3"),
  play("我希望你考上清华北大，别像我一样辛苦。", "SMOKE4")
];

for (const run of runs) {
  if (run.records.length !== run.planned.length) {
    throw new Error(`record count mismatch for ${run.seed}`);
  }
  if (!run.ending?.title) {
    throw new Error(`missing ending for ${run.seed}`);
  }
  if (run.records.some(record => !record.eventType)) {
    throw new Error(`missing event type for ${run.seed}`);
  }
  if (run.records.some(record => !record.childFeedback)) {
    throw new Error(`missing feedback for ${run.seed}`);
  }
  if (!run.trait?.name || !run.family?.name || !run.challenge?.name) {
    throw new Error(`missing run variant for ${run.seed}`);
  }
}

const sameWishRuns = [runs[0], runs[3]];
if (sameWishRuns[0].trait.id === sameWishRuns[1].trait.id && sameWishRuns[0].family.id === sameWishRuns[1].family.id && sameWishRuns[0].challenge.id === sameWishRuns[1].challenge.id) {
  throw new Error("same wish with different seeds produced identical run variants");
}

const dailyAuditState = buildRun("我希望你以后过得比我好。", "DAILY1", "standard");
const dailyAuditStage = { id: "birth", age: "0岁", name: "出生季", routeKeys: ["birth"] };
const waterEvent = content.supplementalEvents.birth.find(event => event.title === "玩水的一下午");
const waterType = classifyEvent(waterEvent, dailyAuditStage);
const waterChoicePool = getChoicePoolIds(waterEvent, dailyAuditState);
const waterChoices = getChoiceIds(waterEvent, dailyAuditState).map(choiceId => getChoice(dailyAuditStage, choiceId, waterEvent, dailyAuditState));
const waterChoiceText = waterChoices.map(choice => `${choice.label}${choice.text}`).join("\n");
if (waterType !== "日常生活") {
  throw new Error(`water event should be daily, got ${waterType}`);
}
if (/追加资源|风险|计划表|松弛感被/.test(waterChoiceText)) {
  throw new Error(`water event has mismatched choice copy: ${waterChoiceText}`);
}
if (waterChoicePool.length < 6) {
  throw new Error(`water event should have at least six candidate choices, got ${waterChoicePool.length}`);
}
if (waterChoices.length >= waterChoicePool.length) {
  throw new Error(`water event should not display every candidate choice`);
}

const waterStateA = buildRun("我希望你以后过得比我好。", "WATERA", "standard");
const waterStateB = buildRun("我希望你以后过得比我好。", "WATERB", "standard");
const waterA = getChoiceIds(waterEvent, waterStateA).join(",");
const waterB = getChoiceIds(waterEvent, waterStateB).join(",");
if (waterA === waterB) {
  throw new Error("water event displayed identical choices across different seeds");
}

const untypedSupplemental = Object.values(content.supplementalEvents)
  .flat()
  .filter(event => !event.type);
if (untypedSupplemental.length) {
  throw new Error(`supplemental events missing manual type: ${untypedSupplemental.map(event => event.title).join(", ")}`);
}

console.log(JSON.stringify(runs.map(run => ({
  seed: run.seed,
  stages: run.records.length,
  ending: run.ending.title,
  trait: run.trait.name,
  family: run.family.name,
  challenge: run.challenge.name,
  uniqueEvents: new Set(run.records.map(record => record.title)).size,
  expandedEvents: run.records.filter(record => !record.routeTag && /月嫂|育儿群|班级群|DeepSeek|错题本|房门|倒计时牌|通知书开箱/.test(record.title)).length,
  eventTypes: [...new Set(run.records.map(record => record.eventType))].length,
  contextualChoices: run.records.filter(record => ["动用资源", "修复关系", "允许支线", "暂停一轮"].includes(record.choice)).length
})), null, 2));
