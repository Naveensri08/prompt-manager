// Core API Client
const api = {
    headers: () => ({
        'Content-Type': 'application/json',
        'X-API-Key': localStorage.getItem('apiKey') || 'your_super_secret_api_key_here' // fallback for dev
    }),

    async get(path) {
        const res = await fetch(path, { headers: this.headers() });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },

    async post(path, data) {
        const res = await fetch(path, {
            method: 'POST',
            headers: this.headers(),
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },

    async put(path, data) {
        const res = await fetch(path, {
            method: 'PUT',
            headers: this.headers(),
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },

    async delete(path) {
        const res = await fetch(path, {
            method: 'DELETE',
            headers: this.headers()
        });
        if (!res.ok && res.status !== 204) throw new Error(await res.text());
        return true;
    },

    async patch(path, data) {
        const res = await fetch(path, {
            method: 'PATCH',
            headers: this.headers(),
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    }
};

// Utilities
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <span style="cursor:pointer" onclick="this.parentElement.remove()">✕</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function loadPartials() {
    const els = {
        'navbar-placeholder': '/partials/navbar.html',
        'toast-placeholder': '/partials/toast.html',
        'card-placeholder': '/partials/card.html'
    };

    for (const [id, url] of Object.entries(els)) {
        const el = document.getElementById(id);
        if (el) {
            try {
                const res = await fetch(url);
                if (res.ok) {
                    el.outerHTML = await res.text();
                }
            } catch (e) {
                console.error(`Failed to load partial ${url}`, e);
            }
        }
    }
}

// Index Page Logic
let categories = [];
let currentCategory = '';

async function loadCategories() {
    try {
        categories = await api.get('/api/categories');

        // Render pills on index
        const pillsContainer = document.getElementById('categories-pills');
        if (pillsContainer) {
            let html = `<span class="pill ${currentCategory === '' ? 'active' : ''}" style="background-color: var(--bg-hover); cursor: pointer;" onclick="filterCategory('')">All</span>`;

            categories.forEach(c => {
                html += `<span class="pill" style="background-color: ${escapeHtml(c.color)}20; color: ${escapeHtml(c.color)}; border: 1px solid ${escapeHtml(c.color)}; cursor: pointer; margin-left: 0.5rem;" onclick="filterCategory('${c.id}')">${escapeHtml(c.name)} (${c.prompt_count})</span>`;
            });
            pillsContainer.innerHTML = html;
        }

        // Render list in modal
        const listContainer = document.getElementById('categoriesList');
        if (listContainer) {
            listContainer.innerHTML = categories.map(c => `
                <div class="flex justify-between items-center" style="background: var(--bg-hover); border-radius: 0.5rem; padding: 0.75rem 1rem; margin-bottom: 0.5rem;">
                    <div class="flex items-center gap-2">
                        <div style="width: 14px; height: 14px; border-radius: 50%; background-color: ${c.color}; box-shadow: 0 0 8px ${c.color}60;"></div>
                        <span style="font-weight: 500;">${escapeHtml(c.name)}</span>
                    </div>
                    <button class="btn btn-danger" style="padding: 0.4rem; display: flex; align-items: center; justify-content: center; background-color: transparent; border: 1px solid var(--danger); color: var(--danger);" title="Delete" onclick="deleteCategory('${c.id}')">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                </div>
            `).join('');
        }

        // Render select in editor
        const select = document.getElementById('categoryId');
        if (select) {
            const currentVal = select.value;
            select.innerHTML = '<option value="">No Category</option>' + categories.map(c =>
                `<option value="${c.id}">${escapeHtml(c.name)}</option>`
            ).join('');
            select.value = currentVal;
        }
    } catch (err) {
        showToast('Failed to load categories', 'error');
    }
}

async function loadPrompts() {
    const grid = document.getElementById('card-container');
    if (!grid) return;

    const isContext = document.getElementById('typeToggle').checked;
    const type = isContext ? 'context' : 'prompt';
    document.getElementById('typeLabel').textContent = isContext ? 'Contexts' : 'Prompts';

    const sort = document.getElementById('sortSelect').value;

    try {
        let url = `/api/prompts?type=${type}&sort=${sort}`;
        if (currentCategory) url += `&category=${currentCategory}`;

        const prompts = await api.get(url);

        const template = document.getElementById('card-template');
        grid.innerHTML = '';

        prompts.forEach(p => {
            const clone = template.content.cloneNode(true);
            const card = clone.querySelector('.card');
            card.dataset.id = p.id;

            clone.querySelector('.title-text').textContent = p.title + (p.is_favourite ? ' ⭐' : '');

            const pill = clone.querySelector('.type-pill');
            pill.textContent = p.format.toUpperCase();
            pill.style.backgroundColor = p.format === 'md' ? 'var(--accent)' : 'var(--success)';

            clone.querySelector('.body-text').textContent = p.body;
            
            const copyBtn = clone.querySelector('.copy-btn');
            if (copyBtn) {
                copyBtn.onclick = (e) => {
                    e.stopPropagation();
                    copyTextToClipboard(p.body, p.id);
                    
                    const originalHTML = copyBtn.innerHTML;
                    copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                    copyBtn.classList.add('success-bump');
                    setTimeout(() => {
                        copyBtn.innerHTML = originalHTML;
                        copyBtn.classList.remove('success-bump');
                    }, 2000);
                };
            }
            
            const editBtn = clone.querySelector('.edit-btn');
            if (editBtn) {
                editBtn.onclick = (e) => {
                    e.stopPropagation();
                    if (typeof openEditorModal === 'function') openEditorModal(p.id);
                };
            }
            
            card.ondblclick = async (e) => {
                if (!confirm('Delete this prompt? This cannot be undone.')) return;
                try {
                    await api.delete(`/api/prompts/${p.id}`);
                    showToast('Prompt deleted');
                    loadPrompts();
                } catch (err) {
                    showToast('Failed to delete prompt', 'error');
                }
            };
            
            const meta = clone.querySelector('.card-meta');
            clone.querySelector('.category-name').textContent = p.category_name || 'Uncategorized';
            clone.querySelector('.usage-count').textContent = `${p.usage_count} uses`;

            grid.appendChild(clone);
        });

        if (prompts.length === 0) {
            grid.innerHTML = '<p class="text-secondary">No items found.</p>';
        }
    } catch (err) {
        showToast('Failed to load prompts', 'error');
    }
}

function filterCategory(id) {
    currentCategory = id;
    loadCategories(); // refresh active state
    loadPrompts();
}

// Categories Modal
function openCategoriesModal() { document.getElementById('categoriesModal').classList.add('active'); }
function closeCategoriesModal() { document.getElementById('categoriesModal').classList.remove('active'); }

// Settings Modal
function openSettingsModal() { 
    document.getElementById('settingsModal').classList.add('active'); 
}
function closeSettingsModal() { 
    document.getElementById('settingsModal').classList.remove('active');
    document.getElementById('resetConfirmInput').value = '';
}

async function resetData() {
    const input = document.getElementById('resetConfirmInput').value;
    if (input !== 'RESET') {
        showToast('Please type RESET in all caps to confirm', 'error');
        return;
    }

    if (!confirm('Are you absolutely sure? All your data will be permanently deleted.')) return;

    try {
        await api.delete('/api/reset');
        showToast('All data has been wiped');
        closeSettingsModal();
        loadCategories();
        loadPrompts();
    } catch (err) {
        showToast('Reset failed', 'error');
    }
}

async function createCategory() {
    const name = document.getElementById('newCategoryName').value;
    const color = document.getElementById('newCategoryColor').value;
    if (!name) return;

    try {
        await api.post('/api/categories', { name, color });
        document.getElementById('newCategoryName').value = '';
        showToast('Category created');
        loadCategories();
    } catch (err) {
        showToast('Failed to create category', 'error');
    }
}

async function deleteCategory(id) {
    if (!confirm('Delete this category? Prompts will be uncategorized.')) return;
    try {
        await api.delete(`/api/categories/${id}`);
        showToast('Category deleted');
        loadCategories();
        loadPrompts();
    } catch (err) {
        showToast('Failed to delete category', 'error');
    }
}

async function exportData() {
    try {
        const data = await api.get('/api/export');
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `prompt-manager-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Export successful');
    } catch (err) {
        showToast('Export failed', 'error');
    }
}

async function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const data = JSON.parse(text);

        await api.post('/api/import', data);
        showToast('Import successful! Refreshing...');
        setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
        console.error(err);
        showToast('Import failed. Invalid file.', 'error');
    } finally {
        event.target.value = ''; // Reset input
    }
}

function setViewMode(mode) {
    localStorage.setItem('viewMode', mode);
    
    const container = document.getElementById('card-container');
    if (container) {
        container.className = mode === 'grid' ? 'card-grid' : 'card-list';
    }
    
    const btnList = document.getElementById('btnListView');
    const btnGrid = document.getElementById('btnGridView');
    if (btnList && btnGrid) {
        btnList.classList.toggle('active', mode === 'list');
        btnGrid.classList.toggle('active', mode === 'grid');
    }
}

// Global Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    // CMD/CTRL + K to focus search
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            e.preventDefault();
            searchInput.focus();
        }
    }
    
    // ESC to clear search or close modals
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
            activeModal.classList.remove('active');
        } else {
            const searchInput = document.getElementById('searchInput');
            if (searchInput && document.activeElement === searchInput) {
                searchInput.value = '';
                searchInput.blur();
                if (typeof loadPrompts === 'function') loadPrompts();
            }
        }
    }
});
