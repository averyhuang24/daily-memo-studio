const openingQuestion = {
  tag: "自由表达",
  text: "今天想表达点什么？",
  hint: "不用先想标题，也不用组织结构。把脑子里最想说的那团东西先倒出来。"
};

const followUps = [
  {
    tag: "具体场景",
    text: "这个想法最早是被哪个具体瞬间触发的？",
    hint: "说一个画面、一次对话或一个身体感受。"
  },
  {
    tag: "核心观点",
    text: "如果只能让读者记住一句话，你希望是哪一句？",
    hint: "先直接说结论，后面我会帮你整理。"
  },
  {
    tag: "读者画像",
    text: "你最想让谁读到这篇文章？他们卡在哪里？",
    hint: "越像在对一个具体的人说话，文章越有力量。"
  },
  {
    tag: "个人转变",
    text: "在这件事上，你自己的理解发生过什么变化？",
    hint: "从“我原来以为”到“后来我发现”。"
  },
  {
    tag: "可用方法",
    text: "读者读完后，可以马上从哪一步开始？",
    hint: "给一个今天就能做的小动作。"
  },
  {
    tag: "边界",
    text: "有没有什么你不想被误解，或者不想写得太鸡汤？",
    hint: "边界会让文章更可信。"
  },
  {
    tag: "结尾",
    text: "结尾你想把读者带到什么状态里？",
    hint: "被安慰、被点醒、想行动，或者不再孤单。"
  }
];

const styles = [
  { id: "warm", name: "温柔陪伴型", desc: "真诚、有共情，适合个人成长和情绪疗愈。" },
  { id: "sharp", name: "犀利观点型", desc: "开头抓人，观点明确，适合公众号和知识输出。" },
  { id: "story", name: "故事叙事型", desc: "先用场景带入，再自然推出思考。" },
  { id: "platform", name: "自媒体吸粉型", desc: "更利于收藏、转发和评论互动。" }
];

function chooseNextQuestion(exchanges) {
  const asked = exchanges.map((item) => item.tag);
  const next = followUps.find((item) => !asked.includes(item.tag));
  return next || {
    tag: "收束确认",
    text: "素材已经比较完整了。还想补充什么吗？",
    hint: "如果够了，可以点“结束采访”。"
  };
}

function generateArticle(exchanges, styleId, titleAngle) {
  const style = styles.find((item) => item.id === styleId) || styles[0];
  const first = exchanges[0] ? exchanges[0].answer : "";
  const topic = extractTopic(first) || "今天这件事，值得认真写下来";
  const title = titleAngle ? `${topic}：${titleAngle}` : makeTitle(topic, style.id);
  const byTag = exchanges.reduce((acc, item) => {
    acc[item.tag] = item.answer;
    return acc;
  }, {});
  const strongest = exchanges.map((item) => item.answer).sort((a, b) => b.length - a.length)[0] || first;
  const tone = getTone(style.id);

  return `# ${title}

${tone.lead}

${paragraph(byTag["具体场景"] || first, "最开始触发我的，只是一个很普通的瞬间。")}

我越来越觉得，${sentence(byTag["核心观点"], "真正重要的不是立刻变得强大，而是先把自己正在经历什么看清楚。")}

## 这件事真正提醒我的

${paragraph(strongest, "当一个想法被写下来，它就从脑子里的噪音，变成了可以被整理的材料。")}

${tone.transition}

## 写给正在经历类似时刻的人

${paragraph(byTag["读者画像"], "如果你也常常觉得自己有很多话想说，却不知道从哪里开始，我想把这篇文章写给你。")}

## 可以从一个很小的动作开始

${paragraph(byTag["可用方法"], "先写下今天最真实的三句话：我发生了什么、我感受到了什么、我准备怎么做。")}

${byTag["边界"] ? `我也不想把它说得太轻松。${sentence(byTag["边界"], "")}` : "当然，记录不能替我们解决所有现实问题。它的价值在于帮我们看清问题，然后更有方向地处理它。"}

## 最后

${paragraph(byTag["结尾"], tone.close)}

每日记录的意义，也许不是让我们每天都有惊人的表达，而是让我们不断积累一种能力：在生活很乱的时候，仍然能把自己找回来。`;
}

function makeTitle(topic, styleId) {
  const templates = {
    warm: `写给正在经历“${topic}”的你`,
    sharp: `别再轻易放过“${topic}”这个信号`,
    story: `我是从“${topic}”这件小事开始想明白的`,
    platform: `如果你也在想“${topic}”，这篇值得收藏`
  };
  return templates[styleId] || topic;
}

function getTone(styleId) {
  const tones = {
    warm: {
      lead: "有些念头白天看起来很小，到了夜里却会变得很响。写下来不是为了立刻解决它，而是先温柔地承认：这件事确实在影响我。",
      transition: "当我愿意把它讲清楚，事情就不再只是情绪，而变成了一条可以顺着走下去的线索。",
      close: "不用一下子变得很确定。今天能多看懂自己一点，就已经不是原地踏步。"
    },
    sharp: {
      lead: "很多问题之所以反复出现，不是因为我们不知道道理，而是因为我们一直没有把它讲到足够具体。",
      transition: "一旦把模糊感受拆开，真正的矛盾会变得很清楚：我们缺的不是更多口号，而是一个能落地的判断。",
      close: "别急着把这件事翻篇。那些反复出现的信号，往往正是下一次改变的入口。"
    },
    story: {
      lead: "这件事一开始并不像一个选题，更像生活里一个突然停住的瞬间。后来我才发现，它其实藏着我很久没有认真回答的问题。",
      transition: "故事真正有力量的地方，不是它发生了什么，而是它让我看见自己正在如何解释生活。",
      close: "我不知道这是不是最终答案，但它至少让我知道，下一步该从哪里开始。"
    },
    platform: {
      lead: "如果你最近也被类似的问题卡住，这篇文章可能会帮你把那团说不清的感受，整理成一个可以马上行动的方向。",
      transition: "建议你先收藏，因为这不是一句漂亮话，而是一套可以反复用来整理自己的思路。",
      close: "你可以把这篇文章转给一个正在经历类似阶段的人，也可以今晚就写下自己的三句话。"
    }
  };
  return tones[styleId] || tones.warm;
}

function extractTopic(text) {
  return cleanText(text).split(/[。！？；;，,\n]/)[0].slice(0, 24);
}

function paragraph(value, fallback) {
  const text = cleanText(value || fallback);
  return /[。！？]$/.test(text) ? text : `${text}。`;
}

function sentence(value, fallback) {
  return paragraph(value, fallback).replace(/\n+/g, " ");
}

function cleanText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

module.exports = {
  openingQuestion,
  styles,
  chooseNextQuestion,
  generateArticle
};
