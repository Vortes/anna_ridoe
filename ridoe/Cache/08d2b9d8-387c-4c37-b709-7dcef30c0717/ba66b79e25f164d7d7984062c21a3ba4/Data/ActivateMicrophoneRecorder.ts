import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { MicrophoneRecorder } from "./MicrophoneRecorder";

@component
export class ActivateMicrophoneRecorder extends BaseScriptComponent {
  @input
  microphoneRecorder: MicrophoneRecorder;

  private interactable: Interactable;

  onAwake() {
    // Hide the entire microphone UI at startup
    this.hideMicrophoneUI();
    print("MicrophoneRecorderUI completely hidden at startup");

    this.interactable = this.sceneObject.getComponent(
      Interactable.getTypeName()
    );

    this.interactable.onTriggerStart.add(() => {
      this.microphoneRecorder.recordMicrophoneAudio(true);
    });
    this.interactable.onTriggerEnd.add(() => {
      this.microphoneRecorder.recordMicrophoneAudio(false);
    });
    this.interactable.onTriggerCanceled.add(() => {
      this.microphoneRecorder.recordMicrophoneAudio(false);
    });
  }

  // Public method to show the microphone UI when selected
  public showMicrophoneUI() {
    // Show the main UI object
    this.sceneObject.enabled = true;
    
    // Also show all child objects
    this.showAllChildren(this.sceneObject);
    
    print("MicrophoneRecorderUI completely shown");
  }

  // Helper method to show all child objects recursively
  private showAllChildren(parentObject: SceneObject) {
    const children = parentObject.getChildren();
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      child.enabled = true;
      // Recursively show children of children
      this.showAllChildren(child);
    }
  }

  // Public method to hide the microphone UI
  public hideMicrophoneUI() {
    // Hide the main UI object
    this.sceneObject.enabled = false;
    
    // Also hide all child objects to ensure complete hiding
    this.hideAllChildren(this.sceneObject);
    
    print("MicrophoneRecorderUI completely hidden");
  }

  // Helper method to hide all child objects recursively
  private hideAllChildren(parentObject: SceneObject) {
    const children = parentObject.getChildren();
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      child.enabled = false;
      // Recursively hide children of children
      this.hideAllChildren(child);
    }
  }
}
