window.LG_COURSE = {
  title: "Abeka Grade 5 Language",
  edition: "2026–2027 Scope & Sequence",
  seed: "我怎样把自己想表达的意思，准确、清楚、有效地传达给别人？",
  scopeSource: "https://static.abeka.com/ABeka/InteractivePDF/ScopeSequence/HomeschoolSS/2026/2026-Homeschool-Scope-and-Sequence.pdf",
  units: [
    {
      id: "sentence-foundation",
      number: "01",
      title: "一句话怎样组织一个完整意思？",
      question: "一串词语，怎样才能成为一个完整、清楚的表达？",
      reason: "先确认完整表达，再找它谈论的对象和说明内容；否则后面的句子成分没有分析对象。",
      status: "active",
      lessonCount: 5,
      topics: ["Sentence", "Subject / Predicate", "Simple / Complete Subject", "Simple Verb", "Four Kinds of Sentences", "Inverted Order", "There at the Beginning"],
      lessons: [
        {
          title: "一串词语，什么时候算说完？",
          question: "为什么 The little brown dog. 不是一个完整句子，而 The little brown dog chased the ball. 可以？",
          explanation: "读者需要知道一句话在谈论什么，以及关于它说了什么。第一组词只让我们看到一个对象；第二句不仅指出对象，还说清它做了什么。完整句子表达一个完整意思。注意：有主语和动词也不一定够——Because the dog chased the ball. 有主语和动词，却让读者等待后续。",
          examples: [
            { label: "只有对象，没有完整说明", text: "The little brown dog.", note: "只提到一只小狗。读者还不知道关于它发生了什么。" },
            { label: "完整表达", text: "The little brown dog chased the ball.", note: "谈论对象是 dog；关于它的说明是 chased the ball。" },
            { label: "有主语和动词，但仍依附后文", text: "Because the little brown dog chased the ball.", note: "Because 把这段话变成原因部分，读者会继续等待结果。" }
          ],
          misconception: "不要把“有几个词”或“有一个动词”当作完整句子的判断标准。要检查表达是否完成，以及它是否依赖另一部分。",
          practice: {
            prompt: "哪一个可以独立表达完整意思？",
            options: ["After the long trip.", "The children unpacked their bags.", "Although the rain stopped."],
            answer: 1,
            feedback: [
              "After 引出时间信息，但没有说旅程之后发生了什么。",
              "正确。The children 是谈论对象，unpacked their bags 完成了关于对象的说明。",
              "Although 引出让步关系，读者还在等待“虽然雨停了，但是……”"
            ],
            transfer: "判断：When the bell rang. 能独立成句吗？为什么？",
            transferAnswer: "不能。When 引出时间从句，读者仍在等待铃响时发生了什么。"
          }
        },
        {
          title: "一句话在谈论谁？又说了什么？",
          question: "完整意思有内部结构吗？我们能否把句子分成“谈论对象”和“关于对象的说明”？",
          explanation: "英语句子通常可以先从两个大部分观察。Subject（主语）告诉我们句子谈论谁或什么；Predicate（谓语）告诉我们关于这个主语说了什么。分析时先找完整的主语部分，再找完整谓语部分。不要把 Predicate 缩小成一个动词。",
          examples: [
            { label: "主语", text: "The small boat", note: "句子谈论的对象。" },
            { label: "谓语", text: "crossed the lake.", note: "关于这艘船说了什么。" },
            { label: "完整句子", text: "The small boat crossed the lake.", note: "Subject + Predicate 共同构成完整表达。" }
          ],
          misconception: "Predicate 不是“动词”这个词的同义词。谓语是关于主语说的完整内容，可能包含动词、宾语和修饰语。",
          practice: {
            prompt: "在句子 The careful pilot landed the plane safely. 中，完整 Subject 是哪一部分？",
            options: ["The careful pilot", "landed", "landed the plane safely"],
            answer: 0,
            feedback: ["正确。主语包含中心词 pilot 和说明 pilot 的词。", "landed 是动词，不是完整主语。", "这是完整谓语，说明 pilot 做了什么。"],
            transfer: "在 The old bridge survived the storm. 中，Predicate 是哪一部分？",
            transferAnswer: "survived the storm。它是关于 The old bridge 说的全部内容。"
          }
        },
        {
          title: "中心词与完整部分不是一回事",
          question: "为什么 The three excited children from our street 是完整主语，而 children 只是主语中心词？",
          explanation: "一个句子部分可以由多个词组成。Simple Subject 是主语中最核心的名词或代词；Complete Subject 包含这个中心词以及所有修饰、限定它的词。Simple Verb 是谓语中的动词核心；Complete Predicate 则包含动词以及关于主语的其他说明。",
          examples: [
            { label: "Complete Subject", text: "The three excited children from our street", note: "完整主语。" },
            { label: "Simple Subject", text: "children", note: "主语中心词。" },
            { label: "Simple Verb", text: "built", note: "动词核心。" },
            { label: "Complete Predicate", text: "built a treehouse in the backyard.", note: "完整谓语。" }
          ],
          misconception: "不要把主语中心词误当成完整主语，也不要把动词核心误当成完整谓语。",
          practice: {
            prompt: "The bright red kite near the fence belongs to Anna. 这个句子的 Simple Subject 是什么？",
            options: ["The bright red kite near the fence", "kite", "belongs to Anna"],
            answer: 1,
            feedback: ["这是 Complete Subject。", "正确。kite 是主语中心词。", "这是 Complete Predicate。"],
            transfer: "同一句中，Simple Verb 是什么？",
            transferAnswer: "belongs。to Anna 是谓语中的补充内容，不是动词核心。"
          }
        },
        {
          title: "一句话是在陈述、提问、感叹，还是发出指令？",
          question: "同一个意思，可以用不同方式对听者表达吗？",
          explanation: "句子除了表达内容，也有交际目的。Declarative Sentence 陈述信息；Interrogative Sentence 提出问题；Exclamatory Sentence 表达强烈情绪；Imperative Sentence 发出命令或请求。句型的功能会影响标点。祈使句的主语 you 通常省略，但在理解结构时可以补出。",
          examples: [
            { label: "Declarative", text: "The train is late.", note: "陈述，通常以句号结束。" },
            { label: "Interrogative", text: "Is the train late?", note: "提问，以问号结束。" },
            { label: "Exclamatory", text: "What a long delay!", note: "表达强烈情绪，以感叹号结束。" },
            { label: "Imperative", text: "Please wait here.", note: "请求对方等待；隐含主语 you。" }
          ],
          misconception: "不要只靠感叹号判断句子是不是感叹句；要看说话者的表达目的。祈使句也不一定粗鲁，它可以是礼貌请求。",
          practice: {
            prompt: "Please put your notebook on the desk. 属于哪一种句子？",
            options: ["Declarative", "Interrogative", "Imperative"],
            answer: 2,
            feedback: ["它不是在陈述一个事实。", "它没有提出问题。", "正确。这是一个礼貌的指令或请求，隐含主语 you。"],
            transfer: "把 Close the window. 改成一个礼貌请求。",
            transferAnswer: "Please close the window. 句子仍然是 Imperative，只是语气更礼貌。"
          }
        },
        {
          title: "主语和动词不一定按最熟悉的顺序出现",
          question: "为什么 Where are the keys? 里的 are 在 keys 前面？",
          explanation: "陈述句通常是 Subject 在前、Verb 在后；疑问句常把助动词或 be 动词移到主语前。不能因此把句首的疑问词误认为主语。在 There are three books on the table. 中，There 是引导结构的词，真正的主语是 three books，动词是 are。",
          examples: [
            { label: "普通语序", text: "The keys are on the table.", note: "Subject = The keys；Verb = are。" },
            { label: "疑问句倒装", text: "Where are the keys?", note: "Subject 仍是 the keys；are 移到了主语前。" },
            { label: "There 开头", text: "There are three books on the table.", note: "Subject = three books；Verb = are。" }
          ],
          misconception: "句首位置不等于主语。遇到疑问句或 There 开头的句子，要通过主谓关系判断，而不是只看词序。",
          practice: {
            prompt: "There were two letters in the mailbox. 真正的 Subject 是什么？",
            options: ["There", "were", "two letters"],
            answer: 2,
            feedback: ["There 在这里是引导词，不是句子谈论的核心对象。", "were 是动词。", "正确。two letters 是真正的主语。"],
            transfer: "在 Why did the baby cry? 中，Subject 是什么？",
            transferAnswer: "the baby。did 是助动词，cry 是主要动词；疑问词 Why 不是主语。"
          }
        }
      ]
    },
    {
      id: "clauses-sentences",
      number: "02",
      title: "多个意思怎样组合成句子？",
      question: "当一句话包含几个判断时，怎样知道它们能否独立存在、又该怎样连接？",
      reason: "认识了一个完整句子的主谓结构后，我们会发现：一段表达里可能出现两组甚至更多主谓关系。但每一组都不一定能独立成句。接下来要弄清楚它们之间的依赖关系。",
      status: "active",
      lessonCount: 6,
      topics: ["Clause", "Independent / Dependent Clauses", "Simple / Compound / Complex Sentences", "Sentence Fragments", "Run-on / Run-together Sentences", "Compound Sentence Structure Diagramming"],
      lessons: [
        {
          title: "一句话里，可能藏着几组主谓关系",
          toy: {
            title: "分句扫描仪",
            instruction: "扫描这句话，点出能够独立表达一个完整判断的那一段。",
            sentence: "The dog barked when the door opened.",
            options: ["The dog barked", "when the door opened", "when the door"],
            answer: 0,
            success: "扫描成功。The dog barked 有自己的主语和谓语，也能独立表达完整意思。",
            failure: "这部分虽然包含主语和谓语，但 when 让它依附于另一部分。再检查哪一段可以独立站立。"
          },
          question: "The dog barked when the door opened. 这句话里，为什么能找到两组“谁 + 做什么”？",
          explanation: "我们已经知道，一个句子可以先找 Subject 和 Predicate。但更长的句子可能包含不止一组主谓关系。包含主语和谓语的一组词叫 Clause（分句）。注意：Clause 只是结构单位，不代表它一定能独立成为完整句子。先把句子拆成几组主谓关系，再判断每一组与其他部分的关系。",
          examples: [
            { label: "第一组主谓关系", text: "The dog barked", note: "Subject = The dog；Predicate = barked。它能独立表达一个完整意思。" },
            { label: "第二组主谓关系", text: "when the door opened", note: "Subject = the door；Predicate = opened。但 when 让这部分依附于主句，单独出现时读者还在等待。" },
            { label: "合在一起", text: "The dog barked when the door opened.", note: "整句包含两组主谓关系，但两组的独立程度不同。" }
          ],
          misconception: "不要把 Clause 和 Sentence 当成同一个概念。一个句子可以包含一个或多个 Clause；Clause 是否能独立使用，还要继续判断。",
          practice: {
            prompt: "下面哪一组词包含自己的 Subject 和 Predicate，因此是一个 Clause？",
            options: ["after the concert", "the audience cheered", "very loudly"],
            answer: 1,
            feedback: [
              "after the concert 是介词短语，没有自己的主语和谓语。",
              "正确。the audience 是 Subject，cheered 是 Predicate。",
              "very loudly 是副词短语，没有自己的主语和谓语。"
            ],
            transfer: "在 We stayed inside because the wind was strong. 中，找出两组主谓关系。",
            transferAnswer: "We stayed inside；the wind was strong。第二组前面有 because，表示原因，并依附于主句。"
          }
        },
        {
          title: "有主谓结构，不代表可以独立成句",
          question: "Because the lights went out. 为什么仍然让人觉得话没说完？",
          explanation: "Clause 有两种关键情况。Independent Clause（独立分句）能够独立表达完整意思；Dependent Clause（从属分句）虽然有自己的主语和谓语，却因为开头的从属关系词等结构而依赖其他内容。because、when、although、if、while 等词常引出从属分句。它们不是装饰词，而是在告诉读者：这部分与另一件事存在原因、时间、让步或条件关系。",
          examples: [
            { label: "Independent Clause", text: "The lights went out.", note: "可以独立表达一个完整判断。" },
            { label: "Dependent Clause", text: "Because the lights went out", note: "有 Subject 和 Predicate，但 because 让它成为原因部分，读者会等待结果。" },
            { label: "两者组成完整句子", text: "Because the lights went out, we used a flashlight.", note: "从属分句说明原因，主句给出完整结果。" }
          ],
          misconception: "不能只靠有没有主语和动词来判断能否独立成句。还要看这组词是否被从属词标记为另一部分的原因、时间、条件或让步。",
          practice: {
            prompt: "哪一项是 Dependent Clause？",
            options: ["The children laughed.", "Although the test was difficult", "My sister baked cookies."],
            answer: 1,
            feedback: [
              "这是可以独立表达的主谓结构。",
              "正确。Although 表示让步，后面这组词需要依附主句。",
              "这是可以独立表达的主谓结构。"
            ],
            transfer: "判断 When the movie ended, everyone stood up. 中哪一部分不能独立成句。",
            transferAnswer: "When the movie ended 是 Dependent Clause；everyone stood up 是 Independent Clause。"
          }
        },
        {
          title: "简单句、并列句、复合句，差别在哪里？",
          toy: {
            title: "句子分类投递站",
            instruction: "把这句话投递到正确的结构箱。不要数单词，要看 Clause 的组合。",
            sentence: "The puppy slept while the children played.",
            options: ["Simple Sentence", "Compound Sentence", "Complex Sentence"],
            answer: 2,
            success: "投递正确。一个 Independent Clause 加一个 Dependent Clause，组成 Complex Sentence。",
            failure: "先找主谓关系，再判断哪一组能独立成句。while 引出的部分是从属分句。"
          },
          question: "句子长短能决定它属于哪一种结构吗？",
          explanation: "分类时不要数单词，而要数 Clause 的种类和组合方式。Simple Sentence 只有一个 Independent Clause；Compound Sentence 至少包含两个 Independent Clauses；Complex Sentence 包含一个 Independent Clause 和至少一个 Dependent Clause。一个简单句即使有并列主语或并列谓语，也仍然可能只有一个 Independent Clause。",
          examples: [
            { label: "Simple Sentence", text: "Mia and Leo packed lunch.", note: "两个并列主语，但只有一个主谓核心结构和一个独立分句。" },
            { label: "Compound Sentence", text: "Mia packed lunch, and Leo filled the bottles.", note: "两组可以独立成句的判断，由 and 连接。" },
            { label: "Complex Sentence", text: "Mia packed lunch because the trip was long.", note: "一个独立分句 + 一个说明原因的从属分句。" }
          ],
          misconception: "Simple 不等于短，Compound 不等于有 and，Complex 也不等于句子很长。要看分句的数量和独立/从属关系。",
          practice: {
            prompt: "The puppy slept while the children played. 属于哪一种句子？",
            options: ["Simple", "Compound", "Complex"],
            answer: 2,
            feedback: [
              "不止一个 Clause。",
              "while the children played 是从属分句，不是第二个独立分句。",
              "正确。The puppy slept 是 Independent Clause；while the children played 是 Dependent Clause。"
            ],
            transfer: "The puppy slept and dreamed. 为什么它仍然是 Simple Sentence？",
            transferAnswer: "它只有一个主语 the puppy 和一个并列谓语 slept and dreamed，没有第二个 Clause。"
          }
        },
        {
          title: "句子残片：为什么有些句子看起来像句子，却不能独立使用？",
          question: "After the game. 为什么不是一个完整句子？",
          explanation: "Sentence Fragment（句子残片）是被当作完整句子使用、实际上却缺少必要结构或完整意思的语言片段。常见原因有：缺少 Subject、缺少 Predicate，或只留下一个 Dependent Clause。修复时不要盲目加长句子，而要补上缺失的主谓关系，或把它接到能独立成句的主句上。",
          examples: [
            { label: "缺少主语", text: "Ran across the field.", note: "谁跑过球场？需要明确 Subject；祈使句可以省略 you，但通常使用动词原形 Run，而不是过去式 Ran。" },
            { label: "缺少谓语", text: "The girl in the blue jacket.", note: "只指出一个人，没有说关于她发生了什么。" },
            { label: "从属分句单独出现", text: "After the game ended.", note: "After 引出时间关系，读者还在等待之后发生了什么。" },
            { label: "修复后", text: "After the game ended, the players shook hands.", note: "从属分句与独立分句组合，表达完整意思。" }
          ],
          misconception: "不是所有短句都是残句。Stop! 是完整的祈使句，隐含主语 you。判断时要看表达功能和必要结构，而不是只看长度。",
          practice: {
            prompt: "哪一个在普通叙述中是 Sentence Fragment？",
            options: ["Please sit down.", "The tall building near the river.", "Birds flew south."],
            answer: 1,
            feedback: [
              "这是祈使句，隐含主语 you，表达完整指令。",
              "正确。它只有一个名词短语，没有谓语。",
              "这是完整句子，Birds 是 Subject，flew south 是 Predicate。"
            ],
            transfer: "把 Although the road was wet. 修复成完整句子。",
            transferAnswer: "例如：Although the road was wet, the driver slowed down. 保留从属分句，并补上独立分句。"
          }
        },
        {
          title: "Run-on：两个完整句子不能随便挤在一起",
          toy: {
            title: "句子急诊室",
            instruction: "病人送来一句话：两个完整句子发生了追尾。请选择正确的急救方案。",
            sentence: "The bell rang, the students ran.",
            options: ["The bell rang the students ran.", "The bell rang, and the students ran.", "The bell rang, the students ran."],
            answer: 1,
            success: "抢救成功。逗号 + and 正确连接了两个 Independent Clauses。句子恢复通畅。",
            failure: "这仍然是句子追尾：要么缺少连接标记，要么只用逗号连接了两个完整句子。"
          },
          question: "The rain stopped, we went outside. 为什么这句话仍然有问题？",
          explanation: "Run-on Sentence 是两个或多个 Independent Clauses 没有用正确方式连接。常见两种：Fused Sentence（两个独立分句直接挨在一起，中间没有合适标点或连接词）；Comma Splice（只用逗号连接两个独立分句）。修复方法包括：拆成两个句子；用分号连接；或在逗号后加合适的并列连词。若使用 however、therefore 等连接副词，通常用分号结束前一分句，并在连接副词后加逗号。",
          examples: [
            { label: "Fused Sentence", text: "The rain stopped we went outside.", note: "两个独立分句之间没有连接标记。" },
            { label: "Comma Splice", text: "The rain stopped, we went outside.", note: "逗号不能单独承担连接两个独立分句的任务。" },
            { label: "并列连词修复", text: "The rain stopped, so we went outside.", note: "逗号 + so，把两个独立分句建立因果关系。" },
            { label: "分号修复", text: "The rain stopped; we went outside.", note: "分号连接关系紧密的两个独立分句。" },
            { label: "连接副词修复", text: "The rain stopped; therefore, we went outside.", note: "分号结束第一个独立分句；therefore 后用逗号。" }
          ],
          misconception: "不要认为在两个句子之间加一个逗号就能解决所有连接问题。也不要把 however、therefore 当成 and、but 这样的并列连词。",
          practice: {
            prompt: "哪一个正确修复了 The bell rang, the students left.？",
            options: ["The bell rang, the students left.", "The bell rang, and the students left.", "The bell rang the students left."],
            answer: 1,
            feedback: [
              "这仍然是 Comma Splice：只有逗号连接两个独立分句。",
              "正确。逗号加并列连词 and，建立了正确连接。",
              "这变成 Fused Sentence，两个独立分句直接挤在一起。"
            ],
            transfer: "用 however 改写：The road was icy. We drove slowly.",
            transferAnswer: "The road was icy; however, we drove slowly. however 是连接副词，不是并列连词。"
          }
        },
        {
          title: "把并列句画出来：两套完整结构如何连接？",
          diagram: {
            left: { label: "Independent Clause 1", subject: "Maya", predicate: "packed her lunch" },
            connector: "and",
            right: { label: "Independent Clause 2", subject: "Leo", predicate: "filled the bottles" }
          },
          question: "Maya packed her lunch, and Leo filled the bottles. 为什么 and 连接的是两个完整判断，而不只是两个动词？",
          explanation: "Compound Sentence 包含两个或多个 Independent Clauses。分析时先分别找出每个分句的 Subject 和 Predicate，再标出连接它们的 Coordinating Conjunction（并列连词）。and、but、or、nor、for、yet 都可能连接并列单位；当它们连接两个独立分句时，通常在连词前使用逗号。图示的目的不是把句子画得漂亮，而是让读者看清连接词两侧各自有完整的主谓结构。",
          examples: [
            { label: "第一个独立分句", text: "Maya packed her lunch", note: "Subject = Maya；Predicate = packed her lunch。" },
            { label: "连接词", text: "and", note: "把两个同等地位的独立分句连接起来。" },
            { label: "第二个独立分句", text: "Leo filled the bottles", note: "Subject = Leo；Predicate = filled the bottles。" }
          ],
          misconception: "看到 and 不代表句子一定是 Compound Sentence。Maya packed lunch and filled the bottles. 只有一个主语，and 连接两个谓语，仍是 Simple Sentence。",
          practice: {
            prompt: "Which sentence is compound?",
            options: ["Maya packed lunch and filled the bottles.", "Maya packed lunch, and Leo filled the bottles.", "Maya packed lunch before the bus arrived."],
            answer: 1,
            feedback: [
              "一个 Subject Maya 配两个并列谓语，只有一个 Independent Clause。",
              "正确。and 两侧分别有完整的 Subject + Predicate。",
              "before the bus arrived 是 Dependent Clause，因此这是 Complex Sentence。"
            ],
            transfer: "在 The wind blew, but the flag stayed still. 中，找出两个独立分句和连接词。",
            transferAnswer: "The wind blew；the flag stayed still；but 是连接两个独立分句的并列连词。"
          }
        }
      ]
    },
    {
      id: "complements-diagramming",
      number: "03",
      title: "动词后面的信息，承担什么工作？",
      question: "动词之后出现的人、物、身份、性质和位置，彼此有什么区别？",
      reason: "主谓结构能告诉我们句子骨架，但还不能解释动词如何连接对象、身份、性质和介词短语。",
      status: "planned",
      lessonCount: 6,
      topics: ["Direct Object", "Indirect Object", "Predicate Nominative", "Predicate Adjective", "Object of Preposition", "Prepositional Phrases", "Sentence Diagramming"]
    },
    {
      id: "parts-of-speech",
      number: "04",
      title: "词语在句子里分别承担什么工作？",
      question: "为什么同一个词换一个句子，就可能承担不同的语法角色？",
      reason: "理解句子成分后，需要把词语自身的类别与它在句子中承担的功能联系起来，才能识别和组织更复杂的表达。",
      status: "planned",
      lessonCount: 8,
      topics: ["Noun", "Pronoun", "Verb", "Adjective", "Adverb", "Preposition", "Conjunction", "Interjection", "Parts of Speech Diagramming"]
    },
    {
      id: "verbs-agreement",
      number: "05",
      title: "动词怎样表达时间、动作和关系？",
      question: "为什么 go、went、has gone、is going 都与同一个动作有关，却不能随意互换？",
      reason: "识别 Verb 只是开始；要准确表达，还必须选择合适的时态、动词形式，并让动词与主语保持一致。",
      status: "planned",
      lessonCount: 7,
      topics: ["Past / Present / Future", "Action / State-of-being / Helping / Linking Verbs", "Verb Phrase", "Principal Parts", "Verb-ending Spelling Rules", "Irregular Forms", "Subject-Verb Agreement", "Troublesome Verbs"]
    },
    {
      id: "nouns-pronouns-modifiers",
      number: "06",
      title: "怎样让名词、代词和修饰语准确配合？",
      question: "如何避免数量、指代、比较和修饰关系造成的歧义？",
      reason: "句子骨架与动词形式建立后，还需要让名词数量、代词格与先行词、形容词和副词的修饰关系准确。",
      status: "planned",
      lessonCount: 7,
      topics: ["Singular / Plural Nouns", "Common / Proper / Compound / Abstract Nouns", "Pronoun Cases", "Antecedents", "Adjectives and Articles", "Predicate Adjectives", "Adverbs and Negatives", "Good / Well"]
    },
    {
      id: "prepositions-conjunctions",
      number: "07",
      title: "怎样表达位置、关系和连接？",
      question: "一个词是在说明位置、修饰动作，还是把两个语言单位连接起来？",
      reason: "当句子出现更多信息时，需要识别介词短语、介词宾语，以及连词实际连接的单位。",
      status: "planned",
      lessonCount: 5,
      topics: ["Prepositions", "Prepositional Phrases", "Object of Preposition", "Adjective / Adverb Phrases", "Preposition vs. Adverb", "Coordinating / Subordinating / Correlative Conjunctions", "Interjections"]
    },
    {
      id: "mechanics",
      number: "08",
      title: "书面语言怎样让读者读得准确？",
      question: "当声音变成文字，读者怎样知道句子边界、语气、引用和专有名称？",
      reason: "口头表达可以借助语调和停顿；书面表达需要共享的大小写和标点约定来减少误读。",
      status: "planned",
      lessonCount: 8,
      topics: ["Capitalization", "Periods / Question Marks / Exclamation Points", "Quotation Marks", "Commas", "Apostrophes", "Colons", "Semicolons", "Underlining", "Proofreader’s Marks"]
    },
    {
      id: "diction",
      number: "09",
      title: "怎样选到更准确的词？",
      question: "意思相近的词，为什么不能在所有场合互换？",
      reason: "句子结构正确，并不保证意思准确；还要选择具体、符合语境、符合习惯用法的词。",
      status: "planned",
      lessonCount: 5,
      topics: ["Specific Words", "Synonyms / Homonyms / Antonyms", "Dictionary", "Thesaurus", "Between / Among", "Can / May", "Less / Fewer", "Amount / Number"]
    },
    {
      id: "inference",
      number: "10",
      title: "怎样从没有明说的信息中得出可靠判断？",
      question: "读者如何根据文字线索推断，而不把猜测当成事实？",
      reason: "准确沟通不只是理解字面内容；有时还要从线索中推出作者没有直接说出的信息，并区分证据与猜测。",
      status: "planned",
      lessonCount: 3,
      topics: ["Textual Clues", "Inference", "Evidence vs. Guess", "Cause and Effect", "Summarization"]
    },
    {
      id: "paragraphs",
      number: "11",
      title: "怎样把多个句子组织成一个段落？",
      question: "一个段落如何围绕一个中心展开，而不是把句子简单堆在一起？",
      reason: "单句能表达一个完整意思，但较长的信息需要中心句、支持细节、衔接和结尾来建立整体。",
      status: "planned",
      lessonCount: 6,
      topics: ["Topic Sentence", "Concluding Sentence", "Paragraph Unity", "Supporting Details", "Transitional Words", "Topic / Sentence Outlines", "Alliteration", "Fact vs. Opinion", "Persuasive Paragraph"]
    },
    {
      id: "writing-projects",
      number: "12",
      title: "怎样完成真实的写作任务？",
      question: "当读者、目的和材料都不同时，如何选择合适的文本结构与写作流程？",
      reason: "掌握句子和段落后，最终要能把它们用于真实的通信、报告和研究任务。",
      status: "planned",
      lessonCount: 8,
      topics: ["Writing Process", "5 Book Reports with Character Sketch", "Friendly Letters", "Postcards", "Thank-you Notes", "Business Letters", "Email", "Five-paragraph Library Research Essay", "Bibliography Cards", "Persuasive Writing"]
    }
  ],
  scope: [
    { id: "sentences", name: "Sentences & Sentence Structure", topics: ["Sentence / Subject / Predicate definitions", "Simple and compound subjects and verbs", "Kinds of sentences: declarative, interrogative, exclamatory, imperative", "Correct fragments and run-on sentences", "Run-together sentences corrected using introductory words / commas", "Complete subject and predicate", "Simple subject and verb", "Dependent and independent clauses", "Simple, compound, and complex sentences", "Diagram compound sentences", "Direct objects", "Indirect objects", "Predicate nominatives", "Predicate adjectives", "Objects of preposition", "Avoid wordiness", "Find subject and verb in inverted interrogative order", "Find subject and verb after There and other opening words"] },
    { id: "parts", name: "Eight Parts of Speech", topics: ["Recognize and diagram all eight parts of speech", "Nouns as subject, predicate nominative, direct object, indirect object, appositive, object of preposition", "Pronouns: personal subjective / objective / possessive, compound, interrogative, demonstrative", "Pronoun subject-verb agreement", "Adjectives: proper, verb-like forms, possessive nouns/pronouns, articles, predicate adjectives, compound nouns, comparison", "Adverbs modify verbs, adjectives, adverbs; adjective/adverb distinction; modifiers; good/well; adverbs and negatives; comparison", "Prepositional phrases, objects, adjective/adverb phrases, preposition/adverb distinction, diagramming", "Conjunctions: and, but, or, nor, for, yet; subordinating and correlative", "Interjection punctuation and diagramming"] },
    { id: "verbs", name: "Verbs & Agreement", topics: ["Past, present, future tense", "Action, state-of-being, helping, linking verbs", "Verb phrases", "Principal parts of verbs", "Verb-ending spelling rules", "Irregular principal parts", "Correct and effective verbs", "Troublesome verbs", "Subject-verb agreement including contractions and irregular verbs"] },
    { id: "mechanics", name: "Capitalization & Punctuation", topics: ["Sentence and quotation beginnings; pronoun I", "Proper nouns, names, titles, dates, holidays, God/Bible, places, proper adjectives", "Capitalization in titles and direct address", "Periods, question marks, exclamation points", "Quotation marks for direct quotations and short-work titles", "Comma rules: introductory words, coordinate adjectives, compound/complex sentences, direct address, quotations, locations, series, dates, addresses, letters", "Apostrophes: contractions and possessives", "Colons: Scripture references, time, business-letter greetings", "Semicolons: independent sentences and transitional words", "Underlining titles and named vehicles", "Proofreader’s marks"] },
    { id: "diction", name: "Word Study & Diction", topics: ["Choose best and specific words", "Synonyms, homonyms, antonyms", "Dictionary use", "Thesaurus use", "Between / among", "Can / may", "Less / fewer", "Amount / number", "Transitional words"] },
    { id: "inference", name: "Inference & Comprehension", topics: ["Inference", "Summarization", "Cause and effect", "Fact and opinion"] },
    { id: "composition", name: "Composition & Writing", topics: ["Book report with character sketch using Writing Process", "Book report checklist", "Friendly letters, postcards, thank-you notes", "Topic sentence and paragraph unity", "Writing with details", "Topic and sentence outlines", "Library research essay: preliminary outline, notes, bibliography cards, final outline, rough draft, second rough draft, final draft", "Alliteration", "Persuasive paragraph: facts and opinions", "Topic and concluding sentences", "Friendly, business letters, email"] }
  ],
  excludedRelatedCourses: [
    "Reading 5（独立课程；可与 Language 的 inference、summarization 等技能交叉引用）",
    "Penmanship / Creative Writing 5（独立课程；Language 中确实要求的 paragraph / essay / correspondence 内容仍纳入本项目）",
    "Spelling, Vocabulary & Poetry 5（独立课程；Language 官方列出的 diction、dictionary、thesaurus、synonyms 等仍纳入本项目）"
  ]
};