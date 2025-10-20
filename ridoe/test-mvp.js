// Kitty Messenger MVP Test Script
// This script tests the core functionality without requiring a backend

console.log("🐱 Kitty Messenger MVP Test Starting...");

// Test 1: Event System
console.log("🧪 Test 1: Event System");
const Event = require('./Events').default;
const testEvent = new Event();
let eventReceived = false;

testEvent.add(() => {
  eventReceived = true;
  console.log("✅ Event system working!");
});

testEvent.invoke();
console.log("Event received:", eventReceived);

// Test 2: Message Client
console.log("🧪 Test 2: Message Client");
const MessageClient = require('./MessageClient').MessageClient;
const messageClient = new MessageClient();

messageClient.setPairCode("1234");
const messages = messageClient.getMessagesForPair("1234");
console.log("Messages for pair 1234:", messages.length);

// Test 3: Gesture Simulation
console.log("🧪 Test 3: Gesture Simulation");
const GestureManager = require('./GestureManager').GestureManager;
const gestureManager = new GestureManager();

let pettingCount = 0;
let feedingCount = 0;

gestureManager.pettingDetected.add(() => {
  pettingCount++;
  console.log(`🐱 Petting detected! Count: ${pettingCount}`);
});

gestureManager.feedingDetected.add(() => {
  feedingCount++;
  console.log(`🍽️ Feeding detected! Count: ${feedingCount}`);
});

// Simulate gestures
setTimeout(() => gestureManager.pettingDetected.invoke(), 1000);
setTimeout(() => gestureManager.feedingDetected.invoke(), 2000);

// Test 4: Kitty State Management
console.log("🧪 Test 4: Kitty State Management");
const KittyController = require('./KittyController').KittyController;
const kittyController = new KittyController();

kittyController.pairCode = "1234";
kittyController.userName = "TestUser";

kittyController.kittyArrived.add((state) => {
  console.log("🐱 Kitty arrived with state:", state);
});

kittyController.pettingDetected.add(() => {
  console.log("🐱 Petting detected in controller!");
});

// Test kitty activation
setTimeout(() => {
  kittyController.activateKitty();
  const state = kittyController.getState();
  console.log("Kitty state:", state);
}, 3000);

// Test 5: Backpack UI
console.log("🧪 Test 5: Backpack UI");
const BackpackUI = require('./BackpackUI').BackpackUI;
const backpackUI = new BackpackUI();

backpackUI.backpackOpened.add(() => {
  console.log("🎒 Backpack opened!");
});

backpackUI.backpackClosed.add(() => {
  console.log("🎒 Backpack closed!");
});

// Test backpack operations
setTimeout(() => {
  backpackUI.show("1234");
  setTimeout(() => backpackUI.hide(), 2000);
}, 4000);

// Test 6: Message Flow
console.log("🧪 Test 6: Message Flow");
messageClient.messageSent.add((message) => {
  console.log("📤 Message sent:", message.id);
});

messageClient.messageReceived.add((message) => {
  console.log("📨 Message received:", message.id);
});

// Simulate message sending
setTimeout(() => {
  messageClient.sendMessage({
    pairCode: "1234",
    senderName: "TestUser",
    textNote: "Hello from MVP test! 🐱"
  });
}, 5000);

// Simulate message arrival
setTimeout(() => {
  messageClient.simulateMessageArrival("1234", "TestFriend");
}, 6000);

console.log("🎬 MVP Test sequence started. Check console for results...");
console.log("✅ All tests initiated successfully!");

// Summary after 10 seconds
setTimeout(() => {
  console.log("\n📊 MVP Test Summary:");
  console.log(`- Petting gestures detected: ${pettingCount}`);
  console.log(`- Feeding gestures detected: ${feedingCount}`);
  console.log(`- Messages in system: ${messageClient.getMessagesForPair("1234").length}`);
  console.log(`- Kitty active: ${kittyController.getState().isActive}`);
  console.log(`- Backpack visible: ${backpackUI.isBackpackVisible()}`);
  console.log("\n🎉 MVP Test Complete!");
}, 10000);


