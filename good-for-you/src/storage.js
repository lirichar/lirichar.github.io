const ENDINGS_KEY = "goodForYou.v2.endings";

function getCollection() {
  try {
    const value = JSON.parse(localStorage.getItem(ENDINGS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveEnding(id) {
  const collection = new Set(getCollection());
  collection.add(id);
  localStorage.setItem(ENDINGS_KEY, JSON.stringify([...collection]));
}

export { getCollection, saveEnding };
