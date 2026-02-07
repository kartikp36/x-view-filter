# X View Filter

A browser extension that filters X (formerly Twitter) posts by minimum view count. Only show posts that have reached a certain view threshold.

## Features

- Filter posts on X by minimum view count
- Dynamic threshold settings: 1K, 5K, 10K, 50K, 100K, 500K, 1M+ views
- Custom view count input for any threshold
- Clean, modern UI with X-themed design
- Works with X's dynamic content loading
- Real-time filtering as you scroll
- Settings persist across sessions

## Installation

### Chrome/Edge/Brave

1. Download or clone this repository
2. Open your browser and navigate to:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`
3. Enable "Developer mode" (toggle in top right corner)
4. Click "Load unpacked"
5. Select the `twitter-views` folder
6. The extension is now installed!

### Firefox

1. Download or clone this repository
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Navigate to the `twitter-views` folder and select the `manifest.json` file
5. The extension is now installed!

Note: For Firefox, you'll need to reload the extension each time you restart the browser, or package it as an XPI file for permanent installation.

## Usage

1. Navigate to [X.com](https://x.com) or [Twitter.com](https://twitter.com)
2. Click the extension icon in your browser toolbar
3. Select a preset threshold (1K, 10K, etc.) or enter a custom value
4. Click "Save Settings"
5. Posts below the threshold will be automatically hidden
6. Change the threshold at any time - filtering updates immediately

## How It Works

The extension:
- Monitors the X feed for posts (tweets)
- Extracts view counts from each post
- Compares view counts against your set threshold
- Hides posts that don't meet the minimum
- Continues filtering as you scroll and new posts load
- Works across all X pages (home, profiles, search, etc.)

## Troubleshooting

### Posts aren't being filtered
- Refresh the X page after changing settings
- Make sure the extension is enabled
- Check that the view count is visible on posts (some posts may not show view counts)
- Open browser console (F12) and look for "[X View Filter]" log messages

### View counts not detected
- X may change their HTML structure. If this happens, the extension may need updates
- Some posts don't have view counts (very new posts, or posts from accounts with limited reach)

### Extension not appearing
- Verify the extension is enabled in your browser's extension settings
- Try reloading the extension
- Check for any error messages in the browser console

## Privacy

This extension:
- Does NOT collect any data
- Does NOT send any information to external servers
- Only stores your filter preference locally in your browser
- Only runs on X.com and Twitter.com domains
- Has no analytics or tracking

## Development

Want to modify the extension? Here's the file structure:

```
twitter-views/
├── manifest.json       # Extension configuration
├── popup.html         # Settings UI
├── popup.css          # Settings styling
├── popup.js           # Settings logic
├── content.js         # Main filtering script
├── icons/             # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon.svg
└── README.md          # This file
```

### Key Components

- **content.js**: Observes the DOM, detects posts, extracts view counts, applies filtering
- **popup.js**: Handles user settings and saves preferences
- **manifest.json**: Defines permissions, content scripts, and extension metadata

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## License

MIT License - Feel free to use and modify as needed.

## Disclaimer

This extension is not affiliated with, endorsed by, or connected to X Corp (formerly Twitter, Inc.). Use at your own discretion.
