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
exports.KittyController = void 0;
var __selfType = requireType("./KittyController");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Events_1 = require("./Events");
const TimeoutManager_1 = require("./TimeoutManager");
let KittyController = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var KittyController = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.kittyInteractable = this.kittyInteractable;
            this.gestureManager = this.gestureManager;
            this.backpackUI = this.backpackUI;
            this.pairCode = this.pairCode;
            this.userName = this.userName;
            this.kittyState = {
                isActive: false,
                happiness: 50,
                hunger: 50,
                isTraveling: false,
                currentLocation: "home"
            };
            // Events
            this.kittyArrived = new Events_1.default();
            this.kittyDeparted = new Events_1.default();
            this.messageReceived = new Events_1.default();
            this.pettingDetected = new Events_1.default();
            this.feedingDetected = new Events_1.default();
        }
        __initialize() {
            super.__initialize();
            this.kittyInteractable = this.kittyInteractable;
            this.gestureManager = this.gestureManager;
            this.backpackUI = this.backpackUI;
            this.pairCode = this.pairCode;
            this.userName = this.userName;
            this.kittyState = {
                isActive: false,
                happiness: 50,
                hunger: 50,
                isTraveling: false,
                currentLocation: "home"
            };
            // Events
            this.kittyArrived = new Events_1.default();
            this.kittyDeparted = new Events_1.default();
            this.messageReceived = new Events_1.default();
            this.pettingDetected = new Events_1.default();
            this.feedingDetected = new Events_1.default();
        }
        onAwake() {
            this.initializeKitty();
            this.setupEventListeners();
        }
        initializeKitty() {
            // Initialize kitty in idle state
            this.kittyState.isActive = false;
            this.kittyState.isTraveling = false;
            console.log("🐱 Kitty initialized in idle state");
        }
        setupEventListeners() {
            // Kitty interaction
            if (this.kittyInteractable) {
                this.kittyInteractable.onTriggerStart.add(() => {
                    this.onKittyTouched();
                });
            }
            // Gesture events
            if (this.gestureManager) {
                this.gestureManager.pettingDetected.add(() => {
                    this.onPettingDetected();
                });
                this.gestureManager.feedingDetected.add(() => {
                    this.onFeedingDetected();
                });
            }
        }
        onKittyTouched() {
            if (!this.kittyState.isActive) {
                this.activateKitty();
            }
            else {
                this.openBackpack();
            }
        }
        activateKitty() {
            this.kittyState.isActive = true;
            // Show arrival message
            this.kittyArrived.invoke(this.kittyState);
            console.log("🐱 Kitty activated!");
        }
        onPettingDetected() {
            // Increase happiness
            this.kittyState.happiness = Math.min(100, this.kittyState.happiness + 10);
            // Trigger heart VFX
            this.pettingDetected.invoke();
            console.log(`🐱 Petting detected! Happiness: ${this.kittyState.happiness}`);
        }
        onFeedingDetected() {
            // Increase hunger satisfaction
            this.kittyState.hunger = Math.min(100, this.kittyState.hunger + 15);
            this.feedingDetected.invoke();
            console.log(`🍽️ Feeding detected! Hunger: ${this.kittyState.hunger}`);
        }
        openBackpack() {
            if (this.backpackUI) {
                this.backpackUI.show(this.pairCode);
            }
            else {
                console.log("🎒 Backpack not available");
            }
        }
        // Public methods
        getState() {
            return { ...this.kittyState };
        }
        updateState(newState) {
            this.kittyState = { ...this.kittyState, ...newState };
        }
        sendMessage(voiceUrl, photoUrl, textNote) {
            // Send message implementation
            console.log("📤 Sending message:", { voiceUrl, photoUrl, textNote });
            // Simulate kitty departing
            this.kittyState.isTraveling = true;
            this.kittyState.isActive = false;
            this.kittyDeparted.invoke();
            // Simulate arrival after delay
            this.scheduleKittyArrival();
        }
        scheduleKittyArrival() {
            // Simulate kitty arrival after 5 seconds
            const arrive = () => {
                this.kittyState.isTraveling = false;
                this.kittyState.isActive = true;
                this.kittyArrived.invoke(this.kittyState);
            };
            TimeoutManager_1.TimeoutManager.setTimeout(arrive, 5000); // 5 second demo delay
        }
        simulateMessageArrival(message) {
            this.messageReceived.invoke(message);
            this.kittyState.isTraveling = false;
            this.kittyState.isActive = true;
            this.kittyArrived.invoke(this.kittyState);
        }
    };
    __setFunctionName(_classThis, "KittyController");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        KittyController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return KittyController = _classThis;
})();
exports.KittyController = KittyController;
//# sourceMappingURL=KittyController.js.map