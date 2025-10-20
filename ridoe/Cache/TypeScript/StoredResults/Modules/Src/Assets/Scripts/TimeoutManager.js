"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeoutManager = void 0;
// Utility class for handling timeouts in Lens Studio
class TimeoutManager {
    static setTimeout(callback, delay) {
        const id = `timeout_${++this.timeoutCounter}`;
        // Store the timeout ID
        this.timeouts.set(id, delay);
        // Use Lens Studio's built-in timing if available, otherwise simulate
        if (typeof global.setTimeout !== 'undefined') {
            const timeoutId = global.setTimeout(callback, delay);
            this.timeouts.set(id, timeoutId);
        }
        else {
            // Fallback: simulate timeout using update events
            this.simulateTimeout(id, callback, delay);
        }
        return id;
    }
    static clearTimeout(id) {
        if (this.timeouts.has(id)) {
            const timeoutId = this.timeouts.get(id);
            if (typeof global.clearTimeout !== 'undefined') {
                global.clearTimeout(timeoutId);
            }
            this.timeouts.delete(id);
        }
    }
    static simulateTimeout(id, callback, delay) {
        // Simple simulation using a counter
        let elapsed = 0;
        const checkInterval = 100; // Check every 100ms
        const checkTimeout = () => {
            elapsed += checkInterval;
            if (elapsed >= delay) {
                callback();
                this.timeouts.delete(id);
            }
            else if (this.timeouts.has(id)) {
                // Continue checking
                TimeoutManager.setTimeout(checkTimeout, checkInterval);
            }
        };
        // Start the simulation
        TimeoutManager.setTimeout(checkTimeout, checkInterval);
    }
}
exports.TimeoutManager = TimeoutManager;
TimeoutManager.timeouts = new Map();
TimeoutManager.timeoutCounter = 0;
// Provide global timeout functions
if (typeof global !== 'undefined') {
    global.setTimeout = TimeoutManager.setTimeout;
    global.clearTimeout = TimeoutManager.clearTimeout;
}
//# sourceMappingURL=TimeoutManager.js.map