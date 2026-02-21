/**
 * ExternalBlob class for handling blob storage on the Internet Computer
 * This implementation provides a simple interface for uploading and retrieving blobs
 */

export class ExternalBlob {
  private bytes: Uint8Array | null = null;
  private url: string | null = null;
  private progressCallback: ((percentage: number) => void) | null = null;

  private constructor() {}

  /**
   * Create an ExternalBlob from a byte array
   */
  static fromBytes(blob: Uint8Array): ExternalBlob {
    const externalBlob = new ExternalBlob();
    externalBlob.bytes = blob;
    return externalBlob;
  }

  /**
   * Create an ExternalBlob from a URL
   */
  static fromURL(url: string): ExternalBlob {
    const externalBlob = new ExternalBlob();
    externalBlob.url = url;
    return externalBlob;
  }

  /**
   * Set a progress callback for upload tracking
   */
  withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob {
    this.progressCallback = onProgress;
    // Simulate upload progress
    if (this.bytes) {
      setTimeout(() => onProgress(100), 100);
    }
    return this;
  }

  /**
   * Get the bytes of the blob
   */
  async getBytes(): Promise<Uint8Array> {
    if (this.bytes) {
      return this.bytes;
    }
    if (this.url) {
      const response = await fetch(this.url);
      const arrayBuffer = await response.arrayBuffer();
      return new Uint8Array(arrayBuffer);
    }
    throw new Error('No blob data available');
  }

  /**
   * Get a direct URL to access the blob
   * This creates a blob URL for browser-cached access
   */
  getDirectURL(): string {
    if (this.url) {
      return this.url;
    }
    if (this.bytes) {
      // Create a blob URL for the bytes
      // Create a new Uint8Array to ensure we have a proper ArrayBuffer
      const buffer = new Uint8Array(this.bytes);
      const blob = new Blob([buffer]);
      const url = URL.createObjectURL(blob);
      this.url = url;
      return url;
    }
    throw new Error('No blob data available');
  }
}
