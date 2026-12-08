# Word Counting Tool

A small browser toolkit with two tools: a word counter (word and character counts, top keywords, detail metrics) and a text comparison (word-level diff between two versions). Choose a tool at the top; the word counter is the default. Built with plain HTML, CSS and JavaScript.

---

## 🚀 Live Demo
[Try it now!](https://rafayethossain.github.io/word-counting-tool-ChatGPT/)

---

## ✨ Features
- **Real-time word, character, and character-without-space counts**
- **Top keywords**: See the five most frequent words (common stopwords excluded)
- **Detail metrics**: Sentences, unique words, and a reading-time estimate (at 200 words per minute)
- **Compare text**: A separate tool mode (top selector) with two text boxes and a live word-level diff (add/remove with a non-color cue), capped at 400 words per side
- **Calm, responsive UI**: Light and dark themes, clear focus states, reduced-motion support
- **Keypad sounds**: Optional synthesized keystroke feedback with a persistent on/off toggle; no audio files or network calls
- **Ambient animation**: An optional three.js point field that reacts gently as you type; the app works fully without it
- **File upload (Word count)**: Analyze `.txt` files by button or drag and drop
- **Export (Word count)**: Download your text as a `.txt` file
- **Accessibility**: Semantic HTML, visible focus, a live screen-reader summary, and inline status messages
- **SEO & Social**: Open Graph and Twitter card meta tags (an OG image is still to be supplied)

---

## 📝 How to Use
1. **Choose the tool**: The app opens on **Word count** by default. Click **Word count** or **Compare text** in the selector at the top to switch modes. Your text and the comparison stay in the page when you switch back and forth.
2. **Word count — type or paste** your text into the main text area. Counts, top keywords and detail metrics update as you type.
3. **Word count — upload a file**: Click **Choose file**, or drop a `.txt` file onto the text box.
4. **Word count — download**: Click **Download text** to save your text as a `.txt` file.
5. **Word count — clear**: Click **Clear** to reset the text box and all counts.
6. **Compare text**: Paste an original version in the left box and a changed version in the right box. Additions (underlined) and removals (struck through) are highlighted live, with a summary of how many words were added, removed and unchanged. Comparison is limited to 400 words on each side. Click **Clear comparison** to reset both boxes. Only your own text is used; nothing is uploaded.
7. **Switch theme**: Use the moon/sun button in the header; your choice is remembered when storage is available.
8. **Set key sounds**: Use the speaker button in the header to turn keystroke feedback on or off. Sounds play only while you type in the word count text box.

---

## ✅ Verification
Run `node tools/verify.js` for dependency-free checks: element IDs, tool selector behavior, preserved counting formulas, sound and comparison guards, asset sync, JS syntax and WCAG AA contrast pairs in both themes. The three.js layer is optional; if the CDN or WebGL is unavailable, both tools still work.

---

## 💡 Contributing
Found a bug or have an idea? [Open an issue](https://github.com/rafayethossain/word-counting-tool-ChatGPT/issues) or submit a pull request!

---

## 📄 License
MIT License. No license file is included in this repository yet.

---

## 🙏 Credits
Developed by [ChatGPT: OpenAI](https://chat.openai.com/) and [Rafayet Hossain](https://rafayethossain.github.io/)
