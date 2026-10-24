/* Local storage adapter for the educational demo.
 * This is a browser-only prototype, not a security boundary or production database.
 */
const Store = {
  key: "ponteDoSaberDB",
  sessionKey: "ponteSession",
  memory: Object.create(null),

  clone(value) {
    return JSON.parse(JSON.stringify(value));
  },

  _read(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return Object.prototype.hasOwnProperty.call(this.memory, key) ? this.memory[key] : null;
    }
  },

  _write(key, value) {
    try {
      window.localStorage.setItem(key, value);
      delete this.memory[key];
      return true;
    } catch (error) {
      this.memory[key] = value;
      return false;
    }
  },

  _remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      // A memory fallback keeps the current page usable when browser storage is blocked.
    }
    delete this.memory[key];
  },

  _seed() {
    if (typeof SEED_DATA === "undefined") {
      return {
        users: [], subjects: [], contents: [], materials: [], exercises: [],
        announcements: [], opportunities: [], lightMaterials: []
      };
    }
    return this.clone(SEED_DATA);
  },

  _isDatabase(value) {
    return Boolean(value && typeof value === "object" && !Array.isArray(value) &&
      Array.isArray(value.users) && Array.isArray(value.subjects) &&
      Array.isArray(value.contents) && Array.isArray(value.exercises));
  },

  _normaliseDatabase(value) {
    const seed = this._seed();
    const storedVersion = value && Number.isInteger(Number(value.schemaVersion))
      ? Number(value.schemaVersion)
      : 0;
    const currentVersion = Number(seed.schemaVersion) || 3;
    const source = this._isDatabase(value) ? value : {};
    const result = Object.assign({}, seed, source);
    ["users", "subjects", "contents", "materials", "exercises", "announcements", "opportunities", "lightMaterials"]
      .forEach((key) => {
        if (!Array.isArray(result[key])) result[key] = Array.isArray(seed[key]) ? seed[key] : [];
      });

    // Version 2 adds the missing third-trimester starter lessons and exercises.
    // Migrate only once so intentional deletions made after migration remain deleted.
    if (storedVersion < 2) {
      const migratedContentIds = new Set([
        "c15", "c16", "c17", "c18", "c19",
        "c20", "c21", "c22", "c23", "c24"
      ]);
      const migratedExerciseIds = new Set([
        "e12", "e13", "e14", "e15", "e16",
        "e17", "e18", "e19", "e20", "e21"
      ]);
      const existingContentIds = new Set(result.contents.map((item) => item && item.id));
      seed.contents.forEach((item) => {
        if (migratedContentIds.has(item.id) && !existingContentIds.has(item.id)) {
          result.contents.push(this.clone(item));
        }
      });

      const existingExerciseIds = new Set(result.exercises.map((item) => item && item.id));
      seed.exercises.forEach((item) => {
        if (migratedExerciseIds.has(item.id) && !existingExerciseIds.has(item.id)) {
          result.exercises.push(this.clone(item));
        }
      });

      // The linked content is authoritative for the trimester, including for older
      // locally stored exercises that predate the explicit term field.
      const contentById = new Map(result.contents.map((item) => [item && item.id, item]));
      const bundledExercises = new Map(seed.exercises.map((item) => [item.id, item]));
      const allowedTerms = new Set(["1º trimestre", "2º trimestre", "3º trimestre"]);
      result.exercises = result.exercises.map((item) => {
        if (!item || typeof item !== "object") return item;
        const linkedContent = item.contentId ? contentById.get(item.contentId) : null;
        const bundled = bundledExercises.get(item.id);
        const resolvedTerm = linkedContent && allowedTerms.has(linkedContent.term)
          ? linkedContent.term
          : bundled && allowedTerms.has(bundled.term)
            ? bundled.term
            : allowedTerms.has(item.term) ? item.term : null;
        return resolvedTerm && item.term !== resolvedTerm
          ? Object.assign({}, item, { term: resolvedTerm })
          : item;
      });
    }

    // Version 3 balances the demonstration curriculum at two lessons and
    // activities per subject in each trimester. Add these seed records once,
    // without restoring them after a learner intentionally deletes them.
    if (storedVersion < 3) {
      const migratedContentIds = new Set([
        "c25", "c26", "c27", "c28", "c29", "c30", "c31", "c32", "c33",
        "c34", "c35", "c36", "c37", "c38", "c39", "c40", "c41", "c42", "c43"
      ]);
      const migratedExerciseIds = new Set([
        "e22", "e23", "e24", "e25", "e26", "e27", "e28", "e29", "e30",
        "e31", "e32", "e33", "e34", "e35", "e36", "e37", "e38", "e39", "e40"
      ]);
      const existingContentIds = new Set(result.contents.map((item) => item && item.id));
      seed.contents.forEach((item) => {
        if (migratedContentIds.has(item.id) && !existingContentIds.has(item.id)) {
          result.contents.push(this.clone(item));
        }
      });

      const existingExerciseIds = new Set(result.exercises.map((item) => item && item.id));
      seed.exercises.forEach((item) => {
        if (migratedExerciseIds.has(item.id) && !existingExerciseIds.has(item.id)) {
          result.exercises.push(this.clone(item));
        }
      });

      // Keep the linked lesson as the source of truth for every activity's term.
      const contentById = new Map(result.contents.map((item) => [item && item.id, item]));
      const allowedTerms = new Set(["1º trimestre", "2º trimestre", "3º trimestre"]);
      result.exercises = result.exercises.map((item) => {
        if (!item || typeof item !== "object") return item;
        const linkedContent = item.contentId ? contentById.get(item.contentId) : null;
        if (!linkedContent || !allowedTerms.has(linkedContent.term) || item.term === linkedContent.term) {
          return item;
        }
        return Object.assign({}, item, { term: linkedContent.term });
      });
    }

    result.schemaVersion = currentVersion;

    // Refresh bundled metadata for built-in opportunities while preserving custom entries.
    // Existing browsers may already have an older seed persisted in localStorage.
    if (Array.isArray(seed.opportunities) && Array.isArray(result.opportunities)) {
      const bundledByTitle = new Map(seed.opportunities.map((item) => [String(item.title || ""), item]));
      const seenTitles = new Set();
      result.opportunities = result.opportunities.map((item) => {
        const title = String(item && item.title || "");
        const bundled = bundledByTitle.get(title);
        if (bundled) {
          seenTitles.add(title);
          return Object.assign({}, item, bundled);
        }
        return item;
      });
      seed.opportunities.forEach((item) => {
        const title = String(item && item.title || "");
        if (title && !seenTitles.has(title)) {
          result.opportunities.push(this.clone(item));
        }
      });
    }

    return result;
  },

  init() {
    const raw = this._read(this.key);
    if (raw === null) {
      this._write(this.key, JSON.stringify(this._seed()));
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!this._isDatabase(parsed)) {
        this._write(this.key, JSON.stringify(this._seed()));
        return;
      }
      const normalised = this._normaliseDatabase(parsed);
      if (Number(parsed.schemaVersion || 0) < normalised.schemaVersion) {
        this._write(this.key, JSON.stringify(normalised));
      }
    } catch (error) {
      this._write(this.key, JSON.stringify(this._seed()));
    }
  },

  get() {
    const raw = this._read(this.key);
    if (raw === null) {
      const seed = this._seed();
      this._write(this.key, JSON.stringify(seed));
      return seed;
    }
    try {
      const parsed = JSON.parse(raw);
      const normalised = this._normaliseDatabase(parsed);
      if (Number(parsed && parsed.schemaVersion || 0) < normalised.schemaVersion) {
        this._write(this.key, JSON.stringify(normalised));
      }
      return normalised;
    } catch (error) {
      const seed = this._seed();
      this._write(this.key, JSON.stringify(seed));
      return seed;
    }
  },

  removeContentCascade(database, contentId) {
    if (!this._isDatabase(database) || typeof contentId !== "string" || !contentId) {
      return null;
    }
    const normalised = this._normaliseDatabase(database);
    if (!normalised.contents.some((item) => item.id === contentId)) return null;

    const next = this.clone(normalised);
    const removedMaterials = (next.materials || []).filter((item) => item.contentId === contentId).length;
    const removedExercises = next.exercises.filter((item) => item.contentId === contentId).length;
    next.contents = next.contents.filter((item) => item.id !== contentId);
    next.materials = (next.materials || []).filter((item) => item.contentId !== contentId);
    next.exercises = next.exercises.filter((item) => item.contentId !== contentId);

    return {
      database: next,
      removedMaterials,
      removedExercises
    };
  },

  set(database) {
    if (!this._isDatabase(database)) return false;
    try {
      const normalised = this._normaliseDatabase(database);
      const serialised = JSON.stringify(normalised);
      return this._write(this.key, serialised);
    } catch (error) {
      return false;
    }
  },

  reset() {
    const saved = this._write(this.key, JSON.stringify(this._seed()));
    this.clearLearningState();
    return saved;
  },

  session() {
    const raw = this._read(this.sessionKey);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw);
      const validRole = value && ["aluno", "professor", "admin"].includes(value.role);
      if (!value || typeof value.id !== "string" || !validRole) {
        this.logout();
        return null;
      }
      return {
        id: value.id,
        name: typeof value.name === "string" ? value.name : "",
        email: typeof value.email === "string" ? value.email : "",
        role: value.role
      };
    } catch (error) {
      this.logout();
      return null;
    }
  },

  setSession(user) {
    if (!user || typeof user.id !== "string" || !["aluno", "professor", "admin"].includes(user.role)) {
      return false;
    }
    const session = {
      id: user.id,
      name: String(user.name || ""),
      email: String(user.email || ""),
      role: user.role
    };
    return this._write(this.sessionKey, JSON.stringify(session));
  },

  logout() {
    this._remove(this.sessionKey);
  },

  userDataKey(name) {
    const session = this.session();
    const userId = session && session.id ? session.id : "guest";
    return String(name) + ":v2:" + encodeURIComponent(userId);
  },

  readUserData(name, fallback) {
    const raw = this._read(this.userDataKey(name));
    if (raw === null) return this.clone(fallback);
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return this.clone(fallback);
      if (fallback && typeof fallback === "object" && !Array.isArray(fallback) &&
          (!parsed || typeof parsed !== "object" || Array.isArray(parsed))) return this.clone(fallback);
      return parsed;
    } catch (error) {
      return this.clone(fallback);
    }
  },

  writeUserData(name, value) {
    try {
      return this._write(this.userDataKey(name), JSON.stringify(value));
    } catch (error) {
      return false;
    }
  },

  clearUserData(name) {
    this._remove(this.userDataKey(name));
  },

  clearLearningState() {
    const prefixes = ["ponteProgress:", "ponteFavorites:"];
    try {
      const keys = [];
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key && (prefixes.some((prefix) => key.startsWith(prefix)) ||
            key === "ponteProgress" || key === "ponteFavorites")) {
          keys.push(key);
        }
      }
      keys.forEach((key) => this._remove(key));
    } catch (error) {
      // If storage is unavailable, clear every matching memory fallback key instead.
    }
    Object.keys(this.memory).forEach((key) => {
      if (prefixes.some((prefix) => key.startsWith(prefix)) ||
          key === "ponteProgress" || key === "ponteFavorites") {
        delete this.memory[key];
      }
    });
  }
};

Store.init();