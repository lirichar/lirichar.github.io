function updateUrl(run) {
  const params = new URLSearchParams({ wish: run.wish, seed: run.seed, v: "2" });
  history.replaceState(null, "", `${location.pathname}?${params.toString()}`);
}

function makeShareText(run) {
  const ending = run.ending;
  return [
    `我对孩子说：“${run.wish}”`,
    `同一个孩子走到最后，拿到：${ending.ticket.title}`,
    `最初那句话最后变成：${ending.expectation.title}`,
    `系统说我成了：${ending.parent.title}`,
    `我们后来：${ending.relationship.title}`,
    `孩子档案号：${run.seed}`,
    ending.hook,
    location.href
  ].join("\n");
}

export { makeShareText, updateUrl };
