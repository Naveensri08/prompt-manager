# Prompt Manager Companion (Web Extension)

A powerful web extension for Chrome and Edge that integrates with your **Prompt Manager** to inject saved prompts directly into LLM chat interfaces (ChatGPT, Claude, Gemini, etc.).

## 🚀 Features

- **Direct Injection**: Stop copying and pasting. Click any prompt in the extension to automatically fill the text area on your favorite LLM site.
- **Smart Search**: Quickly find the right prompt by title or content.
- **Category Filtering**: Browse prompts by category with a dedicated filter bar.
- **Sorting Options**: Sort your prompts by Newest, Alphabetical (A-Z), or Most Used.
- **Real-time Sync**: The extension fetches data directly from your Prompt Manager instance.
- **Premium UI**: A sleek, dark-mode-ready interface designed to match the main application.

## 🛠 Installation

1. Open your browser and navigate to the extensions management page:
   - **Chrome**: `chrome://extensions`
   - **Edge**: `edge://extensions`
2. Enable **Developer mode** (usually a toggle in the top right).
3. Click **Load unpacked**.
4. Navigate to your `prompt-manager` project folder and select the **`extension`** directory.
5. Click **Open** or **Select Folder**.

## ⚙️ Configuration

Before using the extension, you need to link it to your Prompt Manager backend:

1. Click the **Prompt Manager icon** in your browser toolbar (Pin it for easy access!).
2. Click the **Gear icon ⚙️** in the top right of the popup.
3. Enter your **Backend URL** (e.g., `http://localhost:3000`).
4. Enter your **API Key** (found in your `.env` file).
5. Click **Save Settings**.

## 📝 Usage

1. Open an LLM site like [ChatGPT](https://chatgpt.com), [Claude](https://claude.ai), or [Gemini](https://gemini.google.com).
2. Open the extension popup.
3. Select a category or search for a prompt.
4. Click on the prompt card.
5. Watch the text appear in the chat box!

## 🧪 Development & Troubleshooting

### How changes are reflected:
- **UI Changes**: Close and reopen the popup to see HTML/CSS/JS updates.
- **Manifest/Logic Changes**: Reload the extension from the `chrome://extensions` page.
- **Injection Issues**: If text isn't injecting, ensure you have refreshed the LLM page after loading/reloading the extension.

### Supported Sites:
- ChatGPT (chatgpt.com)
- Claude (claude.ai)
- Gemini (gemini.google.com)
- Generic fallbacks for most `textarea` and `contenteditable` fields.

---
Built with ❤️ for productivity.
