// Get DOM elements
const minViewsSelect = document.getElementById('minViews');
const customViewsInput = document.getElementById('customViews');
const saveBtn = document.getElementById('saveBtn');
const statusDiv = document.getElementById('status');
const currentFilterSpan = document.getElementById('currentFilter');

// Format number for display
function formatNumber(num) {
  if (num === 0) return 'All posts';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M+ views`;
  if (num >= 1000) return `${(num / 1000).toFixed(0)}K+ views`;
  return `${num}+ views`;
}

// Load saved settings
function loadSettings() {
  chrome.storage.sync.get(['minViews'], (result) => {
    const minViews = result.minViews || 0;

    // Check if it's a preset value
    const option = Array.from(minViewsSelect.options).find(opt => parseInt(opt.value) === minViews);

    if (option) {
      minViewsSelect.value = option.value;
      customViewsInput.value = '';
    } else {
      minViewsSelect.value = '0';
      customViewsInput.value = minViews;
    }

    currentFilterSpan.textContent = formatNumber(minViews);
  });
}

// Save settings
function saveSettings() {
  const customValue = parseInt(customViewsInput.value);
  const selectValue = parseInt(minViewsSelect.value);

  // Custom value takes precedence if provided
  const minViews = customValue && customValue > 0 ? customValue : selectValue;

  chrome.storage.sync.set({ minViews }, () => {
    // Show success message
    statusDiv.textContent = 'Settings saved!';
    statusDiv.className = 'status success';

    // Update current filter display
    currentFilterSpan.textContent = formatNumber(minViews);

    // Notify content scripts to update
    chrome.tabs.query({ url: ['https://x.com/*', 'https://twitter.com/*'] }, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, {
          action: 'updateFilter',
          minViews: minViews
        }).catch(() => {
          // Ignore errors if content script isn't ready
        });
      });
    });

    // Clear status after 2 seconds
    setTimeout(() => {
      statusDiv.textContent = '';
      statusDiv.className = 'status';
    }, 2000);
  });
}

// Event listeners
saveBtn.addEventListener('click', saveSettings);

// Clear custom input when preset is selected
minViewsSelect.addEventListener('change', () => {
  if (minViewsSelect.value !== '0' || !customViewsInput.value) {
    customViewsInput.value = '';
  }
});

// Allow Enter key to save
customViewsInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveSettings();
  }
});

// Load settings on popup open
loadSettings();
