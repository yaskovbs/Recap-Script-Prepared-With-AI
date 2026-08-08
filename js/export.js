function sanitizeFilename(name) {
  return (name || "script").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80);
}

const ExportUtil = {
  downloadText(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  async downloadZip(items) {
    if (!window.JSZip) {
      alert("שגיאה: ספריית ה-ZIP לא נטענה. בדקו את חיבור האינטרנט ונסו שוב.");
      return;
    }
    const zip = new JSZip();
    const usedNames = new Set();
    items.forEach((item) => {
      let name = `${sanitizeFilename(item.title)}.txt`;
      let i = 2;
      while (usedNames.has(name)) {
        name = `${sanitizeFilename(item.title)}-${i}.txt`;
        i++;
      }
      usedNames.add(name);
      zip.file(name, item.script);
    });
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recap-scripts-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};

window.ExportUtil = ExportUtil;
