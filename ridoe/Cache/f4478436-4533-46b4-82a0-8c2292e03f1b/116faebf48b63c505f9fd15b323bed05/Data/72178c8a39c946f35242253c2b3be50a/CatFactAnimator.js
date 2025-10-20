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
            this.scrollView = this.scrollView; // Scroll view component to show when cat is pressed
            this.animationStateMachine = this.animationStateMachine; // State machine for animations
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
            this.scrollView = this.scrollView; // Scroll view component to show when cat is pressed
            this.animationStateMachine = this.animationStateMachine; // State machine for animations
            // Flag to check if the interaction has been activated once
            this.hasBeenActivatedOnce = false;
            this.catIsActive = false;
            this.textBubbleIsShown = false;
            this.scrollViewIsShown = false;
        }
        onAwake() {
            // Initialize the thought bubble with no alpha
            this.initializeThoughtBubble();
            // Initialize the scroll view as hidden
            this.initializeScrollView();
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
            // Update thought bubble text when a cat fact is received
            this.fetchCatFacts.catFactReceived.add((args) => {
                this.thoughtBubbleText.text = args;
            });
        }
        activateCat(fetchFacts) {
            if (!this.catIsActive) {
                this.catIsActive = true;
                this.hasBeenActivatedOnce = true;
                this.animateShowingTextBubble();
                this.animateShowingScrollView();
                this.animationStateMachine.setTrigger("stand");
            }
            // Fetch cat facts when interaction is triggered
            if (fetchFacts) {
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
        // Animate showing the scroll view
        animateShowingScrollView() {
            if (this.scrollViewIsShown || !this.scrollView || !this.scrollView.sceneObject)
                return;
            this.scrollViewIsShown = true;
            // Delay the scroll view animation slightly after the text bubble
            LSTween_1.LSTween.rawTween(2000) // 2 seconds delay to show after text bubble
                .onComplete(() => {
                // Fade in the scroll view
                const scrollViewImage = this.scrollView.sceneObject.getComponent("Component.Image");
                if (scrollViewImage && scrollViewImage.mainPass) {
                    LSTween_1.LSTween.alphaTo(scrollViewImage.mainMaterial, 1, 800)
                        .easing(Easing_1.default.Cubic.Out)
                        .start();
                }
            })
                .start();
        }
        dectivateCat() {
            this.catIsActive = false;
            this.animationStateMachine.setTrigger("sleep");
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
        // Initialize the scroll view as hidden
        initializeScrollView() {
            if (!this.scrollView || !this.scrollView.sceneObject) {
                return; // Exit early if scrollView is not assigned
            }
            const imageComponent = this.scrollView.sceneObject.getComponent("Component.Image");
            if (!imageComponent || !imageComponent.mainPass) {
                return; // Exit early if Image component or mainPass is not ready
            }
            // Hide the scroll view by setting its alpha to 0
            const scrollViewColor = imageComponent.mainPass.baseColor;
            scrollViewColor.a = 0;
            imageComponent.mainPass.baseColor = scrollViewColor;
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