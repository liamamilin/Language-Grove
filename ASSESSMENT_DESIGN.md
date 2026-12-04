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

The file **assessments.js** contains **47 independently authored checkpoint questions** across all 12 active learning paths (3–5 questions per path). These remain short diagnostic checks attached to the learning paths.

The separate **formal-assessments.js** bank now contains **297 independently authored questions** across all thirty-seven weekly quizzes (8, 8, 9, followed by thirty-four banks of 8 items) and **210 new questions** across all fourteen cumulative tests (15 each). The cumulative test bank is separate from the weekly bank; no weekly question is reused as a supposedly independent test item. Formal sessions assemble only from their own dedicated banks; diagnostic checkpoint questions are not silently substituted to fill a formal assessment. Week 31–33 added items for capitalization, end marks, quotation marks, commas, apostrophes, colons, semicolons, and proofreading. Week 34–36 add precise diction, word relationships, dictionary and thesaurus use, usage distinctions, evidence-based inference, cause and effect, and concise summaries. Test 11 covers Weeks 31–32, Test 12 covers Weeks 33–34, and Test 13 covers Weeks 35–36. The formal sessions support:

- **Multiple choice:** one keyed option.
- **Short answer:** constrained term or phrase with normalized case / whitespace matching.
- **Editing:** a specific sentence transformation with an explicit accepted answer.
- **Structured diagramming:** labelled role fields for Subjects, Predicates, complements, Prepositions, and their Objects; current diagrams support three to six fields and are scored field by field.
- **Long-form writing:** a saved text response plus a four-criterion analytic rubric (claim, reasons and evidence, organization, and clarity), with five anchored levels from 0–4 for each criterion. The learner selects the self-assessment ratings; the application calculates and stores the rubric total separately from objective scores.

Each item has a stable ID, source lesson, prompt, response format, answer key, explanation, and a scope mapping in **scope-coverage.js**. The learner-facing session saves attempts and unfinished drafts in browser-local storage, restores drafts when a learner reopens an assessment, scores objective and constrained responses, updates linked skill evidence for those scored responses, and adds incorrect objective / constrained answers to the spaced-review queue. Long-form writing responses and self-rubric ratings are saved in the formal result but do not update objective skill evidence or enter the wrong-answer queue.

Editing questions are deliberately constrained so that the automatic answer key does not claim to judge every possible free-form sentence. A grammatically valid alternative not listed in the accepted answer set may still be marked for review; the learner should compare it with the explanation rather than treating the automated mark as an absolute judgment.

The **assessment-engine.js** module maps checkpoint and formal assessment question IDs to the exact scope items listed in **scope-coverage.js**. Every checkpoint answer and every spaced-review answer updates the linked skill evidence. The assessment center displays observed, developing, needs-review, secure, and not-yet-assessed states. A skill is marked secure only after at least three distinct question IDs, at least 80% accuracy across those distinct items, and two consecutive correct answers to different questions. Repeating the same item during spaced review counts as retrieval practice but cannot by itself establish independent mastery. One correct answer is treated as an initial observation, not mastery. Scope items without linked questions remain explicitly unassessed.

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

The deterministic scope-based assembly function and readiness dashboard are implemented. Each weekly quiz reads only its own item bank; cumulative tests read their separate test bank. Readiness requires both the target number of distinct questions and every required response format.

Current status: **all 37 weekly quizzes and all 14 cumulative tests are ready and available as learner sessions.** The weekly banks contain 297 questions; the cumulative test banks contain 210 additional independent questions. Both assessment types support multiple choice, short answer, constrained editing, and writing where required; structured diagramming remains available in the earlier assessments. Week 37 and Test 14 now have independent banks and resumable writing tasks. Writing rubric totals are learner self-assessments, not automatic semantic grades, and remain separate from objective correctness and skill-mastery evidence.

## 6. Data integrity rules

The automated validator checks:

1. Every active learning path has at least three checkpoint questions.
2. Every question ID is unique.
3. Every question has a prompt, at least two options, a valid answer index, and an explanation.
4. Every `lessonIndex` points to a real lesson in the same path.
5. Every active path is represented in the scope coverage matrix.
6. Every coverage reference points to a valid path, lesson, or question.
7. The application JavaScript parses successfully.
8. `index.html` loads the checkpoint bank, scope map, assessment plan, formal bank, and engine before `app.js`.
9. Every formal question has a unique ID, valid source lesson, supported response format, answer key, and scope mapping.
10. All thirty-seven weekly quizzes and fourteen cumulative tests assemble to their exact target counts, preserve independent item banks, and support all required formats.
11. Runtime tests cover writing draft persistence, draft restoration, rubric completeness, separate writing scores, and exclusion of self-ratings from objective skill evidence.
12. Runtime tests cover formal quiz scoring, persistence, scope evidence, and written-response review.

## 7. Current limitations

Not yet implemented:

- Larger question pools and calibrated equivalent forms.
- Randomized but reproducible assessment forms.
- Comprehensive cross-path tests and explicit coverage weighting.
- Freehand sentence-diagram drawing and automated semantic grading of long-form writing. The current writing rubric is an explicit learner self-assessment, not an AI or teacher judgment; diagramming uses structured answer fields, while short-answer and editing checks use constrained accepted-answer sets.
- A complete Book Report portfolio workflow for five reports.
- A complete Library Research Essay workflow and rubric.
- Teacher / parent review, exports, learner accounts, and cross-device synchronization.
- Automated reminders outside the website.

## 8. Next build sequence

1. Conduct the overall content and assessment quality review across all 507 formal questions, including answer-key accuracy, distractor quality, source-lesson alignment, and equivalent-form coverage.
2. Review the Week 37 and Test 14 writing prompts and self-assessment rubric against the taught paragraph, outline, alliteration, fact/opinion, and persuasion lessons.
3. Build the five Book Report workspaces, including saved drafts, submission states, feedback, and rubrics.
4. Build the Library Research Essay workspace, including source records, draft history, and rubric-based review.
5. Only then begin marking individual portfolio and evaluation scope requirements complete.
6. Add learner-facing history, progress trends, and export / backup.

The current skill diagnostic only covers scope items that already have linked checkpoint or formal assessment questions. It does not claim that all official scope requirements have been assessed. All thirty-seven weekly and fourteen biweekly assessment sessions and their tagged item pools are now implemented; they still require the planned overall content-quality review, and the portfolio workflows remain incomplete.

The progression is:

**Learn → Retrieve → Diagnose → Review → Combine → Produce**

The assessment layer must test what was actually taught. It must not invent requirements or claim coverage because a question happens to share a vocabulary word with the scope map.
