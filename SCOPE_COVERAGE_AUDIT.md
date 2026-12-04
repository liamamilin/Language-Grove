# Language Grove — Grade 5 Language Scope Coverage Audit

**Audit basis:** Abeka 2026–2027 Homeschool Scope & Sequence, Grade 5, Language Arts: Language, printed pages 97–98.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf

## 1. Current implementation snapshot

- 12 learning paths.
- 85 authored lessons.
- 37 interactive mini-labs.
- 47 independent path-checkpoint questions.
- 193 independent formal weekly-quiz questions across Weeks 1–24.
- 120 independent cumulative-test questions across Tests 1–8.
- Browser-local quiz history and incorrect-answer review with 1 / 3 / 7 / 14-day intervals.
- Scope-level skill diagnosis from checkpoint, formal quiz, and spaced-review responses.
- Learner-facing Week 1–24 formal quizzes and Tests 1–8 with multiple-choice, short-answer, constrained editing, and structured diagramming responses.
- Machine-readable 37-week quiz and 14-test blueprint, deterministic scope-based question assembly, and readiness checks for item count plus response formats.

These counts describe authored software and content. They do not mean that every official scope item has passed final subject-matter review.

The machine-readable mapping is stored in **scope-coverage.js**. It currently contains 50 grouped scope entries, with lesson and assessment-question references where available. All 47 checkpoint questions, 193 formal weekly questions, and 120 cumulative test questions now map to at least one scope item. Of the 50 entries, 42 have linked questions and 8 do not; the 8 include 5 instructional scope gaps and 3 formal-assessment / portfolio requirements. The validator checks that every reference resolves to an existing lesson or question. Entries remain pending review until item-level content and assessment acceptance is complete.

## 2. Where the first teaching pass lives

| Official scope area | Language Grove paths | Current status |
|---|---|---|
| Sentences, clauses, sentence types, fragments, run-ons, compound structures | 01–02 | First teaching pass authored |
| Complements and sentence roles | 03 | First teaching pass authored |
| Eight parts of speech | 04–07 | First teaching pass authored; several subskills expanded in Paths 05–07 |
| Capitalization, punctuation, proofreader's marks | 08 | First teaching pass authored |
| Diction, word usage, inference, summary | 09–10 | First teaching pass authored |
| Paragraphs, outlines, persuasive writing, correspondence, reports, research essay | 11–12 | First teaching pass authored |

## 3. Gaps identified and addressed in the latest content pass

The following items were not explicit enough in the earlier lessons and have now received dedicated instruction, examples, or visual treatment:

- Compound Subjects and Compound Predicates, distinguished from Compound Sentences.
- Run-together sentence repair using sentence boundaries and introductory words with commas.
- Troublesome verb forms and the distinction between standard forms and accepted usage variants such as sneaked / snuck.
- Correct and effective verb choice.
- Pronoun-verb agreement, including common indefinite pronouns.
- Pronoun case in compound subjects and objects.
- Adverbs modifying adjectives and other adverbs.
- Irregular adjective comparison.
- Adjective + noun versus a compound noun, illustrated by black bird / blackbird.
- Prepositional phrase structure, including the preposition, its object, modifiers inside the object phrase, and the phrase's function in the sentence.
- Five-paragraph research essay organization.
- A Book Report checklist linking character traits to textual evidence.
- Capitalization of seasons versus months and capitalization of holidays.
- Commas after introductory words and around direct address.

The prepositional phrase lesson now has a visual structure diagram. The interjection lesson has a separate role map. Formal item mapping now also covers irregular plural nouns, noun categories and appositives, pronoun case, verb types and verb phrases, adjectives, and adverbs through Weeks 13–15 and Test 5.

## 4. Important distinction: teaching content versus assessed mastery

A topic appearing in an explanation is not yet proof that the learner can use it independently.

For each official scope item, final acceptance still requires:

1. An explicit explanation of the concept and its boundary.
2. More than one example, including a contrast or counterexample where useful.
3. A guided check with explanatory feedback.
4. A new-context transfer task.
5. A checkpoint or cumulative assessment item.
6. A review path for errors or weak retrieval.

The scope checkboxes in CURRICULUM_MAP.md therefore remain unchecked until the item-level audit is complete.

## 5. What is still not implemented

### Formal assessment program

The official Scope & Sequence lists:

- 37 Weekly Quizzes.
- 14 Biweekly Tests.
- 5 Book Reports.
- 1 Library Research Essay counted as a test grade.

Language Grove now has a machine-readable proposed 37-week schedule and 14 cumulative test windows in **assessment-program.js**, documented in **ASSESSMENT_PROGRAM.md**. This is our proposed teaching plan, not a claim to reproduce Abeka's unpublished week-by-week pacing.

The 47 path-checkpoint questions remain diagnostic checks attached to learning paths. A separate bank in **formal-assessments.js** now contains 193 independent questions for Weeks 1–24 (8, 8, 9, followed by twenty-one banks of 8 items) and 120 additional independent questions across Tests 1–8 (15 each). These are learner-facing sessions with multiple choice, short answer, constrained editing, and structured sentence-role diagrams. Attempts update scope-level evidence, and incorrect responses enter spaced review.

Current formal readiness is **24 of 37 weekly quizzes** and **8 of 14 cumulative tests**. The 14-test program has a separate item bank; they cannot count weekly quiz items as independent test questions. The remaining 13 weekly quizzes and 6 cumulative tests still need complete item banks and learner sessions.

### Writing portfolio

The Book Report lessons and checklist teach the process, but the application does not yet provide five complete report workspaces with saved drafts, submission states, feedback, and rubrics.

The research essay lessons teach the stages and a five-paragraph structure, but the application does not yet provide a complete essay workspace with draft history, source records, rubric-based review, and final submission.

### Assessment depth

Not yet implemented:

- Complete item banks and learner sessions for the remaining 13 weekly quizzes and 6 cumulative biweekly tests.
- Larger, calibrated question pools and equivalent forms for each concept.
- Fully populated cumulative retrieval across earlier paths.
- Freehand diagram drawing beyond the current structured answer fields.
- Rubric-scored writing responses with analytic rubrics.
- Teacher / parent review and progress exports.
- Cross-device learner accounts or server synchronization.
- External reminders for due reviews.

## 6. Next acceptance sequence

1. Review technical accuracy and answer keys for the first twenty-four formal weekly quizzes and eight cumulative tests.
2. Complete Weeks 25–27 with independent multi-format item banks and learner sessions.
3. Build the eighth separate cumulative test bank after Week 24 with new items and transfer tasks.
4. Close the 5 instructional scope entries that still have no linked assessment questions.
5. Continue through the remaining weekly quizzes and cumulative tests in scope-based blocks.
6. Implement five Book Report portfolio slots and the research essay workspace.
7. Only then begin marking individual scope requirements complete.

**Completion rule:** A path is not complete because it has lessons; a scope item is not complete because a keyword appears. Completion requires accurate teaching, independent retrieval, transfer, review, and a verified assessment.
