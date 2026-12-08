# Word Counting Tool

A modern, aesthetic, and user-friendly web application to count words, characters, and analyze text in real time. Built with HTML5, CSS3, and modern JavaScript.

---

## 🚀 Live Demo
[Try it now!](https://rafayethossain.github.io/word-counting-tool-ChatGPT/)

---

## ✨ Features
- **Real-time word, character, and character-without-space counts**
- **Top keywords**: See the most frequent words (excluding common stopwords)
- **Calm, responsive UI**: Light and dark themes, clear focus states, reduced-motion support
- **Keypad sounds**: Optional synthesized keystroke feedback with a persistent on/off toggle; no audio files or network calls
- **Ambient animation**: An optional three.js point field that reacts gently as you type; the app works fully without it
- **File upload**: Analyze `.txt` files by button or drag and drop
- **Export**: Download your text as a `.txt` file
- **Accessibility**: Semantic HTML, visible focus, a live screen-reader summary, and inline status messages
- **SEO & Social**: Open Graph and Twitter meta tags for better sharing

---

## 📝 How to Use
1. **Type or paste** your text into the main text area.
2. **Upload a file**: Click the file upload button to analyze a `.txt` file.
3. **Download**: Click the download button to save your text as a `.txt` file.
4. **Clear**: Use the clear button to reset the text area and all counts.
5. **See results**: All counts and top keywords update instantly as you type or upload.
6. **Switch theme**: Use the moon/sun button in the header; your choice is remembered when storage is available.
7. **Set key sounds**: Use the speaker button in the header to turn keystroke feedback on or off. Sounds play only while you type in the text box.

---

## ✅ Verification
Run `node tools/verify.js` for dependency-free checks: element IDs, preserved counting formulas, sound guards, asset sync, JS syntax and WCAG AA contrast pairs in both themes. The three.js layer is optional; if the CDN or WebGL is unavailable, the counter still works. The release review and handover are in `work-products/drafts/`.

---

## 💡 Contributing
Found a bug or have an idea? [Open an issue](https://github.com/rafayethossain/word-counting-tool-ChatGPT/issues) or submit a pull request!

---

## 📄 License
MIT License. See [LICENSE](LICENSE) for details.

---

## 🙏 Credits
Developed by [ChatGPT: OpenAI](https://chat.openai.com/) and [Rafayet Hossain](https://rafayethossain.github.io/)
