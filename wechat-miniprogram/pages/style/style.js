const { styles, generateArticle } = require("../../utils/writer");

Page({
  data: {
    styles,
    selectedStyle: "warm",
    titleAngle: ""
  },

  onLoad() {
    const saved = wx.getStorageSync("dailyMemoStudioState") || {};
    this.setData({
      selectedStyle: saved.selectedStyle || "warm",
      titleAngle: saved.titleAngle || ""
    });
  },

  selectStyle(event) {
    this.setData({ selectedStyle: event.currentTarget.dataset.id });
  },

  onTitleAngle(event) {
    this.setData({ titleAngle: event.detail.value });
  },

  back() {
    wx.navigateBack();
  },

  generate() {
    const saved = wx.getStorageSync("dailyMemoStudioState") || {};
    if (!saved.exchanges || !saved.exchanges.length) {
      wx.showToast({ title: "采访素材还不够", icon: "none" });
      return;
    }
    const draft = generateArticle(saved.exchanges, this.data.selectedStyle, this.data.titleAngle.trim());
    wx.setStorageSync("dailyMemoStudioState", {
      ...saved,
      selectedStyle: this.data.selectedStyle,
      titleAngle: this.data.titleAngle,
      draft
    });
    wx.navigateTo({ url: "/pages/result/result" });
  }
});
