#!/bin/bash

# 🚀 Telegram Channel Integration Setup Script

echo "=================================="
echo "📦 Installing Dependencies"
echo "=================================="
npm install

echo ""
echo "=================================="
echo "📝 Configuration Check"
echo "=================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "   Creating .env from template..."
    cat > .env << 'EOF'
PORT=3000
MONGODB_URI=mongodb://localhost:27017/telegram-clothing-store
TELEGRAM_BOT_TOKEN=your_bot_token_here
JWT_SECRET=secret1234
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
API_URL=http://localhost:3000
ADMIN_TOKEN=admin-secret-token
TELEGRAM_CHANNEL_ID=-100123456789
EOF
    echo "✅ Created .env file"
    echo "   📌 IMPORTANT: Update these values in .env:"
    echo "      - TELEGRAM_BOT_TOKEN (your bot token)"
    echo "      - TELEGRAM_CHANNEL_ID (your channel ID, e.g., -100123456789)"
else
    echo "✅ .env file exists"
    
    # Check if TELEGRAM_CHANNEL_ID is set
    if grep -q "TELEGRAM_CHANNEL_ID=" .env; then
        CHANNEL_ID=$(grep "TELEGRAM_CHANNEL_ID=" .env | cut -d= -f2 | tr -d '"')
        if [ "$CHANNEL_ID" = "-100123456789" ]; then
            echo "⚠️  TELEGRAM_CHANNEL_ID is still at default value"
            echo "   Update it to your actual channel ID"
        else
            echo "✅ TELEGRAM_CHANNEL_ID configured: $CHANNEL_ID"
        fi
    else
        echo "❌ TELEGRAM_CHANNEL_ID not set in .env"
        echo "   Add this line: TELEGRAM_CHANNEL_ID=-100123456789"
    fi
fi

echo ""
echo "=================================="
echo "✅ Setup Complete!"
echo "=================================="
echo ""
echo "📋 Next Steps:"
echo "1. Update .env with your actual values:"
echo "   - TELEGRAM_BOT_TOKEN"
echo "   - TELEGRAM_CHANNEL_ID"
echo ""
echo "2. Start the backend server:"
echo "   npm start"
echo ""
echo "3. In another terminal, start the bot:"
echo "   npm run bot"
echo ""
echo "4. Post to your channel using this format:"
echo "   Title | Description | Price | Category"
echo "   Example: Elegant Dress | Beautiful gown | 450000 | long-dresses"
echo ""
echo "📚 Full guide available in: CHANNEL_INTEGRATION_GUIDE.md"
echo ""
