"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Event {
    constructor(...callbacks) {
        this.subscribers = callbacks.filter((cb) => cb !== undefined);
    }
    /**
     * Register an event handler
     *
     * @param handler to register
     */
    add(handler) {
        this.subscribers.push(handler);
    }
    /**
     * Unregister an event handler
     *
     * @param handler to remove
     */
    remove(handler) {
        this.subscribers = this.subscribers.filter((h) => {
            return h !== handler;
        });
    }
    /**
     * Invoke the event and notify handlers
     *
     * @param arg Event args to pass to the handlers
     */
    invoke(arg) {
        this.subscribers.forEach((handler) => {
            handler(arg);
        });
    }
}
exports.default = Event;
//# sourceMappingURL=Events.js.map