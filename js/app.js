const App = {
  init() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.navigateTo(btn.dataset.screen));
    });

    UISettings.init();
    UIHistory.init();
    UIResult.init();
    UIForm.init();

    const settings = Storage.getSettings();
    if (!settings.apiKey) {
      this.navigateTo("settings");
      this.showToast("ברוכים הבאים! כדי להתחיל, הזינו מפתח Gemini API בהגדרות 👋", 5000);
    }
  },

  navigateTo(screenName) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(`screen-${screenName}`).classList.add("active");
    document
      .querySelectorAll(".nav-btn")
      .forEach((b) => b.classList.toggle("active", b.dataset.screen === screenName));
  },

  showToast(message, duration = 3000) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
};

document.addEventListener("DOMContentLoaded", () => App.init());
window.App = App;
