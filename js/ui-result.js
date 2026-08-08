const UIResult = {
  currentItem: null,

  init() {
    document.getElementById("btn-download-txt").addEventListener("click", () => this.download());
    document.getElementById("btn-copy").addEventListener("click", () => this.copy());
    document.getElementById("btn-save-history").addEventListener("click", () => this.saveToHistory());
    document.getElementById("result-textarea").addEventListener("input", () => this.updateStats());
  },

  show(item) {
    this.currentItem = item;
    document.getElementById("result-title").textContent = `📄 ${item.title}`;
    document.getElementById("result-textarea").value = item.script;
    this.updateStats();
  },

  updateStats() {
    const text = document.getElementById("result-textarea").value;
    const stats = TemplateEngine.estimateStats(text);
    document.getElementById(
      "result-stats"
    ).textContent = `📝 ${stats.words} מילים · ⏱️ כ-${stats.minutes} דקות הקראה משוערות`;
    if (this.currentItem) this.currentItem.script = text;
  },

  download() {
    if (!this.currentItem) return;
    ExportUtil.downloadText(
      `${sanitizeFilename(this.currentItem.title)}.txt`,
      document.getElementById("result-textarea").value
    );
  },

  async copy() {
    try {
      await navigator.clipboard.writeText(document.getElementById("result-textarea").value);
      App.showToast("הועתק ללוח ✅");
    } catch (e) {
      App.showToast("לא ניתן להעתיק אוטומטית - נא להעתיק ידנית");
    }
  },

  saveToHistory() {
    if (!this.currentItem) return;
    this.currentItem.script = document.getElementById("result-textarea").value;
    if (!Storage.getHistory().some((i) => i.id === this.currentItem.id)) {
      Storage.addHistoryItem(this.currentItem);
    } else {
      Storage.updateHistoryItem(this.currentItem);
    }
    App.showToast("נשמר בהיסטוריה 💾");
    UIHistory.render();
  },
};

window.UIResult = UIResult;
