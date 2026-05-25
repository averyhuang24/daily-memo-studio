Page({
  data: {
    draft: "",
    count: 0,
    minutes: 1
  },

  onLoad() {
    const saved = wx.getStorageSync("dailyMemoStudioState") || {};
    this.setDraft(saved.draft || "");
  },

  onDraftInput(event) {
    this.setDraft(event.detail.value);
    const saved = wx.getStorageSync("dailyMemoStudioState") || {};
    wx.setStorageSync("dailyMemoStudioState", { ...saved, draft: event.detail.value });
  },

  setDraft(draft) {
    const count = draft.replace(/\s/g, "").length;
    this.setData({
      draft,
      count,
      minutes: Math.max(1, Math.ceil(count / 500))
    });
  },

  copy() {
    wx.setClipboardData({ data: this.data.draft });
  },

  backStyle() {
    wx.navigateBack();
  },

  restart() {
    wx.removeStorageSync("dailyMemoStudioState");
    wx.reLaunch({ url: "/pages/index/index" });
  }
});
