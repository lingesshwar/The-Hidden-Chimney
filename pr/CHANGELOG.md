# Changelog - The Hidden Chimney Extension

## Latest Updates

### ✅ Fixed Quality Detection
- **Improved accuracy**: Now uses `getPlaybackQuality()` API to get the ACTUAL streaming quality (not just selected quality)
- **Support for higher resolutions**: Added support for 1440p and 2160p (4K)
- **Better detection methods**: Multiple fallback methods to ensure quality is detected correctly
- **Real-time updates**: Quality detection now matches what YouTube is actually streaming

### ✅ Added AI-Video Upscale Feature
- **New Button**: "🤖 AI-Video Upscale" button appears when video quality is less than 720p
- **Smart Display**: Button only shows when applicable (144p, 240p, 480p)
- **AI Simulation**: 
  - Lowers streaming to 480p (reduces emissions)
  - Uses AI upscaling to enhance visual quality to 1080p+ equivalent
  - Shows emission reduction while maintaining visual quality
- **Visual Feedback**: Purple-themed button to distinguish from regular optimization

### ✅ Enhanced Emission Calculator
- Added emission factors for 1440p (2.20 g CO₂/min) and 2160p/4K (3.50 g CO₂/min)
- New methods:
  - `getAIUpscaleEmission()` - Returns 480p emission (what's actually streamed)
  - `getAIUpscaleVisualQuality()` - Returns visual quality after upscaling (1080p+)
  - `canUseAIUpscale()` - Checks if AI upscale is applicable

### ✅ UI Improvements
- AI Upscale button styled with purple gradient
- Better button layout and spacing
- Analysis panel shows AI upscale details when button is clicked

## How It Works

### Quality Detection Flow
1. First tries `player.getPlaybackQuality()` - most accurate (actual streaming quality)
2. Falls back to settings menu checked items
3. Checks available quality levels
4. Multiple fallback methods ensure detection works

### AI Upscale Feature
When video quality is < 720p:
1. **AI-Video Upscale** button appears
2. Clicking it shows:
   - Current quality and emission
   - Optimized: 480p streaming (lower emissions)
   - AI Enhanced: Visual quality upscaled to 1080p+ equivalent
   - Emission reduction percentage

**Example:**
- Current: 480p → 0.45 g CO₂/min
- AI Upscale: 480p stream → 0.45 g CO₂/min (but looks like 1080p+)
- Reduction: Same emissions, better visual quality!

## Technical Details

### Quality Detection Priority
1. `player.getPlaybackQuality()` - Actual playback quality
2. Settings menu checked items
3. Available quality levels
4. Video data API
5. DOM scanning

### AI Upscale Logic
- Only available for qualities < 720p (144p, 240p, 480p)
- Streams at 480p (lowest reasonable quality)
- AI enhancement makes it visually equivalent to 1080p+
- Best of both worlds: Low emissions + High visual quality

---

**Note**: AI upscaling is a simulation/demonstration. In a real implementation, this would use actual AI video enhancement technology.

