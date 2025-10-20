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
    console.log("SchedulerClient initialized");
  }

  public setPairCode(pairCode: string) {
    this.currentPairCode = pairCode;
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
      const delivery = this.activeDeliveries.find(d => d.messageId === messageId);
      if (delivery) {
        delivery.status = 'read';
        this.deliveryStatusChanged.invoke(delivery);
      }
      return true;
    } catch (error) {
      console.error("Failed to mark delivery as read:", error);
      return false;
    }
  }
}
