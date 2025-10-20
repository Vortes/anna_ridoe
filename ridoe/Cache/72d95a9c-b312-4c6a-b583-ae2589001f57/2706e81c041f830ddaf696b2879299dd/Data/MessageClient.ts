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
  apiBaseUrl: string = "https://your-api.com/api";

  // Events
  public messageSent = new Event<Message>();
  public messageReceived = new Event<Message>();
  public uploadProgress = new Event<number>();
  public error = new Event<string>();

  private currentPairCode: string = "";
  private messages: Message[] = [];

  onAwake() {
    // Initialize message client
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

      // Upload to backend
      const success = await this.uploadMessage(message);
      
      if (success) {
        this.messages.push(message);
        this.messageSent.invoke(message);
        return true;
      } else {
        this.error.invoke("Failed to send message");
        return false;
      }
    } catch (error) {
      this.error.invoke(`Send message error: ${error}`);
      return false;
    }
  }

  public async getMessages(pairCode: string): Promise<Message[]> {
    try {
      const response = await this.makeRequest(`/messages?pairCode=${pairCode}`, 'GET');
      
      if (response.ok) {
        const messages = await response.json();
        this.messages = messages;
        return messages;
      } else {
        this.error.invoke("Failed to fetch messages");
        return [];
      }
    } catch (error) {
      this.error.invoke(`Get messages error: ${error}`);
      return [];
    }
  }

  public async getArrivedMessages(pairCode: string): Promise<Message[]> {
    try {
      const response = await this.makeRequest(`/messages/arrived?pairCode=${pairCode}`, 'GET');
      
      if (response.ok) {
        const messages = await response.json();
        return messages;
      } else {
        this.error.invoke("Failed to fetch arrived messages");
        return [];
      }
    } catch (error) {
      this.error.invoke(`Get arrived messages error: ${error}`);
      return [];
    }
  }

  public async markMessageAsRead(messageId: string): Promise<boolean> {
    try {
      const response = await this.makeRequest(`/messages/${messageId}/read`, 'POST');
      
      if (response.ok) {
        // Update local message status
        const message = this.messages.find(m => m.id === messageId);
        if (message) {
          message.status = 'read';
        }
        return true;
      } else {
        this.error.invoke("Failed to mark message as read");
        return false;
      }
    } catch (error) {
      this.error.invoke(`Mark message as read error: ${error}`);
      return false;
    }
  }

  private async uploadMessage(message: Message): Promise<boolean> {
    try {
      const response = await this.makeRequest('/messages', 'POST', message);
      return response.ok;
    } catch (error) {
      this.error.invoke(`Upload message error: ${error}`);
      return false;
    }
  }

  private async makeRequest(endpoint: string, method: string, body?: any): Promise<Response> {
    const url = `${this.apiBaseUrl}${endpoint}`;
    
    const options: RequestInit = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    return fetch(url, options);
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
  }
}
