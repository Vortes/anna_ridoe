import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { Text } from "SpectaclesInteractionKit.lspkg/Components/UI/Text/Text";
import Event from "./Events";

export interface DoorRitualState {
  isNearDoor: boolean;
  ritualCompleted: boolean;
  confirmationRequired: boolean;
}

@component
export class DoorRitual extends BaseScriptComponent {
  @input
  doorInteractable: Interactable;

  @input
  ritualPromptText: Text;

  @input
  confirmationText: Text;

  @input
  proximityThreshold: number = 1.0; // meters

  @input
  ritualDuration: number = 3000; // milliseconds

  // Events
  public ritualStarted = new Event<void>();
  public ritualCompleted = new Event<void>();
  public ritualFailed = new Event<string>();
  public proximityChanged = new Event<boolean>();

  private ritualState: DoorRitualState = {
    isNearDoor: false,
    ritualCompleted: false,
    confirmationRequired: false
  };

  private ritualTimer: number | null = null;
  private proximityCheckInterval: number | null = null;

  onAwake() {
    this.initializeDoorRitual();
  }

  private initializeDoorRitual() {
    this.setupEventListeners();
    this.startProximityCheck();
    this.updateUI();
    console.log("DoorRitual initialized");
  }

  private setupEventListeners() {
    if (this.doorInteractable) {
      this.doorInteractable.onTriggerStart.add(() => {
        this.onDoorInteraction();
      });
    }
  }

  private startProximityCheck() {
    // In a real implementation, this would check actual proximity to door
    // For now, we'll simulate proximity detection
    this.proximityCheckInterval = setInterval(() => {
      this.checkProximity();
    }, 1000);
  }

  private checkProximity() {
    // Simulate proximity detection
    const isNear = Math.random() > 0.7; // 30% chance of being "near door"
    
    if (isNear !== this.ritualState.isNearDoor) {
      this.ritualState.isNearDoor = isNear;
      this.proximityChanged.invoke(isNear);
      this.updateUI();
    }
  }

  private onDoorInteraction() {
    if (!this.ritualState.isNearDoor) {
      this.ritualFailed.invoke("You need to be closer to the door");
      return;
    }

    if (this.ritualState.ritualCompleted) {
      this.ritualCompleted.invoke();
      return;
    }

    this.startRitual();
  }

  private startRitual() {
    this.ritualState.confirmationRequired = true;
    this.ritualStarted.invoke();
    this.updateUI();

    // Start ritual timer
    this.ritualTimer = setTimeout(() => {
      this.completeRitual();
    }, this.ritualDuration);

    console.log("Door ritual started");
  }

  private completeRitual() {
    this.ritualState.ritualCompleted = true;
    this.ritualState.confirmationRequired = false;
    this.ritualCompleted.invoke();
    this.updateUI();
    console.log("Door ritual completed");
  }

  private updateUI() {
    if (this.ritualPromptText) {
      if (!this.ritualState.isNearDoor) {
        this.ritualPromptText.text = "Walk closer to your door to begin the ritual";
      } else if (this.ritualState.confirmationRequired) {
        this.ritualPromptText.text = "Ritual in progress... Please wait";
      } else if (this.ritualState.ritualCompleted) {
        this.ritualPromptText.text = "Ritual completed! Kitty can now arrive";
      } else {
        this.ritualPromptText.text = "Tap the door to start the arrival ritual";
      }
    }

    if (this.confirmationText) {
      this.confirmationText.text = this.ritualState.confirmationRequired ? 
        "Ritual in progress..." : 
        "Ready for kitty arrival";
    }
  }

  public resetRitual() {
    this.ritualState = {
      isNearDoor: false,
      ritualCompleted: false,
      confirmationRequired: false
    };

    if (this.ritualTimer) {
      clearTimeout(this.ritualTimer);
      this.ritualTimer = null;
    }

    this.updateUI();
    console.log("Door ritual reset");
  }

  public getRitualState(): DoorRitualState {
    return { ...this.ritualState };
  }

  public isRitualCompleted(): boolean {
    return this.ritualState.ritualCompleted;
  }

  public isNearDoor(): boolean {
    return this.ritualState.isNearDoor;
  }

  // Manual confirmation for testing/fallback
  public confirmRitual() {
    if (this.ritualState.confirmationRequired) {
      this.completeRitual();
    }
  }

  onDestroy() {
    if (this.ritualTimer) {
      clearTimeout(this.ritualTimer);
    }
    if (this.proximityCheckInterval) {
      clearInterval(this.proximityCheckInterval);
    }
  }
}
