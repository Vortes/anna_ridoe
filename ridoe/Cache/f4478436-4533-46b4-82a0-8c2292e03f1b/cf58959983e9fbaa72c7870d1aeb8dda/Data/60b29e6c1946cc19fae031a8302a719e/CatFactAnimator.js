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
exports.CatFactAnimator = void 0;
var __selfType = requireType("./CatFactAnimator");
function component(target) { target.getTypeName = function () { return __selfType; }; }
const Easing_1 = require("LSTween.lspkg/TweenJS/Easing");
const LSTween_1 = require("LSTween.lspkg/LSTween");
const TEXT_NO_INTERNET = "Purr... I can't share my secrets without internet!";
const TEXT_SLEEPING = "Zzz... I'm napping. Come back later for more purr-fect facts!";
const TEXT_ACTIVE = "Meow! I'm back and ready to share some pawsome facts!";
let CatFactAnimator = (() => {
    let _classDecorators = [component];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = BaseScriptComponent;
    var CatFactAnimator = _classThis = class extends _classSuper {
        constructor() {
            super();
            this.thoughtBubbleImage = this.thoughtBubbleImage; // Image component for the thought bubble
            this.thoughtBubbleText = this.thoughtBubbleText; // Text component for the thought bubble
            this.fetchCatFacts = this.fetchCatFacts; // Component to fetch cat facts
            this.catInteractable = this.catInteractable; // Interactable component for the cat
            this.animationPlayer = this.animationPlayer; // Animation player component
            this.hintImage = this.hintImage; // Image component for the hint
            this.previousNext = this.previousNext; // component to show when cat is pressed
            this.previousNextParent = this.previousNextParent; // Parent scene object (ScrollViewCanvasExample) to hide/show
            this.microphoneRecorderUI = this.microphoneRecorderUI; // hide at scene start
            this.kittyController = this.kittyController;
            this.backpackUI = this.backpackUI;
            this.mapPanel = this.mapPanel;
            this.pairCode = this.pairCode;
            this.userName = this.userName;
            // Flag to check if the interaction has been activated once
            this.hasBeenActivatedOnce = false;
            this.catIsActive = false;
            this.textBubbleIsShown = false;
            this.scrollViewIsShown = false;
        }
        __initialize() {
            super.__initialize();
            this.thoughtBubbleImage = this.thoughtBubbleImage; // Image component for the thought bubble
            this.thoughtBubbleText = this.thoughtBubbleText; // Text component for the thought bubble
            this.fetchCatFacts = this.fetchCatFacts; // Component to fetch cat facts
            this.catInteractable = this.catInteractable; // Interactable component for the cat
            this.animationPlayer = this.animationPlayer; // Animation player component
            this.hintImage = this.hintImage; // Image component for the hint
            this.previousNext = this.previousNext; // component to show when cat is pressed
            this.previousNextParent = this.previousNextParent; // Parent scene object (ScrollViewCanvasExample) to hide/show
            this.microphoneRecorderUI = this.microphoneRecorderUI; // hide at scene start
            this.kittyController = this.kittyController;
            this.backpackUI = this.backpackUI;
            this.mapPanel = this.mapPanel;
            this.pairCode = this.pairCode;
            this.userName = this.userName;
            // Flag to check if the interaction has been activated once
            this.hasBeenActivatedOnce = false;
            this.catIsActive = false;
            this.textBubbleIsShown = false;
            this.scrollViewIsShown = false;
        }
        onAwake() {
            // Initialize the cat as visible
            this.initializeCat();
            // Initialize the thought bubble with no alpha
            this.initializeThoughtBubble();
            // Initialize the previousNext component as hidden
            this.initializePreviousNext();
            // intialize microphoneRecorderUI component as hidden
            this.initializeMicrophoneRecorderUI();
            this.createEvent("OnPauseEvent").bind(() => {
                if (this.catIsActive) {
                    this.dectivateCat();
                    this.thoughtBubbleText.text = TEXT_SLEEPING;
                }
            });
            this.createEvent("OnResumeEvent").bind(() => {
                if (this.hasBeenActivatedOnce) {
                    this.activateCat(false);
                    this.thoughtBubbleText.text = TEXT_ACTIVE;
                }
            });
            global.deviceInfoSystem.onInternetStatusChanged.add((args) => {
                if (args.isInternetAvailable) {
                    if (this.hasBeenActivatedOnce) {
                        this.activateCat(false);
                        this.thoughtBubbleText.text = TEXT_ACTIVE;
                    }
                }
                else {
                    this.dectivateCat();
                    this.thoughtBubbleText.text = TEXT_NO_INTERNET;
                }
            });
            // Add event listener for cat interaction
            this.catInteractable.onTriggerStart.add((args) => {
                if (global.deviceInfoSystem.isInternetAvailable()) {
                    this.activateCat(true);
                }
                else {
                    this.animateShowingTextBubble();
                    this.thoughtBubbleText.text = TEXT_NO_INTERNET;
                }
            });
            // Setup Kitty Messenger event listeners
            if (this.kittyController && this.kittyController.kittyArrived) {
                this.kittyController.kittyArrived.add(() => {
                    this.onKittyArrived();
                });
            }
            if (this.kittyController && this.kittyController.kittyDeparted) {
                this.kittyController.kittyDeparted.add(() => {
                    this.onKittyDeparted();
                });
            }
            if (this.kittyController && this.kittyController.messageReceived) {
                this.kittyController.messageReceived.add((message) => {
                    this.onMessageReceived(message);
                });
            }
            // Update thought bubble text when a cat fact is received
            if (this.fetchCatFacts && this.fetchCatFacts.catFactReceived) {
                this.fetchCatFacts.catFactReceived.add((args) => {
                    this.thoughtBubbleText.text = args;
                });
            }
        }
        activateCat(fetchFacts) {
            if (!this.catIsActive) {
                this.catIsActive = true;
                this.hasBeenActivatedOnce = true;
                this.animateShowingTextBubble();
                this.animateShowingPreviousNext();
                // Play stand animation if available
                console.log("Playing stand animation");
            }
            // Fetch cat facts when interaction is triggered
            if (fetchFacts && this.fetchCatFacts) {
                this.fetchCatFacts.getCatFacts();
            }
        }
        // Play animation when the interaction is triggered
        animateShowingTextBubble() {
            if (this.textBubbleIsShown)
                return;
            this.textBubbleIsShown = true;
            // Delay the animation for 1.5 seconds
            LSTween_1.LSTween.rawTween(1500)
                .onComplete(() => {
                // Move the thought bubble from bottom to top
                LSTween_1.LSTween.moveFromToLocal(this.thoughtBubbleImage.sceneObject.getTransform(), new vec3(2, 25, 0), new vec3(2, 31, 0), 500)
                    .easing(Easing_1.default.Cubic.Out)
                    .start();
                // Fade in the thought bubble image
                LSTween_1.LSTween.alphaTo(this.thoughtBubbleImage.mainMaterial, 1, 600)
                    .easing(Easing_1.default.Cubic.Out)
                    .start();
                // Fade in the thought bubble text
                LSTween_1.LSTween.textAlphaTo(this.thoughtBubbleText, 1, 600)
                    .easing(Easing_1.default.Cubic.Out)
                    .start();
            })
                .start();
            // Hide the hint image
            LSTween_1.LSTween.alphaTo(this.hintImage.mainMaterial, 0, 300)
                .easing(Easing_1.default.Cubic.Out)
                .start();
        }
        // Animate showing the previousNext component
        animateShowingPreviousNext() {
            if (this.scrollViewIsShown)
                return;
            this.scrollViewIsShown = true;
            // Delay the previousNext animation slightly after the text bubble
            LSTween_1.LSTween.rawTween(2000) // 2 seconds delay to show after text bubble
                .onComplete(() => {
                // Show the previousNext component - try parent first, fallback to component
                if (this.previousNextParent) {
                    this.previousNextParent.enabled = true;
                }
                else if (this.previousNext) {
                    this.previousNext.enabled = true;
                }
            })
                .start();
        }
        dectivateCat() {
            this.catIsActive = false;
            // Play sleep animation if available
            console.log("Playing sleep animation");
        }
        // Initialize the thought bubble with no alpha
        initializeThoughtBubble() {
            const imageColorNoAlpha = this.thoughtBubbleImage.mainPass.baseColor;
            imageColorNoAlpha.a = 0;
            this.thoughtBubbleImage.mainPass.baseColor = imageColorNoAlpha;
            const textColorNoAlpha = this.thoughtBubbleText.textFill.color;
            textColorNoAlpha.a = 0;
            this.thoughtBubbleText.textFill.color = textColorNoAlpha;
        }
        // Initialize the previousNext component as hidden
        initializePreviousNext() {
            // Try to hide the parent element first, fallback to component if not assigned
            if (this.previousNextParent) {
                this.previousNextParent.enabled = false;
            }
            else if (this.previousNext) {
                // Fallback: hide just the previousNext component
                this.previousNext.enabled = false;
            }
        }
        // Initialize the microphoneRecorderUI component as hidden
        initializeMicrophoneRecorderUI() {
            if (this.microphoneRecorderUI) {
                this.microphoneRecorderUI.enabled = false;
            }
        }
        // Initialize the cat as visible and ready
        initializeCat() {
            // Ensure the cat is visible at the start of the scene
            if (this.catInteractable && this.catInteractable.sceneObject) {
                this.catInteractable.sceneObject.enabled = true;
            }
            // Set initial cat state
            this.catIsActive = false;
            this.hasBeenActivatedOnce = false;
            this.textBubbleIsShown = false;
            this.scrollViewIsShown = false;
            // Initialize Kitty Messenger components
            if (this.kittyController) {
                this.kittyController.pairCode = this.pairCode;
                this.kittyController.userName = this.userName;
            }
        }
        // Kitty Messenger event handlers
        onKittyArrived() {
            if (this.thoughtBubbleText) {
                this.thoughtBubbleText.text = "Meow! I've arrived with a message for you!";
            }
            this.animateShowingTextBubble();
        }
        onKittyDeparted() {
            if (this.thoughtBubbleText) {
                this.thoughtBubbleText.text = "Purr... I'm off to deliver your message!";
            }
            this.animateShowingTextBubble();
        }
        onMessageReceived(message) {
            if (this.thoughtBubbleText) {
                this.thoughtBubbleText.text = `Message from ${message.senderName}: "${message.textNote || 'Voice message received'}"`;
            }
            this.animateShowingTextBubble();
            // Show backpack with received message
            if (this.backpackUI) {
                this.backpackUI.show(this.pairCode);
            }
        }
    };
    __setFunctionName(_classThis, "CatFactAnimator");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        CatFactAnimator = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return CatFactAnimator = _classThis;
})();
exports.CatFactAnimator = CatFactAnimator;
//# sourceMappingURL=CatFactAnimator.js.map