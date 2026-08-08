const UIForm = {
  contentType: "movie",

  init() {
    document.querySelectorAll(".toggle-btn[data-type]").forEach((btn) => {
      btn.addEventListener("click", () => this.setType(btn.dataset.type));
    });

    document.getElementById("batch-toggle").addEventListener("change", (e) => {
      document.getElementById("batch-file").style.display = e.target.checked ? "block" : "none";
    });

    document.getElementById("recap-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  },

  setType(type) {
    this.contentType = type;
    document
      .querySelectorAll(".toggle-btn[data-type]")
      .forEach((b) => b.classList.toggle("active", b.dataset.type === type));
    document.getElementById("episode-fields").style.display = type === "episode" ? "flex" : "none";
  },

  async handleSubmit() {
    const settings = Storage.getSettings();
    if (!settings.apiKey) {
      App.showToast("צריך קודם להזין מפתח Gemini API במסך ההגדרות ⚙️");
      App.navigateTo("settings");
      return;
    }

    const batchEnabled = document.getElementById("batch-toggle").checked;
    const fileInput = document.getElementById("batch-file");

    if (batchEnabled && fileInput.files.length) {
      const text = await fileInput.files[0].text();
      const rows = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const titles = rows.map((row) => {
        const [title, season, episode] = row.split(",").map((s) => (s || "").trim());
        return { title, season, episode, type: season && episode ? "episode" : "movie" };
      });
      await this.generateBatch(titles, settings);
      return;
    }

    const title = document.getElementById("title-input").value.trim();
    if (!title) {
      App.showToast("יש להזין שם סרט/פרק");
      return;
    }
    const season = document.getElementById("season-input").value;
    const episode = document.getElementById("episode-input").value;
    await this.generateOne({ title, type: this.contentType, season, episode }, settings);
  },

  async generateOne(input, settings) {
    this.setLoading(true, `יוצר רקאפ עבור "${input.title}"...`);
    try {
      const item = await this.callGemini(input, settings);
      Storage.addHistoryItem(item);
      UIHistory.render();
      UIResult.show(item);
      App.navigateTo("result");
    } catch (err) {
      App.showToast(`❌ ${err.message}`);
    } finally {
      this.setLoading(false);
    }
  },

  async generateBatch(titles, settings) {
    let successCount = 0;
    for (let i = 0; i < titles.length; i++) {
      const t = titles[i];
      if (!t.title) continue;
      this.setLoading(true, `יוצר רקאפ ${i + 1}/${titles.length}: "${t.title}"...`);
      try {
        const item = await this.callGemini(t, settings);
        Storage.addHistoryItem(item);
        successCount++;
      } catch (err) {
        App.showToast(`❌ שגיאה ב-"${t.title}": ${err.message}`);
      }
    }
    this.setLoading(false);
    UIHistory.render();
    App.showToast(`הושלמה יצירה קבוצתית: ${successCount}/${titles.length} תסריטים ✅`);
    App.navigateTo("history");
  },

  async callGemini(input, settings) {
    const prompt = TemplateEngine.buildPrompt(input);
    const aiBody = await GeminiAPI.generate({
      apiKey: settings.apiKey,
      model: settings.model,
      prompt,
      useWebSearch: document.getElementById("web-search-toggle").checked,
    });
    const script = TemplateEngine.applyOuterTemplate({
      aiBody,
      title: input.title,
      introTemplate: settings.introTemplate,
      ctaTemplate: settings.ctaTemplate,
    });
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: input.title,
      type: input.type,
      season: input.season || null,
      episode: input.episode || null,
      script,
      createdAt: Date.now(),
    };
  },

  setLoading(isLoading, message) {
    const box = document.getElementById("generate-progress");
    const btn = document.getElementById("generate-btn");
    btn.disabled = isLoading;
    box.style.display = isLoading ? "block" : "none";
    if (isLoading) box.textContent = message;
  },
};

window.UIForm = UIForm;
