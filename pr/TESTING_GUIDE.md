# 🧪 Testing Guide - The Hidden Chimney Extension

## Step-by-Step Testing Instructions

### Step 1: Generate Icons (Optional but Recommended)
1. Open `create-icons.html` in your browser
2. Click "Download All Icons" button
3. Move the 3 PNG files to the `icons/` folder:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`

**Note**: Extension will work without icons, but Chrome may show a warning.

### Step 2: Load Extension in Chrome

1. **Open Chrome Browser**

2. **Go to Extensions Page**
   - Type in address bar: `chrome://extensions/`
   - OR: Menu (⋮) → Extensions → Manage Extensions

3. **Enable Developer Mode**
   - Toggle switch in **top-right corner** of the extensions page
   - Should turn blue/on

4. **Load the Extension**
   - Click **"Load unpacked"** button (top-left)
   - Navigate to: `C:\pr`
   - Click **"Select Folder"**

5. **Verify Extension Loaded**
   - You should see "The Hidden Chimney" in your extensions list
   - Status should be "Enabled"
   - If you see errors, check the console (click "Errors" or "Service worker")

### Step 3: Test on YouTube

1. **Open YouTube**
   - Go to: `https://www.youtube.com`
   - Navigate to any video (e.g., `https://www.youtube.com/watch?v=dQw4w9WgXcQ`)

2. **Look for the Overlay**
   - Check **top-right corner** of the video player
   - You should see a green circular toggle button
   - Click it to see the overlay panel

3. **Verify Quality Detection**
   - Overlay should show: "⚡ Streaming at [quality]"
   - Quality should match what YouTube is actually streaming
   - Try changing video quality in YouTube settings and watch it update

4. **Test Carbon Emissions**
   - Should show: "🌍 Estimated Carbon: X.XX g CO₂/min"
   - Value should update when quality changes

### Step 4: Test "Analyze Emission" Button

1. **Click "Analyze Emission"**
   - Analysis panel should expand below
   - Shows:
     - Current Quality
     - Current Emission
     - After AI Optimization
     - Suggested Quality
     - Reduction percentage

2. **Verify Calculations**
   - Check that emissions match the quality
   - Optimization should suggest lower quality
   - Reduction should be calculated correctly

### Step 5: Test AI-Video Upscale Feature

1. **Lower Video Quality**
   - Click YouTube settings (gear icon)
   - Select Quality
   - Choose **480p, 240p, or 144p**

2. **Check for AI Upscale Button**
   - "🤖 AI-Video Upscale" button should appear
   - Should be purple-colored
   - Only visible when quality < 720p

3. **Click AI-Video Upscale**
   - Analysis panel should show:
     - Current quality and emission
     - AI Upscaled: 480p stream → 1080p+ visual quality
     - Same or lower emissions with better visual quality

### Step 6: Test Toggle Functionality

1. **Click Toggle Button** (green circle)
   - Overlay should hide
   - Button should turn gray
   - Click again to show overlay

2. **Refresh Page**
   - Toggle state should persist
   - Overlay should remember if it was hidden/shown

### Step 7: Test Navigation

1. **Navigate to Another Video**
   - Click a different video
   - Overlay should reinitialize
   - Quality should update for new video

2. **Use Browser Back/Forward**
   - Overlay should work correctly
   - Quality detection should continue working

## 🐛 Troubleshooting

### Overlay Not Appearing?
- **Check Console**: Press F12 → Console tab → Look for errors
- **Verify URL**: Must be on `youtube.com/watch*` page
- **Check Extension**: Go to `chrome://extensions/` → Verify it's enabled
- **Reload Extension**: Click reload icon on extension card
- **Refresh YouTube Page**: Press F5 or Ctrl+R

### Quality Not Detecting?
- **Wait a few seconds**: Detection may take 2-3 seconds
- **Manually change quality**: Go to YouTube settings → Quality → Select different quality
- **Check console**: Look for "[Hidden Chimney]" messages
- **Try different video**: Some videos may have limited quality options

### Buttons Not Working?
- **Check if overlay is visible**: Toggle button might have hidden it
- **Refresh page**: Sometimes overlay needs to reinitialize
- **Check console errors**: F12 → Console tab

### Extension Not Loading?
- **Check manifest.json**: Should be valid JSON
- **Check file paths**: All files should be in `C:\pr\`
- **Check permissions**: Extension needs `activeTab` and `storage`
- **Look for errors**: Click "Errors" on extension card

## ✅ Expected Results

### On 1080p Video:
- Quality: "1080p"
- Emission: "1.50 g CO₂/min"
- AI Upscale button: **Hidden** (quality >= 720p)

### On 480p Video:
- Quality: "480p"
- Emission: "0.45 g CO₂/min"
- AI Upscale button: **Visible** (purple button)
- Clicking shows: 480p → 1080p+ visual (AI enhanced)

### On 720p Video:
- Quality: "720p"
- Emission: "0.85 g CO₂/min"
- AI Upscale button: **Hidden**

## 📊 Test Checklist

- [ ] Extension loads without errors
- [ ] Overlay appears on YouTube videos
- [ ] Quality detection works correctly
- [ ] Carbon emissions display correctly
- [ ] "Analyze Emission" button works
- [ ] AI Upscale button appears for < 720p
- [ ] AI Upscale button works when clicked
- [ ] Toggle button shows/hides overlay
- [ ] State persists after page refresh
- [ ] Works on video navigation

---

**Ready to test!** Follow the steps above and check each feature. 🚀

