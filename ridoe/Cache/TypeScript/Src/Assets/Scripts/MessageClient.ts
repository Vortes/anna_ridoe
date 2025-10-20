import { MicrophoneRecorder } from "./MicrophoneRecorder";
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

export interface SendMessageRequest {
  pairCode: string;
  senderName: string;
  voiceUrl?: string;
  photoUrl?: string;
  textNote?: string;
}

@component
export class MessageClient extends BaseScriptComponent {
  @input
  apiBaseUrl: string = "http://localhost:3000/api";

  // Events
  public messageSent = new Event<Message>();
  public messageReceived = new Event<Message>();
  public uploadProgress = new Event<number>();
  public error = new Event<string>();

  private currentPairCode: string = "";
  private messages: Message[] = [];

  onAwake() {
    // Initialize message client
    console.log("📨 MessageClient initialized");
  }

  public async sendMessage(request: SendMessageRequest): Promise<boolean> {
    try {
      // Generate message ID
      const messageId = this.generateMessageId();
      
      // Calculate ETA (12-36 hours from now)
      const eta = this.calculateETA();
      
      // Create message object
      const message: Message = {
        id: messageId,
        pairCode: request.pairCode,
        senderName: request.senderName,
        voiceUrl: request.voiceUrl,
        photoUrl: request.photoUrl,
        textNote: request.textNote,
        sentAt: new Date().toISOString(),
        eta: eta,
        status: 'traveling'
      };

      // For MVP, simulate success
      this.messages.push(message);
      this.messageSent.invoke(message);
      
      console.log("📤 Message sent:", message);
      return true;
    } catch (error) {
      this.error.invoke(`Send message error: ${error}`);
      return false;
    }
  }

  public async getMessages(pairCode: string): Promise<Message[]> {
    try {
      // Return messages for this pair
      const pairMessages = this.messages.filter(msg => msg.pairCode === pairCode);
      console.log(`📨 Retrieved ${pairMessages.length} messages for pair ${pairCode}`);
      return pairMessages;
    } catch (error) {
      this.error.invoke(`Get messages error: ${error}`);
      return [];
    }
  }

  public async getArrivedMessages(pairCode: string): Promise<Message[]> {
    try {
      const arrivedMessages = this.messages.filter(msg => 
        msg.pairCode === pairCode && msg.status === 'arrived'
      );
      console.log(`📨 Retrieved ${arrivedMessages.length} arrived messages`);
      return arrivedMessages;
    } catch (error) {
      this.error.invoke(`Get arrived messages error: ${error}`);
      return [];
    }
  }

  public async markMessageAsRead(messageId: string): Promise<boolean> {
    try {
      const message = this.messages.find(m => m.id === messageId);
      if (message) {
        message.status = 'read';
        console.log(`📨 Message ${messageId} marked as read`);
        return true;
      }
      return false;
    } catch (error) {
      this.error.invoke(`Mark message as read error: ${error}`);
      return false;
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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

  public getMessagesForPair(pairCode: string): Message[] {
    return this.messages.filter(m => m.pairCode === pairCode);
  }

  public getUnreadMessages(pairCode: string): Message[] {
    return this.messages.filter(m => 
      m.pairCode === pairCode && 
      m.status === 'arrived'
    );
  }

  public setPairCode(pairCode: string) {
    this.currentPairCode = pairCode;
    console.log(`📨 Pair code set to: ${pairCode}`);
  }

  // MVP helper methods
  public simulateMessageArrival(pairCode: string, senderName: string) {
    const message: Message = {
      id: this.generateMessageId(),
      pairCode: pairCode,
      senderName: senderName,
      textNote: "Hello from your friend! 🐱",
      sentAt: new Date().toISOString(),
      eta: new Date().toISOString(),
      status: 'arrived'
    };
    
    this.messages.push(message);
    this.messageReceived.invoke(message);
    console.log("📨 Simulated message arrival:", message);
  }
}