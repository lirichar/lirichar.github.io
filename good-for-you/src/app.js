import {
  applyEffects,
  applyResourceDelta,
  buildRun,
  clamp,
  collectDeltas,
  describeChild,
  describeRouteLine,
  getChoice,
  getChoiceIds,
  getEndingCount,
  makeSeed,
  pickEnding,
  weightedEvent
} from "./engine.js";
import { getCollection, saveEnding } from "./storage.js";
import { makeShareText, updateUrl } from "./share.js";
import { classifyEvent } from "./event-types.js";

const dom = {
  introScreen: document.querySelector("#introScreen"),
  playScreen: document.querySelector("#playScreen"),
  resultScreen: document.querySelector("#resultScreen"),
  startForm: document.querySelector("#startForm"),
  wishInput: document.querySelector("#wishInput"),
  seedInput: document.querySelector("#seedInput"),
  modeSelect: document.querySelector("#modeSelect"),
  rollSeedButton: document.querySelector("#rollSeedButton"),
  restartButton: document.querySelector("#restartButton"),
  resultRestartButton: document.querySelector("#resultRestartButton"),
  seedBadge: document.querySelector("#seedBadge"),
  resultSeedBadge: document.querySelector("#resultSeedBadge"),
  parentType: document.querySelector("#parentType"),
  childType: document.querySelector("#childType"),
  tagLine: document.querySelector("#tagLine"),
  routeLine: document.querySelector("#routeLine"),
  collectionValue: document.querySelector("#collectionValue"),
  academicBar: document.querySelector("#academicBar"),
  selfBar: document.querySelector("#selfBar"),
  bondBar: document.querySelector("#bondBar"),
  pressureBar: document.querySelector("#pressureBar"),
  moneyBar: document.querySelector("#moneyBar"),
  timeBar: document.querySelector("#timeBar"),
  patienceBar: document.querySelector("#patienceBar"),
  academicValue: document.querySelector("#academicValue"),
  selfValue: document.querySelector("#selfValue"),
  bondValue: document.querySelector("#bondValue"),
  pressureValue: document.querySelector("#pressureValue"),
  moneyValue: document.querySelector("#moneyValue"),
  timeValue: document.querySelector("#timeValue"),
  patienceValue: document.querySelector("#patienceValue"),
  stageIndex: document.querySelector("#stageIndex"),
  stageAge: document.querySelector("#stageAge"),
  eventTitle: document.querySelector("#eventTitle"),
  eventRoute: document.querySelector("#eventRoute"),
  eventBody: document.querySelector("#eventBody"),
  wishEcho: document.querySelector("#wishEcho"),
  choices: document.querySelector("#choices"),
  choiceFeedback: document.querySelector("#choiceFeedback"),
  feedbackText: document.querySelector("#feedbackText"),
  changeList: document.querySelector("#changeList"),
  continueButton: document.querySelector("#continueButton"),
  timeline: document.querySelector("#timeline"),
  ticketLabel: document.querySelector("#ticketLabel"),
  endingTitle: document.querySelector("#endingTitle"),
  endingText: document.querySelector("#endingText"),
  reflectionText: document.querySelector("#reflectionText"),
  resultParent: document.querySelector("#resultParent"),
  childLine: document.querySelector("#childLine"),
  commentHook: document.querySelector("#commentHook"),
  shareText: document.querySelector("#shareText"),
  copyButton: document.querySelector("#copyButton"),
  sameWishButton: document.querySelector("#sameWishButton"),
  reviewButton: document.querySelector("#reviewButton")
};

let state = null;
let pendingFeedback = null;

function show(screen) {
  [dom.introScreen, dom.playScreen, dom.resultScreen].forEach(item => item.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function setMeter(name, value) {
  dom[`${name}Value`].textContent = "隐藏";
  dom[`${name}Bar`].style.width = "50%";
  dom[`${name}Bar`].parentElement.classList.add("meter-hidden");
}

function updateDossier() {
  dom.seedBadge.textContent = `种子 ${state.seed}`;
  dom.parentType.textContent = state.parent;
  dom.childType.textContent = `${describeChild(state.score)} / ${state.trait.name}`;
  dom.tagLine.textContent = `${state.family.name} · ${state.family.description}`;
  dom.routeLine.textContent = `${describeRouteLine(state.score.tags)} / ${state.challenge.name}`;
  setMeter("academic", state.score.academic);
  setMeter("self", state.score.self);
  setMeter("bond", state.score.bond);
  setMeter("pressure", state.score.pressure);
  setMeter("money", state.resources.money);
  setMeter("time", state.resources.time);
  setMeter("patience", state.resources.patience);
}

function renderTimeline() {
  dom.timeline.replaceChildren();
  state.records.forEach(record => {
    const item = document.createElement("li");
    const age = document.createElement("div");
    const body = document.createElement("div");
    const title = document.createElement("h4");
    const text = document.createElement("p");
    age.className = "age";
    title.className = "event-title";
    text.className = "event-body";
    age.textContent = record.age;
    title.textContent = record.title;
    text.textContent = `【${record.eventType}】${record.routeTag ? `由“${record.routeTag}”触发。` : "通用成长事件。"}${record.body} 你的回应：${record.choice}。${record.childFeedback}`;
    body.append(title, text);
    item.append(age, body);
    dom.timeline.append(item);
  });
}

function describeEffects(effects) {
  const names = { academic: "学业", self: "自我", bond: "亲密", pressure: "压力" };
  return Object.entries(effects)
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${names[key]}${value > 0 ? "+" : ""}${value}`)
    .join(" / ");
}

function renderStage() {
  updateDossier();
  renderTimeline();
  pendingFeedback = null;
  dom.choiceFeedback.classList.add("hidden");

  const plan = state.planned[state.step];
  if (!plan) {
    finishRun();
    return;
  }

  if (!plan.event) {
    plan.event = weightedEvent(plan.stage, state.score, state.random, state.records, state);
  }

  const { stage, event } = plan;
  const eventType = classifyEvent(event, stage);
  dom.stageIndex.textContent = `阶段 ${state.step + 1} / ${state.planned.length}`;
  dom.stageAge.textContent = `${stage.age} · ${stage.name}`;
  dom.eventTitle.textContent = event.title;
  dom.eventRoute.textContent = event.routeTag ? `${eventType} · 由你的“${event.routeTag}”期待触发` : `${eventType} · 通用成长事件`;
  dom.eventBody.textContent = event.body;
  dom.wishEcho.textContent = event.routeTag
    ? `你最初说：“${state.wish}” 这一年，它具体变成了“${event.routeTag}”路线里的一个岔口。孩子特质：${state.trait.description}`
    : `你最初说：“${state.wish}” 这句话和种子一起，落在“${state.family.name}”与“${state.challenge.name}”这局变量里。`;

  dom.choices.replaceChildren();
  getChoiceIds(event, state).forEach(choiceId => {
    const choice = getChoice(stage, choiceId, event, state);
    const button = document.createElement("button");
    const title = document.createElement("strong");
    const text = document.createElement("span");
    button.className = "choice";
    button.type = "button";
    title.textContent = choice.label;
    text.textContent = choice.text;
    button.append(title, text);
    button.addEventListener("click", () => chooseResponse(choiceId));
    dom.choices.append(button);
  });
}

function renderChoiceFeedback() {
  dom.choices.replaceChildren();
  dom.feedbackText.textContent = pendingFeedback.childFeedback;
  dom.changeList.replaceChildren();
  pendingFeedback.changes.forEach(change => {
    const item = document.createElement("span");
    item.textContent = change;
    dom.changeList.append(item);
  });
  if (!pendingFeedback.changes.length) {
    const item = document.createElement("span");
    item.textContent = "这次没有明显数值变化，但关系里的记忆留下了。";
    dom.changeList.append(item);
  }
  dom.choiceFeedback.classList.remove("hidden");
}

function chooseResponse(choiceId) {
  const plan = state.planned[state.step];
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
  pendingFeedback = {
    childFeedback: choice.feedback,
    changes
  };
  updateDossier();
  renderTimeline();
  renderChoiceFeedback();
}

function continueAfterFeedback() {
  if (!pendingFeedback) return;
  pendingFeedback = null;
  state.step += 1;
  renderStage();
}

function finishRun() {
  state.ending = pickEnding(state.score);
  saveEnding(state.ending.id);
  renderResult();
  show(dom.resultScreen);
}

function makeReflection() {
  if (state.score.pressure >= 76) return "这一局里，爱最常被翻译成压力。你得到了一些结果，也让孩子学会了避开一些话题。";
  if (state.score.bond >= 72) return "这一局里，你没有每次都做对，但你留下了可以回来的地方。";
  if (state.score.self >= 70) return "这一局里，孩子长出了很强的自己。你需要面对的不是失败，而是不再完全由你命名的成功。";
  return "这一局里，没有哪一步单独决定人生。真正改变路线的，是那些重复出现的小反应。";
}

function renderResult() {
  updateUrl(state);
  dom.resultSeedBadge.textContent = `种子 ${state.seed}`;
  dom.ticketLabel.textContent = state.ending.label;
  dom.endingTitle.textContent = state.ending.title;
  dom.endingText.textContent = state.ending.text;
  dom.reflectionText.textContent = makeReflection();
  dom.resultParent.textContent = `${state.parent}。${state.score.tags.join(" / ")}。`;
  dom.childLine.textContent = `${state.ending.child}（${state.trait.name}，${state.family.name}，${state.challenge.name}）`;
  dom.commentHook.textContent = state.ending.hook;
  dom.collectionValue.textContent = `已收集 ${getCollection().length} / ${getEndingCount()} 个结局。`;
  dom.shareText.value = makeShareText(state);
}

function describeResources(resources = {}) {
  const names = { money: "金钱", time: "时间", patience: "耐心" };
  return Object.entries(resources)
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${names[key]}${value > 0 ? "+" : ""}${value}`)
    .join(" / ");
}

function startRun() {
  const wish = dom.wishInput.value.trim() || "我希望你以后过得比我好。";
  const seed = (dom.seedInput.value.trim() || makeSeed()).toUpperCase();
  const mode = dom.modeSelect.value;
  dom.seedInput.value = seed;
  state = buildRun(wish, seed, mode);
  updateUrl(state);
  show(dom.playScreen);
  renderStage();
}

function restart() {
  state = null;
  pendingFeedback = null;
  history.replaceState(null, "", location.pathname);
  show(dom.introScreen);
  dom.wishInput.focus();
}

dom.rollSeedButton.addEventListener("click", () => {
  dom.seedInput.value = makeSeed();
});

dom.startForm.addEventListener("submit", event => {
  event.preventDefault();
  startRun();
});

dom.restartButton.addEventListener("click", restart);
dom.resultRestartButton.addEventListener("click", restart);
dom.continueButton.addEventListener("click", continueAfterFeedback);

dom.sameWishButton.addEventListener("click", () => {
  const wish = state?.wish || dom.wishInput.value.trim();
  dom.wishInput.value = wish;
  dom.seedInput.value = makeSeed();
  show(dom.introScreen);
  startRun();
});

dom.reviewButton.addEventListener("click", () => {
  show(dom.playScreen);
  updateDossier();
  renderTimeline();
  dom.stageIndex.textContent = "档案回看";
  dom.stageAge.textContent = state.ending.title;
  dom.eventTitle.textContent = state.ending.label;
  dom.eventRoute.textContent = "最终结果";
  dom.eventBody.textContent = state.ending.text;
  dom.wishEcho.textContent = "这一局已经结束。你可以回看每一步，也可以用同一句话再来一次。";
  dom.choices.replaceChildren();
});

dom.copyButton.addEventListener("click", async () => {
  dom.shareText.select();
  try {
    await navigator.clipboard.writeText(dom.shareText.value);
    dom.copyButton.textContent = "已复制";
    setTimeout(() => {
      dom.copyButton.textContent = "复制";
    }, 1200);
  } catch {
    document.execCommand("copy");
  }
});

dom.seedInput.value = makeSeed();

const bootParams = new URLSearchParams(location.search);
const bootWish = bootParams.get("wish");
const bootSeed = bootParams.get("seed");
const bootMode = bootParams.get("mode");

if (bootWish) {
  dom.wishInput.value = bootWish;
  dom.seedInput.value = (bootSeed || makeSeed()).toUpperCase();
  if (bootMode === "quick" || bootMode === "standard") dom.modeSelect.value = bootMode;
  startRun();
}

export { startRun };
