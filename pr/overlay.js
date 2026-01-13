/**
 * Overlay Logic
 * Handles overlay interactions and updates
 */

class OverlayManager {
  constructor() {
    this.panel = null;
    this.toggle = null;
    this.isVisible = true;
    this.analysisVisible = false;
    this.calculator = null;
    this.qualityDetector = null;
    this.aiUpscaleActive = false;
    this.originalVideoStyle = null;
    this.originalQuality = null;
    
    this.init();
  }

  /**
   * Initialize overlay
   */
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupOverlay());
    } else {
      this.setupOverlay();
    }
  }

  /**
   * Setup overlay elements
   */
  setupOverlay() {
    // Wait for overlay to be injected by content script
    const checkOverlay = () => {
      this.overlay = document.getElementById('hidden-chimney-overlay');
      
      if (!this.overlay) {
        // Retry after a short delay
        setTimeout(checkOverlay, 100);
        return;
      }
      
      // Get panel and toggle elements
      this.panel = document.getElementById('hidden-chimney-panel');
      this.toggle = document.getElementById('hidden-chimney-toggle');
      this.analyzeBtn = document.getElementById('hidden-chimney-analyze-btn');
      this.upscaleBtn = document.getElementById('hidden-chimney-upscale-btn');
      this.analysisPanel = document.getElementById('hidden-chimney-analysis');
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Load saved state
      this.loadState();
    };
    
    checkOverlay();
  }

  /**
   * Get overlay HTML (fallback if template not found)
   */
  getOverlayHTML() {
    return `
      <div id="hidden-chimney-overlay" class="hidden-chimney-container">
        <div class="hidden-chimney-toggle" id="hidden-chimney-toggle" title="Toggle overlay">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
            <path d="M2 17l10 5 10-5"></path>
            <path d="M2 12l10 5 10-5"></path>
          </svg>
        </div>
        <div class="hidden-chimney-panel" id="hidden-chimney-panel">
          <div class="hidden-chimney-header">
            <span class="hidden-chimney-title">🌍 The Hidden Chimney</span>
          </div>
          <div class="hidden-chimney-content">
            <div class="hidden-chimney-quality">
              <span class="hidden-chimney-icon">⚡</span>
              <span class="hidden-chimney-label">Streaming at</span>
              <span class="hidden-chimney-value" id="hidden-chimney-quality">--</span>
            </div>
            <div class="hidden-chimney-emission">
              <span class="hidden-chimney-icon">🌍</span>
              <span class="hidden-chimney-label">Estimated Carbon:</span>
              <span class="hidden-chimney-value" id="hidden-chimney-emission">-- g CO₂/min</span>
            </div>
            <button class="hidden-chimney-button" id="hidden-chimney-analyze-btn">Analyze Emission</button>
          </div>
          <div class="hidden-chimney-analysis" id="hidden-chimney-analysis" style="display: none;">
            <div class="hidden-chimney-analysis-header">Analysis</div>
            <div class="hidden-chimney-analysis-item">
              <span class="hidden-chimney-analysis-label">Current Quality:</span>
              <span class="hidden-chimney-analysis-value" id="analysis-current-quality">--</span>
            </div>
            <div class="hidden-chimney-analysis-item">
              <span class="hidden-chimney-analysis-label">Current Emission:</span>
              <span class="hidden-chimney-analysis-value" id="analysis-current-emission">-- g CO₂/min</span>
            </div>
            <div class="hidden-chimney-analysis-divider"></div>
            <div class="hidden-chimney-analysis-item optimized">
              <span class="hidden-chimney-icon">♻️</span>
              <span class="hidden-chimney-analysis-label">After AI Optimization:</span>
              <span class="hidden-chimney-analysis-value" id="analysis-optimized-emission">-- g CO₂/min</span>
            </div>
            <div class="hidden-chimney-analysis-item">
              <span class="hidden-chimney-analysis-label">Suggested Quality:</span>
              <span class="hidden-chimney-analysis-value" id="analysis-suggested-quality">--</span>
            </div>
            <div class="hidden-chimney-analysis-item">
              <span class="hidden-chimney-analysis-label">Reduction:</span>
              <span class="hidden-chimney-analysis-value reduction" id="analysis-reduction">--%</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    if (this.toggle) {
      this.toggle.addEventListener('click', () => this.toggleOverlay());
    }
    
    if (this.analyzeBtn) {
      this.analyzeBtn.addEventListener('click', () => this.toggleAnalysis());
    }
    
    if (this.upscaleBtn) {
      this.upscaleBtn.addEventListener('click', () => this.handleAIUpscale());
    }
  }

  /**
   * Set calculator instance
   */
  setCalculator(calculator) {
    this.calculator = calculator;
  }

  /**
   * Set quality detector instance
   */
  setQualityDetector(detector) {
    this.qualityDetector = detector;
    
    // Subscribe to quality changes
    if (detector) {
      detector.subscribe((quality) => this.onQualityChange(quality));
    }
  }

  /**
   * Handle quality change
   */
  onQualityChange(quality) {
    if (!this.calculator || !this.panel) return;
    
    // If AI upscale is active, use 480p for emission calculation but show enhanced quality
    const displayQuality = this.aiUpscaleActive ? '480p (AI Enhanced)' : quality;
    const emissionQuality = this.aiUpscaleActive ? '480p' : quality;
    const emission = this.calculator.getEmission(emissionQuality);
    
    // Update display
    const qualityElement = document.getElementById('hidden-chimney-quality');
    const emissionElement = document.getElementById('hidden-chimney-emission');
    
    if (qualityElement) {
      qualityElement.textContent = displayQuality;
      if (this.aiUpscaleActive) {
        qualityElement.style.color = '#8b5cf6';
      } else {
        qualityElement.style.color = '';
      }
    }
    
    if (emissionElement) {
      emissionElement.textContent = `${emission.toFixed(2)} g CO₂/min`;
    }
    
    // Show/hide AI Upscale button based on quality (only if not already active)
    if (!this.aiUpscaleActive) {
      this.updateAIUpscaleButton(quality);
    }
    
    // Update analysis if visible
    if (this.analysisVisible) {
      this.updateAnalysis(emissionQuality);
    }
  }

  /**
   * Update AI Upscale button visibility
   */
  updateAIUpscaleButton(quality) {
    if (!this.upscaleBtn || !this.calculator) return;
    
    const canUpscale = this.calculator.canUseAIUpscale(quality);
    if (canUpscale) {
      this.upscaleBtn.style.display = 'block';
    } else {
      this.upscaleBtn.style.display = 'none';
    }
  }

  /**
   * Handle AI Upscale button click
   */
  handleAIUpscale() {
    if (!this.calculator || !this.qualityDetector) return;
    
    if (this.aiUpscaleActive) {
      // Deactivate AI upscale
      this.deactivateAIUpscale();
    } else {
      // Activate AI upscale
      this.activateAIUpscale();
    }
  }

  /**
   * Activate AI upscale - change quality to 480p and apply visual enhancement
   */
  activateAIUpscale() {
    const player = document.querySelector('#movie_player');
    const video = document.querySelector('#movie_player video');
    
    if (!player || !video) {
      console.warn('[Hidden Chimney] Player or video element not found');
      return;
    }

    // Save original video style
    if (!this.originalVideoStyle) {
      this.originalVideoStyle = {
        filter: video.style.filter || '',
        transform: video.style.transform || '',
        imageRendering: video.style.imageRendering || ''
      };
    }

    // Save original quality before changing
    if (!this.originalQuality) {
      this.originalQuality = this.qualityDetector?.getCurrentQuality() || '720p';
    }

    // Step 1: Change YouTube quality to 480p
    this.setYouTubeQuality('480p');

    // Step 2: Apply AI visual enhancement filters
    this.applyAIVisualEnhancement(video);

    // Step 3: Update UI
    this.aiUpscaleActive = true;
    if (this.upscaleBtn) {
      this.upscaleBtn.textContent = '🤖 AI Enhanced: ON';
      this.upscaleBtn.classList.add('active');
    }

    // Step 4: Show analysis
    const currentQuality = '480p';
    this.showAIUpscaleAnalysis(currentQuality);

    // Step 5: Update quality display
    setTimeout(() => {
      const qualityElement = document.getElementById('hidden-chimney-quality');
      if (qualityElement) {
        qualityElement.textContent = '480p (AI Enhanced)';
        qualityElement.style.color = '#8b5cf6';
      }
    }, 1000);
  }

  /**
   * Deactivate AI upscale - restore original settings and lower quality
   */
  deactivateAIUpscale() {
    const video = document.querySelector('#movie_player video');
    
    if (video && this.originalVideoStyle) {
      // Restore original video style
      video.style.filter = this.originalVideoStyle.filter;
      video.style.transform = this.originalVideoStyle.transform;
      video.style.imageRendering = this.originalVideoStyle.imageRendering;
      video.classList.remove('ai-upscaled');
    }

    // Step 1: Lower quality to a lower tier than original
    if (this.originalQuality) {
      // Get a lower quality tier (one step down from original)
      const lowerQuality = this.getLowerQuality(this.originalQuality);
      this.setYouTubeQuality(lowerQuality);
    } else {
      // Fallback: set to 240p (lower than 480p that was set when AI was activated)
      this.setYouTubeQuality('240p');
    }

    // Update UI
    this.aiUpscaleActive = false;
    if (this.upscaleBtn) {
      this.upscaleBtn.textContent = '🤖 AI-Video Upscale';
      this.upscaleBtn.classList.remove('active');
    }

    // Update quality display
    const qualityElement = document.getElementById('hidden-chimney-quality');
    if (qualityElement) {
      qualityElement.style.color = '';
      // Quality will update automatically when detector detects change
    }

    // Reset original quality tracking
    this.originalQuality = null;
  }

  /**
   * Get lower quality tier
   */
  getLowerQuality(quality) {
    const qualityTiers = ['144p', '240p', '480p', '720p', '1080p', '1440p', '2160p'];
    const currentIndex = qualityTiers.indexOf(quality);
    
    if (currentIndex > 0) {
      return qualityTiers[currentIndex - 1];
    }
    
    // Already at lowest, return current
    return quality || '240p';
  }

  /**
   * Set YouTube video quality programmatically
   */
  setYouTubeQuality(targetQuality) {
    try {
      const player = document.querySelector('#movie_player');
      if (!player) return;

      // Method 1: Try using player API if available
      if (player.setPlaybackQuality && typeof player.setPlaybackQuality === 'function') {
        try {
          player.setPlaybackQuality(targetQuality);
          return;
        } catch (e) {
          // API might not be available
        }
      }

      // Method 2: Open settings menu and click quality option
      this.clickQualityInMenu(targetQuality);
    } catch (error) {
      console.warn('[Hidden Chimney] Error setting quality:', error);
    }
  }

  /**
   * Click quality option in YouTube settings menu
   */
  clickQualityInMenu(targetQuality) {
    const player = document.querySelector('#movie_player');
    if (!player) return;

    // Step 1: Open settings menu
    const settingsButton = document.querySelector('.ytp-settings-button');
    const settingsMenu = document.querySelector('.ytp-settings-menu');
    
    if (!settingsMenu || settingsMenu.offsetParent === null) {
      // Menu is closed, open it
      if (settingsButton) {
        settingsButton.click();
        setTimeout(() => this.selectQualityOption(targetQuality), 400);
      }
    } else {
      // Menu is already open
      this.selectQualityOption(targetQuality);
    }
  }

  /**
   * Select quality option from menu
   */
  selectQualityOption(targetQuality) {
    // First, find and click "Quality" menu item to open quality submenu
    const menuItems = document.querySelectorAll('.ytp-menuitem');
    let qualityMenuClicked = false;
    
    for (const item of menuItems) {
      const label = item.querySelector('.ytp-menuitem-label');
      if (label) {
        const labelText = label.textContent.trim().toLowerCase();
        // Look for "Quality" menu item
        if (labelText.includes('quality') || labelText.includes('qualit')) {
          item.click();
          qualityMenuClicked = true;
          break;
        }
      }
    }

    if (!qualityMenuClicked) {
      // Try alternative: look for quality menu directly
      const qualityMenu = document.querySelector('.ytp-quality-menu, .ytp-settings-menu');
      if (qualityMenu) {
        // Quality menu might already be open
        this.clickSpecificQuality(targetQuality);
        return;
      }
    }

    // Wait for quality submenu to open, then select specific quality
    setTimeout(() => {
      this.clickSpecificQuality(targetQuality);
    }, 300);
  }

  /**
   * Click specific quality option
   */
  clickSpecificQuality(targetQuality) {
    const qualityItems = document.querySelectorAll('.ytp-menuitem');
    
    for (const item of qualityItems) {
      const label = item.querySelector('.ytp-menuitem-label');
      if (label) {
        const labelText = label.textContent.trim().toLowerCase();
        let matches = false;
        
        // Match target quality
        if (targetQuality === '480p') {
          matches = labelText.includes('480') || labelText === '480p' || labelText.includes('medium');
        } else if (targetQuality === '240p') {
          matches = labelText.includes('240') || labelText === '240p' || labelText.includes('small');
        } else if (targetQuality === '144p') {
          matches = labelText.includes('144') || labelText === '144p' || labelText.includes('tiny');
        }

        if (matches) {
          // Click the quality option
          item.click();
          
          // Close menu by clicking outside
          setTimeout(() => {
            const video = document.querySelector('#movie_player video');
            if (video) {
              video.focus();
            }
            // Press Escape to close menu
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27 }));
          }, 200);
          
          return true;
        }
      }
    }
    
    return false;
  }

  /**
   * Apply AI visual enhancement filters to video
   */
  applyAIVisualEnhancement(video) {
    // Apply CSS filters to enhance video quality
    // These filters simulate AI upscaling by sharpening and improving contrast
    // Using contrast, brightness, and saturation to enhance perceived quality
    video.style.filter = 'contrast(1.15) brightness(1.08) saturate(1.15)';
    
    // Use better image rendering for sharper edges
    video.style.imageRendering = 'crisp-edges';
    
    // Apply subtle scale to enhance perceived quality
    video.style.transform = 'scale(1.02)';
    video.style.transformOrigin = 'center';
    
    // Add CSS class for additional styling
    video.classList.add('ai-upscaled');
    
    // Add a subtle animation to show enhancement is active
    video.style.transition = 'filter 0.5s ease, transform 0.5s ease';
  }

  /**
   * Show AI upscale analysis
   */
  showAIUpscaleAnalysis(currentQuality) {
    if (!this.calculator || !this.analysisPanel) return;
    
    // Show analysis panel if not visible
    if (!this.analysisVisible) {
      this.toggleAnalysis();
    }
    
    const currentEmission = this.calculator.getEmission(currentQuality);
    const upscaleEmission = this.calculator.getAIUpscaleEmission();
    const visualQuality = this.calculator.getAIUpscaleVisualQuality(currentQuality);
    const reduction = currentEmission > 0 ? Math.round(((currentEmission - upscaleEmission) / currentEmission) * 100) : 0;
    
    // Update analysis elements with AI upscale info
    const currentQualityEl = document.getElementById('analysis-current-quality');
    const currentEmissionEl = document.getElementById('analysis-current-emission');
    const optimizedEmissionEl = document.getElementById('analysis-optimized-emission');
    const suggestedQualityEl = document.getElementById('analysis-suggested-quality');
    const reductionEl = document.getElementById('analysis-reduction');
    
    if (currentQualityEl) currentQualityEl.textContent = currentQuality;
    if (currentEmissionEl) currentEmissionEl.textContent = `${currentEmission.toFixed(2)} g CO₂/min`;
    if (optimizedEmissionEl) optimizedEmissionEl.textContent = `${upscaleEmission.toFixed(2)} g CO₂/min (AI Upscaled to ${visualQuality})`;
    if (suggestedQualityEl) suggestedQualityEl.textContent = `480p → ${visualQuality} (AI Enhanced)`;
    if (reductionEl) reductionEl.textContent = `${reduction}%`;
  }

  /**
   * Toggle overlay visibility
   */
  toggleOverlay() {
    this.isVisible = !this.isVisible;
    this.updateVisibility();
    this.saveState();
  }

  /**
   * Update overlay visibility
   */
  updateVisibility() {
    if (this.panel) {
      if (this.isVisible) {
        this.panel.classList.remove('hidden');
        if (this.toggle) {
          this.toggle.classList.remove('collapsed');
        }
      } else {
        this.panel.classList.add('hidden');
        if (this.toggle) {
          this.toggle.classList.add('collapsed');
        }
      }
    }
  }

  /**
   * Toggle analysis panel
   */
  toggleAnalysis() {
    this.analysisVisible = !this.analysisVisible;
    
    if (this.analysisPanel) {
      if (this.analysisVisible) {
        this.analysisPanel.style.display = 'block';
        const currentQuality = this.qualityDetector?.getCurrentQuality() || '720p';
        this.updateAnalysis(currentQuality);
      } else {
        this.analysisPanel.style.display = 'none';
      }
    }
  }

  /**
   * Update analysis panel
   */
  updateAnalysis(quality) {
    if (!this.calculator) return;
    
    const currentEmission = this.calculator.getEmission(quality);
    const optimizedQuality = this.calculator.getOptimizedQuality(quality);
    const optimizedEmission = this.calculator.getOptimizedEmission(quality);
    const reduction = this.calculator.getReductionPercentage(quality);
    
    // Update analysis elements
    const currentQualityEl = document.getElementById('analysis-current-quality');
    const currentEmissionEl = document.getElementById('analysis-current-emission');
    const optimizedEmissionEl = document.getElementById('analysis-optimized-emission');
    const suggestedQualityEl = document.getElementById('analysis-suggested-quality');
    const reductionEl = document.getElementById('analysis-reduction');
    
    if (currentQualityEl) currentQualityEl.textContent = quality;
    if (currentEmissionEl) currentEmissionEl.textContent = `${currentEmission.toFixed(2)} g CO₂/min`;
    if (optimizedEmissionEl) optimizedEmissionEl.textContent = `${optimizedEmission.toFixed(2)} g CO₂/min`;
    if (suggestedQualityEl) suggestedQualityEl.textContent = optimizedQuality;
    if (reductionEl) reductionEl.textContent = `${reduction}%`;
  }

  /**
   * Load saved state
   */
  loadState() {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['hiddenChimneyVisible'], (result) => {
        if (result.hiddenChimneyVisible !== undefined) {
          this.isVisible = result.hiddenChimneyVisible;
          this.updateVisibility();
        }
      });
    }
  }

  /**
   * Save state
   */
  saveState() {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({
        hiddenChimneyVisible: this.isVisible
      });
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
  }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.OverlayManager = OverlayManager;
}

