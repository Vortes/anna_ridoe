import Event from "./Events";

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
  // Events
  public backpackOpened = new Event<void>();
  public backpackClosed = new Event<void>();
  public messageSelected = new Event<Message>();

  private isVisible = false;
  private currentMessages: Message[] = [];
  private currentPairCode: string = "";

  onAwake() {
    this.initializeBackpack();
  }

  private initializeBackpack() {
    this.isVisible = false;
    console.log("BackpackUI initialized");
  }

  public show(pairCode: string = "") {
    if (pairCode) {
      this.currentPairCode = pairCode;
    }
    
    this.isVisible = true;
    this.backpackOpened.invoke();
    console.log("Backpack opened");
  }

  public hide() {
    this.isVisible = false;
    this.backpackClosed.invoke();
    console.log("Backpack closed");
  }

  public toggle(pairCode: string = "") {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show(pairCode);
    }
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
