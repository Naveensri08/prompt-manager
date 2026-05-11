let allPrompts = [];
let allCategories = [];
let selectedCategoryId = 'all';

document.addEventListener('DOMContentLoaded', async () => {
    const listElement = document.getElementById('prompts-list');
    const searchInput = document.getElementById('search');
    const sortSelect = document.getElementById('sort');
    const settingsBtn = document.getElementById('open-settings');

    settingsBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });

    searchInput.addEventListener('input', () => {
        renderPrompts();
    });

    sortSelect.addEventListener('change', () => {
        renderPrompts();
    });

    try {
        const settings = await getSettings();
        if (!settings.apiUrl) {
            listElement.innerHTML = '<div class="error">Please configure the API URL in settings.</div>';
            return;
        }

        const headers = { 'X-API-Key': settings.apiKey || '' };

        // Fetch Prompts and Categories in parallel
        const [promptsRes, catsRes] = await Promise.all([
            fetch(`${settings.apiUrl}/api/prompts`, { headers }),
            fetch(`${settings.apiUrl}/api/categories`, { headers })
        ]);

        if (!promptsRes.ok || !catsRes.ok) {
            throw new Error(`Failed to fetch data`);
        }

        allPrompts = await promptsRes.json();
        allCategories = await catsRes.json();
        
        renderCategories();
        renderPrompts();
    } catch (error) {
        listElement.innerHTML = `<div class="error">Error: ${error.message}<br><small>Make sure the backend is running and CORS is enabled.</small></div>`;
    }
});

function renderCategories() {
    const container = document.getElementById('categories-list');
    container.innerHTML = '<div class="category-chip active" data-id="all">All</div>';
    
    allCategories.forEach(cat => {
        const chip = document.createElement('div');
        chip.className = 'category-chip';
        chip.textContent = cat.name;
        chip.dataset.id = cat.id;
        chip.addEventListener('click', () => {
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            selectedCategoryId = cat.id;
            renderPrompts();
        });
        container.appendChild(chip);
    });

    // Special listener for 'All'
    container.querySelector('[data-id="all"]').addEventListener('click', function() {
        document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        selectedCategoryId = 'all';
        renderPrompts();
    });
}

function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get({
            apiUrl: 'http://localhost:3000',
            apiKey: ''
        }, resolve);
    });
}

function renderPrompts() {
    const listElement = document.getElementById('prompts-list');
    const filter = document.getElementById('search').value.toLowerCase();
    const sortBy = document.getElementById('sort').value;

    let filtered = allPrompts.filter(p => {
        const matchesSearch = p.title.toLowerCase().includes(filter) || 
                             p.body.toLowerCase().includes(filter);
        const matchesCategory = selectedCategoryId === 'all' || p.category_id == selectedCategoryId;
        return matchesSearch && matchesCategory;
    });

    // Apply Sorting
    filtered.sort((a, b) => {
        if (sortBy === 'alpha') {
            return a.title.localeCompare(b.title);
        } else if (sortBy === 'usage') {
            return (b.usage_count || 0) - (a.usage_count || 0);
        } else {
            // Newest (by ID or updated_at)
            return b.id - a.id;
        }
    });

    if (filtered.length === 0) {
        listElement.innerHTML = '<div class="no-results">No prompts found.</div>';
        return;
    }

    listElement.innerHTML = '';
    filtered.forEach(prompt => {
        const item = document.createElement('div');
        item.className = 'prompt-item';
        item.innerHTML = `
            <div class="prompt-title">${escapeHtml(prompt.title)}</div>
            <div class="prompt-preview">${escapeHtml(prompt.body)}</div>
            ${prompt.category_name ? `<div class="category-badge">${escapeHtml(prompt.category_name)}</div>` : ''}
        `;
        item.addEventListener('click', () => injectPrompt(prompt.body));
        listElement.appendChild(item);
    });
}

async function injectPrompt(content) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) return;

    // Send message to content script
    chrome.tabs.sendMessage(tab.id, { action: 'injectText', text: content }, (response) => {
        if (chrome.runtime.lastError) {
            // Content script not loaded (e.g. on a non-LLM page)
            alert('Could not inject. Please refresh the page (F5) and try again. \n\nNote: The extension only works on supported sites like ChatGPT, Claude, Gemini, and Meta AI.');
        } else {
            window.close(); // Close popup after injection
        }
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
