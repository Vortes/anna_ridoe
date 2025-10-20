import { KittyController } from "./KittyController";
import { MessageClient } from "./MessageClient";
import { BackpackUI } from "./BackpackUI";
import { GestureManager } from "./GestureManager";
import { SchedulerClient } from "./SchedulerClient";
import { MapPanel } from "./MapPanel";
import { TimeoutManager } from "./TimeoutManager";

@component
export class KittyMessengerMVP extends BaseScriptComponent {
  @input
  kittyController: KittyController;

  @input
  messageClient: MessageClient;

  @input
  backpackUI: BackpackUI;

  @input
  gestureManager: GestureManager;

  @input
  schedulerClient: SchedulerClient;

  @input
  mapPanel: MapPanel;

  @input
  pairCode: string = "1234";

  @input
  userName: string = "User";

  private isInitialized = false;

  onAwake() {
    this.initializeMVP();
  }

  private initializeMVP() {
    console.log("🚀 Kitty Messenger MVP Initializing...");
    
    // Set up pair code
    if (this.messageClient) {
      this.messageClient.setPairCode(this.pairCode);
    }
    
    if (this.schedulerClient) {
      this.schedulerClient.setPairCode(this.pairCode);
    }

    // Set up kitty controller
    if (this.kittyController) {
      this.kittyController.pairCode = this.pairCode;
      this.kittyController.userName = this.userName;
    }

    // Set up event connections
    this.setupEventConnections();

    // Start MVP demo
    this.startMVPDemo();

    this.isInitialized = true;
    console.log("✅ Kitty Messenger MVP Ready!");
  }

  private setupEventConnections() {
    // Connect kitty events
    if (this.kittyController) {
      this.kittyController.kittyArrived.add((state) => {
        console.log("🐱 Kitty arrived with state:", state);
      });

      this.kittyController.kittyDeparted.add(() => {
        console.log("🐱 Kitty departed");
      });

      this.kittyController.pettingDetected.add(() => {
        console.log("🐱 Petting detected!");
      });

      this.kittyController.feedingDetected.add(() => {
        console.log("🍽️ Feeding detected!");
      });
    }

    // Connect message events
    if (this.messageClient) {
      this.messageClient.messageSent.add((message) => {
        console.log("📤 Message sent:", message);
      });

      this.messageClient.messageReceived.add((message) => {
        console.log("📨 Message received:", message);
      });
    }

    // Connect backpack events
    if (this.backpackUI) {
      this.backpackUI.backpackOpened.add(() => {
        console.log("🎒 Backpack opened");
      });

      this.backpackUI.backpackClosed.add(() => {
        console.log("🎒 Backpack closed");
      });
    }
  }

  private startMVPDemo() {
    // Demo sequence
    TimeoutManager.setTimeout(() => {
      console.log("🎬 Starting MVP Demo...");
      this.runDemoSequence();
    }, 2000);
  }

  private runDemoSequence() {
    // Step 1: Kitty arrives
    console.log("🎬 Step 1: Kitty arrives");
    if (this.kittyController) {
      this.kittyController.activateKitty();
    }

    // Step 2: Show backpack after 3 seconds
    TimeoutManager.setTimeout(() => {
      console.log("🎬 Step 2: Opening backpack");
      if (this.backpackUI) {
        this.backpackUI.show(this.pairCode);
      }
    }, 3000);

    // Step 3: Simulate gesture detection after 5 seconds
    TimeoutManager.setTimeout(() => {
      console.log("🎬 Step 3: Simulating gestures");
      if (this.gestureManager) {
        this.gestureManager.pettingDetected.invoke();
      }
    }, 5000);

    // Step 4: Simulate message arrival after 8 seconds
    TimeoutManager.setTimeout(() => {
      console.log("🎬 Step 4: Simulating message arrival");
      if (this.messageClient) {
        this.messageClient.simulateMessageArrival(this.pairCode, "Friend");
      }
    }, 8000);

    // Step 5: Show map after 10 seconds
    TimeoutManager.setTimeout(() => {
      console.log("🎬 Step 5: Opening map");
      if (this.mapPanel) {
        this.mapPanel.show("demo_delivery");
      }
    }, 10000);
  }

  // Public methods for external control
  public activateKitty() {
    if (this.kittyController) {
      this.kittyController.activateKitty();
    }
  }

  public openBackpack() {
    if (this.backpackUI) {
      this.backpackUI.show(this.pairCode);
    }
  }

  public simulatePetting() {
    if (this.gestureManager) {
      this.gestureManager.pettingDetected.invoke();
    }
  }

  public simulateFeeding() {
    if (this.gestureManager) {
      this.gestureManager.feedingDetected.invoke();
    }
  }

  public sendTestMessage() {
    if (this.messageClient) {
      this.messageClient.sendMessage({
        pairCode: this.pairCode,
        senderName: this.userName,
        textNote: "Test message from MVP! 🐱"
      });
    }
  }

  public simulateMessageArrival() {
    if (this.messageClient) {
      this.messageClient.simulateMessageArrival(this.pairCode, "Test Friend");
    }
  }

  public getKittyState() {
    if (this.kittyController) {
      return this.kittyController.getState();
    }
    return null;
  }

  public getMessages() {
    if (this.messageClient) {
      return this.messageClient.getMessagesForPair(this.pairCode);
    }
    return [];
  }
}
