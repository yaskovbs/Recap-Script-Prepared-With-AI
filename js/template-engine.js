const TemplateEngine = {
  buildPrompt({ title, type, season, episode }) {
    const subject =
      type === "episode"
        ? `הפרק "${title}" (עונה ${season || "?"}, פרק ${episode || "?"})`
        : `הסרט "${title}"`;

    return `אתה כותב תסריטים מקצועי לערוץ יוטיוב של רקאפים (סיכומי עלילה) לסרטים וסדרות בעברית.
כתוב תסריט רקאפ מלא ל${subject}.

מבנה נדרש:
- כותרת פתיחה עם אימוג'י מתאים לנושא/ז'אנר
- פתיח קצר שמסקרן את הצופה בלי לחשוף ספוילר גדול מדי מיד בהתחלה
- חלוקה ברורה לאקטים/פרקים עם כותרות משנה (למשל "🎬 אקט ראשון: ...")
- תיאור העלילה בסדר כרונולוגי, בשפה קולחת ומותחת, המתאימה להקראה בווידאו
- פסקת סיכום קצרה בסוף שמחברת בין הנושאים המרכזיים של העלילה

חשוב מאוד:
- אל תכתוב קריאה לפעולה (subscribe/like/טיקטוק) בסוף - היא תתווסף בנפרד
- אל תכתוב הערות מטא כמו "הנה התסריט:" - התחל ישר בכותרת
- כתוב הכול בעברית תקנית, בגוף שלישי, בסגנון קולע ודינמי המתאים לרקאפים ביוטיוב`;
  },

  applyOuterTemplate({ aiBody, title, introTemplate, ctaTemplate }) {
    const intro = (introTemplate || "").replace(/\{\{title\}\}/g, title).trim();
    const parts = [];
    if (intro) parts.push(intro);
    parts.push((aiBody || "").trim());
    if (ctaTemplate && ctaTemplate.trim()) parts.push(ctaTemplate.trim());
    return parts.join("\n\n");
  },

  estimateStats(text) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.round((words / 140) * 10) / 10; // ~140 מילים לדקת הקראה בעברית
    return { words, minutes };
  },
};

window.TemplateEngine = TemplateEngine;
