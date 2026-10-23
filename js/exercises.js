/* Learning state is separated by demo profile to avoid mixing progress on shared devices. */
const Progress = {
  key: "ponteProgress",

  get() {
    const value = Store.readUserData(this.key, {});
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  },

  save(exerciseId, isCorrect) {
    const progress = this.get();
    const previous = progress[exerciseId] || {};
    if (previous.done) return true;

    progress[exerciseId] = {
      done: Boolean(isCorrect),
      correct: Boolean(isCorrect),
      attempted: true,
      attempts: Math.max(0, Number(previous.attempts) || 0) + 1,
      at: new Date().toISOString()
    };
    return Store.writeUserData(this.key, progress);
  },

  clear(exerciseId) {
    const progress = this.get();
    delete progress[exerciseId];
    return Store.writeUserData(this.key, progress);
  },

  reset() {
    Store.clearUserData(this.key);
  },

  total(db) {
    const database = db && Array.isArray(db.exercises) ? db : Store.get();
    const activeIds = new Set((database.exercises || []).map((exercise) => exercise.id));
    const progress = this.get();
    return Object.keys(progress).filter((id) => activeIds.has(id) && progress[id] && progress[id].done).length;
  },

  pct(totalExercises) {
    const total = Number(totalExercises) || 0;
    return total > 0 ? Math.round((this.total() / total) * 100) : 0;
  },

  forSubject(db, subjectId) {
    const exercises = (db.exercises || []).filter((exercise) => exercise.subjectId === subjectId);
    if (!exercises.length) return { done: 0, total: 0, pct: 0 };
    const progress = this.get();
    const done = exercises.filter((exercise) => progress[exercise.id] && progress[exercise.id].done).length;
    return { done: done, total: exercises.length, pct: Math.round((done / exercises.length) * 100) };
  }
};

const Favorites = {
  key: "ponteFavorites",

  get() {
    const value = Store.readUserData(this.key, []);
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  },

  toggle(contentId) {
    const id = String(contentId || "");
    if (!id) return "removido";
    const current = this.get();
    const alreadySaved = current.includes(id);
    const next = alreadySaved ? current.filter((value) => value !== id) : current.concat(id);
    Store.writeUserData(this.key, next);
    return alreadySaved ? "removido" : "salvo";
  },

  has(contentId) {
    return this.get().includes(String(contentId || ""));
  },

  reset() {
    Store.clearUserData(this.key);
  }
};

const Answer = {
  submit(exerciseId, selectedIndex) {
    const db = Store.get();
    const exercise = db.exercises.find((item) => item.id === exerciseId);
    const selected = Number(selectedIndex);

    if (!exercise || !Array.isArray(exercise.options) ||
        !Number.isInteger(selected) || selected < 0 || selected >= exercise.options.length) {
      return { ok: false, error: "Não foi possível validar essa resposta. Atualize a página e tente novamente." };
    }

    const current = Progress.get()[exerciseId];
    if (current && current.done) {
      return { ok: Boolean(current.correct), alreadyCompleted: true, explanation: exercise.explanation || "" };
    }

    const correctIndex = Number(exercise.answer);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= exercise.options.length) {
      return { ok: false, error: "Esta questão está configurada incorretamente no protótipo." };
    }

    const ok = selected === correctIndex;
    const persisted = Progress.save(exerciseId, ok);
    return {
      ok: ok,
      explanation: String(exercise.explanation || ""),
      persistenceWarning: !persisted
    };
  }
};