# Language Grove — Assessment & Retrieval Design

## 1. Purpose

The assessment system answers a different question from lesson pages:

- **Lesson practice:** Can the learner follow the explanation and complete a guided check?
- **Path checkpoint:** Can the learner retrieve and apply key distinctions without seeing the lesson explanation?
- **Spaced review:** Can the learner still retrieve a concept after time has passed?
- **Weekly quiz:** Can the learner consolidate the current learning block while retrieving earlier material?
- **Biweekly test:** Can the learner combine concepts across paths and transfer them to unfamiliar examples?
- **Writing portfolio:** Can the learner produce a complete piece of work for a real reader and purpose?

A checkpoint is a diagnostic, not a grade and not proof of full mastery.

## 2. Current implementation

The file **assessments.js** contains **47 independently authored checkpoint questions** across all 12 active learning paths (3–5 questions per path).

Each question has:

- `id`: stable question identifier.
- `lessonIndex`: lesson whose concept the question checks.
- `prompt`: question shown to the learner.
- `options` and `answer`: multiple-choice options and zero-based correct answer index.
- `explanation`: why the answer is correct.

The learner submits a whole path checkpoint. Correct answers and explanations are revealed after submission. Incorrect answers are added to the review queue.

The **assessment-engine.js** module maps checkpoint question IDs to the exact scope items listed in **scope-coverage.js**. Every checkpoint answer and every spaced-review answer updates the linked skill evidence. The assessment center displays observed, developing, needs-review, secure, and not-yet-assessed states. A skill is marked secure only after at least three distinct question IDs, at least 80% accuracy across those distinct items, and two consecutive correct answers to different questions. Repeating the same item during spaced review counts as retrieval practice but cannot by itself establish independent mastery. One correct answer is treated as an initial observation, not mastery. Scope items without linked questions remain explicitly unassessed.

The course currently has 85 authored lessons and 37 interactive mini-labs. These are lesson-level learning materials, not a substitute for formal assessment forms.

## 3. Spaced-review schedule

| Event | Next interval |
|---|---:|
| Incorrect in a checkpoint | 1 day |
| Correct on a review after a 1-day interval | 3 days |
| Correct on a review after a 3-day interval | 7 days |
| Correct on a review after a 7-day interval | 14 days |
| Correct on a review after a 14-day interval | 14 days |
| Incorrect during review | Reset to 1 day |

A correct review advances the interval. An incorrect review resets the interval and consecutive-correct streak.

This is a deterministic first-pass schedule, not a claim that the intervals are optimal for every learner or concept. Later versions can adapt intervals using response time, repeated errors, confidence, and concept difficulty.

## 4. Persistence and privacy boundary

Learning state is stored in the learner's browser using `localStorage`.

- Existing `language-grove-progress-v1` path-completion data is migrated into the new learning record on first load.
- New state is stored under `language-grove-learning-v2`.
- The current implementation does not sync across browsers or devices.
- Clearing site data or browser storage can remove local progress.
- No account system, server-side learner profile, push reminder, or email reminder is implemented.

## 5. Assessment program blueprint

See **ASSESSMENT_PROGRAM.md** for the proposed 37-week sequence and 14-test cumulative plan. The same plan is now represented in **assessment-program.js**, with each week and test linked to exact scope-item IDs.

Important boundary: the public Scope & Sequence establishes the required counts (37 Weekly Quizzes and 14 Biweekly Tests), but it does not establish the exact week-by-week distribution in this project. The schedule in that file is a proposed Language Grove teaching plan, not a claim about Abeka's original pacing.

The blueprint defines:
- 8–10 items per weekly quiz, including current learning, earlier retrieval, and transfer.
- 15–20 items plus a constructed-response task per biweekly test.
- Cumulative coverage, varied response formats, skill-level feedback, and traceable item metadata.
- Proposed mastery bands for instructional use only, not official Abeka grading thresholds.

The deterministic scope-based assembly function and readiness dashboard are implemented. They count distinct mapped questions and refuse to mark a form ready until the target pool size is met. They also enforce the required response formats (for example, a diagramming or writing task); having eight multiple-choice questions alone is not enough. The current 47-question checkpoint bank is multiple-choice only, so no weekly quiz or biweekly test is yet formally ready. The weekly quizzes and biweekly tests are **not yet populated to their required sizes or available as learner test sessions**. Do not present the blueprint or readiness dashboard as a completed assessment bank.

## 6. Data integrity rules

The automated validator checks:

1. Every active learning path has at least three checkpoint questions.
2. Every question ID is unique.
3. Every question has a prompt, at least two options, a valid answer index, and an explanation.
4. Every `lessonIndex` points to a real lesson in the same path.
5. Every active path is represented in the scope coverage matrix.
6. Every coverage reference points to a valid path, lesson, or question.
7. The application JavaScript parses successfully.
8. `index.html` loads the assessment bank before `app.js`.

## 7. Current limitations

Not yet implemented:

- The full bank of 37 weekly quizzes and 14 biweekly tests, with sufficient tagged items for every scheduled assessment.
- Larger question pools and calibrated equivalent forms.
- Randomized but reproducible assessment forms.
- Comprehensive cross-path tests and explicit coverage weighting.
- Short-answer, sentence analysis, diagramming, and writing-response scoring.
- A complete Book Report portfolio workflow for five reports.
- A complete Library Research Essay workflow and rubric.
- Teacher / parent review, exports, learner accounts, and cross-device synchronization.
- Automated reminders outside the website.

## 8. Next build sequence

1. Turn the proposed 37-week and 14-test blueprint into machine-readable assessment slots.
2. Expand checkpoint concepts into tagged item pools with equivalent variants.
3. Link every item to exact scope-coverage IDs and source lessons.
4. Implement quiz and test sessions with saved attempts, scoring, and skill diagnosis.
5. Add written-response tasks, sentence diagramming, and analytic rubrics.
6. Build the five-report portfolio and the research essay workflow.
7. Add learner-facing history, progress trends, and export / backup.

The current skill diagnostic only covers scope items that already have linked checkpoint questions. It does not claim that all official scope requirements have been assessed. The weekly and biweekly blueprint remains a plan until its tagged item pools and sessions are implemented.

The progression is:

**Learn → Retrieve → Diagnose → Review → Combine → Produce**

The assessment layer must test what was actually taught. It must not invent requirements or claim coverage because a question happens to share a vocabulary word with the scope map.
