# Word Counting Tool

A small browser tool that counts words and characters, finds your most frequent keywords, and saves your text. Built with plain HTML, CSS and JavaScript.

---

## 🚀 Live Demo
[Try it now!](https://rafayethossain.github.io/word-counting-tool-ChatGPT/)

---

## ✨ Features
- **Real-time word, character, and character-without-space counts**
- **Top keywords**: See the five most frequent words (common stopwords excluded)
- **Calm, responsive UI**: Light and dark themes, clear focus states, reduced-motion support
- **Keypad sounds**: Optional synthesized keystroke feedback with a persistent on/off toggle; no audio files or network calls
- **Ambient animation**: An optional three.js point field that reacts gently as you type; the app works fully without it
- **File upload**: Analyze `.txt` files by button or drag and drop
- **Export**: Download your text as a `.txt` file
- **Accessibility**: Semantic HTML, visible focus, a live screen-reader summary, and inline status messages
- **SEO & Social**: Open Graph and Twitter card meta tags (an OG image is still to be supplied)

---

## 📝 How to Use
1. **Type or paste** your text into the main text area.
2. **Upload a file**: Click **Choose file**, or drop a `.txt` file onto the text box.
3. **Download**: Click **Download text** to save your text as a `.txt` file.
4. **Clear**: Click **Clear** to reset the text box and all counts.
5. **See results**: All counts and top keywords update instantly as you type or upload.
6. **Switch theme**: Use the moon/sun button in the header; your choice is remembered when storage is available.
7. **Set key sounds**: Use the speaker button in the header to turn keystroke feedback on or off. Sounds play only while you type in the text box.

---

## ✅ Verification
Run `node tools/verify.js` for dependency-free checks: element IDs, preserved counting formulas, sound guards, asset sync, JS syntax and WCAG AA contrast pairs in both themes. The three.js layer is optional; if the CDN or WebGL is unavailable, the counter still works.

---

## 💡 Contributing
Found a bug or have an idea? [Open an issue](https://github.com/rafayethossain/word-counting-tool-ChatGPT/issues) or submit a pull request!

---

## 📄 License
MIT License. No license file is included in this repository yet.

---

## 🙏 Credits
Developed by [ChatGPT: OpenAI](https://chat.openai.com/) and [Rafayet Hossain](https://rafayethossain.github.io/)
