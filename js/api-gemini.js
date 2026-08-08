const GeminiAPI = {
  async generate({ apiKey, model, prompt, useWebSearch }) {
    if (!apiKey) {
      throw new Error("לא הוזן מפתח Gemini API. יש להזין אותו במסך ההגדרות.");
    }

    try {
      return await this._call({ apiKey, model, prompt, useWebSearch });
    } catch (err) {
      if (useWebSearch && /tool|search/i.test(err.message)) {
        return await this._call({ apiKey, model, prompt, useWebSearch: false });
      }
      throw err;
    }
  },

  async _call({ apiKey, model, prompt, useWebSearch }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      contents: [{ parts: [{ text: prompt }] }],
    };
    if (useWebSearch) {
      body.tools = [{ google_search: {} }];
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      let errText = res.statusText;
      try {
        const errJson = await res.json();
        errText = errJson.error?.message || errText;
      } catch (e) {
        /* keep default errText */
      }
      throw new Error(`שגיאה מ-Gemini API (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const candidate = data.candidates?.[0];
    if (!candidate) {
      throw new Error("לא התקבלה תשובה מהמודל. ייתכן שהתוכן נחסם על ידי מסנני הבטיחות.");
    }

    const text = (candidate.content?.parts || [])
      .map((p) => p.text)
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!text) {
      throw new Error("התקבלה תשובה ריקה מהמודל.");
    }

    return text;
  },
};

window.GeminiAPI = GeminiAPI;
