const { JSDOM } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync('views/index.html', 'utf-8');

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost:3000' });
const window = dom.window;
const document = window.document;

// Mock dependencies
window.showToast = console.log;
window.api = { post: async (url, payload) => console.log('POST', url, payload) };
window.loadCategories = () => {};
window.loadPrompts = () => console.log('loadPrompts called');
window.escapeHtml = (s) => s;

// Load editor.js
const editorJs = fs.readFileSync('public/js/editor.js', 'utf-8');
window.eval(editorJs);

try {
  window.openEditorModal();
  console.log('Modal opened:', document.getElementById('editorModal').classList.contains('active'));
  document.getElementById('title').value = 'Test Prompt';
  document.getElementById('body').value = 'Test Body';
  
  // Create fake event
  const event = new window.Event('submit');
  event.preventDefault = () => console.log('prevent default called');
  
  window.saveItem(event).then(() => {
    console.log('Modal closed:', !document.getElementById('editorModal').classList.contains('active'));
  });
} catch (e) {
  console.error(e);
}
