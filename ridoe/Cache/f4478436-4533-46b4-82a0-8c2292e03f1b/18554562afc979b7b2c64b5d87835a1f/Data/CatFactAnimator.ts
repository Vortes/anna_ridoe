import Easing from "LSTween.lspkg/TweenJS/Easing";
import { FetchCatFacts } from "./FetchCatFacts";
import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { ScrollView } from "SpectaclesInteractionKit.lspkg/Components/UI/ScrollView/ScrollView";
import { LSTween } from "LSTween.lspkg/LSTween";

const TEXT_NO_INTERNET = "Purr... I can't share my secrets without internet!";
const TEXT_SLEEPING =
  "Zzz... I'm napping. Come back later for more purr-fect facts!";
const TEXT_ACTIVE = "Meow! I'm back and ready to share some pawsome facts!";

@component
export class CatFactAnimator extends BaseScriptComponent {
  @input
  thoughtBubbleImage: Image; // Image component for the thought bubble
  @input
  thoughtBubbleText: Text; // Text component for the thought bubble

  @input
  fetchCatFacts: FetchCatFacts; // Component to fetch cat facts

  @input
  catInteractable: Interactable; // Interactable component for the cat

  @input
  catSceneObject?: SceneObject; // The main cat SceneObject to show/hide

  @input
  animationPlayer: AnimationPlayer; // Animation player component

  @input
  hintImage: Image; // Image component for the hint

  @input
  previousNext: SceneObject; // component to show when cat is pressed

  @input
  previousNextParent?: SceneObject; // Parent scene object (ScrollViewCanvasExample) to hide/show

  @input("Component.ScriptComponent")
  animationStateMachine: any; // State machine for animations

  // Flag to check if the interaction has been activated once
  private hasBeenActivatedOnce = false;
  private catIsActive = false;
  private textBubbleIsShown = false;
  private scrollViewIsShown = false;

  onAwake() {
    // Initialize the cat as visible
    this.initializeCat();
    
    // Initialize the thought bubble with no alpha
    this.initializeThoughtBubble();
    
    // Initialize the previousNext component as hidden
    this.initializePreviousNext();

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
      } else {
        this.dectivateCat();
        this.thoughtBubbleText.text = TEXT_NO_INTERNET;
      }
    });

    // Add event listener for cat interaction
    this.catInteractable.onTriggerStart.add((args) => {
      if (global.deviceInfoSystem.isInternetAvailable()) {
        this.activateCat(true);
      } else {
        this.animateShowingTextBubble();
        this.thoughtBubbleText.text = TEXT_NO_INTERNET;
      }
    });

    // Update thought bubble text when a cat fact is received
    this.fetchCatFacts.catFactReceived.add((args) => {
      this.thoughtBubbleText.text = args;
    });
  }

  private activateCat(fetchFacts: boolean) {
    if (!this.catIsActive) {
      this.catIsActive = true;
      this.hasBeenActivatedOnce = true;

      this.animateShowingTextBubble();
      this.animateShowingPreviousNext();

      this.animationStateMachine.setTrigger("stand");
    }

    // Fetch cat facts when interaction is triggered
    if (fetchFacts) {
      this.fetchCatFacts.getCatFacts();
    }
  }

  // Play animation when the interaction is triggered
  private animateShowingTextBubble() {
    if (this.textBubbleIsShown) return;
    this.textBubbleIsShown = true;

    // Delay the animation for 1.5 seconds
    LSTween.rawTween(1500)
      .onComplete(() => {
        // Move the thought bubble from bottom to top
        LSTween.moveFromToLocal(
          this.thoughtBubbleImage.sceneObject.getTransform(),
          new vec3(2, 25, 0),
          new vec3(2, 31, 0),
          500
        )
          .easing(Easing.Cubic.Out)
          .start();

        // Fade in the thought bubble image
        LSTween.alphaTo(this.thoughtBubbleImage.mainMaterial, 1, 600)
          .easing(Easing.Cubic.Out)
          .start();

        // Fade in the thought bubble text
        LSTween.textAlphaTo(this.thoughtBubbleText, 1, 600)
          .easing(Easing.Cubic.Out)
          .start();
      })
      .start();

    // Hide the hint image
    LSTween.alphaTo(this.hintImage.mainMaterial, 0, 300)
      .easing(Easing.Cubic.Out)
      .start();
  }

  // Animate showing the previousNext component
  private animateShowingPreviousNext() {
    if (this.scrollViewIsShown) return;
    this.scrollViewIsShown = true;

    // Delay the previousNext animation slightly after the text bubble
    LSTween.rawTween(2000) // 2 seconds delay to show after text bubble
      .onComplete(() => {
        // Show the previousNext component - try parent first, fallback to component
        if (this.previousNextParent) {
          this.previousNextParent.enabled = true;
        } else if (this.previousNext) {
          this.previousNext.enabled = true;
        }
      })
      .start();
  }

  private dectivateCat() {
    this.catIsActive = false;
    this.animationStateMachine.setTrigger("sleep");
  }

  // Initialize the thought bubble with no alpha
  private initializeThoughtBubble() {
    const imageColorNoAlpha = this.thoughtBubbleImage.mainPass.baseColor;
    imageColorNoAlpha.a = 0;
    this.thoughtBubbleImage.mainPass.baseColor = imageColorNoAlpha;

    const textColorNoAlpha = this.thoughtBubbleText.textFill.color;
    textColorNoAlpha.a = 0;
    this.thoughtBubbleText.textFill.color = textColorNoAlpha;
  }

  // Initialize the previousNext component as hidden
  private initializePreviousNext() {
    // Try to hide the parent element first, fallback to component if not assigned
    if (this.previousNextParent) {
      this.previousNextParent.enabled = false;
    } else if (this.previousNext) {
      // Fallback: hide just the previousNext component
      this.previousNext.enabled = false;
    }
  }

  // Initialize the cat as visible and ready
  private initializeCat() {
    // Try to enable the main cat SceneObject first, fallback to interactable if not assigned
    if (this.catSceneObject) {
      this.catSceneObject.enabled = true;
      print("Cat SceneObject enabled");
    } else if (this.catInteractable && this.catInteractable.sceneObject) {
      // Fallback: use the interactable's SceneObject
      this.catInteractable.sceneObject.enabled = true;
      print("Cat enabled via Interactable SceneObject");
    } else {
      print("Warning: Neither catSceneObject nor catInteractable is assigned");
    }
    
    // Ensure the cat interactable is enabled
    if (this.catInteractable && this.catInteractable.sceneObject) {
      this.catInteractable.sceneObject.enabled = true;
      print("Cat Interactable enabled");
    } else {
      print("Warning: catInteractable is not assigned");
    }
    
    // Set initial cat state
    this.catIsActive = false;
    this.hasBeenActivatedOnce = false;
    this.textBubbleIsShown = false;
    this.scrollViewIsShown = false;
    
    print("Cat initialization completed");
  }

  // Public method to force cat visibility (can be called from other scripts)
  public showCat() {
    if (this.catSceneObject) {
      this.catSceneObject.enabled = true;
      print("Cat forced to be visible via SceneObject");
    } else if (this.catInteractable && this.catInteractable.sceneObject) {
      this.catInteractable.sceneObject.enabled = true;
      print("Cat forced to be visible via Interactable");
    }
  }
}
