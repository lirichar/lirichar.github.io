import {
  CHAPTERS,
  advanceRun,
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
  resolveChoice
} from "./v2/engine.js";
import { makeShareText, updateUrl } from "./share.js";
import { getCollection, saveEnding } from "./storage.js";
import { parseExpectation } from "./v2/parser.js";

let state = null;

const dom = Object.fromEntries([
  "introScreen", "playScreen", "resultScreen", "startForm", "wishInput", "semanticPreview", "semanticRoute", "semanticDetails", "seedInput", "rollSeedButton",
  "seedBadge", "restartButton", "chapterTrack", "nodeProgress", "sceneAge", "sceneMode", "sceneRoute",
  "sceneBefore", "sceneTitle", "sceneBody", "wishEcho", "decisionArea", "scenePrompt", "choices",
  "feedbackPanel", "feedbackChild", "feedbackNotice", "feedbackMemory", "feedbackConsequence", "feedbackScript", "continueButton",
  "wishTone", "wishPromise", "wishFear", "wishBlindSpot", "wishCurrentScript", "childProfile", "childDescription", "routeList",
  "timelineCount", "timeline", "resultSeedBadge", "resultRestartButton", "ticketLabel", "endingTitle",
  "endingText", "innerTitle", "innerText", "relationshipTitle", "relationshipText", "parentPortraitTitle",
  "parentPortraitText", "expectationOriginal", "expectationTitle", "expectationText", "childLetter", "reflectionText", "collectionValue", "resultTimeline", "sharePreview",
  "copyButton", "sameWorldButton", "newWorldButton"
].map(id => [id, document.getElementById(id)]));

function show(target) {
  [dom.introScreen, dom.playScreen, dom.resultScreen].forEach(screen => {
    screen.classList.toggle("hidden", screen !== target);
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderSemanticPreview() {
  const wish = dom.wishInput.value.trim();
  dom.semanticPreview.classList.toggle("hidden", !wish);
  if (!wish) return;
  const analysis = parseExpectation(wish);
  const details = [analysis.tone, analysis.confidence];
  if (analysis.matchedWords.length) details.push(`抓住：${analysis.matchedWords.slice(0, 4).join("、")}`);
  if (analysis.negatedWords.length) details.push(`已排除：${analysis.negatedWords.slice(0, 3).join("、")}`);
  dom.semanticRoute.textContent = analysis.semanticLabel;
  dom.semanticDetails.textContent = details.join(" · ");
}

function renderChapterTrack() {
  const progress = getProgress(state);
  dom.chapterTrack.replaceChildren();
  CHAPTERS.forEach((chapter, index) => {
    const item = createTextElement("span", "chapter-item", chapter);
    if (index < progress.chapterIndex) item.classList.add("completed");
    if (index === progress.chapterIndex) item.classList.add("current");
    dom.chapterTrack.append(item);
  });
}

function renderCaseFile() {
  const summary = getWorldSummary(state);
  dom.wishTone.textContent = state.analysis.tone;
  dom.wishPromise.textContent = state.analysis.promise;
  dom.wishFear.textContent = state.analysis.fear;
  dom.wishBlindSpot.textContent = state.analysis.blindSpot;
  dom.wishCurrentScript.textContent = getScriptState(state);
  dom.childProfile.textContent = summary.child.name;
  dom.childDescription.textContent = summary.child.description;

  dom.routeList.replaceChildren();
  const expectation = document.createElement("div");
  expectation.append(
    createTextElement("span", "route-kind", "第一句话路线"),
    createTextElement("strong", "", summary.expectation.name),
    createTextElement("p", "", summary.expectation.description)
  );
  dom.routeList.append(expectation);
  const family = document.createElement("div");
  family.append(
    createTextElement("span", "route-kind", "家庭底牌"),
    createTextElement("strong", "", summary.family.name),
    createTextElement("p", "", summary.family.description)
  );
  dom.routeList.append(family);
  summary.routes.forEach((route, index) => {
    const item = document.createElement("div");
    item.append(
      createTextElement("span", "route-kind", index < 2 ? "孩子长期线" : "时代变量"),
      createTextElement("strong", "", route.name),
      createTextElement("p", "", route.description)
    );
    dom.routeList.append(item);
  });
}

function renderTimeline(target = dom.timeline, full = false) {
  const entries = full ? state.timeline : state.timeline.slice(-6);
  target.replaceChildren();
  entries.forEach(entry => {
    const item = document.createElement("li");
    item.className = `timeline-${entry.kind}`;
    const marker = createTextElement("span", "timeline-marker", String(entry.node).padStart(2, "0"));
    const copy = document.createElement("div");
    copy.append(
      createTextElement("span", "timeline-age", `${entry.age} · ${entry.chapter}`),
      createTextElement("strong", "", entry.title),
      createTextElement("p", "", entry.text)
    );
    item.append(marker, copy);
    target.append(item);
  });
  dom.timelineCount.textContent = String(state.timeline.length);
}

function renderChoices(scene) {
  dom.choices.replaceChildren();
  getChoiceOptions(state, scene).forEach(option => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.dataset.choiceId = option.id;
    if (option.impulse) {
      button.append(createTextElement("span", "impulse-label", "你差点脱口而出"));
    } else {
      button.append(createTextElement("span", "choice-label", "回应"));
    }
    button.append(
      createTextElement("strong", "", option.label),
      createTextElement("span", "choice-action", option.action)
    );
    button.addEventListener("click", () => handleChoice(option.id));
    dom.choices.append(button);
  });
}

function renderProgress() {
  const progress = getProgress(state);
  const scene = getCurrentScene(state);
  dom.nodeProgress.textContent = scene
    ? `生活节点 ${scene.nodeStart}-${scene.nodeEnd} / 36`
    : "生活节点 36 / 36";
  dom.playScreen.style.setProperty("--life-progress", `${progress.percent}%`);
  renderChapterTrack();
}

function renderStage() {
  const scene = enterCurrentScene(state);
  if (!scene) {
    renderResult();
    return;
  }

  dom.seedBadge.textContent = `孩子档案号 ${state.seed}`;
  dom.sceneAge.textContent = `${scene.age} · ${scene.season}`;
  dom.sceneMode.textContent = scene.mode;
  dom.sceneRoute.textContent = scene.routeName;
  dom.sceneBefore.textContent = scene.before;
  dom.sceneTitle.textContent = scene.title;
  dom.sceneBody.textContent = getSceneBody(state, scene);
  dom.scenePrompt.textContent = scene.prompt;
  dom.wishEcho.textContent = getExpectationLens(state, scene);

  dom.feedbackPanel.classList.add("hidden");
  dom.decisionArea.classList.remove("hidden");
  renderChoices(scene);
  renderCaseFile();
  renderTimeline();
  renderProgress();
  show(dom.playScreen);
}

function handleChoice(choiceId) {
  const feedback = resolveChoice(state, choiceId);
  dom.decisionArea.classList.add("hidden");
  dom.feedbackChild.textContent = feedback.child;
  dom.feedbackNotice.textContent = feedback.notice;
  dom.feedbackMemory.textContent = feedback.memory;
  dom.feedbackConsequence.textContent = feedback.consequence;
  dom.feedbackScript.textContent = feedback.scriptEcho;
  dom.feedbackPanel.classList.remove("hidden");
  renderCaseFile();
  renderTimeline();
  renderProgress();
  dom.feedbackPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function continueLife() {
  const hasNext = advanceRun(state);
  if (hasNext) {
    renderStage();
  } else {
    finishRun(state);
    saveEnding(state.ending.id);
    renderResult();
  }
}

function renderResultTimeline() {
  renderTimeline(dom.resultTimeline, true);
}

function renderResult() {
  if (!state.ending) finishRun(state);
  const ending = state.ending;
  dom.resultSeedBadge.textContent = `孩子档案号 ${state.seed}`;
  dom.ticketLabel.textContent = ending.ticket.label;
  dom.endingTitle.textContent = ending.ticket.title;
  dom.endingText.textContent = ending.ticket.text;
  dom.innerTitle.textContent = ending.inner.title;
  dom.innerText.textContent = ending.inner.text;
  dom.relationshipTitle.textContent = ending.relationship.title;
  dom.relationshipText.textContent = ending.relationship.text;
  dom.parentPortraitTitle.textContent = ending.parent.title;
  dom.parentPortraitText.textContent = ending.parent.text;
  dom.expectationOriginal.textContent = `“${ending.expectation.original}。”`;
  dom.expectationTitle.textContent = ending.expectation.title;
  dom.expectationText.textContent = ending.expectation.text;
  dom.childLetter.textContent = ending.letter;
  dom.reflectionText.textContent = ending.reflection;
  dom.collectionValue.textContent = `本机已经保存 ${getCollection().length} 种家庭结局组合。`;
  dom.sharePreview.textContent = ending.hook;
  renderResultTimeline();
  show(dom.resultScreen);
}

function startWithValues(wish, seed) {
  const cleanWish = wish.trim();
  if (!cleanWish) {
    dom.wishInput.focus();
    return;
  }
  state = buildRun(cleanWish, seed || makeSeed());
  dom.wishInput.value = state.wish;
  dom.seedInput.value = state.seed;
  updateUrl(state);
  renderStage();
}

function returnToIntro(keepWorld = false) {
  if (state) {
    dom.wishInput.value = state.wish;
    dom.seedInput.value = keepWorld ? state.seed : makeSeed();
  }
  renderSemanticPreview();
  show(dom.introScreen);
  dom.wishInput.focus();
  dom.wishInput.select();
}

async function copyEnding() {
  const original = dom.copyButton.textContent;
  try {
    await navigator.clipboard.writeText(makeShareText(state));
    dom.copyButton.textContent = "已复制";
  } catch {
    dom.copyButton.textContent = "复制失败";
  }
  window.setTimeout(() => {
    dom.copyButton.textContent = original;
  }, 1600);
}

dom.startForm.addEventListener("submit", event => {
  event.preventDefault();
  startWithValues(dom.wishInput.value, dom.seedInput.value);
});
dom.wishInput.addEventListener("input", renderSemanticPreview);
dom.rollSeedButton.addEventListener("click", () => {
  dom.seedInput.value = makeSeed();
});
dom.restartButton.addEventListener("click", () => returnToIntro(false));
dom.resultRestartButton.addEventListener("click", () => returnToIntro(false));
dom.continueButton.addEventListener("click", continueLife);
dom.copyButton.addEventListener("click", copyEnding);
dom.sameWorldButton.addEventListener("click", () => returnToIntro(true));
dom.newWorldButton.addEventListener("click", () => startWithValues(state.wish, makeSeed()));

const params = new URLSearchParams(location.search);
const bootWish = params.get("wish");
const bootSeed = params.get("seed");
dom.seedInput.value = bootSeed || makeSeed();
renderSemanticPreview();
if (bootWish && bootSeed) {
  startWithValues(bootWish, bootSeed);
}

export { startWithValues };
