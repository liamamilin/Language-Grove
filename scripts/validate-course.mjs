import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const context = { window: {} };
vm.runInNewContext(read("curriculum.js"), context, { filename: "curriculum.js" });
vm.runInNewContext(read("assessments.js"), context, { filename: "assessments.js" });
vm.runInNewContext(read("scope-coverage.js"), context, { filename: "scope-coverage.js" });
vm.runInNewContext(read("assessment-program.js"), context, { filename: "assessment-program.js" });
vm.runInNewContext(read("formal-assessments.js"), context, { filename: "formal-assessments.js" });
vm.runInNewContext(read("assessment-engine.js"), context, { filename: "assessment-engine.js" });
const course = context.window.LG_COURSE;
const assessments = context.window.LG_ASSESSMENTS;
const scopeCoverage = context.window.LG_SCOPE_COVERAGE;
const assessmentEngine = context.window.LG_ASSESSMENT_ENGINE;
const assessmentProgram = context.window.LG_ASSESSMENT_PROGRAM;
const formalAssessments = context.window.LG_FORMAL_ASSESSMENTS;
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const checkWritingQuestion = (question) => {
  check(typeof question.sourceMaterial === "string" && question.sourceMaterial.length > 0, question.id + " writing task needs supplied source material or a clear task context");
  check(Number.isInteger(question.minWords) && question.minWords >= 30, question.id + " writing task needs a meaningful minimum word count");
  const criteria = question.rubric?.criteria;
  check(Array.isArray(criteria) && criteria.length === 4, question.id + " writing task needs four analytic rubric criteria");
  const criterionIds = (criteria || []).map(item => item.id);
  check(criterionIds.every(id => typeof id === "string" && id.length > 0) && new Set(criterionIds).size === criterionIds.length, question.id + " rubric criteria need unique IDs");
  for (const criterion of criteria || []) {
    check(Boolean(criterion.title && criterion.description), question.id + " rubric criterion is missing its title or description");
    check(Array.isArray(criterion.levels) && criterion.levels.length === 5 && criterion.levels.every(level => typeof level === "string" && level.length > 0), question.id + " rubric criterion must define five anchored score levels");
  }
};
const checkDiagramQuestion = (question) => {
  const slots = question.diagram?.slots;
  const keys = Array.isArray(slots) ? slots.map(slot => slot?.key) : [];
  const answers = question.diagramAnswer || {};
  check(Boolean(question.diagram?.sentence) && Array.isArray(slots) && slots.length >= 3, question.id + " needs a sentence and at least three diagram slots");
  check(keys.every(key => typeof key === "string" && key.length > 0) && new Set(keys).size === keys.length, question.id + " diagram slots need unique non-empty keys");
  check(Object.keys(answers).length === keys.length && keys.every(key => typeof answers[key] === "string" && answers[key].length > 0), question.id + " needs one accepted answer for every diagram slot");
};

check(course && Array.isArray(course.units), "LG_COURSE.units must be an array");
check(Array.isArray(course.scope) && course.scope.length > 0, "Course scope audit must not be empty");

const ids = course.units.map((unit) => unit.id);
check(new Set(ids).size === ids.length, "Unit IDs must be unique");
check(course.units.length >= 12, "Expected the complete course path map (at least 12 paths)");


check(assessments && assessments.version === 1 && assessments.checkpoints, "Assessment bank must expose version 1 checkpoints");
const assessmentIds = new Set();
let assessmentQuestionCount = 0;
for (const unit of course.units.filter((item) => item.status === "active")) {
  const questions = assessments?.checkpoints?.[unit.id];
  check(Array.isArray(questions) && questions.length >= 3, "Active path " + unit.id + " needs at least three checkpoint questions");
  for (const [index, question] of (questions || []).entries()) {
    assessmentQuestionCount++;
    check(Boolean(question.id && question.prompt && question.explanation), unit.id + " checkpoint " + (index + 1) + " is missing required content");
    check(!assessmentIds.has(question.id), "Duplicate assessment question ID: " + question.id);
    assessmentIds.add(question.id);
    check(Array.isArray(question.options) && question.options.length >= 2, question.id + " needs at least two options");
    check(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < (question.options || []).length, question.id + " has an invalid answer index");
    check(Number.isInteger(question.lessonIndex) && question.lessonIndex >= 0 && question.lessonIndex < (unit.lessons || []).length, question.id + " points to an invalid lesson index");
  }
}
for (const unitId of Object.keys(assessments?.checkpoints || {})) {
  check(course.units.some((unit) => unit.id === unitId && unit.status === "active"), "Assessment bank references unknown or inactive path: " + unitId);
}

check(scopeCoverage && scopeCoverage.version === 1 && Array.isArray(scopeCoverage.items), "Scope coverage matrix must expose version 1 items");
check(assessmentEngine && assessmentEngine.version === 1, "Assessment engine must expose version 1");
check(assessmentProgram && assessmentProgram.version === 1, "Assessment program must expose version 1");
check(assessmentProgram.weeklyQuizzes.length === 37, "Assessment program must define exactly 37 weekly quizzes");
check(assessmentProgram.biweeklyTests.length === 14, "Assessment program must define exactly 14 biweekly tests");
const programIds = new Set();
for (const item of [...assessmentProgram.weeklyQuizzes, ...assessmentProgram.biweeklyTests]) {
  check(Boolean(item.id && item.title && item.scopeIds.length && Number.isInteger(item.questionTarget)), "Assessment plan item is missing required metadata: " + (item.id || "(unknown)"));
  check(Array.isArray(item.requiredFormats) && item.requiredFormats.includes("multiple_choice") && item.requiredFormats.length >= 2, item.id + " must require multiple response formats including multiple choice");
  for (const format of item.requiredFormats || []) check(["multiple_choice","short_answer","editing","diagramming","writing"].includes(format), item.id + " uses unsupported response format " + format);
  check(!programIds.has(item.id), "Duplicate assessment plan ID: " + item.id);
  programIds.add(item.id);
  for (const scopeId of item.scopeIds) check(scopeCoverage.items.some(scope => scope.id === scopeId), item.id + " references unknown scope item " + scopeId);
}
check(formalAssessments && formalAssessments.version === 1 && formalAssessments.weeklyQuizzes && formalAssessments.biweeklyTests, "Formal assessment bank must expose weekly and cumulative item banks");
const formalQuestionIds = new Set();
let formalQuestionCount = 0;
for (const [quizId, questions] of Object.entries(formalAssessments.weeklyQuizzes || {})) {
  const planItem = assessmentProgram.weeklyQuizzes.find(item => item.id === quizId);
  check(Boolean(planItem), "Formal bank references an unknown weekly quiz: " + quizId);
  check(Array.isArray(questions) && questions.length >= (planItem?.questionTarget || 1), quizId + " needs enough independently authored items");
  for (const [index, question] of (questions || []).entries()) {
    formalQuestionCount++;
    check(Boolean(question.id && question.prompt && question.explanation && question.unitId), quizId + " question " + (index + 1) + " is missing required content");
    check(!assessmentIds.has(question.id), "Duplicate question ID across checkpoint and formal banks: " + question.id);
    assessmentIds.add(question.id);
    formalQuestionIds.add(question.id);
    check(["multiple_choice","short_answer","editing","diagramming","writing"].includes(question.format), question.id + " uses an unsupported formal response format");
    const unit = course.units.find(item => item.id === question.unitId && item.status === "active");
    check(Boolean(unit), question.id + " references an unknown or inactive learning path");
    if (unit) check(Number.isInteger(question.lessonIndex) && question.lessonIndex >= 0 && question.lessonIndex < unit.lessons.length, question.id + " points to an invalid lesson index");
    if (question.format === "multiple_choice") {
      check(Array.isArray(question.options) && question.options.length >= 2, question.id + " needs at least two options");
      check(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < (question.options || []).length, question.id + " has an invalid answer index");
    } else if (question.format === "diagramming") {
      checkDiagramQuestion(question);
    } else if (question.format === "writing") {
      checkWritingQuestion(question);
    } else {
      check(Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length > 0, question.id + " needs at least one accepted response");
    }
  }
}
for (const [testId, questions] of Object.entries(formalAssessments.biweeklyTests || {})) {
  const planItem = assessmentProgram.biweeklyTests.find(item => item.id === testId);
  check(Boolean(planItem), "Formal bank references an unknown cumulative test: " + testId);
  check(Array.isArray(questions) && questions.length >= (planItem?.questionTarget || 1), testId + " needs enough independently authored test items");
  for (const [index, question] of (questions || []).entries()) {
    formalQuestionCount++;
    check(Boolean(question.id && question.prompt && question.explanation && question.unitId), testId + " question " + (index + 1) + " is missing required content");
    check(!assessmentIds.has(question.id), "Duplicate question ID across checkpoint, weekly, and cumulative banks: " + question.id);
    assessmentIds.add(question.id);
    formalQuestionIds.add(question.id);
    check(["multiple_choice","short_answer","editing","diagramming","writing"].includes(question.format), question.id + " uses an unsupported cumulative response format");
    const unit = course.units.find(item => item.id === question.unitId && item.status === "active");
    check(Boolean(unit), question.id + " references an unknown or inactive learning path");
    if (unit) check(Number.isInteger(question.lessonIndex) && question.lessonIndex >= 0 && question.lessonIndex < unit.lessons.length, question.id + " points to an invalid lesson index");
    if (question.format === "multiple_choice") {
      check(Array.isArray(question.options) && question.options.length >= 2, question.id + " needs at least two options");
      check(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < (question.options || []).length, question.id + " has an invalid answer index");
    } else if (question.format === "diagramming") {
      checkDiagramQuestion(question);
    } else if (question.format === "writing") {
      checkWritingQuestion(question);
    } else {
      check(Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length > 0, question.id + " needs at least one accepted response");
    }
  }
}
check(Object.keys(formalAssessments.weeklyQuizzes).length === 37, "All thirty-seven weekly quiz banks must be independently authored");
check(Object.keys(formalAssessments.biweeklyTests).length === 14, "All fourteen cumulative test banks must be independently authored");
for (const week of [22, 23, 24, 25, 26, 27]) {
  const quizId = "weekly-" + String(week).padStart(2, "0");
  const questions = formalAssessments.weeklyQuizzes[quizId] || [];
  check(questions.length === 8, quizId + " must contain exactly eight independent questions");
  check(questions.filter(question => question.format === "multiple_choice").length === 4 && questions.filter(question => question.format === "short_answer").length === 4, quizId + " must contain four multiple-choice and four short-answer questions");
  const assembledWeek = assessmentEngine.assembleAssessment(assessmentProgram.weeklyQuizzes[week - 1].scopeIds, {}, 8, quizId, assessmentProgram.weeklyQuizzes[week - 1].requiredFormats, formalAssessments, [quizId]);
  check(assembledWeek.ready && assembledWeek.questions.length === 8, quizId + " must assemble all eight authored weekly items");
  check(assembledWeek.questions.filter(question => question.format === "multiple_choice").length === 4 && assembledWeek.questions.filter(question => question.format === "short_answer").length === 4, quizId + " assembled form must preserve the four/four format balance");
  check(assembledWeek.questions.every(question => questions.some(item => item.id === question.id)), quizId + " must not substitute diagnostic or other assessment questions");
}
for (const week of [25, 26, 27, 28, 29, 30]) {
  const quizId = "weekly-" + String(week).padStart(2, "0");
  const questions = formalAssessments.weeklyQuizzes[quizId] || [];
  check(questions.length === 8, quizId + " must contain exactly eight independent questions");
  check(questions.filter(question => question.format === "multiple_choice").length === 4 && questions.filter(question => question.format === "short_answer").length === 4, quizId + " must contain four multiple-choice and four short-answer questions");
  const plan = assessmentProgram.weeklyQuizzes[week - 1];
  const assembled = assessmentEngine.assembleAssessment(plan.scopeIds, {}, plan.questionTarget, quizId, plan.requiredFormats, formalAssessments, [quizId]);
  check(assembled.ready && assembled.questions.length === 8, quizId + " must assemble all eight authored weekly items");
  check(assembled.questions.filter(question => question.format === "multiple_choice").length === 4 && assembled.questions.filter(question => question.format === "short_answer").length === 4, quizId + " assembled form must preserve the four/four format balance");
  check(assembled.questions.every(question => questions.some(item => item.id === question.id)), quizId + " must not substitute diagnostic or other assessment questions");
}
for (const week of [31, 32, 33]) {
  const quizId = "weekly-" + String(week).padStart(2, "0");
  const questions = formalAssessments.weeklyQuizzes[quizId] || [];
  check(questions.length === 8, quizId + " must contain exactly eight independent questions");
  check(questions.filter(question => question.format === "multiple_choice").length === 4 && questions.filter(question => question.format === "editing").length === 4, quizId + " must contain four multiple-choice and four editing questions");
  const plan = assessmentProgram.weeklyQuizzes[week - 1];
  const assembled = assessmentEngine.assembleAssessment(plan.scopeIds, {}, plan.questionTarget, quizId, plan.requiredFormats, formalAssessments, [quizId]);
  check(assembled.ready && assembled.questions.length === 8, quizId + " must assemble all eight authored items");
  check(assembled.questions.filter(question => question.format === "multiple_choice").length === 4 && assembled.questions.filter(question => question.format === "editing").length === 4, quizId + " assembled form must preserve the four/four format balance");
  check(assembled.questions.every(question => questions.some(item => item.id === question.id)), quizId + " must not substitute diagnostic or other assessment questions");
}

for (const week of [34, 35, 36]) {
  const quizId = "weekly-" + String(week).padStart(2, "0");
  const questions = formalAssessments.weeklyQuizzes[quizId] || [];
  check(questions.length === 8, quizId + " must contain exactly eight independent questions");
  check(questions.filter(question => question.format === "multiple_choice").length === 4 && questions.filter(question => question.format === "short_answer").length === 4, quizId + " must contain four multiple-choice and four short-answer questions");
  const plan = assessmentProgram.weeklyQuizzes[week - 1];
  const assembled = assessmentEngine.assembleAssessment(plan.scopeIds, {}, plan.questionTarget, quizId, plan.requiredFormats, formalAssessments, [quizId]);
  check(assembled.ready && assembled.questions.length === 8, quizId + " must assemble all eight authored items");
  check(assembled.questions.filter(question => question.format === "multiple_choice").length === 4 && assembled.questions.filter(question => question.format === "short_answer").length === 4, quizId + " assembled form must preserve the four/four format balance");
  check(assembled.questions.every(question => questions.some(item => item.id === question.id)), quizId + " must not substitute diagnostic or other assessment questions");
}

const eighthTestItems = formalAssessments.biweeklyTests["test-08"] || [];
check(eighthTestItems.length === 15, "Test 08 must contain fifteen independent questions");
check(eighthTestItems.filter(question => question.format === "multiple_choice").length === 5 && eighthTestItems.filter(question => question.format === "short_answer").length === 5 && eighthTestItems.filter(question => question.format === "editing").length === 5, "Test 08 must contain five multiple-choice, five short-answer, and five editing questions");
const eighthTestPlanForAssembly = assessmentProgram.biweeklyTests[7];
const eighthTestAssembly = assessmentEngine.assembleAssessment(eighthTestPlanForAssembly.scopeIds, {}, eighthTestPlanForAssembly.questionTarget, "test-08", eighthTestPlanForAssembly.requiredFormats, formalAssessments, ["test-08"]);
check(eighthTestAssembly.ready && eighthTestAssembly.questions.length === 15, "Test 08 must assemble all fifteen authored items");
check(eighthTestAssembly.questions.filter(question => question.format === "multiple_choice").length === 5 && eighthTestAssembly.questions.filter(question => question.format === "short_answer").length === 5 && eighthTestAssembly.questions.filter(question => question.format === "editing").length === 5, "Test 08 assembled form must preserve the five/five/five format balance");
check(eighthTestAssembly.questions.every(question => eighthTestItems.some(item => item.id === question.id)), "Test 08 must not substitute diagnostic or other assessment questions");

const ninthTestItems = formalAssessments.biweeklyTests["test-09"] || [];
check(ninthTestItems.length === 15, "Test 09 must contain fifteen independent questions");
check(ninthTestItems.filter(question => question.format === "multiple_choice").length === 5 && ninthTestItems.filter(question => question.format === "short_answer").length === 5 && ninthTestItems.filter(question => question.format === "editing").length === 5, "Test 09 must contain five multiple-choice, five short-answer, and five editing questions");
const ninthTestPlanForAssembly = assessmentProgram.biweeklyTests[8];
const ninthTestAssembly = assessmentEngine.assembleAssessment(ninthTestPlanForAssembly.scopeIds, {}, ninthTestPlanForAssembly.questionTarget, "test-09", ninthTestPlanForAssembly.requiredFormats, formalAssessments, ["test-09"]);
check(ninthTestAssembly.ready && ninthTestAssembly.questions.length === 15, "Test 09 must assemble all fifteen authored items");
check(ninthTestAssembly.questions.filter(question => question.format === "multiple_choice").length === 5 && ninthTestAssembly.questions.filter(question => question.format === "short_answer").length === 5 && ninthTestAssembly.questions.filter(question => question.format === "editing").length === 5, "Test 09 assembled form must preserve the five/five/five format balance");
check(ninthTestAssembly.questions.every(question => ninthTestItems.some(item => item.id === question.id)), "Test 09 must not substitute diagnostic or other assessment questions");

const tenthTestItems = formalAssessments.biweeklyTests["test-10"] || [];
check(tenthTestItems.length === 15, "Test 10 must contain fifteen independent questions");
check(tenthTestItems.filter(question => question.format === "multiple_choice").length === 5 && tenthTestItems.filter(question => question.format === "short_answer").length === 5 && tenthTestItems.filter(question => question.format === "editing").length === 5, "Test 10 must contain five multiple-choice, five short-answer, and five editing questions");
const tenthTestPlanForAssembly = assessmentProgram.biweeklyTests[9];
const tenthTestAssembly = assessmentEngine.assembleAssessment(tenthTestPlanForAssembly.scopeIds, {}, tenthTestPlanForAssembly.questionTarget, "test-10", tenthTestPlanForAssembly.requiredFormats, formalAssessments, ["test-10"]);
check(tenthTestAssembly.ready && tenthTestAssembly.questions.length === 15, "Test 10 must assemble all fifteen authored items");
check(tenthTestAssembly.questions.filter(question => question.format === "multiple_choice").length === 5 && tenthTestAssembly.questions.filter(question => question.format === "short_answer").length === 5 && tenthTestAssembly.questions.filter(question => question.format === "editing").length === 5, "Test 10 assembled form must preserve the five/five/five format balance");
check(tenthTestAssembly.questions.every(question => tenthTestItems.some(item => item.id === question.id)), "Test 10 must not substitute diagnostic or other assessment questions");

const eleventhTestItems = formalAssessments.biweeklyTests["test-11"] || [];
check(eleventhTestItems.length === 15, "Test 11 must contain fifteen independent questions");
check(eleventhTestItems.filter(question => question.format === "multiple_choice").length === 5 && eleventhTestItems.filter(question => question.format === "short_answer").length === 5 && eleventhTestItems.filter(question => question.format === "editing").length === 5, "Test 11 must contain five multiple-choice, five short-answer, and five editing questions");
const eleventhTestPlanForAssembly = assessmentProgram.biweeklyTests[10];
const eleventhTestAssembly = assessmentEngine.assembleAssessment(eleventhTestPlanForAssembly.scopeIds, {}, eleventhTestPlanForAssembly.questionTarget, "test-11", eleventhTestPlanForAssembly.requiredFormats, formalAssessments, ["test-11"]);
check(eleventhTestAssembly.ready && eleventhTestAssembly.questions.length === 15, "Test 11 must assemble all fifteen authored items");
check(eleventhTestAssembly.questions.filter(question => question.format === "multiple_choice").length === 5 && eleventhTestAssembly.questions.filter(question => question.format === "short_answer").length === 5 && eleventhTestAssembly.questions.filter(question => question.format === "editing").length === 5, "Test 11 assembled form must preserve the five/five/five format balance");
check(eleventhTestAssembly.questions.every(question => eleventhTestItems.some(item => item.id === question.id)), "Test 11 must not substitute diagnostic or other assessment questions");
check(eleventhTestItems.every(question => question.lessonIndex <= 5), "Test 11 must assess only Weeks 31–32 topics, not Week 33 content");

for (const testNumber of [12, 13]) {
  const testId = "test-" + String(testNumber).padStart(2, "0");
  const items = formalAssessments.biweeklyTests[testId] || [];
  const plan = assessmentProgram.biweeklyTests[testNumber - 1];
  check(items.length === 15, "Test " + testNumber + " must contain fifteen independent questions");
  check(items.filter(question => question.format === "multiple_choice").length === 5 && items.filter(question => question.format === "short_answer").length === 5 && items.filter(question => question.format === "editing").length === 5, "Test " + testNumber + " must contain five multiple-choice, five short-answer, and five editing questions");
  const assembled = assessmentEngine.assembleAssessment(plan.scopeIds, {}, plan.questionTarget, testId, plan.requiredFormats, formalAssessments, [testId]);
  check(assembled.ready && assembled.questions.length === 15, "Test " + testNumber + " must assemble all fifteen authored items");
  check(assembled.questions.filter(question => question.format === "multiple_choice").length === 5 && assembled.questions.filter(question => question.format === "short_answer").length === 5 && assembled.questions.filter(question => question.format === "editing").length === 5, "Test " + testNumber + " assembled form must preserve the five/five/five format balance");
  check(assembled.questions.every(question => items.some(item => item.id === question.id)), "Test " + testNumber + " must not substitute diagnostic or other assessment questions");
  check(plan.afterWeek === (testNumber === 12 ? 34 : 36) && plan.weeks.join(",") === (testNumber === 12 ? "33,34" : "35,36"), "Test " + testNumber + " must follow its canonical two-week assessment window");
  for (const question of items) {
    const validLesson = testNumber === 12
      ? (question.unitId === "mechanics" && [6, 7].includes(question.lessonIndex)) || (question.unitId === "diction" && [0, 1, 2].includes(question.lessonIndex))
      : (question.unitId === "diction" && [3, 4].includes(question.lessonIndex)) || (question.unitId === "inference" && [0, 1, 2, 3].includes(question.lessonIndex));
    check(validLesson, question.id + " must stay within Test " + testNumber + "'s taught lesson window");
  }
}



const week37Items = formalAssessments.weeklyQuizzes["weekly-37"] || [];
const week37Plan = assessmentProgram.weeklyQuizzes[36];
check(week37Items.length === 8, "Week 37 must contain exactly eight independent questions");
check(week37Items.filter(question => question.format === "multiple_choice").length === 4 && week37Items.filter(question => question.format === "short_answer").length === 2 && week37Items.filter(question => question.format === "editing").length === 1 && week37Items.filter(question => question.format === "writing").length === 1, "Week 37 must contain four multiple-choice, two short-answer, one editing, and one writing question");
const week37Assembly = assessmentEngine.assembleAssessment(week37Plan.scopeIds, {}, week37Plan.questionTarget, "weekly-37", week37Plan.requiredFormats, formalAssessments, ["weekly-37"]);
check(week37Assembly.ready && week37Assembly.questions.length === 8, "Week 37 must assemble all eight independent questions");
check(week37Assembly.questions.every(question => week37Items.some(item => item.id === question.id)), "Week 37 must assemble only its own dedicated question bank");
check(week37Plan.requiredFormats.join(",") === "multiple_choice,short_answer,editing,writing", "Week 37 must require all four response formats");
check(week37Items.every(question => question.unitId === "paragraphs" && question.lessonIndex >= 0 && question.lessonIndex <= 5), "Week 37 questions must map to the six taught paragraph/composition lessons");
const test14Items = formalAssessments.biweeklyTests["test-14"] || [];
const test14Plan = assessmentProgram.biweeklyTests[13];
check(test14Items.length === 15, "Test 14 must contain exactly fifteen independent questions");
check(test14Items.filter(question => question.format === "multiple_choice").length === 5 && test14Items.filter(question => question.format === "short_answer").length === 5 && test14Items.filter(question => question.format === "editing").length === 4 && test14Items.filter(question => question.format === "writing").length === 1, "Test 14 must contain five multiple-choice, five short-answer, four editing, and one writing question");
const test14Assembly = assessmentEngine.assembleAssessment(test14Plan.scopeIds, {}, test14Plan.questionTarget, "test-14", test14Plan.requiredFormats, formalAssessments, ["test-14"]);
check(test14Assembly.ready && test14Assembly.questions.length === 15, "Test 14 must assemble all fifteen independent questions");
check(test14Assembly.questions.every(question => test14Items.some(item => item.id === question.id)), "Test 14 must assemble only its own dedicated question bank");
check(test14Plan.afterWeek === 37 && test14Plan.weeks.join(",") === "37", "Test 14 must use the canonical final Week 37 window");
check(test14Plan.requiredFormats.join(",") === "multiple_choice,short_answer,editing,writing", "Test 14 must require a real writing response as well as the other formats");
check(test14Items.every(question => question.unitId === "paragraphs" && question.lessonIndex >= 0 && question.lessonIndex <= 5), "Test 14 questions must map to the taught paragraph/composition lessons");
const compositionQuestionScopes = {
  "composition.paragraphs": ["w37-q01","w37-q02","w37-q07","t14-q01","t14-q02","t14-q06","t14-q07","t14-q11","t14-q12"],
  "composition.outlines-alliteration": ["w37-q03","w37-q04","w37-q05","t14-q03","t14-q04","t14-q08","t14-q09","t14-q13"],
  "composition.persuasion": ["w37-q06","w37-q08","t14-q05","t14-q10","t14-q14","t14-q15"]
};
for (const [scopeId, questionIds] of Object.entries(compositionQuestionScopes)) {
  const scopeItem = scopeCoverage.items.find(item => item.id === scopeId);
  check(Boolean(scopeItem), "Missing composition scope " + scopeId);
  for (const questionId of questionIds) check(scopeItem?.questions.includes(questionId), questionId + " must be linked to " + scopeId);
}
const paragraphPath = course.units.find(unit => unit.id === "paragraphs");
check(Boolean(paragraphPath) && paragraphPath.lessons.length === 6, "The paragraph path must contain all six teaching lessons required for Week 37");
for (const lessonIndex of [0,1,2,3,4,5]) {
  const lesson = paragraphPath?.lessons[lessonIndex];
  check(Boolean(lesson?.explanation && lesson?.practice?.prompt && lesson?.practice?.transfer && lesson?.practice?.transferAnswer), "Paragraph/composition lesson " + lessonIndex + " needs teaching, practice, and transfer content");
}

check(formalQuestionCount === 507, "All thirty-seven weekly quizzes and fourteen cumulative tests must contain 507 independent formal questions");
const weeklyQuestionIds = new Set(Object.values(formalAssessments.weeklyQuizzes).flat().map(question => question.id));
for (const question of Object.values(formalAssessments.biweeklyTests).flat()) check(!weeklyQuestionIds.has(question.id), question.id + " must not reuse a weekly quiz item");
const programReadiness = assessmentEngine.getProgramReadiness(assessmentProgram, {}, formalAssessments);
for (const planItem of [...assessmentProgram.weeklyQuizzes, ...assessmentProgram.biweeklyTests]) {
  const assembled = assessmentEngine.assembleAssessment(planItem.scopeIds, {}, planItem.questionTarget, planItem.id, planItem.requiredFormats, formalAssessments, [planItem.id]);
  const ownBank = formalAssessments.weeklyQuizzes[planItem.id] || formalAssessments.biweeklyTests[planItem.id] || [];
  check(assembled.questions.every(question => ownBank.some(item => item.id === question.id)), planItem.id + " must assemble only questions from its own formal bank");
  check(new Set(assembled.questions.map(question => question.id)).size === assembled.questions.length, planItem.id + " assembly must not repeat question IDs");
  check(assembled.ready === (assembled.questions.length >= planItem.questionTarget && assembled.missingFormats.length === 0), planItem.id + " readiness must require both enough questions and every required response format");
  for (const question of assembled.questions) check(question.matchedScopeIds.some(scopeId => planItem.scopeIds.includes(scopeId)), planItem.id + " contains a question outside its scope blueprint");
}
check(programReadiness.weekly.length === 37 && programReadiness.tests.length === 14, "Assessment readiness must cover all planned assessments");
check(programReadiness.weeklyReadyCount === 37, "All thirty-seven weekly quizzes should be ready after this build");
check(programReadiness.testReadyCount === 14, "All fourteen cumulative tests should be ready after this build");
const sampleWeek = assessmentProgram.weeklyQuizzes[0];
const sampleAssemblyA = assessmentEngine.assembleAssessment(sampleWeek.scopeIds, {}, sampleWeek.questionTarget, sampleWeek.id, sampleWeek.requiredFormats, formalAssessments, [sampleWeek.id]);
const sampleAssemblyB = assessmentEngine.assembleAssessment(sampleWeek.scopeIds, {}, sampleWeek.questionTarget, sampleWeek.id, sampleWeek.requiredFormats, formalAssessments, [sampleWeek.id]);
check(sampleAssemblyA.poolSize === sampleWeek.questionTarget && sampleAssemblyA.ready, "First weekly quiz must assemble its complete authored item set");
check(sampleAssemblyA.questions.map(q => q.id).join(",") === sampleAssemblyB.questions.map(q => q.id).join(","), "Assessment assembly must be deterministic for a fixed seed");

const engineProbe = {};
assessmentEngine.recordAnswer(engineProbe, "u01-q01", true, "validator_probe", 1000);
const engineProbeReport = assessmentEngine.buildReport(engineProbe);
check(assessmentEngine.scopeIdsForQuestion("u01-q01").length >= 1, "Checkpoint questions must map to at least one scope item");
check(engineProbeReport.summary.observedCount >= 1, "Assessment engine must create scope-level evidence");
check(assessmentEngine.summarizeAttempt(
  assessments.checkpoints["sentence-foundation"].slice(0, 2),
  [0, 2]
).length >= 1, "Assessment engine must summarize skill results for an attempt");
const masteryProbe = {};
for (const [index, questionId] of ["u04-q01", "u04-q02", "u04-q03"].entries()) assessmentEngine.recordAnswer(masteryProbe, questionId, true, "validator_probe", 2000 + index);
const masteryProbeReport = assessmentEngine.buildReport(masteryProbe);
check(masteryProbeReport.items.find(item => item.id === "parts-of-speech.all-eight")?.status === "secure", "Three distinct correct questions with a two-question streak should reach secure status");
const repeatProbe = {};
for (let i = 0; i < 4; i++) assessmentEngine.recordAnswer(repeatProbe, "u04-q01", true, "validator_probe", 3000 + i);
const repeatProbeReport = assessmentEngine.buildReport(repeatProbe);
check(repeatProbeReport.items.find(item => item.id === "parts-of-speech.all-eight")?.status !== "secure", "Repeating one question must not be mistaken for independent mastery evidence");
const legacySkillProbe = { "sentences.core": {attempts:2,correct:2,incorrect:0,consecutiveCorrect:2,lastResult:"correct"} };
assessmentEngine.recordAnswer(legacySkillProbe, "u01-q02", true, "validator_probe", 4000);
check(Number.isFinite(legacySkillProbe["sentences.core"].evidenceAccuracy), "Legacy skill records must migrate to finite evidence metrics");
check(assessmentEngine.buildReport(legacySkillProbe).items.find(item => item.id === "sentences.core")?.status !== "secure", "Legacy aggregate attempts must not be miscounted as distinct question evidence");


const coverageIds = new Set();
const referencedUnits = new Set();
const knownQuestionIds = new Set([...Object.values(assessments?.checkpoints || {}).flat().map((question) => question.id), ...formalQuestionIds]);
const coverageStatuses = new Set(["mapped_pending_review", "formal_assessment_pending", "portfolio_pending"]);
for (const item of scopeCoverage?.items || []) {
  check(Boolean(item.id && item.area && item.scope), "Scope coverage item is missing metadata");
  check(!coverageIds.has(item.id), "Duplicate scope coverage ID: " + item.id);
  coverageIds.add(item.id);
  check(coverageStatuses.has(item.status), item.id + " has an unknown coverage status");
  check(Array.isArray(item.lessons) && Array.isArray(item.questions), item.id + " must declare lesson and question reference arrays");
  for (const [unitId, lessonIndex] of item.lessons || []) {
    const unit = course.units.find((candidate) => candidate.id === unitId && candidate.status === "active");
    check(Boolean(unit), item.id + " references an unknown or inactive lesson path: " + unitId);
    if (unit) check(Number.isInteger(lessonIndex) && lessonIndex >= 0 && lessonIndex < (unit.lessons || []).length, item.id + " references an invalid lesson index in " + unitId);
    referencedUnits.add(unitId);
  }
  for (const questionId of item.questions || []) {
    check(knownQuestionIds.has(questionId), item.id + " references an unknown checkpoint or formal question: " + questionId);
  }
}
for (const unit of course.units.filter((candidate) => candidate.status === "active")) {
  check(referencedUnits.has(unit.id), "Active path is missing from the scope coverage matrix: " + unit.id);
}
for (const questionId of knownQuestionIds) {
  check(scopeCoverage.items.some((item) => (item.questions || []).includes(questionId)), "Question is not mapped to an official scope item: " + questionId);
}
try {
  new vm.Script(read("app.js"), { filename: "app.js" });
} catch (error) {
  errors.push("app.js syntax error: " + error.message);
}

try {
  const memory = { "language-grove-progress-v1": JSON.stringify({ "sentence-foundation": true }) };
  const appNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const runtimeContext = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return appNode; } },
    localStorage: {
      getItem(key) { return memory[key] ?? null; },
      setItem(key, value) { memory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), runtimeContext, { filename: "app.js" });
  const click = (dataset) => appNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const input = (dataset, value) => appNode.handlers.input({ target: { dataset, value } });
  check(appNode.innerHTML.includes("测验与复习"), "Assessment center entry point did not render");
  click({ action: "assessment-center" });
  check(appNode.innerHTML.includes("37 周测验与 14 次阶段测试"), "Assessment program readiness dashboard did not render");
  check(appNode.innerHTML.includes("知识点掌握情况"), "Skill-level diagnostic panel did not render");
  click({ action: "path-quiz:sentence-foundation" });
  check(appNode.innerHTML.includes("CHECKPOINT"), "Path checkpoint did not render");
  const checkpointQuestions = context.window.LG_ASSESSMENTS.checkpoints["sentence-foundation"];
  checkpointQuestions.forEach((question, index) => {
    const selected = index === 0 || index === 2 ? (question.answer + 1) % question.options.length : question.answer;
    click({ quizQuestion: String(index), quizOption: String(selected) });
  });
  click({ action: "submit-quiz" });
  const afterQuiz = JSON.parse(memory["language-grove-learning-v2"]);
  check(afterQuiz.quizResults.length === 1 && afterQuiz.quizResults[0].score === checkpointQuestions.length - 2, "Checkpoint score was not persisted correctly");
  check(Object.keys(afterQuiz.skillStats || {}).length > 0, "Checkpoint answers were not recorded against curriculum skills");
  check(afterQuiz.quizResults[0].skillResults.length > 0, "Checkpoint result did not retain its skill-level breakdown");
  check(Object.keys(afterQuiz.reviewItems).length === 2, "Incorrect answers were not added to the review queue");
  check(afterQuiz.completedUnits["sentence-foundation"] === true, "Legacy path progress was not migrated");
  const firstWrong = afterQuiz.quizResults[0].answers.find((answer) => !answer.correct);
  click({ action: "start-review" });
  const correctIndex = afterQuiz.reviewItems[firstWrong.questionId].answer;
  click({ reviewOption: String(correctIndex) });
  click({ action: "submit-review" });
  const afterReview = JSON.parse(memory["language-grove-learning-v2"]).reviewItems[firstWrong.questionId];
  check(afterReview.intervalDays === 3 && afterReview.correctCount === 1, "Correct review did not advance to the 3-day interval");
  const reviewedScopeId = assessmentEngine.scopeIdsForQuestion(firstWrong.questionId)[0];
  const afterReviewState = JSON.parse(memory["language-grove-learning-v2"]);
  check(afterReviewState.skillStats[reviewedScopeId].attempts >= 2, "Spaced review did not add new skill-level evidence");
  click({ action: "assessment-center" });
  check(appNode.innerHTML.includes("已开放正式周测 · Week 1–37") && appNode.innerHTML.includes("8 / 8 道题已备妥") && appNode.innerHTML.includes('data-action="formal-quiz:weekly-09"') && appNode.innerHTML.includes('data-action="formal-quiz:weekly-37"'), "Formal weekly quiz launch cards did not render all thirty-six weeks");
  click({ action: "formal-quiz:weekly-01" });
  check(appNode.innerHTML.includes("WEEKLY QUIZ") && appNode.innerHTML.includes("提交正式周测"), "Formal weekly quiz session did not render");
  const firstWeek = assessmentEngine.assembleAssessment(assessmentProgram.weeklyQuizzes[0].scopeIds, {}, assessmentProgram.weeklyQuizzes[0].questionTarget, "weekly-01", assessmentProgram.weeklyQuizzes[0].requiredFormats, formalAssessments, ["weekly-01"]);
  for (const question of firstWeek.questions) {
    if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
    else input({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  click({ action: "submit-formal-quiz" });
  const afterFormalQuiz = JSON.parse(memory["language-grove-learning-v2"]);
  check(afterFormalQuiz.formalQuizResults.length === 1 && afterFormalQuiz.formalQuizResults[0].score === 8 && afterFormalQuiz.formalQuizResults[0].total === 8, "Formal Week 1 quiz did not score and persist all response formats");
  check(afterFormalQuiz.skillStats["sentences.core"].distinctQuestionCount >= 8, "Formal quiz responses did not update scope-level evidence");
  for (const planItem of assessmentProgram.weeklyQuizzes.slice(2,24)) {
    click({ action: "formal-quiz:" + planItem.id });
    const assembly = assessmentEngine.assembleAssessment(planItem.scopeIds, {}, planItem.questionTarget, planItem.id, planItem.requiredFormats, formalAssessments, [planItem.id]);
    check(appNode.innerHTML.includes("WEEKLY QUIZ"), planItem.id + " learner session did not render");
    for (const question of assembly.questions) {
      if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
      else if (question.format === "diagramming") {
        for (const [part, value] of Object.entries(question.diagramAnswer)) input({ formalAnswer: question.id, formalPart: part }, value);
      } else input({ formalAnswer: question.id }, question.acceptedAnswers[0]);
    }
    click({ action: "submit-formal-quiz" });
    const latest = JSON.parse(memory["language-grove-learning-v2"]).formalQuizResults[0];
    check(latest.quizId === planItem.id && latest.score === latest.total, planItem.id + " did not complete and score all response formats");
  }
  click({ action: "assessment-center" });
  check(appNode.innerHTML.includes("CUMULATIVE TESTS") && appNode.innerHTML.includes('data-action="formal-test:test-01"') && appNode.innerHTML.includes('data-action="formal-test:test-03"') && appNode.innerHTML.includes('data-action="formal-test:test-04"') && appNode.innerHTML.includes('data-action="formal-test:test-05"') && appNode.innerHTML.includes('data-action="formal-test:test-06"') && appNode.innerHTML.includes('data-action="formal-test:test-07"') && appNode.innerHTML.includes('data-action="formal-test:test-08"') && appNode.innerHTML.includes('data-action="formal-test:test-09"') && appNode.innerHTML.includes('data-action="formal-test:test-10"') && appNode.innerHTML.includes('data-action="formal-test:test-11"') && appNode.innerHTML.includes('data-action="formal-test:test-12"') && appNode.innerHTML.includes('data-action="formal-test:test-14"'), "Ready cumulative test launch cards did not render all thirteen tests");
  click({ action: "formal-test:test-01" });
  check(appNode.innerHTML.includes("BIWEEKLY TEST") && appNode.innerHTML.includes("提交阶段测试"), "Cumulative test session did not render");
  const firstTest = assessmentEngine.assembleAssessment(assessmentProgram.biweeklyTests[0].scopeIds, {}, assessmentProgram.biweeklyTests[0].questionTarget, "test-01", assessmentProgram.biweeklyTests[0].requiredFormats, formalAssessments, ["test-01"]);
  check(firstTest.questions.length === 15 && firstTest.ready, "First cumulative test did not assemble 15 independent items");
  for (const question of firstTest.questions) {
    if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
    else input({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  click({ action: "submit-formal-quiz" });
  const testResult = JSON.parse(memory["language-grove-learning-v2"]).formalQuizResults[0];
  check(testResult.assessmentType === "biweekly" && testResult.quizId === "test-01" && testResult.score === 15 && testResult.total === 15, "Cumulative test did not score and persist all 15 responses");
  click({ action: "assessment-center" });
  click({ action: "formal-test:test-02" });
  const secondTestPlan = assessmentProgram.biweeklyTests[1];
  const secondTest = assessmentEngine.assembleAssessment(secondTestPlan.scopeIds, {}, secondTestPlan.questionTarget, "test-02", secondTestPlan.requiredFormats, formalAssessments, ["test-02"]);
  check(secondTest.questions.length === 15 && secondTest.ready, "Second cumulative test did not assemble 15 independent items");
  for (const question of secondTest.questions) {
    if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
    else input({ formalAnswer: question.id }, question.id === "t02-q07" ? "incorrect clause" : question.acceptedAnswers[0]);
  }
  click({ action: "submit-formal-quiz" });
  const secondTestState = JSON.parse(memory["language-grove-learning-v2"]);
  const secondTestResult = secondTestState.formalQuizResults[0];
  check(secondTestResult.assessmentType === "biweekly" && secondTestResult.quizId === "test-02" && secondTestResult.score === 14 && secondTestResult.total === 15, "Second cumulative test did not score all response formats");
  check(secondTestState.reviewItems["t02-q07"]?.unitId === "clauses-sentences", "A cumulative test error was not attached to its actual learning path");
  click({ action: "assessment-center" });
  click({ action: "formal-test:test-03" });
  const thirdTestPlan = assessmentProgram.biweeklyTests[2];
  const thirdTest = assessmentEngine.assembleAssessment(thirdTestPlan.scopeIds, {}, thirdTestPlan.questionTarget, "test-03", thirdTestPlan.requiredFormats, formalAssessments, ["test-03"]);
  check(thirdTest.questions.length === 15 && thirdTest.ready, "Third cumulative test did not assemble 15 independent items");
  for (const question of thirdTest.questions) {
    if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
    else if (question.format === "diagramming") {
      for (const [part, value] of Object.entries(question.diagramAnswer)) input({ formalAnswer: question.id, formalPart: part }, value);
    } else input({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  click({ action: "submit-formal-quiz" });
  const thirdTestResult = JSON.parse(memory["language-grove-learning-v2"]).formalQuizResults[0];
  check(thirdTestResult.assessmentType === "biweekly" && thirdTestResult.quizId === "test-03" && thirdTestResult.score === 15 && thirdTestResult.total === 15, "Third cumulative test did not score diagramming and written responses");
  click({ action: "assessment-center" });
  click({ action: "formal-test:test-04" });
  const fourthTestPlan = assessmentProgram.biweeklyTests[3];
  const fourthTest = assessmentEngine.assembleAssessment(fourthTestPlan.scopeIds, {}, fourthTestPlan.questionTarget, "test-04", fourthTestPlan.requiredFormats, formalAssessments, ["test-04"]);
  check(fourthTest.questions.length === 15 && fourthTest.ready, "Fourth cumulative test did not assemble 15 independent items");
  const firstGenericDiagram = fourthTest.questions.find(question => question.format === "diagramming");
  check(Boolean(firstGenericDiagram && firstGenericDiagram.diagram.slots.length !== 5), "Fourth cumulative test must exercise flexible diagram sizes");
  for (const question of fourthTest.questions) {
    if (question.format === "multiple_choice") click({ formalQuestion: question.id, formalOption: String(question.answer) });
    else if (question.format === "diagramming") {
      for (const [part, value] of Object.entries(question.diagramAnswer)) input({ formalAnswer: question.id, formalPart: part }, value);
    } else input({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  click({ action: "submit-formal-quiz" });
  const fourthTestState = JSON.parse(memory["language-grove-learning-v2"]);
  check(fourthTestState.formalQuizResults[0].assessmentType === "biweekly" && fourthTestState.formalQuizResults[0].quizId === "test-04" && fourthTestState.formalQuizResults[0].score === 15 && fourthTestState.formalQuizResults[0].total === 15, "Fourth cumulative test did not score flexible diagrams and written responses");
  const fifthTestMemory = { "language-grove-progress-v1": "{}" };
  const fifthTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const fifthTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return fifthTestNode; } },
    localStorage: {
      getItem(key) { return fifthTestMemory[key] ?? null; },
      setItem(key, value) { fifthTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), fifthTestRuntime, { filename: "app.js fifth-test-runtime" });
  const clickFifth = (dataset) => fifthTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputFifth = (dataset, value) => fifthTestNode.handlers.input({ target: { dataset, value } });
  clickFifth({ action: "assessment-center" });
  check(fifthTestNode.innerHTML.includes('data-action="formal-test:test-05"'), "Fifth cumulative test launch card did not render");
  clickFifth({ action: "formal-test:test-05" });
  const fifthTestPlan = assessmentProgram.biweeklyTests[4];
  const fifthTest = assessmentEngine.assembleAssessment(fifthTestPlan.scopeIds, {}, fifthTestPlan.questionTarget, "test-05", fifthTestPlan.requiredFormats, formalAssessments, ["test-05"]);
  check(fifthTest.questions.length === 15 && fifthTest.ready && fifthTest.questions.filter(question => question.format === "editing").length >= 5, "Fifth cumulative test did not assemble 15 independent items with editing");
  const wrongEditingQuestion = fifthTest.questions.find(question => question.format === "editing");
  for (const question of fifthTest.questions) {
    if (question.format === "multiple_choice") clickFifth({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputFifth({ formalAnswer: question.id }, question.id === wrongEditingQuestion.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickFifth({ action: "submit-formal-quiz" });
  const fifthTestState = JSON.parse(fifthTestMemory["language-grove-learning-v2"]);
  check(fifthTestState.formalQuizResults[0].assessmentType === "biweekly" && fifthTestState.formalQuizResults[0].quizId === "test-05" && fifthTestState.formalQuizResults[0].score === 14 && fifthTestState.formalQuizResults[0].total === 15, "Fifth cumulative test did not score multiple-choice, short-answer, and editing responses");
  check(Boolean(fifthTestState.reviewItems[wrongEditingQuestion.id]), "Incorrect Test 5 editing response was not saved for review");
  clickFifth({ action: "start-review" });
  check(fifthTestNode.innerHTML.includes("data-review-answer"), "Test 5 editing review did not render a written-response field");
  inputFifth({ reviewAnswer: "" }, wrongEditingQuestion.acceptedAnswers[0]);
  clickFifth({ action: "submit-review" });
  const fifthReviewState = JSON.parse(fifthTestMemory["language-grove-learning-v2"]).reviewItems[wrongEditingQuestion.id];
  check(fifthReviewState.intervalDays === 3 && fifthReviewState.correctCount === 1, "Correct Test 5 editing review did not advance the interval");
  const sixthTestMemory = { "language-grove-progress-v1": "{}" };
  const sixthTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const sixthTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return sixthTestNode; } },
    localStorage: {
      getItem(key) { return sixthTestMemory[key] ?? null; },
      setItem(key, value) { sixthTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), sixthTestRuntime, { filename: "app.js sixth-test-runtime" });
  const clickSixth = (dataset) => sixthTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputSixth = (dataset, value) => sixthTestNode.handlers.input({ target: { dataset, value } });
  clickSixth({ action: "assessment-center" });
  check(sixthTestNode.innerHTML.includes('data-action="formal-test:test-06"'), "Sixth cumulative test launch card did not render");
  clickSixth({ action: "formal-test:test-06" });
  const sixthTestPlan = assessmentProgram.biweeklyTests[5];
  const sixthTest = assessmentEngine.assembleAssessment(sixthTestPlan.scopeIds, {}, sixthTestPlan.questionTarget, "test-06", sixthTestPlan.requiredFormats, formalAssessments, ["test-06"]);
  check(sixthTest.questions.length === 15 && sixthTest.ready, "Sixth cumulative test did not assemble 15 independent items");
  check(sixthTest.questions.filter(question => question.format === "multiple_choice").length === 5 && sixthTest.questions.filter(question => question.format === "short_answer").length === 5 && sixthTest.questions.filter(question => question.format === "editing").length === 5, "Test 6 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongSixthEdit = sixthTest.questions.find(question => question.format === "editing");
  for (const question of sixthTest.questions) {
    if (question.format === "multiple_choice") clickSixth({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputSixth({ formalAnswer: question.id }, question.id === wrongSixthEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickSixth({ action: "submit-formal-quiz" });
  const sixthTestState = JSON.parse(sixthTestMemory["language-grove-learning-v2"]);
  check(sixthTestState.formalQuizResults[0].assessmentType === "biweekly" && sixthTestState.formalQuizResults[0].quizId === "test-06" && sixthTestState.formalQuizResults[0].score === 14 && sixthTestState.formalQuizResults[0].total === 15, "Sixth cumulative test did not score all three response formats");
  check(Boolean(sixthTestState.reviewItems[wrongSixthEdit.id]), "Incorrect Test 6 editing response was not saved for review");
  clickSixth({ action: "start-review" });
  check(sixthTestNode.innerHTML.includes("data-review-answer"), "Test 6 editing review did not render a written-response field");
  inputSixth({ reviewAnswer: "" }, wrongSixthEdit.acceptedAnswers[0]);
  clickSixth({ action: "submit-review" });
  const sixthReviewState = JSON.parse(sixthTestMemory["language-grove-learning-v2"]).reviewItems[wrongSixthEdit.id];
  check(sixthReviewState.intervalDays === 3 && sixthReviewState.correctCount === 1, "Correct Test 6 editing review did not advance the interval");
  const seventhTestMemory = { "language-grove-progress-v1": "{}" };
  const seventhTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const seventhTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return seventhTestNode; } },
    localStorage: {
      getItem(key) { return seventhTestMemory[key] ?? null; },
      setItem(key, value) { seventhTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), seventhTestRuntime, { filename: "app.js seventh-test-runtime" });
  const clickSeventh = (dataset) => seventhTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputSeventh = (dataset, value) => seventhTestNode.handlers.input({ target: { dataset, value } });
  clickSeventh({ action: "assessment-center" });
  check(seventhTestNode.innerHTML.includes('data-action="formal-test:test-07"'), "Seventh cumulative test launch card did not render");
  clickSeventh({ action: "formal-test:test-07" });
  const seventhTestPlan = assessmentProgram.biweeklyTests[6];
  const seventhTest = assessmentEngine.assembleAssessment(seventhTestPlan.scopeIds, {}, seventhTestPlan.questionTarget, "test-07", seventhTestPlan.requiredFormats, formalAssessments, ["test-07"]);
  check(seventhTest.questions.length === 15 && seventhTest.ready, "Seventh cumulative test did not assemble 15 independent items");
  check(seventhTest.questions.filter(question => question.format === "multiple_choice").length === 5 && seventhTest.questions.filter(question => question.format === "short_answer").length === 5 && seventhTest.questions.filter(question => question.format === "editing").length === 5, "Test 7 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongSeventhEdit = seventhTest.questions.find(question => question.format === "editing");
  for (const question of seventhTest.questions) {
    if (question.format === "multiple_choice") clickSeventh({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputSeventh({ formalAnswer: question.id }, question.id === wrongSeventhEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickSeventh({ action: "submit-formal-quiz" });
  const seventhTestState = JSON.parse(seventhTestMemory["language-grove-learning-v2"]);
  check(seventhTestState.formalQuizResults[0].assessmentType === "biweekly" && seventhTestState.formalQuizResults[0].quizId === "test-07" && seventhTestState.formalQuizResults[0].score === 14 && seventhTestState.formalQuizResults[0].total === 15, "Seventh cumulative test did not score all three response formats");
  check(Boolean(seventhTestState.reviewItems[wrongSeventhEdit.id]), "Incorrect Test 7 editing response was not saved for review");
  clickSeventh({ action: "start-review" });
  check(seventhTestNode.innerHTML.includes("data-review-answer"), "Test 7 editing review did not render a written-response field");
  inputSeventh({ reviewAnswer: "" }, wrongSeventhEdit.acceptedAnswers[0]);
  clickSeventh({ action: "submit-review" });
  const seventhReviewState = JSON.parse(seventhTestMemory["language-grove-learning-v2"]).reviewItems[wrongSeventhEdit.id];
  check(seventhReviewState.intervalDays === 3 && seventhReviewState.correctCount === 1, "Correct Test 7 editing review did not advance the interval");
  const eighthTestMemory = { "language-grove-progress-v1": "{}" };
  const eighthTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const eighthTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return eighthTestNode; } },
    localStorage: {
      getItem(key) { return eighthTestMemory[key] ?? null; },
      setItem(key, value) { eighthTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), eighthTestRuntime, { filename: "app.js eighth-test-runtime" });
  const clickEighth = (dataset) => eighthTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputEighth = (dataset, value) => eighthTestNode.handlers.input({ target: { dataset, value } });
  clickEighth({ action: "assessment-center" });
  check(eighthTestNode.innerHTML.includes('data-action="formal-test:test-08"'), "Eighth cumulative test launch card did not render");
  clickEighth({ action: "formal-test:test-08" });
  const eighthTestPlan = assessmentProgram.biweeklyTests[7];
  const eighthTest = assessmentEngine.assembleAssessment(eighthTestPlan.scopeIds, {}, eighthTestPlan.questionTarget, "test-08", eighthTestPlan.requiredFormats, formalAssessments, ["test-08"]);
  check(eighthTest.questions.length === 15 && eighthTest.ready, "Eighth cumulative test did not assemble 15 independent items");
  check(eighthTest.questions.filter(question => question.format === "multiple_choice").length === 5 && eighthTest.questions.filter(question => question.format === "short_answer").length === 5 && eighthTest.questions.filter(question => question.format === "editing").length === 5, "Test 8 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongEighthEdit = eighthTest.questions.find(question => question.format === "editing");
  for (const question of eighthTest.questions) {
    if (question.format === "multiple_choice") clickEighth({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputEighth({ formalAnswer: question.id }, question.id === wrongEighthEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickEighth({ action: "submit-formal-quiz" });
  const eighthTestState = JSON.parse(eighthTestMemory["language-grove-learning-v2"]);
  check(eighthTestState.formalQuizResults[0].assessmentType === "biweekly" && eighthTestState.formalQuizResults[0].quizId === "test-08" && eighthTestState.formalQuizResults[0].score === 14 && eighthTestState.formalQuizResults[0].total === 15, "Eighth cumulative test did not score all three response formats");
  check(Boolean(eighthTestState.reviewItems[wrongEighthEdit.id]), "Incorrect Test 8 editing response was not saved for review");
  clickEighth({ action: "start-review" });
  check(eighthTestNode.innerHTML.includes("data-review-answer"), "Test 8 editing review did not render a written-response field");
  inputEighth({ reviewAnswer: "" }, wrongEighthEdit.acceptedAnswers[0]);
  clickEighth({ action: "submit-review" });
  const eighthReviewState = JSON.parse(eighthTestMemory["language-grove-learning-v2"]).reviewItems[wrongEighthEdit.id];
  check(eighthReviewState.intervalDays === 3 && eighthReviewState.correctCount === 1, "Correct Test 8 editing review did not advance the interval");
  const ninthTestMemory = { "language-grove-progress-v1": "{}" };
  const ninthTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const ninthTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return ninthTestNode; } },
    localStorage: {
      getItem(key) { return ninthTestMemory[key] ?? null; },
      setItem(key, value) { ninthTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), ninthTestRuntime, { filename: "app.js ninth-test-runtime" });
  const clickNinth = (dataset) => ninthTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputNinth = (dataset, value) => ninthTestNode.handlers.input({ target: { dataset, value } });
  clickNinth({ action: "assessment-center" });
  check(ninthTestNode.innerHTML.includes('data-action="formal-test:test-09"'), "Ninth cumulative test launch card did not render");
  clickNinth({ action: "formal-test:test-09" });
  const ninthTestPlan = assessmentProgram.biweeklyTests[8];
  const ninthTest = assessmentEngine.assembleAssessment(ninthTestPlan.scopeIds, {}, ninthTestPlan.questionTarget, "test-09", ninthTestPlan.requiredFormats, formalAssessments, ["test-09"]);
  check(ninthTest.questions.length === 15 && ninthTest.ready, "Ninth cumulative test did not assemble 15 independent items");
  check(ninthTest.questions.filter(question => question.format === "multiple_choice").length === 5 && ninthTest.questions.filter(question => question.format === "short_answer").length === 5 && ninthTest.questions.filter(question => question.format === "editing").length === 5, "Test 09 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongNinthEdit = ninthTest.questions.find(question => question.format === "editing");
  for (const question of ninthTest.questions) {
    if (question.format === "multiple_choice") clickNinth({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputNinth({ formalAnswer: question.id }, question.id === wrongNinthEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickNinth({ action: "submit-formal-quiz" });
  const ninthTestState = JSON.parse(ninthTestMemory["language-grove-learning-v2"]);
  check(ninthTestState.formalQuizResults[0].assessmentType === "biweekly" && ninthTestState.formalQuizResults[0].quizId === "test-09" && ninthTestState.formalQuizResults[0].score === 14 && ninthTestState.formalQuizResults[0].total === 15, "Ninth cumulative test did not score all three response formats");
  check(Boolean(ninthTestState.reviewItems[wrongNinthEdit.id]), "Incorrect Test 09 editing response was not saved for review");
  clickNinth({ action: "start-review" });
  check(ninthTestNode.innerHTML.includes("data-review-answer"), "Test 09 editing review did not render a written-response field");
  inputNinth({ reviewAnswer: "" }, wrongNinthEdit.acceptedAnswers[0]);
  clickNinth({ action: "submit-review" });
  const ninthReviewState = JSON.parse(ninthTestMemory["language-grove-learning-v2"]).reviewItems[wrongNinthEdit.id];
  check(ninthReviewState.intervalDays === 3 && ninthReviewState.correctCount === 1, "Correct Test 09 editing review did not advance the interval");
  const tenthTestMemory = { "language-grove-progress-v1": "{}" };
  const tenthTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const tenthTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return tenthTestNode; } },
    localStorage: {
      getItem(key) { return tenthTestMemory[key] ?? null; },
      setItem(key, value) { tenthTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), tenthTestRuntime, { filename: "app.js tenth-test-runtime" });
  const clickTenth = (dataset) => tenthTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputTenth = (dataset, value) => tenthTestNode.handlers.input({ target: { dataset, value } });
  clickTenth({ action: "assessment-center" });
  check(tenthTestNode.innerHTML.includes('data-action="formal-test:test-10"'), "Tenth cumulative test launch card did not render");
  clickTenth({ action: "formal-test:test-10" });
  const tenthTestPlan = assessmentProgram.biweeklyTests[9];
  const tenthTest = assessmentEngine.assembleAssessment(tenthTestPlan.scopeIds, {}, tenthTestPlan.questionTarget, "test-10", tenthTestPlan.requiredFormats, formalAssessments, ["test-10"]);
  check(tenthTest.questions.length === 15 && tenthTest.ready, "Tenth cumulative test did not assemble 15 independent items");
  check(tenthTest.questions.filter(question => question.format === "multiple_choice").length === 5 && tenthTest.questions.filter(question => question.format === "short_answer").length === 5 && tenthTest.questions.filter(question => question.format === "editing").length === 5, "Test 10 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongTenthEdit = tenthTest.questions.find(question => question.format === "editing");
  for (const question of tenthTest.questions) {
    if (question.format === "multiple_choice") clickTenth({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputTenth({ formalAnswer: question.id }, question.id === wrongTenthEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickTenth({ action: "submit-formal-quiz" });
  const tenthTestState = JSON.parse(tenthTestMemory["language-grove-learning-v2"]);
  check(tenthTestState.formalQuizResults[0].assessmentType === "biweekly" && tenthTestState.formalQuizResults[0].quizId === "test-10" && tenthTestState.formalQuizResults[0].score === 14 && tenthTestState.formalQuizResults[0].total === 15, "Tenth cumulative test did not score all three response formats");
  check(Boolean(tenthTestState.reviewItems[wrongTenthEdit.id]), "Incorrect Test 10 editing response was not saved for review");
  clickTenth({ action: "start-review" });
  check(tenthTestNode.innerHTML.includes("data-review-answer"), "Test 10 editing review did not render a written-response field");
  inputTenth({ reviewAnswer: "" }, wrongTenthEdit.acceptedAnswers[0]);
  clickTenth({ action: "submit-review" });
  const tenthReviewState = JSON.parse(tenthTestMemory["language-grove-learning-v2"]).reviewItems[wrongTenthEdit.id];
  check(tenthReviewState.intervalDays === 3 && tenthReviewState.correctCount === 1, "Correct Test 10 editing review did not advance the interval");
  const eleventhTestMemory = { "language-grove-progress-v1": "{}" };
  const eleventhTestNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const eleventhTestRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return eleventhTestNode; } },
    localStorage: {
      getItem(key) { return eleventhTestMemory[key] ?? null; },
      setItem(key, value) { eleventhTestMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), eleventhTestRuntime, { filename: "app.js eleventh-test-runtime" });
  const clickEleventh = (dataset) => eleventhTestNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputEleventh = (dataset, value) => eleventhTestNode.handlers.input({ target: { dataset, value } });
  clickEleventh({ action: "assessment-center" });
  check(eleventhTestNode.innerHTML.includes('data-action="formal-test:test-11"'), "Eleventh cumulative test launch card did not render");
  clickEleventh({ action: "formal-test:test-11" });
  const eleventhTestPlan = assessmentProgram.biweeklyTests[10];
  const eleventhTest = assessmentEngine.assembleAssessment(eleventhTestPlan.scopeIds, {}, eleventhTestPlan.questionTarget, "test-11", eleventhTestPlan.requiredFormats, formalAssessments, ["test-11"]);
  check(eleventhTest.questions.length === 15 && eleventhTest.ready, "Eleventh cumulative test did not assemble fifteen independent items");
  check(eleventhTest.questions.filter(question => question.format === "multiple_choice").length === 5 && eleventhTest.questions.filter(question => question.format === "short_answer").length === 5 && eleventhTest.questions.filter(question => question.format === "editing").length === 5, "Test 11 must contain five multiple-choice, five short-answer, and five editing items");
  const wrongEleventhEdit = eleventhTest.questions.find(question => question.format === "editing");
  for (const question of eleventhTest.questions) {
    if (question.format === "multiple_choice") clickEleventh({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputEleventh({ formalAnswer: question.id }, question.id === wrongEleventhEdit.id ? "incorrect edit" : question.acceptedAnswers[0]);
  }
  clickEleventh({ action: "submit-formal-quiz" });
  const eleventhTestState = JSON.parse(eleventhTestMemory["language-grove-learning-v2"]);
  check(eleventhTestState.formalQuizResults[0].assessmentType === "biweekly" && eleventhTestState.formalQuizResults[0].quizId === "test-11" && eleventhTestState.formalQuizResults[0].score === 14 && eleventhTestState.formalQuizResults[0].total === 15, "Test 11 did not score all three response formats");
  check(Boolean(eleventhTestState.reviewItems[wrongEleventhEdit.id]), "Incorrect Test 11 editing response was not saved for review");
  clickEleventh({ action: "start-review" });
  check(eleventhTestNode.innerHTML.includes("data-review-answer"), "Test 11 editing review did not render a written-response field");
  inputEleventh({ reviewAnswer: "" }, wrongEleventhEdit.acceptedAnswers[0]);
  clickEleventh({ action: "submit-review" });
  const eleventhReviewState = JSON.parse(eleventhTestMemory["language-grove-learning-v2"]).reviewItems[wrongEleventhEdit.id];
  check(eleventhReviewState.intervalDays === 3 && eleventhReviewState.correctCount === 1, "Correct Test 11 editing review did not advance the interval");
  const laterTestsMemory = { "language-grove-progress-v1": "{}" };
  const laterTestsNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const laterTestsRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return laterTestsNode; } },
    localStorage: {
      getItem(key) { return laterTestsMemory[key] ?? null; },
      setItem(key, value) { laterTestsMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), laterTestsRuntime, { filename: "app.js Test 12–13 runtime" });
  const clickLater = (dataset) => laterTestsNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputLater = (dataset, value) => laterTestsNode.handlers.input({ target: { dataset, value } });
  clickLater({ action: "assessment-center" });
  check(laterTestsNode.innerHTML.includes('data-action="formal-quiz:weekly-36"') && laterTestsNode.innerHTML.includes('data-action="formal-test:test-12"') && laterTestsNode.innerHTML.includes('data-action="formal-test:test-13"'), "Week 37, Test 12, Test 13, or Test 14 learner launch card did not render");
  for (const testNumber of [12, 13]) {
    const testId = "test-" + String(testNumber).padStart(2, "0");
    clickLater({ action: "formal-test:" + testId });
    const plan = assessmentProgram.biweeklyTests[testNumber - 1];
    const assembled = assessmentEngine.assembleAssessment(plan.scopeIds, {}, plan.questionTarget, testId, plan.requiredFormats, formalAssessments, [testId]);
    check(assembled.ready && assembled.questions.length === 15, testId + " learner session did not assemble fifteen items");
    const wrongEditing = testNumber === 12 ? assembled.questions.find(question => question.format === "editing") : null;
    for (const question of assembled.questions) {
      if (question.format === "multiple_choice") clickLater({ formalQuestion: question.id, formalOption: String(question.answer) });
      else inputLater({ formalAnswer: question.id }, question.id === wrongEditing?.id ? "incorrect response" : question.acceptedAnswers[0]);
    }
    clickLater({ action: "submit-formal-quiz" });
    const state = JSON.parse(laterTestsMemory["language-grove-learning-v2"]);
    const result = state.formalQuizResults.find(item => item.assessmentType === "biweekly" && item.quizId === testId);
    check(Boolean(result) && result.score === (testNumber === 12 ? 14 : 15) && result.total === 15, testId + " did not score its multiple-choice, short-answer, and editing responses");
    if (wrongEditing) {
      check(Boolean(state.reviewItems[wrongEditing.id]), "Incorrect Test 12 editing response was not saved for review");
      clickLater({ action: "start-review" });
      check(laterTestsNode.innerHTML.includes("data-review-answer"), "Test 12 editing review did not render a written-response field");
      inputLater({ reviewAnswer: "" }, wrongEditing.acceptedAnswers[0]);
      clickLater({ action: "submit-review" });
      const reviewed = JSON.parse(laterTestsMemory["language-grove-learning-v2"]).reviewItems[wrongEditing.id];
      check(reviewed.intervalDays === 3 && reviewed.correctCount === 1, "Correct Test 12 editing review did not advance the interval");
    }
    if (testNumber === 12) clickLater({ action: "assessment-center" });
  }

  const writingAssessmentMemory = { "language-grove-progress-v1": "{}" };
  const writingAssessmentNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const writingAssessmentRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return writingAssessmentNode; } },
    localStorage: {
      getItem(key) { return writingAssessmentMemory[key] ?? null; },
      setItem(key, value) { writingAssessmentMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), writingAssessmentRuntime, { filename: "app.js Week 37 writing assessment runtime" });
  const clickWritingAssessment = dataset => writingAssessmentNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputWritingAssessment = (dataset,value) => writingAssessmentNode.handlers.input({ target: { dataset,value } });
  const changeWritingAssessment = (dataset,value) => writingAssessmentNode.handlers.change({ target: { dataset,value } });
  clickWritingAssessment({action:"assessment-center"});
  check(writingAssessmentNode.innerHTML.includes('data-action="formal-quiz:weekly-37"') && writingAssessmentNode.innerHTML.includes('data-action="formal-test:test-14"'), "Week 37 or Test 14 launch card is missing");
  clickWritingAssessment({action:"formal-quiz:weekly-37"});
  const week37RuntimeAssembly = assessmentEngine.assembleAssessment(week37Plan.scopeIds, {}, week37Plan.questionTarget, "weekly-37", week37Plan.requiredFormats, formalAssessments, ["weekly-37"]);
  const week37WritingQuestion = week37RuntimeAssembly.questions.find(question=>question.format==="writing");
  const sampleParagraph = "I believe our school should add a weekly class garden period. Students can learn how plants grow by caring for them and observing changes. They can also practice working together and recording what they notice. In a fictional class observation, 16 of 22 students said they understood plant needs better after four weeks. This example supports the idea that a garden can make lessons more practical. For these reasons, a weekly garden period would help students learn.";
  for (const question of week37RuntimeAssembly.questions) {
    if (question.format === "multiple_choice") clickWritingAssessment({formalQuestion:question.id,formalOption:String(question.answer)});
    else if (question.format === "writing") {
      inputWritingAssessment({formalAnswer:question.id},sampleParagraph);
      for (const criterion of question.rubric.criteria) changeWritingAssessment({formalRubric:question.id,formalCriterion:criterion.id},"3");
    } else inputWritingAssessment({formalAnswer:question.id},question.acceptedAnswers[0]);
  }
  clickWritingAssessment({action:"submit-formal-quiz"});
  const week37State = JSON.parse(writingAssessmentMemory["language-grove-learning-v2"]);
  const week37Result = week37State.formalQuizResults.find(item=>item.quizId==="weekly-37");
  check(Boolean(week37Result) && week37Result.score===7 && week37Result.total===7 && week37Result.questionCount===8 && week37Result.writingScore===12 && week37Result.writingMaxScore===16, "Week 37 must separately record objective score and writing rubric self-assessment");
  const persuasionStat = week37State.skillStats["composition.persuasion"];
  check(!week37State.reviewItems[week37WritingQuestion.id] && !persuasionStat?.questionEvidence?.[week37WritingQuestion.id], "Writing self-assessment must not be misrepresented as objective mastery evidence");

  const draftMemory = { "language-grove-progress-v1": "{}" };
  const draftNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const draftRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return draftNode; } },
    localStorage: {
      getItem(key) { return draftMemory[key] ?? null; },
      setItem(key, value) { draftMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), draftRuntime, { filename: "app.js Test 14 draft persistence runtime" });
  const clickDraft = dataset => draftNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputDraft = (dataset,value) => draftNode.handlers.input({ target: { dataset,value } });
  const changeDraft = (dataset,value) => draftNode.handlers.change({ target: { dataset,value } });
  clickDraft({action:"assessment-center"});
  clickDraft({action:"formal-test:test-14"});
  const test14RuntimeAssembly = assessmentEngine.assembleAssessment(test14Plan.scopeIds, {}, test14Plan.questionTarget, "test-14", test14Plan.requiredFormats, formalAssessments, ["test-14"]);
  const test14WritingQuestion = test14RuntimeAssembly.questions.find(question=>question.format==="writing");
  const savedParagraph = "I believe our school should provide a weekly outdoor reading period. Reading outside can make a familiar activity feel fresh and can give students a quiet place to focus. It also offers a chance to notice nature while enjoying a book. In the fictional class survey, 20 of 25 students said outdoor reading made them more interested in books. This result supports the idea for those students, although it does not prove everyone will feel the same. Therefore, a weekly outdoor reading period is worth trying.";
  inputDraft({formalAnswer:test14WritingQuestion.id},savedParagraph);
  changeDraft({formalRubric:test14WritingQuestion.id,formalCriterion:test14WritingQuestion.rubric.criteria[0].id},"3");
  clickDraft({action:"assessment-center"});
  const savedDraftState = JSON.parse(draftMemory["language-grove-learning-v2"]);
  check(Boolean(savedDraftState.formalQuizDrafts["test-14"]), "Test 14 writing draft must persist before submission");
  check(draftNode.innerHTML.includes("未完成草稿已自动保存"), "Assessment center must indicate that a draft can be resumed");
  const resumedNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const resumedRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return resumedNode; } },
    localStorage: {
      getItem(key) { return draftMemory[key] ?? null; },
      setItem(key, value) { draftMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), resumedRuntime, { filename: "app.js Test 14 resume runtime" });
  const clickResumed = dataset => resumedNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputResumed = (dataset,value) => resumedNode.handlers.input({ target: { dataset,value } });
  const changeResumed = (dataset,value) => resumedNode.handlers.change({ target: { dataset,value } });
  clickResumed({action:"assessment-center"});
  check(resumedNode.innerHTML.includes("继续未完成测评"), "A saved Test 14 draft must offer a resume action");
  clickResumed({action:"formal-test:test-14"});
  check(resumedNode.innerHTML.includes(savedParagraph) && resumedNode.innerHTML.includes('data-formal-rubric="t14-q15"'), "Reopening Test 14 must restore the writing draft and rubric fields");
  for (const question of test14RuntimeAssembly.questions) {
    if (question.format === "multiple_choice") clickResumed({formalQuestion:question.id,formalOption:String(question.answer)});
    else if (question.format === "writing") {
      inputResumed({formalAnswer:question.id},savedParagraph);
      for (const criterion of question.rubric.criteria) changeResumed({formalRubric:question.id,formalCriterion:criterion.id},"3");
    } else inputResumed({formalAnswer:question.id},question.acceptedAnswers[0]);
  }
  clickResumed({action:"submit-formal-quiz"});
  const test14State = JSON.parse(draftMemory["language-grove-learning-v2"]);
  const test14Result = test14State.formalQuizResults.find(item=>item.assessmentType==="biweekly"&&item.quizId==="test-14");
  check(Boolean(test14Result) && test14Result.score===14 && test14Result.total===14 && test14Result.questionCount===15 && test14Result.writingScore===12 && test14Result.writingMaxScore===16, "Test 14 must score objective questions and preserve the separate 4-criterion writing self-assessment");
  check(!test14State.formalQuizDrafts["test-14"], "A submitted Test 14 draft must be cleared");
  check(!test14State.reviewItems[test14WritingQuestion.id], "A writing response must not be added to the objectively scored wrong-answer queue");
  check(!Object.values(test14State.skillStats).some(stat=>stat.questionEvidence?.[test14WritingQuestion.id]), "A writing self-rating must not count as objective skill mastery evidence");

  const writtenMemory = { "language-grove-progress-v1": "{}" };
  const writtenAppNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const writtenRuntimeContext = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return writtenAppNode; } },
    localStorage: {
      getItem(key) { return writtenMemory[key] ?? null; },
      setItem(key, value) { writtenMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), writtenRuntimeContext, { filename: "app.js written-review-test" });
  const clickWritten = (dataset) => writtenAppNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputWritten = (dataset, value) => writtenAppNode.handlers.input({ target: { dataset, value } });
  clickWritten({ action: "formal-quiz:weekly-02" });
  const secondWeek = assessmentEngine.assembleAssessment(assessmentProgram.weeklyQuizzes[1].scopeIds, {}, assessmentProgram.weeklyQuizzes[1].questionTarget, "weekly-02", assessmentProgram.weeklyQuizzes[1].requiredFormats, formalAssessments, ["weekly-02"]);
  const writtenTarget = secondWeek.questions.find(question => question.id === "w02-q07");
  for (const question of secondWeek.questions) {
    if (question.format === "multiple_choice") clickWritten({ formalQuestion: question.id, formalOption: String(question.answer) });
    else inputWritten({ formalAnswer: question.id }, question.id === writtenTarget.id ? "not the required subject-predicate split" : question.acceptedAnswers[0]);
  }
  clickWritten({ action: "submit-formal-quiz" });
  check(Boolean(JSON.parse(writtenMemory["language-grove-learning-v2"]).reviewItems["w02-q07"]), "Incorrect editing response was not added to spaced review");
  clickWritten({ action: "start-review" });
  check(writtenAppNode.innerHTML.includes("data-review-answer"), "Written-response review input did not render");
  inputWritten({ reviewAnswer: "" }, writtenTarget.acceptedAnswers[0]);
  clickWritten({ action: "submit-review" });
  const writtenReviewState = JSON.parse(writtenMemory["language-grove-learning-v2"]).reviewItems["w02-q07"];
  check(writtenReviewState.intervalDays === 3 && writtenReviewState.correctCount === 1, "Correct written-response review did not advance the interval");
  const diagramMemory = { "language-grove-progress-v1": "{}" };
  const diagramAppNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const diagramRuntimeContext = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return diagramAppNode; } },
    localStorage: {
      getItem(key) { return diagramMemory[key] ?? null; },
      setItem(key, value) { diagramMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), diagramRuntimeContext, { filename: "app.js diagram-review-test" });
  const clickDiagram = (dataset) => diagramAppNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputDiagram = (dataset, value) => diagramAppNode.handlers.input({ target: { dataset, value } });
  clickDiagram({ action: "formal-quiz:weekly-08" });
  const diagramWeek = assessmentEngine.assembleAssessment(assessmentProgram.weeklyQuizzes[7].scopeIds, {}, assessmentProgram.weeklyQuizzes[7].questionTarget, "weekly-08", assessmentProgram.weeklyQuizzes[7].requiredFormats, formalAssessments, ["weekly-08"]);
  for (const question of diagramWeek.questions) {
    if (question.format === "multiple_choice") clickDiagram({ formalQuestion: question.id, formalOption: String(question.answer) });
    else if (question.format === "diagramming") {
      for (const [part, value] of Object.entries(question.diagramAnswer)) inputDiagram({ formalAnswer: question.id, formalPart: part }, question.id === "w08-q06" && part === "leftSubject" ? "wrong subject" : value);
    } else inputDiagram({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  clickDiagram({ action: "submit-formal-quiz" });
  const diagramState = JSON.parse(diagramMemory["language-grove-learning-v2"]);
  check(diagramState.formalQuizResults[0].score === 7 && diagramState.formalQuizResults[0].total === 8, "Sentence diagram responses were not scored field by field");
  check(Boolean(diagramState.reviewItems["w08-q06"]?.diagramAnswer), "Incorrect diagram was not saved with its answer structure");
  clickDiagram({ action: "start-review" });
  check(diagramAppNode.innerHTML.includes("data-review-part"), "Sentence diagram review fields did not render");
  for (const [part, value] of Object.entries(diagramState.reviewItems["w08-q06"].diagramAnswer)) inputDiagram({ reviewAnswer: "", reviewPart: part }, value);
  clickDiagram({ action: "submit-review" });
  const diagramReviewState = JSON.parse(diagramMemory["language-grove-learning-v2"]).reviewItems["w08-q06"];
  check(diagramReviewState.intervalDays === 3 && diagramReviewState.correctCount === 1, "Correct sentence-diagram review did not advance the interval");
  const flexibleDiagramMemory = { "language-grove-progress-v1": "{}" };
  const flexibleDiagramNode = {
    innerHTML: "",
    handlers: {},
    submitButton: {disabled:true},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    querySelector() { return this.submitButton; }
  };
  const flexibleDiagramRuntime = {
    window: { ...context.window, scrollTo() {} },
    document: { querySelector() { return flexibleDiagramNode; } },
    localStorage: {
      getItem(key) { return flexibleDiagramMemory[key] ?? null; },
      setItem(key, value) { flexibleDiagramMemory[key] = value; }
    }
  };
  vm.runInNewContext(read("app.js"), flexibleDiagramRuntime, { filename: "app.js flexible-diagram-review-test" });
  const clickFlexible = (dataset) => flexibleDiagramNode.handlers.click({ target: { closest() { return { dataset }; } } });
  const inputFlexible = (dataset, value) => flexibleDiagramNode.handlers.input({ target: { dataset, value } });
  clickFlexible({ action: "assessment-center" });
  clickFlexible({ action: "formal-test:test-04" });
  const flexibleTestPlan = assessmentProgram.biweeklyTests[3];
  const flexibleTest = assessmentEngine.assembleAssessment(flexibleTestPlan.scopeIds, {}, flexibleTestPlan.questionTarget, "test-04", flexibleTestPlan.requiredFormats, formalAssessments, ["test-04"]);
  const flexibleQuestion = flexibleTest.questions.find(question => question.format === "diagramming");
  check(Boolean(flexibleQuestion && flexibleQuestion.diagram.slots.length !== 5), "Test 4 did not select a non-five-field diagram");
  for (const question of flexibleTest.questions) {
    if (question.format === "multiple_choice") clickFlexible({ formalQuestion: question.id, formalOption: String(question.answer) });
    else if (question.format === "diagramming") {
      for (const [part, value] of Object.entries(question.diagramAnswer)) inputFlexible({ formalAnswer: question.id, formalPart: part }, question.id === flexibleQuestion.id && part === flexibleQuestion.diagram.slots[0].key ? "incorrect role" : value);
    } else inputFlexible({ formalAnswer: question.id }, question.acceptedAnswers[0]);
  }
  clickFlexible({ action: "submit-formal-quiz" });
  const flexibleTestState = JSON.parse(flexibleDiagramMemory["language-grove-learning-v2"]);
  check(flexibleTestState.formalQuizResults[0].score === 14 && flexibleTestState.formalQuizResults[0].total === 15, "Flexible diagram fields were not scored independently");
  check(Boolean(flexibleTestState.reviewItems[flexibleQuestion.id]?.diagramAnswer), "Incorrect flexible diagram was not saved for review");
  clickFlexible({ action: "start-review" });
  check(flexibleDiagramNode.innerHTML.includes('data-review-part="' + flexibleQuestion.diagram.slots[0].key + '"'), "Flexible diagram review fields did not render");
  for (const [part, value] of Object.entries(flexibleQuestion.diagramAnswer)) inputFlexible({ reviewAnswer: "", reviewPart: part }, value);
  clickFlexible({ action: "submit-review" });
  const flexibleReviewState = JSON.parse(flexibleDiagramMemory["language-grove-learning-v2"]).reviewItems[flexibleQuestion.id];
  check(flexibleReviewState.intervalDays === 3 && flexibleReviewState.correctCount === 1, "Correct flexible diagram review did not advance the interval");
} catch (error) {
  errors.push("Assessment runtime smoke test failed: " + error.message);
}

for (const unit of course.units) {
  check(Boolean(unit.id && unit.number && unit.title && unit.question && unit.reason), "Unit " + (unit.id || "(unknown)") + " is missing required metadata");
  if (unit.status === "active") {
    check(Array.isArray(unit.lessons) && unit.lessons.length > 0, "Active unit " + unit.id + " has no authored lessons");
    check(unit.lessonCount === unit.lessons.length, "Active unit " + unit.id + " lessonCount does not match lessons.length");
    check(unit.lessons.filter((lesson) => lesson.toy).length >= 1, "Active unit " + unit.id + " needs at least one interactive mini-lab");
  }
  if (unit.status === "active" && unit.number !== "01") {
    const miniLabs = (unit.lessons || []).filter((lesson) => lesson.toy).length;
    check(miniLabs >= 3, "Active path " + unit.id + " needs at least three interactive mini-labs");
  }
  for (const [index, lesson] of (unit.lessons || []).entries()) {
    const prefix = unit.id + " lesson " + (index + 1);
    check(Boolean(lesson.title && lesson.question && lesson.explanation && lesson.misconception), prefix + " is missing core teaching content");
    check(Array.isArray(lesson.examples) && lesson.examples.length >= 2, prefix + " needs at least two examples");
    check(Boolean(lesson.practice && lesson.practice.prompt), prefix + " is missing a practice prompt");
    if (lesson.practice) {
      const p = lesson.practice;
      check(Array.isArray(p.options) && p.options.length >= 2, prefix + " needs at least two answer options");
      check(Number.isInteger(p.answer) && p.answer >= 0 && p.answer < (p.options || []).length, prefix + " has an invalid correct-answer index");
      check(Array.isArray(p.feedback) && p.feedback.length === (p.options || []).length, prefix + " feedback count must match option count");
      check(Boolean(p.transfer && p.transferAnswer), prefix + " needs a transfer task and answer rationale");
    }
    if (lesson.toy) {
      check(Array.isArray(lesson.toy.options) && lesson.toy.options.length >= 2, prefix + " toy needs at least two options");
      check(Number.isInteger(lesson.toy.answer) && lesson.toy.answer >= 0 && lesson.toy.answer < (lesson.toy.options || []).length, prefix + " toy has an invalid answer index");
      check(Boolean(lesson.toy.success && lesson.toy.failure), prefix + " toy needs success and failure feedback");
    }
    if (lesson.diagram) {
      check(Boolean(lesson.diagram.left?.subject && lesson.diagram.left?.predicate && lesson.diagram.connector && lesson.diagram.right?.subject && lesson.diagram.right?.predicate), prefix + " diagram is incomplete");
    }
    if (lesson.roleMap) {
      check(Array.isArray(lesson.roleMap) && lesson.roleMap.length >= 3, prefix + " role map needs at least three components");
      for (const item of lesson.roleMap) check(Boolean(item.role && item.value), prefix + " role map item is incomplete");
    }
    if (lesson.phraseDiagram) {
      const diagram = lesson.phraseDiagram;
      check(Boolean(diagram.sentence && diagram.mainSubject && diagram.mainVerb && diagram.preposition && diagram.object && diagram.phraseFunction), prefix + " phrase diagram is incomplete");
      check(Array.isArray(diagram.objectModifiers), prefix + " phrase diagram objectModifiers must be an array");
    }
  }
}

const html = read("index.html");
check(html.indexOf("./scope-coverage.js") < html.indexOf("./assessment-program.js") && html.indexOf("./assessment-program.js") < html.indexOf("./formal-assessments.js") && html.indexOf("./formal-assessments.js") < html.indexOf("./assessment-engine.js") && html.indexOf("./assessment-engine.js") < html.indexOf("./app.js"), "index.html must load scope coverage, assessment plan, formal bank, and engine before app.js");
for (const asset of ["curriculum.js", "assessments.js", "scope-coverage.js", "assessment-program.js", "formal-assessments.js", "assessment-engine.js", "app.js", "styles.css", "knowledge.html"]) {
  check(html.includes("./" + asset), "index.html does not load " + asset);
  check(fs.existsSync(path.join(root, asset)), "Missing referenced asset " + asset);
}
const knowledgeHtml = read("knowledge.html");
const knowledgeScript = read("knowledge.js");
check(knowledgeHtml.includes("./knowledge.js"), "knowledge.html must load knowledge.js");
check(knowledgeHtml.includes("markdown-it@14.1.0"), "knowledge.html must pin the Markdown renderer version");
check(knowledgeScript.includes("./KNOWLEDGE_REVIEW_GUIDE.md"), "knowledge.js must load the consolidated review guide");
try {
  new vm.Script(knowledgeScript, { filename: "knowledge.js" });
} catch (error) {
  errors.push("Knowledge guide runtime script is invalid: " + error.message);
}
check(html.includes("./knowledge.html"), "index.html must link to the knowledge review page");

if (errors.length) {
  console.error("Course validation failed:");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}

const authored = course.units.filter((unit) => Array.isArray(unit.lessons));
const lessons = authored.reduce((sum, unit) => sum + unit.lessons.length, 0);
const toys = authored.reduce((sum, unit) => sum + unit.lessons.filter((lesson) => lesson.toy).length, 0);
console.log("Course validation passed: " + course.units.length + " paths, " + authored.length + " authored paths, " + lessons + " lessons, " + toys + " interactive mini-labs, " + assessmentQuestionCount + " checkpoint questions, " + formalQuestionCount + " formal assessment questions, " + coverageIds.size + " scope coverage entries.");
