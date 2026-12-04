# Language Grove — Grade 5 Language Scope Coverage Audit

**Audit basis:** Abeka 2026–2027 Homeschool Scope & Sequence, Grade 5, Language Arts: Language, printed pages 97–98.

Source: https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/grade5.pdf

## 1. Current implementation snapshot

- 12 learning paths.
- 85 authored lessons.
- 37 interactive mini-labs.
- 47 independent path-checkpoint questions.
- 297 independent formal weekly-quiz questions across Weeks 1–37.
- 210 independent cumulative-test questions across Tests 1–14.
- Browser-local quiz history and incorrect-answer review with 1 / 3 / 7 / 14-day intervals.
- Scope-level skill diagnosis from checkpoint, formal quiz, and spaced-review responses.
- Learner-facing Week 1–37 formal quizzes and Tests 1–14 with multiple-choice, short-answer, constrained editing, structured diagramming where required, and rubric-guided long-form writing.
- Machine-readable 37-week quiz and 14-test blueprint, deterministic scope-based question assembly, and readiness checks for item count plus response formats.

These counts describe authored software and content. They do not mean that every official scope item has passed final subject-matter review.

The machine-readable mapping is stored in **scope-coverage.js**. It currently contains 50 grouped scope entries, with lesson and assessment-question references where available. All 47 checkpoint questions, 297 formal weekly questions, and 210 cumulative test questions now map to at least one scope item. Of the 50 entries, 47 have linked questions and 3 do not; the two instructional gaps (outlines/alliteration and persuasive writing) now have independent Week 37 and Test 14 questions. The remaining three entries are the assessment-program meta-requirement and the two unfinished portfolio workflows (five book reports and one research essay). Avoid Wordiness now has independent assessment items and explicit links to both the sentence and diction scope entries. The validator checks that every reference resolves to an existing lesson or question. Entries remain pending review until item-level content and assessment acceptance is complete.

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
- Diction: specific word choice, avoiding wordiness, synonyms, antonyms, homonyms, and using dictionary / thesaurus entries in context.
- Usage: selecting between / among, can / may, less / fewer, and amount / number from the actual relationship and noun countability.
- Inference: text-supported conclusions, evidence versus unsupported guesses, cause and effect versus sequence, and concise summaries.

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

The 47 path-checkpoint questions remain diagnostic checks attached to learning paths. A separate bank in **formal-assessments.js** now contains 297 independent questions for Weeks 1–37 (8, 8, 9, followed by thirty-four banks of 8 items) and 210 additional independent questions across Tests 1–14 (15 each). These are learner-facing sessions with multiple choice, short answer, constrained editing, structured sentence-role diagrams where required, and long-form writing. Objectively scored attempts update scope-level evidence and incorrect objective / constrained responses enter spaced review; writing self-assessment is stored separately and does not count as objective mastery evidence.

Current formal readiness is **37 of 37 weekly quizzes** and **14 of 14 cumulative tests**. The 14-test program has separate item banks; they cannot count weekly quiz items as independent test questions. Week 37 and Test 14 now assess paragraph unity, supporting details, transitions, outlines, alliteration, fact versus opinion, and persuasive writing. Writing responses are saved as browser-local drafts and use a separate four-criterion learner self-assessment rubric; the score is not treated as automated semantic grading or objective mastery evidence.

### Writing portfolio

The Book Report lessons and checklist teach the process, but the application does not yet provide five complete report workspaces with saved drafts, submission states, feedback, and rubrics.

The research essay lessons teach the stages and a five-paragraph structure, but the application does not yet provide a complete essay workspace with draft history, source records, rubric-based review, and final submission.

### Assessment depth

Not yet implemented:

- Larger, calibrated question pools and equivalent forms for each concept.
- Larger, calibrated question pools and equivalent forms for each concept.
- Fully populated cumulative retrieval across earlier paths.
- Freehand diagram drawing beyond the current structured answer fields.
- Automated semantic grading of long-form writing; the current rubric is an explicitly labelled learner self-assessment.
- Teacher / parent review and progress exports.
- Cross-device learner accounts or server synchronization.
- External reminders for due reviews.

## 6. Next acceptance sequence

1. Conduct the overall content and assessment quality review across all 507 formal questions and the six paragraph/composition lessons.
2. Verify answer keys, distractors, rubric anchors, lesson mappings, and the boundary between objective scores and writing self-assessment.
3. Complete the five Book Report workspaces with saved drafts, submission states, feedback, and rubrics.
4. Complete the Library Research Essay workspace with source records, draft history, and rubric-based review.
5. Only then begin marking individual portfolio and evaluation scope requirements complete.

**Completion rule:** A path is not complete because it has lessons; a scope item is not complete because a keyword appears. Completion requires accurate teaching, independent retrieval, transfer, review, and a verified assessment.
