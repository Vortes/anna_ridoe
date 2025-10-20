// Utility class for handling timeouts in Lens Studio
export class TimeoutManager {
  private static timeouts: Map<string, number> = new Map();
  private static timeoutCounter = 0;

  public static setTimeout(callback: () => void, delay: number): string {
    const id = `timeout_${++this.timeoutCounter}`;
    
    // Store the timeout ID
    this.timeouts.set(id, delay);
    
    // Use Lens Studio's built-in timing if available, otherwise simulate
    if (typeof (global as any).setTimeout !== 'undefined') {
      const timeoutId = (global as any).setTimeout(callback, delay);
      this.timeouts.set(id, timeoutId as any);
    } else {
      // Fallback: simulate timeout using update events
      this.simulateTimeout(id, callback, delay);
    }
    
    return id;
  }

  public static clearTimeout(id: string): void {
    if (this.timeouts.has(id)) {
      const timeoutId = this.timeouts.get(id);
      if (typeof (global as any).clearTimeout !== 'undefined') {
        (global as any).clearTimeout(timeoutId as any);
      }
      this.timeouts.delete(id);
    }
  }

  private static simulateTimeout(id: string, callback: () => void, delay: number): void {
    // Simple simulation using a counter
    let elapsed = 0;
    const checkInterval = 100; // Check every 100ms
    
    const checkTimeout = () => {
      elapsed += checkInterval;
      if (elapsed >= delay) {
        callback();
        this.timeouts.delete(id);
      } else if (this.timeouts.has(id)) {
        // Continue checking
        TimeoutManager.setTimeout(checkTimeout, checkInterval);
      }
    };
    
    // Start the simulation
    TimeoutManager.setTimeout(checkTimeout, checkInterval);
  }
}

// Global timeout functions for compatibility
declare global {
  function setTimeout(callback: () => void, delay: number): string;
  function clearTimeout(id: string): void;
}

// Provide global timeout functions
if (typeof global !== 'undefined') {
  (global as any).setTimeout = TimeoutManager.setTimeout;
  (global as any).clearTimeout = TimeoutManager.clearTimeout;
}
