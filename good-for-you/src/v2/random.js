function hashString(input) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomAt(seed, key) {
  let value = hashString(`${seed}|${key}`) || 1;
  value += 0x6d2b79f5;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

function pickAt(items, seed, key) {
  return items[Math.floor(randomAt(seed, key) * items.length)];
}

function shuffled(items, seed, key) {
  return [...items]
    .map((value, index) => ({ value, order: randomAt(seed, `${key}|${index}`) }))
    .sort((left, right) => left.order - right.order)
    .map(item => item.value);
}

function makeSeed() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export { hashString, makeSeed, pickAt, randomAt, shuffled };
