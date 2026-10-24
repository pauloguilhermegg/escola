/* Derived learning insights: no separate score store, so retries cannot duplicate XP. */
const LearningInsights = {
  summarize(database) {
    const db = database && Array.isArray(database.exercises) ? database : Store.get();
    const exercises = Array.isArray(db.exercises) ? db.exercises : [];
    const progress = Progress.get();
    const completed = exercises.filter((exercise) => progress[exercise.id] && progress[exercise.id].done);
    const attempted = exercises.filter((exercise) => progress[exercise.id] && progress[exercise.id].attempted);
    const activeIds = new Set(exercises.map((exercise) => exercise.id));
    const attempts = Object.keys(progress).reduce((sum, id) => {
      if (!activeIds.has(id) || !progress[id]) return sum;
      return sum + Math.max(0, Number(progress[id].attempts) || 0);
    }, 0);
    const completedSubjects = new Set(completed.map((exercise) => exercise.subjectId));
    const terms = ExerciseCatalog.terms;
    const completedTerms = terms.filter((term) =>
      completed.some((exercise) => ExerciseCatalog.termOf(exercise, db) === term)
    );
    const badges = [
      { id: "first-step", icon: "🌱", title: "Primeiro passo", description: "Conclua uma atividade corretamente.", earned: completed.length >= 1 },
      { id: "practice-five", icon: "🎯", title: "Prática constante", description: "Conclua cinco atividades.", earned: completed.length >= 5 },
      { id: "comeback", icon: "🔁", title: "Aprender com a revisão", description: "Conclua uma questão depois de mais de uma tentativa.", earned: completed.some((exercise) => Number(progress[exercise.id].attempts) > 1) },
      { id: "curious", icon: "🧭", title: "Explorador dos trimestres", description: "Conclua atividades dos três trimestres.", earned: completedTerms.length === terms.length },
      { id: "discipline", icon: "📚", title: "Foco em uma disciplina", description: "Conclua todas as atividades demonstrativas de uma disciplina.", earned: (db.subjects || []).some((subject) => {
        const subjectExercises = exercises.filter((exercise) => exercise.subjectId === subject.id);
        return subjectExercises.length > 0 && subjectExercises.every((exercise) => progress[exercise.id] && progress[exercise.id].done);
      }) }
    ];

    return {
      total: exercises.length,
      attempted: attempted.length,
      completed: completed.length,
      remaining: Math.max(0, exercises.length - completed.length),
      attempts,
      percent: exercises.length ? Math.round((completed.length / exercises.length) * 100) : 0,
      xp: completed.length * 10,
      completedSubjects: completedSubjects.size,
      completedTerms,
      badges,
      earnedBadges: badges.filter((badge) => badge.earned).length
    };
  },

  recommendation(database) {
    const db = database && Array.isArray(database.exercises) ? database : Store.get();
    const exercises = Array.isArray(db.exercises) ? db.exercises : [];
    const progress = Progress.get();
    const pending = exercises.filter((exercise) => !(progress[exercise.id] && progress[exercise.id].done));
    if (!pending.length) return null;

    // Prioritize an unfinished question the learner already attempted. The newest
    // attempt wins; a stable catalog order breaks ties for predictable behavior.
    const needsReview = pending
      .filter((exercise) => progress[exercise.id] && progress[exercise.id].attempted)
      .sort((left, right) => {
        const leftProgress = progress[left.id] || {};
        const rightProgress = progress[right.id] || {};
        const attemptsDifference = (Number(rightProgress.attempts) || 0) - (Number(leftProgress.attempts) || 0);
        if (attemptsDifference) return attemptsDifference;
        return String(rightProgress.at || "").localeCompare(String(leftProgress.at || ""));
      })[0];

    if (needsReview) {
      return {
        exercise: needsReview,
        reason: "Você já tentou esta questão e ainda pode concluí-la. Releia a explicação e tente novamente.",
        kind: "review"
      };
    }

    return {
      exercise: pending[0],
      reason: "Esta é uma próxima atividade disponível. Resolva no seu ritmo e leia a explicação após responder.",
      kind: "next"
    };
  }
};
