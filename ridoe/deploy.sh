#!/bin/bash

# Kitty Messenger Deployment Script
echo "🐱 Deploying Kitty Messenger..."

# Backend deployment
echo "📦 Setting up backend..."
cd backend
npm install
echo "✅ Backend dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
PORT=3000
NODE_ENV=production
UPLOADTHING_API_KEY=your_key_here
API_BASE_URL=http://localhost:3000/api
EOF
    echo "⚠️  Please update .env file with your actual API keys"
fi

echo "🚀 Starting backend server..."
npm start &
BACKEND_PID=$!

# Wait a moment for server to start
sleep 3

echo "✅ Kitty Messenger backend is running on port 3000"
echo "📱 Next steps:"
echo "   1. Update backend/.env with your UploadThing API key"
echo "   2. Open Lens Studio and import the project"
echo "   3. Configure API endpoints in MessageClient.ts"
echo "   4. Build for Spectacles"

echo "🛑 To stop the server, run: kill $BACKEND_PID"
