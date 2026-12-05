const app = document.querySelector("#app");
const course = window.LG_COURSE;
const LEGACY_STORE = "language-grove-progress-v1";
const STORE = "language-grove-learning-v2";
const DAY_MS = 24 * 60 * 60 * 1000;

function emptyLearning() {
  return { completedUnits: {}, completedLessons: {}, reviewItems: {}, quizResults: [], formalQuizResults: [], formalQuizDrafts: {}, skillStats: {} };
}
function loadLearning() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    if (saved && typeof saved === "object" && saved.completedUnits) {
      return {
        ...emptyLearning(),
        ...saved,
        completedUnits: saved.completedUnits || {},
        completedLessons: saved.completedLessons || {},
        reviewItems: saved.reviewItems || {},
        quizResults: Array.isArray(saved.quizResults) ? saved.quizResults : [],
        formalQuizResults: Array.isArray(saved.formalQuizResults) ? saved.formalQuizResults : [],
        formalQuizDrafts: saved.formalQuizDrafts && typeof saved.formalQuizDrafts === "object" ? saved.formalQuizDrafts : {},
        skillStats: saved.skillStats && typeof saved.skillStats === "object" ? saved.skillStats : {}
      };
    }
  } catch {}
  try {
    const legacy = JSON.parse(localStorage.getItem(LEGACY_STORE) || "{}");
    return { ...emptyLearning(), completedUnits: legacy && typeof legacy === "object" ? legacy : {} };
  } catch {
    return emptyLearning();
  }
}
let learning = loadLearning();
const initialPage = window.location?.search?.includes("page=assessment-center") ? "assessment-center" : "home";
let view = {
  page: initialPage === "assessment-center" ? "assessment-center" : "home", unitId: null, lessonIndex: 0, answer: null, toyAnswer: null,
  transferOpen: false, quizAnswers: {}, quizSubmitted: false,
  quizUnitId: null, formalQuizId: null, formalQuizAnswers: {}, formalQuizSubmitted: false, formalQuizQuestions: [],
  reviewQueue: [], reviewIndex: 0, reviewSelected: null, reviewAnswer: "",
  reviewSubmitted: false
};
const assessments = window.LG_ASSESSMENTS?.checkpoints || {};
const assessmentEngine = window.LG_ASSESSMENT_ENGINE;
const formalAssessments = window.LG_FORMAL_ASSESSMENTS || { weeklyQuizzes: {} };
const assessmentProgram = window.LG_ASSESSMENT_PROGRAM;
const scopeCoverage = window.LG_SCOPE_COVERAGE?.items || [];
const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const doneCount = () => Object.values(learning.completedUnits).filter(Boolean).length;
const totalLessons = course.units.reduce((n,u)=>n+(u.lessons?.length || u.lessonCount || 0),0);
const unitDone = id => !!learning.completedUnits[id];
const lessonKey = (unitId, index) => unitId + ":" + index;
const lessonDone = (unitId, index) => !!learning.completedLessons[lessonKey(unitId,index)];
const firstIncompleteLessonIndex = unit => {
  const index = (unit.lessons || []).findIndex((_,i)=>!lessonDone(unit.id,i));
  return index < 0 ? 0 : index;
};
const save = () => localStorage.setItem(STORE, JSON.stringify(learning));
const button = (label, action, cls="button") => '<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const completionPct = () => Math.round(doneCount()/course.units.length*100);
const allReviewItems = () => Object.values(learning.reviewItems).sort((a,b)=>a.dueAt-b.dueAt);
const dueReviewItems = () => allReviewItems().filter(item=>item.dueAt<=Date.now());
const formatDate = timestamp => new Date(timestamp).toLocaleDateString("zh-CN",{month:"short",day:"numeric"});

function recordWrongAnswer(question, unit) {
  const now = Date.now();
  const old = learning.reviewItems[question.id] || { wrongCount: 0, correctCount: 0 };
  learning.reviewItems[question.id] = {
    id: question.id,
    unitId: unit.id,
    unitTitle: unit.title,
    lessonIndex: question.lessonIndex,
    prompt: question.prompt,
    options: Array.isArray(question.options) ? question.options.slice() : [],
    format: question.format || (Array.isArray(question.options) ? "multiple_choice" : "short_answer"),
    answer: question.answer ?? (question.acceptedAnswers || [])[0] ?? null,
    acceptedAnswers: Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers.slice() : [],
    diagram: question.diagram ? {...question.diagram, slots: Array.isArray(question.diagram.slots) ? question.diagram.slots.map(slot=>({...slot})) : []} : null,
    diagramAnswer: question.diagramAnswer ? {...question.diagramAnswer} : null,
    explanation: question.explanation,
    wrongCount: old.wrongCount + 1,
    correctCount: 0,
    intervalDays: 1,
    dueAt: now + DAY_MS,
    lastResult: "wrong",
    lastSelected: question.lastSelected,
    scopeIds: assessmentEngine?.scopeIdsForQuestion(question.id) || old.scopeIds || [],
    lastReviewedAt: old.lastReviewedAt || null
  };
}
function normalizeShortAnswer(value) {
  return String(value ?? "").trim().toLowerCase().replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
}
function normalizeEditedAnswer(value) {
  return String(value ?? "").trim().toLowerCase()
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/\s*\|\s*/g, " | ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/\s+/g, " ");
}
function formalAnswerCorrect(question, response) {
  if (question.format === "writing") return null;
  if (question.format === "multiple_choice" || Array.isArray(question.options) && question.options.length) return Number(response) === question.answer;
  if (question.format === "diagramming") {
    const expected=question.diagramAnswer||{};
    return Object.keys(expected).length>0 && Object.entries(expected).every(([key,value])=>normalizeShortAnswer(response?.[key])===normalizeShortAnswer(value));
  }
  const accepted = Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length ? question.acceptedAnswers : question.answer != null ? [question.answer] : [];
  const normalize = question.format === "editing" ? normalizeEditedAnswer : normalizeShortAnswer;
  return accepted.some(answer => normalize(answer) === normalize(response));
}
function formalAnswerComplete(question, response) {
  if (question.format === "multiple_choice" || Array.isArray(question.options) && question.options.length) return Number.isInteger(response);
  if (question.format === "diagramming") {
    const keys=Object.keys(question.diagramAnswer||{});
    return keys.length>0 && keys.every(key=>typeof response?.[key]==="string"&&response[key].trim().length>0);
  }
  if (question.format === "writing") {
    const text=typeof response?.text==="string"?response.text:"";
    const minWords=Number.isInteger(question.minWords)?question.minWords:1;
    return writingWordCount(text)>=minWords && writingRubricScore(question,response).complete;
  }
  return typeof response === "string" && response.trim().length > 0;
}
function writingWordCount(value) { return String(value??"").trim().split(/\s+/).filter(Boolean).length; }
function writingRubricScore(question,response) {
  const criteria=Array.isArray(question.rubric?.criteria)?question.rubric.criteria:[];
  const ratings=response?.rubric&&typeof response.rubric==="object"?response.rubric:{};
  const complete=criteria.length>0&&criteria.every(item=>Number.isInteger(ratings[item.id])&&ratings[item.id]>=0&&ratings[item.id]<=4);
  const score=criteria.reduce((sum,item)=>sum+(Number.isInteger(ratings[item.id])&&ratings[item.id]>=0&&ratings[item.id]<=4?ratings[item.id]:0),0);
  return {score,maxScore:criteria.length*4,complete,ratings};
}
function writingRubricMarkup(question,response,disabled) {
  const criteria=Array.isArray(question.rubric?.criteria)?question.rubric.criteria:[];
  const ratings=response?.rubric&&typeof response.rubric==="object"?response.rubric:{};
  const text=typeof response?.text==="string"?response.text:"";
  const disabledAttr=disabled?"disabled":"";
  const minWords=Number.isInteger(question.minWords)?question.minWords:1;
  const levelsFor=criterion=>'<details class="writing-rubric-levels"><summary>查看 0–4 分评分描述</summary><ol>'+criterion.levels.map((level,index)=>'<li><strong>'+index+' 分：</strong>'+esc(level)+'</li>').join("")+'</ol></details>';
  return '<div class="writing-task">'+
    (question.sourceMaterial?'<div class="writing-source"><strong>写作材料</strong><p>'+esc(question.sourceMaterial)+'</p></div>':"")+
    '<textarea class="formal-answer-input writing-response" rows="9" data-formal-answer="'+esc(question.id)+'" placeholder="'+esc(question.placeholder||"Write your response")+'" '+disabledAttr+'>'+esc(text)+'</textarea>'+
    '<div class="writing-meta"><span>当前词数：<strong data-writing-word-count="'+esc(question.id)+'">'+writingWordCount(text)+'</strong> · 至少 '+minWords+' 词 · 建议 '+esc(question.targetWords||"80–120")+' 词</span><span>草稿自动保存在当前浏览器</span></div>'+
    '<section class="writing-rubric"><div class="writing-rubric-intro"><h4>'+esc(question.rubric?.title||"写作分析量规")+'</h4><p>请对照每项描述为自己的作品选择 0–4 分。每项都要评分后才能提交。</p></div>'+
    criteria.map(criterion=>'<article class="writing-rubric-criterion"><div class="writing-rubric-heading"><h5>'+esc(criterion.title)+'</h5><p>'+esc(criterion.description)+'</p>'+levelsFor(criterion)+'</div><label class="writing-rubric-rating"><span>自评分</span><select data-formal-rubric="'+esc(question.id)+'" data-formal-criterion="'+esc(criterion.id)+'" '+disabledAttr+'><option value="">选择 0–4 分</option>'+criterion.levels.map((level,index)=>'<option value="'+index+'" '+(Number(ratings[criterion.id])===index?"selected":"")+'>'+index+' 分</option>').join("")+'</select></label></article>').join("")+
    '</section><p class="writing-rubric-note">说明：系统会保存正文、评分选择并计算自评总分；它不会自动判断文章的语义质量。写作自评分与客观题正确率分开记录。</p></div>';
}
function writingResultMarkup(question,response) {
  const result=writingRubricScore(question,response);
  const criteria=Array.isArray(question.rubric?.criteria)?question.rubric.criteria:[];
  const detail=criteria.map(item=>esc(item.title)+" "+result.ratings[item.id]+"/4").join(" · ");
  return '<div class="assessment-explanation writing-result-summary"><strong>写作自评：'+result.score+' / '+result.maxScore+'</strong><p>'+esc(question.explanation)+'</p><small>分项：'+detail+'</small><small>这是学习者按量规作出的自评，不计入客观题正确率，也不会自动增加知识掌握证据。</small></div>';
}
function saveFormalDraft() {
  if(!view.formalQuizId||view.formalQuizSubmitted)return;
  learning.formalQuizDrafts=learning.formalQuizDrafts||{};
  learning.formalQuizDrafts[view.formalQuizId]={assessmentType:view.formalQuizType||"weekly",answers:JSON.parse(JSON.stringify(view.formalQuizAnswers||{})),updatedAt:Date.now()};
  save();
}
function updateFormalSubmitState() {
  const questions=view.formalQuizQuestions||[];
  const answered=questions.filter(question=>formalAnswerComplete(question,view.formalQuizAnswers[question.id])).length;
  const submit=app.querySelector('[data-action="submit-formal-quiz"]');
  if(submit)submit.disabled=answered!==questions.length;
  const count=app.querySelector("[data-formal-answered-count]");
  if(count)count.textContent=String(answered);
}
function diagramControlMarkup(diagram, response, answerAttribute, partAttribute, disabled) {
  const slots=Array.isArray(diagram?.slots)?diagram.slots:[];
  const inputFor=(key,label)=>{
    return '<label class="diagram-part"><span>'+esc(label||key)+'</span><input class="formal-answer-input" type="text" '+answerAttribute+' '+partAttribute+'="'+esc(key)+'" value="'+esc(response?.[key]||'')+'" placeholder="'+esc(label||key)+'" '+(disabled?'disabled':'')+'/></label>';
  };
  const compoundKeys=["leftSubject","leftPredicate","connector","rightSubject","rightPredicate"];
  let fields='';
  if(compoundKeys.every(key=>slots.some(slot=>slot.key===key))){
    const labelFor=key=>slots.find(slot=>slot.key===key)?.label||key;
    fields='<div class="sentence-diagram-builder">'+
      '<div class="diagram-clause"><div class="diagram-caption">Independent Clause 1</div>'+inputFor("leftSubject",labelFor("leftSubject"))+'<div class="diagram-rule"></div>'+inputFor("leftPredicate",labelFor("leftPredicate"))+'</div>'+
      '<div class="diagram-connector">'+inputFor("connector",labelFor("connector"))+'</div>'+
      '<div class="diagram-clause"><div class="diagram-caption">Independent Clause 2</div>'+inputFor("rightSubject",labelFor("rightSubject"))+'<div class="diagram-rule"></div>'+inputFor("rightPredicate",labelFor("rightPredicate"))+'</div></div>';
  }else{
    fields='<div class="diagram-grid">'+slots.map(slot=>inputFor(slot.key,slot.label)).join('')+'</div>';
  }
  return '<div class="diagram-source">'+esc(diagram?.sentence||'')+'</div>'+fields;
}
function home() {
  const active = course.units.find(u=>u.status==="active");
  app.innerHTML = '<section class="portal-hero fade-in"><div><div class="eyebrow">A COMPLETE LANGUAGE LEARNING JOURNEY</div><h1>从理解一句话，<br><em>到写出一篇文章。</em></h1><p class="hero-copy">完整覆盖 Grade 5 Language 的句子结构、词类、动词、书写规范、词语选择、推断与写作。不是术语清单，而是一条条由真实问题推动的学习路径。</p><div class="hero-actions">'+button("继续学习 →","continue")+' '+button("测验与复习 →","assessment-center","button secondary")+' <a class="button secondary" href="./knowledge.html">知识总汇 →</a><span class="muted">本地保存学习进度</span></div></div><div class="portal-progress"><div class="eyebrow">YOUR LEARNING GROVE</div><div class="progress-ring"><strong>'+doneCount()+'</strong><span>/ '+course.units.length+'</span></div><p>已完成学习路径</p><div class="meter"><span style="width:'+completionPct()+'%"></span></div><small>'+completionPct()+'% 路径完成 · '+totalLessons+' 个规划课时（含待开发单元）</small></div></section>'+
  '<section class="seed-banner"><div class="eyebrow">THE ONE SEED · 唯一核心问题</div><h2>'+esc(course.seed)+'</h2><p>每个知识模块都从这个问题生长，但不会为了制造因果而扭曲事实。规则、术语和约定需要记忆时，会明确告诉你。</p></section>'+
  '<section class="assessment-strip"><div><div class="eyebrow">CHECK · RETRIEVE · REVIEW</div><h2>学过之后，能不能独立判断？</h2><p>路径检查用于发现薄弱点；答错的题会进入复习队列，按间隔重复安排回顾。</p></div><div class="assessment-strip-actions"><div class="assessment-stat"><strong>'+dueReviewItems().length+'</strong><span>到期复习</span></div><div class="assessment-stat"><strong>'+Object.keys(learning.reviewItems).length+'</strong><span>待巩固题目</span></div>'+button("进入测验与复习 →","assessment-center")+'</div></section>'+
  '<section class="course-section"><div class="section-heading"><div><div class="eyebrow">THE LEARNING PATHS</div><h2>课程生长路径</h2><p>先呈现整体地图，进入单元后再展开具体知识。已开发内容与规划内容明确区分。</p></div><span class="muted">'+course.units.length+' 条路径</span></div>'+
  '<div class="unit-grid">'+course.units.map(u=>'<article class="unit-card '+(u.status==="active"?"available":"planned")+'"><div class="unit-card-top"><span class="unit-number">'+u.number+'</span><span class="unit-state">'+(unitDone(u.id)?"已完成":u.status==="active"?"可学习":"课程规划")+'</span></div><h3>'+esc(u.title)+'</h3><p class="unit-question">'+esc(u.question)+'</p><p class="unit-reason">'+esc(u.reason)+'</p><div class="topic-tags">'+u.topics.slice(0,4).map(t=>'<span>'+esc(t)+'</span>').join("")+(u.topics.length>4?'<span>+'+(u.topics.length-4)+'</span>':"")+'</div><div class="unit-footer"><span>'+ (u.lessons?.length || u.lessonCount) +' 个课时'+(u.status==="active"?" · 已有完整讲解":" · 待开发")+'</span>'+button(u.status==="active"?"进入学习 →":"查看课程范围","unit:"+u.id,u.status==="active"?"button":"button secondary")+'</div></article>').join("")+'</div></section>'+
  '<section class="course-section scope-section"><div class="section-heading"><div><div class="eyebrow">SCOPE AUDIT</div><h2>官方课程范围核对</h2><p>这些是覆盖审计维度，不是学习顺序。展开查看每个领域的具体要求。</p></div></div><div class="scope-list">'+course.scope.map((s,i)=>'<details class="scope-item"><summary><span>'+String(i+1).padStart(2,"0")+'</span><strong>'+esc(s.name)+'</strong><small>'+s.topics.length+' 项范围</small></summary><ul>'+s.topics.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul></details>').join("")+'</div></section>'+
  '<section class="boundary-note"><strong>课程边界</strong><p>Reading、Penmanship、Spelling / Vocabulary / Poetry 在官方大纲中属于相关但独立的课程。Language Grove 只纳入 Language 大纲实际要求的交叉技能，不把其他课程混入核心验收。</p><a href="'+course.scopeSource+'" target="_blank" rel="noreferrer">查看官方 Scope & Sequence ↗</a></section>';
}
function unitPage(id) {
  const unit = course.units.find(u=>u.id===id);
  if (!unit) { home(); return; }
  if (!unit.lessons?.length) {
    app.innerHTML = '<div class="back-row">'+button("← 返回课程地图","home","button secondary")+'</div><section class="chapter"><div class="eyebrow">PATH '+unit.number+' · CURRICULUM SCOPE</div><h2>'+esc(unit.title)+'</h2><p class="chapter-intro">'+esc(unit.question)+'</p><div class="thought-card"><h3>为什么需要这条学习路径？</h3><p>'+esc(unit.reason)+'</p></div><div class="play-card"><div class="eyebrow">PLANNED CONTENT</div><h3>本路径需要覆盖的内容</h3><ul class="planned-topics">'+unit.topics.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><p class="muted">这些知识点已进入课程覆盖矩阵，但尚未制作成完整课时。不会用空白页面或简单定义冒充课程完成。</p>'+button("返回课程地图","home","button secondary")+'</div></section>';
    return;
  }
  const lesson = unit.lessons[view.lessonIndex] || unit.lessons[0];
  const total = unit.lessons.length;
  const toyMarkup = lesson.toy ? '<section class="toy-card"><div class="eyebrow">TWO-MINUTE MINI LAB</div><h3>'+esc(lesson.toy.title)+'</h3><p>'+esc(lesson.toy.instruction)+'</p><div class="toy-sentence">'+esc(lesson.toy.sentence)+'</div><div class="toy-options">'+lesson.toy.options.map((o,i)=>'<button class="toy-option '+(view.toyAnswer===i?(i===lesson.toy.answer?'is-correct':'is-wrong'):'')+'" data-toy-answer="'+i+'">'+esc(o)+'</button>').join("")+'</div>'+(view.toyAnswer!==null?'<div class="toy-result '+(view.toyAnswer===lesson.toy.answer?'good':'')+'">'+esc(view.toyAnswer===lesson.toy.answer?lesson.toy.success:lesson.toy.failure)+'</div>':'<small class="toy-hint">选择一个选项，观察结构反馈。</small>')+'</section>' : "";
  const diagramMarkup = lesson.diagram ? '<section class="diagram-card"><div class="eyebrow">COMPOUND SENTENCE MAP</div><div class="diagram-flow"><div class="diagram-clause"><small>'+esc(lesson.diagram.left.label)+'</small><div><span>Subject</span><strong>'+esc(lesson.diagram.left.subject)+'</strong></div><div><span>Predicate</span><strong>'+esc(lesson.diagram.left.predicate)+'</strong></div></div><div class="diagram-link"><span>Conjunction</span><strong>'+esc(lesson.diagram.connector)+'</strong></div><div class="diagram-clause"><small>'+esc(lesson.diagram.right.label)+'</small><div><span>Subject</span><strong>'+esc(lesson.diagram.right.subject)+'</strong></div><div><span>Predicate</span><strong>'+esc(lesson.diagram.right.predicate)+'</strong></div></div></div><p>两个独立分句各自保留 Subject + Predicate；连接词说明它们之间的关系。</p></section>' : "";
  const roleMapMarkup = lesson.roleMap ? '<section class="role-map-card"><div class="eyebrow">SENTENCE ROLE MAP</div><div class="role-map-grid">'+lesson.roleMap.map(item=>'<div class="role-map-item"><small>'+esc(item.role)+'</small><strong>'+esc(item.value)+'</strong></div>').join("")+'</div><p>一个词或词组的语法身份，由它在句子中的关系决定。</p></section>' : "";
  const phraseDiagramMarkup = lesson.phraseDiagram ? '<section class="phrase-diagram-card"><div class="eyebrow">PREPOSITIONAL PHRASE DIAGRAM</div><div class="phrase-diagram-sentence">'+esc(lesson.phraseDiagram.sentence)+'</div><div class="phrase-diagram-tree"><div class="phrase-main-node"><small>MAIN SUBJECT</small><strong>'+esc(lesson.phraseDiagram.mainSubject)+'</strong></div><div class="phrase-main-node"><small>MAIN VERB</small><strong>'+esc(lesson.phraseDiagram.mainVerb)+'</strong></div><div class="phrase-attachment"><div class="phrase-branch-label">ATTACHED PREPOSITIONAL PHRASE</div><div class="phrase-branch-nodes"><div class="phrase-prep-node"><small>PREPOSITION</small><strong>'+esc(lesson.phraseDiagram.preposition)+'</strong></div><div class="phrase-object-node"><small>OBJECT OF PREPOSITION</small><strong>'+esc(lesson.phraseDiagram.object)+'</strong><div class="phrase-modifiers">'+lesson.phraseDiagram.objectModifiers.map(word=>'<span>'+esc(word)+'</span>').join("")+'</div></div></div><p>'+esc(lesson.phraseDiagram.phraseFunction)+'</p></div></div></section>' : "";
  app.innerHTML = '<div class="back-row">'+button("← 全部课程","home","button secondary")+'<span class="muted">路径 '+unit.number+' · 第 '+(view.lessonIndex+1)+' / '+total+' 课</span></div>'+
  '<section class="chapter fade-in"><div class="step-kicker">LEARNING PATH '+unit.number+'</div><h2>'+esc(unit.title)+'</h2><p class="chapter-intro">'+esc(unit.question)+'</p><div class="progress">'+unit.lessons.map((_,i)=>'<span class="'+(i<=view.lessonIndex?"active":"")+'"></span>').join("")+'</div>'+
  '<div class="lesson-title"><div class="eyebrow">LESSON '+String(view.lessonIndex+1).padStart(2,"0")+'</div><h2>'+esc(lesson.title)+'</h2></div>'+
  '<div class="lesson-grid"><aside class="thought-card"><div class="eyebrow">WHY THIS LESSON?</div><h3>我们要解决的问题</h3><p>'+esc(lesson.question)+'</p><div class="quote">先观察差异，再学习名称。</div></aside>'+
  '<article class="play-card"><div class="eyebrow">BUILD THE IDEA</div><h3>先建立理解</h3><p class="lesson-explanation">'+esc(lesson.explanation)+'</p><div class="example-stack">'+lesson.examples.map(ex=>'<div class="example"><small>'+esc(ex.label)+'</small><strong>'+esc(ex.text)+'</strong><p>'+esc(ex.note)+'</p></div>').join("")+'</div>'+
  '<div class="misconception"><strong>容易混淆的地方</strong><p>'+esc(lesson.misconception)+'</p></div>'+diagramMarkup+roleMapMarkup+phraseDiagramMarkup+toyMarkup+
  '<div class="task-block"><div class="eyebrow">CHECK YOUR UNDERSTANDING</div><h3>'+esc(lesson.practice.prompt)+'</h3><div class="choice-list">'+lesson.practice.options.map((o,i)=>'<button class="choice '+(view.answer===i?(i===lesson.practice.answer?"is-correct":"is-wrong"):"")+'" data-answer="'+i+'">'+esc(o)+'</button>').join("")+'</div>'+
  (view.answer!==null?'<div class="feedback '+(view.answer===lesson.practice.answer?"":"bad")+'">'+esc(lesson.practice.feedback[view.answer])+'</div>': '<div class="feedback">选择答案后，查看判断依据。</div>')+'</div>'+
  '<details class="transfer-box" '+(view.transferOpen?"open":"")+'><summary>迁移测试：换一个新例子</summary><p>'+esc(lesson.practice.transfer)+'</p><button class="button secondary" data-action="show-transfer">显示推理提示</button>'+(view.transferOpen?'<div class="reveal-note">'+esc(lesson.practice.transferAnswer)+'</div>':"")+'</details>'+
  '<div class="next-row"><span class="muted">'+(unitDone(unit.id)?"本路径已标记完成":"完成练习后再继续")+'</span>'+'<button class="button" data-action="next-lesson" '+(view.answer===lesson.practice.answer && (!lesson.toy || view.toyAnswer===lesson.toy.answer)?'':'disabled')+'>'+(view.lessonIndex===total-1?"完成本路径 ✓":"下一课 →")+'</button>'+'</div></article></div></section>';
}

function assessmentCenter() {
  const due = dueReviewItems();
  const all = allReviewItems();
  const recent = learning.quizResults[0];
  const nextDue = all.find(item=>item.dueAt>Date.now())?.dueAt || null;
  const skillReport = assessmentEngine.buildReport(learning.skillStats);
  const skillSummary = skillReport.summary;
  const programReadiness = assessmentEngine.getProgramReadiness(assessmentProgram, {}, formalAssessments);
  const observedSkills = skillReport.items.filter(item=>item.attempts>0).sort((a,b)=>(a.accuracy??1)-(b.accuracy??1));
  const statusLabel = {needs_review:"需要复习",developing:"正在建立",observed:"已有初步证据",secure:"多次表现稳定",not_assessed:"尚未检测"};
  const formatLabel = {multiple_choice:"选择题",short_answer:"简答题",editing:"编辑修订",diagramming:"句子图解",writing:"写作"};
  const skillRows = observedSkills.slice(0,8).map(item=>'<div class="skill-row"><div><strong>'+esc(item.scope)+'</strong><small>'+esc(item.area)+' · '+item.distinctQuestionCount+' 道不同题目 · '+item.attempts+' 次作答 · 独立题目正确率 '+Math.round((item.evidenceAccuracy||0)*100)+'%</small></div><span class="skill-status '+item.status+'">'+statusLabel[item.status]+'</span></div>').join("");
  const allSkillRows = skillReport.items.filter(item=>item.questionCount>0).map(item=>'<div class="skill-row"><div><strong>'+esc(item.scope)+'</strong><small>'+(item.attempts?item.distinctQuestionCount+' 道不同题目 · '+item.attempts+' 次作答 · 独立题目正确率 '+Math.round((item.evidenceAccuracy||0)*100)+'%':"尚无作答记录") +'</small></div><span class="skill-status '+item.status+'">'+statusLabel[item.status]+'</span></div>').join("");
  const weeklyPlanRows = programReadiness.weekly.map(item=>'<div class="plan-row"><div><strong>第 '+String(item.week).padStart(2,"0")+' 周 · '+esc(item.title)+'</strong><small>'+esc(item.focus)+'</small></div><span class="plan-status '+(item.ready?"ready":"pending")+'">'+item.poolSize+' / '+item.questionTarget+' 题'+(item.ready?" · 可组卷":" · 还缺 "+item.missingCount+" 题"+(item.missingFormats?.length?"；缺少"+item.missingFormats.map(format=>formatLabel[format]||format).join("、"):""))+'</span></div>').join("");
  const testPlanRows = programReadiness.tests.map(item=>'<div class="plan-row"><div><strong>阶段测试 '+String(item.number).padStart(2,"0")+' · '+esc(item.title)+'</strong><small>第 '+item.weeks.join("、")+' 周范围</small></div><span class="plan-status '+(item.ready?"ready":"pending")+'">'+item.poolSize+' / '+item.questionTarget+' 题'+(item.ready?" · 可组卷":" · 还缺 "+item.missingCount+" 题"+(item.missingFormats?.length?"；缺少"+item.missingFormats.map(format=>formatLabel[format]||format).join("、"):""))+'</span></div>').join("");
  const formalQuizCards = programReadiness.weekly.slice(0,37).map(item=>{
    const latest=learning.formalQuizResults.find(result=>(!result.assessmentType||result.assessmentType==="weekly")&&result.quizId===item.id);
    const draft=learning.formalQuizDrafts?.[item.id];
    const resultText=latest?(latest.writingScore!=null?"客观题 "+latest.score+"/"+latest.total+" · 写作自评 "+latest.writingScore+"/"+latest.writingMaxScore:"最近成绩："+latest.score+"/"+latest.total)+" · "+formatDate(latest.at):"尚未完成";
    return '<article class="formal-quiz-card"><div class="eyebrow">WEEK '+String(item.week).padStart(2,"0")+'</div><h3>'+esc(item.title)+'</h3><p>'+esc(item.focus)+'</p><div class="formal-quiz-meta"><span>'+item.assembledCount+' / '+item.questionTarget+' 道题已备妥</span><span>'+item.requiredFormats.map(format=>formatLabel[format]||format).join(' · ')+'</span></div><small>'+resultText+'</small>'+(draft?'<small>未完成草稿已自动保存</small>':'')+(item.ready?'<button class="button" data-action="formal-quiz:'+item.id+'">'+(draft?"继续未完成测评 →":"开始正式周测 →")+'</button>':'<button class="button" disabled>题库准备中</button>')+'</article>';
  }).join("");
  const formalTestCards = programReadiness.tests.slice(0,14).map(item=>{
    const latest=learning.formalQuizResults.find(result=>result.assessmentType==="biweekly"&&result.quizId===item.id);
    const draft=learning.formalQuizDrafts?.[item.id];
    const resultText=latest?(latest.writingScore!=null?"客观题 "+latest.score+"/"+latest.total+" · 写作自评 "+latest.writingScore+"/"+latest.writingMaxScore:"最近成绩："+latest.score+"/"+latest.total)+" · "+formatDate(latest.at):"尚未完成";
    return '<article class="formal-quiz-card"><div class="eyebrow">TEST '+String(item.number).padStart(2,"0")+'</div><h3>'+esc(item.title)+'</h3><p>覆盖第 '+item.weeks.join("、")+' 周的累计知识</p><div class="formal-quiz-meta"><span>'+item.assembledCount+' / '+item.questionTarget+' 道题已备妥</span><span>'+item.requiredFormats.map(format=>formatLabel[format]||format).join(' · ')+'</span></div><small>'+resultText+'</small>'+(draft?'<small>未完成草稿已自动保存</small>':'')+(item.ready?'<button class="button" data-action="formal-test:'+item.id+'">'+(draft?"继续未完成测评 →":"开始阶段测试 →")+'</button>':'<button class="button" disabled>独立题库建设中</button>')+'</article>';
  }).join("");
  app.innerHTML = '<div class="back-row">'+button("← 返回课程","home","button secondary")+'<span class="muted">ASSESSMENT & REVIEW</span></div>'+
    '<section class="chapter fade-in"><div class="step-kicker">RETRIEVAL PRACTICE</div><h2>测验与复习中心</h2><p class="chapter-intro">先独立提取知识，再根据错误安排复习。这里的路径检查是第一轮诊断，不等同于完整的周测和阶段考试。</p>'+
    '<div class="assessment-metrics"><div><strong>'+due.length+'</strong><span>现在到期</span></div><div><strong>'+all.length+'</strong><span>复习队列</span></div><div><strong>'+(recent?recent.score+"/"+recent.total:"—")+'</strong><span>最近一次路径检查</span></div></div>'+
    '<section class="review-panel"><div><div class="eyebrow">SPACED REVIEW</div><h3>错题复习</h3><p>'+(due.length?"有 "+due.length+" 道题已经到复习时间。":"目前没有到期题目。")+(nextDue?" 下次计划复习："+formatDate(nextDue)+"。":all.length?" 其余题目目前均已到期。":" 完成路径检查后，答错的题会自动进入队列。")+'</p></div>'+
    (all.length?button(due.length?"开始到期复习 →":"提前复习待巩固题目 →","start-review"):'<span class="muted">暂无复习题目</span>')+'</section>'+
    '<section class="skill-report"><div class="section-heading"><div><div class="eyebrow">SKILL-LEVEL DIAGNOSIS</div><h2>知识点掌握情况</h2><p>系统根据路径检查与间隔复习中的真实作答记录，追踪具体知识点。没有足够证据时，不会把一次答对标记为掌握。</p></div></div>'+
    '<div class="skill-summary"><div><strong>'+skillSummary.observedCount+' / '+skillSummary.assessableCount+'</strong><span>已有作答证据</span></div><div><strong>'+skillSummary.secureCount+'</strong><span>多次表现稳定</span></div><div><strong>'+skillSummary.needsReviewCount+'</strong><span>需要优先复习</span></div><div><strong>'+skillSummary.notAssessedCount+'</strong><span>尚未检测</span></div></div>'+
    (observedSkills.length?'<div class="skill-list">'+skillRows+'</div>':'<p class="skill-empty">完成任意一条路径检查后，这里会显示知识点级别的诊断结果。</p>')+
    '<details class="skill-all"><summary>查看全部可测知识点（'+skillSummary.assessableCount+'）</summary><div class="skill-list">'+allSkillRows+'</div></details>'+
    '<p class="skill-footnote">当前只有已经关联检查题的知识点可以生成诊断。尚未建立题目的官方范围项目仍显示为待检测，不会被误报为已掌握。另有 '+skillSummary.notAssessableCount+' 项范围暂时没有关联检查题。</p></section>'+
    '<section class="program-readiness"><div class="section-heading"><div><div class="eyebrow">ASSESSMENT PROGRAM</div><h2>37 周测验与 14 次阶段测试</h2><p>课程周次与范围已经结构化；系统按知识点自动汇总可用题目。只有题量达到设计要求，才允许生成正式测验，避免用重复题凑数。</p></div></div>'+
    '<div class="skill-summary"><div><strong>'+programReadiness.weeklyReadyCount+' / '+programReadiness.weekly.length+'</strong><span>周测题库已达标</span></div><div><strong>'+programReadiness.tests.filter(item=>item.ready).length+' / '+programReadiness.tests.length+'</strong><span>阶段测试题库已达标</span></div><div><strong>'+programReadiness.weekly.reduce((sum,item)=>sum+item.poolSize,0)+'</strong><span>周测范围题目关联数</span></div><div><strong>'+programReadiness.tests.reduce((sum,item)=>sum+item.poolSize,0)+'</strong><span>阶段测试范围题目关联数</span></div></div>'+
    '<details class="plan-details"><summary>查看 37 周测验安排与题库缺口</summary><div class="plan-list">'+weeklyPlanRows+'</div></details>'+
    '<details class="plan-details"><summary>查看 14 次阶段测试安排与题库缺口</summary><div class="plan-list">'+testPlanRows+'</div></details>'+
    '<p class="skill-footnote">题库缺口不是学习者的缺课或未掌握，而是项目尚未编写足够的独立测评题。当前路径检查仍可正常使用。</p></section>'+
    '<section class="formal-quiz-launch"><div class="section-heading"><div><div class="eyebrow">FORMAL WEEKLY QUIZZES · WEEKS 1–37</div><h2>已开放正式周测 · Week 1–37</h2><p>前三十七周测验覆盖句子结构、词类、名词、代词、动词、修饰语、介词、连词、大小写与标点、词语选择与用法，以及推断、证据和摘要。每道题都关联到具体课程知识点；客观题提交后会更新诊断并安排错题复习；写作任务保留草稿并提供分项自评量规。</p></div></div><div class="formal-quiz-grid">'+formalQuizCards+'</div></section>'+
    '<section class="formal-quiz-launch"><div class="section-heading"><div><div class="eyebrow">CUMULATIVE TESTS</div><h2>阶段测试</h2><p>阶段测试使用独立题库，考查跨周整合与迁移。不会把周测原题重复计入新题数量。</p></div></div><div class="formal-quiz-grid">'+formalTestCards+'</div></section>'+
    '<div class="section-heading"><div><div class="eyebrow">12 PATH CHECKPOINTS</div><h2>路径知识检查</h2><p>每条路径 3–5 道独立检查题。提交后显示解析，答错题自动加入复习队列。</p></div></div>'+
    '<div class="checkpoint-grid">'+course.units.filter(u=>u.status==="active").map(u=>{
      const qs=assessments[u.id]||[];
      const latest=learning.quizResults.find(r=>r.unitId===u.id);
      return '<article class="checkpoint-card"><div class="eyebrow">PATH '+u.number+'</div><h3>'+esc(u.title)+'</h3><p>'+qs.length+' 道检查题'+(latest?' · 最近 '+latest.score+'/'+latest.total:' · 尚未测验')+'</p>'+button("开始路径检查 →","path-quiz:"+u.id)+'</article>';
    }).join("")+'</div>'+
    (all.length?'<section class="review-list"><div class="eyebrow">UPCOMING REVIEW</div><h3>复习队列</h3>'+all.slice(0,8).map(item=>'<div class="review-row"><span>'+esc(item.unitTitle)+'</span><strong>'+esc(item.prompt)+'</strong><small>'+((item.dueAt<=Date.now())?"已到期":"计划 "+formatDate(item.dueAt))+' · 错 '+item.wrongCount+' 次 · 连续正确 '+item.correctCount+' 次</small></div>').join("")+'</section>':"")+
    '</section>';
}

function quizPage(unitId) {
  const unit=course.units.find(u=>u.id===unitId);
  const questions=assessments[unitId]||[];
  if(!unit||!questions.length){assessmentCenter();return;}
  const answered=questions.every((_,i)=>Number.isInteger(view.quizAnswers[i]));
  const score=questions.filter((q,i)=>view.quizAnswers[i]===q.answer).length;
  app.innerHTML = '<div class="back-row">'+button("← 测验与复习中心","assessment-center","button secondary")+'<span class="muted">路径 '+unit.number+' · 知识检查</span></div>'+
    '<section class="chapter fade-in"><div class="step-kicker">PATH '+unit.number+' CHECKPOINT</div><h2>'+esc(unit.title)+'</h2><p class="chapter-intro">独立完成全部题目。提交前不会显示正确答案；提交后会展示每题解析。</p>'+
    '<div class="quiz-progress"><span>'+questions.length+' 道题</span><span>'+(view.quizSubmitted?"已提交":Object.keys(view.quizAnswers).length+" / "+questions.length+" 已作答")+'</span></div>'+
    '<div class="quiz-question-list">'+questions.map((q,qi)=>{
      const selected=view.quizAnswers[qi];
      return '<article class="quiz-question"><div class="eyebrow">QUESTION '+String(qi+1).padStart(2,"0")+'</div><h3>'+esc(q.prompt)+'</h3><div class="quiz-options">'+q.options.map((option,oi)=>{
        let cls=selected===oi?"selected":"";
        if(view.quizSubmitted&&oi===q.answer)cls="is-correct";
        else if(view.quizSubmitted&&selected===oi&&selected!==q.answer)cls="is-wrong";
        return '<button class="quiz-option '+cls+'" data-quiz-question="'+qi+'" data-quiz-option="'+oi+'" '+(view.quizSubmitted?"disabled":"")+'>'+esc(option)+'</button>';
      }).join("")+'</div>'+
      (view.quizSubmitted?'<div class="assessment-explanation"><strong>'+(selected===q.answer?"回答正确":"需要复习")+'</strong><p>'+esc(q.explanation)+'</p></div>':"")+'</article>';
    }).join("")+'</div>'+
    (view.quizSubmitted?'<section class="quiz-result"><div class="eyebrow">CHECKPOINT RESULT</div><strong>'+score+' / '+questions.length+'</strong><p>'+(score===questions.length?"全部答对。仍建议稍后通过迁移练习确认能否灵活使用。":"答错的 "+(questions.length-score)+" 道题已安排在明天复习。")+'</p>'+button("返回测验与复习中心","assessment-center")+'</section>':
      '<div class="quiz-submit-row"><span class="muted">答错的题会在 1 天后进入复习提醒。</span><button class="button" data-action="submit-quiz" '+(answered?"":"disabled")+'>提交本次检查</button></div>')+
    '</section>';
}

function formalQuizPage(quizId) {
  const assessmentType=view.formalQuizType==="biweekly"?"biweekly":"weekly";
  const isTest=assessmentType==="biweekly";
  const plans=isTest?(assessmentProgram?.biweeklyTests||[]):(assessmentProgram?.weeklyQuizzes||[]);
  const plan=plans.find(item=>item.id===quizId);
  if(!plan){assessmentCenter();return;}
  const assembly=assessmentEngine.assembleAssessment(plan.scopeIds,{},plan.questionTarget,plan.id,plan.requiredFormats,formalAssessments,[plan.id]);
  const questions=assembly.questions;
  view.formalQuizQuestions=questions;
  const formatLabel={multiple_choice:"选择题",short_answer:"简答题",editing:"编辑修订",diagramming:"句子图解",writing:"写作"};
  const sessionLabel=isTest?"BIWEEKLY TEST":"WEEKLY QUIZ";
  const sessionNumber=isTest?String(plan.number).padStart(2,"0"):String(plan.week).padStart(2,"0");
  const draft=learning.formalQuizDrafts?.[plan.id];
  if(!assembly.ready){
    app.innerHTML='<div class="back-row">'+button("← 测验与复习中心","assessment-center","button secondary")+'</div><section class="chapter"><h2>'+esc(plan.title)+'</h2><p class="chapter-intro">这套测评还没有达到正式发布标准。当前有 '+assembly.selectedCount+' / '+plan.questionTarget+' 道题，缺少题型：'+esc(assembly.missingFormats.join("、"))+'。</p></section>';
    return;
  }
  const answered=questions.filter(question=>formalAnswerComplete(question,view.formalQuizAnswers[question.id])).length;
  const objectiveQuestions=questions.filter(question=>question.format!=="writing");
  const score=objectiveQuestions.filter(question=>formalAnswerCorrect(question,view.formalQuizAnswers[question.id])).length;
  const writingQuestions=questions.filter(question=>question.format==="writing");
  const writingSummary=writingQuestions.map(question=>{
    const result=writingRubricScore(question,view.formalQuizAnswers[question.id]);
    return '<p class="writing-score-line">写作自评：'+result.score+' / '+result.maxScore+' 分（单独记录，不计入客观题正确率）</p>';
  }).join("");
  const focus=plan.focus||plan.title;
  app.innerHTML='<div class="back-row">'+button("← 测验与复习中心","assessment-center","button secondary")+'<span class="muted">'+sessionLabel+' · '+sessionNumber+'</span></div>'+
    '<section class="chapter fade-in"><div class="step-kicker">'+sessionLabel+' · '+sessionNumber+'</div><h2>'+esc(plan.title)+'</h2><p class="chapter-intro">'+esc(focus)+'。独立完成全部 '+questions.length+' 道题。根据题型完成选择、简答、编辑修订、结构图解或写作；写作任务需按量规自评。提交前不显示答案。</p>'+
    (draft?'<p class="draft-status">已恢复未完成草稿。答案会自动保存在当前浏览器，可离开后继续。</p>':'<p class="draft-status">答题过程中会自动保存未完成答案到当前浏览器。</p>')+
    '<div class="quiz-progress"><span>'+questions.length+' 道正式测评题</span><span><b data-formal-answered-count>'+answered+'</b> / '+questions.length+' 已作答</span></div>'+
    '<div class="quiz-question-list">'+questions.map((question,index)=>{
      const response=view.formalQuizAnswers[question.id];
      let control="";
      if(question.format==="multiple_choice"){
        control='<div class="quiz-options">'+question.options.map((option,optionIndex)=>{
          let cls=Number(response)===optionIndex?"selected":"";
          if(view.formalQuizSubmitted&&optionIndex===question.answer)cls="is-correct";
          else if(view.formalQuizSubmitted&&Number(response)===optionIndex&&Number(response)!==question.answer)cls="is-wrong";
          return '<button class="quiz-option '+cls+'" data-formal-question="'+esc(question.id)+'" data-formal-option="'+optionIndex+'" '+(view.formalQuizSubmitted?"disabled":"")+'>'+esc(option)+'</button>';
        }).join("")+'</div>';
      }else if(question.format==="diagramming"){
        control=diagramControlMarkup(question.diagram,response,'data-formal-answer="'+esc(question.id)+'"',"data-formal-part",view.formalQuizSubmitted);
      }else if(question.format==="editing"){
        control='<textarea class="formal-answer-input" rows="2" data-formal-answer="'+esc(question.id)+'" placeholder="'+esc(question.placeholder||"Write your answer")+'" '+(view.formalQuizSubmitted?"disabled":"")+'>'+esc(response||"")+'</textarea>';
      }else if(question.format==="writing"){
        control=writingRubricMarkup(question,response,view.formalQuizSubmitted);
      }else{
        control='<input class="formal-answer-input" type="text" data-formal-answer="'+esc(question.id)+'" value="'+esc(response||"")+'" placeholder="'+esc(question.placeholder||"Type your answer")+'" '+(view.formalQuizSubmitted?"disabled":"")+'/>';
      }
      const correct=question.format==="writing"?null:formalAnswerCorrect(question,response);
      const reference=question.format==="multiple_choice"?question.options[question.answer]:(question.format==="diagramming"?Object.entries(question.diagramAnswer||{}).map(([key,value])=>key+": "+value).join(" · "):(question.acceptedAnswers||[])[0]);
      let resultMarkup="";
      if(view.formalQuizSubmitted){
        resultMarkup=question.format==="writing"?writingResultMarkup(question,response):'<div class="assessment-explanation"><strong>'+(correct?"回答正确":"需要复习")+'</strong><p>'+esc(question.explanation)+'</p>'+(correct?"":'<small>参考答案：'+esc(reference||"请结合解析检查答案")+'</small>')+'</div>';
      }
      return '<article class="quiz-question formal-question"><div class="formal-question-top"><span class="eyebrow">QUESTION '+String(index+1).padStart(2,"0")+'</span><span class="formal-format">'+formatLabel[question.format]+'</span></div><h3>'+esc(question.prompt)+'</h3>'+control+resultMarkup+'</article>';
    }).join("")+'</div>'+
    (view.formalQuizSubmitted?'<section class="quiz-result"><div class="eyebrow">'+(isTest?"BIWEEKLY TEST RESULT":"WEEKLY QUIZ RESULT")+'</div><strong>客观题 '+score+' / '+objectiveQuestions.length+'</strong><p>客观题与可校验回答按答案规则评分。写作任务保留独立的量规自评分，不混入客观题分数。</p>'+writingSummary+button("返回测验与复习中心","assessment-center")+'</section>':
      '<div class="quiz-submit-row"><span class="muted">所有题目完成后才能提交。客观题错题会进入复习队列；写作部分按量规自评。</span><button class="button" data-action="submit-formal-quiz" '+(answered===questions.length?"":"disabled")+'>'+(isTest?"提交阶段测试":"提交正式周测")+'</button></div>')+
    '</section>';
}

function submitFormalQuiz() {
  if(view.formalQuizSubmitted)return;
  const assessmentType=view.formalQuizType==="biweekly"?"biweekly":"weekly";
  const isTest=assessmentType==="biweekly";
  const plans=isTest?(assessmentProgram?.biweeklyTests||[]):(assessmentProgram?.weeklyQuizzes||[]);
  const plan=plans.find(item=>item.id===view.formalQuizId);
  const questions=view.formalQuizQuestions||[];
  if(!plan||!questions.length||!questions.every(question=>formalAnswerComplete(question,view.formalQuizAnswers[question.id])))return;
  const now=Date.now();
  const objectiveQuestions=questions.filter(question=>question.format!=="writing");
  let score=0;
  const answers=questions.map(question=>{
    const response=view.formalQuizAnswers[question.id];
    if(question.format==="writing"){
      const rubric=writingRubricScore(question,response);
      return {questionId:question.id,response,correct:null,rubricScore:rubric.score,rubricMaxScore:rubric.maxScore,rubricRatings:{...rubric.ratings}};
    }
    const correct=formalAnswerCorrect(question,response);
    const unit=course.units.find(item=>item.id===question.unitId);
    if(correct)score++;
    else if(unit)recordWrongAnswer({...question,lastSelected:response},unit);
    assessmentEngine.recordAnswer(learning.skillStats,question.id,correct,isTest?"biweekly_test":"weekly_quiz",now);
    return {questionId:question.id,response,correct};
  });
  const writingAnswers=answers.filter(answer=>answer.rubricMaxScore!=null);
  const writingScore=writingAnswers.length?writingAnswers.reduce((sum,answer)=>sum+answer.rubricScore,0):null;
  const writingMaxScore=writingAnswers.length?writingAnswers.reduce((sum,answer)=>sum+answer.rubricMaxScore,0):null;
  learning.formalQuizResults.unshift({assessmentType,quizId:plan.id,week:plan.week??null,testNumber:plan.number??null,title:plan.title,score,total:objectiveQuestions.length,questionCount:questions.length,writingScore,writingMaxScore,at:now,answers});
  learning.formalQuizResults=learning.formalQuizResults.slice(0,100);
  delete learning.formalQuizDrafts[plan.id];
  save();
  view.formalQuizSubmitted=true;
  render();
}

function submitQuiz() {
  if(view.quizSubmitted)return;
  const unit=course.units.find(u=>u.id===view.quizUnitId);
  const questions=assessments[view.quizUnitId]||[];
  if(!unit||!questions.length||!questions.every((_,i)=>Number.isInteger(view.quizAnswers[i])))return;
  const now=Date.now();
  let score=0;
  questions.forEach((q,i)=>{
    const correct=view.quizAnswers[i]===q.answer;
    if(correct)score++;
    else recordWrongAnswer({...q,lastSelected:view.quizAnswers[i]},unit);
    assessmentEngine.recordAnswer(learning.skillStats,q.id,correct,"path_checkpoint",now);
  });
  const answers=questions.map((q,i)=>view.quizAnswers[i]);
  learning.quizResults.unshift({
    unitId:unit.id,unitTitle:unit.title,score,total:questions.length,at:now,
    answers:questions.map((q,i)=>({questionId:q.id,selected:answers[i],correct:answers[i]===q.answer})),
    skillResults:assessmentEngine.summarizeAttempt(questions,answers)
  });
  learning.quizResults=learning.quizResults.slice(0,100);
  save();
  view.quizSubmitted=true;
  render();
}

function reviewSession() {
  const id=view.reviewQueue[view.reviewIndex];
  const item=learning.reviewItems[id];
  if(!item){view.page="assessment-center";assessmentCenter();return;}
  const isChoice=item.format==="multiple_choice" || Array.isArray(item.options)&&item.options.length>0;
  const response=isChoice?view.reviewSelected:view.reviewAnswer;
  const correct=view.reviewSubmitted?formalAnswerCorrect(item,response):false;
  const reference=isChoice?(item.options||[])[item.answer]:(item.format==="diagramming"?Object.entries(item.diagramAnswer||{}).map(([key,value])=>key+": "+value).join(" · "):(item.acceptedAnswers||[])[0]||item.answer);
  let control="";
  if(isChoice){
    control='<div class="quiz-options">'+(item.options||[]).map((option,index)=>{
      let cls=view.reviewSelected===index?"selected":"";
      if(view.reviewSubmitted&&index===item.answer)cls="is-correct";
      else if(view.reviewSubmitted&&view.reviewSelected===index&&view.reviewSelected!==item.answer)cls="is-wrong";
      return '<button class="quiz-option '+cls+'" data-review-option="'+index+'" '+(view.reviewSubmitted?"disabled":"")+'>'+esc(option)+'</button>';
    }).join("")+'</div>';
  }else if(item.format==="diagramming"){
    control=diagramControlMarkup(item.diagram,view.reviewAnswer,"data-review-answer","data-review-part",view.reviewSubmitted);
  }else if(item.format==="editing"){
    control='<textarea class="formal-answer-input" rows="3" data-review-answer placeholder="Rewrite or repair the sentence" '+(view.reviewSubmitted?"disabled":"")+'>'+esc(view.reviewAnswer||"")+'</textarea>';
  }else{
    control='<input class="formal-answer-input" type="text" data-review-answer value="'+esc(view.reviewAnswer||"")+'" placeholder="Type your answer" '+(view.reviewSubmitted?"disabled":"")+'/>';
  }
  app.innerHTML = '<div class="back-row">'+button("← 复习中心","assessment-center","button secondary")+'<span class="muted">复习 '+(view.reviewIndex+1)+' / '+view.reviewQueue.length+'</span></div>'+
    '<section class="chapter fade-in"><div class="step-kicker">SPACED RETRIEVAL</div><h2>把知识从记忆里取出来</h2><p class="chapter-intro">'+esc(item.unitTitle)+' · 这道题之前答错 '+item.wrongCount+' 次。先独立作答，再查看解释。</p>'+
    '<article class="quiz-question review-question"><div class="eyebrow">REVIEW QUESTION · '+esc(item.format||"multiple_choice")+'</div><h3>'+esc(item.prompt)+'</h3>'+control+
    (view.reviewSubmitted?'<div class="assessment-explanation"><strong>'+(correct?"回答正确":"这次仍未答对")+'</strong><p>'+esc(item.explanation)+'</p>'+(correct?"":'<small>参考答案：'+esc(reference||"请结合解析检查答案")+'</small>')+'<small>下一次复习：'+formatDate(item.dueAt)+' · 间隔 '+item.intervalDays+' 天</small></div>':"")+'</article>'+
    (view.reviewSubmitted?button(view.reviewIndex===view.reviewQueue.length-1?"完成本轮复习":"下一道复习题 →","next-review"):'<div class="quiz-submit-row"><span class="muted">正确后延长复习间隔；答错则回到 1 天。</span><button class="button" data-action="submit-review" '+(formalAnswerComplete(item,response)?"":"disabled")+'>提交答案</button></div>')+
    '</section>';
}

function submitReview() {
  if(view.reviewSubmitted)return;
  const item=learning.reviewItems[view.reviewQueue[view.reviewIndex]];
  if(!item)return;
  const isChoice=item.format==="multiple_choice" || Array.isArray(item.options)&&item.options.length>0;
  const response=isChoice?view.reviewSelected:view.reviewAnswer;
  if(!formalAnswerComplete(item,response))return;
  const now=Date.now();
  const correct=formalAnswerCorrect(item,response);
  if(correct){
    item.correctCount=(item.correctCount||0)+1;
    const intervals=[1,3,7,14];
    const current=Math.max(0,intervals.indexOf(item.intervalDays||1));
    item.intervalDays=intervals[Math.min(current+1,intervals.length-1)];
    item.lastResult="correct";
  }else{
    item.wrongCount=(item.wrongCount||0)+1;
    item.correctCount=0;
    item.intervalDays=1;
    item.lastResult="wrong";
  }
  item.lastSelected=response;
  item.lastReviewedAt=now;
  item.dueAt=now+item.intervalDays*DAY_MS;
  assessmentEngine.recordAnswer(learning.skillStats,item.id,correct,"spaced_review",now);
  save();
  view.reviewSubmitted=true;
  render();
}
function syncNavigation() {
  const assessmentPages = ["assessment-center", "quiz", "formal-quiz", "review-session"];
  const activePage = assessmentPages.includes(view.page) ? "assessment-center" : "home";
  (document.querySelectorAll?.(".site-nav-link[data-page]") || []).forEach(link => {
    const active = link.dataset.page === activePage;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (window.location?.href && window.history?.replaceState && typeof URL !== "undefined") {
    const url = new URL(window.location.href);
    if (activePage === "assessment-center") url.searchParams.set("page", "assessment-center");
    else url.searchParams.delete("page");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }
}
function render() {
  syncNavigation();
  if(view.page==="home") home();
  else if(view.page==="unit") unitPage(view.unitId);
  else if(view.page==="assessment-center") assessmentCenter();
  else if(view.page==="quiz") quizPage(view.quizUnitId);
  else if(view.page==="formal-quiz") formalQuizPage(view.formalQuizId);
  else if(view.page==="review-session") reviewSession();
}
app.addEventListener("click",e=>{
 const b=e.target.closest("button"); if(!b)return;
 const a=b.dataset.action;
 if(a==="assessment-center"){view.page="assessment-center";render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a?.startsWith("path-quiz:")){view.page="quiz";view.quizUnitId=a.slice(10);view.quizAnswers={};view.quizSubmitted=false;render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a?.startsWith("formal-quiz:")){view.page="formal-quiz";view.formalQuizType="weekly";view.formalQuizId=a.slice(12);view.formalQuizAnswers=JSON.parse(JSON.stringify(learning.formalQuizDrafts?.[view.formalQuizId]?.answers||{}));view.formalQuizSubmitted=false;view.formalQuizQuestions=[];render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a?.startsWith("formal-test:")){view.page="formal-quiz";view.formalQuizType="biweekly";view.formalQuizId=a.slice(12);view.formalQuizAnswers=JSON.parse(JSON.stringify(learning.formalQuizDrafts?.[view.formalQuizId]?.answers||{}));view.formalQuizSubmitted=false;view.formalQuizQuestions=[];render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a==="submit-formal-quiz"){submitFormalQuiz();return;}
 if(a==="submit-quiz"){submitQuiz();return;}
 if(a==="start-review"){const due=dueReviewItems();const queue=due.length?due:allReviewItems();if(!queue.length)return;view.page="review-session";view.reviewQueue=queue.map(item=>item.id);view.reviewIndex=0;view.reviewSelected=null;view.reviewAnswer="";view.reviewSubmitted=false;render();return;}
 if(a==="submit-review"){submitReview();return;}
 if(a==="next-review"){if(view.reviewIndex<view.reviewQueue.length-1){view.reviewIndex++;view.reviewSelected=null;view.reviewAnswer="";view.reviewSubmitted=false;render();}else{view.page="assessment-center";render();}return;}
 if(a==="home"){view={page:"home",unitId:null,lessonIndex:0,answer:null,transferOpen:false};render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a==="continue"){const u=course.units.find(x=>x.status==="active"&&!unitDone(x.id)) || course.units.find(x=>x.status==="active");if(!u)return;view={page:"unit",unitId:u.id,lessonIndex:firstIncompleteLessonIndex(u),answer:null,toyAnswer:null,transferOpen:false};render();return;}
 if(a?.startsWith("unit:")){const id=a.slice(5);const u=course.units.find(x=>x.id===id);view={page:"unit",unitId:id,lessonIndex:u?.lessons?.length?firstIncompleteLessonIndex(u):0,answer:null,toyAnswer:null,transferOpen:false};render();return;}
 if(a==="next-lesson"){const u=course.units.find(x=>x.id===view.unitId);if(!u)return;learning.completedLessons[lessonKey(u.id,view.lessonIndex)]=Date.now();if(view.lessonIndex<u.lessons.length-1){view.lessonIndex++;view.answer=null;view.toyAnswer=null;view.transferOpen=false;}else{learning.completedUnits[u.id]=true;view.page="home";}save();render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a==="show-transfer"){view.transferOpen=!view.transferOpen;render();return;}
 if(b.dataset.quizQuestion!==undefined){view.quizAnswers[Number(b.dataset.quizQuestion)]=Number(b.dataset.quizOption);render();return;}
 if(b.dataset.formalQuestion!==undefined){view.formalQuizAnswers[b.dataset.formalQuestion]=Number(b.dataset.formalOption);saveFormalDraft();render();return;}
 if(b.dataset.reviewOption!==undefined){view.reviewSelected=Number(b.dataset.reviewOption);render();return;}
 if(b.dataset.toyAnswer!==undefined){view.toyAnswer=Number(b.dataset.toyAnswer);render();return;}
 if(b.dataset.answer!==undefined){view.answer=Number(b.dataset.answer);render();return;}
});
app.addEventListener("input",e=>{
 const target=e.target;
 if(target?.dataset?.formalAnswer!==undefined){
   const id=target.dataset.formalAnswer;
   const question=(view.formalQuizQuestions||[]).find(item=>item.id===id);
   if(question?.format==="diagramming"){
     view.formalQuizAnswers[id]={...(view.formalQuizAnswers[id]||{}),[target.dataset.formalPart]:target.value};
   }else if(question?.format==="writing"){
     view.formalQuizAnswers[id]={...(view.formalQuizAnswers[id]||{}),text:target.value};
     const wordCount=app.querySelector('[data-writing-word-count="'+id+'"]');
     if(wordCount)wordCount.textContent=String(writingWordCount(target.value));
   }else{
     view.formalQuizAnswers[id]=target.value;
   }
   saveFormalDraft();
   updateFormalSubmitState();
 }
 if(target?.dataset?.reviewAnswer!==undefined){
   const item=learning.reviewItems[view.reviewQueue[view.reviewIndex]];
   if(item?.format==="diagramming"){
     view.reviewAnswer={...(view.reviewAnswer&&typeof view.reviewAnswer==="object"?view.reviewAnswer:{}),[target.dataset.reviewPart]:target.value};
   }else{
     view.reviewAnswer=target.value;
   }
   const submit=app.querySelector('[data-action="submit-review"]');
   if(submit)submit.disabled=!item||!formalAnswerComplete(item,view.reviewAnswer);
 }
});
app.addEventListener("change",e=>{
 const target=e.target;
 if(target?.dataset?.formalRubric!==undefined){
   const id=target.dataset.formalRubric;
   const criterion=target.dataset.formalCriterion;
   const current=view.formalQuizAnswers[id]&&typeof view.formalQuizAnswers[id]==="object"?view.formalQuizAnswers[id]:{text:"",rubric:{}};
   const rubric={...(current.rubric||{})};
   if(target.value==="")delete rubric[criterion];
   else rubric[criterion]=Number(target.value);
   view.formalQuizAnswers[id]={...current,rubric};
   saveFormalDraft();
   updateFormalSubmitState();
 }
});
render();