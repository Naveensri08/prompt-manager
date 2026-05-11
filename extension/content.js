chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'injectText') {
        const injected = injectTextIntoPage(request.text);
        sendResponse({ success: injected });
    }
});

function injectTextIntoPage(text) {
    // 1. Try focused element if it's an input/textarea/contenteditable
    let target = document.activeElement;
    
    if (!isInput(target)) {
        // 2. Try to find common LLM selectors
        target = findLLMInput();
    }

    if (target) {
        if (target.isContentEditable) {
            insertAtCursorContentEditable(target, text);
        } else {
            insertAtCursorInput(target, text);
        }
        
        // Trigger input events so the UI updates (e.g. "Send" button enables)
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        
        return true;
    }

    return false;
}

function isInput(el) {
    if (!el) return false;
    const name = el.tagName.toLowerCase();
    return name === 'textarea' || name === 'input' || el.isContentEditable;
}

function findLLMInput() {
    // ChatGPT
    const chatgpt = document.querySelector('#prompt-textarea');
    if (chatgpt) return chatgpt;

    // Claude
    const claude = document.querySelector('div[contenteditable="true"][aria-label*="Claude"], div[contenteditable="true"]');
    if (claude) return claude;

    // Gemini
    const gemini = document.querySelector('.ql-editor[contenteditable="true"], textarea[aria-label*="Gemini"], div[aria-label*="Gemini"][contenteditable="true"]');
    if (gemini) return gemini;

    // Meta AI
    const meta = document.querySelector('div[contenteditable="true"][aria-label*="Message"], div[role="textbox"][aria-label*="Meta"], div[placeholder*="Meta"], div[aria-placeholder*="Meta"]');
    if (meta && (window.location.host.includes('meta.ai') || window.location.host.includes('meta.com'))) return meta;

    // Perplexity
    const perplexity = document.querySelector('textarea[placeholder*="Ask"], textarea[placeholder*="anything"]');
    if (perplexity) return perplexity;

    // Generic fallback: find the largest contenteditable or textarea
    const elements = Array.from(document.querySelectorAll('textarea, div[contenteditable="true"]'));
    return elements.sort((a, b) => b.offsetHeight * b.offsetWidth - a.offsetHeight * a.offsetWidth)[0];
}

function insertAtCursorInput(input, text) {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const val = input.value;
    input.value = val.slice(0, start) + text + val.slice(end);
    input.selectionStart = input.selectionEnd = start + text.length;
}

function insertAtCursorContentEditable(el, text) {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const textNode = document.createTextNode(text);
        range.insertNode(textNode);
        
        // Move cursor to end of inserted text
        range.setStartAfter(textNode);
        range.setEndAfter(textNode);
        selection.removeAllRanges();
        selection.addRange(range);
    } else {
        el.textContent += text;
    }
}
