async function copyTextToClipboard(text, id = null) {
    try {
        await navigator.clipboard.writeText(text);

        // Record usage if ID is provided
        if (id && typeof api !== 'undefined') {
            await api.post(`/api/prompts/${id}/copy`);
        }

        showToast('Copied to clipboard');
    } catch (err) {
        showToast('Failed to copy', 'error');
    }
}

async function copyContent() {
    const text = document.getElementById('rawContent').textContent;
    const id = typeof promptId !== 'undefined' ? promptId : null;
    await copyTextToClipboard(text, id);
}
