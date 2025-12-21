# 🚀 Telegram Channel Integration Guide

## Overview

This system automatically adds products from your Telegram channel to your MongoDB database, making them instantly available in:

- ✅ Telegram Bot catalog
- ✅ Admin Panel
- ✅ Backend API

When you post a new product to your channel, the system automatically:

1. Detects the new post
2. Downloads the image
3. Parses product information
4. Creates a database entry
5. Updates all interfaces

---

## 📋 Quick Start

### Step 1: Get Your Channel ID

Your Telegram channel ID is a negative number like `-100123456789`.

**How to find it:**

1. Open your channel in Telegram Web
2. Check the URL: `https://web.telegram.org/k/#-100123456789`
3. Or forward a message from the channel to [@userinfobot](https://t.me/userinfobot)

### Step 2: Update .env Configuration

Edit `.env` and set:

```bash
TELEGRAM_CHANNEL_ID=-100123456789  # Replace with your actual channel ID
API_URL=http://localhost:3000       # Your backend URL
ADMIN_TOKEN=admin-secret-token      # Secret token for API authentication
```

### Step 3: Start the Bot

The channel listener starts automatically when the bot starts:

```bash
npm run bot
# or for development with auto-reload:
npm run dev:bot
```

You should see:

```
🚀 Starting Channel Listener...
   Channel ID: -19912939100
   API URL: http://localhost:3000

📋 Expected post format:
   TITLE | DESCRIPTION | PRICE | CATEGORY
   Example: Elegant Dress | Beautiful black evening gown | 450000 | long-dresses

✅ Channel listener is running
   Waiting for new posts in the channel...
```

---

## 📝 Post Format (IMPORTANT!)

For the system to automatically create products, channel posts **MUST** follow this exact format:

### Format Template

```
TITLE | DESCRIPTION | PRICE | CATEGORY
```

### Real Examples

**Example 1: Evening Dress**

```
👗 Elegant Evening Gown | Beautiful black dress with golden details and elegant design | 450000 | long-dresses
```

**Example 2: Sports Shoes**

```
🏃 Nike Running Shoes | Comfortable white sports shoes, perfect for running and daily use | 250000 | shoes
```

**Example 3: Leather Handbag**

```
👜 Premium Leather Bag | Brown leather handbag, spacious and durable, perfect for work | 180000 | bags
```

### Field Rules

| Field           | Rules                                  | Examples                                                                                     |
| --------------- | -------------------------------------- | -------------------------------------------------------------------------------------------- |
| **TITLE**       | 1-200 characters, can include emojis   | `👗 Elegant Dress`, `Nike Shoes`                                                             |
| **DESCRIPTION** | 1-2000 characters                      | `Beautiful black dress with golden details`                                                  |
| **PRICE**       | Numbers only (in UZS), can have commas | `450000`, `450,000`                                                                          |
| **CATEGORY**    | One of these:                          | `shoes`, `long-dresses`, `bags`, `pants-skirts`, `coats-jackets`, `tshirts-sweaters`, `sets` |

### Valid Categories

- `shoes` - All footwear
- `long-dresses` - Dresses and long gowns
- `bags` - Handbags, backpacks, etc.
- `pants-skirts` - Pants and skirts
- `coats-jackets` - Outerwear
- `tshirts-sweaters` - Casual tops
- `sets` - Matching outfit sets

### What About the Image?

Simply attach an image to your channel post. The system will:

- ✅ Automatically download it
- ✅ Save it to the server
- ✅ Make it available in the bot and admin panel

---

## 🔄 How It Works (Technical Flow)

### 1. Channel Listener Startup

```
Bot starts → Channel Listener activates → Starts polling for channel_post updates
```

### 2. Message Processing

```
New post detected
  ↓
Check if already processed (prevents duplicates)
  ↓
Extract caption text
  ↓
Parse: TITLE | DESCRIPTION | PRICE | CATEGORY
  ↓
Validate all fields
  ↓
Download image from Telegram
  ↓
Save image to /uploads folder
  ↓
Call POST /api/products with image
  ↓
Product appears in bot & admin panel immediately
```

### 3. Error Handling

If any step fails:

- ❌ Post is logged with clear error message
- ❌ Invalid posts are skipped (bot continues running)
- ❌ Already processed posts are not re-processed

---

## 📂 New Files Created

### 1. `bot/messageParser.js`

**Purpose:** Extracts and validates product data from channel post captions

**Key Functions:**

- `parseProductFromCaption(caption)` - Parses "TITLE | DESC | PRICE | CAT" format
- `parsePrice(priceStr)` - Validates price (numbers only, max 100M)
- `logParsingError(caption, error)` - Logs clear error messages

### 2. `bot/imageHandler.js`

**Purpose:** Downloads images from Telegram and saves them locally

**Key Functions:**

- `downloadAndSaveImage(bot, fileId)` - Downloads from Telegram, saves to /uploads
- `imageFileExists(imageUrl)` - Checks if file exists

### 3. `bot/channelListener.js`

**Purpose:** Main listener service that orchestrates everything

**Key Functions:**

- `startChannelListener()` - Starts polling for channel posts
- `processChannelPost(message)` - Processes one channel post
- `createProductViaAPI(data, imageUrl)` - Creates product via your backend API
- `isMessageProcessed(messageId)` - Prevents duplicates
- `markMessageProcessed(messageId)` - Tracks processed posts

**Tracks Processed Messages In:** `.processedMessages.json`

---

## 🔒 Security Features

### Duplicate Prevention

- System tracks all processed message IDs
- Same post won't be processed twice (even if bot restarts)
- Processed IDs stored in `.processedMessages.json`

### Channel Verification

- Only listens to posts from your specified `TELEGRAM_CHANNEL_ID`
- Other channels are completely ignored

### Input Validation

- Title length: 1-200 characters
- Description length: 1-2000 characters
- Price: positive number, max 100 million UZS
- Category: must be from allowed list

### Rate Limiting

- Respects Telegram API rate limits
- 30-second timeout for image downloads
- Exponential backoff on API errors

---

## 📊 Database Schema

Products are created with this structure:

```javascript
{
  _id: ObjectId,
  title: {
    en: "Product Name",
    uz: "Mahsulot Nomi",
    ru: "Название продукта"
  },
  description: {
    en: "Product description",
    uz: "Mahsulot tavsifi",
    ru: "Описание продукта"
  },
  price: 450000,              // Always in UZS
  currency: "UZS",            // Always UZS for channel posts
  category: "long-dresses",   // From your categories
  imageUrl: "/uploads/product-1766101774740-292681674.jpeg",
  createdAt: "2024-12-19T10:15:33.000Z"
}
```

---

## 🐛 Troubleshooting

### Channel listener not starting?

**Check 1: TELEGRAM_CHANNEL_ID is set**

```bash
grep TELEGRAM_CHANNEL_ID .env
# Should show: TELEGRAM_CHANNEL_ID=-100123456789
```

**Check 2: Bot token is valid**

```bash
grep TELEGRAM_BOT_TOKEN .env
```

**Check 3: Backend is running**

```bash
curl http://localhost:3000/health
# Should return: {"status": "ok", ...}
```

**Check 4: MongoDB is connected**

```bash
# Check server logs - should show: ✅ MongoDB connected successfully
```

### Posts not being processed?

**Check 1: Correct format?**

```
❌ Wrong: Just an image with no caption
❌ Wrong: Title | Description | Price (missing category)
✅ Correct: Elegant Dress | Beautiful gown | 450000 | long-dresses
```

**Check 2: Check logs**

```bash
# If running with nodemon:
npm run dev:bot

# Look for messages like:
# ✅ Parsed product: "Elegant Dress" - 450000 UZS
# ❌ Failed to parse product data from caption
```

**Check 3: Image included?**

- Posts must have an image attached
- Image must be a valid format: JPEG, PNG, GIF, WebP

### Image not showing in bot?

- Check `/uploads` folder exists and has files
- Verify backend is serving uploads: `curl http://localhost:3000/uploads/`
- Check `API_URL` in `.env` is correct

### Price not parsing?

**Valid:** `450000`, `450,000`
**Invalid:** `450.000`, `450k`, `450000 UZS`

---

## 📈 Monitoring

### View Processing Logs

When you post to the channel, you'll see:

```
📩 Processing new channel message: 12345
📝 Caption: Elegant Dress | Beautiful gown | 450000 | long-dresses
✅ Parsed product: "Elegant Dress" - 450000 UZS
📷 Downloading image (fileId: 12345ABCDE...)
✅ Image saved: /uploads/product-1766101774740-292681674.jpeg
🔄 Creating product via API: "Elegant Dress"
✅ Product created successfully: 507f1f77bcf86cd799439011

✅ Product successfully added from channel! ID: 507f1f77bcf86cd799439011
   Title: Elegant Dress
   Price: 450000 UZS
   Category: long-dresses
```

### Check Processed Messages

```bash
cat bot/.processedMessages.json
# Shows list of all processed message IDs (prevents re-processing)
```

---

## 🔧 Environment Variables Needed

Add these to your `.env` file:

```bash
# Required for channel listener
TELEGRAM_CHANNEL_ID=-100123456789      # Your channel ID
API_URL=http://localhost:3000          # Backend URL
ADMIN_TOKEN=admin-secret-token         # Authentication token for API

# Already existing
PORT=3000
MONGODB_URI=mongodb://localhost:27017/telegram-clothing-store
TELEGRAM_BOT_TOKEN=8442818600:AAFt...
JWT_SECRET=secret1234
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

---

## 🚀 Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This installs the new `form-data` package needed for image uploads.

### 2. Update .env

```bash
# Add or update these lines in .env
TELEGRAM_CHANNEL_ID=-100123456789
API_URL=http://localhost:3000
ADMIN_TOKEN=admin-secret-token
```

### 3. Start the System

**Terminal 1 - Backend Server:**

```bash
npm start
# Shows: 🚀 Server running on port 3000
```

**Terminal 2 - Telegram Bot:**

```bash
npm run bot
# Shows: 🤖 Telegram bot is running...
#        ✅ Channel listener initialized
```

### 4. Test It

Post to your channel:

```
👗 Test Dress | A beautiful test product | 100000 | long-dresses
[Attach an image]
```

Check logs - you should see the product being processed and created!

---

## 📲 Using the Bot

### For End Users

1. Message the bot `/start`
2. Select language
3. Click "View Catalog"
4. Select category
5. New products from channel appear immediately! ✨

### For Admin

1. Products appear in admin panel instantly
2. Products are searchable by category
3. All products from channel + manual uploads
4. Can edit/delete any product

---

## 🎯 What Works Now

✅ **Automatic Detection** - New channel posts detected in real-time  
✅ **Image Download** - Images automatically downloaded from Telegram  
✅ **Data Extraction** - Product info parsed from caption  
✅ **Database Creation** - Products added to MongoDB  
✅ **Bot Integration** - Products appear in bot catalog immediately  
✅ **Admin Panel** - Products visible in admin dashboard  
✅ **Duplicate Prevention** - Same post never processed twice  
✅ **Error Handling** - Invalid posts logged, system continues  
✅ **Multi-Language** - Channel posts default to English  
✅ **All Categories** - All 7 product categories supported

---

## 📝 Post Template (Copy & Paste)

```
[EMOJI] Product Name | Detailed product description here | PRICE | CATEGORY
```

**Categories:** `shoes` `long-dresses` `bags` `pants-skirts` `coats-jackets` `tshirts-sweaters` `sets`

Example:

```
👗 Elegant Evening Gown | Beautiful black dress with golden details and elegant design | 450000 | long-dresses
```

---

## ✨ That's It!

Your system is now fully integrated. Just post to the channel and watch products appear automatically! 🎉
