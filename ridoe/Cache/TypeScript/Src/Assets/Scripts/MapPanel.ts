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
export class MapPanel extends BaseScriptComponent {
  // Events
  public mapOpened = new Event<void>();
  public mapClosed = new Event<void>();

  private isVisible = false;
  private currentDelivery: DeliveryStatus | null = null;
  private currentTravelUpdates: TravelUpdate[] = [];

  onAwake() {
    this.initializeMap();
  }

  private initializeMap() {
    this.isVisible = false;
    console.log("MapPanel initialized");
  }

  public show(deliveryId: string) {
    this.isVisible = true;
    this.updateMapDisplay();
    this.mapOpened.invoke();
    console.log("Map opened for delivery:", deliveryId);
  }

  public hide() {
    this.isVisible = false;
    this.mapClosed.invoke();
    console.log("Map closed");
  }

  public toggle(deliveryId: string) {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show(deliveryId);
    }
  }

  private updateMapDisplay() {
    if (!this.currentDelivery) return;
    console.log("Updating map display");
  }

  public getCurrentDelivery(): DeliveryStatus | null {
    return this.currentDelivery;
  }

  public getTravelUpdates(): TravelUpdate[] {
    return [...this.currentTravelUpdates];
  }

  public isMapVisible(): boolean {
    return this.isVisible;
  }
}
