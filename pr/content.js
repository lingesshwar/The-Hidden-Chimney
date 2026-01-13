/**
 * Content Script
 * Main entry point for YouTube integration
 */

(function() {
  'use strict';

  let overlayManager = null;
  let qualityDetector = null;
  let emissionCalculator = null;
  let isInitialized = false;

  /**
   * Initialize extension
   */
  function init() {
    if (isInitialized) return;
    
    // Check if we're on a YouTube watch page
    if (!window.location.href.includes('/watch')) {
      return;
    }

    // Wait for YouTube player to be ready
    waitForPlayer(() => {
      setupExtension();
    });
  }

  /**
   * Wait for YouTube player to be available
   */
  function waitForPlayer(callback, maxAttempts = 20) {
    const player = document.querySelector('#movie_player');
    if (player || maxAttempts === 0) {
      callback();
    } else {
      setTimeout(() => waitForPlayer(callback, maxAttempts - 1), 500);
    }
  }

  /**
   * Setup extension components
   */
  function setupExtension() {
    try {
      // Inject overlay HTML
      injectOverlayHTML();
      
      // Initialize calculator
      emissionCalculator = new EmissionCalculator();
      
      // Initialize quality detector
      qualityDetector = new QualityDetector();
      qualityDetector.init();
      
      // Initialize overlay manager
      overlayManager = new OverlayManager();
      overlayManager.setCalculator(emissionCalculator);
      overlayManager.setQualityDetector(qualityDetector);
      
      // Get initial quality and update display
      setTimeout(() => {
        const initialQuality = qualityDetector.extractQuality();
        if (initialQuality) {
          qualityDetector.currentQuality = initialQuality;
          overlayManager.onQualityChange(initialQuality);
        }
      }, 1500);
      
      // Also check quality periodically to catch changes
      setInterval(() => {
        const currentQuality = qualityDetector.extractQuality();
        if (currentQuality && currentQuality !== qualityDetector.getCurrentQuality()) {
          qualityDetector.onQualityChange(currentQuality);
        }
      }, 3000);
      
      isInitialized = true;
    } catch (error) {
      console.error('[Hidden Chimney] Initialization error:', error);
    }
  }

  /**
   * Inject overlay HTML into page
   */
  function injectOverlayHTML() {
    // Check if overlay already exists
    if (document.getElementById('hidden-chimney-overlay')) {
      return;
    }

    // Create overlay HTML
    const overlayHTML = `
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
            <button class="hidden-chimney-button hidden-chimney-button-upscale" id="hidden-chimney-upscale-btn" style="display: none;">
              🤖 AI-Video Upscale
            </button>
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
    
    // Create a temporary container to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = overlayHTML;
    const overlayElement = tempDiv.firstElementChild;
    
    // Append to body (CSS will position it fixed)
    document.body.appendChild(overlayElement);
  }

  /**
   * Handle YouTube navigation (SPA)
   */
  function handleNavigation() {
    // Cleanup existing instance
    if (overlayManager) {
      overlayManager.destroy();
      overlayManager = null;
    }
    
    if (qualityDetector) {
      qualityDetector.destroy();
      qualityDetector = null;
    }
    
    isInitialized = false;
    
    // Reinitialize if on watch page
    setTimeout(() => {
      if (window.location.href.includes('/watch')) {
        init();
      }
    }, 500);
  }

  // Listen for YouTube navigation events
  window.addEventListener('yt-navigate-finish', handleNavigation);
  window.addEventListener('yt-page-data-updated', handleNavigation);
  
  // Also listen for popstate (back/forward navigation)
  window.addEventListener('popstate', () => {
    setTimeout(handleNavigation, 300);
  });

  // Initialize on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Also try initializing after a short delay to ensure YouTube is ready
  setTimeout(init, 1000);
})();

