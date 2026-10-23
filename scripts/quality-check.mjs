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
const approvedMaterialHosts = new Set([
  "pt.khanacademy.org",
  "www.obmep.org.br",
  "obmep.org.br",
  "educa.ibge.gov.br"
]);

for (const item of seed.materials) {
  if (item.contentId) {
    assert.ok(contentIds.has(item.contentId), "Unknown linked content on material " + item.id);
  }
  if (item.url && item.url !== "#") {
    const url = new URL(item.url);
    assert.equal(url.protocol, "https:", "Material URLs must use HTTPS: " + item.url);
    assert.ok(approvedMaterialHosts.has(url.hostname.toLowerCase()),
      "Material URL host is not on the reviewed allowlist: " + url.hostname);
  }
}
for (const item of seed.lightMaterials) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on light material " + item.id);
}


const approvedOpportunityHosts = new Set([
  "studio.code.org",
  "obmep.org.br",
  "www.obmep.org.br",
  "prounialuno.mec.gov.br",
  "fiesselecaoaluno.mec.gov.br",
  "pt.khanacademy.org",
  "www.gov.br",
  "www.educacao.pr.gov.br"
]);
for (const opportunity of seed.opportunities) {
  assert.ok(Array.isArray(opportunity.links) && opportunity.links.length > 0,
    "Opportunity " + opportunity.title + " must provide at least one reviewed source link");
  for (const link of opportunity.links) {
    assert.ok(link && typeof link.label === "string" && link.label.trim(),
      "Opportunity links must have accessible labels");
    assert.ok(typeof link.url === "string", "Opportunity source URLs must be strings");
    const url = new URL(link.url);
    assert.equal(url.protocol, "https:", "Opportunity links must use HTTPS: " + link.url);
    assert.ok(approvedOpportunityHosts.has(url.hostname.toLowerCase()),
      "Opportunity link host is not on the reviewed allowlist: " + url.hostname);
  }
}

function makeMemoryStorage(initialEntries = []) {
  const values = new Map(initialEntries);
  return {
    get length() { return values.size; },
    key(index) { return Array.from(values.keys())[index] ?? null; },
    getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); }
  };
}

const storageSource = fs.readFileSync(path.join(root, "js", "storage.js"), "utf8");
const legacySeed = JSON.parse(JSON.stringify(seed));
legacySeed.opportunities.forEach((opportunity) => { delete opportunity.links; });
const simulatedStorage = makeMemoryStorage([["ponteDoSaberDB", JSON.stringify(legacySeed)]]);
const storeContext = { window: { localStorage: simulatedStorage } };
const simulatedStore = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n;Store",
  storeContext,
  { filename: "storage-behavior-check", timeout: 1000 }
);
const migratedOpportunities = simulatedStore.get().opportunities;
assert.ok(migratedOpportunities.every((opportunity) =>
  Array.isArray(opportunity.links) && opportunity.links.length > 0),
  "Older browser databases must receive the reviewed links for bundled opportunities");

const cascadeInput = JSON.parse(JSON.stringify(seed));
const cascadeTarget = cascadeInput.contents[0];
cascadeInput.materials.push({
  id: "quality-check-cascade-material",
  contentId: cascadeTarget.id,
  type: "Teste",
  title: "Material vinculado",
  url: "#"
});
cascadeInput.exercises.push({
  id: "quality-check-cascade-exercise",
  contentId: cascadeTarget.id,
  subjectId: cascadeTarget.subjectId,
  question: "Pergunta de teste vinculada ao conteúdo?",
  options: ["Alternativa A", "Alternativa B", "Alternativa C", "Alternativa D"],
  answer: 0,
  explanation: "Explicação demonstrativa do teste."
});
const cascadeResult = simulatedStore.removeContentCascade(cascadeInput, cascadeTarget.id);
assert.ok(cascadeResult, "An existing content item should be removable");
assert.ok(!cascadeResult.database.contents.some((item) => item.id === cascadeTarget.id),
  "Content deletion must remove the selected content");
assert.ok(!cascadeResult.database.materials.some((item) => item.contentId === cascadeTarget.id),
  "Content deletion must remove materials that reference it");
assert.ok(!cascadeResult.database.exercises.some((item) => item.contentId === cascadeTarget.id),
  "Content deletion must remove exercises that reference it");
assert.equal(cascadeResult.removedMaterials,
  cascadeInput.materials.filter((item) => item.contentId === cascadeTarget.id).length,
  "The deletion result must accurately report removed dependent materials");
assert.equal(cascadeResult.removedExercises,
  cascadeInput.exercises.filter((item) => item.contentId === cascadeTarget.id).length,
  "The deletion result must accurately report removed dependent exercises");
assert.equal(simulatedStore.removeContentCascade(cascadeInput, "missing-content"), null,
  "Deletion of a missing content ID must fail safely");

simulatedStore.setSession({ id: "student-a", role: "aluno", name: "Student A", email: "a@example.test", password: "must-not-persist" });
assert.equal(simulatedStore.session().password, undefined,
  "The demo session must not contain a password");
simulatedStore.writeUserData("ponteProgress", { exerciseA: { done: true } });
simulatedStore.setSession({ id: "student-b", role: "aluno", name: "Student B", email: "b@example.test" });
assert.equal(Object.keys(simulatedStore.readUserData("ponteProgress", {})).length, 0,
  "Learning progress must not leak between demo profiles");
simulatedStore.setSession({ id: "student-a", role: "aluno", name: "Student A", email: "a@example.test" });
assert.equal(simulatedStore.readUserData("ponteProgress", {}).exerciseA.done, true,
  "A learner must retain their own learning progress");

const blockedStorage = {
  get length() { throw new Error("Storage disabled"); },
  key() { throw new Error("Storage disabled"); },
  getItem() { throw new Error("Storage disabled"); },
  setItem() { throw new Error("Storage disabled"); },
  removeItem() { throw new Error("Storage disabled"); }
};
const fallbackStore = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n;Store",
  { window: { localStorage: blockedStorage } },
  { filename: "storage-fallback-check", timeout: 1000 }
);
assert.equal(fallbackStore.get().subjects.length, seed.subjects.length,
  "The app should retain read access to demo data when local storage is blocked");


const authSource = fs.readFileSync(path.join(root, "js", "auth.js"), "utf8");
const authContext = { window: { localStorage: makeMemoryStorage() } };
const authEngine = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n" + authSource + "\n;({ Store, Auth })",
  authContext,
  { filename: "auth-behavior-check", timeout: 1000 }
);
const realEmailAttempt = authEngine.Auth.signup({
  name: "Demo Student", email: "student@example.com", password: "demoPass123"
});
assert.ok(realEmailAttempt && realEmailAttempt.error,
  "Sign-up must reject non-fictitious email addresses");
const weakPasswordAttempt = authEngine.Auth.signup({
  name: "Demo Student", email: "student@example.test", password: "123"
});
assert.ok(weakPasswordAttempt && weakPasswordAttempt.error,
  "Sign-up must reject short passwords");
const createdDemoUser = authEngine.Auth.signup({
  name: "Demo Student", email: "student@example.test", password: "demoPass123"
});
assert.equal(createdDemoUser.role, "aluno", "A fictitious demo account should be created as a student");
assert.equal(authEngine.Store.session().password, undefined,
  "A demo session must never contain the submitted password");
const duplicateDemoUser = authEngine.Auth.signup({
  name: "Another Student", email: "STUDENT@example.test", password: "demoPass456"
});
assert.ok(duplicateDemoUser && duplicateDemoUser.error,
  "Email comparison must be case-insensitive and reject duplicate demo profiles");

const exerciseSource = fs.readFileSync(path.join(root, "js", "exercises.js"), "utf8");
const learningContext = { window: { localStorage: makeMemoryStorage() } };
const learningEngine = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n" + exerciseSource + "\n;({ Store, Progress, Answer })",
  learningContext,
  { filename: "learning-behavior-check", timeout: 1000 }
);
const sampleExercise = seed.exercises[0];
learningEngine.Store.setSession({
  id: "retry-student",
  role: "aluno",
  name: "Retry Student",
  email: "retry@example.test"
});
const wrongIndex = sampleExercise.answer === 0 ? 1 : 0;
const wrongAttempt = learningEngine.Answer.submit(sampleExercise.id, wrongIndex, sampleExercise.answer);
assert.equal(wrongAttempt.ok, false, "A wrong answer must not be marked correct");
assert.equal(learningEngine.Progress.get()[sampleExercise.id].done, false,
  "An incorrect answer must not count as completed");
assert.equal(learningEngine.Progress.get()[sampleExercise.id].attempts, 1,
  "The first answer attempt must be counted");
const correctAttempt = learningEngine.Answer.submit(sampleExercise.id, sampleExercise.answer);
assert.equal(correctAttempt.ok, true, "A correct retry must be accepted");
assert.equal(learningEngine.Progress.get()[sampleExercise.id].done, true,
  "A correct answer should complete the exercise");
assert.equal(learningEngine.Progress.get()[sampleExercise.id].attempts, 2,
  "The retry must increment the attempt count");
learningEngine.Store.setSession({
  id: "other-student",
  role: "aluno",
  name: "Other Student",
  email: "other@example.test"
});
assert.equal(Object.keys(learningEngine.Progress.get()).length, 0,
  "Another learner must not see this learner's exercise progress");


const dashboardSource = fs.readFileSync(path.join(root, "js", "dashboard.js"), "utf8");
const dashboardContext = {
  URL,
  window: { location: { href: "https://ponte-do-saber.example/" }, clearTimeout() {}, setTimeout() {} },
  document: {}
};
const dashboardHelpers = vm.runInNewContext(
  dashboardSource + "\n;({ trustedResourceUrl, materialCard })",
  dashboardContext,
  { filename: "material-link-check", timeout: 1000 }
);
assert.equal(dashboardHelpers.trustedResourceUrl("javascript:alert(1)"), null,
  "Script URLs must never be accepted as study resources");
assert.equal(dashboardHelpers.trustedResourceUrl("https://untrusted.example/resource"), null,
  "Unreviewed hosts must not be accepted as study resources");
assert.equal(
  dashboardHelpers.trustedResourceUrl("https://pt.khanacademy.org/mission/math"),
  "https://pt.khanacademy.org/mission/math",
  "A reviewed HTTPS learning resource should be accepted"
);
const placeholderCard = dashboardHelpers.materialCard(
  { title: "<script>unsafe</script>", type: "Vídeo", url: "#" }, seed, ""
);
assert.ok(!placeholderCard.includes("<script>unsafe</script>"),
  "Material labels must escape user-controlled markup");
assert.ok(placeholderCard.includes("Sem anexo"),
  "Missing demo attachments must be labelled, not presented as fake links");


const dashboardSource = fs.readFileSync(path.join(root, "js", "dashboard.js"), "utf8");
const dashboardHelpers = vm.runInNewContext(
  dashboardSource + "\n;({ trustedResourceUrl, materialCard })",
  { window: { location: { href: "https://ponte-do-saber.example/" } }, document: {} },
  { filename: "material-link-check", timeout: 1000 }
);
assert.equal(dashboardHelpers.trustedResourceUrl("javascript:alert(1)"), null,
  "Script URLs must never be accepted as study resources");
assert.equal(dashboardHelpers.trustedResourceUrl("https://untrusted.example/resource"), null,
  "Unreviewed hosts must not be accepted as study resources");
assert.equal(dashboardHelpers.trustedResourceUrl("https://pt.khanacademy.org/mission/math"),
  "https://pt.khanacademy.org/mission/math",
  "A reviewed HTTPS learning resource should be accepted");
const placeholderCard = dashboardHelpers.materialCard(
  { title: "<script>unsafe</script>", type: "Vídeo", url: "#" }, seed, ""
);
assert.ok(!placeholderCard.includes("<script>unsafe</script>"),
  "Material labels must escape user-controlled markup");
assert.ok(placeholderCard.includes("Sem anexo"),
  "Missing demo attachments must be labelled, not presented as fake links");

const authUser = seed.users.find((item) => item.role === "aluno");
const signupSource = fs.readFileSync(path.join(root, "js", "auth.js"), "utf8");
assert.ok(signupSource.includes('!email.endsWith("@example.test")'),
  "The demo must refuse non-fictitious email addresses");
assert.ok(signupSource.includes("const nextDb = Store.clone(db)"),
  "Sign-up must prepare a copy before writing changes");

const contentPage = fs.readFileSync(path.join(root, "pages", "conteudos.html"), "utf8");
assert.ok(contentPage.includes("Store.removeContentCascade(db, id)"),
  "Content removal must use the tested cascade helper");
assert.ok(contentPage.includes("Store.set(deletion.database)"),
  "Content removal must check persistence before reporting success");

const teacherSource = fs.readFileSync(path.join(root, "js", "professor.js"), "utf8");
assert.ok(teacherSource.includes("newContentFlow") && teacherSource.includes("newExerciseFlow") &&
  teacherSource.includes("newNoticeFlow"),
  "Teacher workflows for content, exercise and notice creation must be present");
assert.ok(teacherSource.includes("Store.clone(db)"),
  "Teacher publishing must use copy-before-write to avoid false in-memory changes");

console.log("Quality checks passed.");
console.log("JavaScript files checked: " + jsFiles.length);
console.log("HTML pages checked: " + htmlFiles.length);
console.log("Seed records checked: " + collections.reduce((count, key) => count + seed[key].length, 0));
console.log("Behavior checks passed: storage migration, dependent-record deletion, fictitious-only sign-up, profile isolation, blocked-storage fallback, exercise retries and safe material links.");
console.log("Local references, demo data, official source links, storage migration, dependent-record deletion, per-profile isolation and material URLs are valid.");