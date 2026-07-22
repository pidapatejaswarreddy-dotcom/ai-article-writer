(() => {
  "use strict";

  const state = {
    types: [],
    selectedType: "blog",
    lastArticle: null, // { title, content, type, wordCount, readingTimeMinutes, sources }
  };

  const els = {
    typeGrid: document.getElementById("typeGrid"),
    topicInput: document.getElementById("topicInput"),
    toneSelect: document.getElementById("toneSelect"),
    lengthSelect: document.getElementById("lengthSelect"),
    generateBtn: document.getElementById("generateBtn"),
    errorNote: document.getElementById("errorNote"),

    emptyState: document.getElementById("emptyState"),
    loadingState: document.getElementById("loadingState"),
    loadingText: document.getElementById("loadingText"),
    manuscript: document.getElementById("manuscript"),
    stamp: document.getElementById("stamp"),
    msType: document.getElementById("msType"),
    msDate: document.getElementById("msDate"),
    msTopic: document.getElementById("msTopic"),
    msWordCount: document.getElementById("msWordCount"),
    msReadTime: document.getElementById("msReadTime"),
    msSources: document.getElementById("msSources"),
    msBody: document.getElementById("msBody"),
    msSourcesList: document.getElementById("msSourcesList"),

    copyBtn: document.getElementById("copyBtn"),
    pdfBtn: document.getElementById("pdfBtn"),
    docxBtn: document.getElementById("docxBtn"),
    txtBtn: document.getElementById("txtBtn"),

    historyToggle: document.getElementById("historyToggle"),
    historyDrawer: document.getElementById("historyDrawer"),
    closeHistory: document.getElementById("closeHistory"),
    historyList: document.getElementById("historyList"),
    clearHistory: document.getElementById("clearHistory"),

    settingsToggle: document.getElementById("settingsToggle"),
    settingsDrawer: document.getElementById("settingsDrawer"),
    closeSettings: document.getElementById("closeSettings"),
    defaultToneSelect: document.getElementById("defaultToneSelect"),
    defaultLengthSelect: document.getElementById("defaultLengthSelect"),
    darkModeSwitch: document.getElementById("darkModeSwitch"),

    themeToggle: document.getElementById("themeToggle"),
    scrim: document.getElementById("scrim"),
  };

  const LOADING_MESSAGES = [
    "Researching live sources…",
    "Cross-checking the wire…",
    "Drafting the manuscript…",
    "Setting the type…",
  ];

  // ---------- Persistence helpers ----------
  const Storage = {
    getSettings() {
      try {
        return JSON.parse(localStorage.getItem("wireline:settings")) || {};
      } catch {
        return {};
      }
    },
    saveSettings(s) {
      localStorage.setItem("wireline:settings", JSON.stringify(s));
    },
    getHistory() {
      try {
        return JSON.parse(localStorage.getItem("wireline:history")) || [];
      } catch {
        return [];
      }
    },
    saveHistory(list) {
      localStorage.setItem("wireline:history", JSON.stringify(list.slice(0, 50)));
    },
  };

  // ---------- Init ----------
  async function init() {
    applySettings();
    await loadTypes();
    renderHistory();
    bindEvents();
  }

  function applySettings() {
    const s = Storage.getSettings();
    const darkMode = s.darkMode !== undefined ? s.darkMode : true;
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    els.darkModeSwitch.checked = darkMode;

    if (s.tone) { els.toneSelect.value = s.tone; els.defaultToneSelect.value = s.tone; }
    if (s.length) { els.lengthSelect.value = s.length; els.defaultLengthSelect.value = s.length; }
  }

  async function loadTypes() {
    try {
      const res = await fetch("/api/types");
      const data = await res.json();
      state.types = data.types;
    } catch {
      // Fallback list if server/API not reachable yet
      state.types = [
        { key: "blog", label: "Blog Post" },
        { key: "news", label: "News Article" },
        { key: "assignment", label: "College Assignment" },
        { key: "research", label: "Research Paper" },
        { key: "essay", label: "Essay" },
        { key: "tutorial", label: "Tutorial" },
        { key: "review", label: "Product Review" },
        { key: "seo", label: "SEO Article" },
      ];
    }
    renderTypeGrid();
  }

  function renderTypeGrid() {
    els.typeGrid.innerHTML = "";
    state.types.forEach((t) => {
      const btn = document.createElement("button");
      btn.className = "type-card" + (t.key === state.selectedType ? " active" : "");
      btn.textContent = t.label;
      btn.dataset.key = t.key;
      btn.addEventListener("click", () => {
        state.selectedType = t.key;
        document.querySelectorAll(".type-card").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
      });
      els.typeGrid.appendChild(btn);
    });
  }

  // ---------- Generation ----------
  async function handleGenerate() {
    const topic = els.topicInput.value.trim();
    els.errorNote.textContent = "";

    if (!topic) {
      els.errorNote.textContent = "Please enter a topic before sending to press.";
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          type: state.selectedType,
          tone: els.toneSelect.value,
          length: els.lengthSelect.value,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed.");

      const typeLabel = (state.types.find((t) => t.key === state.selectedType) || {}).label || "Article";

      state.lastArticle = {
        title: topic,
        content: data.article,
        type: typeLabel,
        wordCount: data.wordCount,
        readingTimeMinutes: data.readingTimeMinutes,
        sources: data.sources || [],
        date: new Date().toISOString(),
      };

      renderManuscript(state.lastArticle);
      addToHistory(state.lastArticle);
    } catch (err) {
      els.errorNote.textContent = err.message || "Something went wrong.";
      els.emptyState.classList.remove("hidden");
      els.manuscript.classList.add("hidden");
    } finally {
      setLoading(false);
    }
  }

  function setLoading(isLoading) {
    els.generateBtn.disabled = isLoading;
    els.loadingState.classList.toggle("hidden", !isLoading);
    if (isLoading) {
      els.emptyState.classList.add("hidden");
      els.manuscript.classList.add("hidden");
      let i = 0;
      els.loadingText.textContent = LOADING_MESSAGES[0];
      state._loadingInterval = setInterval(() => {
        i = (i + 1) % LOADING_MESSAGES.length;
        els.loadingText.textContent = LOADING_MESSAGES[i];
      }, 1800);
    } else {
      clearInterval(state._loadingInterval);
    }
  }

  function renderManuscript(article) {
    els.stamp.textContent = article.sources.length ? "VERIFIED" : "DRAFT";
    els.msType.textContent = article.type.toUpperCase();
    els.msDate.textContent = new Date(article.date).toLocaleString();
    els.msTopic.textContent = article.title;
    els.msWordCount.textContent = `${article.wordCount} words`;
    els.msReadTime.textContent = `${article.readingTimeMinutes} min read`;
    els.msSources.textContent = `${article.sources.length} sources`;
    els.msBody.innerHTML = renderMarkdown(article.content);

    if (article.sources.length) {
      els.msSourcesList.innerHTML =
        `<div class="src-title">Research Sources</div>` +
        article.sources
          .map((s) => `<div>• <a href="${s.url}" target="_blank" rel="noopener">${s.title || s.url}</a></div>`)
          .join("");
    } else {
      els.msSourcesList.innerHTML = "";
    }

    els.emptyState.classList.add("hidden");
    els.manuscript.classList.remove("hidden");
  }

  // ---------- History ----------
  function addToHistory(article) {
    const list = Storage.getHistory();
    list.unshift({
      title: article.title,
      type: article.type,
      date: article.date,
      content: article.content,
      wordCount: article.wordCount,
      readingTimeMinutes: article.readingTimeMinutes,
      sources: article.sources,
    });
    Storage.saveHistory(list);
    renderHistory();
  }

  function renderHistory() {
    const list = Storage.getHistory();
    if (!list.length) {
      els.historyList.innerHTML = `<p class="muted-note">Nothing filed yet. Generated articles show up here.</p>`;
      return;
    }
    els.historyList.innerHTML = list
      .map(
        (item, idx) => `
      <div class="history-item" data-idx="${idx}">
        <div class="h-type">${item.type}</div>
        <div class="h-topic">${escapeHtml(item.title)}</div>
        <div class="h-date">${new Date(item.date).toLocaleDateString()} · ${item.wordCount} words</div>
      </div>`
      )
      .join("");

    els.historyList.querySelectorAll(".history-item").forEach((node) => {
      node.addEventListener("click", () => {
        const idx = Number(node.dataset.idx);
        const item = Storage.getHistory()[idx];
        if (!item) return;
        state.lastArticle = item;
        renderManuscript(item);
        closeDrawers();
      });
    });
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  // ---------- Downloads / Copy ----------
  async function downloadFile(format) {
    if (!state.lastArticle) return;
    const { title, content } = state.lastArticle;
    try {
      const res = await fetch(`/api/download/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.replace(/[^a-z0-9_\- ]/gi, "_")}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Could not download file: " + err.message);
    }
  }

  function copyArticle() {
    if (!state.lastArticle) return;
    navigator.clipboard.writeText(state.lastArticle.content).then(() => {
      els.copyBtn.textContent = "Copied ✓";
      els.copyBtn.classList.add("success");
      setTimeout(() => {
        els.copyBtn.textContent = "Copy";
        els.copyBtn.classList.remove("success");
      }, 1500);
    });
  }

  // ---------- Drawers ----------
  function openDrawer(drawer) {
    drawer.classList.add("open");
    els.scrim.classList.add("show");
  }
  function closeDrawers() {
    els.historyDrawer.classList.remove("open");
    els.settingsDrawer.classList.remove("open");
    els.scrim.classList.remove("show");
  }

  // ---------- Theme ----------
  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    els.darkModeSwitch.checked = next === "dark";
    const s = Storage.getSettings();
    s.darkMode = next === "dark";
    Storage.saveSettings(s);
  }

  // ---------- Events ----------
  function bindEvents() {
    els.generateBtn.addEventListener("click", handleGenerate);
    els.topicInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleGenerate();
    });

    els.copyBtn.addEventListener("click", copyArticle);
    els.pdfBtn.addEventListener("click", () => downloadFile("pdf"));
    els.docxBtn.addEventListener("click", () => downloadFile("docx"));
    els.txtBtn.addEventListener("click", () => downloadFile("txt"));

    els.historyToggle.addEventListener("click", () => openDrawer(els.historyDrawer));
    els.closeHistory.addEventListener("click", closeDrawers);
    els.clearHistory.addEventListener("click", () => {
      localStorage.removeItem("wireline:history");
      renderHistory();
    });

    els.settingsToggle.addEventListener("click", () => openDrawer(els.settingsDrawer));
    els.closeSettings.addEventListener("click", closeDrawers);
    els.scrim.addEventListener("click", closeDrawers);

    els.themeToggle.addEventListener("click", toggleTheme);
    els.darkModeSwitch.addEventListener("change", (e) => {
      document.documentElement.setAttribute("data-theme", e.target.checked ? "dark" : "light");
      const s = Storage.getSettings();
      s.darkMode = e.target.checked;
      Storage.saveSettings(s);
    });

    els.defaultToneSelect.addEventListener("change", (e) => {
      els.toneSelect.value = e.target.value;
      const s = Storage.getSettings();
      s.tone = e.target.value;
      Storage.saveSettings(s);
    });
    els.defaultLengthSelect.addEventListener("change", (e) => {
      els.lengthSelect.value = e.target.value;
      const s = Storage.getSettings();
      s.length = e.target.value;
      Storage.saveSettings(s);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
