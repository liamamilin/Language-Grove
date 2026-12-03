# Language Grove

**An Interactive, Concept-First Language Learning Experience.**

Language Grove is an independent Chinese-language learning system rebuilding the full scope of Abeka Grade 5 Language through concept-first explanations, original examples, interactive practice, feedback, and transfer tasks.

## The one seed

**How can I communicate what I mean accurately, clearly, and effectively?**

Learning paths grow from this question. The curriculum map is the coverage audit; it is not the teaching order. Each learning path has its own question and introduces concepts only when they help explain something the learner could not yet explain.

## Current implementation

- CURRICULUM_MAP.md: scope coverage blueprint and acceptance criteria.
- curriculum.js: structured curriculum data, learning-path dependencies, official scope dimensions, and the first five fully written lessons.
- app.js: course portal, path navigation, lesson renderer, answer feedback, transfer prompts, and local progress.
- styles.css: responsive course and lesson interface.
- index.html: site shell and script loading.

The first learning path, Sentence Foundations, currently has five authored lessons:
1. Complete thought and sentence boundaries
2. Subject and Predicate
3. Simple vs. Complete Subject / Verb / Predicate
4. Four sentence purposes
5. Inverted questions and sentences beginning with There

Other paths are represented in the scope map and clearly marked as planned. They are not presented as completed lessons.

## Run locally

Open index.html in a browser. No build step is required.

## Deploy

GitHub Actions publishes the repository root to GitHub Pages on each push to main. In repository settings, set Pages → Build and deployment → Source → GitHub Actions.

## Content and source boundary

The course coverage is checked against Abeka's publicly available Grade 5 Scope & Sequence. Teaching explanations, examples, and interactive exercises are independently authored. This project is not affiliated with or endorsed by Abeka or Pensacola Christian College.

Related courses such as Reading, Penmanship, and Spelling / Vocabulary / Poetry are not silently merged into the Language course. Skills that the Language scope itself explicitly includes remain in scope.
