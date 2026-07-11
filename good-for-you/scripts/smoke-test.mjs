import { childArcs, childProfiles, familyArcs, finalScene, openingScene } from "../data/v2/core.js";
import { eraArcs } from "../data/v2/dlc-2026.js";
import {
  advanceRun,
  buildRun,
  enterCurrentScene,
  finishRun,
  getChoiceOptions,
  getCurrentScene,
  getSceneBody,
  makeWorld,
  resolveChoice
} from "../src/v2/engine.js";

const REQUIRED_CHOICE_FIELDS = ["id", "stance", "label", "action", "child", "notice", "memory", "consequence"];
const VALID_METRICS = new Set(["competence", "agency", "vitality", "safety", "openness", "money", "time", "energy"]);

function allScenes() {
  return [
    openingScene,
    finalScene,
    ...childArcs.flatMap(arc => arc.scenes),
    ...familyArcs.flatMap(arc => arc.scenes),
    ...eraArcs.flatMap(arc => arc.scenes)
  ];
}

function auditContent() {
  if (childProfiles.length < 6) throw new Error("too few child profiles");
  if (childArcs.length < 4 || childArcs.some(arc => arc.scenes.length !== 3)) {
    throw new Error("child arcs must provide three connected scenes each");
  }
  if (familyArcs.length < 3 || familyArcs.some(arc => arc.scenes.length !== 2)) {
    throw new Error("family arcs must provide two connected scenes each");
  }
  if (eraArcs.length < 2 || eraArcs.some(arc => arc.scenes.length !== 2)) {
    throw new Error("era arcs must provide two connected scenes each");
  }

  const sceneIds = new Set();
  allScenes().forEach(targetScene => {
    if (!targetScene.id || sceneIds.has(targetScene.id)) throw new Error(`duplicate or missing scene id: ${targetScene.id}`);
    sceneIds.add(targetScene.id);
    if (!targetScene.type || !targetScene.mode) throw new Error(`${targetScene.id} lacks manual type or mode`);
    if (!targetScene.title || !targetScene.body || !targetScene.prompt) throw new Error(`${targetScene.id} lacks authored copy`);
    if (targetScene.choices.length < 6) throw new Error(`${targetScene.id} has fewer than six authored responses`);

    const choiceIds = new Set();
    targetScene.choices.forEach(option => {
      REQUIRED_CHOICE_FIELDS.forEach(field => {
        if (!option[field]) throw new Error(`${targetScene.id}.${option.id || "unknown"} lacks ${field}`);
      });
      if (choiceIds.has(option.id)) throw new Error(`${targetScene.id} repeats choice ${option.id}`);
      choiceIds.add(option.id);
      Object.keys(option.effects || {}).forEach(key => {
        if (!VALID_METRICS.has(key)) throw new Error(`${targetScene.id}.${option.id} uses unknown metric ${key}`);
      });
    });
  });
}

function play(wish, seed, selector = (run, options) => options[(run.step + seed.length) % options.length]) {
  const run = buildRun(wish, seed);
  while (run.step < run.scenes.length) {
    const targetScene = enterCurrentScene(run);
    const options = getChoiceOptions(run, targetScene);
    if (options.length !== 4) throw new Error(`${targetScene.id} displayed ${options.length} choices instead of four`);
    if (options.length >= targetScene.choices.length) throw new Error(`${targetScene.id} displayed every authored choice`);
    if (options.filter(option => option.impulse).length !== 1) throw new Error(`${targetScene.id} must show exactly one impulse choice`);
    const selected = selector(run, options);
    const feedback = resolveChoice(run, selected.id);
    if (!feedback.child || !feedback.notice || !feedback.memory || !feedback.consequence) {
      throw new Error(`${targetScene.id}.${selected.id} returned incomplete feedback`);
    }
    advanceRun(run);
  }
  finishRun(run);
  return run;
}

function worldSignature(runOrWorld) {
  const world = runOrWorld.world || runOrWorld;
  return [world.childProfile.id, world.familyArc.id, world.eraArc.id, ...world.childArcs.map(arc => arc.id)].join("|");
}

auditContent();

const sameChildA = buildRun("我希望你必须考上名校。", "SAMECHILD");
const sameChildB = buildRun("我只希望你快乐自由。", "SAMECHILD");
if (worldSignature(sameChildA) !== worldSignature(sameChildB)) {
  throw new Error("changing the expectation changed the child or world for the same seed");
}
const openingA = getChoiceOptions(sameChildA, sameChildA.scenes[0]).map(option => option.id).join(",");
const openingB = getChoiceOptions(sameChildB, sameChildB.scenes[0]).map(option => option.id).join(",");
if (openingA === openingB) throw new Error("different expectations produced identical opening responses");

const worldA = makeWorld("WORLD-A");
const worldB = makeWorld("WORLD-B");
if (worldSignature(worldA) === worldSignature(worldB)) throw new Error("different seeds produced identical world signatures");

const deterministicA = play("我希望你以后过得比我好。", "DETERMINISTIC");
const deterministicB = play("我希望你以后过得比我好。", "DETERMINISTIC");
if (JSON.stringify(deterministicA.records) !== JSON.stringify(deterministicB.records)) {
  throw new Error("same seed, expectation and choices did not reproduce the same life");
}
if (deterministicA.timeline.length !== 36 || deterministicA.records.length !== 12) {
  throw new Error(`expected 36 life nodes and 12 decisions, got ${deterministicA.timeline.length}/${deterministicA.records.length}`);
}
if (deterministicA.ending.id !== deterministicB.ending.id) throw new Error("deterministic ending mismatch");

const callbackRun = buildRun("我希望你以后过得比我好。", "CALLBACK");
enterCurrentScene(callbackRun);
const openingChoice = getChoiceOptions(callbackRun).find(option => option.id === "redo") || getChoiceOptions(callbackRun)[0];
resolveChoice(callbackRun, openingChoice.id);
advanceRun(callbackRun);
while (callbackRun.step < 11) {
  enterCurrentScene(callbackRun);
  const options = getChoiceOptions(callbackRun);
  resolveChoice(callbackRun, options[0].id);
  advanceRun(callbackRun);
}
const finalBody = getSceneBody(callbackRun, getCurrentScene(callbackRun));
if (openingChoice.id === "redo" && !finalBody.includes("鞋")) throw new Error("opening memory did not return in the final scene");

const runs = Array.from({ length: 120 }, (_, index) => play(
  "我希望你以后过得比我好。",
  `SIM-${String(index).padStart(3, "0")}`,
  (run, options) => options[(index + run.step * 3) % options.length]
));
const endingIds = new Set(runs.map(run => run.ending.id));
const ticketIds = new Set(runs.map(run => run.ending.ticket.id));
const worldSignatures = new Set(runs.map(worldSignature));
const saturated = runs.filter(run => ["competence", "agency", "vitality", "safety", "openness"]
  .some(key => run.metrics[key] === 0 || run.metrics[key] === 100));

if (endingIds.size < 14) throw new Error(`ending combinations are too homogeneous: ${endingIds.size}`);
if (ticketIds.size < 5) throw new Error(`ticket outcomes are too homogeneous: ${ticketIds.size}`);
if (worldSignatures.size < 25) throw new Error(`world generation is too homogeneous: ${worldSignatures.size}`);
if (saturated.length > 12) throw new Error(`too many simulations saturated hidden metrics: ${saturated.length}`);

console.log(JSON.stringify({
  content: {
    scenes: allScenes().length,
    authoredChoices: allScenes().reduce((sum, targetScene) => sum + targetScene.choices.length, 0),
    childArcs: childArcs.length,
    familyArcs: familyArcs.length,
    eraArcs: eraArcs.length
  },
  simulation: {
    runs: runs.length,
    worldSignatures: worldSignatures.size,
    endingCombinations: endingIds.size,
    ticketOutcomes: [...ticketIds],
    saturatedRuns: saturated.length
  },
  deterministic: {
    nodes: deterministicA.timeline.length,
    decisions: deterministicA.records.length,
    ending: deterministicA.ending.hook
  }
}, null, 2));
