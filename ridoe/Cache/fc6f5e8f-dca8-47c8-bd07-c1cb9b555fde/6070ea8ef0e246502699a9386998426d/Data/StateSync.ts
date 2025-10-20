import Event from "./Events";

export interface KittyState {
  happiness: number;
  hunger: number;
  lastSeenAt: string;
  currentLocation: string;
}

@component
export class StateSync extends BaseScriptComponent {
  @input
  apiBaseUrl: string = "https://your-api.com/api";

  @input
  syncInterval: number = 30000; // 30 seconds

  // Events
  public stateUpdated = new Event<KittyState>();
  public syncError = new Event<string>();

  private currentState: KittyState = {
    happiness: 50,
    hunger: 50,
    lastSeenAt: new Date().toISOString(),
    currentLocation: "home"
  };

  private syncTimer: number | null = null;
  private currentPairCode: string = "";

  onAwake() {
    this.initializeStateSync();
  }

  private initializeStateSync() {
    console.log("StateSync initialized");
    this.startPeriodicSync();
  }

  public setPairCode(pairCode: string) {
    this.currentPairCode = pairCode;
  }

  public updateLocalState(newState: Partial<KittyState>) {
    this.currentState = { ...this.currentState, ...newState };
    this.currentState.lastSeenAt = new Date().toISOString();
    this.stateUpdated.invoke(this.currentState);
  }

  public async syncWithServer(): Promise<boolean> {
    if (!this.currentPairCode) {
      this.syncError.invoke("No pair code set");
      return false;
    }

    try {
      // Send current state to server
      const response = await this.makeRequest('/kitty/state', 'POST', {
        pairCode: this.currentPairCode,
        state: this.currentState
      });

      if (response.ok) {
        const serverState = await response.json();
        this.currentState = { ...this.currentState, ...serverState };
        this.stateUpdated.invoke(this.currentState);
        console.log("State synced with server");
        return true;
      } else {
        this.syncError.invoke("Failed to sync with server");
        return false;
      }
    } catch (error) {
      this.syncError.invoke(`Sync error: ${error}`);
      return false;
    }
  }

  public async fetchServerState(): Promise<KittyState | null> {
    if (!this.currentPairCode) {
      return null;
    }

    try {
      const response = await this.makeRequest(`/kitty/state?pairCode=${this.currentPairCode}`, 'GET');
      
      if (response.ok) {
        const serverState = await response.json();
        this.currentState = { ...this.currentState, ...serverState };
        this.stateUpdated.invoke(this.currentState);
        return this.currentState;
      }
    } catch (error) {
      this.syncError.invoke(`Fetch error: ${error}`);
    }

    return null;
  }

  private startPeriodicSync() {
    this.syncTimer = setInterval(() => {
      this.syncWithServer();
    }, this.syncInterval);
  }

  private stopPeriodicSync() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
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

  public getCurrentState(): KittyState {
    return { ...this.currentState };
  }

  public increaseHappiness(amount: number = 10) {
    this.updateLocalState({
      happiness: Math.min(100, this.currentState.happiness + amount)
    });
  }

  public decreaseHappiness(amount: number = 5) {
    this.updateLocalState({
      happiness: Math.max(0, this.currentState.happiness - amount)
    });
  }

  public increaseHunger(amount: number = 15) {
    this.updateLocalState({
      hunger: Math.min(100, this.currentState.hunger + amount)
    });
  }

  public decreaseHunger(amount: number = 10) {
    this.updateLocalState({
      hunger: Math.max(0, this.currentState.hunger - amount)
    });
  }

  public setLocation(location: string) {
    this.updateLocalState({
      currentLocation: location
    });
  }

  onDestroy() {
    this.stopPeriodicSync();
  }
}
