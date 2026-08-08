const STORAGE_KEYS = {
  SETTINGS: "recap_settings_v1",
  HISTORY: "recap_history_v1",
};

const DEFAULT_SETTINGS = {
  apiKey: "",
  model: "gemini-3.1-flash-lite",
  introTemplate: "",
  ctaTemplate:
    "🔔 אם נהניתם מהסרטון - עשו לייק, הירשמו לערוץ עם הפעמון, ועקבו אחרינו גם בטיקטוק! 🎬",
};

const Storage = {
  getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
    } catch (e) {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  addHistoryItem(item) {
    const history = this.getHistory();
    history.push(item);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  removeHistoryItem(id) {
    const history = this.getHistory().filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  updateHistoryItem(item) {
    const history = this.getHistory().map((i) => (i.id === item.id ? item : i));
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  clearHistory() {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  },

  clearAll() {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  },
};

window.Storage = Storage;
window.DEFAULT_SETTINGS = DEFAULT_SETTINGS;
