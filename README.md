# Language Grove

**An Interactive, Concept-First Language Learning Experience.**

Language Grove is an independent Chinese-language learning system rebuilding the full scope of Abeka Grade 5 Language through concept-first explanations, original examples, interactive practice, feedback, and transfer tasks.

## The one seed

**How can I communicate what I mean accurately, clearly, and effectively?**

Learning paths grow from this question. The curriculum map is the coverage audit; it is not the teaching order. Each learning path has its own question and introduces concepts only when they help explain something the learner could not yet explain.

## Current implementation

- CURRICULUM_MAP.md: full scope coverage blueprint and acceptance criteria.
- KNOWLEDGE_REVIEW_GUIDE.md: one-place Grade 5 Language master review guide consolidating the 85 lessons, core concepts, rules, distinctions, exceptions, writing structures, and quick-reference tables.
- knowledge.html / knowledge.js: website reading page for the master guide, with a generated chapter directory and responsive tables.
- ASSESSMENT_PROGRAM.md: proposed 37-week quiz sequence and 14-test cumulative assessment blueprint.
- assessment-program.js: machine-readable week-by-week scope mapping and 14 cumulative test windows.
- formal-assessments.js: 507 independently authored formal questions across all thirty-seven weekly quizzes and fourteen cumulative tests.
- ASSESSMENT_DESIGN.md: checkpoint/review behavior, data rules, limitations, and next build sequence.
- assessment-engine.js: maps checkpoint and formal responses to official scope items, calculates evidence-based skill status, and assembles deterministic assessment forms.
- SCOPE_COVERAGE_AUDIT.md: verified content additions, remaining gaps, and completion rules.
- scope-coverage.js: machine-readable mapping from grouped official scope items to lessons and checkpoint/formal assessment questions.
- curriculum.js: 12 learning paths, official scope audit dimensions, and authored lesson content.
- app.js: course portal, path navigation, lesson renderer, answer feedback, transfer prompts, mini-labs, structural maps, local progress, skill diagnostics, formal weekly and cumulative assessment sessions, structured diagramming, resumable writing drafts, and separate rubric self-assessment.
- styles.css: responsive course, lesson, mini-lab, structural diagram, and long-form writing rubric interface.
- scripts/validate-course.mjs: validates curriculum structure, lesson data, assessment mappings, skill diagnosis, and runtime behavior before deployment.
- .github/workflows/pages.yml: runs the content validator before publishing to GitHub Pages.

### Assessment diagnostics

The assessment center tracks objectively scored evidence at the scope-item level and reports readiness for all 37 weekly quizzes and 14 cumulative tests. Checkpoint, objectively scored formal quiz, and spaced-review answers update linked skill records; long-form writing self-assessment is stored separately and does not count as objective mastery evidence. A skill is marked **secure** only after at least three distinct question IDs, at least 80% accuracy across those distinct items, and two consecutive correct responses to different questions. Repeating one review question improves retrieval practice but does not count as independent mastery evidence.

All 37 formal weekly quizzes are learner-facing and contain 297 independently authored questions (8, 8, 9, followed by thirty-four banks of 8). The 14 cumulative tests have a separate bank of 210 new questions (15 each). Together, the banks contain 507 independent formal questions across 51 learner-facing sessions. Assessment formats include multiple choice, short answer, constrained editing, structured diagramming where required, and long-form writing. Week 8 diagrams use five clause-structure fields; Week 12 and Test 4 use flexible diagrams with three to six role fields. Attempts and unfinished drafts are saved in browser-local storage. Incorrect objective and constrained-response answers enter spaced review; long-form writing uses a separate learner-scored rubric and does not count as automatically graded mastery evidence. Current readiness is **37 / 37 weekly quizzes** and **14 / 14 cumulative tests** (**507 independent formal questions**). The cumulative tests have separate item banks and do not borrow weekly questions to falsely claim readiness. Week 22–24 added independent practice for troublesome verbs, plural nouns, noun types, and appositives. Week 25–27 add pronoun case and reference, adjective forms and comparison, and adjective/adverb distinctions. Week 28–30 add adverb comparison and negatives, prepositional phrase functions, and preposition/adverb/conjunction distinctions. Week 31–33 add capitalization, end marks, quotation marks, commas, apostrophes, colons, semicolons, and proofreading. Week 34–36 add precise diction, word relationships, dictionary and thesaurus use, usage distinctions, evidence-based inference, cause and effect, and concise summaries. Test 11 assesses Weeks 31–32; Test 12 assesses Weeks 33–34; Test 13 assesses Weeks 35–36.

### Authored lessons

**Path 01 — Sentence Foundations (6 lessons)**
1. Complete thought and sentence boundaries
2. Subject and Predicate
3. Simple vs. Complete Subject / Verb / Predicate
4. Four sentence purposes
5. Inverted questions and sentences beginning with There
6. Compound Subjects and Compound Predicates

**Path 02 — Clauses and Sentence Structures (6 lessons)**
1. Clause: finding multiple subject–predicate structures
2. Independent vs. Dependent Clauses
3. Simple, Compound, and Complex Sentences
4. Sentence Fragments
5. Run-on Sentences, Fused Sentences, and Comma Splices
6. Compound sentence structure diagramming

**Path 03 — Complements and Prepositional Objects (6 lessons)**
1. Direct Objects
2. Indirect Objects
3. Predicate Nominatives
4. Predicate Adjectives
5. Objects of Prepositions
6. Identifying sentence roles together

**Path 04 — Eight Parts of Speech (9 lessons)**
1. Parts of Speech as contextual word functions
2. Nouns
3. Pronouns
4. Verbs
5. Adjectives
6. Adverbs
7. Prepositions
8. Conjunctions
9. Interjections

**Path 05 — Verbs and Subject-Verb Agreement (9 lessons)**
1. Action, Linking, and Helping Verbs
2. Helping Verb Groups and Verb Phrases
3. Four Principal Parts
4. Present, Past, and Future
5. Verb-ending Spelling Rules
6. Irregular Verb Forms
7. Subject-Verb Agreement
8. Troublesome Verb Forms
9. Correct and Effective Verbs

**Path 06 — Nouns, Pronouns, and Modifiers (9 lessons)**
1. Singular and Plural Nouns
2. Common, Proper, Compound, and Abstract Nouns; Appositives
3. Pronoun Cases
4. Antecedents and Pronoun Types
5. Articles, Possessive and Proper Adjectives
6. Degrees of Adjective Comparison
7. Adjective vs. Adverb; Good / Well
8. Adverb Comparison and Negatives
9. Pronoun-Verb Agreement

**Path 07 — Prepositions, Conjunctions, and Interjections (7 lessons)**
1. Prepositions and Prepositional Phrases
2. Preposition vs. Adverb
3. Adjective Phrases vs. Adverb Phrases
4. Coordinating Conjunctions
5. Subordinating and Correlative Conjunctions
6. Interjection Punctuation and Structure
7. Prepositional Phrase Diagramming

**Path 08 — Mechanics: Capitalization and Punctuation (8 lessons)**
1. Sentence beginnings and the pronoun I
2. Proper nouns, names, titles, dates, places, and Abeka's capitalization style
3. Title capitalization and titles
4. Periods, question marks, exclamation points, and abbreviations
5. Quotation marks and direct quotations
6. Comma rules
7. Apostrophes, colons, semicolons, and underlining
8. Proofreader's marks

**Path 09 — Diction and Word Usage (5 lessons)**
1. Specific words and avoiding wordiness
2. Synonyms, antonyms, and homonyms
3. Dictionary and thesaurus use
4. Between / among; can / may
5. Less / fewer; amount / number

**Path 10 — Inference, Evidence, and Summary (4 lessons)**
1. Inference from textual clues
2. Evidence vs. unsupported guesses
3. Cause and effect vs. mere sequence
4. Summarizing without retelling every detail

**Path 11 — Paragraphs and Persuasive Writing (6 lessons)**
1. Topic Sentence and Paragraph Unity
2. Supporting Details and Concluding Sentence
3. Transitional Words
4. Topic and Sentence Outlines
5. Alliteration
6. Fact vs. Opinion and Persuasive Paragraphs

**Path 12 — Real Writing Projects (10 lessons)**
1. Writing Process
2. Friendly Letters, Postcards, and Thank-you Notes
3. Business Letters and Email
4. Book Reports with Character Sketches
5. Library Research Questions and Sources
6. Note Cards and Bibliography Cards
7. Preliminary / Final Outlines and Drafting
8. Research Essay Final Review and Delivery
9. Five-Paragraph Research Essay Structure
10. Book Report Checklist and Portfolio Planning

Path 01 includes one interactive mini-lab; Paths 02–09 and 11 each include three; Path 10 includes four; Path 12 includes five. Path 02 includes a compound-sentence structure map; Path 03 includes a sentence-role map; Path 07 includes an interjection role map and a prepositional phrase diagram.

The current implementation contains 85 authored lessons and 37 interactive mini-labs across all 12 learning paths. This means the first authored teaching pass now exists for every path; it does **not** mean the course has passed final completeness review. The curriculum coverage checkboxes remain open until each requirement is verified against the source, taught with examples, practiced, assessed, and connected to review.

Implemented in this phase: 47 path-checkpoint questions (3–5 per active path), a checkpoint assessment center, local quiz history, an incorrect-answer queue, and a first-pass spaced-review schedule (1 / 3 / 7 / 14 days). See ASSESSMENT_DESIGN.md. This is diagnostic infrastructure, not the complete assessment program.

Still outstanding: expanded equivalent question pools, comprehensive cross-path tests, and complete portfolio workflows and rubrics for five book reports and one library research essay. Long-form writing in the formal tests is now supported with browser-local drafts and a four-criterion self-assessment rubric; automated semantic grading and teacher / parent review are not claimed. The current review queue is browser-local and does not send external reminders.

The next-lesson action requires the learner to answer the lesson check correctly and complete any associated mini-lab.

## Run locally

Open index.html in a browser. No build step is required. To validate the curriculum data with Node.js 22 or later, run:

`node scripts/validate-course.mjs`

## Deploy

GitHub Actions publishes the repository root to GitHub Pages on each push to main. The workflow runs the curriculum validator before uploading the site. In repository settings, set Pages → Build and deployment → Source → GitHub Actions.

## Content and source boundary

The course coverage is checked against Abeka's publicly available Grade 5 Scope & Sequence. Teaching explanations, examples, and interactive exercises are independently authored. This project is not affiliated with or endorsed by Abeka or Pensacola Christian College.

Related courses such as Reading, Penmanship, and Spelling / Vocabulary / Poetry are not silently merged into the Language course. Skills that the Language scope itself explicitly includes remain in scope.
