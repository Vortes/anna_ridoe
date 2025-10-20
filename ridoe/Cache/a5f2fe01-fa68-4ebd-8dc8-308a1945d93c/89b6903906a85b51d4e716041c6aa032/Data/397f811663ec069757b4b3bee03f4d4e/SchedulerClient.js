"use strict";
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerClient = void 0;
var __selfType = requireType("./SchedulerClient");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Events_1 = require("./Events");
let SchedulerClient = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var SchedulerClient = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.apiBaseUrl = this.apiBaseUrl;
            // Events
            this.kittyArrived = new Events_1.default();
            this.kittyDeparted = new Events_1.default();
            this.travelUpdate = new Events_1.default();
            this.deliveryStatusChanged = new Events_1.default();
            this.currentPairCode = "";
            this.activeDeliveries = [];
            this.travelUpdates = [];
            // Pre-generated travel responses
            this.travelResponses = [
                { location: "Central Park", description: "Kitty is taking a leisurely stroll through the park, stopping to watch the birds.", emoji: "🐦" },
                { location: "Coffee Shop", description: "Kitty found a cozy spot near the window, watching people go by.", emoji: "☕" },
                { location: "Library", description: "Kitty is quietly exploring the bookshelves, being very careful not to disturb anyone.", emoji: "📚" },
                { location: "Garden", description: "Kitty discovered a sunny patch of grass and is basking in the warmth.", emoji: "🌞" },
                { location: "Playground", description: "Kitty is watching children play, tail swishing with curiosity.", emoji: "🎠" },
                { location: "Market", description: "Kitty is weaving through the stalls, sniffing at interesting smells.", emoji: "🛒" },
                { location: "Bridge", description: "Kitty paused on the bridge to watch the water flow underneath.", emoji: "🌉" },
                { location: "Fountain", description: "Kitty is sitting by the fountain, listening to the gentle water sounds.", emoji: "⛲" },
                { location: "Museum", description: "Kitty is quietly exploring the exhibits, being very respectful.", emoji: "🏛️" },
                { location: "Train Station", description: "Kitty is waiting patiently, watching trains come and go.", emoji: "🚂" }
            ];
        }
        __initialize() {
            super.__initialize();
            this.apiBaseUrl = this.apiBaseUrl;
            // Events
            this.kittyArrived = new Events_1.default();
            this.kittyDeparted = new Events_1.default();
            this.travelUpdate = new Events_1.default();
            this.deliveryStatusChanged = new Events_1.default();
            this.currentPairCode = "";
            this.activeDeliveries = [];
            this.travelUpdates = [];
            // Pre-generated travel responses
            this.travelResponses = [
                { location: "Central Park", description: "Kitty is taking a leisurely stroll through the park, stopping to watch the birds.", emoji: "🐦" },
                { location: "Coffee Shop", description: "Kitty found a cozy spot near the window, watching people go by.", emoji: "☕" },
                { location: "Library", description: "Kitty is quietly exploring the bookshelves, being very careful not to disturb anyone.", emoji: "📚" },
                { location: "Garden", description: "Kitty discovered a sunny patch of grass and is basking in the warmth.", emoji: "🌞" },
                { location: "Playground", description: "Kitty is watching children play, tail swishing with curiosity.", emoji: "🎠" },
                { location: "Market", description: "Kitty is weaving through the stalls, sniffing at interesting smells.", emoji: "🛒" },
                { location: "Bridge", description: "Kitty paused on the bridge to watch the water flow underneath.", emoji: "🌉" },
                { location: "Fountain", description: "Kitty is sitting by the fountain, listening to the gentle water sounds.", emoji: "⛲" },
                { location: "Museum", description: "Kitty is quietly exploring the exhibits, being very respectful.", emoji: "🏛️" },
                { location: "Train Station", description: "Kitty is waiting patiently, watching trains come and go.", emoji: "🚂" }
            ];
        }
        onAwake() {
            this.initializeScheduler();
        }
        initializeScheduler() {
            console.log("SchedulerClient initialized");
        }
        setPairCode(pairCode) {
            this.currentPairCode = pairCode;
        }
        getActiveDeliveries() {
            return [...this.activeDeliveries];
        }
        getTravelUpdates(messageId) {
            return this.travelUpdates.filter(update => update.messageId === messageId);
        }
        getDeliveryStatus(messageId) {
            return this.activeDeliveries.find(d => d.messageId === messageId);
        }
        async markDeliveryAsRead(messageId) {
            try {
                const delivery = this.activeDeliveries.find(d => d.messageId === messageId);
                if (delivery) {
                    delivery.status = 'read';
                    this.deliveryStatusChanged.invoke(delivery);
                }
                return true;
            }
            catch (error) {
                console.error("Failed to mark delivery as read:", error);
                return false;
            }
        }
    };
    __setFunctionName(_classThis, "SchedulerClient");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        SchedulerClient = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return SchedulerClient = _classThis;
})();
exports.SchedulerClient = SchedulerClient;
//# sourceMappingURL=SchedulerClient.js.map