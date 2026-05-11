let searchTimeout;

function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(performSearch, 300);
}

async function performSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (!query) {
        loadPrompts();
        return;
    }

    const grid = document.getElementById('card-container');
    if (!grid) return;

    try {
        const results = await api.get(`/api/search?q=${encodeURIComponent(query)}`);

        grid.innerHTML = '';
        if (results.length === 0) {
            grid.innerHTML = '<p class="text-secondary">No results found.</p>';
            return;
        }

        results.forEach(r => {
            const card = document.createElement('div');
            card.className = 'card';
            card.onclick = () => viewPrompt(r.id);
            card.innerHTML = `
                <div class="card-title">
                    <span class="title-text">${escapeHtml(r.title)}</span>
                    <div style="display: flex; align-items: center; flex-shrink: 0;">
                        <span class="type-pill pill" style="background-color: var(--accent); height: 26px; box-sizing: border-box;">${escapeHtml(r.type)}</span>
                        <button class="btn btn-secondary action-btn edit-btn" title="Edit">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn btn-secondary action-btn copy-btn" title="Copy">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                    </div>
                </div>
                <div class="card-body body-text" style="-webkit-line-clamp: unset;">
                    ${r.snippet}
                </div>
            `;
            
            card.ondblclick = async (e) => {
                if (!confirm('Delete this prompt? This cannot be undone.')) return;
                try {
                    await api.delete(`/api/prompts/${r.id}`);
                    showToast('Prompt deleted');
                    if (typeof loadPrompts === 'function') loadPrompts();
                    debounceSearch();
                } catch (err) {
                    showToast('Failed to delete prompt', 'error');
                }
            };
            
            const editBtn = card.querySelector('.edit-btn');
            if (editBtn) {
                editBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (typeof openEditorModal === 'function') openEditorModal(r.id);
                };
            }
            
            const copyBtn = card.querySelector('.copy-btn');
            if (copyBtn) {
                copyBtn.onclick = (e) => {
                    e.stopPropagation();
                    copyTextToClipboard(r.body, r.id);
                    
                    const originalHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                    copyBtn.classList.add('success-bump');
                    setTimeout(() => {
                        copyBtn.innerHTML = originalHTML;
                        copyBtn.classList.remove('success-bump');
                    }, 2000);
                };
            }
            
            grid.appendChild(card);
        });
    } catch (err) {
        console.error(err);
    }
}
