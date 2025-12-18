const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const dotenv = require('dotenv');
const { Readable } = require('stream');
const { t, getUserLanguage, setUserLanguage, initUserState } = require('./languages');

// Load environment variables
dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = process.env.API_URL || 'http://localhost:3000';

if (!token) {
  console.error('❌ TELEGRAM_BOT_TOKEN is not set in .env file');
  process.exit(1);
}

// Create bot instance
const bot = new TelegramBot(token, { polling: true });

// Store user pagination state and language (in production, use Redis or database)
const userState = {};

// Initialize language module with userState reference
initUserState(userState);

// Helper function to fetch products from API with retry logic
async function fetchProducts(lang = 'en', retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(`${API_URL}/api/products`, {
        params: { lang }, // Send language parameter
        timeout: 5000 // 5 second timeout
      });
      return response.data;
    } catch (error) {
      const isLastAttempt = i === retries - 1;
      if (isLastAttempt) {
        console.error('Error fetching products after retries:', error.message);
        return [];
      }
      // Exponential backoff: wait 1s, 2s, 4s
      const waitTime = Math.pow(2, i) * 1000;
      console.warn(`Failed to fetch products (attempt ${i + 1}/${retries}), retrying in ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  return [];
}

// Helper function to format number with thousand separators
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Helper function to format price based on language
function formatPrice(price, lang = 'en') {
  if (lang === 'uz') {
    // Convert USD to UZS (approximate rate: 1 USD = 12,000 UZS)
    const uzsPrice = Math.round(price * 12000);
    // Format with thousand separators (Uzbek format: space separator)
    return `${formatNumber(uzsPrice)} so'm`;
  } else if (lang === 'ru') {
    // Russian: show in USD with руб equivalent (approximate: 1 USD = 90 RUB)
    const rubPrice = Math.round(price * 90);
    return `$${price.toFixed(2)} (≈ ${formatNumber(rubPrice)} руб)`;
  } else {
    // English: USD
    return `$${price.toFixed(2)}`;
  }
}

// Helper function to format product message
function formatProductMessage(product, lang = 'en') {
  const priceLabel = t(lang, 'price');
  const formattedPrice = formatPrice(product.price, lang);
  return `✨ *${product.title}*\n\n${product.description}\n\n💰 *${priceLabel}:* ${formattedPrice}`;
}

// Helper function to create inline keyboard
function createProductKeyboard(productIndex, totalProducts, productId, lang = 'en') {
  const keyboard = [];
  
  // Navigation buttons
  const navRow = [];
  if (totalProducts > 1) {
    if (productIndex > 0) {
      navRow.push({ text: t(lang, 'previous'), callback_data: `prev_${productIndex - 1}` });
    }
    if (productIndex < totalProducts - 1) {
      navRow.push({ text: t(lang, 'next'), callback_data: `next_${productIndex + 1}` });
    }
  }
  if (navRow.length > 0) {
    keyboard.push(navRow);
  }
  
  // Action buttons
  keyboard.push([
    { text: t(lang, 'orderNow'), callback_data: `order_${productId}` },
    { text: t(lang, 'contactAdmin'), callback_data: 'contact' }
  ]);
  
  // Back to list and language buttons
  keyboard.push([
    { text: t(lang, 'viewAllProducts'), callback_data: 'list_products' },
    { text: t(lang, 'changeLanguage'), callback_data: 'change_language' }
  ]);
  
  return {
    reply_markup: {
      inline_keyboard: keyboard
    },
    parse_mode: 'Markdown'
  };
}

// Start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const lang = getUserLanguage(chatId);
  
  // Show language selection if user hasn't selected one
  if (!userState[chatId] || !userState[chatId].language) {
    const languageKeyboard = {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🇬🇧 English', callback_data: 'lang_en' }],
          [{ text: '🇺🇿 O\'zbek', callback_data: 'lang_uz' }],
          [{ text: '🇷🇺 Русский', callback_data: 'lang_ru' }]
        ]
      },
      parse_mode: 'Markdown'
    };
    
    bot.sendMessage(chatId, t('en', 'selectLanguage'), languageKeyboard);
    return;
  }
  
  const welcomeMessage = t(lang, 'welcome');
  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'browseProducts'), callback_data: 'list_products' }],
        [{ text: t(lang, 'contactUs'), callback_data: 'contact' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    },
    parse_mode: 'Markdown'
  };

  bot.sendMessage(chatId, welcomeMessage, keyboard);
});

// Products command
bot.onText(/\/products/, async (msg) => {
  const chatId = msg.chat.id;
  await showProductList(chatId);
});

// Show product list
async function showProductList(chatId) {
  const lang = getUserLanguage(chatId);
  const products = await fetchProducts(lang); // Pass language to fetch products
  
  if (products.length === 0) {
    bot.sendMessage(chatId, t(lang, 'noProducts'));
    return;
  }

  // Store products for this user
  if (!userState[chatId]) {
    userState[chatId] = {};
  }
  userState[chatId].products = products;
  userState[chatId].currentIndex = 0;
  
  // Show first product
  await showProduct(chatId, 0);
}

// Show specific product
async function showProduct(chatId, index) {
  const state = userState[chatId];
  const lang = getUserLanguage(chatId);
  
  if (!state || !state.products || state.products.length === 0) {
    bot.sendMessage(chatId, t(lang, 'noProductsAvailable'));
    return;
  }

  if (index < 0 || index >= state.products.length) {
    return;
  }

  const product = state.products[index];
  state.currentIndex = index;

  try {
    const message = formatProductMessage(product, lang);
    const keyboard = createProductKeyboard(index, state.products.length, product._id, lang);

    // Construct full image URL for downloading
    const imageUrl = product.imageUrl.startsWith('http') 
      ? product.imageUrl 
      : `${API_URL}${product.imageUrl}`;
    
    // Try to send photo, fallback to text if image fails
    try {
      console.log(`Downloading image from: ${imageUrl}`);
      
      // Download image from backend API (works in Docker because bot can access backend internally)
      const imageResponse = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 10000,
        validateStatus: (status) => status === 200
      });

      // Validate response
      if (!imageResponse.data || imageResponse.data.length === 0) {
        throw new Error('Downloaded image is empty');
      }

      // Convert arraybuffer to buffer
      const imageBuffer = Buffer.from(imageResponse.data);
      
      console.log(`Image downloaded, size: ${imageBuffer.length} bytes`);
      
      // Validate buffer
      if (imageBuffer.length === 0) {
        throw new Error('Image buffer is empty');
      }
      
      // Extract filename from imageUrl for proper file handling
      const filename = product.imageUrl.split('/').pop() || 'product.jpg';
      
      // node-telegram-bot-api v0.64.0 accepts Buffer directly
      // Send Buffer with options (caption and keyboard)
      // The library will automatically handle the Buffer format
      await bot.sendPhoto(chatId, imageBuffer, {
        caption: message,
        parse_mode: 'Markdown',
        ...keyboard
      });
      
      console.log('Photo sent successfully');
    } catch (photoError) {
      console.error('Error sending photo:', photoError.message);
      console.error('Photo error details:', photoError.response?.data || photoError.stack);
      console.error('Full error:', JSON.stringify(photoError, Object.getOwnPropertyNames(photoError)));
      // If photo fails, send text message
      await bot.sendMessage(chatId, message, keyboard);
    }
    } catch (error) {
    console.error('Error showing product:', error);
    const lang = getUserLanguage(chatId);
    bot.sendMessage(chatId, t(lang, 'errorLoadingProduct'));
  }
}

// Handle callback queries (button clicks)
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;
  const lang = getUserLanguage(chatId);

  // Answer callback query to remove loading state
  await bot.answerCallbackQuery(query.id);

  if (data === 'list_products') {
    await showProductList(chatId);
  } else if (data === 'contact') {
    const contactMessage = t(lang, 'contactInfo');
    bot.sendMessage(chatId, contactMessage, { parse_mode: 'Markdown' });
  } else if (data.startsWith('order_')) {
    const productId = data.split('_')[1];
    const state = userState[chatId];
    const product = state?.products?.find(p => p._id === productId);
    
    if (product) {
      const orderRequestLabel = t(lang, 'orderRequest');
      const priceLabel = t(lang, 'price');
      const orderReceivedText = t(lang, 'orderReceived');
      const formattedPrice = formatPrice(product.price, lang);
      
      const orderMessage = `🛒 *${orderRequestLabel}*\n\n` +
        `Product: *${product.title}*\n` +
        `${priceLabel}: ${formattedPrice}\n\n` +
        `${orderReceivedText}`;
      bot.sendMessage(chatId, orderMessage, { parse_mode: 'Markdown' });
    }
  } else if (data.startsWith('prev_') || data.startsWith('next_')) {
    const index = parseInt(data.split('_')[1]);
    await showProduct(chatId, index);
  } else if (data === 'change_language') {
    // Show language selection
    const languageKeyboard = {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🇬🇧 English', callback_data: 'lang_en' }],
          [{ text: '🇺🇿 O\'zbek', callback_data: 'lang_uz' }],
          [{ text: '🇷🇺 Русский', callback_data: 'lang_ru' }]
        ]
      },
      parse_mode: 'Markdown'
    };
    bot.sendMessage(chatId, t(lang, 'selectLanguage'), languageKeyboard);
  } else if (data.startsWith('lang_')) {
    // Handle language selection
    const selectedLang = data.split('_')[1]; // en, uz, or ru
    setUserLanguage(chatId, selectedLang);
    
    // Send confirmation and show welcome message
    bot.sendMessage(chatId, t(selectedLang, 'languageChanged'));
    const welcomeMessage = t(selectedLang, 'welcome');
    const keyboard = {
      reply_markup: {
        inline_keyboard: [
          [{ text: t(selectedLang, 'browseProducts'), callback_data: 'list_products' }],
          [{ text: t(selectedLang, 'contactUs'), callback_data: 'contact' }],
          [{ text: t(selectedLang, 'changeLanguage'), callback_data: 'change_language' }]
        ]
      },
      parse_mode: 'Markdown'
    };
    bot.sendMessage(chatId, welcomeMessage, keyboard);
  }
});

// Error handling
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

bot.on('error', (error) => {
  console.error('Bot error:', error);
});

console.log('🤖 Telegram bot is running...');


