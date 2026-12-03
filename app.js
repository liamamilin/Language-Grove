const app = document.querySelector("#app");

const state = {
  stage: -1,
  completed: false,
  seedChoice: null,
  role: "subject",
  roleSelection: new Set(),
  roleSolved: { subject: false, predicate: false },
  roleFeedback: "",
  coreChoice: null,
  completeSubjectSelection: new Set(),
  completePredicateSelection: new Set(),
  coreSolved: false,
  completeSubjectSolved: false,
  predicateSelection: new Set(),
  predicateMode: "verb",
  verbPhraseSolved: false,
  completePredicateSolved: false,
  predicateFeedback: "",
  compoundFirst: null,
  compoundSecond: null,
  repairChoice: null,
  transferChoice: null
};

const stages = [
  {
    tag: "THE SEED · 01",
    title: "一句话，什么时候算说完？",
    intro: "先不背定义。比较几组词，观察：读者什么时候已经听到一个完整意思，什么时候还在等后半句？",
    bridgeTitle: "从哪里开始？",
    bridge: "我们每天都在听和说句子。先从这个熟悉经验出发：有些词组只是提到一个对象；有些话已经说清楚发生了什么；还有些话虽然说了一半，却让人继续等待。",
    anchor: "有词语 ≠ 有完整表达"
  },
  {
    tag: "THE FIRST GROWTH · 02",
    title: "一句话，围绕什么展开？",
    intro: "当我们确认一句话表达了完整意思，就可以进一步观察它的内部组织：它在谈论谁或什么？又关于它说了什么？",
    bridgeTitle: "为什么需要这一步？",
    bridge: "刚才我们发现，有些词组能独立表达完整意思。但这个判断还没有告诉我们：完整意思是怎样组织出来的。现在把句子分成两部分，看看它谈论的对象，以及关于这个对象说的内容。",
    anchor: "先找谈论对象，再找关于它说的话"
  },
  {
    tag: "GROWTH · 03",
    title: "主语为什么不只是一个词？",
    intro: "有时句子谈论的对象很简单，有时它带着数量、描述和来源信息。我们要找到整个主语，也要看清其中最核心的词。",
    bridgeTitle: "为什么需要这一步？",
    bridge: "刚才我们已经能找到 Subject。但如果只把主语理解成一个名词，就会漏掉它前面的描述和后面的限定。我们需要区分“整个主语”与“主语的中心词”。",
    anchor: "The three curious children from Canada"
  },
  {
    tag: "GROWTH · 04",
    title: "谓语不等于一个动词",
    intro: "动词是句子的核心，但关于主语说的内容，通常比动词本身更多。让我们把动词短语和完整谓语拆开看。",
    bridgeTitle: "为什么需要这一步？",
    bridge: "我们已经能把句子分成 Subject 和 Predicate。但 Predicate 里面可能有助动词、主要动词、宾语和修饰信息。若把 Predicate 当成一个动词，就会把它包含的其他信息丢掉。",
    anchor: "动词短语是核心；完整谓语还包含更多内容"
  },
  {
    tag: "GROWTH · 05",
    title: "and 后面，一定是另一个句子吗？",
    intro: "同样一个 and，有时连接同一个主语的两个动作，有时连接两套完整的主谓结构。区别不在 and，而在句子有几套主干。",
    bridgeTitle: "为什么需要这一步？",
    bridge: "我们已经知道一个句子有主语和谓语。但一个主语可能做两个动作；也可能出现两个各自完整的主谓结构。只看 and 无法区分，我们必须检查它连接的究竟是什么。",
    anchor: "看连接了几个动作，还是几套完整表达"
  },
  {
    tag: "GROWTH · 06",
    title: "有主语、有动词，就一定能独立成句吗？",
    intro: "有些结构看起来已经有主语和动词，却仍然让读者等待后续。现在我们要判断：一个分句能不能独立站立？",
    bridgeTitle: "为什么需要这一步？",
    bridge: "我们已经看到，一个句子可以包含多个分句。但并不是每个分句都能独立表达完整意思。要判断句子边界，就必须区分能够独立表达的部分，以及必须依附其他部分的内容。",
    anchor: "有主语和动词，不代表意思已经完整"
  }
];

const words = {
  sentence: ["The", "curious", "student", "opened", "the", "old", "map."],
  subject: ["The", "three", "curious", "children", "from", "Canada", "built", "a", "treehouse."],
  predicate: ["Mia", "has", "carefully", "packed", "her", "bag", "before", "dinner."]
};

function button(label, action, cls = "button", disabled = false) {
  return '<button class="' + cls + '" data-action="' + action + '"' + (disabled ? " disabled" : "") + ">" + label + "</button>";
}
function progress() {
  return '<div class="progress" aria-label="学习进度">' + stages.map((_, i) =>
    '<span class="' + (i <= state.stage ? "active" : "") + '"></span>'
  ).join("") + "</div>";
}
function tokenButtons(list, selected, attr) {
  return list.map((word, i) =>
    '<button class="word-chip ' + (selected.has(i) ? "selected" : "") + '" data-' + attr + '="' + i + '">' + word + "</button>"
  ).join("");
}
function bridgeCard(s) {
  return '<aside class="thought-card"><div class="eyebrow">' +
    (state.stage === 0 ? "THE STARTING POINT" : "THE REASON TO GROW") +
    '</div><h3>' + s.bridgeTitle + '</h3><p>' + s.bridge +
    '</p><div class="quote">' + s.anchor +
    '</div><p class="muted">先解决眼前这个问题。只有当它带来新的疑问，我们才继续引入下一个概念。</p></aside>';
}
function lessonFrame(s, panel) {
  return '<section class="chapter fade-in"><div class="chapter-top"><div><div class="step-kicker">' +
    s.tag + '</div><h2>' + s.title + '</h2><p class="chapter-intro">' +
    s.intro + '</p></div><div class="eyebrow">DISCOVERY ' +
    String(state.stage + 1).padStart(2, "0") + " / " + String(stages.length).padStart(2, "0") +
    '</div></div>' + progress() + '<div class="lesson-grid">' +
    bridgeCard(s) + panel + '</div></section>';
}
function hero() {
  return '<section class="hero fade-in"><div><div class="eyebrow">A DIFFERENT WAY TO LEARN LANGUAGE</div>' +
    '<h1>不要先背规则。<br><em>先看见语言。</em></h1>' +
    '<p class="hero-copy">从一个你已经熟悉的问题出发。观察、操作、犯错、修正，让英语知识从真实的问题里一步一步长出来。</p>' +
    '<div class="seed-line">今天的起点：什么让一串词语成为一句话？</div><div class="hero-actions">' +
    button("开始这次探索 →", "begin") +
    '<a class="text-link" href="#why">为什么这样学？ ↓</a></div></div>' +
    '<div class="hero-art"><div class="sun"></div><div class="orbit"></div><div class="orbit two"></div>' +
    '<div class="tree"><div class="leaf a"></div><div class="leaf b"></div><div class="leaf c"></div><div class="leaf d"></div><div class="trunk"></div></div>' +
    '<div class="floating-note one">01 · 一个问题</div><div class="floating-note two">02 · 一次发现</div></div></section>' +
    '<section id="why" class="reflection fade-in"><div class="eyebrow">THE LEARNING PRINCIPLE</div>' +
    '<h3>先弄清楚知识要解决什么问题，再学习它的名字。</h3>' +
    '<p>每个术语都应该对应一个你已经观察到的区别。我们先建立能解释现象的初步模型，再用正式术语把它压缩、校准。不会一开始就把整本教材的目录摊开。</p></section>';
}
function stage0() {
  const feedback = state.seedChoice === null ? "先凭直觉选择。暂时不要找主语、谓语等术语。" :
    state.seedChoice === 1 ? "判断正确。第二句独立表达了一个完整意思。第一句只提到对象；第三句以 Because 开头，让人自然等待“因为……所以怎样”。" :
    state.seedChoice === 0 ? "这组词让我们知道谈论什么，但还没有说这个对象发生了什么。读者仍在等一个完整判断。" :
    "它有动作，却以 Because 开头，把这段话变成了原因说明。读者会继续问：因为它追了球，后来怎样？";
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 01 · SENTENCE GATE</div>' +
    '<h3>哪一句可以独立把意思说完？</h3><p>把它们想象成别人突然对你说的一句话。哪一句说完后，你不需要再等后续？</p>' +
    '<div class="choice-list">' +
    '<button class="choice ' + (state.seedChoice === 0 ? "is-wrong" : "") + '" data-seed="0">The little brown dog.</button>' +
    '<button class="choice ' + (state.seedChoice === 1 ? "is-correct" : "") + '" data-seed="1">The little brown dog chased the ball.</button>' +
    '<button class="choice ' + (state.seedChoice === 2 ? "is-wrong" : "") + '" data-seed="2">Because the little brown dog chased the ball.</button>' +
    '</div><div class="feedback ' + (state.seedChoice !== null && state.seedChoice !== 1 ? "bad" : "") + '">' + feedback + '</div>' +
    (state.seedChoice === 1 ? '<div class="reveal-note"><strong>把发现命名：Sentence（句子）</strong><p>在这门课程的句子分析中，我们先把能够独立表达完整意思的结构视为完整句子的核心。记住：我们先观察到差别，再给它命名。</p></div>' : "") +
    '<div class="next-row"><span class="muted">观察重点：读者是否还在等待后续？</span>' +
    button("继续：拆开句子 →", "next", "button", state.seedChoice !== 1) + '</div></div>';
}
function stage1() {
  const expected = state.role === "subject" ? [0, 1, 2] : [3, 4, 5, 6];
  const solved = state.roleSolved[state.role];
  const right = expected.length === state.roleSelection.size && expected.every(i => state.roleSelection.has(i));
  const feedback = state.roleFeedback || (solved ?
    (state.role === "subject" ? "你找到了完整主语：The curious student。" : "你找到了完整谓语：opened the old map。") :
    "点击词语进行选择。选完后检查你的判断。");
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 02 · SENTENCE ANATOMY</div>' +
    '<h3>把句子分成两个部分</h3><p>这句话谈论谁？关于这个对象，又说了什么？先选主语，再选谓语。</p>' +
    '<div class="quote">The curious student opened the old map.</div>' +
    '<div class="toggle-row"><button class="toggle ' + (state.role === "subject" ? "active" : "") + '" data-role="subject">找 Subject</button>' +
    '<button class="toggle ' + (state.role === "predicate" ? "active" : "") + '" data-role="predicate">找 Predicate</button></div>' +
    '<div class="sentence-builder">' + tokenButtons(words.sentence, state.roleSelection, "role-word") + '</div>' +
    '<div class="feedback ' + (state.roleFeedback.startsWith("还") ? "bad" : "") + '">' + feedback + '</div>' +
    button("检查我的划分", "check-role", "button secondary") +
    (state.roleSolved.subject && state.roleSolved.predicate ?
      '<div class="reveal-note"><strong>把发现命名：Subject + Predicate</strong><p>Subject 是句子谈论的对象；Predicate 是关于这个对象说的全部内容。注意：Predicate 不等于一个动词，它是一个更大的句子部分。</p></div>' : "") +
    '<div class="next-row"><span class="muted">两个部分都找对，才算完成这一步。</span>' +
    button("继续：主语里面还有什么？ →", "next", "button", !(state.roleSolved.subject && state.roleSolved.predicate)) + '</div></div>';
}
function stage2() {
  const complete = state.completeSubjectSolved;
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 03 · SUBJECT ZOOM</div>' +
    '<h3>先找中心，再圈出整个主语</h3><p>读这个句子。先找最核心的名词，再找出整个主语包含哪些词。</p>' +
    '<div class="quote">The three curious children from Canada built a treehouse.</div>' +
    '<div class="task-block"><div class="task-label">TASK A · 找主语中心词</div><div class="task-prompt">这句话主要谈论谁？</div>' +
    '<div class="sentence-builder">' + words.subject.map((w, i) => '<button class="word-chip ' + (state.coreChoice === i ? (i === 3 ? "selected" : "is-wrong") : "") + '" data-core="' + i + '">' + w + '</button>').join("") + '</div>' +
    '<div class="feedback ' + (state.coreChoice !== null && state.coreChoice !== 3 ? "bad" : "") + '">' +
    (state.coreSolved ? "正确。children 是主语的中心词。" : state.coreChoice === null ? "提示：找出真正被谈论的人或事物，不要被描述词带走。" : "再看一看：three、curious、from Canada 都是在补充说明谁？") + '</div></div>' +
    (state.coreSolved ? '<div class="task-block"><div class="task-label">TASK B · 找完整主语</div><div class="task-prompt">把属于主语的所有词都选出来，然后检查。</div>' +
    '<div class="sentence-builder">' + tokenButtons(words.subject, state.completeSubjectSelection, "complete-word") + '</div>' +
    button("检查完整主语", "check-complete-subject", "button secondary") +
    '<div class="feedback">' + (complete ? "正确！The three curious children from Canada 是完整主语。" : "别把 built a treehouse 也圈进去；那是关于主语说的内容。") + '</div></div>' : "") +
    (complete ? '<div class="reveal-note"><strong>把发现命名：Simple Subject / Complete Subject</strong><p>Simple Subject 是主语中心词 children；Complete Subject 是包含所有限定和描述的完整主语。一个主语可以由多个词组成。</p></div>' : "") +
    '<div class="next-row"><span class="muted">从“谁”进一步看清“谁的完整信息”。</span>' +
    button("继续：谓语里面有什么？ →", "next", "button", !complete) + '</div></div>';
}
function stage3() {
  const complete = state.completePredicateSolved;
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 04 · PREDICATE DETECTIVE</div>' +
    '<h3>动词短语和完整谓语，谁更大？</h3><p>观察这句话。先找共同构成动词短语的词，再圈出关于 Mia 说的全部内容。</p>' +
    '<div class="quote">Mia has carefully packed her bag before dinner.</div>' +
    '<div class="task-block"><div class="task-label">TASK A · 找动词短语</div><div class="task-prompt">哪些词共同构成这里的动词短语？</div>' +
    '<div class="sentence-builder">' + tokenButtons(words.predicate, state.predicateSelection, "predicate-word") + '</div>' +
    button("检查动词短语", "check-verb-phrase", "button secondary") +
    '<div class="feedback ' + (state.predicateFeedback.startsWith("还") ? "bad" : "") + '">' +
    (state.verbPhraseSolved ? "正确：has packed。has 是助动词，packed 是主要动词；它们共同构成动词短语。" :
      state.predicateFeedback || "提示：has 帮助 packed 表达时态和结构，不要只盯着 packed。") + '</div></div>' +
    (state.verbPhraseSolved ? '<div class="task-block"><div class="task-label">TASK B · 找完整谓语</div><div class="task-prompt">现在把关于 Mia 说的全部内容圈出来。</div>' +
    '<div class="sentence-builder">' + tokenButtons(words.predicate.slice(1), state.completePredicateSelection, "complete-predicate-word") + '</div>' +
    button("检查完整谓语", "check-complete-predicate", "button secondary") +
    '<div class="feedback">' + (complete ? "正确：has carefully packed her bag before dinner。" : "从 has 开始，一直到句末。carefully、her bag 和 before dinner 都补充了关于 Mia 的信息。") + '</div></div>' : "") +
    (complete ? '<div class="reveal-note"><strong>把发现命名：Simple Predicate / Complete Predicate</strong><p>在这里，Simple Predicate 是动词短语 has packed；Complete Predicate 是 has carefully packed her bag before dinner。动词短语是核心，完整谓语还包括宾语和修饰信息。</p></div>' : "") +
    '<div class="share-card"><div class="eyebrow">LANGUAGE GROVE · CASE FILE 004</div>' +
    '<div class="big">' + (complete ? "CASE CLOSED" : "WHO DID IT?") + '</div>' +
    '<h3>' + (complete ? "动词没有偷走整个谓语。" : "Verb：我只是核心，不要让我背整条谓语的锅。") + '</h3>' +
    '<p>' + (complete ? "你已经区分了动词短语与完整谓语。可以把这条语法案件分享出去。" : "案件线索：助动词 + 主要动词 + 其他说明，可能一起构成完整谓语。") + '</p></div>' +
    '<div class="share-actions">' + button("分享这条语法案件 ↗", "share", "button secondary") + '</div>' +
    '<div class="next-row"><span class="muted">先看见范围，再记住名称。</span>' +
    button("继续：and 连接了什么？ →", "next", "button", !complete) + '</div></div>';
}
function stage4() {
  const q1 = state.compoundFirst;
  const q2 = state.compoundSecond;
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 05 · ONE OR TWO?</div>' +
    '<h3>同样有 and，结构却不一样</h3><p>不要只看连接词。看每个句子里有几个主语、几个动作，以及是否出现两套完整表达。</p>' +
    '<div class="compare-cards"><button class="compare-card ' + (q1 === "a" ? "chosen" : "") + '" data-compound-q="first" data-compound-answer="a"><span class="task-label">SENTENCE A</span><strong>The puppy barked and wagged its tail.</strong><small>一只小狗，两个动作</small></button>' +
    '<button class="compare-card ' + (q1 === "b" ? "chosen" : "") + '" data-compound-q="first" data-compound-answer="b"><span class="task-label">SENTENCE B</span><strong>The puppy barked, and its owner opened the door.</strong><small>小狗做一件事，主人做另一件事</small></button></div>' +
    '<div class="task-block"><div class="task-label">TASK A</div><div class="task-prompt">哪一句是“一个主语，两个动作”？</div>' +
    '<div class="feedback">' + (q1 === "a" ? "正确。The puppy 同时是 barked 和 wagged 的主语。" : q1 === "b" ? "再想想：第二句里，opened 的执行者还是 puppy 吗？" : "选择 A 或 B。") + '</div></div>' +
    '<div class="task-block"><div class="task-label">TASK B</div><div class="task-prompt">哪一句包含两套可以独立表达的主谓结构？</div>' +
    '<div class="choice-list"><button class="choice ' + (q2 === "a" ? "is-wrong" : "") + '" data-compound-q="second" data-compound-answer="a">Sentence A</button>' +
    '<button class="choice ' + (q2 === "b" ? "is-correct" : "") + '" data-compound-q="second" data-compound-answer="b">Sentence B</button></div>' +
    '<div class="feedback">' + (q2 === "b" ? "正确。The puppy barked 和 its owner opened the door 各自有主语与谓语。" : q2 === "a" ? "Sentence A 只有一个主语。它有两个动作，但不是两套完整主谓结构。" : "检查每个动作是谁做的。") + '</div></div>' +
    (q1 === "a" && q2 === "b" ? '<div class="reveal-note"><strong>把发现命名：Compound Predicate / Compound Sentence</strong><p>Compound Predicate：一个主语对应多个谓语动作。Compound Sentence：两个或以上独立分句并列。and 只是连接工具，真正决定结构的是它连接了什么。</p></div>' : "") +
    '<div class="next-row"><span class="muted">不要只认 and，要看它连接的结构。</span>' +
    button("继续：分句能独立站立吗？ →", "next", "button", !(q1 === "a" && q2 === "b")) + '</div></div>';
}
function stage5() {
  const repair = state.repairChoice;
  const transfer = state.transferChoice;
  return '<div class="play-card"><div class="eyebrow">INTERACTIVE 06 · SENTENCE REPAIR SHOP</div>' +
    '<h3>修好这句话，再找出它的独立部分</h3><p>有人写下了这句话：<strong>The rain stopped, we went outside.</strong> 两边都像完整的话，却只用一个逗号连接。请选择一种规范修法。</p>' +
    '<div class="choice-list"><button class="choice ' + (repair === 0 ? "is-correct" : "") + '" data-repair="0">The rain stopped, so we went outside.</button>' +
    '<button class="choice ' + (repair === 1 ? "is-wrong" : "") + '" data-repair="1">Because the rain stopped.</button>' +
    '<button class="choice ' + (repair === 2 ? "is-wrong" : "") + '" data-repair="2">The rain stopped, we went outside.</button></div>' +
    '<div class="feedback ' + (repair !== null && repair !== 0 ? "bad" : "") + '">' +
    (repair === 0 ? "修好了。so 把两个独立表达连接起来，并说明结果关系。" :
      repair === 1 ? "这句话以 Because 开头，变成原因部分；读者还会问：因为雨停了，后来怎样？" :
      repair === 2 ? "这正是原来的问题：两个可以独立表达的分句不能只用一个逗号连接。" :
      "提示：两边都能单独成句。可以用并列连词，也可以用分号连接。") + '</div>' +
    (repair === 0 ? '<div class="reveal-note"><strong>把发现命名：Independent Clause / Dependent Clause</strong><p>The rain stopped 和 we went outside 都能独立表达完整意思，是 Independent Clauses。Because the rain stopped 不能独立完成意思，是 Dependent Clause。它需要依附主句。</p><p>常见错误边界：Fragment 缺少完整结构或主句；Run-on / Comma Splice 则把独立表达错误地粘在一起。</p></div>' : "") +
    (repair === 0 ? '<div class="task-block"><div class="task-label">TRANSFER TEST · 换一个新句子</div><div class="task-prompt">在 “When the bell rang, the students left.” 中，哪一部分可以独立表达完整意思？</div>' +
    '<div class="choice-list"><button class="choice ' + (transfer === 0 ? "is-wrong" : "") + '" data-transfer="0">When the bell rang</button>' +
    '<button class="choice ' + (transfer === 1 ? "is-correct" : "") + '" data-transfer="1">the students left</button></div>' +
    '<div class="feedback">' + (transfer === 1 ? "正确。When the bell rang 提供时间背景；the students left 可以独立成句。" : transfer === 0 ? "When 引出了时间背景，读者还在等：铃响时，发生了什么？" : "不要只看有没有主语和动词，还要看它能不能独立完成意思。") + '</div></div>' : "") +
    '<div class="next-row"><span class="muted">理解边界，比背句型名称更重要。</span>' +
    button("完成这段探索 ✓", "finish", "button", !(repair === 0 && transfer === 1)) + '</div></div>';
}
function finalView() {
  return '<section class="chapter fade-in"><div class="eyebrow">GROWTH COMPLETE · FIRST TRAIL</div>' +
    '<h2>你已经搭起了句子的第一张地图。</h2><p class="chapter-intro">不是背下一串互不相关的定义，而是沿着一个问题，逐步看见句子如何组织起来。</p>' +
    '<div class="result-card"><div class="result-step"><span>01</span><div><strong>从完整表达开始</strong><p>不是每一串相关词语都能独立成句。</p></div></div>' +
    '<div class="result-step"><span>02</span><div><strong>看见句子的两个部分</strong><p>Subject 是谈论对象；Predicate 是关于它说的内容。</p></div></div>' +
    '<div class="result-step"><span>03</span><div><strong>从整体看到核心</strong><p>Complete Subject 与 Simple Subject；Complete Predicate 与动词短语。</p></div></div>' +
    '<div class="result-step"><span>04</span><div><strong>看清连接关系</strong><p>一个主语可以有多个动作；两个独立分句也可以连接成一个句子。</p></div></div>' +
    '<div class="result-step"><span>05</span><div><strong>判断句子边界</strong><p>Independent Clause 可以独立表达；Dependent Clause 需要依附主句。</p></div></div></div>' +
    '<div class="next-seed"><div class="eyebrow">THE NEXT SEED · NOT OPENED YET</div><h3>如果句子由不同的词组成，那么每个词在里面承担什么工作？</h3><p>下一次，我们从一个新问题出发，观察同一个词为什么能在不同句子里承担不同角色，再逐步长出 Parts of Speech（词类）的概念。</p></div>' +
    '<div class="hero-actions">' + button("重新走一遍 →", "restart") + '<span class="muted">本次探索完成。下一条学习路径尚未展开。</span></div></section>';
}
function render() {
  if (state.completed) { app.innerHTML = finalView(); return; }
  if (state.stage < 0) { app.innerHTML = hero(); return; }
  const s = stages[state.stage];
  const panels = [stage0, stage1, stage2, stage3, stage4, stage5];
  app.innerHTML = lessonFrame(s, panels[state.stage]());
}
function nextStage() {
  if (state.stage < stages.length - 1) {
    state.stage += 1;
    render();
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
function exactSet(actual, expected) {
  return actual.size === expected.length && expected.every(i => actual.has(i));
}
function setFeedback(text, bad = false) {
  const node = document.querySelector("#feedback");
  if (node) {
    node.textContent = text;
    node.className = "feedback" + (bad ? " bad" : "");
  }
}
function reset() {
  Object.assign(state, {
    stage: -1, completed: false, seedChoice: null, role: "subject",
    roleSelection: new Set(), roleSolved: { subject: false, predicate: false },
    roleFeedback: "", coreChoice: null, completeSubjectSelection: new Set(), completePredicateSelection: new Set(),
    coreSolved: false, completeSubjectSolved: false, predicateSelection: new Set(),
    predicateMode: "verb", verbPhraseSolved: false, completePredicateSolved: false,
    predicateFeedback: "", compoundFirst: null, compoundSecond: null,
    repairChoice: null, transferChoice: null
  });
  render();
}
app.addEventListener("click", event => {
  const target = event.target.closest("button");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "begin") { state.stage = 0; render(); return; }
  if (action === "next") { nextStage(); return; }
  if (action === "restart") { reset(); return; }
  if (action === "finish") { state.completed = true; render(); app.scrollIntoView({ behavior: "smooth" }); return; }
  if (target.dataset.seed !== undefined) {
    state.seedChoice = Number(target.dataset.seed); render(); return;
  }
  if (target.dataset.role) {
    state.role = target.dataset.role; state.roleSelection.clear(); state.roleFeedback = ""; render(); return;
  }
  if (target.dataset.roleWord !== undefined) {
    const i = Number(target.dataset.roleWord);
    state.roleSelection.has(i) ? state.roleSelection.delete(i) : state.roleSelection.add(i);
    render(); return;
  }
  if (action === "check-role") {
    const expected = state.role === "subject" ? [0,1,2] : [3,4,5,6];
    if (exactSet(state.roleSelection, expected)) {
      state.roleSolved[state.role] = true;
      state.roleFeedback = state.role === "subject" ? "找对了。The curious student 是完整主语。" : "找对了。opened the old map 是完整谓语。";
    } else {
      state.roleFeedback = state.role === "subject" ? "还没找完整。主语不只是 student，还包括说明它的 The 和 curious。" : "还没找完整。谓语从 opened 开始，直到句末 map。";
    }
    render(); return;
  }
  if (target.dataset.core !== undefined) {
    state.coreChoice = Number(target.dataset.core);
    state.coreSolved = state.coreChoice === 3;
    render(); return;
  }
  if (target.dataset.completeWord !== undefined) {
    const i = Number(target.dataset.completeWord);
    state.completeSubjectSelection.has(i) ? state.completeSubjectSelection.delete(i) : state.completeSubjectSelection.add(i);
    render(); return;
  }
  if (action === "check-complete-subject") {
    state.completeSubjectSolved = exactSet(state.completeSubjectSelection, [0,1,2,3,4,5]);
    render(); return;
  }
  if (target.dataset.predicateWord !== undefined) {
    const i = Number(target.dataset.predicateWord);
    state.predicateSelection.has(i) ? state.predicateSelection.delete(i) : state.predicateSelection.add(i);
    render(); return;
  }
  if (action === "check-verb-phrase") {
    state.verbPhraseSolved = exactSet(state.predicateSelection, [1,3]);
    state.predicateFeedback = state.verbPhraseSolved ? "找到了。has packed 是动词短语：has 帮助 packed 构成完整动词结构。" : "还没找对。has 是助动词，packed 是主要动词；两者一起工作。";
    render(); return;
  }
  if (target.dataset.completePredicateWord !== undefined) {
    const i = Number(target.dataset.completePredicateWord) + 1;
    state.completePredicateSelection.has(i) ? state.completePredicateSelection.delete(i) : state.completePredicateSelection.add(i);
    render(); return;
  }
  if (action === "check-complete-predicate") {
    state.completePredicateSolved = exactSet(state.completePredicateSelection, [1,2,3,4,5,6,7]);
    state.predicateFeedback = state.completePredicateSolved ? "完整谓语范围正确：从 has 一直到 dinner。" : "再检查一次：完整谓语包含动词短语，以及关于 Mia 的其他信息。";
    render(); return;
  }
  if (target.dataset.compoundQ === "first") {
    state.compoundFirst = target.dataset.compoundAnswer; render(); return;
  }
  if (target.dataset.compoundQ === "second") {
    state.compoundSecond = target.dataset.compoundAnswer; render(); return;
  }
  if (target.dataset.repair !== undefined) {
    state.repairChoice = Number(target.dataset.repair); render(); return;
  }
  if (target.dataset.transfer !== undefined) {
    state.transferChoice = Number(target.dataset.transfer); render(); return;
  }
  if (action === "share") {
    const text = "Language Grove 语法案件结案：Verb Phrase 是 has packed；Complete Predicate 是 has carefully packed her bag before dinner。别让一个动词替整个谓语背锅。";
    if (navigator.share) {
      navigator.share({ title: "Language Grove · 语法案件", text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => { target.textContent = "已复制 ✓"; }).catch(() => { target.textContent = "复制失败"; });
    } else {
      target.textContent = "请截图分享这张案件卡";
    }
  }
});
render();