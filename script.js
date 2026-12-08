// Word Counting Tool — interface behavior.
// Counting formulas, stopwords, debounce timing and all original element IDs
// are preserved from the previous build. See work-products/drafts/UI_UX_AUDIT_SCOPE_2026-12-08.md.

document.addEventListener("DOMContentLoaded", () => {
  const textArea = document.querySelector("#text-area");
  const wordCountEl = document.querySelector("#word-count");
  const charCountEl = document.querySelector("#character-count");
  const charCountNoSpaceEl = document.querySelector("#character-count-without-spaces");
  const topKeywordsList = document.querySelector("#top-keywords-list");
  const clearBtn = document.querySelector("#clear-btn");
  const fileUpload = document.getElementById("file-upload");
  const downloadBtn = document.getElementById("download-btn");
  const chooseBtn = document.querySelector("#choose-btn");
  const emptyMessage = document.querySelector("#empty-message");
  const statusMessage = document.querySelector("#status-message");
  const srSummary = document.querySelector("#sr-summary");
  const themeToggle = document.querySelector("#theme-toggle");
  const soundToggle = document.querySelector("#sound-toggle");
  const wordCountMode = document.querySelector("#word-count-mode");
  const compareMode = document.querySelector("#compare-mode");
  const toolWordCount = document.querySelector("#tool-word-count");
  const toolCompareText = document.querySelector("#tool-compare-text");
  const compareOriginal = document.querySelector("#compare-original");
  const compareChanged = document.querySelector("#compare-changed");
  const compareClearBtn = document.querySelector("#compare-clear-btn");
  const compareSummary = document.querySelector("#compare-summary");
  const diffOriginal = document.querySelector("#diff-original");
  const diffChanged = document.querySelector("#diff-changed");
  const sentenceCountEl = document.querySelector("#sentence-count");
  const uniqueWordCountEl = document.querySelector("#unique-word-count");
  const readingTimeEl = document.querySelector("#reading-time");

  // Counting logic — unchanged from the baseline.
  const countWords = (text) => {
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
  };
  const countCharacters = (text) => text.length;
  const countCharactersWithoutSpaces = (text) => text.replace(/\s/g, "").length;

  const stopwords = new Set(["the","and","a","to","of","in","is","it","for","on","with","as","at","by","an","be","this","that","from","or","are","was","but","not","have","has","had","they","you","we","he","she","his","her","their","our","my","your","so","if","can","will","just"]);
  const countTopKeywords = (text, topN = 5) => {
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const freq = {};
    words.forEach(word => {
      if (!stopwords.has(word)) freq[word] = (freq[word] || 0) + 1;
    });
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN);
  };

  // Sentence splitting is a simple heuristic: a run of . ! ? followed by space or end.
  const countSentences = (text) => text.trim().split(/[.!?]+(?:\s|$)/).filter(part => part.trim()).length;
  const countUniqueWords = (text) => new Set(text.toLowerCase().match(/\b\w+\b/g) || []).size;
  // Assumption: 200 words per minute. The UI states the rate next to the estimate.
  const readingTimeLabel = (words) => words === 0 ? "<1 min" : `${Math.max(1, Math.ceil(words / 200))} min`;

  // Debounce helper — one shared timer, as before.
  let debounceTimer;
  const debounce = (fn, delay = 120) => {
    return (...args) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => fn(...args), delay);
    };
  };

  // Keypad press effect: a short filtered noise click plus a low tonal body.
  // No audio asset or network request; one reused buffer and an 18 ms throttle.
  // Any WebAudio failure is ignored so typing never stops.
  const STORE_SOUND = "word-counting-tool.sound";
  let soundEnabled = true;
  let audioContext = null;
  let noiseBuffer = null;
  let lastSoundAt = 0;

  const ensureAudio = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
    if (!noiseBuffer) {
      const length = Math.floor(audioContext.sampleRate * 0.04);
      noiseBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) channel[i] = Math.random() * 2 - 1;
    }
    return true;
  };

  const playKeySound = (kind) => {
    if (!soundEnabled) return;
    const now = performance.now();
    if (now - lastSoundAt < 18) return;
    lastSoundAt = now;
    try {
      if (!ensureAudio()) return;
      const time = audioContext.currentTime;
      const isHeavy = kind === "heavy";

      const click = audioContext.createBufferSource();
      const band = audioContext.createBiquadFilter();
      const clickGain = audioContext.createGain();
      click.buffer = noiseBuffer;
      band.type = "bandpass";
      band.frequency.value = isHeavy ? 1600 : 2400;
      band.Q.value = 0.9;
      clickGain.gain.setValueAtTime(0.035, time);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);
      click.connect(band).connect(clickGain).connect(audioContext.destination);
      click.start(time);
      click.stop(time + 0.04);

      const body = audioContext.createOscillator();
      const bodyGain = audioContext.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(isHeavy ? 190 : 230, time);
      body.frequency.exponentialRampToValueAtTime(120, time + 0.045);
      bodyGain.gain.setValueAtTime(0.04, time);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
      body.connect(bodyGain).connect(audioContext.destination);
      body.start(time);
      body.stop(time + 0.055);
    } catch (error) {
      // Sound is optional; never interrupt typing.
    }
  };

  const setSound = (on) => {
    soundEnabled = on;
    const label = on ? "Key sounds on" : "Key sounds off";
    soundToggle.setAttribute("aria-pressed", String(on));
    soundToggle.setAttribute("aria-label", label);
    soundToggle.title = label;
    soundToggle.classList.toggle("is-on", on);
    try {
      localStorage.setItem(STORE_SOUND, on ? "on" : "off");
    } catch (error) {
      // Preference is session-only when storage is unavailable.
    }
  };

  textArea.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const isHeavy = event.key === " " || event.key === "Backspace" || event.key === "Delete" || event.key === "Enter";
    if (event.key.length === 1 || isHeavy) playKeySound(isHeavy ? "heavy" : "click");
  });

  // Inline status replaces blocking alerts; it stays visible until the next action.
  let statusTimer;
  const setStatus = (message, tone = "error") => {
    clearTimeout(statusTimer);
    statusMessage.textContent = message;
    statusMessage.dataset.tone = tone;
    statusMessage.hidden = !message;
    if (message && tone === "success") {
      statusTimer = setTimeout(() => {
        statusMessage.hidden = true;
      }, 4000);
    }
  };

  // Gentle number change feedback; CSS disables it under reduced motion.
  const animateCount = (el) => {
    el.classList.add("animated");
    setTimeout(() => el.classList.remove("animated"), 250);
  };

  const renderKeywords = (top) => {
    topKeywordsList.replaceChildren();
    if (!top.length) {
      const empty = document.createElement("span");
      empty.className = "keyword-empty";
      empty.textContent = "None";
      topKeywordsList.append(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    top.forEach(([word, freq]) => {
      const chip = document.createElement("span");
      chip.className = "keyword";
      chip.append(document.createTextNode(word));
      const count = document.createElement("span");
      count.className = "keyword-count";
      count.textContent = `×${freq}`;
      chip.append(count);
      fragment.append(chip);
    });
    topKeywordsList.append(fragment);
  };

  // Word-level comparison. The longest common subsequence is computed in the
  // browser; the 400-word cap keeps the O(n*m) table small and the UI responsive.
  const MAX_COMPARE_WORDS = 400;
  const makeDiff = (left, right) => {
    const n = left.length;
    const m = right.length;
    const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        table[i][j] = left[i] === right[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (left[i] === right[j]) {
        ops.push({ type: "equal", value: left[i] });
        i++;
        j++;
      } else if (table[i + 1][j] >= table[i][j + 1]) {
        ops.push({ type: "removed", value: left[i] });
        i++;
      } else {
        ops.push({ type: "added", value: right[j] });
        j++;
      }
    }
    while (i < n) ops.push({ type: "removed", value: left[i++] });
    while (j < m) ops.push({ type: "added", value: right[j++] });
    return ops;
  };

  const renderDiffSide = (container, ops, shownTypes) => {
    container.replaceChildren();
    const fragment = document.createDocumentFragment();
    ops.filter(op => shownTypes.includes(op.type)).forEach(op => {
      const span = document.createElement("span");
      span.className = op.type === "equal" ? "diff-equal" : `diff-${op.type}`;
      span.textContent = `${op.value} `;
      fragment.append(span);
    });
    container.append(fragment);
  };

  const updateComparison = () => {
    if (compareMode.hidden) return;
    const left = compareOriginal.value.trim().split(/\s+/).filter(Boolean);
    const right = compareChanged.value.trim().split(/\s+/).filter(Boolean);
    diffOriginal.replaceChildren();
    diffChanged.replaceChildren();
    if (!left.length && !right.length) {
      compareSummary.textContent = "Add text in both boxes to see what changed.";
      return;
    }
    if (left.length > MAX_COMPARE_WORDS || right.length > MAX_COMPARE_WORDS) {
      compareSummary.textContent = `Comparison is limited to ${MAX_COMPARE_WORDS} words on each side. Shorten the text to see the diff.`;
      return;
    }
    const ops = makeDiff(left, right);
    renderDiffSide(diffOriginal, ops, ["equal", "removed"]);
    renderDiffSide(diffChanged, ops, ["equal", "added"]);
    const added = ops.filter(op => op.type === "added").length;
    const removed = ops.filter(op => op.type === "removed").length;
    const common = ops.filter(op => op.type === "equal").length;
    const similarity = Math.round((common / Math.max(left.length, right.length)) * 100);
    compareSummary.textContent = `${added} added, ${removed} removed, ${common} unchanged, ${similarity}% similar.`;
  };

  let compareTimer;
  const scheduleCompare = () => {
    clearTimeout(compareTimer);
    compareTimer = setTimeout(updateComparison, 120);
  };

  const updateCounts = () => {
    const text = textArea.value;
    const prevWord = wordCountEl.textContent;
    const prevChar = charCountEl.textContent;
    const prevCharNoSpace = charCountNoSpaceEl.textContent;
    const newWord = countWords(text);
    const newChar = countCharacters(text);
    const newCharNoSpace = countCharactersWithoutSpaces(text);
    if (prevWord != newWord) animateCount(wordCountEl);
    if (prevChar != newChar) animateCount(charCountEl);
    if (prevCharNoSpace != newCharNoSpace) animateCount(charCountNoSpaceEl);
    wordCountEl.textContent = newWord;
    charCountEl.textContent = newChar;
    charCountNoSpaceEl.textContent = newCharNoSpace;
    sentenceCountEl.textContent = countSentences(text);
    uniqueWordCountEl.textContent = countUniqueWords(text);
    readingTimeEl.textContent = readingTimeLabel(newWord);

    renderKeywords(countTopKeywords(text));
    emptyMessage.hidden = Boolean(text.trim());
  };

  // A single concise announcement after the user pauses, not on every keystroke.
  let srTimer;
  const scheduleAnnouncement = () => {
    clearTimeout(srTimer);
    srTimer = setTimeout(() => {
      const text = textArea.value;
      const top = countTopKeywords(text).map(([word, freq]) => `${word} (${freq})`).join(", ");
      const words = countWords(text);
      srSummary.textContent = text.trim()
        ? `${words} words, ${countCharacters(text)} characters, ${countCharactersWithoutSpaces(text)} characters without spaces. ${countSentences(text)} sentences, ${countUniqueWords(text)} unique words. Reading time about ${readingTimeLabel(words)} at 200 words per minute. Top keywords: ${top || "none"}.`
        : "Text cleared. All counts are zero.";
    }, 700);
  };

  const handleInput = debounce(updateCounts, 100);
  textArea.addEventListener("input", () => {
    handleInput();
    scheduleAnnouncement();
    document.dispatchEvent(new CustomEvent("wordcount:input"));
  });

  clearBtn.addEventListener("click", () => {
    textArea.value = "";
    clearTimeout(debounceTimer);
    updateCounts();
    updateComparison();
    scheduleAnnouncement();
    textArea.focus();
  });

  const handleFile = (file) => {
    if (file && (file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt"))) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        textArea.value = evt.target.result;
        updateCounts();
        updateComparison();
        scheduleAnnouncement();
        setStatus(`${file.name} loaded.`, "success");
      };
      reader.onerror = () => {
        setStatus("Could not read that file. Please try again.");
      };
      reader.readAsText(file);
    } else {
      setStatus("Please choose a .txt file.");
    }
  };

  // A real button gives keyboard users Enter/Space without a custom key handler.
  chooseBtn.addEventListener("click", () => fileUpload.click());

  fileUpload.addEventListener("change", (e) => {
    handleFile(e.target.files[0]);
    e.target.value = null; // Reset input for re-upload.
  });

  // Drag and drop is an additional way to supply the same .txt file.
  ["dragenter", "dragover"].forEach((type) => {
    textArea.addEventListener(type, (e) => {
      e.preventDefault();
      textArea.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((type) => {
    textArea.addEventListener(type, () => textArea.classList.remove("is-dragover"));
  });
  textArea.addEventListener("drop", (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer && e.dataTransfer.files[0]);
  });

  downloadBtn.addEventListener("click", () => {
    const text = textArea.value;
    if (!text.trim()) {
      setStatus("Nothing to download. Enter some text first.");
      return;
    }
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "word-count-text.txt";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 0);
    setStatus("Text downloaded.", "success");
  });

  // Theme preference, guarded so storage-denied previews still work.
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    document.dispatchEvent(new CustomEvent("wordcount:theme", { detail: { theme } }));
  };
  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem("wc-theme");
  } catch (error) {
    storedTheme = null;
  }
  applyTheme(storedTheme === "light" || storedTheme === "dark" ? storedTheme : (prefersDark.matches ? "dark" : "light"));

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("wc-theme", next);
    } catch (error) {
      // Preference is session-only when storage is unavailable.
    }
  });

  let storedSound = null;
  try {
    storedSound = localStorage.getItem(STORE_SOUND);
  } catch (error) {
    storedSound = null;
  }
  setSound(storedSound !== "off");
  soundToggle.addEventListener("click", () => setSound(!soundEnabled));

  const setTool = (tool) => {
    const isWordCount = tool === "word-count";
    wordCountMode.hidden = !isWordCount;
    compareMode.hidden = isWordCount;
    toolWordCount.setAttribute("aria-pressed", String(isWordCount));
    toolWordCount.classList.toggle("is-selected", isWordCount);
    toolCompareText.setAttribute("aria-pressed", String(!isWordCount));
    toolCompareText.classList.toggle("is-selected", !isWordCount);
  };

  toolWordCount.addEventListener("click", () => setTool("word-count"));
  toolCompareText.addEventListener("click", () => setTool("compare-text"));

  compareOriginal.addEventListener("input", () => {
    scheduleCompare();
    document.dispatchEvent(new CustomEvent("wordcount:input"));
  });

  compareChanged.addEventListener("input", () => {
    scheduleCompare();
    document.dispatchEvent(new CustomEvent("wordcount:input"));
  });

  compareClearBtn.addEventListener("click", () => {
    compareOriginal.value = "";
    compareChanged.value = "";
    clearTimeout(compareTimer);
    updateComparison();
    compareOriginal.focus();
  });

  setTool("word-count");

  updateCounts();
});
