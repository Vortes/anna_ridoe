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
exports.BackpackUI = void 0;
var __selfType = requireType("./BackpackUI");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Events_1 = require("./Events");
const TimeoutManager_1 = require("./TimeoutManager");
let BackpackUI = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var BackpackUI = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.backpackContainer = this.backpackContainer;
            this.recordButton = this.recordButton;
            this.photoButton = this.photoButton;
            this.sendButton = this.sendButton;
            this.closeButton = this.closeButton;
            this.microphoneRecorder = this.microphoneRecorder;
            this.debugText = this.debugText;
            // Events
            this.backpackOpened = new Events_1.default();
            this.backpackClosed = new Events_1.default();
            this.messageSelected = new Events_1.default();
            this.isVisible = false;
            this.currentMessages = [];
            this.currentPairCode = "";
            this.isRecording = false;
        }
        __initialize() {
            super.__initialize();
            this.backpackContainer = this.backpackContainer;
            this.recordButton = this.recordButton;
            this.photoButton = this.photoButton;
            this.sendButton = this.sendButton;
            this.closeButton = this.closeButton;
            this.microphoneRecorder = this.microphoneRecorder;
            this.debugText = this.debugText;
            // Events
            this.backpackOpened = new Events_1.default();
            this.backpackClosed = new Events_1.default();
            this.messageSelected = new Events_1.default();
            this.isVisible = false;
            this.currentMessages = [];
            this.currentPairCode = "";
            this.isRecording = false;
        }
        onAwake() {
            this.initializeBackpack();
            this.setupEventListeners();
        }
        initializeBackpack() {
            // Hide backpack initially
            if (this.backpackContainer) {
                this.backpackContainer.enabled = false;
            }
            this.isVisible = false;
            console.log("🎒 BackpackUI initialized");
        }
        setupEventListeners() {
            // Record button
            if (this.recordButton) {
                this.recordButton.onTriggerStart.add(() => {
                    this.startRecording();
                });
                this.recordButton.onTriggerEnd.add(() => {
                    this.stopRecording();
                });
            }
            // Photo button
            if (this.photoButton) {
                this.photoButton.onTriggerStart.add(() => {
                    this.takePhoto();
                });
            }
            // Send button
            if (this.sendButton) {
                this.sendButton.onTriggerStart.add(() => {
                    this.sendMessage();
                });
            }
            // Close button
            if (this.closeButton) {
                this.closeButton.onTriggerStart.add(() => {
                    this.hide();
                });
            }
        }
        show(pairCode = "") {
            if (pairCode) {
                this.currentPairCode = pairCode;
            }
            if (this.backpackContainer) {
                this.backpackContainer.enabled = true;
            }
            this.isVisible = true;
            this.backpackOpened.invoke();
            this.updateDebugText("🎒 Backpack opened - Ready to create message!");
            console.log("🎒 Backpack opened");
        }
        hide() {
            if (this.backpackContainer) {
                this.backpackContainer.enabled = false;
            }
            this.isVisible = false;
            this.backpackClosed.invoke();
            console.log("🎒 Backpack closed");
        }
        toggle(pairCode = "") {
            if (this.isVisible) {
                this.hide();
            }
            else {
                this.show(pairCode);
            }
        }
        startRecording() {
            if (this.microphoneRecorder) {
                this.microphoneRecorder.recordMicrophoneAudio(true);
                this.isRecording = true;
                this.updateDebugText("🎤 Recording... Tap to stop");
            }
            else {
                this.updateDebugText("🎤 Simulating recording...");
                this.isRecording = true;
                this.scheduleAutoStop();
            }
        }
        stopRecording() {
            if (this.microphoneRecorder) {
                this.microphoneRecorder.recordMicrophoneAudio(false);
            }
            this.isRecording = false;
            this.updateDebugText("✅ Recording complete! Ready to send.");
        }
        scheduleAutoStop() {
            // Auto-stop after 3 seconds for demo
            const autoStop = () => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            };
            TimeoutManager_1.TimeoutManager.setTimeout(autoStop, 3000);
        }
        scheduleMessageDelivery() {
            // Simulate message delivery after 2 seconds
            const deliverMessage = () => {
                this.hide();
                this.updateDebugText("✅ Message delivered successfully!");
            };
            TimeoutManager_1.TimeoutManager.setTimeout(deliverMessage, 2000);
        }
        takePhoto() {
            // Simulate photo capture
            this.updateDebugText("📸 Photo captured! Ready to send.");
            console.log("📸 Photo taken");
        }
        async sendMessage() {
            if (!this.currentPairCode) {
                this.updateDebugText("❌ Cannot send: No pair code");
                return;
            }
            try {
                // Create mock message for MVP
                const message = {
                    id: `msg_${Date.now()}`,
                    pairCode: this.currentPairCode,
                    senderName: "You",
                    voiceUrl: this.isRecording ? "mock_voice_url" : undefined,
                    photoUrl: "mock_photo_url",
                    textNote: "Hello from Kitty Messenger! 🐱",
                    sentAt: new Date().toISOString(),
                    eta: this.calculateETA(),
                    status: 'traveling'
                };
                this.updateDebugText("📤 Message sent! Kitty is traveling...");
                console.log("📤 Message sent:", message);
                // Simulate sending delay
                this.scheduleMessageDelivery();
            }
            catch (error) {
                this.updateDebugText(`❌ Send error: ${error}`);
            }
        }
        calculateETA() {
            // Random delay between 12-36 hours
            const minHours = 12;
            const maxHours = 36;
            const delayHours = minHours + Math.random() * (maxHours - minHours);
            const eta = new Date();
            eta.setHours(eta.getHours() + delayHours);
            return eta.toISOString();
        }
        updateDebugText(text) {
            if (this.debugText) {
                this.debugText.text = text;
            }
            console.log("BackpackUI:", text);
        }
        addMessage(message) {
            this.currentMessages.push(message);
        }
        removeMessage(messageId) {
            this.currentMessages = this.currentMessages.filter(m => m.id !== messageId);
        }
        getCurrentMessages() {
            return [...this.currentMessages];
        }
        isBackpackVisible() {
            return this.isVisible;
        }
    };
    __setFunctionName(_classThis, "BackpackUI");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        BackpackUI = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return BackpackUI = _classThis;
})();
exports.BackpackUI = BackpackUI;
//# sourceMappingURL=BackpackUI.js.map