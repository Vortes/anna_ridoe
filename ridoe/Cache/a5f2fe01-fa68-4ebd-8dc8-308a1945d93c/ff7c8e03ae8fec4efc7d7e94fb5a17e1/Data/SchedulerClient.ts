import Event from "./Events";

export interface TravelUpdate {
  id: string;
  messageId: string;
  timestamp: string;
  location: string;
  progress: number; // 0-1
  description: string;
  emoji: string;
}

export interface DeliveryStatus {
  messageId: string;
  status: 'traveling' | 'arrived' | 'read';
  progress: number;
  eta: string;
  currentLocation: string;
}

@component
export class SchedulerClient extends BaseScriptComponent {
  @input
  apiBaseUrl: string = "https://your-api.com/api";

  // Events
  public kittyArrived = new Event<void>();
  public kittyDeparted = new Event<void>();
  public travelUpdate = new Event<TravelUpdate>();
  public deliveryStatusChanged = new Event<DeliveryStatus>();

  private currentPairCode: string = "";
  private activeDeliveries: DeliveryStatus[] = [];
  private travelUpdates: TravelUpdate[] = [];

  // Pre-generated travel responses
  private travelResponses = [
    { location: "Central Park", description: "Kitty is taking a leisurely stroll through the park, stopping to watch the birds.", emoji: "🐦" },
    { location: "Coffee Shop", description: "Kitty found a cozy spot near the window, watching people go by.", emoji: "☕" },
    { location: "Library", description: "Kitty is quietly exploring the bookshelves, being very careful not to disturb anyone.", emoji: "📚" },
    { location: "Garden", description: "Kitty discovered a sunny patch of grass and is basking in the warmth.", emoji: "🌞" },
    { location: "Playground", description: "Kitty is watching children play, tail swishing with curiosity.", emoji: "🎠" },
    { location: "Market", description: "Kitty is weaving through the stalls, sniffing at interesting smells.", emoji: "🛒" },
    { location: "Bridge", description: "Kitty paused on the bridge to watch the water flow underneath.", emoji: "🌉" },
    { location: "Fountain", description: "Kitty is sitting by the fountain, listening to the gentle water sounds.", emoji: "⛲" },
    { location: "Museum", description: "Kitty is quietly exploring the exhibits, being very respectful.", emoji: "🏛️" },
    { location: "Train Station", description: "Kitty is waiting patiently, watching trains come and go.", emoji: "🚂" }
  ];

  onAwake() {
    this.initializeScheduler();
  }

  private initializeScheduler() {
    // Start checking for delivery updates
    this.startDeliveryMonitoring();
  }

  public setPairCode(pairCode: string) {
    this.currentPairCode = pairCode;
    this.loadActiveDeliveries(pairCode);
  }

  private async loadActiveDeliveries(pairCode: string) {
    try {
      const response = await this.makeRequest(`/deliveries?pairCode=${pairCode}`, 'GET');
      
      if (response.ok) {
        const deliveries = await response.json();
        this.activeDeliveries = deliveries;
        this.monitorDeliveries();
      }
    } catch (error) {
      console.error("Failed to load active deliveries:", error);
    }
  }

  private startDeliveryMonitoring() {
    // Check for delivery updates every 5 minutes
    setInterval(() => {
      this.checkDeliveryUpdates();
    }, 5 * 60 * 1000);
  }

  private async checkDeliveryUpdates() {
    if (!this.currentPairCode) return;

    try {
      const response = await this.makeRequest(`/deliveries/updates?pairCode=${this.currentPairCode}`, 'GET');
      
      if (response.ok) {
        const updates = await response.json();
        this.processDeliveryUpdates(updates);
      }
    } catch (error) {
      console.error("Failed to check delivery updates:", error);
    }
  }

  private processDeliveryUpdates(updates: any[]) {
    for (const update of updates) {
      const existingDelivery = this.activeDeliveries.find(d => d.messageId === update.messageId);
      
      if (existingDelivery) {
        // Update existing delivery
        existingDelivery.status = update.status;
        existingDelivery.progress = update.progress;
        existingDelivery.currentLocation = update.currentLocation;
        
        this.deliveryStatusChanged.invoke(existingDelivery);
        
        // Check if kitty arrived
        if (update.status === 'arrived' && existingDelivery.status !== 'arrived') {
          this.kittyArrived.invoke();
        }
      } else {
        // Add new delivery
        const newDelivery: DeliveryStatus = {
          messageId: update.messageId,
          status: update.status,
          progress: update.progress,
          eta: update.eta,
          currentLocation: update.currentLocation
        };
        
        this.activeDeliveries.push(newDelivery);
        this.deliveryStatusChanged.invoke(newDelivery);
      }
    }
  }

  private monitorDeliveries() {
    for (const delivery of this.activeDeliveries) {
      if (delivery.status === 'traveling') {
        this.simulateTravelProgress(delivery);
      }
    }
  }

  private simulateTravelProgress(delivery: DeliveryStatus) {
    // Simulate travel progress with pre-generated updates
    const updateInterval = 2 * 60 * 60 * 1000; // Every 2 hours
    
    setTimeout(() => {
      if (delivery.status === 'traveling') {
        this.generateTravelUpdate(delivery);
        this.simulateTravelProgress(delivery); // Continue monitoring
      }
    }, updateInterval);
  }

  private generateTravelUpdate(delivery: DeliveryStatus) {
    // Select random travel response
    const response = this.travelResponses[Math.floor(Math.random() * this.travelResponses.length)];
    
    // Update progress
    delivery.progress = Math.min(1, delivery.progress + 0.1);
    delivery.currentLocation = response.location;
    
    // Create travel update
    const travelUpdate: TravelUpdate = {
      id: `update_${Date.now()}`,
      messageId: delivery.messageId,
      timestamp: new Date().toISOString(),
      location: response.location,
      progress: delivery.progress,
      description: response.description,
      emoji: response.emoji
    };
    
    this.travelUpdates.push(travelUpdate);
    this.travelUpdate.invoke(travelUpdate);
    
    // Check if delivery should arrive
    if (delivery.progress >= 1) {
      delivery.status = 'arrived';
      this.kittyArrived.invoke();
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

  public getActiveDeliveries(): DeliveryStatus[] {
    return [...this.activeDeliveries];
  }

  public getTravelUpdates(messageId: string): TravelUpdate[] {
    return this.travelUpdates.filter(update => update.messageId === messageId);
  }

  public getDeliveryStatus(messageId: string): DeliveryStatus | undefined {
    return this.activeDeliveries.find(d => d.messageId === messageId);
  }

  public async markDeliveryAsRead(messageId: string): Promise<boolean> {
    try {
      const response = await this.makeRequest(`/deliveries/${messageId}/read`, 'POST');
      
      if (response.ok) {
        const delivery = this.activeDeliveries.find(d => d.messageId === messageId);
        if (delivery) {
          delivery.status = 'read';
          this.deliveryStatusChanged.invoke(delivery);
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to mark delivery as read:", error);
      return false;
    }
  }
}
