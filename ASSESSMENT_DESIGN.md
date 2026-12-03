# Language Grove — Assessment & Retrieval Design

## 1. Purpose

The assessment system answers a different question from the lesson pages:

- Lesson: Can the learner understand the explanation and complete a guided check?
- Path checkpoint: Can the learner retrieve and apply the important distinctions without seeing the lesson explanation?
- Spaced review: Can the learner still retrieve a concept after time has passed?
- Comprehensive assessment: Can the learner combine concepts across paths?
- Writing portfolio: Can the learner produce a complete piece of work for a real reader and purpose?

A checkpoint is a diagnostic, not a grade and not proof of full mastery.

## 2. Current implementation

The file **assessments.js** contains 44 independently authored checkpoint questions: three to five for each of the twelve active learning paths.

Each question has:

- **id**: stable question identifier.
- **lessonIndex**: the lesson whose concept the question checks.
- **prompt**: the question shown to the learner.
- **options** and **answer**: multiple-choice options and the zero-based correct answer index.
- **explanation**: why the answer is correct.

The learner submits the whole path checkpoint at once. Correct answers and explanations are revealed only after submission. Incorrect answers are added to the review queue.

## 3. Spaced-review schedule

The current schedule is deliberately simple and visible:

| Event | Next interval |
|---|---:|
| Incorrect in a checkpoint | 1 day |
| Correct on a review after a 1-day interval | 3 days |
| Correct on a review after a 3-day interval | 7 days |
| Correct on a review after a 7-day interval | 14 days |
| Correct on a review after a 14-day interval | 14 days |
| Incorrect during review | Reset to 1 day |

A correct review advances the interval. An incorrect review resets the interval and the consecutive-correct streak.

The review center distinguishes items that are due from items scheduled for later. When no item is due, the learner may choose to review an upcoming item early.

This is a first-pass deterministic schedule, not a claim that the intervals are optimal for every learner or every concept. Later versions can adapt intervals using response time, repeated errors, confidence, and concept difficulty.

## 4. Persistence and privacy boundary

Learning state is stored in the learner's browser using localStorage.

- Existing language-grove-progress-v1 path-completion data is migrated into the new learning record on first load.
- New state is stored under language-grove-learning-v2.
- The current implementation does not sync across browsers or devices.
- Clearing site data or browser storage can remove local progress.
- No account system, server-side learner profile, push reminder, or email reminder is implemented.

## 5. Data integrity rules

The automated validator must check:

1. Every active learning path has at least three checkpoint questions.
2. Every question ID is unique.
3. Every question has a prompt, at least two options, a valid answer index, and an explanation.
4. Every lessonIndex points to a real lesson in the same path.
5. The application JavaScript parses successfully.
6. index.html loads the assessment bank before app.js.

## 6. Current limitations

The 36 questions are a first diagnostic layer only.

Not yet implemented:

- The complete 37 Weekly Quizzes and 14 Biweekly Tests.
- Larger question pools and randomized equivalent forms.
- Coverage weighting and difficulty calibration.
- Short-answer, sentence analysis, diagramming, and writing-response scoring.
- A complete Book Report portfolio workflow for five reports.
- A complete Library Research Essay workflow and rubric.
- Teacher / parent review, exports, learner accounts, and cross-device synchronization.
- Automated reminders outside the website.

Do not describe the current 36-question bank as the official assessment program or as complete mastery measurement.

## 7. Next build sequence

1. Expand each path checkpoint into a question pool with multiple equivalent items per concept.
2. Define a blueprint mapping every official scope item to instruction, practice, checkpoint, and review questions.
3. Build weekly quizzes and biweekly tests from that blueprint, with cumulative retrieval across earlier paths.
4. Add written-response tasks, sentence diagramming, and analytic rubrics.
5. Build the five-report portfolio and the research essay workflow.
6. Add learner-facing history, progress trends, and export / backup.

The progression is:

**Learn → Retrieve → Diagnose → Review → Combine → Produce**

The assessment layer must test what was actually taught. It must not invent requirements or claim coverage because a question happens to share a vocabulary word with the scope map.
