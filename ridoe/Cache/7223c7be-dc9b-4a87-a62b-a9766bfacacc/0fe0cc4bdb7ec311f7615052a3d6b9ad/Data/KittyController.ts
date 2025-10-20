import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { AnimationPlayer } from "SpectaclesInteractionKit.lspkg/Components/Animation/AnimationPlayer/AnimationPlayer";
import { GestureManager } from "./GestureManager";
import { MessageClient } from "./MessageClient";
import { BackpackUI } from "./BackpackUI";
import { SchedulerClient } from "./SchedulerClient";
import Event from "./Events";

export interface KittyState {
  isActive: boolean;
  happiness: number;
  hunger: number;
  isTraveling: boolean;
  currentLocation: string;
}

@component
export class KittyController extends BaseScriptComponent {
  @input
  kittyInteractable: Interactable;

  @input
  animationPlayer: AnimationPlayer;

  @input
  gestureManager: GestureManager;

  @input
  messageClient: MessageClient;

  @input
  backpackUI: BackpackUI;

  @input
  schedulerClient: SchedulerClient;

  @input
  pairCode: string = "";

  @input
  userName: string = "";

  private kittyState: KittyState = {
    isActive: false,
    happiness: 50,
    hunger: 50,
    isTraveling: false,
    currentLocation: "home"
  };

  // Events
  public kittyArrived = new Event<KittyState>();
  public kittyDeparted = new Event<void>();
  public messageReceived = new Event<any>();
  public pettingDetected = new Event<void>();
  public feedingDetected = new Event<void>();

  onAwake() {
    this.initializeKitty();
    this.setupEventListeners();
  }

  private initializeKitty() {
    // Initialize kitty in idle state
    this.kittyState.isActive = false;
    this.kittyState.isTraveling = false;
    
    // Set initial animation
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("idle");
    }
  }

  private setupEventListeners() {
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

    // Message events
    if (this.messageClient) {
      this.messageClient.messageSent.add(() => {
        this.onMessageSent();
      });

      this.messageClient.messageReceived.add((message) => {
        this.onMessageReceived(message);
      });
    }

    // Scheduler events
    if (this.schedulerClient) {
      this.schedulerClient.kittyArrived.add(() => {
        this.onKittyArrived();
      });

      this.schedulerClient.kittyDeparted.add(() => {
        this.onKittyDeparted();
      });
    }
  }

  private onKittyTouched() {
    if (!this.kittyState.isActive) {
      this.activateKitty();
    } else {
      this.openBackpack();
    }
  }

  private activateKitty() {
    this.kittyState.isActive = true;
    
    // Play activation animation
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("stand");
    }

    // Show arrival message
    this.kittyArrived.invoke(this.kittyState);
  }

  private onPettingDetected() {
    // Increase happiness
    this.kittyState.happiness = Math.min(100, this.kittyState.happiness + 10);
    
    // Play happy animation
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("happy");
    }

    // Trigger heart VFX
    this.pettingDetected.invoke();
  }

  private onFeedingDetected() {
    // Increase hunger satisfaction
    this.kittyState.hunger = Math.min(100, this.kittyState.hunger + 15);
    
    // Play eating animation
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("eat");
    }

    this.feedingDetected.invoke();
  }

  private openBackpack() {
    if (this.backpackUI) {
      this.backpackUI.show();
    }
  }

  private onMessageSent() {
    // Kitty departs after sending message
    this.kittyState.isTraveling = true;
    this.kittyState.isActive = false;
    
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("walk");
    }

    this.kittyDeparted.invoke();
  }

  private onMessageReceived(message: any) {
    this.messageReceived.invoke(message);
    
    // Kitty arrives with message
    this.kittyState.isTraveling = false;
    this.kittyState.isActive = true;
    
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("arrive");
    }

    this.kittyArrived.invoke(this.kittyState);
  }

  private onKittyArrived() {
    this.kittyState.isTraveling = false;
    this.kittyState.isActive = true;
    
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("arrive");
    }

    this.kittyArrived.invoke(this.kittyState);
  }

  private onKittyDeparted() {
    this.kittyState.isTraveling = true;
    this.kittyState.isActive = false;
    
    if (this.animationPlayer) {
      this.animationPlayer.playAnimation("walk");
    }

    this.kittyDeparted.invoke();
  }

  // Public methods
  public getState(): KittyState {
    return { ...this.kittyState };
  }

  public updateState(newState: Partial<KittyState>) {
    this.kittyState = { ...this.kittyState, ...newState };
  }

  public sendMessage(voiceUrl?: string, photoUrl?: string, textNote?: string) {
    if (this.messageClient) {
      this.messageClient.sendMessage({
        pairCode: this.pairCode,
        senderName: this.userName,
        voiceUrl,
        photoUrl,
        textNote
      });
    }
  }
}
