import { HandTracking } from "SpectaclesInteractionKit.lspkg/Components/HandTracking/HandTracking";
import Event from "./Events";

export interface HandGesture {
  type: 'petting' | 'feeding' | 'none';
  confidence: number;
  position: vec3;
}

@component
export class GestureManager extends BaseScriptComponent {
  @input
  handTracking: HandTracking;

  @input
  kittyHeadCollider: SceneObject;

  @input
  kittyBackCollider: SceneObject;

  @input
  kittyMouthCollider: SceneObject;

  // Events
  public pettingDetected = new Event<void>();
  public feedingDetected = new Event<void>();

  private lastGestureTime = 0;
  private gestureCooldown = 1000; // 1 second cooldown
  private pettingThreshold = 0.7;
  private feedingThreshold = 0.8;
  private proximityThreshold = 0.2; // 20cm

  onAwake() {
    this.setupHandTracking();
  }

  private setupHandTracking() {
    if (this.handTracking) {
      this.handTracking.onHandTrackingUpdated.add((handData) => {
        this.processHandGesture(handData);
      });
    }
  }

  private processHandGesture(handData: any) {
    const currentTime = getTime();
    
    // Check cooldown
    if (currentTime - this.lastGestureTime < this.gestureCooldown) {
      return;
    }

    // Get hand position and gesture data
    const handPosition = this.getHandPosition(handData);
    const gestureType = this.detectGesture(handData, handPosition);

    if (gestureType.type !== 'none') {
      this.lastGestureTime = currentTime;
      this.handleGesture(gestureType);
    }
  }

  private getHandPosition(handData: any): vec3 {
    // Extract hand position from hand tracking data
    // This is a simplified version - actual implementation would depend on Spectacles hand tracking API
    if (handData && handData.handPosition) {
      return handData.handPosition;
    }
    return new vec3(0, 0, 0);
  }

  private detectGesture(handData: any, handPosition: vec3): HandGesture {
    // Check for petting gesture
    const pettingGesture = this.detectPettingGesture(handData, handPosition);
    if (pettingGesture.confidence > this.pettingThreshold) {
      return pettingGesture;
    }

    // Check for feeding gesture
    const feedingGesture = this.detectFeedingGesture(handData, handPosition);
    if (feedingGesture.confidence > this.feedingThreshold) {
      return feedingGesture;
    }

    return { type: 'none', confidence: 0, position: handPosition };
  }

  private detectPettingGesture(handData: any, handPosition: vec3): HandGesture {
    // Check if hand is near kitty's head or back
    const isNearHead = this.isHandNearCollider(handPosition, this.kittyHeadCollider);
    const isNearBack = this.isHandNearCollider(handPosition, this.kittyBackCollider);
    
    if (isNearHead || isNearBack) {
      // Check if palm is facing down (petting motion)
      const palmDown = this.isPalmFacingDown(handData);
      const slowMovement = this.isSlowMovement(handData);
      
      const confidence = (isNearHead ? 0.5 : 0.3) + (palmDown ? 0.3 : 0) + (slowMovement ? 0.2 : 0);
      
      return {
        type: 'petting',
        confidence: Math.min(1, confidence),
        position: handPosition
      };
    }

    return { type: 'none', confidence: 0, position: handPosition };
  }

  private detectFeedingGesture(handData: any, handPosition: vec3): HandGesture {
    // Check if hand is near kitty's mouth
    const isNearMouth = this.isHandNearCollider(handPosition, this.kittyMouthCollider);
    
    if (isNearMouth) {
      // Check for pinch gesture (feeding motion)
      const pinchStrength = this.getPinchStrength(handData);
      
      if (pinchStrength > 0.5) {
        return {
          type: 'feeding',
          confidence: pinchStrength,
          position: handPosition
        };
      }
    }

    return { type: 'none', confidence: 0, position: handPosition };
  }

  private isHandNearCollider(handPosition: vec3, collider: SceneObject): boolean {
    if (!collider) return false;
    
    const colliderPosition = collider.getTransform().getWorldPosition();
    const distance = vec3.distance(handPosition, colliderPosition);
    
    return distance < this.proximityThreshold;
  }

  private isPalmFacingDown(handData: any): boolean {
    // Simplified palm orientation check
    // In a real implementation, this would use hand tracking data to determine palm orientation
    if (handData && handData.palmNormal) {
      return handData.palmNormal.y < -0.5; // Palm facing down
    }
    return false;
  }

  private isSlowMovement(handData: any): boolean {
    // Check if hand movement is slow (indicating deliberate petting)
    if (handData && handData.velocity) {
      const speed = vec3.length(handData.velocity);
      return speed < 0.1; // Slow movement threshold
    }
    return false;
  }

  private getPinchStrength(handData: any): number {
    // Get pinch strength from hand tracking data
    if (handData && handData.pinchStrength) {
      return handData.pinchStrength;
    }
    return 0;
  }

  private handleGesture(gesture: HandGesture) {
    switch (gesture.type) {
      case 'petting':
        this.pettingDetected.invoke();
        break;
      case 'feeding':
        this.feedingDetected.invoke();
        break;
    }
  }

  // Public methods for external gesture detection
  public isPettingGesture(handData: any, handPosition: vec3): boolean {
    const gesture = this.detectPettingGesture(handData, handPosition);
    return gesture.confidence > this.pettingThreshold;
  }

  public isFeedingGesture(handData: any, handPosition: vec3): boolean {
    const gesture = this.detectFeedingGesture(handData, handPosition);
    return gesture.confidence > this.feedingThreshold;
  }
}
