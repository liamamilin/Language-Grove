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
    if (stat.distinctQuestionCount >= 3 && stat.consecutiveUniqueCorrect >= 2 && stat.evidenceAccuracy >= 0.8) return "secure";
    if (stat.distinctQuestionCount >= 2 && stat.evidenceAccuracy >= 0.65) return "developing";
    return "observed";
  }

  function recordAnswer(stats, questionId, correct, source, timestamp = Date.now()) {
    const ids = questionScopes[questionId] || [];
    for (const scopeId of ids) {
      const previous = stats[scopeId] || {
        attempts: 0, correct: 0, incorrect: 0, consecutiveCorrect: 0,
        questionEvidence: {}, distinctQuestionCount: 0, evidenceCorrectCount: 0,
        evidenceAccuracy: 0, consecutiveUniqueCorrect: 0, lastEvidenceQuestionId: null,
        lastResult: null, lastAt: null, lastSource: null
      };
      previous.questionEvidence = previous.questionEvidence || {};
      previous.distinctQuestionCount = previous.distinctQuestionCount || Object.keys(previous.questionEvidence).length;
      previous.evidenceCorrectCount = previous.evidenceCorrectCount || Object.values(previous.questionEvidence).filter(item => item.correct).length;
      previous.evidenceAccuracy = previous.distinctQuestionCount ? previous.evidenceCorrectCount / previous.distinctQuestionCount : 0;
      previous.consecutiveUniqueCorrect = previous.consecutiveUniqueCorrect || 0;
      const isNewQuestion = !Object.prototype.hasOwnProperty.call(previous.questionEvidence, questionId);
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
      if (isNewQuestion) previous.distinctQuestionCount += 1;
      previous.questionEvidence[questionId] = {correct: Boolean(correct), lastAt: timestamp};
      previous.evidenceCorrectCount = Object.values(previous.questionEvidence).filter(item => item.correct).length;
      previous.evidenceAccuracy = previous.distinctQuestionCount ? previous.evidenceCorrectCount / previous.distinctQuestionCount : 0;
      if (previous.lastEvidenceQuestionId !== questionId) {
        previous.consecutiveUniqueCorrect = correct ? previous.consecutiveUniqueCorrect + 1 : 0;
        previous.lastEvidenceQuestionId = questionId;
      } else if (!correct) {
        previous.consecutiveUniqueCorrect = 0;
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
        distinctQuestionCount: stat?.distinctQuestionCount || 0,
        evidenceAccuracy: stat?.distinctQuestionCount ? stat.evidenceAccuracy : null,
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

  function buildQuestionPool(scopeIds, checkpoints, formalBank = null, sourceIds = null) {
    const selectedScopes = new Set(scopeIds || []);
    const allowedSources = sourceIds ? new Set(sourceIds) : null;
    const pool = [];
    const sources = [
      ...(allowedSources ? [] : Object.entries(checkpoints || {}).map(([unitId, questions]) => ({unitId, questions}))),
      ...Object.entries(formalBank?.weeklyQuizzes || {}).filter(([quizId]) => !allowedSources || allowedSources.has(quizId)).map(([quizId, questions]) => ({unitId: quizId, questions})),
      ...Object.entries(formalBank?.biweeklyTests || {}).filter(([testId]) => !allowedSources || allowedSources.has(testId)).map(([testId, questions]) => ({unitId: testId, questions}))
    ];
    for (const source of sources) {
      for (const question of source.questions || []) {
        const linked = questionScopes[question.id] || [];
        const matched = linked.filter(id => selectedScopes.has(id));
        if (matched.length) pool.push({...question, unitId: question.unitId || source.unitId, format: question.format || (Array.isArray(question.options) ? "multiple_choice" : "short_answer"), scopeIds: linked.slice(), matchedScopeIds: matched});
      }
    }
    return [...new Map(pool.map(question => [question.id, question])).values()];
  }

  function stableHash(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function assembleAssessment(scopeIds, checkpoints, targetCount, seed = "language-grove", requiredFormats = [], formalBank = null, sourceIds = null) {
    const pool = buildQuestionPool(scopeIds, checkpoints, formalBank, sourceIds);
    const buckets = (scopeIds || []).map(scopeId => pool
      .filter(question => question.matchedScopeIds.includes(scopeId))
      .sort((a,b) => stableHash(seed + a.id) - stableHash(seed + b.id)));
    const chosen = [];
    const seen = new Set();
    const required = [...new Set(requiredFormats || [])];
    for (const format of required) {
      const candidate = pool.filter(question => question.format === format)
        .sort((a,b) => stableHash(seed + a.id) - stableHash(seed + b.id))[0];
      if (candidate && !seen.has(candidate.id) && chosen.length < targetCount) {
        chosen.push(candidate);
        seen.add(candidate.id);
      }
    }
    while (chosen.length < targetCount) {
      let added = false;
      for (const bucket of buckets) {
        const candidate = bucket.find(question => !seen.has(question.id));
        if (candidate) {
          chosen.push(candidate);
          seen.add(candidate.id);
          added = true;
          if (chosen.length >= targetCount) break;
        }
      }
      if (!added) break;
    }
    const missingFormats = required.filter(format => !pool.some(question => question.format === format));
    return {
      questions: chosen,
      poolSize: pool.length,
      selectedCount: chosen.length,
      requestedCount: targetCount,
      requiredFormats: required,
      missingFormats,
      ready: chosen.length >= targetCount && missingFormats.length === 0,
      missingCount: Math.max(0, targetCount - chosen.length),
      scopeIds: (scopeIds || []).slice()
    };
  }

  function getProgramReadiness(program, checkpoints, formalBank = null) {
    const weekly = (program?.weeklyQuizzes || []).map(item => {
      const assembly = assembleAssessment(item.scopeIds, checkpoints, item.questionTarget, item.id, item.requiredFormats, formalBank, [item.id]);
      return {...item, poolSize: assembly.poolSize, assembledCount: assembly.selectedCount, ready: assembly.ready, missingCount: assembly.missingCount, missingFormats: assembly.missingFormats};
    });
    const tests = (program?.biweeklyTests || []).map(item => {
      const assembly = assembleAssessment(item.scopeIds, checkpoints, item.questionTarget, item.id, item.requiredFormats, formalBank, [item.id]);
      return {...item, poolSize: assembly.poolSize, assembledCount: assembly.selectedCount, ready: assembly.ready, missingCount: assembly.missingCount, missingFormats: assembly.missingFormats};
    });
    return {
      weekly,
      tests,
      weeklyReadyCount: weekly.filter(item => item.ready).length,
      testReadyCount: tests.filter(item => item.ready).length
    };
  }

  window.LG_ASSESSMENT_ENGINE = {
    version: 1,
    scopeIdsForQuestion,
    recordAnswer,
    buildReport,
    summarizeAttempt,
    buildQuestionPool,
    assembleAssessment,
    getProgramReadiness
  };
})();