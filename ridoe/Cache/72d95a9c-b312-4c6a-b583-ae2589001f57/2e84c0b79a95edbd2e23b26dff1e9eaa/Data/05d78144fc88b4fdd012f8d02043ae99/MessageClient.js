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
exports.MessageClient = void 0;
var __selfType = requireType("./MessageClient");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Events_1 = require("./Events");
let MessageClient = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var MessageClient = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.apiBaseUrl = this.apiBaseUrl;
            // Events
            this.messageSent = new Events_1.default();
            this.messageReceived = new Events_1.default();
            this.uploadProgress = new Events_1.default();
            this.error = new Events_1.default();
            this.currentPairCode = "";
            this.messages = [];
        }
        __initialize() {
            super.__initialize();
            this.apiBaseUrl = this.apiBaseUrl;
            // Events
            this.messageSent = new Events_1.default();
            this.messageReceived = new Events_1.default();
            this.uploadProgress = new Events_1.default();
            this.error = new Events_1.default();
            this.currentPairCode = "";
            this.messages = [];
        }
        onAwake() {
            // Initialize message client
            console.log("📨 MessageClient initialized");
        }
        async sendMessage(request) {
            try {
                // Generate message ID
                const messageId = this.generateMessageId();
                // Calculate ETA (12-36 hours from now)
                const eta = this.calculateETA();
                // Create message object
                const message = {
                    id: messageId,
                    pairCode: request.pairCode,
                    senderName: request.senderName,
                    voiceUrl: request.voiceUrl,
                    photoUrl: request.photoUrl,
                    textNote: request.textNote,
                    sentAt: new Date().toISOString(),
                    eta: eta,
                    status: 'traveling'
                };
                // For MVP, simulate success
                this.messages.push(message);
                this.messageSent.invoke(message);
                console.log("📤 Message sent:", message);
                return true;
            }
            catch (error) {
                this.error.invoke(`Send message error: ${error}`);
                return false;
            }
        }
        async getMessages(pairCode) {
            try {
                // Return messages for this pair
                const pairMessages = this.messages.filter(msg => msg.pairCode === pairCode);
                console.log(`📨 Retrieved ${pairMessages.length} messages for pair ${pairCode}`);
                return pairMessages;
            }
            catch (error) {
                this.error.invoke(`Get messages error: ${error}`);
                return [];
            }
        }
        async getArrivedMessages(pairCode) {
            try {
                const arrivedMessages = this.messages.filter(msg => msg.pairCode === pairCode && msg.status === 'arrived');
                console.log(`📨 Retrieved ${arrivedMessages.length} arrived messages`);
                return arrivedMessages;
            }
            catch (error) {
                this.error.invoke(`Get arrived messages error: ${error}`);
                return [];
            }
        }
        async markMessageAsRead(messageId) {
            try {
                const message = this.messages.find(m => m.id === messageId);
                if (message) {
                    message.status = 'read';
                    console.log(`📨 Message ${messageId} marked as read`);
                    return true;
                }
                return false;
            }
            catch (error) {
                this.error.invoke(`Mark message as read error: ${error}`);
                return false;
            }
        }
        generateMessageId() {
            return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
        getMessagesForPair(pairCode) {
            return this.messages.filter(m => m.pairCode === pairCode);
        }
        getUnreadMessages(pairCode) {
            return this.messages.filter(m => m.pairCode === pairCode &&
                m.status === 'arrived');
        }
        setPairCode(pairCode) {
            this.currentPairCode = pairCode;
            console.log(`📨 Pair code set to: ${pairCode}`);
        }
        // MVP helper methods
        simulateMessageArrival(pairCode, senderName) {
            const message = {
                id: this.generateMessageId(),
                pairCode: pairCode,
                senderName: senderName,
                textNote: "Hello from your friend! 🐱",
                sentAt: new Date().toISOString(),
                eta: new Date().toISOString(),
                status: 'arrived'
            };
            this.messages.push(message);
            this.messageReceived.invoke(message);
            console.log("📨 Simulated message arrival:", message);
        }
    };
    __setFunctionName(_classThis, "MessageClient");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MessageClient = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MessageClient = _classThis;
})();
exports.MessageClient = MessageClient;
//# sourceMappingURL=MessageClient.js.map