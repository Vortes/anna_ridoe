// Simple Node.js/Express backend for Kitty Messenger
const express = require('express');
const cors = require('cors');
const { UploadThing } = require('uploadthing');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (replace with database in production)
let pairs = new Map();
let messages = new Map();
let deliveries = new Map();

// Initialize UploadThing
const uploadThing = new UploadThing({
  apiKey: process.env.UPLOADTHING_API_KEY,
});

// Generate 4-digit pair code
function generatePairCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Calculate ETA (12-36 hours from now)
function calculateETA() {
  const minHours = 12;
  const maxHours = 36;
  const delayHours = minHours + Math.random() * (maxHours - minHours);
  
  const eta = new Date();
  eta.setHours(eta.getHours() + delayHours);
  
  return eta.toISOString();
}

// Routes

// Create or join pair
app.post('/api/pairs/join', (req, res) => {
  const { pairCode, userName } = req.body;
  
  if (!pairCode || !userName) {
    return res.status(400).json({ error: 'Pair code and user name required' });
  }
  
  let pair = pairs.get(pairCode);
  
  if (!pair) {
    // Create new pair
    pair = {
      code: pairCode,
      userA: userName,
      userB: null,
      createdAt: new Date().toISOString()
    };
    pairs.set(pairCode, pair);
  } else {
    // Join existing pair
    if (!pair.userB) {
      pair.userB = userName;
    } else if (pair.userA !== userName && pair.userB !== userName) {
      return res.status(400).json({ error: 'Pair is full' });
    }
  }
  
  res.json(pair);
});

// Send message
app.post('/api/messages', async (req, res) => {
  const { pairCode, senderName, voiceUrl, photoUrl, textNote } = req.body;
  
  if (!pairCode || !senderName) {
    return res.status(400).json({ error: 'Pair code and sender name required' });
  }
  
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const eta = calculateETA();
  
  const message = {
    id: messageId,
    pairCode,
    senderName,
    voiceUrl,
    photoUrl,
    textNote,
    sentAt: new Date().toISOString(),
    eta,
    status: 'traveling'
  };
  
  messages.set(messageId, message);
  
  // Create delivery tracking
  const delivery = {
    messageId,
    pairCode,
    status: 'traveling',
    progress: 0,
    eta,
    currentLocation: 'departing',
    createdAt: new Date().toISOString()
  };
  
  deliveries.set(messageId, delivery);
  
  res.json(message);
});

// Get messages for pair
app.get('/api/messages', (req, res) => {
  const { pairCode } = req.query;
  
  if (!pairCode) {
    return res.status(400).json({ error: 'Pair code required' });
  }
  
  const pairMessages = Array.from(messages.values())
    .filter(msg => msg.pairCode === pairCode)
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
  
  res.json(pairMessages);
});

// Get arrived messages
app.get('/api/messages/arrived', (req, res) => {
  const { pairCode } = req.query;
  
  if (!pairCode) {
    return res.status(400).json({ error: 'Pair code required' });
  }
  
  const arrivedMessages = Array.from(messages.values())
    .filter(msg => msg.pairCode === pairCode && msg.status === 'arrived')
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
  
  res.json(arrivedMessages);
});

// Mark message as read
app.post('/api/messages/:messageId/read', (req, res) => {
  const { messageId } = req.params;
  
  const message = messages.get(messageId);
  if (!message) {
    return res.status(404).json({ error: 'Message not found' });
  }
  
  message.status = 'read';
  messages.set(messageId, message);
  
  const delivery = deliveries.get(messageId);
  if (delivery) {
    delivery.status = 'read';
    deliveries.set(messageId, delivery);
  }
  
  res.json({ success: true });
});

// Get delivery status
app.get('/api/deliveries', (req, res) => {
  const { pairCode } = req.query;
  
  if (!pairCode) {
    return res.status(400).json({ error: 'Pair code required' });
  }
  
  const pairDeliveries = Array.from(deliveries.values())
    .filter(delivery => delivery.pairCode === pairCode)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json(pairDeliveries);
});

// Get delivery updates
app.get('/api/deliveries/updates', (req, res) => {
  const { pairCode } = req.query;
  
  if (!pairCode) {
    return res.status(400).json({ error: 'Pair code required' });
  }
  
  const pairDeliveries = Array.from(deliveries.values())
    .filter(delivery => delivery.pairCode === pairCode && delivery.status === 'traveling');
  
  // Simulate progress updates
  const updates = pairDeliveries.map(delivery => {
    const now = new Date();
    const eta = new Date(delivery.eta);
    const timeElapsed = now.getTime() - new Date(delivery.createdAt).getTime();
    const totalTime = eta.getTime() - new Date(delivery.createdAt).getTime();
    
    const progress = Math.min(1, timeElapsed / totalTime);
    
    if (progress >= 1 && delivery.status === 'traveling') {
      delivery.status = 'arrived';
      delivery.progress = 1;
      deliveries.set(delivery.messageId, delivery);
      
      // Update message status
      const message = messages.get(delivery.messageId);
      if (message) {
        message.status = 'arrived';
        messages.set(delivery.messageId, message);
      }
    } else {
      delivery.progress = progress;
      deliveries.set(delivery.messageId, delivery);
    }
    
    return delivery;
  });
  
  res.json(updates);
});

// Mark delivery as read
app.post('/api/deliveries/:messageId/read', (req, res) => {
  const { messageId } = req.params;
  
  const delivery = deliveries.get(messageId);
  if (!delivery) {
    return res.status(404).json({ error: 'Delivery not found' });
  }
  
  delivery.status = 'read';
  deliveries.set(messageId, delivery);
  
  res.json({ success: true });
});

// Upload file endpoint (for UploadThing integration)
app.post('/api/upload', async (req, res) => {
  try {
    // This would integrate with UploadThing
    // For now, return a mock URL
    const mockUrl = `https://mock-upload.com/file_${Date.now()}`;
    res.json({ url: mockUrl });
  } catch (error) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Kitty Messenger API running on port ${PORT}`);
});

module.exports = app;
