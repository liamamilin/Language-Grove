(() => {
  const coverage = window.LG_SCOPE_COVERAGE;
  const items = Array.isArray(coverage?.items) ? coverage.items : [];
  const questionScopes = {};
  for (const item of items) {
    for (const questionId of item.questions || []) {
      if (!questionScopes[questionId]) questionScopes[questionId] = [];
      questionScopes[questionId].push(item.id);
    }
  }

  function classify(stat) {
    if (!stat || !stat.attempts) return "not_assessed";
    const accuracy = stat.correct / stat.attempts;
    if (stat.lastResult === "wrong") return "needs_review";
    if (stat.attempts >= 3 && stat.consecutiveCorrect >= 2 && accuracy >= 0.8) return "secure";
    if (stat.attempts >= 2 && accuracy >= 0.65) return "developing";
    return "observed";
  }

  function recordAnswer(stats, questionId, correct, source, timestamp = Date.now()) {
    const ids = questionScopes[questionId] || [];
    for (const scopeId of ids) {
      const previous = stats[scopeId] || {
        attempts: 0, correct: 0, incorrect: 0, consecutiveCorrect: 0,
        lastResult: null, lastAt: null, lastSource: null
      };
      previous.attempts += 1;
      if (correct) {
        previous.correct += 1;
        previous.consecutiveCorrect += 1;
        previous.lastResult = "correct";
      } else {
        previous.incorrect += 1;
        previous.consecutiveCorrect = 0;
        previous.lastResult = "wrong";
      }
      previous.lastAt = timestamp;
      previous.lastSource = source;
      stats[scopeId] = previous;
    }
    return ids;
  }

  function buildReport(stats = {}) {
    const reportItems = items.map(item => {
      const stat = stats[item.id] || null;
      const status = classify(stat);
      return {
        id: item.id,
        area: item.area,
        scope: item.scope,
        questionCount: (item.questions || []).length,
        attempts: stat?.attempts || 0,
        correct: stat?.correct || 0,
        incorrect: stat?.incorrect || 0,
        accuracy: stat?.attempts ? stat.correct / stat.attempts : null,
        lastAt: stat?.lastAt || null,
        status
      };
    });
    const assessable = reportItems.filter(item => item.questionCount > 0);
    const observed = assessable.filter(item => item.attempts > 0);
    return {
      items: reportItems,
      summary: {
        totalScopeItems: reportItems.length,
        assessableCount: assessable.length,
        notAssessableCount: reportItems.length - assessable.length,
        observedCount: observed.length,
        notAssessedCount: assessable.length - observed.length,
        secureCount: observed.filter(item => item.status === "secure").length,
        developingCount: observed.filter(item => item.status === "developing").length,
        needsReviewCount: observed.filter(item => item.status === "needs_review").length,
        observedOnlyCount: observed.filter(item => item.status === "observed").length
      }
    };
  }

  function summarizeAttempt(questions, answers) {
    const grouped = {};
    questions.forEach((question, index) => {
      const ids = questionScopes[question.id] || [];
      for (const scopeId of ids) {
        if (!grouped[scopeId]) grouped[scopeId] = { scopeId, total: 0, correct: 0 };
        grouped[scopeId].total += 1;
        if (answers[index] === question.answer) grouped[scopeId].correct += 1;
      }
    });
    return Object.values(grouped);
  }

  function scopeIdsForQuestion(questionId) {
    return (questionScopes[questionId] || []).slice();
  }

  window.LG_ASSESSMENT_ENGINE = {
    version: 1,
    scopeIdsForQuestion,
    recordAnswer,
    buildReport,
    summarizeAttempt
  };
})();