/**
 * Quality Detector
 * Monitors YouTube player for quality changes
 */

class QualityDetector {
  constructor() {
    this.currentQuality = null;
    this.observers = [];
    this.checkInterval = null;
    this.lastCheckedQuality = null;
    
    // Debounce quality change events
    this.debounceTimeout = null;
    this.DEBOUNCE_DELAY = 500;
  }

  /**
   * Initialize quality detection
   */
  init() {
    this.startMonitoring();
    this.setupNavigationListener();
  }

  /**
   * Start monitoring player for quality changes
   */
  startMonitoring() {
    // Check immediately
    this.checkQuality();
    
    // Set up interval to check for quality changes
    this.checkInterval = setInterval(() => {
      this.checkQuality();
    }, 2000);

    // Also listen for player state changes
    this.setupPlayerListeners();
  }

  /**
   * Check current video quality
   */
  checkQuality() {
    try {
      const quality = this.extractQuality();
      
      if (quality && quality !== this.lastCheckedQuality) {
        this.lastCheckedQuality = quality;
        this.onQualityChange(quality);
      }
    } catch (error) {
      console.debug('[Hidden Chimney] Quality check error:', error);
    }
  }

  /**
   * Extract quality from YouTube player
   * @returns {string|null} Current quality or null
   */
  extractQuality() {
    const player = document.querySelector('#movie_player');
    
    // Method 1: Try to get ACTUAL playback quality from player API (most accurate)
    if (player) {
      try {
        // getPlaybackQuality() returns the actual streaming quality
        if (player.getPlaybackQuality && typeof player.getPlaybackQuality === 'function') {
          const quality = player.getPlaybackQuality();
          if (quality && quality !== 'unknown' && quality !== '') {
            const parsed = this.parseQualityFromText(quality);
            if (parsed) return parsed;
          }
        }
        
        // Try getAvailableQualityLevels and getCurrentTime to infer
        if (player.getAvailableQualityLevels && player.getVideoLoadedFraction) {
          const availableQualities = player.getAvailableQualityLevels();
          const loadedFraction = player.getVideoLoadedFraction();
          if (availableQualities && availableQualities.length > 0 && loadedFraction > 0.1) {
            // Get the highest quality that's actually being streamed
            const currentQuality = availableQualities[availableQualities.length - 1];
            const parsed = this.parseQualityFromText(currentQuality);
            if (parsed) return parsed;
          }
        }
      } catch (e) {
        // Player API not available or restricted
      }
    }

    // Method 2: Check quality menu for the ACTUALLY PLAYING quality (not just selected)
    // Look for the quality that's currently active in the settings menu
    const settingsMenu = document.querySelector('.ytp-settings-menu');
    if (settingsMenu && settingsMenu.offsetParent !== null) {
      // Settings menu is open, get the checked quality
      const checkedItems = settingsMenu.querySelectorAll('.ytp-menuitem[aria-checked="true"]');
      for (const item of checkedItems) {
        const label = item.querySelector('.ytp-menuitem-label');
        if (label) {
          const qualityText = label.textContent.trim();
          const quality = this.parseQualityFromText(qualityText);
          if (quality) return quality;
        }
      }
    }

    // Method 3: Check all quality menu items for the selected one (fallback)
    const qualityMenuItems = document.querySelectorAll('.ytp-menuitem');
    for (const item of qualityMenuItems) {
      if (item.getAttribute('aria-checked') === 'true') {
        const label = item.querySelector('.ytp-menuitem-label');
        if (label) {
          const qualityText = label.textContent.trim();
          const quality = this.parseQualityFromText(qualityText);
          if (quality) return quality;
        }
      }
    }

    // Method 4: Try to get from video data
    if (player && player.getVideoData) {
      try {
        const videoData = player.getVideoData();
        if (videoData && videoData.video_quality) {
          const parsed = this.parseQualityFromText(videoData.video_quality);
          if (parsed) return parsed;
        }
      } catch (e) {
        // Player API not available
      }
    }

    // Method 5: Check for quality indicators in player controls
    const qualityIndicators = document.querySelectorAll('.ytp-quality-menu .ytp-menuitem-label, .ytp-settings-menu .ytp-menuitem-label');
    for (const indicator of qualityIndicators) {
      const parent = indicator.closest('.ytp-menuitem');
      if (parent && parent.getAttribute('aria-checked') === 'true') {
        const text = indicator.textContent.trim();
        const quality = this.parseQualityFromText(text);
        if (quality) return quality;
      }
    }

    // Method 6: Default fallback
    return '720p';
  }

  /**
   * Parse quality string from text
   * @param {string} text - Text containing quality information
   * @returns {string|null} Parsed quality or null
   */
  parseQualityFromText(text) {
    if (!text) return null;
    
    const lowerText = text.toLowerCase();
    
    // Match common quality patterns (check higher qualities first)
    if (lowerText.includes('2160p') || lowerText.includes('2160') || lowerText.includes('4k')) return '2160p';
    if (lowerText.includes('1440p') || lowerText.includes('1440') || lowerText.includes('2k')) return '1440p';
    if (lowerText.includes('1080p') || lowerText.includes('1080')) return '1080p';
    if (lowerText.includes('720p') || lowerText.includes('720')) return '720p';
    if (lowerText.includes('480p') || lowerText.includes('480')) return '480p';
    if (lowerText.includes('240p') || lowerText.includes('240')) return '240p';
    if (lowerText.includes('144p') || lowerText.includes('144')) return '144p';
    
    // Match YouTube quality labels
    if (lowerText.includes('tiny')) return '144p';
    if (lowerText.includes('small')) return '240p';
    if (lowerText.includes('medium')) return '480p';
    if (lowerText.includes('large')) return '720p';
    if (lowerText.includes('hd1080') || (lowerText.includes('hd') && !lowerText.includes('1440') && !lowerText.includes('2160'))) return '1080p';
    
    return null;
  }

  /**
   * Setup listeners for player state changes
   */
  setupPlayerListeners() {
    const player = document.querySelector('#movie_player');
    if (player) {
      // Listen for video quality changes via mutation observer
      const observer = new MutationObserver(() => {
        this.checkQuality();
      });
      
      observer.observe(player, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true,
        subtree: true
      });
      
      this.observers.push(observer);
    }
  }

  /**
   * Setup navigation listener for YouTube SPA
   */
  setupNavigationListener() {
    // Listen for YouTube navigation events
    window.addEventListener('yt-navigate-finish', () => {
      // Reset and re-check quality after navigation
      this.lastCheckedQuality = null;
      setTimeout(() => {
        this.checkQuality();
      }, 1000);
    });

    // Also listen for popstate (back/forward navigation)
    window.addEventListener('popstate', () => {
      this.lastCheckedQuality = null;
      setTimeout(() => {
        this.checkQuality();
      }, 1000);
    });
  }

  /**
   * Handle quality change with debouncing
   * @param {string} quality - New quality
   */
  onQualityChange(quality) {
    // Clear existing timeout
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }

    // Debounce the quality change event
    this.debounceTimeout = setTimeout(() => {
      if (quality !== this.currentQuality) {
        this.currentQuality = quality;
        this.notifyObservers(quality);
      }
    }, this.DEBOUNCE_DELAY);
  }

  /**
   * Subscribe to quality changes
   * @param {Function} callback - Callback function
   */
  subscribe(callback) {
    this.observers.push(callback);
  }

  /**
   * Notify all observers of quality change
   * @param {string} quality - New quality
   */
  notifyObservers(quality) {
    this.observers.forEach(observer => {
      if (typeof observer === 'function') {
        observer(quality);
      }
    });
  }

  /**
   * Get current quality
   * @returns {string|null} Current quality
   */
  getCurrentQuality() {
    return this.currentQuality;
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = null;
    }
    
    this.observers.forEach(observer => {
      if (observer && observer.disconnect) {
        observer.disconnect();
      }
    });
    
    this.observers = [];
  }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.QualityDetector = QualityDetector;
}

