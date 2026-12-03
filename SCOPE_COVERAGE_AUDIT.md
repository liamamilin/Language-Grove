# Language Grove — Grade 5 Language Scope Coverage Audit

**Audit basis:** Abeka 2026–2027 Homeschool Scope & Sequence, Grade 5, Language Arts: Language, printed pages 97–98.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf

## 1. Current implementation snapshot

- 12 learning paths.
- 85 authored lessons.
- 37 interactive mini-labs.
- 47 independent path-checkpoint questions.
- Browser-local quiz history and incorrect-answer review with 1 / 3 / 7 / 14-day intervals.
- Scope-level skill diagnosis from checkpoint and spaced-review responses.
- Machine-readable 37-week quiz and 14-test blueprint, deterministic scope-based question assembly, and readiness checks for item count plus response formats.

These counts describe authored software and content. They do not mean that every official scope item has passed final subject-matter review.

The machine-readable mapping is stored in **scope-coverage.js**. It currently contains 50 grouped scope entries, with lesson and checkpoint references where available. All 47 checkpoint questions now map to at least one scope item. Of the 50 entries, 37 have linked questions and 13 do not; the 13 include 10 instructional scope gaps and 3 formal-assessment / portfolio requirements. The validator checks that every reference resolves to an existing lesson or question. Entries remain pending review until item-level content and assessment acceptance is complete.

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

The prepositional phrase lesson now has a visual structure diagram. The interjection lesson has a separate role map.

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

The 47 current checkpoint questions are still diagnostic checks attached to learning paths. They are not the full weekly / biweekly assessment bank. The assessment engine can assemble deterministic scope-based forms and the dashboard reports readiness, but a form is only ready when it meets both its target question count and required response formats. Current checkpoint items are multiple-choice only, so **0 of 37 weekly quizzes and 0 of 14 tests are formally ready**.

### Writing portfolio

The Book Report lessons and checklist teach the process, but the application does not yet provide five complete report workspaces with saved drafts, submission states, feedback, and rubrics.

The research essay lessons teach the stages and a five-paragraph structure, but the application does not yet provide a complete essay workspace with draft history, source records, rubric-based review, and final submission.

### Assessment depth

Not yet implemented:

- Full interactive sessions and complete item banks for the 37 weekly quizzes and 14 cumulative biweekly tests.
- Required short-answer, editing, diagramming, and writing items for each scheduled assessment.
- Multiple equivalent question forms for each concept.
- Fully populated cumulative retrieval across earlier paths.
- Short-answer and sentence-diagramming assessment sessions.
- Scored writing responses with analytic rubrics.
- Teacher / parent review and progress exports.
- Cross-device learner accounts or server synchronization.
- External reminders for due reviews.

## 6. Next acceptance sequence

1. Close the 10 instructional scope entries that still have no linked checkpoint questions.
2. Review technical accuracy and answer keys for every authored lesson and checkpoint question.
3. Expand tagged item pools with short-answer, editing, diagramming, and writing formats until each weekly / biweekly readiness check passes.
4. Implement the learner-facing weekly quiz and cumulative test sessions from the machine-readable blueprint.
5. Implement five Book Report portfolio slots and the research essay workspace.
6. Only then begin marking individual scope requirements complete.

**Completion rule:** A path is not complete because it has lessons; a scope item is not complete because a keyword appears. Completion requires accurate teaching, independent retrieval, transfer, review, and a verified assessment.
