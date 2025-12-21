// Telegram Channel Listener
// Automatically detects new posts in a channel and creates products

const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { parseProductFromCaption, logParsingError } = require('./messageParser');
const { downloadAndSaveImage } = require('./imageHandler');
const { analyzeProductImage, needsAIProcessing } = require('./deepseekService');

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const channelId = process.env.TELEGRAM_CHANNEL_ID;
const API_URL = process.env.API_URL || 'http://localhost:3000';
const JWT_SECRET = process.env.JWT_SECRET || 'secret1234';

if (!token) {
  console.error('❌ TELEGRAM_BOT_TOKEN is not set in .env file');
  process.exit(1);
}

if (!channelId) {
  console.error('❌ TELEGRAM_CHANNEL_ID is not set in .env file');
  console.error('   Set it to your channel ID (e.g., -1001234567890)');
  console.error('   You can find your channel ID by:');
  console.error('   1. Posting a message in the channel');
  console.error('   2. Checking the logs below - the "Chat ID" shown is your channel ID');
  console.log('\n⚠️  Starting listener anyway to capture channel ID...\n');
} else {
  console.log(`✅ TELEGRAM_CHANNEL_ID configured: ${channelId}`);
}

// Generate a JWT token for authentication
function generateAuthToken() {
  try {
    const token = jwt.sign(
      { id: 'telegram-bot', username: 'bot' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    return token;
  } catch (error) {
    console.error('❌ Error generating auth token:', error.message);
    return null;
  }
}

// Create separate bot instance for listening (doesn't use polling)
const bot = new TelegramBot(token, { polling: false });

// Track processed message IDs to prevent duplicates
const processedMessagesFile = path.join(__dirname, '.processedMessages.json');
let processedMessages = new Set();

// Load processed messages from file
function loadProcessedMessages() {
  try {
    if (fs.existsSync(processedMessagesFile)) {
      const data = fs.readFileSync(processedMessagesFile, 'utf8');
      const array = JSON.parse(data);
      processedMessages = new Set(array);
      console.log(`✅ Loaded ${processedMessages.size} previously processed messages`);
    }
  } catch (error) {
    console.error('⚠️  Could not load processed messages:', error.message);
  }
}

// Save processed messages to file
function saveProcessedMessages() {
  try {
    const array = Array.from(processedMessages);
    fs.writeFileSync(processedMessagesFile, JSON.stringify(array, null, 2));
  } catch (error) {
    console.error('⚠️  Could not save processed messages:', error.message);
  }
}

// Check if message was already processed
function isMessageProcessed(messageId) {
  return processedMessages.has(messageId);
}

// Mark message as processed
function markMessageProcessed(messageId) {
  processedMessages.add(messageId);
  saveProcessedMessages();
}

/**
 * Create product via backend API
 * @param {object} productData - Product data {title, description, price, category}
 * @param {string} imageUrl - URL of saved image
 * @returns {Promise<object|null>} Created product or null if failed
 */
async function createProductViaAPI(productData, imageUrl) {
  try {
    console.log(`🔄 Creating product via API: "${productData.title}"`);
    console.log(`   Data being sent:`, JSON.stringify(productData, null, 2));

    const FormData = require('form-data');
    const fs = require('fs');
    const path = require('path');

    // Get the absolute path to the saved image
    const filename = imageUrl.split('/').pop();
    const filePath = path.join(__dirname, '../uploads', filename);

    if (!fs.existsSync(filePath)) {
      console.error('❌ Image file not found:', filePath);
      return null;
    }

    // Create FormData
    const form = new FormData();
    form.append('title', productData.title);
    form.append('description', productData.description);
    form.append('price', productData.price.toString());
    form.append('currency', 'UZS');
    form.append('category', productData.category);
    form.append('image', fs.createReadStream(filePath));

    console.log(`📤 Sending FormData to backend:`);
    console.log(`   - title: "${productData.title}"`);
    console.log(`   - description: "${productData.description}"`);
    console.log(`   - price: ${productData.price} UZS`);
    console.log(`   - category: ${productData.category}`);
    console.log(`   - image: ${filename}`);

    const authToken = generateAuthToken();
    if (!authToken) {
      console.error('❌ Failed to generate authentication token');
      return null;
    }

    // Make API request
    const response = await axios.post(`${API_URL}/api/products`, form, {
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${authToken}`
      },
      timeout: 10000
    });

    console.log(`✅ Backend response status: ${response.status}`);
    console.log(`   Response data:`, JSON.stringify(response.data, null, 2));

    if (response.status === 201 || response.status === 200) {
      console.log(`✅ Product created successfully: ${response.data._id}`);
      return response.data;
    } else {
      console.error('❌ Unexpected response status:', response.status);
      return null;
    }
  } catch (error) {
    console.error('❌ Error creating product via API:', error.message);
    if (error.response?.data) {
      console.error('   Backend error response:', error.response.data);
    }
    if (error.response?.status) {
      console.error('   HTTP Status:', error.response.status);
    }
    console.error('   Full error:', error.stack);
    return null;
  }
}

/**
 * Process channel post message - WITH AI GENERATION FLOW
 * 
 * FLOW:
 * Step 1: Parse caption (extract price, detect missing fields)
 * Step 2: Download image
 * Step 3: Check if AI is needed (price-only or missing fields)
 * Step 4: If needed, call DeepSeek AI to generate title/description/category
 * Step 5: Validate all fields are present
 * Step 6: Send to backend API
 * Step 7: Save to MongoDB
 * 
 * @param {object} message - Telegram message object
 */
async function processChannelPost(message) {
  try {
    const messageId = message.message_id;

    // Check if already processed
    if (isMessageProcessed(messageId)) {
      console.log(`⏭️  Skipping already processed message: ${messageId}`);
      return;
    }

    console.log(`\n📩 Processing new channel message: ${messageId}`);

    // Must have a caption (product info)
    if (!message.caption) {
      console.log('⏭️  Skipping message without caption (not a product post)');
      markMessageProcessed(messageId);
      return;
    }

    // Must have a photo
    if (!message.photo || message.photo.length === 0) {
      console.log('⏭️  Skipping message without photo');
      markMessageProcessed(messageId);
      return;
    }

    console.log(`📝 Caption: ${message.caption}`);

    // ========================================
    // STEP 1: Parse product data from caption
    // ========================================
    const productData = parseProductFromCaption(message.caption);
    if (!productData) {
      console.error('❌ Failed to parse product data from caption');
      markMessageProcessed(messageId);
      return;
    }

    console.log(`✅ Parsed product: price=${productData.price} UZS`);

    // ========================================
    // STEP 2: Download image
    // ========================================
    const photoFileId = message.photo[message.photo.length - 1].file_id;
    console.log(`📷 Downloading image (fileId: ${photoFileId.substring(0, 20)}...)`);

    const imageInfo = await downloadAndSaveImage(bot, photoFileId);
    if (!imageInfo) {
      console.error('❌ Failed to download image');
      markMessageProcessed(messageId);
      return;
    }

    console.log(`✅ Image saved: ${imageInfo.url}`);

    // ========================================
    // STEP 3: Check if AI processing is needed
    // ========================================
    const filePath = path.join(__dirname, '../uploads', imageInfo.url.split('/').pop());
    
    if (needsAIProcessing(productData)) {
      console.log(`\n🤖 AI PROCESSING REQUIRED`);
      console.log(`   Reason: Missing fields - title: ${!productData.title}, description: ${!productData.description}, category: ${!productData.category}`);

      // ========================================
      // STEP 4: Call DeepSeek AI
      // ========================================
      const aiResult = await analyzeProductImage(filePath);
      
      if (!aiResult) {
        console.error(`\n❌ AI analysis failed - cannot proceed without title/description/category`);
        markMessageProcessed(messageId);
        return;
      }

      // ========================================
      // STEP 5: Inject AI results into product
      // ========================================
      console.log(`\n✅ Injecting AI-generated data into product`);
      productData.title = aiResult.title;
      productData.description = aiResult.description;
      productData.category = aiResult.category;
      
      console.log(`   Title: "${productData.title}"`);
      console.log(`   Description: "${productData.description.substring(0, 50)}..."`);
      console.log(`   Category: ${productData.category}`);
    } else {
      console.log(`\n✅ All required fields present - skipping AI processing`);
      console.log(`   Title: "${productData.title}"`);
      console.log(`   Description: "${productData.description}"`);
      console.log(`   Category: ${productData.category}`);
    }

    // ========================================
    // STEP 6: Create product via API
    // (Schema validation happens here in backend)
    // ========================================
    const created = await createProductViaAPI(productData, imageInfo.url);
    if (!created) {
      console.error('❌ Failed to create product');
      markMessageProcessed(messageId);
      return;
    }

    // ========================================
    // STEP 7: Mark as processed (saved to DB)
    // ========================================
    markMessageProcessed(messageId);
    console.log(`\n✅ Product successfully added from channel! ID: ${created._id}`);
    console.log(`   Title: ${created.title}`);
    console.log(`   Price: ${created.price} UZS`);
    console.log(`   Category: ${created.category}`);

  } catch (error) {
    console.error('❌ Error processing channel post:', error.message);
    console.error(error.stack);
  }
}

/**
 * Start listening to channel updates
 * @param {TelegramBot} botInstance - The main bot instance (already polling)
 */
function startChannelListener(botInstance) {
  if (!botInstance) {
    console.error('❌ Channel listener requires main bot instance');
    return null;
  }

  console.log(`\n🚀 Starting Channel Listener...`);
  console.log(`   Channel ID: ${channelId}`);
  console.log(`   Bot Token: ${token.substring(0, 10)}...`);
  console.log(`   API URL: ${API_URL}`);
  console.log(`\n📋 Expected post format:`);
  console.log(`   TITLE | DESCRIPTION | PRICE | CATEGORY`);
  console.log(`   Example: Elegant Dress | Beautiful black evening gown | 450000 | long-dresses\n`);

  // Load previously processed messages
  loadProcessedMessages();

  // Register the channel_post handler
  console.log(`📍 Registering channel_post event handler...`);
  botInstance.on('channel_post', async (message) => {
    console.log(`\n════════════════════════════════════════════════`);
    console.log(`🔔 CHANNEL_POST EVENT RECEIVED`);
    console.log(`════════════════════════════════════════════════`);
    console.log(`   Message ID: ${message.message_id}`);
    console.log(`   Chat ID: ${message.chat.id}`);
    console.log(`   Target Channel ID: ${channelId ? parseInt(channelId) : 'NOT SET'}`);
    console.log(`   Match: ${channelId && message.chat.id === parseInt(channelId) ? '✅ YES' : '❌ NO'}`);
    
    // If channel ID not configured, show the actual ID and skip
    if (!channelId) {
      console.log(`\n⚠️  TELEGRAM_CHANNEL_ID not configured!`);
      console.log(`📌 UPDATE YOUR .env FILE WITH:`);
      console.log(`   TELEGRAM_CHANNEL_ID=${message.chat.id}`);
      console.log('===============================================\n');
      return;
    }
    
    // Only process posts from our target channel
    if (message.chat.id !== parseInt(channelId)) {
      console.log('Skipping: Not from target channel');
      console.log('===============================================\n');
      return;
    }

    console.log('✅ Update is from target channel - PROCESSING\n');
    await processChannelPost(message);
    console.log(`===============================================\n`);
  });

  console.log('✅ Channel listener is running');
  console.log('   Waiting for new posts in the channel...\n');

  return botInstance;
}

module.exports = {
  startChannelListener,
  processChannelPost,
  isMessageProcessed,
  markMessageProcessed,
  loadProcessedMessages,
  saveProcessedMessages
};

// If run directly, start the listener
if (require.main === module) {
  const mainBot = new TelegramBot(token, { polling: true });
  startChannelListener(mainBot);
  
  // Keep process alive
  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down channel listener...');
    saveProcessedMessages();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down channel listener...');
    saveProcessedMessages();
    process.exit(0);
  });
}
