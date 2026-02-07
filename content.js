// X View Filter Content Script
let minViews = 0;
const processedPosts = new WeakSet();

// Load settings from storage
function loadSettings() {
  chrome.storage.sync.get(['minViews'], (result) => {
    minViews = result.minViews || 0;
    console.log('[X View Filter] Loaded settings, minimum views:', minViews);
    filterAllPosts();
  });
}

// Parse view count from text
function parseViewCount(text) {
  if (!text) return 0;

  // Remove commas and spaces
  text = text.replace(/[,\s]/g, '').toLowerCase();

  // Handle different formats: "1.2M", "123K", "1234"
  let multiplier = 1;

  if (text.includes('m')) {
    multiplier = 1000000;
    text = text.replace('m', '');
  } else if (text.includes('k')) {
    multiplier = 1000;
    text = text.replace('k', '');
  } else if (text.includes('views')) {
    text = text.replace('views', '');
  }

  const number = parseFloat(text);
  return isNaN(number) ? 0 : Math.floor(number * multiplier);
}

// Get view count from a post element
function getViewCount(postElement) {
  try {
    // X shows views in format like "1.2M Views" or "123K Views"
    // The structure can vary, so we'll search for common patterns

    // Method 1: Look for aria-label containing "views"
    const viewsElements = postElement.querySelectorAll('[aria-label*="views" i], [aria-label*="Views" i]');
    for (const element of viewsElements) {
      const ariaLabel = element.getAttribute('aria-label');
      if (ariaLabel) {
        const match = ariaLabel.match(/([0-9,.]+[MKmk]?)\s*views/i);
        if (match) {
          return parseViewCount(match[1]);
        }
      }
    }

    // Method 2: Look for text content containing "Views"
    const allText = postElement.innerText;
    const viewMatch = allText.match(/([0-9,.]+[MKmk]?)\s*Views/i);
    if (viewMatch) {
      return parseViewCount(viewMatch[1]);
    }

    // Method 3: Look for specific view count element by common selectors
    // X typically shows analytics with a specific SVG icon followed by the count
    const analyticsGroup = postElement.querySelector('[data-testid="app-text-transition-container"]');
    if (analyticsGroup) {
      const viewText = analyticsGroup.textContent;
      if (viewText && viewText.toLowerCase().includes('view')) {
        return parseViewCount(viewText);
      }
    }

    // Method 4: Search for elements containing numeric values followed by "Views"
    const textElements = postElement.querySelectorAll('span, div, a');
    for (const element of textElements) {
      const text = element.textContent.trim();
      if (/^[0-9,.]+[MKmk]?\s*Views?$/i.test(text)) {
        return parseViewCount(text);
      }
    }

    return 0;
  } catch (error) {
    console.error('[X View Filter] Error getting view count:', error);
    return 0;
  }
}

// Filter a single post
function filterPost(postElement) {
  // Skip if already processed
  if (processedPosts.has(postElement)) {
    return;
  }

  processedPosts.add(postElement);

  const viewCount = getViewCount(postElement);

  if (minViews > 0) {
    if (viewCount < minViews && viewCount > 0) {
      // Hide post if below threshold (and we could detect views)
      postElement.style.display = 'none';
      postElement.setAttribute('data-filtered-by-views', 'true');
    } else if (viewCount >= minViews || viewCount === 0) {
      // Show post if above threshold or views couldn't be detected
      postElement.style.display = '';
      postElement.removeAttribute('data-filtered-by-views');
    }
  } else {
    // Show all posts when filter is disabled
    postElement.style.display = '';
    postElement.removeAttribute('data-filtered-by-views');
  }
}

// Filter all posts on the page
function filterAllPosts() {
  // Clear processed posts to reprocess everything
  const allPosts = document.querySelectorAll('[data-testid="tweet"]');

  console.log(`[X View Filter] Found ${allPosts.length} posts, filtering with minimum ${minViews} views`);

  allPosts.forEach(post => {
    // Remove from processed set to allow reprocessing
    processedPosts.delete(post);
    filterPost(post);
  });
}

// Set up mutation observer to watch for new posts
function setupObserver() {
  const observer = new MutationObserver((mutations) => {
    let shouldFilter = false;

    for (const mutation of mutations) {
      // Check for new posts
      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) { // Element node
            // Check if the node itself is a post
            if (node.getAttribute?.('data-testid') === 'tweet') {
              filterPost(node);
              shouldFilter = true;
            }

            // Check if the node contains posts
            const posts = node.querySelectorAll?.('[data-testid="tweet"]');
            if (posts && posts.length > 0) {
              posts.forEach(post => filterPost(post));
              shouldFilter = true;
            }
          }
        });
      }
    }

    if (shouldFilter) {
      console.log('[X View Filter] Filtered newly loaded posts');
    }
  });

  // Observe the main timeline
  const targetNode = document.body;
  observer.observe(targetNode, {
    childList: true,
    subtree: true
  });

  console.log('[X View Filter] Observer set up');
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateFilter') {
    minViews = message.minViews;
    console.log('[X View Filter] Updated minimum views to:', minViews);
    filterAllPosts();
    sendResponse({ success: true });
  }
});

// Initialize
console.log('[X View Filter] Content script loaded');
loadSettings();
setupObserver();

// Re-filter when navigating within X (SPA navigation)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    console.log('[X View Filter] URL changed, re-filtering posts');
    setTimeout(filterAllPosts, 1000); // Delay to let content load
  }
}).observe(document, { subtree: true, childList: true });
