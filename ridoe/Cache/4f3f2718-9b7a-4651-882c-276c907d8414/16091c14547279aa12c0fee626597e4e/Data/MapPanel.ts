import { ContainerFrame } from "SpectaclesInteractionKit.lspkg/Components/UI/ContainerFrame/ContainerFrame";
import { Image } from "SpectaclesInteractionKit.lspkg/Components/UI/Image/Image";
import { Text } from "SpectaclesInteractionKit.lspkg/Components/UI/Text/Text";
import { SchedulerClient, TravelUpdate, DeliveryStatus } from "./SchedulerClient";
import Event from "./Events";

@component
export class MapPanel extends BaseScriptComponent {
  @input
  mapContainer: ContainerFrame;

  @input
  routeImage: Image;

  @input
  progressText: Text;

  @input
  locationText: Text;

  @input
  descriptionText: Text;

  @input
  emojiText: Text;

  @input
  schedulerClient: SchedulerClient;

  // Events
  public mapOpened = new Event<void>();
  public mapClosed = new Event<void>();

  private isVisible = false;
  private currentDelivery: DeliveryStatus | null = null;
  private currentTravelUpdates: TravelUpdate[] = [];

  onAwake() {
    this.initializeMap();
    this.setupEventListeners();
  }

  private initializeMap() {
    // Hide map initially
    if (this.mapContainer) {
      this.mapContainer.enabled = false;
    }
    
    this.isVisible = false;
  }

  private setupEventListeners() {
    if (this.schedulerClient) {
      this.schedulerClient.travelUpdate.add((update) => {
        this.onTravelUpdate(update);
      });

      this.schedulerClient.deliveryStatusChanged.add((status) => {
        this.onDeliveryStatusChanged(status);
      });
    }
  }

  public show(deliveryId: string) {
    if (this.schedulerClient) {
      this.currentDelivery = this.schedulerClient.getDeliveryStatus(deliveryId);
      this.currentTravelUpdates = this.schedulerClient.getTravelUpdates(deliveryId);
    }
    
    if (this.mapContainer) {
      this.mapContainer.enabled = true;
    }
    
    this.isVisible = true;
    this.updateMapDisplay();
    this.mapOpened.invoke();
  }

  public hide() {
    if (this.mapContainer) {
      this.mapContainer.enabled = false;
    }
    
    this.isVisible = false;
    this.mapClosed.invoke();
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

    // Update progress text
    if (this.progressText) {
      const progressPercent = Math.round(this.currentDelivery.progress * 100);
      this.progressText.text = `Progress: ${progressPercent}%`;
    }

    // Update location text
    if (this.locationText) {
      this.locationText.text = `Location: ${this.currentDelivery.currentLocation}`;
    }

    // Update description and emoji from latest travel update
    const latestUpdate = this.currentTravelUpdates[this.currentTravelUpdates.length - 1];
    if (latestUpdate) {
      if (this.descriptionText) {
        this.descriptionText.text = latestUpdate.description;
      }
      
      if (this.emojiText) {
        this.emojiText.text = latestUpdate.emoji;
      }
    }

    // Update route visualization
    this.updateRouteVisualization();
  }

  private updateRouteVisualization() {
    if (!this.currentDelivery || !this.routeImage) return;

    // In a real implementation, this would:
    // 1. Update the route image to show progress
    // 2. Animate the kitty's position along the route
    // 3. Show waypoints and current location
    
    // For now, we'll just update the route image opacity based on progress
    const progress = this.currentDelivery.progress;
    const opacity = 0.3 + (progress * 0.7); // Fade in as progress increases
    
    if (this.routeImage.mainMaterial) {
      const color = this.routeImage.mainMaterial.baseColor;
      color.a = opacity;
      this.routeImage.mainMaterial.baseColor = color;
    }
  }

  private onTravelUpdate(update: TravelUpdate) {
    if (this.currentDelivery && update.messageId === this.currentDelivery.messageId) {
      this.currentTravelUpdates.push(update);
      this.updateMapDisplay();
    }
  }

  private onDeliveryStatusChanged(status: DeliveryStatus) {
    if (this.currentDelivery && status.messageId === this.currentDelivery.messageId) {
      this.currentDelivery = status;
      this.updateMapDisplay();
    }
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

  // Animation methods for route visualization
  private animateRouteProgress(fromProgress: number, toProgress: number, duration: number = 1000) {
    // In a real implementation, this would animate the route progress
    // For now, we'll just update immediately
    this.updateRouteVisualization();
  }

  private animateKittyMovement(fromLocation: string, toLocation: string) {
    // In a real implementation, this would animate the kitty moving between locations
    // For now, we'll just update the display
    this.updateMapDisplay();
  }
}
