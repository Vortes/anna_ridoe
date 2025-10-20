import { ContainerFrame } from "SpectaclesInteractionKit.lspkg/Components/UI/ContainerFrame/ContainerFrame";
import { Image } from "SpectaclesInteractionKit.lspkg/Components/UI/Image/Image";
import { Text } from "SpectaclesInteractionKit.lspkg/Components/UI/Text/Text";
import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { MessageClient, Message } from "./MessageClient";
import { MicrophoneRecorder } from "./MicrophoneRecorder";
import Event from "./Events";

@component
export class BackpackUI extends BaseScriptComponent {
  @input
  backpackContainer: ContainerFrame;

  @input
  messageList: ContainerFrame;

  @input
  recordButton: Interactable;

  @input
  photoButton: Interactable;

  @input
  sendButton: Interactable;

  @input
  closeButton: Interactable;

  @input
  messageClient: MessageClient;

  @input
  microphoneRecorder: MicrophoneRecorder;

  @input
  debugText: Text;

  // Events
  public backpackOpened = new Event<void>();
  public backpackClosed = new Event<void>();
  public messageSelected = new Event<Message>();

  private isVisible = false;
  private currentMessages: Message[] = [];
  private currentPairCode: string = "";

  onAwake() {
    this.initializeBackpack();
    this.setupEventListeners();
  }

  private initializeBackpack() {
    // Hide backpack initially
    if (this.backpackContainer) {
      this.backpackContainer.enabled = false;
    }
    
    this.isVisible = false;
  }

  private setupEventListeners() {
    // Record button
    if (this.recordButton) {
      this.recordButton.onTriggerStart.add(() => {
        this.startRecording();
      });
      
      this.recordButton.onTriggerEnd.add(() => {
        this.stopRecording();
      });
    }

    // Photo button
    if (this.photoButton) {
      this.photoButton.onTriggerStart.add(() => {
        this.takePhoto();
      });
    }

    // Send button
    if (this.sendButton) {
      this.sendButton.onTriggerStart.add(() => {
        this.sendMessage();
      });
    }

    // Close button
    if (this.closeButton) {
      this.closeButton.onTriggerStart.add(() => {
        this.hide();
      });
    }
  }

  public show(pairCode: string = "") {
    if (pairCode) {
      this.currentPairCode = pairCode;
      this.loadMessages(pairCode);
    }
    
    if (this.backpackContainer) {
      this.backpackContainer.enabled = true;
    }
    
    this.isVisible = true;
    this.backpackOpened.invoke();
  }

  public hide() {
    if (this.backpackContainer) {
      this.backpackContainer.enabled = false;
    }
    
    this.isVisible = false;
    this.backpackClosed.invoke();
  }

  public toggle(pairCode: string = "") {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show(pairCode);
    }
  }

  private async loadMessages(pairCode: string) {
    if (this.messageClient) {
      try {
        this.currentMessages = await this.messageClient.getArrivedMessages(pairCode);
        this.updateMessageList();
      } catch (error) {
        this.updateDebugText(`Error loading messages: ${error}`);
      }
    }
  }

  private updateMessageList() {
    // Clear existing message list
    if (this.messageList) {
      // In a real implementation, you would clear and repopulate the message list UI
      // This is a simplified version
    }
  }

  private startRecording() {
    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(true);
      this.updateDebugText("Recording...");
    }
  }

  private stopRecording() {
    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(false);
      this.updateDebugText("Recording stopped");
    }
  }

  private takePhoto() {
    // Take photo using device camera
    // This would integrate with Spectacles camera API
    this.updateDebugText("Photo taken");
  }

  private async sendMessage() {
    if (!this.messageClient || !this.currentPairCode) {
      this.updateDebugText("Cannot send message: missing client or pair code");
      return;
    }

    try {
      // Get recorded audio URL (this would be uploaded to UploadThing in real implementation)
      const voiceUrl = await this.getRecordedAudioUrl();
      
      // Get photo URL (this would be uploaded to UploadThing in real implementation)
      const photoUrl = await this.getPhotoUrl();
      
      // Send message
      const success = await this.messageClient.sendMessage({
        pairCode: this.currentPairCode,
        senderName: "User", // This would come from user input
        voiceUrl: voiceUrl,
        photoUrl: photoUrl,
        textNote: "Hello from Kitty Messenger!"
      });

      if (success) {
        this.updateDebugText("Message sent successfully!");
        this.hide();
      } else {
        this.updateDebugText("Failed to send message");
      }
    } catch (error) {
      this.updateDebugText(`Send error: ${error}`);
    }
  }

  private async getRecordedAudioUrl(): Promise<string | undefined> {
    // In a real implementation, this would:
    // 1. Get the recorded audio data from MicrophoneRecorder
    // 2. Upload it to UploadThing
    // 3. Return the URL
    
    // For now, return undefined
    return undefined;
  }

  private async getPhotoUrl(): Promise<string | undefined> {
    // In a real implementation, this would:
    // 1. Capture photo using device camera
    // 2. Upload it to UploadThing
    // 3. Return the URL
    
    // For now, return undefined
    return undefined;
  }

  private updateDebugText(text: string) {
    if (this.debugText) {
      this.debugText.text = text;
    }
  }

  public addMessage(message: Message) {
    this.currentMessages.push(message);
    this.updateMessageList();
  }

  public removeMessage(messageId: string) {
    this.currentMessages = this.currentMessages.filter(m => m.id !== messageId);
    this.updateMessageList();
  }

  public getCurrentMessages(): Message[] {
    return [...this.currentMessages];
  }

  public isBackpackVisible(): boolean {
    return this.isVisible;
  }
}
