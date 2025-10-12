/**
 * Motion detection utilities using histogram comparison
 */

/**
 * Calculate grayscale histogram from ImageData
 * Returns array of 256 values (one for each brightness level)
 */
export function calculateHistogram(imageData: ImageData): number[] {
  const histogram = new Array(256).fill(0);
  const data = imageData.data;

  // Process every pixel (RGBA format)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Convert to grayscale using standard weights
    const gray = Math.floor(0.299 * r + 0.587 * g + 0.114 * b);
    histogram[gray]++;
  }

  return histogram;
}

/**
 * Compare two histograms and return difference score (0-1)
 * Higher score means more difference
 */
export function compareHistograms(hist1: number[], hist2: number[]): number {
  if (hist1.length !== hist2.length) {
    throw new Error('Histograms must have the same length');
  }

  let totalDiff = 0;
  let totalPixels = 0;

  for (let i = 0; i < hist1.length; i++) {
    totalDiff += Math.abs(hist1[i] - hist2[i]);
    totalPixels += hist1[i];
  }

  // Normalize to 0-1 range
  return totalPixels > 0 ? totalDiff / (2 * totalPixels) : 0;
}

/**
 * Motion detector class to track changes between frames
 */
export class MotionDetector {
  private previousHistogram: number[] | null = null;
  private threshold: number;

  /**
   * @param threshold - Difference threshold to trigger motion (0-1, default 0.15)
   */
  constructor(threshold: number = 0.15) {
    this.threshold = threshold;
  }

  /**
   * Process a frame and detect if there's significant motion
   * @returns true if motion detected, false otherwise
   */
  detectMotion(imageData: ImageData): boolean {
    const currentHistogram = calculateHistogram(imageData);

    if (!this.previousHistogram) {
      console.log("🎬 MotionDetector: First frame captured, initializing...");
      this.previousHistogram = currentHistogram;
      return false;
    }

    const difference = compareHistograms(this.previousHistogram, currentHistogram);
    this.previousHistogram = currentHistogram;

    // Only log when motion detected
    if (difference > this.threshold) {
      console.log(`📈 Histogram difference: ${(difference * 100).toFixed(2)}% (threshold: ${(this.threshold * 100).toFixed(0)}%)`);
    }

    return difference > this.threshold;
  }

  /**
   * Reset the detector (clear previous frame)
   */
  reset(): void {
    this.previousHistogram = null;
  }

  /**
   * Update the motion threshold
   */
  setThreshold(threshold: number): void {
    this.threshold = threshold;
  }
}
