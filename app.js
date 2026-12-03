const app = document.querySelector("#app");
const course = window.LG_COURSE;
const STORE = "language-grove-progress-v1";
let progress = {};
try { progress = JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { progress = {}; }
let view = { page: "home", unitId: null, lessonIndex: 0, answer: null, toyAnswer: null, transferOpen: false, showAll: false };

const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const doneCount = () => Object.values(progress).filter(Boolean).length;
const totalLessons = course.units.reduce((n,u)=>n+(u.lessons?.length || u.lessonCount || 0),0);
const unitDone = id => !!progress[id];
const save = () => localStorage.setItem(STORE, JSON.stringify(progress));
const button = (label, action, cls="button") => '<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const pct = Math.round(doneCount()/course.units.length*100);

function home() {
  const active = course.units.find(u=>u.status==="active");
  app.innerHTML = '<section class="portal-hero fade-in"><div><div class="eyebrow">A COMPLETE LANGUAGE LEARNING JOURNEY</div><h1>从理解一句话，<br><em>到写出一篇文章。</em></h1><p class="hero-copy">完整覆盖 Grade 5 Language 的句子结构、词类、动词、书写规范、词语选择、推断与写作。不是术语清单，而是一条条由真实问题推动的学习路径。</p><div class="hero-actions">'+button("继续学习 →","continue")+'<span class="muted">本地保存学习进度</span></div></div><div class="portal-progress"><div class="eyebrow">YOUR LEARNING GROVE</div><div class="progress-ring"><strong>'+doneCount()+'</strong><span>/ '+course.units.length+'</span></div><p>已完成学习路径</p><div class="meter"><span style="width:'+pct+'%"></span></div><small>'+pct+'% 路径完成 · '+totalLessons+' 个规划课时（含待开发单元）</small></div></section>'+
  '<section class="seed-banner"><div class="eyebrow">THE ONE SEED · 唯一核心问题</div><h2>'+esc(course.seed)+'</h2><p>每个知识模块都从这个问题生长，但不会为了制造因果而扭曲事实。规则、术语和约定需要记忆时，会明确告诉你。</p></section>'+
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
  app.innerHTML = '<div class="back-row">'+button("← 全部课程","home","button secondary")+'<span class="muted">路径 '+unit.number+' · 第 '+(view.lessonIndex+1)+' / '+total+' 课</span></div>'+
  '<section class="chapter fade-in"><div class="step-kicker">LEARNING PATH '+unit.number+'</div><h2>'+esc(unit.title)+'</h2><p class="chapter-intro">'+esc(unit.question)+'</p><div class="progress">'+unit.lessons.map((_,i)=>'<span class="'+(i<=view.lessonIndex?"active":"")+'"></span>').join("")+'</div>'+
  '<div class="lesson-title"><div class="eyebrow">LESSON '+String(view.lessonIndex+1).padStart(2,"0")+'</div><h2>'+esc(lesson.title)+'</h2></div>'+
  '<div class="lesson-grid"><aside class="thought-card"><div class="eyebrow">WHY THIS LESSON?</div><h3>我们要解决的问题</h3><p>'+esc(lesson.question)+'</p><div class="quote">先观察差异，再学习名称。</div></aside>'+
  '<article class="play-card"><div class="eyebrow">BUILD THE IDEA</div><h3>先建立理解</h3><p class="lesson-explanation">'+esc(lesson.explanation)+'</p><div class="example-stack">'+lesson.examples.map(ex=>'<div class="example"><small>'+esc(ex.label)+'</small><strong>'+esc(ex.text)+'</strong><p>'+esc(ex.note)+'</p></div>').join("")+'</div>'+
  '<div class="misconception"><strong>容易混淆的地方</strong><p>'+esc(lesson.misconception)+'</p></div>'+diagramMarkup+roleMapMarkup+toyMarkup+
  '<div class="task-block"><div class="eyebrow">CHECK YOUR UNDERSTANDING</div><h3>'+esc(lesson.practice.prompt)+'</h3><div class="choice-list">'+lesson.practice.options.map((o,i)=>'<button class="choice '+(view.answer===i?(i===lesson.practice.answer?"is-correct":"is-wrong"):"")+'" data-answer="'+i+'">'+esc(o)+'</button>').join("")+'</div>'+
  (view.answer!==null?'<div class="feedback '+(view.answer===lesson.practice.answer?"":"bad")+'">'+esc(lesson.practice.feedback[view.answer])+'</div>': '<div class="feedback">选择答案后，查看判断依据。</div>')+'</div>'+
  '<details class="transfer-box" '+(view.transferOpen?"open":"")+'><summary>迁移测试：换一个新例子</summary><p>'+esc(lesson.practice.transfer)+'</p><button class="button secondary" data-action="show-transfer">显示推理提示</button>'+(view.transferOpen?'<div class="reveal-note">'+esc(lesson.practice.transferAnswer)+'</div>':"")+'</details>'+
  '<div class="next-row"><span class="muted">'+(progress[unit.id]?"本路径已标记完成":"完成练习后再继续")+'</span>'+'<button class="button" data-action="next-lesson" '+(view.answer===lesson.practice.answer && (!lesson.toy || view.toyAnswer===lesson.toy.answer)?'':'disabled')+'>'+(view.lessonIndex===total-1?"完成本路径 ✓":"下一课 →")+'</button>'+'</div></article></div></section>';
}
function render() { if(view.page==="home") home(); else if(view.page==="unit") unitPage(view.unitId); }
app.addEventListener("click",e=>{
 const b=e.target.closest("button"); if(!b)return;
 const a=b.dataset.action;
 if(a==="home"){view={page:"home",unitId:null,lessonIndex:0,answer:null,transferOpen:false};render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a==="continue"){const u=course.units.find(x=>x.status==="active"&&!unitDone(x.id)) || course.units.find(x=>x.status==="active");view={page:"unit",unitId:u.id,lessonIndex:0,answer:null,toyAnswer:null,transferOpen:false};render();return;}
 if(a?.startsWith("unit:")){const id=a.slice(5);view={page:"unit",unitId:id,lessonIndex:0,answer:null,toyAnswer:null,transferOpen:false};render();return;}
 if(a==="next-lesson"){const u=course.units.find(x=>x.id===view.unitId);if(view.lessonIndex<u.lessons.length-1){view.lessonIndex++;view.answer=null;view.toyAnswer=null;view.transferOpen=false;}else{progress[u.id]=true;save();view.page="home";}render();window.scrollTo({top:0,behavior:"smooth"});return;}
 if(a==="show-transfer"){view.transferOpen=!view.transferOpen;render();return;}
 if(b.dataset.toyAnswer!==undefined){view.toyAnswer=Number(b.dataset.toyAnswer);render();return;}
 if(b.dataset.answer!==undefined){view.answer=Number(b.dataset.answer);render();return;}
});
render();