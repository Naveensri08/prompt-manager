// Saves options to chrome.storage
function save_options() {
  const apiUrl = document.getElementById('apiUrl').value.trim() || 'http://localhost:3000';
  const apiKey = document.getElementById('apiKey').value.trim() || 'default_secret_key';
  
  chrome.storage.sync.set({
    apiUrl: apiUrl,
    apiKey: apiKey
  }, function() {
    const status = document.getElementById('status');
    status.textContent = 'Settings saved.';
    status.className = 'success';
    setTimeout(function() {
      status.textContent = '';
      status.className = '';
    }, 2000);
  });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
  chrome.storage.sync.get({
    apiUrl: 'http://localhost:3000',
    apiKey: ''
  }, function(items) {
    document.getElementById('apiUrl').value = items.apiUrl;
    document.getElementById('apiKey').value = items.apiKey;
  });
}

document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);
