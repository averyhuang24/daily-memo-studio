const styles = [
  {
    id: "warm",
    name: "温柔陪伴型",
    desc: "像朋友聊天，真诚、有共情，适合个人成长和情绪疗愈。",
  },
  {
    id: "sharp",
    name: "犀利观点型",
    desc: "开头抓人，观点明确，适合公众号、知识类和观点输出。",
  },
  {
    id: "story",
    name: "故事叙事型",
    desc: "先用场景带入，再自然推出思考，适合写经历和复盘。",
  },
  {
    id: "platform",
    name: "自媒体吸粉型",
    desc: "标题更有钩子，结构更利于转发、收藏和评论互动。",
  },
];

const tips = [
  "先把脑内噪音倒出来，再慢慢整理。",
  "一个真实细节，胜过十句正确道理。",
  "记录不是交作业，是给自己留证据。",
  "好的文章往往从一个不舒服的问题开始。",
];

const openingQuestion = {
  tag: "自由表达",
  text: "今天想表达点什么？",
  hint: "不用先想标题，也不用组织结构。把脑子里最想说的那团东西先倒出来。",
  prompts: ["我最近反复在想……", "我今天最想吐槽的是……", "我想写给某一类人看……"],
};

const followUpPool = [
  {
    tag: "具体场景",
    text: "这个想法最早是被哪个具体瞬间触发的？",
    hint: "越具体越好：一次对话、一个画面、一件小事、一个身体感受，都可以。",
    prompts: ["当时的场景是……", "让我停下来的那一刻是……", "那天我突然意识到……"],
    score: ({ fullText, asked }) => !asked.has("具体场景") && !hasScene(fullText) ? 8 : 2,
  },
  {
    tag: "核心观点",
    text: "如果这篇文章只能让读者记住一句话，你希望是哪一句？",
    hint: "先不用优雅，直接说结论。观点越清楚，后面越好写。",
    prompts: ["我真正想说的是……", "这件事的关键不是……而是……", "大多数人忽略了……"],
    score: ({ fullText, asked }) => !asked.has("核心观点") && !hasOpinion(fullText) ? 9 : 3,
  },
  {
    tag: "情绪底色",
    text: "你写这件事时，心里最强烈的情绪是什么？",
    hint: "焦虑、委屈、兴奋、释然、愤怒、遗憾都可以。情绪会决定文章的温度。",
    prompts: ["我最强烈的感受是……", "我其实有点……", "这件事让我……"],
    score: ({ fullText, asked }) => !asked.has("情绪底色") && !hasEmotion(fullText) ? 7 : 2,
  },
  {
    tag: "读者画像",
    text: "你最想让谁读到这篇文章？他们现在卡在哪里？",
    hint: "把读者想象成一个具体的人。这样文章会更像是在对他说话。",
    prompts: ["这篇写给正在……的人", "他们现在最难的是……", "他们可能会误以为……"],
    score: ({ fullText, asked }) => !asked.has("读者画像") && !hasAudience(fullText) ? 8 : 3,
  },
  {
    tag: "个人转变",
    text: "在这件事上，你自己的理解发生过什么变化？",
    hint: "文章的张力通常来自“我原来以为”和“后来我发现”的差别。",
    prompts: ["我以前以为……", "后来我发现……", "真正改变我的是……"],
    score: ({ fullText, asked }) => !asked.has("个人转变") && !hasChange(fullText) ? 7 : 2,
  },
  {
    tag: "可用方法",
    text: "如果读者读完想马上做点什么，你会建议他从哪一步开始？",
    hint: "给一个很小、很具体、今天就能做的动作。",
    prompts: ["今天可以先做的是……", "最小的一步是……", "不要先追求……先……"],
    score: ({ fullText, asked }) => !asked.has("可用方法") && !hasAction(fullText) ? 7 : 3,
  },
  {
    tag: "反面边界",
    text: "有没有什么地方你不想被误解，或者不想写得太鸡汤？",
    hint: "边界会让文章更可信，也能避免读者觉得你在空喊口号。",
    prompts: ["我并不是说……", "这件事也有例外……", "真正难的地方是……"],
    score: ({ fullText, asked }) => !asked.has("反面边界") ? 6 : 1,
  },
  {
    tag: "结尾落点",
    text: "结尾你想把读者带到什么状态里？",
    hint: "被安慰、被点醒、想行动、愿意转发，或者只是觉得没那么孤单。",
    prompts: ["最后我想留给读者的是……", "如果只带走一件事……", "我希望他读完后……"],
    score: ({ fullText, asked }) => !asked.has("结尾落点") ? 5 : 1,
  },
];

const state = {
  started: false,
  turn: 1,
  currentQuestion: openingQuestion,
  exchanges: [],
  style: "warm",
  listening: false,
};

let recognition = null;

const els = {
  landingPage: document.querySelector("#landingPage"),
  studioApp: document.querySelector("#studioApp"),
  startBtn: document.querySelector("#startBtn"),
  steps: document.querySelectorAll("#steps li"),
  panelTitle: document.querySelector("#panelTitle"),
  interviewPanel: document.querySelector("#interviewPanel"),
  stylePanel: document.querySelector("#stylePanel"),
  outputPanel: document.querySelector("#outputPanel"),
  conversationLog: document.querySelector("#conversationLog"),
  questionIndex: document.querySelector("#questionIndex"),
  questionTag: document.querySelector("#questionTag"),
  questionText: document.querySelector("#questionText"),
  questionHint: document.querySelector("#questionHint"),
  answerInput: document.querySelector("#answerInput"),
  voiceBtn: document.querySelector("#voiceBtn"),
  voiceStatus: document.querySelector("#voiceStatus"),
  quickPrompts: document.querySelector("#quickPrompts"),
  nextBtn: document.querySelector("#nextBtn"),
  finishInterviewBtn: document.querySelector("#finishInterviewBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  styleGrid: document.querySelector("#styleGrid"),
  titleAngle: document.querySelector("#titleAngle"),
  generateBtn: document.querySelector("#generateBtn"),
  backToInterviewBtn: document.querySelector("#backToInterviewBtn"),
  backToStyleBtn: document.querySelector("#backToStyleBtn"),
  regenerateBtn: document.querySelector("#regenerateBtn"),
  blogOutput: document.querySelector("#blogOutput"),
  wordCount: document.querySelector("#wordCount"),
  readTime: document.querySelector("#readTime"),
  copyBtn: document.querySelector("#copyBtn"),
  downloadBtn: document.querySelector("#downloadBtn"),
  toast: document.querySelector("#toast"),
  dailyTip: document.querySelector("#dailyTip"),
};

function init() {
  els.dailyTip.textContent = tips[new Date().getDate() % tips.length];
  restore();
  renderQuestion();
  renderConversation();
  renderStyles();
  setupVoiceInput();
  bindEvents();
  if (state.started) showStudio();
}

function bindEvents() {
  els.startBtn.addEventListener("click", () => {
    state.started = true;
    showStudio();
    persist();
    window.setTimeout(() => els.answerInput.focus(), 80);
  });

  els.nextBtn.addEventListener("click", submitAnswer);
  els.voiceBtn.addEventListener("click", toggleVoiceInput);
  els.answerInput.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      submitAnswer();
    }
  });

  els.finishInterviewBtn.addEventListener("click", () => {
    if (!state.exchanges.length && !els.answerInput.value.trim()) {
      showToast("先写下第一段想法，再进入文风选择。");
      els.answerInput.focus();
      return;
    }
    if (els.answerInput.value.trim()) submitAnswer({ stayInInterview: true });
    showStylePanel();
  });

  els.resetBtn.addEventListener("click", resetAll);
  els.backToInterviewBtn.addEventListener("click", showInterviewPanel);
  els.generateBtn.addEventListener("click", generateBlog);
  els.backToStyleBtn.addEventListener("click", showStylePanel);
  els.regenerateBtn.addEventListener("click", generateBlog);
  els.copyBtn.addEventListener("click", copyBlog);
  els.downloadBtn.addEventListener("click", downloadBlog);
  els.blogOutput.addEventListener("input", updateStats);
}

function submitAnswer(options = {}) {
  const answer = els.answerInput.value.trim();
  if (!answer) {
    showToast("先写一点真实想法，我再继续追问。");
    els.answerInput.focus();
    return;
  }

  state.exchanges.push({
    question: state.currentQuestion.text,
    tag: state.currentQuestion.tag,
    answer,
  });

  if (!options.stayInInterview) {
    state.currentQuestion = chooseNextQuestion();
    state.turn += 1;
    renderQuestion();
  }

  els.answerInput.value = "";
  renderConversation();
  persist();
}

function setupVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    els.voiceBtn.disabled = true;
    els.voiceStatus.textContent = "当前浏览器不支持语音输入";
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "zh-CN";
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.addEventListener("start", () => {
    state.listening = true;
    updateVoiceState("正在聆听，说完后可继续编辑");
  });

  recognition.addEventListener("result", (event) => {
    let finalText = "";
    let interimText = "";
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const transcript = event.results[index][0].transcript.trim();
      if (event.results[index].isFinal) {
        finalText += transcript;
      } else {
        interimText += transcript;
      }
    }

    if (finalText) {
      appendAnswerText(finalText);
      updateVoiceState("已加入回答，可以继续说");
    } else if (interimText) {
      els.voiceStatus.textContent = `识别中：${interimText.slice(0, 18)}${interimText.length > 18 ? "..." : ""}`;
    }
  });

  recognition.addEventListener("end", () => {
    state.listening = false;
    updateVoiceState("语音输入已暂停");
  });

  recognition.addEventListener("error", (event) => {
    state.listening = false;
    const messages = {
      "not-allowed": "麦克风权限未开启",
      "no-speech": "没有听到声音，可以再试一次",
      network: "语音服务暂时不可用",
      aborted: "语音输入已停止",
    };
    updateVoiceState(messages[event.error] || "语音识别失败，请再试一次");
  });
}

function toggleVoiceInput() {
  if (!recognition) return;
  if (state.listening) {
    recognition.stop();
    return;
  }

  try {
    recognition.start();
  } catch {
    updateVoiceState("语音输入正在启动，请稍等");
  }
}

function appendAnswerText(text) {
  const cleaned = cleanText(text);
  if (!cleaned) return;
  const current = els.answerInput.value.trim();
  const separator = current && !/[，。！？,.!?]$/.test(current) ? "，" : current ? "\n" : "";
  els.answerInput.value = `${current}${separator}${cleaned}`;
  els.answerInput.focus();
}

function updateVoiceState(message) {
  els.voiceBtn.classList.toggle("listening", state.listening);
  els.voiceBtn.setAttribute("aria-pressed", String(state.listening));
  els.voiceStatus.textContent = message;
}

function chooseNextQuestion() {
  const fullText = getFullText();
  const asked = new Set(state.exchanges.map((item) => item.tag));
  const context = { fullText, asked, turns: state.exchanges.length };
  const ranked = followUpPool
    .map((question) => ({ ...question, rank: question.score(context) }))
    .sort((a, b) => b.rank - a.rank);

  const best = ranked.find((question) => !asked.has(question.tag)) || {
    tag: "继续深入",
    text: "还有没有一个你没有说出口、但其实很想放进文章里的部分？",
    hint: "可以补充一个细节、一个顾虑、一个反例，或者一句你想原封不动保留的话。",
    prompts: ["还有一点是……", "我没有说的是……", "这句话我想保留……"],
  };

  if (state.exchanges.length >= 5 && asked.has("结尾落点")) {
    return {
      tag: "收束确认",
      text: "素材已经比较完整了。还想再补充，还是可以结束采访去选文风？",
      hint: "如果继续回答，我会把它作为补充素材；如果足够了，点击“结束采访，选文风”。",
      prompts: ["我还想补充……", "这篇文章最重要的是……", "可以结束了，我想选文风"],
    };
  }

  return best;
}

function renderQuestion() {
  const question = state.currentQuestion;
  els.questionIndex.textContent = `第 ${state.turn} 轮`;
  els.questionTag.textContent = question.tag;
  els.questionText.textContent = question.text;
  els.questionHint.textContent = question.hint;
  els.panelTitle.textContent = state.turn === 1 ? "今天想表达点什么？" : "我继续追问一个问题";
  renderQuickPrompts(question.prompts);
  updateStepIndicator(0);
}

function renderConversation() {
  els.conversationLog.innerHTML = "";
  if (!state.exchanges.length) {
    const empty = document.createElement("div");
    empty.className = "conversation-empty";
    empty.textContent = "采访记录会出现在这里。你可以自由回答，觉得素材够了就结束采访。";
    els.conversationLog.appendChild(empty);
    return;
  }

  state.exchanges.forEach((item) => {
    const block = document.createElement("article");
    block.className = "message-pair";
    block.innerHTML = `
      <div class="message interviewer"><span>${escapeHtml(item.tag)}</span><p>${escapeHtml(item.question)}</p></div>
      <div class="message user"><span>你的回答</span><p>${escapeHtml(item.answer)}</p></div>
    `;
    els.conversationLog.appendChild(block);
  });
  els.conversationLog.scrollTop = els.conversationLog.scrollHeight;
}

function renderQuickPrompts(prompts) {
  els.quickPrompts.innerHTML = "";
  prompts.forEach((prompt) => {
    const button = document.createElement("button");
    button.className = "prompt-chip";
    button.type = "button";
    button.textContent = prompt;
    button.addEventListener("click", () => {
      const prefix = els.answerInput.value.trim() ? "\n" : "";
      els.answerInput.value += `${prefix}${prompt}`;
      els.answerInput.focus();
    });
    els.quickPrompts.appendChild(button);
  });
}

function renderStyles() {
  els.styleGrid.innerHTML = "";
  styles.forEach((style) => {
    const button = document.createElement("button");
    button.className = `style-card${style.id === state.style ? " selected" : ""}`;
    button.type = "button";
    button.innerHTML = `<strong>${style.name}</strong><span>${style.desc}</span>`;
    button.addEventListener("click", () => {
      state.style = style.id;
      renderStyles();
      persist();
    });
    els.styleGrid.appendChild(button);
  });
}

function showStudio() {
  els.landingPage.classList.add("hidden");
  els.studioApp.classList.remove("hidden");
  showInterviewPanel();
}

function showInterviewPanel() {
  switchPanel("interview");
  renderQuestion();
  renderConversation();
}

function showStylePanel() {
  stopVoiceInput();
  switchPanel("style");
  els.panelTitle.textContent = "再定一下文章声音";
  updateStepIndicator(1);
  persist();
}

function showOutputPanel() {
  stopVoiceInput();
  switchPanel("output");
  els.panelTitle.textContent = "初稿已经写好";
  updateStepIndicator(2);
}

function switchPanel(name) {
  els.interviewPanel.classList.toggle("hidden", name !== "interview");
  els.stylePanel.classList.toggle("hidden", name !== "style");
  els.outputPanel.classList.toggle("hidden", name !== "output");
}

function updateStepIndicator(activeIndex) {
  els.steps.forEach((step, index) => {
    step.classList.toggle("active", index === activeIndex);
  });
}

function generateBlog() {
  if (!state.exchanges.length) {
    showToast("采访素材还不够，先写下你的想法。");
    showInterviewPanel();
    return;
  }

  const insights = analyzeConversation();
  const style = styles.find((item) => item.id === state.style) || styles[0];
  const title = makeTitle(insights, style);
  const article = composeArticle(insights, style, title);
  els.blogOutput.value = article;
  updateStats();
  showOutputPanel();
}

function analyzeConversation() {
  const byTag = state.exchanges.reduce((acc, item) => {
    acc[item.tag] = item.answer;
    return acc;
  }, {});
  const answers = state.exchanges.map((item) => item.answer);
  const fullText = getFullText();
  const first = answers[0] || "";
  const longAnswers = answers
    .slice()
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);

  return {
    topic: extractTopic(first),
    openingMaterial: first,
    scene: byTag["具体场景"] || findSentence(fullText, /那天|有一次|当时|今天|最近|晚上|早上|公司|家里|路上/),
    opinion: byTag["核心观点"] || findSentence(fullText, /真正|关键|不是|而是|应该|需要|重要|意识到/),
    emotion: byTag["情绪底色"] || findSentence(fullText, /焦虑|难受|开心|兴奋|委屈|愤怒|释然|害怕|压力|孤独|轻松/),
    audience: byTag["读者画像"] || findSentence(fullText, /写给|读者|他们|我们|你|大家/),
    change: byTag["个人转变"] || findSentence(fullText, /以前|原来|后来|现在|发现|开始|变化/),
    action: byTag["可用方法"] || findSentence(fullText, /可以|先|开始|尝试|每天|行动|做/),
    boundary: byTag["反面边界"] || "",
    ending: byTag["结尾落点"] || "",
    strongest: longAnswers,
    fullText,
  };
}

function makeTitle(insights, style) {
  const angle = els.titleAngle.value.trim();
  const topic = insights.topic || "今天这件事，值得认真写下来";
  if (angle) return `${topic}：${angle}`;
  const templates = {
    warm: `写给正在经历“${topic}”的你`,
    sharp: `别再轻易放过“${topic}”这个信号`,
    story: `我是从“${topic}”这件小事开始想明白的`,
    platform: `如果你也在想“${topic}”，这篇值得收藏`,
  };
  return templates[style.id] || topic;
}

function composeArticle(insights, style, title) {
  const tone = {
    warm: {
      lead: "有些念头白天看起来很小，到了夜里却会变得很响。写下来不是为了立刻解决它，而是先温柔地承认：这件事确实在影响我。",
      transition: "当我愿意把它讲清楚，事情就不再只是情绪，而变成了一条可以顺着走下去的线索。",
      close: "不用一下子变得很确定。今天能多看懂自己一点，就已经不是原地踏步。",
    },
    sharp: {
      lead: "很多问题之所以反复出现，不是因为我们不知道道理，而是因为我们一直没有把它讲到足够具体。",
      transition: "一旦把模糊感受拆开，真正的矛盾会变得很清楚：我们缺的不是更多口号，而是一个能落地的判断。",
      close: "别急着把这件事翻篇。那些反复出现的信号，往往正是下一次改变的入口。",
    },
    story: {
      lead: "这件事一开始并不像一个选题，更像生活里一个突然停住的瞬间。后来我才发现，它其实藏着我很久没有认真回答的问题。",
      transition: "故事真正有力量的地方，不是它发生了什么，而是它让我看见自己正在如何解释生活。",
      close: "我不知道这是不是最终答案，但它至少让我知道，下一步该从哪里开始。",
    },
    platform: {
      lead: "如果你最近也被类似的问题卡住，这篇文章可能会帮你把那团说不清的感受，整理成一个可以马上行动的方向。",
      transition: "建议你先收藏，因为这不是一句漂亮话，而是一套可以反复用来整理自己的思路。",
      close: "你可以把这篇文章转给一个正在经历类似阶段的人，也可以今晚就写下自己的三句话。",
    },
  }[style.id];

  const scene = paragraph(insights.scene || insights.openingMaterial, "最开始触发我的，只是一个很普通的瞬间。");
  const opinion = sentence(insights.opinion, "真正重要的，不是立刻变得强大，而是先把自己正在经历什么看清楚。");
  const change = paragraph(insights.change, "以前我总想快点得出结论，后来才发现，很多时候我们真正需要的是把问题拆小。");
  const action = paragraph(insights.action, "如果要给一个很小的建议，那就是先写下今天最真实的三句话：我发生了什么、我感受到了什么、我准备怎么做。");
  const boundary = insights.boundary
    ? `\n\n我也不想把它说得太轻松。${sentence(insights.boundary, "")}`
    : "\n\n当然，记录并不能替我们解决所有现实问题。它的价值在于帮我们看清问题，然后更有方向地处理它。";
  const ending = paragraph(insights.ending, tone.close);
  const bestDetail = paragraph(insights.strongest.find((item) => item !== insights.openingMaterial), "当一个想法被写下来，它就从脑子里的噪音，变成了可以被整理的材料。");

  return `# ${title}

${tone.lead}

${scene}

我越来越觉得，${opinion}

## 这件事真正提醒我的

${bestDetail}

${tone.transition}

${change}

## 写给正在经历类似时刻的人

${paragraph(insights.audience, "如果你也常常觉得自己有很多话想说，却不知道从哪里开始，我想把这篇文章写给你。")}

你不需要一开始就写出完整文章。更现实的做法，是先把一个真实问题留下来，再慢慢追问它为什么出现、它指向哪里、它想提醒你什么。

## 可以从一个很小的动作开始

${action}${boundary}

## 最后

${ending}

每日记录的意义，也许不是让我们每天都有惊人的表达，而是让我们不断积累一种能力：在生活很乱的时候，仍然能把自己找回来。`;
}

function getFullText() {
  return state.exchanges.map((item) => item.answer).join(" ");
}

function extractTopic(text) {
  const cleaned = cleanText(text);
  if (!cleaned) return "";
  const match = cleaned.match(/(?:关于|表达|记录|写|想说|想聊)([^。！？；;，,]{2,24})/);
  if (match) return trimTopic(match[1]);
  return trimTopic(cleaned.split(/[。！？；;，,\n]/)[0]);
}

function trimTopic(text) {
  return cleanText(text)
    .replace(/^(的是|一点|一下|我|自己|今天|最近|就是|：|:)/, "")
    .slice(0, 26);
}

function findSentence(text, pattern) {
  const sentences = cleanText(text).split(/(?<=[。！？!?；;])|，|,/).map((item) => item.trim());
  return sentences.find((item) => pattern.test(item) && item.length > 5) || "";
}

function hasScene(text) {
  return /那天|有一次|当时|今天|昨天|最近|晚上|早上|公司|家里|路上|朋友|同事|老板|孩子|父母/.test(text);
}

function hasOpinion(text) {
  return /我认为|我觉得|真正|关键|本质|不是.*而是|应该|需要|重要|核心/.test(text);
}

function hasEmotion(text) {
  return /焦虑|压力|开心|兴奋|委屈|愤怒|释然|难过|害怕|孤独|轻松|内耗|烦/.test(text);
}

function hasAudience(text) {
  return /写给|读者|他们|我们|你们|适合|正在.*的人/.test(text);
}

function hasChange(text) {
  return /以前|原来|后来|现在|发现|开始|变化|意识到|明白/.test(text);
}

function hasAction(text) {
  return /行动|可以|尝试|开始|每天|先|步骤|方法|建议/.test(text);
}

function paragraph(value, fallback) {
  const text = cleanText(value || fallback);
  if (!text) return "";
  return text.endsWith("。") || text.endsWith("！") || text.endsWith("？") ? text : `${text}。`;
}

function sentence(value, fallback) {
  return paragraph(value, fallback).replace(/\n+/g, " ");
}

function cleanText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function updateStats() {
  const count = els.blogOutput.value.replace(/\s/g, "").length;
  els.wordCount.textContent = `${count} 字`;
  els.readTime.textContent = `约 ${Math.max(1, Math.ceil(count / 500))} 分钟读完`;
}

async function copyBlog() {
  if (!els.blogOutput.value.trim()) return;
  try {
    await navigator.clipboard.writeText(els.blogOutput.value);
    showToast("已复制全文。");
  } catch {
    els.blogOutput.select();
    showToast("已选中全文，可以直接复制。");
  }
}

function downloadBlog() {
  if (!els.blogOutput.value.trim()) return;
  const blob = new Blob([els.blogOutput.value], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "daily-memo-draft.md";
  link.click();
  URL.revokeObjectURL(url);
}

function resetAll() {
  stopVoiceInput();
  state.started = false;
  state.turn = 1;
  state.currentQuestion = openingQuestion;
  state.exchanges = [];
  state.style = "warm";
  els.titleAngle.value = "";
  els.blogOutput.value = "";
  localStorage.removeItem("daily-memo-studio-state");
  renderStyles();
  renderQuestion();
  renderConversation();
  els.studioApp.classList.add("hidden");
  els.landingPage.classList.remove("hidden");
  showToast("已经重新开始。");
}

function stopVoiceInput() {
  if (recognition && state.listening) recognition.stop();
}

function persist() {
  localStorage.setItem("daily-memo-studio-state", JSON.stringify(state));
}

function restore() {
  const saved = localStorage.getItem("daily-memo-studio-state");
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    Object.assign(state, data);
    state.currentQuestion = data.currentQuestion || openingQuestion;
  } catch {
    localStorage.removeItem("daily-memo-studio-state");
  }
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 1800);
}

init();
