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

const responsiveCssPath = path.join(root, "css", "responsive.css");
const responsiveCss = fs.readFileSync(responsiveCssPath, "utf8");
for (const file of htmlFiles) {
  const htmlPath = relative(file);
  if (htmlPath === "pages/inicio.html") continue; // Deliberately minimal redirect shim.
  const html = fs.readFileSync(file, "utf8");
  const expectedHref = htmlPath === "index.html" ? 'href="css/responsive.css"' : 'href="../css/responsive.css"';
  assert.ok(html.includes(expectedHref),
    htmlPath + " must load the shared responsive stylesheet");
  assert.ok(html.lastIndexOf("responsive.css") > html.lastIndexOf("components.css"),
    htmlPath + " must load responsive overrides after component styles");
}
for (const breakpoint of ["max-width: 900px", "max-width: 620px", "max-width: 380px"]) {
  assert.ok(responsiveCss.includes(breakpoint),
    "The shared responsive stylesheet must define the " + breakpoint + " breakpoint");
}
assert.ok(responsiveCss.includes(".nav.open"),
  "The open landing-page menu must have responsive styles at tablet and mobile widths");
assert.ok(responsiveCss.includes("prefers-reduced-motion"),
  "The shared responsive stylesheet must honor reduced-motion preferences");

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
const contentById = new Map(seed.contents.map((item) => [item.id, item]));
const contentIds = new Set(contentById.keys());
const academicTerms = ["1º trimestre", "2º trimestre", "3º trimestre"];

const reviewedCorrectOptions = {
  e1: "7", e2: "abre para cima", e2a: "Irracionais", e2b: "14",
  e3: "uma forma social de comunicação", e3a: "cantigas líricas e satíricas", e3b: "função conativa",
  e4: "luz, água e gás carbônico", e4a: "cloroplasto", e4b: "ausência de núcleo definido",
  e5: "economia majoritariamente agrária", e5a: "Peste Negra", e5b: "Queda do Império Romano do Ocidente, 476",
  e6: "renda e oportunidades", e6a: "burguesia e proletariado", e6b: "Revolução Industrial e Revolução Francesa",
  e7: "aumenta", e7a: "energia cinética", e7b: "quilograma (kg)",
  e8: "baixa reatividade (estáveis)", e8a: "covalente", e8b: "número de prótons",
  e9: "êxodo rural", e9a: "tempo = curto prazo; clima = longa duração",
  e9b: "em relação ao Equador e ao Meridiano de Greenwich",
  e10: "agir por dever (imperativo categórico)", e10a: "Platão", e10b: "amor à sabedoria",
  e11: "goes", e11a: "went", e11b: "should",
  e12: "17", e13: "Transição entre valores medievais e novas formas de pensamento",
  e14: "Produtores", e15: "O crescimento comercial e urbano e a centralização gradual do poder real",
  e16: "Aprender regras de convivência na escola", e17: "Calor",
  e18: "A quantidade de átomos de cada elemento",
  e19: "A integração por fluxos de mercadorias, pessoas, capitais e informações",
  e20: "Ser investigado com métodos, evidências e crítica", e21: "taller",
  e22: "Parede celular", e23: "Para interpretar evidências considerando autoria, finalidade e época",
  e24: "Aprender regras e formas de convivência na família", e25: "metro (m)",
  e26: "igual à quantidade de prótons", e27: "A relação entre a distância no mapa e a distância real",
  e28: "Apresentar razões e examinar objeções", e29: "am", e30: "Conectivos que relacionam ideias",
  e31: "10", e32: "O ponto de vista central defendido pelo autor", e33: "Mutualismo",
  e34: "Uso crescente de máquinas e expansão do sistema fabril",
  e35: "Condições estruturais, distribuição de recursos e oportunidades", e36: "6 m/s",
  e37: "Ferro enferrujar",
  e38: "Atender às necessidades presentes sem comprometer as das gerações futuras",
  e39: "Examinar razões e evidências antes de aceitar uma afirmação", e40: "more interesting"
};


for (const item of seed.contents) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on content " + item.id);
  assert.ok(academicTerms.includes(item.term), "Content " + item.id + " must belong to one of the three trimesters");
  assert.ok(typeof item.title === "string" && item.title.trim(), "Content " + item.id + " needs a title");
  assert.ok(typeof item.description === "string" && item.description.trim(), "Content " + item.id + " needs a description");
  assert.ok(typeof item.body === "string" && item.body.trim().length >= 20, "Content " + item.id + " needs learning material");
}
for (const item of seed.exercises) {
  assert.ok(subjectIds.has(item.subjectId), "Unknown subject on exercise " + item.id);
  assert.ok(academicTerms.includes(item.term), "Exercise " + item.id + " must declare its trimester");
  if (item.contentId) {
    const linkedContent = contentById.get(item.contentId);
    assert.ok(contentIds.has(item.contentId), "Unknown linked content on exercise " + item.id);
    assert.equal(linkedContent.subjectId, item.subjectId,
      "Exercise " + item.id + " must link to content from the same subject");
    assert.equal(item.term, linkedContent.term,
      "Exercise " + item.id + " must use the trimester of its linked content");
  }
  assert.ok(typeof item.question === "string" && item.question.trim().length >= 10,
    "Exercise " + item.id + " needs a clear question");
  assert.ok(Array.isArray(item.options) && item.options.length >= 2,
    "Exercise " + item.id + " must include answer options");
  assert.ok(item.options.every((option) => typeof option === "string" && option.trim()),
    "Exercise " + item.id + " must not contain empty options");
  const normalizedOptions = item.options.map((option) =>
    option.normalize("NFKC").trim().toLocaleLowerCase("pt-BR")
  );
  assert.equal(new Set(normalizedOptions).size, item.options.length,
    "Exercise " + item.id + " must use distinct answer options");
  assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.options.length,
    "Exercise " + item.id + " has an invalid answer index");
  assert.ok(typeof item.explanation === "string" && item.explanation.trim().length >= 10,
    "Exercise " + item.id + " needs an explanatory feedback message");
}


assert.equal(Object.keys(reviewedCorrectOptions).length, seed.exercises.length,
  "Every demonstration activity must have a manually reviewed expected answer");
const exerciseIds = new Set(seed.exercises.map((item) => item.id));
for (const [exerciseId, expectedOption] of Object.entries(reviewedCorrectOptions)) {
  const exercise = seed.exercises.find((item) => item.id === exerciseId);
  assert.ok(exercise, "Reviewed answer must reference an existing exercise: " + exerciseId);
  assert.equal(
    exercise.options[exercise.answer].normalize("NFKC").trim().toLocaleLowerCase("pt-BR"),
    expectedOption.normalize("NFKC").trim().toLocaleLowerCase("pt-BR"),
    "Reviewed answer key does not match the correct option for " + exerciseId
  );
}
assert.equal(Object.keys(reviewedCorrectOptions).filter((id) => exerciseIds.has(id)).length, exerciseIds.size,
  "The reviewed answer map must cover every exercise exactly once");

// Every subject has exactly two demo lessons and two activities in each trimester.
// This is demo coverage, not a claim that it matches the school's official syllabus.
for (const subject of seed.subjects) {
  for (const term of academicTerms) {
    const contents = seed.contents.filter((item) => item.subjectId === subject.id && item.term === term);
    const exercises = seed.exercises.filter((item) => {
      if (item.subjectId !== subject.id) return false;
      const linkedContent = item.contentId ? contentById.get(item.contentId) : null;
      return (linkedContent ? linkedContent.term : item.term) === term;
    });
    assert.equal(contents.length, 2,
      subject.name + " must have exactly two content items in " + term);
    assert.equal(exercises.length, 2,
      subject.name + " must have exactly two exercises in " + term);
  }
}
for (const term of academicTerms) {
  assert.equal(seed.contents.filter((item) => item.term === term).length, 20,
    "Each trimester must include exactly 20 demo lessons: " + term);
  assert.equal(seed.exercises.filter((item) => {
    const linked = item.contentId ? contentById.get(item.contentId) : null;
    return (linked ? linked.term : item.term) === term;
  }).length, 20, "Each trimester must include exactly 20 demo activities: " + term);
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
legacySeed.schemaVersion = 1;
legacySeed.contents = legacySeed.contents.filter((item) => !/^c(?:1[5-9]|2[0-9]|3[0-9]|4[0-3])$/.test(item.id));
legacySeed.exercises = legacySeed.exercises.filter((item) => !/^e(?:1[2-9]|2[0-9]|3[0-9]|40)$/.test(item.id));
legacySeed.exercises.forEach((exercise) => { delete exercise.term; });
legacySeed.opportunities.forEach((opportunity) => { delete opportunity.links; });
const simulatedStorage = makeMemoryStorage([
  ["ponteDoSaberDB", JSON.stringify(legacySeed)],
  ["ponteSession", JSON.stringify({
    id: "legacy-student", name: "Legacy Student", email: "legacy@example.test", role: "aluno"
  })],
  ["ponteProgress:v2:legacy-student", JSON.stringify({
    existingExercise: { done: true, correct: true, attempted: true, attempts: 1 }
  })]
]);
const storeContext = { window: { localStorage: simulatedStorage } };
const simulatedStore = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n;Store",
  storeContext,
  { filename: "storage-behavior-check", timeout: 1000 }
);
const migratedDatabase = simulatedStore.get();
const migratedOpportunities = migratedDatabase.opportunities;
assert.ok(migratedOpportunities.every((opportunity) =>
  Array.isArray(opportunity.links) && opportunity.links.length > 0),
  "Older browser databases must receive the reviewed links for bundled opportunities");
assert.equal(migratedDatabase.schemaVersion, 3,
  "An existing browser database must upgrade to schema version 3");
assert.equal(JSON.parse(simulatedStorage.getItem("ponteDoSaberDB")).schemaVersion, 3,
  "The schema migration must be persisted for the next visit");
assert.equal(simulatedStore.readUserData("ponteProgress", {}).existingExercise.done, true,
  "Schema migration must preserve existing learner progress in localStorage");
assert.equal(migratedDatabase.contents.filter((item) => item.term === "3º trimestre").length, 20,
  "Existing browser databases must receive all twenty third-trimester demo lessons");
assert.equal(migratedDatabase.exercises.filter((item) => item.term === "3º trimestre").length, 20,
  "Existing browser databases must receive all twenty third-trimester demo activities");
for (const exercise of migratedDatabase.exercises) {
  const linkedContent = exercise.contentId && migratedDatabase.contents.find((item) => item.id === exercise.contentId);
  if (linkedContent) {
    assert.equal(exercise.term, linkedContent.term,
      "Migrated activity trimester must agree with its linked content: " + exercise.id);
  }
}


const versionTwoDatabase = JSON.parse(JSON.stringify(seed));
versionTwoDatabase.schemaVersion = 2;
versionTwoDatabase.contents = versionTwoDatabase.contents.filter((item) =>
  !/^c(?:2[5-9]|3[0-9]|4[0-3])$/.test(item.id));
versionTwoDatabase.exercises = versionTwoDatabase.exercises.filter((item) =>
  !/^e(?:2[2-9]|3[0-9]|40)$/.test(item.id));
const versionTwoStorage = makeMemoryStorage([
  ["ponteDoSaberDB", JSON.stringify(versionTwoDatabase)]
]);
const versionTwoStore = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n;Store",
  { window: { localStorage: versionTwoStorage } },
  { filename: "schema-v2-to-v3-check", timeout: 1000 }
);
const migratedVersionTwo = versionTwoStore.get();
assert.equal(migratedVersionTwo.schemaVersion, 3, "Schema version 2 must upgrade to version 3");
for (let id = 25; id <= 43; id += 1) {
  assert.ok(migratedVersionTwo.contents.some((item) => item.id === "c" + id),
    "Version 2 migration must add lesson c" + id);
}
for (let id = 22; id <= 40; id += 1) {
  assert.ok(migratedVersionTwo.exercises.some((item) => item.id === "e" + id),
    "Version 2 migration must add exercise e" + id);
}
const postMigrationDeletion = JSON.parse(versionTwoStorage.getItem("ponteDoSaberDB"));
postMigrationDeletion.contents = postMigrationDeletion.contents.filter((item) => item.id !== "c25");
postMigrationDeletion.exercises = postMigrationDeletion.exercises.filter((item) => item.id !== "e22");
versionTwoStorage.setItem("ponteDoSaberDB", JSON.stringify(postMigrationDeletion));
const afterUserDeletion = versionTwoStore.get();
assert.ok(!afterUserDeletion.contents.some((item) => item.id === "c25"),
  "Version 3 must preserve an intentional content deletion on later visits");
assert.ok(!afterUserDeletion.exercises.some((item) => item.id === "e22"),
  "Version 3 must preserve an intentional exercise deletion on later visits");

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
const learningInsightsSource = fs.readFileSync(path.join(root, "js", "learning-insights.js"), "utf8");
const learningContext = { window: { localStorage: makeMemoryStorage() } };
const learningEngine = vm.runInNewContext(
  dataSource + "\n" + storageSource + "\n" + exerciseSource + "\n" + learningInsightsSource +
    "\n;({ Store, Progress, Answer, ExerciseCatalog, LearningInsights })",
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
const runtimeDatabase = learningEngine.Store.get();
for (const exercise of seed.exercises) {
  assert.ok(learningEngine.Answer.submit(exercise.id, String(exercise.options.length)).error,
    "An out-of-range numeric string must be rejected: " + exercise.id);
  assert.ok(learningEngine.Answer.submit(exercise.id, "not-an-index").error,
    "A non-numeric string must be rejected: " + exercise.id);
  const wrongIndex = exercise.answer === 0 ? 1 : 0;
  const wrongAttempt = learningEngine.Answer.submit(exercise.id, wrongIndex);
  assert.equal(wrongAttempt.ok, false, "A wrong answer must not be marked correct: " + exercise.id);
  assert.equal(learningEngine.Progress.get()[exercise.id].done, false,
    "An incorrect answer must not count as completed: " + exercise.id);
  assert.equal(learningEngine.Progress.get()[exercise.id].attempts, 1,
    "The first answer attempt must be counted: " + exercise.id);
  const correctAttempt = learningEngine.Answer.submit(exercise.id, String(exercise.answer));
  assert.equal(correctAttempt.ok, true, "The configured correct answer must be accepted: " + exercise.id);
  assert.equal(learningEngine.Progress.get()[exercise.id].done, true,
    "A correct answer should complete the exercise: " + exercise.id);
  assert.equal(learningEngine.Progress.get()[exercise.id].attempts, 2,
    "The retry must increment the attempt count: " + exercise.id);
}
assert.ok(learningEngine.Answer.submit(sampleExercise.id, null).error,
  "A missing answer must not be silently converted to option zero");
for (const term of academicTerms) {
  const allTermExercises = learningEngine.ExerciseCatalog.forTerm(runtimeDatabase, term, "Todos");
  assert.equal(allTermExercises.length, seed.exercises.filter((item) => {
    const linked = item.contentId ? contentById.get(item.contentId) : null;
    return (linked ? linked.term : item.term) === term;
  }).length, "The runtime exercise catalog must filter consistently for " + term);
}
assert.equal(learningEngine.ExerciseCatalog.forTerm(runtimeDatabase, "3º trimestre", "Todos").length, seed.subjects.length * 2,
  "The third trimester must have two starter activities per subject");
const mismatchedTerm = { ...sampleExercise, term: "3º trimestre" };
assert.equal(learningEngine.ExerciseCatalog.termOf(mismatchedTerm, runtimeDatabase),
  contentById.get(sampleExercise.contentId).term,
  "A linked content item's trimester must override stale exercise metadata");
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


const manifestPath = path.join(root, "manifest.webmanifest");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
assert.equal(manifest.name, "Ponte do Saber", "The web manifest must identify the app");
assert.equal(manifest.lang, "pt-BR", "The app language must be declared for assistive technologies");
assert.equal(manifest.start_url, "/index.html", "The installed app must open its cached entry page");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.some((icon) =>
  icon.src === "/assets/icons/ponte-do-saber.svg" && icon.type === "image/svg+xml"),
  "The web manifest must provide the project's vector icon");

const serviceWorkerSource = fs.readFileSync(path.join(root, "service-worker.js"), "utf8");
const precacheMatch = serviceWorkerSource.match(/const STATIC_ASSETS = \[([\s\S]*?)\];/);
assert.ok(precacheMatch, "The service worker must define an explicit static-asset allowlist");
const precachePaths = Array.from(precacheMatch[1].matchAll(/"([^"]+)"/g), (match) => match[1]);
assert.ok(precachePaths.includes("/pages/offline.html"), "The offline fallback must be pre-cached");
assert.ok(serviceWorkerSource.includes('const CACHE_NAME = "ponte-do-saber-shell-v2";'),
  "The changed cache policy must activate a new cache and retire the old shell");
assert.ok(serviceWorkerSource.includes("const STATIC_ASSET_PATHS = new Set(STATIC_ASSETS.map"),
  "The service worker must derive a strict path allowlist from the static app shell");
assert.ok(serviceWorkerSource.includes("if (!isStaticAsset && !isNavigation) return;"),
  "Non-static same-origin requests must not be cached by the service worker");
assert.ok(precachePaths.includes("/js/learning-insights.js"), "The study logic must be available offline");
for (const target of precachePaths) {
  const diskPath = target === "/" ? path.join(root, "index.html") : path.join(root, target.replace(/^\//, ""));
  assert.ok(fs.existsSync(diskPath), "PWA pre-cache references a missing file: " + target);
  assert.ok(!/^(?:https?:)?\/\//i.test(target), "PWA pre-cache must not include external resources");
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  assert.ok(html.includes('rel="manifest"'), relative(file) + " must link the PWA manifest");
  assert.ok(html.includes("pwa.js"), relative(file) + " must expose the PWA/offline status helper");
}
assert.ok(fs.readFileSync(path.join(root, "scripts", "serve-static.mjs"), "utf8")
  .includes('".webmanifest", "application/manifest+json; charset=utf-8"'),
  "The local/CI server must serve the manifest with an appropriate MIME type");

const disciplineMarkup = fs.readFileSync(path.join(root, "pages", "disciplinas.html"), "utf8");
assert.ok(disciplineMarkup.includes('onclick="closeModal()"'),
  "Closing a lesson modal must use the shared focus-restoring modal handler");
assert.ok(!disciplineMarkup.includes("document.querySelectorAll('.modal-backdrop').forEach(b=>b.remove())"),
  "Closing a lesson must not remove the entire modal stack directly");

const dashboardMarkup = fs.readFileSync(path.join(root, "pages", "aluno.html"), "utf8");
assert.ok(dashboardMarkup.includes("LearningInsights.recommendation(db)"),
  "The student dashboard must derive the next activity from learner progress");
assert.ok(!dashboardMarkup.includes("width:72%"),
  "The dashboard must not present an illustrative 72% as personal progress");
assert.ok(dashboardMarkup.includes("db.subjects.map((subject) => AlunoUI.progressCard"),
  "The student dashboard must show progress for every subject, not only the first eight");

learningEngine.Store.setSession({
  id: "insights-student",
  role: "aluno",
  name: "Insights Student",
  email: "insights@example.test"
});
const insightExercise = seed.exercises[0];
learningEngine.Progress.save(insightExercise.id, false);
const retryRecommendation = learningEngine.LearningInsights.recommendation(runtimeDatabase);
assert.equal(retryRecommendation.exercise.id, insightExercise.id,
  "The study recommendation must prioritize a pending activity already attempted incorrectly");
learningEngine.Progress.save(insightExercise.id, true);
const insightsAfterRetry = learningEngine.LearningInsights.summarize(runtimeDatabase);
assert.equal(insightsAfterRetry.xp, 10,
  "XP must be granted once per completed activity, not per answer attempt");
assert.ok(insightsAfterRetry.badges.some((badge) => badge.id === "comeback" && badge.earned),
  "Completing an activity after multiple attempts must unlock the learning-from-review badge");
assert.equal(insightsAfterRetry.completed, 1, "Progress summaries must count completed activities once");
assert.equal(learningEngine.LearningInsights.recommendation(runtimeDatabase).exercise.id,
  seed.exercises.find((item) => item.id !== insightExercise.id).id,
  "After completion, recommendation must advance to another unfinished activity");

console.log("Quality checks passed.");
console.log("JavaScript files checked: " + jsFiles.length);
console.log("HTML pages checked: " + htmlFiles.length);
console.log("Seed records checked: " + collections.reduce((count, key) => count + seed[key].length, 0));
console.log("Behavior checks passed: schema v1/v2 migrations, preservation of intentional deletions, dependent-record deletion, demo sign-up, profile isolation, blocked-storage fallback, 60 reviewed answer keys and answer retries, balanced trimester catalog, safe links, recommendations, XP and badges.");
console.log("Local references, demo data, trimester coverage, exercise/content relationships, answer-option integrity, official links, PWA manifest/cache assets, storage migration and material URLs are valid.");