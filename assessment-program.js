(() => {
  const weeklyQuizzes = [
    {week:1,title:"完整意思与句子边界",focus:"区分完整句子、片段与依附性表达",scopeIds:["sentences.core"],questionTarget:8},
    {week:2,title:"Subject 与 Predicate",focus:"识别 Complete Subject / Predicate 与 Simple Subject / Verb",scopeIds:["sentences.core"],questionTarget:8},
    {week:3,title:"句子核心与表达目的",focus:"Simple / Complete Subject、Simple Verb、四种句型与并列谓语",scopeIds:["sentences.core","sentences.purpose","sentences.compound"],questionTarget:9},
    {week:4,title:"倒装与 There 开头的句子",focus:"在疑问句和 There / Here 开头的句子中定位真正的主语与动词",scopeIds:["sentences.inverted-there"],questionTarget:8},
    {week:5,title:"Independent 与 Dependent Clauses",focus:"判断分句能否独立表达",scopeIds:["clauses.independent-dependent"],questionTarget:8},
    {week:6,title:"Simple / Compound / Complex",focus:"按分句关系识别句子结构",scopeIds:["sentences.simple-compound-complex"],questionTarget:8},
    {week:7,title:"Fragments 与 Run-ons",focus:"诊断并修复句子残片、Fused Sentences 与 Comma Splices",scopeIds:["sentences.fragments-runons","sentences.introductory-repair"],questionTarget:8},
    {week:8,title:"Compound Sentence Diagramming",focus:"把两个独立分句的主谓结构与连接词放进句子图解",scopeIds:["sentences.diagramming"],questionTarget:8},
    {week:9,title:"Direct 与 Indirect Objects",focus:"区分动作直接指向的对象与动作接收者",scopeIds:["complements.objects"],questionTarget:8},
    {week:10,title:"Predicate Nominatives 与 Adjectives",focus:"理解 Linking Verb 后的主语补足关系",scopeIds:["complements.predicate"],questionTarget:8},
    {week:11,title:"Objects of Prepositions",focus:"区分介词宾语与动词补足成分",scopeIds:["complements.prepositional-object","prepositions"],questionTarget:8},
    {week:12,title:"句子成分综合分析",focus:"组合主谓、补足成分、介词短语与句子图解",scopeIds:["sentences.core","sentences.compound","complements.objects","complements.predicate","complements.prepositional-object","complements.diagramming"],questionTarget:8},
    {week:13,title:"八大词类：从语境识别功能",focus:"在真实句子中判断词语承担的语法工作",scopeIds:["parts-of-speech.all-eight"],questionTarget:8},
    {week:14,title:"Nouns 与 Pronouns",focus:"名词类别、数与代词基本形式",scopeIds:["nouns.number","nouns.types","pronouns.case-compound"],questionTarget:8},
    {week:15,title:"Verbs、Adjectives 与 Adverbs",focus:"区分动词、形容词和副词在句中的作用",scopeIds:["verbs.types-phrases","adjectives","adverbs"],questionTarget:8},
    {week:16,title:"Nouns 与 Pronouns：进阶应用",focus:"在同位语、复合结构、先行词与代词一致关系中准确使用名词和代词",scopeIds:["nouns.types","nouns.functions","pronouns.case-compound","pronouns.antecedents-types","pronouns.agreement","parts-of-speech.all-eight"],questionTarget:8},
    {week:17,title:"Verb Forms、Tense 与 Subject–Verb Agreement",focus:"根据句子时间和结构选择动词形式，并让动词与真正的主语保持一致",scopeIds:["verbs.types-phrases","verbs.tense-principal-parts","verbs.subject-verb-agreement","pronouns.agreement"],questionTarget:8},
    {week:18,title:"Verb Spelling、Irregular Forms 与 Effective Verbs",focus:"应用动词词尾拼写规则，识别不规则变化，并根据事实选择准确动词",scopeIds:["verbs.tense-principal-parts","verbs.spelling-irregular","verbs.effective"],questionTarget:8},
    {week:19,title:"Four Principal Parts",focus:"识别动词四种基本形式",scopeIds:["verbs.tense-principal-parts"],questionTarget:8},
    {week:20,title:"Tense 与 Verb Spelling",focus:"根据时间和形式选择正确动词",scopeIds:["verbs.tense-principal-parts","verbs.spelling-irregular"],questionTarget:8},
    {week:21,title:"Subject–Verb Agreement",focus:"处理主语与动词之间的数一致关系",scopeIds:["verbs.subject-verb-agreement","pronouns.agreement"],questionTarget:8},
    {week:22,title:"Troublesome 与 Effective Verbs",focus:"识别不规则形式并选择准确动词",scopeIds:["verbs.effective","verbs.spelling-irregular"],questionTarget:8},
    {week:23,title:"Singular 与 Plural Nouns",focus:"名词复数构成与不规则变化",scopeIds:["nouns.number"],questionTarget:8},
    {week:24,title:"Noun Types 与 Appositives",focus:"区分名词类别并识别同位语",scopeIds:["nouns.types","nouns.functions"],questionTarget:8},
    {week:25,title:"Pronoun Case 与 Antecedents",focus:"选择代词格并检查指代关系",scopeIds:["pronouns.case-compound","pronouns.antecedents-types","pronouns.agreement"],questionTarget:8},
    {week:26,title:"Articles 与 Adjective Forms",focus:"名词前修饰语、所有格和比较级",scopeIds:["adjectives"],questionTarget:8},
    {week:27,title:"Adjective vs. Adverb",focus:"根据被修饰对象判断词语功能",scopeIds:["adjectives","adverbs"],questionTarget:8},
    {week:28,title:"Adverb Comparison 与 Negatives",focus:"副词比较形式和否定表达",scopeIds:["adverbs"],questionTarget:8},
    {week:29,title:"Prepositional Phrases",focus:"识别介词短语及其形容词/副词功能",scopeIds:["prepositions","complements.prepositional-object"],questionTarget:8},
    {week:30,title:"Preposition、Adverb 与 Conjunction",focus:"根据句中功能区分关系词",scopeIds:["prepositions","conjunctions"],questionTarget:8},
    {week:31,title:"Capitalization",focus:"在句子、标题、专名和地名中应用大写规则",scopeIds:["mechanics.capitalization"],questionTarget:8},
    {week:32,title:"End Marks、Quotation Marks 与 Commas",focus:"在连续文本中选择并应用标点",scopeIds:["mechanics.end-punctuation","mechanics.quotation","mechanics.commas"],questionTarget:8},
    {week:33,title:"Apostrophes、Colons、Semicolons 与 Proofreading",focus:"修正所有格、缩写和复杂标点",scopeIds:["mechanics.apostrophe-colon-semicolon","mechanics.underlining-proofreading"],questionTarget:8},
    {week:34,title:"Diction 与词汇关系",focus:"用语境、词义关系和工具选择准确词语",scopeIds:["diction.word-choice","diction.lexical-relations"],questionTarget:8},
    {week:35,title:"Usage：易混词选择",focus:"between/among、can/may、less/fewer、amount/number",scopeIds:["diction.usage"],questionTarget:8},
    {week:36,title:"Inference、Evidence 与 Summary",focus:"从文本线索推断并区分证据与猜测",scopeIds:["inference.evidence-summary"],questionTarget:8},
    {week:37,title:"Paragraph 与 Composition",focus:"段落组织、提纲、说服性表达和真实写作",scopeIds:["composition.paragraphs","composition.outlines-alliteration","composition.persuasion","composition.correspondence","composition.book-reports","composition.research-essay"],questionTarget:8}
  ].map(item => ({...item,id:"weekly-"+String(item.week).padStart(2,"0"),requiredFormats:item.week===37?["multiple_choice","short_answer","editing","writing"]:["multiple_choice",([1,2,3,4,5,6,7,9,16,17,18].includes(item.week)?"short_answer":([8,12].includes(item.week)?"diagramming":([31,32,33].includes(item.week)?"editing":"short_answer")))),...([1,2,3,4,5,6,7,9,16,17,18].includes(item.week)?["editing"]:[])]}));

  const testWindows = [
    {afterWeek:3,weeks:[1,2,3],title:"句子基础与表达目的"},
    {afterWeek:6,weeks:[4,5,6],title:"分句与句子结构"},
    {afterWeek:9,weeks:[7,8,9],title:"句子修复与动词补足"},
    {afterWeek:12,weeks:[10,11,12],title:"补足成分与综合图解"},
    {afterWeek:15,weeks:[13,14,15],title:"词类、名词与动词"},
    {afterWeek:18,weeks:[16,17,18],title:"名词、代词与动词综合应用"},
    {afterWeek:21,weeks:[19,20,21],title:"动词形式、时态与一致"},
    {afterWeek:24,weeks:[22,23,24],title:"动词应用与名词系统"},
    {afterWeek:27,weeks:[25,26,27],title:"代词与修饰语"},
    {afterWeek:30,weeks:[28,29,30],title:"副词、介词短语与连词"},
    {afterWeek:32,weeks:[31,32],title:"大小写与核心标点"},
    {afterWeek:34,weeks:[33,34],title:"复杂标点与词语选择"},
    {afterWeek:36,weeks:[35,36],title:"Usage、Inference 与 Evidence"},
    {afterWeek:37,weeks:[37],title:"全课程整合与写作表现"}
  ];
  const biweeklyTests = testWindows.map((test,index) => ({
    id:"test-"+String(index+1).padStart(2,"0"),
    number:index+1,
    afterWeek:test.afterWeek,
    weeks:test.weeks,
    title:test.title,
    scopeIds:[...new Set(test.weeks.flatMap(week => weeklyQuizzes.find(item=>item.week===week)?.scopeIds || []))],
    questionTarget:15,
    requiredFormats:["multiple_choice","short_answer",[9,12].includes(test.afterWeek)?"diagramming":"editing",...(test.afterWeek===37?["writing"]:[])]
  }));

  window.LG_ASSESSMENT_PROGRAM = {version:1,weeklyQuizzes,biweeklyTests};
})();