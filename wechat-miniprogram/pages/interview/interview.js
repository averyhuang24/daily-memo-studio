const { openingQuestion, chooseNextQuestion } = require("../../utils/writer");

let recordManager = null;
let speechManager = null;

Page({
  data: {
    question: openingQuestion,
    turn: 1,
    answer: "",
    exchanges: [],
    recording: false,
    voiceStatus: "可打字，也可以点“语音”说出回答"
  },

  onLoad() {
    this.restore();
    this.setupSpeech();
  },

  onUnload() {
    this.stopRecord();
  },

  onInput(event) {
    this.setData({ answer: event.detail.value });
  },

  next() {
    if (!this.saveCurrentAnswer()) return;
    this.setData({
      question: chooseNextQuestion(this.data.exchanges),
      turn: this.data.turn + 1,
      answer: ""
    });
    this.persist();
  },

  finish() {
    if (this.data.answer.trim()) this.saveCurrentAnswer();
    if (!this.data.exchanges.length) {
      wx.showToast({ title: "先说一点想法", icon: "none" });
      return;
    }
    this.persist();
    wx.navigateTo({ url: "/pages/style/style" });
  },

  saveCurrentAnswer() {
    const answer = this.data.answer.trim();
    if (!answer) {
      wx.showToast({ title: "先写一点真实想法", icon: "none" });
      return false;
    }
    const exchanges = this.data.exchanges.concat({
      tag: this.data.question.tag,
      question: this.data.question.text,
      answer
    });
    this.setData({ exchanges });
    return true;
  },

  toggleRecord() {
    if (this.data.recording) {
      this.stopRecord();
    } else {
      this.startRecord();
    }
  },

  setupSpeech() {
    try {
      const plugin = requirePlugin("WechatSI");
      speechManager = plugin.getRecordRecognitionManager();
      speechManager.onStart = () => {
        this.setData({ recording: true, voiceStatus: "正在聆听，说完点停止" });
      };
      speechManager.onRecognize = (res) => {
        if (res.result) this.setData({ voiceStatus: `识别中：${res.result.slice(0, 14)}` });
      };
      speechManager.onStop = (res) => {
        this.appendText(res.result || "");
        this.setData({ recording: false, voiceStatus: res.result ? "已加入回答" : "没有识别到内容" });
      };
      speechManager.onError = () => {
        this.setData({ recording: false, voiceStatus: "语音识别失败，请再试一次" });
      };
    } catch (error) {
      recordManager = wx.getRecorderManager();
      recordManager.onStart(() => {
        this.setData({ recording: true, voiceStatus: "正在录音。当前未启用语音识别插件，只会保留录音能力。" });
      });
      recordManager.onStop(() => {
        this.setData({ recording: false, voiceStatus: "录音已结束。请接入语音识别服务后自动转文字。" });
      });
    }
  },

  startRecord() {
    wx.authorize({
      scope: "scope.record",
      success: () => {
        if (speechManager) {
          speechManager.start({ duration: 60000, lang: "zh_CN" });
        } else if (recordManager) {
          recordManager.start({ duration: 60000, format: "mp3" });
        }
      },
      fail: () => {
        wx.showToast({ title: "需要麦克风权限", icon: "none" });
      }
    });
  },

  stopRecord() {
    if (speechManager && this.data.recording) speechManager.stop();
    if (recordManager && this.data.recording) recordManager.stop();
  },

  appendText(text) {
    const cleaned = (text || "").trim();
    if (!cleaned) return;
    const answer = this.data.answer.trim();
    const next = answer ? `${answer}\n${cleaned}` : cleaned;
    this.setData({ answer: next });
  },

  persist() {
    wx.setStorageSync("dailyMemoStudioState", {
      question: this.data.question,
      turn: this.data.turn,
      exchanges: this.data.exchanges
    });
  },

  restore() {
    const saved = wx.getStorageSync("dailyMemoStudioState");
    if (!saved) return;
    this.setData({
      question: saved.question || openingQuestion,
      turn: saved.turn || 1,
      exchanges: saved.exchanges || []
    });
  }
});
