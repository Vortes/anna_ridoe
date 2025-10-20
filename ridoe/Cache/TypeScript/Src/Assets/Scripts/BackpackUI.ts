import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { MicrophoneRecorder } from "./MicrophoneRecorder";
import Event from "./Events";
import { TimeoutManager } from "./TimeoutManager";

export interface Message {
  id: string;
  pairCode: string;
  senderName: string;
  voiceUrl?: string;
  photoUrl?: string;
  textNote?: string;
  sentAt: string;
  eta: string;
  status: 'traveling' | 'arrived' | 'read';
}

@component
export class BackpackUI extends BaseScriptComponent {
  @input
  backpackContainer: SceneObject;

  @input
  recordButton: Interactable;

  @input
  photoButton: Interactable;

  @input
  sendButton: Interactable;

  @input
  closeButton: Interactable;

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
  private isRecording = false;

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
    console.log("🎒 BackpackUI initialized");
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
    }
    
    if (this.backpackContainer) {
      this.backpackContainer.enabled = true;
    }
    
    this.isVisible = true;
    this.backpackOpened.invoke();
    this.updateDebugText("🎒 Backpack opened - Ready to create message!");
    console.log("🎒 Backpack opened");
  }

  public hide() {
    if (this.backpackContainer) {
      this.backpackContainer.enabled = false;
    }
    
    this.isVisible = false;
    this.backpackClosed.invoke();
    console.log("🎒 Backpack closed");
  }

  public toggle(pairCode: string = "") {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show(pairCode);
    }
  }

  private startRecording() {
    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(true);
      this.isRecording = true;
      this.updateDebugText("🎤 Recording... Tap to stop");
    } else {
      this.updateDebugText("🎤 Simulating recording...");
      this.isRecording = true;
      this.scheduleAutoStop();
    }
  }

  private stopRecording() {
    if (this.microphoneRecorder) {
      this.microphoneRecorder.recordMicrophoneAudio(false);
    }
    this.isRecording = false;
    this.updateDebugText("✅ Recording complete! Ready to send.");
  }

  private scheduleAutoStop() {
    // Auto-stop after 3 seconds for demo
    const autoStop = () => {
      if (this.isRecording) {
        this.stopRecording();
      }
    };
    
    TimeoutManager.setTimeout(autoStop, 3000);
  }

  private scheduleMessageDelivery() {
    // Simulate message delivery after 2 seconds
    const deliverMessage = () => {
      this.hide();
      this.updateDebugText("✅ Message delivered successfully!");
    };
    
    TimeoutManager.setTimeout(deliverMessage, 2000);
  }

  private takePhoto() {
    // Simulate photo capture
    this.updateDebugText("📸 Photo captured! Ready to send.");
    console.log("📸 Photo taken");
  }

  private async sendMessage() {
    if (!this.currentPairCode) {
      this.updateDebugText("❌ Cannot send: No pair code");
      return;
    }

    try {
      // Create mock message for MVP
      const message: Message = {
        id: `msg_${Date.now()}`,
        pairCode: this.currentPairCode,
        senderName: "You",
        voiceUrl: this.isRecording ? "mock_voice_url" : undefined,
        photoUrl: "mock_photo_url",
        textNote: "Hello from Kitty Messenger! 🐱",
        sentAt: new Date().toISOString(),
        eta: this.calculateETA(),
        status: 'traveling'
      };

      this.updateDebugText("📤 Message sent! Kitty is traveling...");
      console.log("📤 Message sent:", message);
      
      // Simulate sending delay
      this.scheduleMessageDelivery();

    } catch (error) {
      this.updateDebugText(`❌ Send error: ${error}`);
    }
  }

  private calculateETA(): string {
    // Random delay between 12-36 hours
    const minHours = 12;
    const maxHours = 36;
    const delayHours = minHours + Math.random() * (maxHours - minHours);
    
    const eta = new Date();
    eta.setHours(eta.getHours() + delayHours);
    
    return eta.toISOString();
  }

  private updateDebugText(text: string) {
    if (this.debugText) {
      this.debugText.text = text;
    }
    console.log("BackpackUI:", text);
  }

  public addMessage(message: Message) {
    this.currentMessages.push(message);
  }

  public removeMessage(messageId: string) {
    this.currentMessages = this.currentMessages.filter(m => m.id !== messageId);
  }

  public getCurrentMessages(): Message[] {
    return [...this.currentMessages];
  }

  public isBackpackVisible(): boolean {
    return this.isVisible;
  }
}