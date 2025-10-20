import Easing from "LSTween.lspkg/TweenJS/Easing";
import { FetchCatFacts } from "./FetchCatFacts";
import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { ContainerFrame } from "SpectaclesInteractionKit.lspkg/Components/UI/ContainerFrame/ContainerFrame";
import { LSTween } from "LSTween.lspkg/LSTween";
import { KittyController } from "./KittyController";
import { BackpackUI } from "./BackpackUI";
import { MapPanel } from "./MapPanel";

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
  animationPlayer: AnimationPlayer; // Animation player component

  @input
  hintImage: Image; // Image component for the hint

  @input
  previousNext: ContainerFrame; // component to show when cat is pressed

  @input
  previousNextParent?: SceneObject; // Parent scene object (ScrollViewCanvasExample) to hide/show
  
  @input
  microphoneRecorderUI: SceneObject; // hide at scene start
  
  @input
  kittyController: KittyController;

  @input
  backpackUI: BackpackUI;

  @input
  mapPanel: MapPanel;

  @input
  pairCode: string = "";

  @input
  userName: string = "";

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

  private activateCat(fetchFacts: boolean) {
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
    // Play sleep animation if available
    console.log("Playing sleep animation");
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

  // Initialize the microphoneRecorderUI component as hidden
  private initializeMicrophoneRecorderUI() {
    if(this.microphoneRecorderUI) {
      this.microphoneRecorderUI.enabled = false;
    }
  }

  // Initialize the cat as visible and ready
  private initializeCat() {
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
  private onKittyArrived() {
    if (this.thoughtBubbleText) {
      this.thoughtBubbleText.text = "Meow! I've arrived with a message for you!";
    }
    this.animateShowingTextBubble();
  }

  private onKittyDeparted() {
    if (this.thoughtBubbleText) {
      this.thoughtBubbleText.text = "Purr... I'm off to deliver your message!";
    }
    this.animateShowingTextBubble();
  }

  private onMessageReceived(message: any) {
    if (this.thoughtBubbleText) {
      this.thoughtBubbleText.text = `Message from ${message.senderName}: "${message.textNote || 'Voice message received'}"`;
    }
    this.animateShowingTextBubble();
    
    // Show backpack with received message
    if (this.backpackUI) {
      this.backpackUI.show(this.pairCode);
    }
  }
}
