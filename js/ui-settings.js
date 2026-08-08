const UISettings = {
  init() {
    const settings = Storage.getSettings();
    document.getElementById("api-key-input").value = settings.apiKey || "";
    document.getElementById("model-input").value = settings.model || DEFAULT_SETTINGS.model;
    document.getElementById("intro-template").value = settings.introTemplate || "";
    document.getElementById("cta-template").value = settings.ctaTemplate || "";

    document.getElementById("settings-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.save();
    });

    document.getElementById("btn-clear-data").addEventListener("click", () => {
      if (
        confirm(
          "למחוק את כל הנתונים השמורים (מפתח API, תבניות, היסטוריה)? פעולה זו בלתי הפיכה."
        )
      ) {
        Storage.clearAll();
        location.reload();
      }
    });
  },

  save() {
    const settings = {
      apiKey: document.getElementById("api-key-input").value.trim(),
      model: document.getElementById("model-input").value.trim() || DEFAULT_SETTINGS.model,
      introTemplate: document.getElementById("intro-template").value,
      ctaTemplate: document.getElementById("cta-template").value,
    };
    Storage.saveSettings(settings);
    App.showToast("ההגדרות נשמרו בהצלחה ✅");
  },
};

window.UISettings = UISettings;
