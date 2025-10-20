# Kitty Messenger AR - Lens Studio Project

A Spectacles AR experience that enables effortful communication through a virtual cat messenger with time-delayed delivery.

## Overview

Kitty Messenger transforms digital communication by introducing:
- **Temporal delay**: Random 12-36 hour delivery times create anticipation
- **Embodied interaction**: Hand-tracked petting and feeding gestures
- **Persistent character**: Kitty travels between friends with pre-generated travel updates

## Architecture

### Frontend (Lens Studio + Spectacles)
- **KittyController**: Main state machine managing kitty behavior
- **GestureManager**: Hand tracking for petting/feeding detection
- **MessageClient**: API communication and message management
- **BackpackUI**: Message creation and viewing interface
- **SchedulerClient**: Delivery status and travel updates
- **MapPanel**: Route visualization and progress tracking

### Backend (Node.js/Express)
- **REST API**: Message and delivery management
- **UploadThing**: Media storage and CDN
- **Pre-generated responses**: Travel narratives without LLM dependency
- **4-digit pair codes**: Simple session management

## Key Features

### Effortful Communication
- Messages take 12-36 hours to deliver
- Pre-generated travel updates every 2 hours
- Physical gesture interactions (petting, feeding)

### Embodied Interaction
- Hand tracking for proximity detection
- Petting gesture recognition (palm down, slow movement)
- Feeding gesture recognition (pinch near mouth)
- Heart VFX and eating animations

### Simple Persistence
- 4-digit pair codes for friend connections
- No authentication required
- UploadThing handles media storage
- In-memory backend storage (easily replaceable with database)

## Setup Instructions

### Backend Setup
```bash
cd backend
npm install
npm start
```

### Frontend Setup
1. Open Lens Studio
2. Import the Kitty model and scripts
3. Configure API endpoints in MessageClient
4. Set up hand tracking components
5. Build for Spectacles

## API Endpoints

- `POST /api/pairs/join` - Create/join pair with 4-digit code
- `POST /api/messages` - Send message with media
- `GET /api/messages` - Get messages for pair
- `GET /api/messages/arrived` - Get arrived messages
- `POST /api/messages/:id/read` - Mark message as read
- `GET /api/deliveries` - Get delivery status
- `GET /api/deliveries/updates` - Get travel updates

## Data Model

```typescript
interface Message {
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

interface DeliveryStatus {
  messageId: string;
  status: 'traveling' | 'arrived' | 'read';
  progress: number;
  eta: string;
  currentLocation: string;
}
```

## Gesture Recognition

### Petting Detection
- Hand within 20cm of kitty head/back
- Palm facing down (normal.y < -0.5)
- Slow movement (velocity < 0.1)
- Confidence threshold: 0.7

### Feeding Detection
- Hand within 20cm of kitty mouth
- Pinch strength > 0.5
- Confidence threshold: 0.8

## Travel System

### Pre-generated Responses
- 10 different location scenarios
- 2-hour update intervals
- Progress-based delivery timing
- Emoji and description updates

### Locations
- Central Park, Coffee Shop, Library
- Garden, Playground, Market
- Bridge, Fountain, Museum, Train Station

## Performance Considerations

### Spectacles Constraints
- Voice: 60s max, Opus 24-32 kbps
- Photo: 1080p WEBP/JPEG, <400KB
- Total payload: 5-10MB per delivery
- Gesture cooldown: 1 second

### Network Optimization
- Direct UploadThing integration
- No local caching
- Simple retry logic
- Server-gated content unlock

## Future Enhancements

- ML-based door detection
- Real-time travel tracking
- Enhanced gesture recognition
- Database persistence
- User study implementation

## Development Status

✅ Core scripts implemented
✅ Backend API structure
✅ Gesture recognition system
✅ Message delivery system
✅ Travel update system
✅ Map visualization
⏳ Spectacles integration
⏳ User testing

## License

MIT License - See LICENSE file for details
