# 🚀 Quick Start Guide

Follow these steps to get your Telegram Clothing Store up and running in minutes!

## Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install admin panel dependencies
cd admin-panel
npm install
cd ..
```

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/telegram-clothing-store
TELEGRAM_BOT_TOKEN=your_bot_token_here
JWT_SECRET=your_random_secret_here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

**Get your Telegram Bot Token:**
1. Open Telegram
2. Search for [@BotFather](https://t.me/botfather)
3. Send `/newbot` and follow instructions
4. Copy the token and paste it in `.env`

## Step 3: Start MongoDB

Make sure MongoDB is running on your system:

```bash
# macOS (if installed via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud) - just update MONGODB_URI
```

## Step 4: Run the Application

### Development Mode (Recommended for first run)

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Telegram Bot:**
```bash
npm run dev:bot
```

**Terminal 3 - Admin Panel:**
```bash
cd admin-panel
npm start
```

### Production Mode

**Terminal 1 - Build Admin Panel:**
```bash
cd admin-panel
npm run build
cd ..
```

**Terminal 2 - Start Backend (serves admin panel automatically):**
```bash
npm start
```

**Terminal 3 - Start Telegram Bot:**
```bash
npm run bot
```

## Step 5: Access the Application

- **Admin Panel:** http://localhost:3000
  - Login: `admin` / `admin123`
- **Telegram Bot:** Search for your bot in Telegram and send `/start`

## Step 6: Add Your First Product

1. Go to http://localhost:3000
2. Login with admin credentials
3. Click "Add New Product"
4. Fill in the form and upload an image
5. Save - the product will appear in your Telegram bot immediately!

## ✅ You're All Set!

Your Telegram bot is now live and ready to showcase your products!

## 🆘 Troubleshooting

**Bot not responding?**
- Check that `TELEGRAM_BOT_TOKEN` is correct
- Ensure bot process is running (`npm run bot`)

**MongoDB connection error?**
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`

**Admin panel not loading?**
- Ensure backend is running
- Check browser console for errors

---

For detailed documentation, see [README.md](./README.md)


