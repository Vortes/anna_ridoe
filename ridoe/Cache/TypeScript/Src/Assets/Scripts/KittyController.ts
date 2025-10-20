import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { GestureManager } from "./GestureManager";
import { BackpackUI } from "./BackpackUI";
import Event from "./Events";
import { TimeoutManager } from "./TimeoutManager";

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
  gestureManager: GestureManager;

  @input
  backpackUI: BackpackUI;

  @input
  pairCode: string = "1234";

  @input
  userName: string = "User";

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
    
    console.log("🐱 Kitty initialized in idle state");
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
    
    // Show arrival message
    this.kittyArrived.invoke(this.kittyState);
    console.log("🐱 Kitty activated!");
  }

  private onPettingDetected() {
    // Increase happiness
    this.kittyState.happiness = Math.min(100, this.kittyState.happiness + 10);
    
    // Trigger heart VFX
    this.pettingDetected.invoke();
    console.log(`🐱 Petting detected! Happiness: ${this.kittyState.happiness}`);
  }

  private onFeedingDetected() {
    // Increase hunger satisfaction
    this.kittyState.hunger = Math.min(100, this.kittyState.hunger + 15);
    
    this.feedingDetected.invoke();
    console.log(`🍽️ Feeding detected! Hunger: ${this.kittyState.hunger}`);
  }

  private openBackpack() {
    if (this.backpackUI) {
      this.backpackUI.show(this.pairCode);
    } else {
      console.log("🎒 Backpack not available");
    }
  }

  // Public methods
  public getState(): KittyState {
    return { ...this.kittyState };
  }

  public updateState(newState: Partial<KittyState>) {
    this.kittyState = { ...this.kittyState, ...newState };
  }

  public sendMessage(voiceUrl?: string, photoUrl?: string, textNote?: string) {
    // Send message implementation
    console.log("📤 Sending message:", { voiceUrl, photoUrl, textNote });
    
    // Simulate kitty departing
    this.kittyState.isTraveling = true;
    this.kittyState.isActive = false;
    this.kittyDeparted.invoke();
    
    // Simulate arrival after delay
    this.scheduleKittyArrival();
  }

  private scheduleKittyArrival() {
    // Simulate kitty arrival after 5 seconds
    const arrive = () => {
      this.kittyState.isTraveling = false;
      this.kittyState.isActive = true;
      this.kittyArrived.invoke(this.kittyState);
    };
    
    TimeoutManager.setTimeout(arrive, 5000); // 5 second demo delay
  }

  public simulateMessageArrival(message: any) {
    this.messageReceived.invoke(message);
    this.kittyState.isTraveling = false;
    this.kittyState.isActive = true;
    this.kittyArrived.invoke(this.kittyState);
  }
}