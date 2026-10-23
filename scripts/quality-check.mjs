import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

const allFiles = walk(root).filter((file) =>
  !file.includes(path.sep + ".git" + path.sep) &&
  !file.includes(path.sep + "node_modules" + path.sep)
);
const jsFiles = allFiles.filter((file) => file.endsWith(".js") && !file.endsWith(".mjs"));
const htmlFiles = allFiles.filter((file) => file.endsWith(".html"));

for (const file of jsFiles) {
  new vm.Script(fs.readFileSync(file, "utf8"), { filename: relative(file) });
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const scriptPattern = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi;
  let match;
  let inlineIndex = 0;

  while ((match = scriptPattern.exec(html)) !== null) {
    const source = match[1].trim();
    if (!source) continue;
    inlineIndex += 1;
    new vm.Script(source, { filename: relative(file) + ":inline-script-" + inlineIndex });
  }

  const attributePattern = /\b(?:src|href)=["']([^"']+)["']/gi;
  while ((match = attributePattern.exec(html)) !== null) {
    const target = match[1].trim();
    if (!target || target.startsWith("#") ||
        /^(?:https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(target)) continue;

    const localPath = target.split(/[?#]/)[0];
    if (!localPath || localPath.startsWith("$" + "{")) continue;
    const resolved = localPath.startsWith("/")
      ? path.join(root, localPath.slice(1))
      : path.resolve(path.dirname(file), localPath);
    assert.ok(fs.existsSync(resolved),
      relative(file) + " references a missing local file: " + target);
  }
}

const dataPath = path.join(root, "js", "data.js");
const dataSource = fs.readFileSync(dataPath, "utf8");
const seed = vm.runInNewContext(dataSource + "\n;SEED_DATA", Object.create(null), {
  filename: "js/data.js",
  timeout: 1000
});

const collections = [
  "users", "subjects", "contents", "materials",
  "exercises", "announcements", "opportunities", "lightMaterials"
];

const collectionsWithIds = new Set([
  "users", "subjects", "contents", "materials", "exercises", "announcements", "lightMaterials"
]);

for (const collection of collections) {
  assert.ok(Array.isArray(seed[collection]), "SEED_DATA." + collection + " must be an array");
  const seen = new Set();
  for (const item of seed[collection]) {
    assert.ok(item && typeof item === "object" && !Array.isArray(item),
      "Every item in " + collection + " must be an object");
    if (collection === "opportunities") {
      assert.ok(typeof item.title === "string" && item.title.trim(),
        "Every opportunity must have a descriptive title");
      assert.ok(typeof item.type === "string" && item.type.trim(),
        "Every opportunity must have a category");
      continue;
    }
    if (collectionsWithIds.has(collection)) {
      if (typeof item.id !== "string" || !item.id) {
        throw new Error("Every item in " + collection + " must have a non-empty string ID");
      }
      assert.ok(!seen.has(item.id), "Duplicate ID in " + collection + ": " + item.id);
      seen.add(item.id);
    }
  }
}

const subjectIds = new Set(seed.subjects.map((item) => item.id));
const contentIds = new Set(seed.contents.map((item) => item.id));
for (const item of seed.contents) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on content " + item.id);
}
for (const item of seed.exercises) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on exercise " + item.id);
  if (item.contentId) {
    assert.ok(contentIds.has(item.contentId), "Unknown linked content on exercise " + item.id);
  }
  assert.ok(Array.isArray(item.options) && item.options.length >= 2,
    "Exercise " + item.id + " must include answer options");
  assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.options.length,
    "Exercise " + item.id + " has an invalid answer index");
}
for (const item of seed.materials) {
  if (item.contentId) {
    assert.ok(contentIds.has(item.contentId), "Unknown linked content on material " + item.id);
  }
}
for (const item of seed.lightMaterials) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on light material " + item.id);
}

console.log("Quality checks passed.");
console.log("JavaScript files checked: " + jsFiles.length);
console.log("HTML pages checked: " + htmlFiles.length);
console.log("Seed records checked: " + collections.reduce((count, key) => count + seed[key].length, 0));
console.log("Local asset/page references and demo-data relationships are valid.");