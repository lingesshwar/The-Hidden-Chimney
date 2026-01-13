/**
 * Carbon Emission Calculator
 * Calculates CO₂ emissions based on video streaming quality
 */

class EmissionCalculator {
  constructor() {
    // Emission factors in g CO₂ per minute for each resolution
    this.emissionFactors = {
      '144p': 0.15,
      '240p': 0.25,
      '480p': 0.45,
      '720p': 0.85,
      '1080p': 1.50,
      '1440p': 2.20,
      '2160p': 3.50
    };

    // Quality tiers for optimization suggestions
    this.qualityTiers = ['144p', '240p', '480p', '720p', '1080p', '1440p', '2160p'];
  }

  /**
   * Get emission rate for a given quality
   * @param {string} quality - Video quality (e.g., '720p')
   * @returns {number} Emission in g CO₂/min
   */
  getEmission(quality) {
    const normalizedQuality = this.normalizeQuality(quality);
    return this.emissionFactors[normalizedQuality] || 0;
  }

  /**
   * Normalize quality string to match our emission factors
   * @param {string} quality - Quality string from YouTube
   * @returns {string} Normalized quality string
   */
  normalizeQuality(quality) {
    if (!quality) return '480p';
    
    const qualityStr = quality.toString().toLowerCase();
    
    // Handle various YouTube quality formats (check higher qualities first)
    if (qualityStr.includes('2160') || qualityStr.includes('4k')) return '2160p';
    if (qualityStr.includes('1440') || qualityStr.includes('2k')) return '1440p';
    if (qualityStr.includes('1080') || qualityStr === 'hd1080') return '1080p';
    if (qualityStr.includes('720') || qualityStr === 'large') return '720p';
    if (qualityStr.includes('480') || qualityStr === 'medium') return '480p';
    if (qualityStr.includes('240') || qualityStr === 'small') return '240p';
    if (qualityStr.includes('144') || qualityStr === 'tiny') return '144p';
    
    // Default fallback
    return '480p';
  }

  /**
   * Get optimized quality (next lower tier)
   * @param {string} currentQuality - Current video quality
   * @returns {string} Optimized quality suggestion
   */
  getOptimizedQuality(currentQuality) {
    const normalized = this.normalizeQuality(currentQuality);
    const currentIndex = this.qualityTiers.indexOf(normalized);
    
    if (currentIndex <= 0) {
      // Already at lowest quality
      return normalized;
    }
    
    return this.qualityTiers[currentIndex - 1];
  }

  /**
   * Calculate optimized emission
   * @param {string} currentQuality - Current video quality
   * @returns {number} Optimized emission in g CO₂/min
   */
  getOptimizedEmission(currentQuality) {
    const optimizedQuality = this.getOptimizedQuality(currentQuality);
    return this.getEmission(optimizedQuality);
  }

  /**
   * Get emission reduction percentage
   * @param {string} currentQuality - Current video quality
   * @returns {number} Reduction percentage
   */
  getReductionPercentage(currentQuality) {
    const currentEmission = this.getEmission(currentQuality);
    const optimizedEmission = this.getOptimizedEmission(currentQuality);
    
    if (currentEmission === 0) return 0;
    
    const reduction = ((currentEmission - optimizedEmission) / currentEmission) * 100;
    return Math.max(0, Math.round(reduction));
  }

  /**
   * Get AI upscale emission (480p streamed, but upscaled to look like higher quality)
   * @returns {number} Emission for AI upscaled video (uses 480p emission)
   */
  getAIUpscaleEmission() {
    // AI upscaling uses 480p streaming but provides visual quality of 1080p+
    return this.getEmission('480p');
  }

  /**
   * Get AI upscale visual quality (what it looks like)
   * @param {string} currentQuality - Current video quality
   * @returns {string} Visual quality after AI upscaling
   */
  getAIUpscaleVisualQuality(currentQuality) {
    // AI upscaling from 480p can make it look like 1080p or better
    const normalized = this.normalizeQuality(currentQuality);
    if (normalized === '144p' || normalized === '240p') {
      return '720p+';
    }
    return '1080p+';
  }

  /**
   * Check if AI upscale is applicable (quality < 720p)
   * @param {string} currentQuality - Current video quality
   * @returns {boolean} True if AI upscale can be applied
   */
  canUseAIUpscale(currentQuality) {
    const normalized = this.normalizeQuality(currentQuality);
    const qualityIndex = this.qualityTiers.indexOf(normalized);
    const minIndex = this.qualityTiers.indexOf('720p');
    return qualityIndex < minIndex && qualityIndex >= 0;
  }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.EmissionCalculator = EmissionCalculator;
}

