const urlParams = new URLSearchParams(window.location.search);
const promptId = urlParams.get('id');

let currentPromptType = 'prompt';
let activeEditId = null;

async function openEditorModal(id = null) {
    if (id && typeof id !== 'number' && typeof id !== 'string') id = null;
    activeEditId = id;
    const modal = document.getElementById('editorModal');
    const pageTitle = document.getElementById('pageTitle');
    
    setupDropZone();
    
    if (id) {
        pageTitle.textContent = 'Edit Item';
        try {
            const prompt = await api.get(`/api/prompts/${id}`);
            document.getElementById('title').value = prompt.title;
            document.getElementById('categoryId').value = prompt.category_id || '';
            document.getElementById('format').value = prompt.format;
            document.getElementById('tags').value = (prompt.tags || []).join(', ');
            document.getElementById('body').value = prompt.body;
            document.getElementById('label').value = ''; // Reset version label for the new edit
            setType(prompt.type);
            handleBodyInput();
        } catch (err) {
            showToast('Failed to load prompt', 'error');
            return;
        }
    } else {
        pageTitle.textContent = 'Create New';
        document.getElementById('title').value = '';
        document.getElementById('body').value = '';
        document.getElementById('tags').value = '';
        document.getElementById('label').value = '';
        setType('prompt');
        handleBodyInput();
    }
    
    modal.classList.add('active');
    if (typeof categories !== 'undefined' && categories.length === 0) loadCategories();
}

function closeEditorModal() {
    document.getElementById('editorModal').classList.remove('active');
}

async function initEditor() {
    await loadCategories();
    
    setupDropZone();

    if (promptId) {
        document.getElementById('pageTitle').textContent = 'Edit Item';
        try {
            const prompt = await api.get(`/api/prompts/${promptId}`);
            document.getElementById('title').value = prompt.title;
            document.getElementById('categoryId').value = prompt.category_id || '';
            document.getElementById('format').value = prompt.format;
            document.getElementById('tags').value = (prompt.tags || []).join(', ');
            document.getElementById('body').value = prompt.body;
            setType(prompt.type);
            handleBodyInput();
        } catch (err) {
            showToast('Failed to load prompt', 'error');
        }
    } else {
        setType('prompt');
    }
}

function setupDropZone() {
    const dropZone = document.getElementById('dropZone');
    const bodyTextarea = document.getElementById('body');
    
    if (dropZone && !dropZone.dataset.initialized) {
        dropZone.dataset.initialized = 'true';
        dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.style.borderColor = 'var(--accent)'; });
        dropZone.addEventListener('dragleave', e => { e.preventDefault(); dropZone.style.borderColor = 'var(--border)'; });
        dropZone.addEventListener('drop', e => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--border)';
            const file = e.dataTransfer.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                bodyTextarea.value = e.target.result;
                handleBodyInput();
                
                const formatSelect = document.getElementById('format');
                if (formatSelect) {
                    formatSelect.value = file.name.endsWith('.md') ? 'md' : 'txt';
                }
            };
            reader.readAsText(file);
        });
    }
}

function setType(type) {
    currentPromptType = type;
    const isPrompt = type === 'prompt';
    
    document.getElementById('btnTypePrompt').className = isPrompt ? 'btn btn-primary' : 'btn btn-secondary';
    document.getElementById('btnTypeContext').className = !isPrompt ? 'btn btn-primary' : 'btn btn-secondary';
    
    const dropZone = document.getElementById('dropZone');
    const tagsGroup = document.getElementById('tagsGroup');
    
    if (isPrompt) {
        if(dropZone) dropZone.classList.add('hidden');
        if(tagsGroup) tagsGroup.classList.remove('hidden');
    } else {
        if(dropZone) dropZone.classList.remove('hidden');
        if(tagsGroup) tagsGroup.classList.add('hidden');
    }
}

function handleBodyInput() {
    const text = document.getElementById('body').value;
    document.getElementById('charCount').textContent = `${text.length} chars`;
    
    if (currentPromptType === 'prompt') {
        const vars = [...new Set([...text.matchAll(/{{([^}]+)}}/g)].map(m => m[1]))];
        const preview = document.getElementById('variablesPreview');
        const list = document.getElementById('varsList');
        
        if (vars.length > 0) {
            preview.classList.remove('hidden');
            list.innerHTML = vars.map(v => `<span class="var-chip">${escapeHtml(v)}</span>`).join('');
        } else {
            preview.classList.add('hidden');
        }
    }
}

async function saveItem(e) {
    e.preventDefault();
    
    const payload = {
        title: document.getElementById('title').value,
        body: document.getElementById('body').value,
        type: currentPromptType,
        format: document.getElementById('format').value,
        category_id: parseInt(document.getElementById('categoryId').value) || null,
        label: document.getElementById('label').value
    };

    if (currentPromptType === 'prompt') {
        const tagsStr = document.getElementById('tags').value;
        payload.tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];
    }

    try {
        const idToSave = activeEditId || promptId;
        if (idToSave) {
            await api.put(`/api/prompts/${idToSave}`, payload);
            showToast('Updated successfully');
        } else {
            await api.post('/api/prompts', payload);
            showToast('Created successfully');
        }
        if (document.getElementById('editorModal')) {
            closeEditorModal();
            const searchInput = document.getElementById('searchInput');
            if (searchInput && searchInput.value.trim().length > 0 && typeof debounceSearch === 'function') {
                debounceSearch();
            } else if (typeof loadPrompts === 'function') {
                loadPrompts();
            }
        } else {
            setTimeout(() => window.location.href = '/', 1000);
        }
    } catch (err) {
        showToast('Save failed: ' + (err.details ? JSON.stringify(err.details) : err.error), 'error');
    }
}

// Prompt Detail Page functions
let promptData = null;

async function loadPromptDetails() {
    if (!promptId) return window.location.href = '/';
    
    try {
        promptData = await api.get(`/api/prompts/${promptId}`);
        
        document.getElementById('title').textContent = promptData.title;
        document.getElementById('category').textContent = promptData.category_name || 'Uncategorized';
        document.getElementById('category').style.backgroundColor = promptData.category_color ? promptData.category_color + '40' : 'var(--border)';
        document.getElementById('type').textContent = promptData.type.toUpperCase();
        
        const btnFav = document.getElementById('btnFav');
        btnFav.textContent = promptData.is_favourite ? '★' : '☆';
        btnFav.style.color = promptData.is_favourite ? '#F59E0B' : 'inherit';
        
        if (promptData.tags && promptData.tags.length > 0) {
            document.getElementById('tagsList').innerHTML = promptData.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
        }
        
        document.getElementById('rawContent').textContent = promptData.body;
        
        if (promptData.format === 'md') {
            document.getElementById('previewToggleContainer').classList.remove('hidden');
            document.getElementById('previewContent').innerHTML = marked.parse(promptData.body);
            addCopyButtonsToPreview();
            
            document.getElementById('previewToggle').checked = true;
            togglePreview();
        }

        renderVariablesPanel();
        loadVersions();
    } catch (err) {
        showToast('Failed to load prompt', 'error');
    }
}

function renderVariablesPanel() {
    if (!promptData || promptData.type !== 'prompt') return;
    
    const vars = [...new Set([...promptData.body.matchAll(/{{([^}]+)}}/g)].map(m => m[1]))];
    if (vars.length > 0) {
        const panel = document.getElementById('variablesPanel');
        const form = document.getElementById('variablesForm');
        panel.classList.remove('hidden');
        
        form.innerHTML = vars.map(v => `
            <div class="form-group mb-2">
                <label>${escapeHtml(v)}</label>
                <input type="text" class="form-control var-input" data-var="${escapeHtml(v)}" oninput="updatePreviewFromVars()">
            </div>
        `).join('');
    }
}

function updatePreviewFromVars() {
    let body = promptData.body;
    document.querySelectorAll('.var-input').forEach(input => {
        const val = input.value;
        if (val) {
            const v = input.dataset.var;
            const regex = new RegExp(`{{${v}}}`, 'g');
            body = body.replace(regex, val);
        }
    });
    document.getElementById('rawContent').textContent = body;
    if (promptData.format === 'md') {
        document.getElementById('previewContent').innerHTML = marked.parse(body);
        addCopyButtonsToPreview();
    }
}

function addCopyButtonsToPreview() {
    const preview = document.getElementById('previewContent');
    const preBlocks = preview.querySelectorAll('pre');
    
    preBlocks.forEach(pre => {
        if (pre.querySelector('.code-copy-btn')) return;
        
        pre.style.position = 'relative';
        
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary code-copy-btn';
        btn.textContent = 'Copy';
        btn.style.position = 'absolute';
        btn.style.top = '0.5rem';
        btn.style.right = '0.5rem';
        btn.style.padding = '0.2rem 0.5rem';
        btn.style.fontSize = '0.75rem';
        
        btn.onclick = async (e) => {
            e.stopPropagation();
            const code = pre.querySelector('code');
            const textToCopy = code ? code.textContent : pre.textContent.replace('Copy', '').trim();
            await copyTextToClipboard(textToCopy);
            
            const originalText = btn.textContent;
            btn.textContent = 'Copied!';
            setTimeout(() => btn.textContent = originalText, 2000);
        };
        
        pre.appendChild(btn);
    });
}

function togglePreview() {
    const isPreview = document.getElementById('previewToggle').checked;
    if (isPreview) {
        document.getElementById('rawContent').classList.add('hidden');
        document.getElementById('previewContent').classList.remove('hidden');
    } else {
        document.getElementById('rawContent').classList.remove('hidden');
        document.getElementById('previewContent').classList.add('hidden');
    }
}

function editPrompt() { window.location.href = `/editor?id=${promptId}`; }

function openDeleteModal() { document.getElementById('deleteModal').classList.add('active'); }
function closeDeleteModal() { document.getElementById('deleteModal').classList.remove('active'); }
// Alias for html button
function deletePromptPrompt() { openDeleteModal(); }

async function confirmDelete() {
    try {
        await api.delete(`/api/prompts/${promptId}`);
        closeDeleteModal();
        window.location.href = '/';
    } catch (err) {
        showToast('Delete failed', 'error');
    }
}

async function toggleFavourite() {
    try {
        const res = await api.patch(`/api/prompts/${promptId}/favourite`);
        promptData.is_favourite = res.is_favourite;
        const btnFav = document.getElementById('btnFav');
        btnFav.textContent = res.is_favourite ? '★' : '☆';
        btnFav.style.color = res.is_favourite ? '#F59E0B' : 'inherit';
    } catch (err) {
        showToast('Update failed', 'error');
    }
}

async function loadVersions() {
    try {
        const versions = await api.get(`/api/prompts/${promptId}/versions`);
        const list = document.getElementById('versionsList');
        if (versions.length === 0) {
            list.innerHTML = '<span class="text-secondary">No previous versions</span>';
            return;
        }
        
        list.innerHTML = versions.map(v => `
            <div class="flex justify-between items-center p-2 border-b border-gray-700">
                <div>
                    <div>${new Date(v.created_at).toLocaleString()}</div>
                    <div class="text-secondary">${escapeHtml(v.label || 'Auto-save')} (${v.char_count} chars)</div>
                </div>
                <button class="btn btn-secondary" style="font-size: 0.75rem" onclick="restoreVersion(${v.id})">Restore</button>
            </div>
        `).join('');
    } catch (err) {
        console.error('Failed to load versions', err);
    }
}

async function restoreVersion(vid) {
    if (!confirm('Restore this version? Current state will be saved as a version.')) return;
    try {
        await api.post(`/api/prompts/${promptId}/versions/${vid}/restore`);
        showToast('Restored successfully');
        loadPromptDetails();
    } catch (err) {
        showToast('Restore failed', 'error');
    }
}
