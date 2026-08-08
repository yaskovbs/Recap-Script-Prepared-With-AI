function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

const UIHistory = {
  init() {
    document.getElementById("btn-export-zip").addEventListener("click", () => this.exportAll());
    document.getElementById("btn-clear-history").addEventListener("click", () => this.clearAll());
    this.render();
  },

  render() {
    const list = document.getElementById("history-list");
    const items = Storage.getHistory();
    list.innerHTML = "";

    if (!items.length) {
      list.innerHTML = '<li class="empty-state">אין עדיין תסריטים בהיסטוריה בסשן הזה.</li>';
      return;
    }

    items
      .slice()
      .reverse()
      .forEach((item) => {
        const li = document.createElement("li");
        li.className = "history-item";
        li.innerHTML = `<span class="history-title">${escapeHtml(item.title)}</span><span class="history-date">${new Date(
          item.createdAt
        ).toLocaleString("he-IL")}</span>`;

        li.addEventListener("click", () => {
          UIResult.show(item);
          App.navigateTo("result");
        });

        const delBtn = document.createElement("button");
        delBtn.className = "btn-icon";
        delBtn.textContent = "🗑️";
        delBtn.title = "מחק פריט";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          Storage.removeHistoryItem(item.id);
          this.render();
        });

        li.appendChild(delBtn);
        list.appendChild(li);
      });
  },

  exportAll() {
    const items = Storage.getHistory();
    if (!items.length) {
      App.showToast("אין פריטים לייצוא");
      return;
    }
    ExportUtil.downloadZip(items.map((i) => ({ title: i.title, script: i.script })));
  },

  clearAll() {
    if (confirm("לנקות את כל ההיסטוריה?")) {
      Storage.clearHistory();
      this.render();
    }
  },
};

window.UIHistory = UIHistory;
