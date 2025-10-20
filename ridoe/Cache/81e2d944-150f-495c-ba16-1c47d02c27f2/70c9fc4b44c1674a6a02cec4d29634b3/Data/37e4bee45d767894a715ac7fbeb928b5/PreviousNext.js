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
exports.PreviousNext = void 0;
var __selfType = requireType("./PreviousNext");
function component(target) { target.getTypeName = function () { return __selfType; }; }
let PreviousNext = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var PreviousNext = _classThis = class extends _classSuper {
        constructor() {
            super();
            // Expose the array of SceneObjects to the inspector
            this.sceneObjects = this.sceneObjects;
            this.textObject = this.textObject;
            // Expose the interactable components for the next and previous actions
            this.nextInteractable = this.nextInteractable;
            this.previousInteractable = this.previousInteractable;
        }
        __initialize() {
            super.__initialize();
            // Expose the array of SceneObjects to the inspector
            this.sceneObjects = this.sceneObjects;
            this.textObject = this.textObject;
            // Expose the interactable components for the next and previous actions
            this.nextInteractable = this.nextInteractable;
            this.previousInteractable = this.previousInteractable;
        }
        onAwake() {
            this.createEvent("OnStartEvent").bind(() => {
                this.onStart();
            });
        }
        onStart() {
            // Check if there are any scene objects to navigate
            if (!this.sceneObjects || this.sceneObjects.length === 0) {
                print("No scene objects to navigate.");
                return;
            }
            // Hide all objects initially
            this.sceneObjects.forEach(obj => {
                obj.enabled = false;
                print(`Hidden object: ${obj.name}`);
            });
            // Initialize the navigator with the array of scene objects set in the inspector
            let navigator = new ArrayNavigator(this.sceneObjects);
            // Activate the initial object
            this.activateCurrentObject(navigator.getCurrentItem());
            let onTriggerStartCallbackNext = (event) => {
                let nextItem = navigator.next();
                this.activateCurrentObject(nextItem);
            };
            let onTriggerStartCallbackPrevious = (event) => {
                let previousItem = navigator.previous();
                this.activateCurrentObject(previousItem);
            };
            if (this.nextInteractable) {
                this.nextInteractable.onInteractorTriggerStart(onTriggerStartCallbackNext);
            }
            else {
                print("Next interactable is not defined.");
            }
            if (this.previousInteractable) {
                this.previousInteractable.onInteractorTriggerStart(onTriggerStartCallbackPrevious);
            }
            else {
                print("Previous interactable is not defined.");
            }
        }
        activateCurrentObject(currentObject) {
            // Deactivate all objects
            this.sceneObjects.forEach(obj => {
                obj.enabled = false;
            });
            // Activate the current object
            currentObject.enabled = true;
            print(`Activated object: ${currentObject.name}`);
            // Check if the activated object has a MicrophoneRecorder component and initialize it
            const microphoneRecorder = currentObject.getComponent("Component.ScriptComponent");
            if (microphoneRecorder && microphoneRecorder.initializeMicrophone) {
                print(`Initializing microphone for: ${currentObject.name}`);
                microphoneRecorder.initializeMicrophone();
            }
            // Check if the activated object has an ActivateMicrophoneRecorder component and show its UI
            const activateMicrophoneRecorder = currentObject.getComponent("Component.ScriptComponent");
            if (activateMicrophoneRecorder && activateMicrophoneRecorder.showMicrophoneUI) {
                print(`Showing microphone UI for: ${currentObject.name}`);
                activateMicrophoneRecorder.showMicrophoneUI();
            }
            // Update the text object with the current object's name
            if (this.textObject) {
                this.textObject.text = currentObject.name;
                print(`Updated text object with name: ${currentObject.name}`);
            }
            else {
                print("Text object is not defined.");
            }
        }
    };
    __setFunctionName(_classThis, "PreviousNext");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        PreviousNext = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return PreviousNext = _classThis;
})();
exports.PreviousNext = PreviousNext;
class ArrayNavigator {
    constructor(items) {
        this.items = items;
        this.currentIndex = 0;
    }
    next() {
        this.currentIndex = (this.currentIndex + 1) % this.items.length;
        return this.items[this.currentIndex];
    }
    previous() {
        this.currentIndex =
            (this.currentIndex - 1 + this.items.length) % this.items.length;
        return this.items[this.currentIndex];
    }
    getCurrentItem() {
        return this.items[this.currentIndex];
    }
}
//# sourceMappingURL=PreviousNext.js.map