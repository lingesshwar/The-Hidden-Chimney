# The Hidden Chimney - Chrome Extension

A Chrome browser extension that overlays on YouTube videos to visualize digital carbon emissions caused by video streaming. The extension helps users understand the environmental impact of their streaming choices and suggests optimizations to reduce carbon footprint.

## Features

- **Real-time Carbon Tracking**: Displays estimated CO₂ emissions per minute based on current video quality
- **Quality Detection**: Automatically detects video resolution (144p, 240p, 480p, 720p, 1080p)
- **Emission Analysis**: Click "Analyze Emission" to see current vs optimized carbon footprint
- **AI Optimization Simulation**: Suggests lower quality settings to reduce emissions
- **Non-intrusive Design**: Clean overlay that doesn't interfere with YouTube controls
- **Toggle Functionality**: Enable/disable overlay with persistent state

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the extension directory
6. The extension is now installed and active

### Icon Setup

The extension requires icon files in the `icons/` directory:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

You can create these icons using any image editor. Recommended design: A simple chimney or leaf icon with green/sustainability theme.

## Usage

1. Navigate to any YouTube video (`youtube.com/watch*`)
2. The overlay will automatically appear in the top-right corner of the video player
3. View real-time carbon emissions based on current video quality
4. Click "Analyze Emission" to see optimization suggestions
5. Use the toggle button to show/hide the overlay

## Carbon Emission Factors

The extension uses predefined emission factors (g CO₂/min) for each resolution:

- **144p**: 0.15 g CO₂/min
- **240p**: 0.25 g CO₂/min
- **480p**: 0.45 g CO₂/min
- **720p**: 0.85 g CO₂/min
- **1080p**: 1.50 g CO₂/min

These values are estimates based on industry standards for data transmission and energy consumption.

## Technical Details

### Architecture

- **Manifest V3**: Uses Chrome's latest extension manifest format
- **Content Scripts**: Injected into YouTube pages for overlay functionality
- **No Backend**: All calculations run locally in the browser
- **No Data Collection**: Extension doesn't collect or transmit user data

### File Structure

```
the-hidden-chimney/
├── manifest.json              # Extension configuration
├── content.js                 # Main content script
├── overlay.html               # Overlay UI structure
├── overlay.css                # Overlay styling
├── overlay.js                 # Overlay logic
├── emission-calculator.js     # Carbon calculation engine
├── quality-detector.js       # Video quality detection
├── icons/                     # Extension icons
└── README.md                  # This file
```

### Browser Compatibility

- Chrome (Manifest V3)
- Edge (Chromium-based)
- Other Chromium-based browsers

## Development

### Key Components

1. **Quality Detector**: Monitors YouTube player DOM for quality changes using MutationObserver
2. **Emission Calculator**: Calculates CO₂ emissions based on resolution
3. **Overlay Manager**: Handles UI updates and user interactions
4. **Content Script**: Integrates extension with YouTube's SPA navigation

### YouTube Integration

The extension handles YouTube's single-page application (SPA) navigation by:
- Listening for `yt-navigate-finish` events
- Re-initializing overlay on page navigation
- Monitoring player state changes

## Privacy

- **No Data Collection**: Extension doesn't collect, store, or transmit any user data
- **Local Storage Only**: Toggle state is stored locally using `chrome.storage.local`
- **No External Requests**: All functionality runs entirely in the browser

## Limitations

- Quality detection relies on YouTube's DOM structure, which may change
- Emission factors are estimates and may not reflect actual network conditions
- Optimization suggestions are simulated (not actual AI inference)
- Extension only works on YouTube watch pages

## Future Enhancements

Potential improvements:
- Support for additional video platforms
- More granular quality detection
- User-configurable emission factors
- Historical emission tracking
- Integration with actual network conditions

## License

This project is provided as-is for educational and environmental awareness purposes.

## Contributing

Contributions are welcome! Please ensure:
- Code follows existing style
- All features work without external dependencies
- Privacy and user data protection is maintained

## Support

For issues or questions, please check:
- Extension console for error messages
- Chrome's extension management page for loading errors
- Ensure you're on a YouTube watch page (`/watch*`)

---

**The Hidden Chimney** - Making digital carbon footprints visible, one video at a time.

