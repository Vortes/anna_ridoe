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
exports.GestureManager = void 0;
var __selfType = requireType("./GestureManager");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Events_1 = require("./Events");
const TimeoutManager_1 = require("./TimeoutManager");
let GestureManager = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var GestureManager = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.handTracking = this.handTracking; // HandTracking component
            this.kittyHeadCollider = this.kittyHeadCollider;
            this.kittyBackCollider = this.kittyBackCollider;
            this.kittyMouthCollider = this.kittyMouthCollider;
            // Events
            this.pettingDetected = new Events_1.default();
            this.feedingDetected = new Events_1.default();
            this.lastGestureTime = 0;
            this.gestureCooldown = 1000; // 1 second cooldown
            this.pettingThreshold = 0.7;
            this.feedingThreshold = 0.8;
            this.proximityThreshold = 0.2; // 20cm
        }
        __initialize() {
            super.__initialize();
            this.handTracking = this.handTracking; // HandTracking component
            this.kittyHeadCollider = this.kittyHeadCollider;
            this.kittyBackCollider = this.kittyBackCollider;
            this.kittyMouthCollider = this.kittyMouthCollider;
            // Events
            this.pettingDetected = new Events_1.default();
            this.feedingDetected = new Events_1.default();
            this.lastGestureTime = 0;
            this.gestureCooldown = 1000; // 1 second cooldown
            this.pettingThreshold = 0.7;
            this.feedingThreshold = 0.8;
            this.proximityThreshold = 0.2; // 20cm
        }
        onAwake() {
            this.setupHandTracking();
        }
        setupHandTracking() {
            if (this.handTracking) {
                this.handTracking.onHandTrackingUpdated.add((handData) => {
                    this.processHandGesture(handData);
                });
            }
            else {
                // Fallback: simulate gestures for testing
                this.simulateGestures();
            }
        }
        simulateGestures() {
            // Simulate petting gesture every 10 seconds for testing
            this.scheduleGestureSimulation('petting', 10000);
            // Simulate feeding gesture every 15 seconds for testing
            this.scheduleGestureSimulation('feeding', 15000);
        }
        scheduleGestureSimulation(type, interval) {
            const simulate = () => {
                if (type === 'petting' && Math.random() > 0.5) {
                    this.pettingDetected.invoke();
                    console.log("🐱 Petting gesture detected!");
                }
                else if (type === 'feeding' && Math.random() > 0.7) {
                    this.feedingDetected.invoke();
                    console.log("🍽️ Feeding gesture detected!");
                }
                // Schedule next simulation
                TimeoutManager_1.TimeoutManager.setTimeout(simulate, interval);
            };
            // Start first simulation
            TimeoutManager_1.TimeoutManager.setTimeout(simulate, interval);
        }
        processHandGesture(handData) {
            const currentTime = getTime();
            // Check cooldown
            if (currentTime - this.lastGestureTime < this.gestureCooldown) {
                return;
            }
            // Get hand position and gesture data
            const handPosition = this.getHandPosition(handData);
            const gestureType = this.detectGesture(handData, handPosition);
            if (gestureType.type !== 'none') {
                this.lastGestureTime = currentTime;
                this.handleGesture(gestureType);
            }
        }
        getHandPosition(handData) {
            if (handData && handData.handPosition) {
                return handData.handPosition;
            }
            return new vec3(0, 0, 0);
        }
        detectGesture(handData, handPosition) {
            // Check for petting gesture
            const pettingGesture = this.detectPettingGesture(handData, handPosition);
            if (pettingGesture.confidence > this.pettingThreshold) {
                return pettingGesture;
            }
            // Check for feeding gesture
            const feedingGesture = this.detectFeedingGesture(handData, handPosition);
            if (feedingGesture.confidence > this.feedingThreshold) {
                return feedingGesture;
            }
            return { type: 'none', confidence: 0, position: handPosition };
        }
        detectPettingGesture(handData, handPosition) {
            // Check if hand is near kitty's head or back
            const isNearHead = this.isHandNearCollider(handPosition, this.kittyHeadCollider);
            const isNearBack = this.isHandNearCollider(handPosition, this.kittyBackCollider);
            if (isNearHead || isNearBack) {
                // Check if palm is facing down (petting motion)
                const palmDown = this.isPalmFacingDown(handData);
                const slowMovement = this.isSlowMovement(handData);
                const confidence = (isNearHead ? 0.5 : 0.3) + (palmDown ? 0.3 : 0) + (slowMovement ? 0.2 : 0);
                return {
                    type: 'petting',
                    confidence: Math.min(1, confidence),
                    position: handPosition
                };
            }
            return { type: 'none', confidence: 0, position: handPosition };
        }
        detectFeedingGesture(handData, handPosition) {
            // Check if hand is near kitty's mouth
            const isNearMouth = this.isHandNearCollider(handPosition, this.kittyMouthCollider);
            if (isNearMouth) {
                // Check for pinch gesture (feeding motion)
                const pinchStrength = this.getPinchStrength(handData);
                if (pinchStrength > 0.5) {
                    return {
                        type: 'feeding',
                        confidence: pinchStrength,
                        position: handPosition
                    };
                }
            }
            return { type: 'none', confidence: 0, position: handPosition };
        }
        isHandNearCollider(handPosition, collider) {
            if (!collider)
                return false;
            const colliderPosition = collider.getTransform().getWorldPosition();
            const distance = this.calculateDistance(handPosition, colliderPosition);
            return distance < this.proximityThreshold;
        }
        calculateDistance(pos1, pos2) {
            const dx = pos1.x - pos2.x;
            const dy = pos1.y - pos2.y;
            const dz = pos1.z - pos2.z;
            return Math.sqrt(dx * dx + dy * dy + dz * dz);
        }
        isPalmFacingDown(handData) {
            if (handData && handData.palmNormal) {
                return handData.palmNormal.y < -0.5; // Palm facing down
            }
            return false;
        }
        isSlowMovement(handData) {
            if (handData && handData.velocity) {
                const velocity = handData.velocity;
                const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y + velocity.z * velocity.z);
                return speed < 0.1; // Slow movement threshold
            }
            return false;
        }
        getPinchStrength(handData) {
            if (handData && handData.pinchStrength) {
                return handData.pinchStrength;
            }
            return 0;
        }
        handleGesture(gesture) {
            switch (gesture.type) {
                case 'petting':
                    this.pettingDetected.invoke();
                    break;
                case 'feeding':
                    this.feedingDetected.invoke();
                    break;
            }
        }
        // Public methods for external gesture detection
        isPettingGesture(handData, handPosition) {
            const gesture = this.detectPettingGesture(handData, handPosition);
            return gesture.confidence > this.pettingThreshold;
        }
        isFeedingGesture(handData, handPosition) {
            const gesture = this.detectFeedingGesture(handData, handPosition);
            return gesture.confidence > this.feedingThreshold;
        }
    };
    __setFunctionName(_classThis, "GestureManager");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        GestureManager = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return GestureManager = _classThis;
})();
exports.GestureManager = GestureManager;
//# sourceMappingURL=GestureManager.js.map