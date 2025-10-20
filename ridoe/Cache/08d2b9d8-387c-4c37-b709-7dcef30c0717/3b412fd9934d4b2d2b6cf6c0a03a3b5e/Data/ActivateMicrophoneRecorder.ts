import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { MicrophoneRecorder } from "./MicrophoneRecorder";

@component
export class ActivateMicrophoneRecorder extends BaseScriptComponent {
  @input
  microphoneRecorder: MicrophoneRecorder;

  private interactable: Interactable;

  onAwake() {
    // Hide the microphone UI at startup
    this.sceneObject.enabled = false;
    print("ActivateMicrophoneRecorderUI hidden at startup");
    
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

  // Public method to show the microphone UI
  public showMicrophoneUI() {
    this.sceneObject.enabled = true;
    print("ActivateMicrophoneRecorderUI shown");
  }

  // Public method to hide the microphone UI
  public hideMicrophoneUI() {
    this.sceneObject.enabled = false;
    print("ActivateMicrophoneRecorderUI hidden");
  }
}
