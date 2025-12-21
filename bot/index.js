const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const dotenv = require('dotenv');
const { Readable } = require('stream');
const { t, getUserLanguage, setUserLanguage, initUserState } = require('./languages');

// Load environment variables
dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = process.env.API_URL || 'http://localhost:3000';

// Import channel listener
const { startChannelListener } = require('./channelListener');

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

// Category mapping (internal to callback format)
const CATEGORIES = {
  'shoes': 'shoes',
  'long-dresses': 'long-dresses',
  'bags': 'bags',
  'pants-skirts': 'pants-skirts',
  'coats-jackets': 'coats-jackets',
  'tshirts-sweaters': 'tshirts-sweaters',
  'sets': 'sets',
  'all': 'all'
};

// Helper function to fetch products from API with optional category filter
async function fetchProducts(lang = 'en', category = null, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const params = { lang };
      if (category && category !== 'all') {
        params.category = category;
      }
      
      const response = await axios.get(`${API_URL}/api/products`, {
        params,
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

// Helper function to format price - always in UZS
function formatPrice(price, lang = 'en') {
  // All prices are stored and displayed in UZS
  const uzsPrice = Math.round(price);
  const formatted = formatNumber(uzsPrice);
  
  if (lang === 'uz') {
    return `${formatted} so'm`;
  } else if (lang === 'ru') {
    return `${formatted} so'm`;
  } else {
    // English also shows in UZS (Uzbekistan Sum)
    return `${formatted} so'm`;
  }
}

// Helper function to escape HTML special characters
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Helper function to format product message
function formatProductMessage(product, lang = 'en') {
  const priceLabel = t(lang, 'price');
  const formattedPrice = formatPrice(product.price, lang);
  return `✨ <b>${escapeHtml(product.title)}</b>\n\n${escapeHtml(product.description)}\n\n💰 <b>${priceLabel}:</b> ${formattedPrice}`;
}

// Helper function to create inline keyboard
function createProductKeyboard(productIndex, totalProducts, productId, lang = 'en', hasCartItems = false) {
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
  
  // Action buttons - CHANGED: Replace "Order Now" with "Add to Cart"
  const actionRow = [
    { text: t(lang, 'addToCart'), callback_data: `addcart_${productId}` }
  ];
  
  // Always show View Cart if there are items in cart, or show it anyway for consistency
  actionRow.push({ text: t(lang, 'viewCart'), callback_data: 'view_cart' });
  keyboard.push(actionRow);
  
  // Back to catalog and language buttons
  keyboard.push([
    { text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' },
    { text: t(lang, 'changeLanguage'), callback_data: 'change_language' }
  ]);
  
  return {
    reply_markup: {
      inline_keyboard: keyboard
    },
    parse_mode: 'Markdown'
  };
}

// Show catalog with category buttons
async function showCatalog(chatId) {
  const lang = getUserLanguage(chatId);
  
  const catalogKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'categoryAll'), callback_data: 'cat_all' }],
        [
          { text: t(lang, 'categoryShoes'), callback_data: 'cat_shoes' },
          { text: t(lang, 'categoryDresses'), callback_data: 'cat_long-dresses' }
        ],
        [
          { text: t(lang, 'categoryBags'), callback_data: 'cat_bags' },
          { text: t(lang, 'categoryPants'), callback_data: 'cat_pants-skirts' }
        ],
        [
          { text: t(lang, 'categoryCoats'), callback_data: 'cat_coats-jackets' },
          { text: t(lang, 'categoryTshirts'), callback_data: 'cat_tshirts-sweaters' }
        ],
        [{ text: t(lang, 'categorySets'), callback_data: 'cat_sets' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    },
    parse_mode: 'Markdown'
  };
  
  const catalogMessage = `📚 *${t(lang, 'viewCatalog')}*\n\n` +
    `${t(lang, 'selectCategory') || 'Please select a category to browse:'}`;
  
  bot.sendMessage(chatId, catalogMessage, catalogKeyboard);
}

// Show product list by category
async function showProductListByCategory(chatId, category) {
  const lang = getUserLanguage(chatId);
  const products = await fetchProducts(lang, category);
  
  if (products.length === 0) {
    bot.sendMessage(chatId, t(lang, 'noProductsInCategory'), {
      reply_markup: {
        inline_keyboard: [
          [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
          [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
        ]
      },
      parse_mode: 'Markdown'
    });
    return;
  }

  // Store products and category for this user
  if (!userState[chatId]) {
    userState[chatId] = {};
  }
  userState[chatId].products = products;
  userState[chatId].currentCategory = category;
  userState[chatId].currentIndex = 0;
  
  // Show first product
  await showProduct(chatId, 0);
}

// Show product list (legacy - shows all products)
async function showProductList(chatId) {
  const lang = getUserLanguage(chatId);
  const products = await fetchProducts(lang);
  
  if (products.length === 0) {
    bot.sendMessage(chatId, t(lang, 'noProducts'));
    return;
  }

  // Store products for this user
  if (!userState[chatId]) {
    userState[chatId] = {};
  }
  userState[chatId].products = products;
  userState[chatId].currentCategory = 'all';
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
        parse_mode: 'HTML',
        reply_markup: keyboard.reply_markup
      });
      
      console.log('Photo sent successfully');
    } catch (photoError) {
      console.error('Error sending photo:', photoError.message);
      console.error('Photo error details:', photoError.response?.data || photoError.stack);
      console.error('Full error:', JSON.stringify(photoError, Object.getOwnPropertyNames(photoError)));
      // If photo fails, send text message with HTML parsing
      await bot.sendMessage(chatId, message, { 
        parse_mode: 'HTML',
        reply_markup: keyboard.reply_markup 
      });
    }
    } catch (error) {
    console.error('Error showing product:', error);
    const lang = getUserLanguage(chatId);
    bot.sendMessage(chatId, t(lang, 'errorLoadingProduct'));
  }
}

// Products command
bot.onText(/\/products/, async (msg) => {
  const chatId = msg.chat.id;
  await showProductList(chatId);
});

// CART SYSTEM FUNCTIONS
// =====================

// Fetch user's cart from API
async function getUserCart(telegramId) {
  try {
    const response = await axios.get(`${API_URL}/api/cart/${telegramId}`, {
      timeout: 5000
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching cart:', error.message);
    return null;
  }
}

// Add product to cart (with size selection)
async function addProductToCart(telegramId, productId, size, quantity = 1, userInfo = {}) {
  try {
    const response = await axios.post(
      `${API_URL}/api/cart/${telegramId}/add`,
      {
        productId,
        size,
        quantity,
        username: userInfo.username,
        firstName: userInfo.firstName,
        lastName: userInfo.lastName
      },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error.message);
    return null;
  }
}

// Update cart item quantity
async function updateCartItemQuantity(telegramId, itemIndex, quantity) {
  try {
    const response = await axios.put(
      `${API_URL}/api/cart/${telegramId}/item/${itemIndex}`,
      { quantity },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating cart:', error.message);
    return null;
  }
}

// Remove item from cart
async function removeFromCart(telegramId, itemIndex) {
  try {
    const response = await axios.delete(
      `${API_URL}/api/cart/${telegramId}/item/${itemIndex}`,
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error removing from cart:', error.message);
    return null;
  }
}

// Create order from cart
async function createOrderFromCart(telegramId, userInfo = {}) {
  try {
    const response = await axios.post(
      `${API_URL}/api/cart/${telegramId}/order`,
      {
        username: userInfo.username,
        firstName: userInfo.firstName,
        lastName: userInfo.lastName
      },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error.message);
    return null;
  }
}

// Show size selection keyboard - detects shoe category for numeric sizes
function showSizeSelectionKeyboard(productId, category = null, lang = 'en') {
  let sizes;
  
  // PART 1: Shoe size logic - detect shoes category
  if (category === 'shoes') {
    // Shoes use NUMERIC sizes only (36-41)
    sizes = ['36', '37', '38', '39', '40', '41'];
  } else {
    // All other categories use LETTER sizes
    sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  }
  
  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        sizes.map(size => ({
          text: size,
          callback_data: `size_${productId}_${size}`
        })),
        [{ text: t(lang, 'goBack'), callback_data: 'show_catalog' }]
      ]
    },
    parse_mode: 'Markdown'
  };
  return keyboard;
}

// PART 2: Show payment method selection
function showPaymentMethodKeyboard(lang = 'en') {
  return {
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'payOnline'), callback_data: 'payment_online' }],
        [{ text: t(lang, 'reserveInStore'), callback_data: 'payment_reservation' }],
        [{ text: t(lang, 'goBack'), callback_data: 'show_catalog' }]
      ]
    },
    parse_mode: 'HTML'
  };
}

// Show payment method selection message
function showPaymentMethodSelection(chatId, lang = 'en') {
  const message = t(lang, 'choosePaymentMethod');
  bot.sendMessage(chatId, message, showPaymentMethodKeyboard(lang));
}

// Create order with specific payment method
async function createOrderWithPaymentMethod(telegramId, paymentMethod, userInfo = {}) {
  try {
    const response = await axios.post(
      `${API_URL}/api/cart/${telegramId}/order`,
      {
        username: userInfo.username,
        firstName: userInfo.firstName,
        lastName: userInfo.lastName,
        paymentMethod // NEW: pass payment method to backend
      },
      { timeout: 5000 }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error.message);
    return null;
  }
}

// Show reservation confirmation
async function showReservationConfirmation(chatId, order, lang = 'en') {
  const expirationTime = new Date(order.reservationExpiresAt);
  const formattedTime = expirationTime.toLocaleString();
  
  let message = t(lang, 'reservationConfirmed');
  message += order.orderNumber;
  message += t(lang, 'reservationExpiresIn');
  message += `\n\n${t(lang, 'reservationInfo')}${formattedTime}`;

  bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    }
  });

  console.log('✅ Reservation created:', order.orderNumber);
}

// Show online payment confirmation
async function showOnlinePaymentConfirmation(chatId, order, lang = 'en') {
  let message = t(lang, 'onlinePaidSuccess');
  message += order.orderNumber;
  message += t(lang, 'onlinePaidMessage');

  bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    }
  });

  console.log('✅ Order (Online Payment) created:', order.orderNumber);
}

// Format cart message for display
function formatCartMessage(cart, lang = 'en') {
  if (!cart || !cart.items || cart.items.length === 0) {
    return t(lang, 'cartEmpty');
  }

  let message = `🛒 <b>${t(lang, 'viewCart')}</b>\n\n`;
  let totalPrice = 0;

  cart.items.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    totalPrice += subtotal;
    const formattedPrice = formatPrice(subtotal, lang);
    message += `${index + 1}. <b>${escapeHtml(item.title)}</b>\n`;
    message += `   ${t(lang, 'sizeSelected')} ${item.size}\n`;
    message += `   ${t(lang, 'quantity')}: ${item.quantity}\n`;
    message += `   💰 ${formattedPrice}\n\n`;
  });

  message += `<b>${t(lang, 'grandTotal')}:</b> ${formatPrice(totalPrice, lang)}`;
  return message;
}

// Show cart with buttons
async function showCart(chatId) {
  const lang = getUserLanguage(chatId);
  const telegramId = String(chatId);
  
  const cart = await getUserCart(telegramId);
  
  if (!cart || !cart.items || cart.items.length === 0) {
    bot.sendMessage(chatId, t(lang, 'cartEmpty'), {
      reply_markup: {
        inline_keyboard: [
          [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
          [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
        ]
      },
      parse_mode: 'HTML'
    });
    return;
  }

  const message = formatCartMessage(cart, lang);
  
  // Build cart management buttons
  const cartButtons = [];
  if (cart.items.length > 0) {
    cartButtons.push([
      { text: t(lang, 'placeOrder'), callback_data: 'checkout' }
    ]);
  }
  
  // Buttons to manage items
  cart.items.forEach((item, index) => {
    cartButtons.push([
      { text: `${item.title.substring(0, 15)}... ${t(lang, 'decrease')}`, callback_data: `dec_${index}` },
      { text: `${item.quantity}`, callback_data: `qty_${index}` },
      { text: t(lang, 'increase'), callback_data: `inc_${index}` },
      { text: t(lang, 'remove'), callback_data: `rem_${index}` }
    ]);
  });

  cartButtons.push([
    { text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }
  ]);

  bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: cartButtons
    }
  });
}

// Show order confirmation
async function showOrderConfirmation(chatId, order, lang = 'en') {
  let message = `${t(lang, 'orderDetails')}\n\n`;
  message += `<b>${t(lang, 'orderNumberLabel')}</b> ${order.orderNumber}\n\n`;

  let total = 0;
  order.items.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    const formattedPrice = formatPrice(subtotal, lang);
    message += `${index + 1}. <b>${escapeHtml(item.title)}</b>\n`;
    message += `   ${t(lang, 'sizeSelected')} ${item.size}\n`;
    message += `   ${t(lang, 'quantity')}: ${item.quantity}\n`;
    message += `   💰 ${formattedPrice}\n\n`;
  });

  message += `<b>${t(lang, 'grandTotal')}:</b> ${formatPrice(total, lang)}\n\n`;
  message += `${t(lang, 'orderPlaced')}`;

  bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    }
  });

  // TODO: Send order to admin (you can send to a specific admin chat ID)
  console.log('✅ Order created:', order.orderNumber);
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
        [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }],
        [{ text: t(lang, 'contactUs'), callback_data: 'contact' }],
        [{ text: t(lang, 'changeLanguage'), callback_data: 'change_language' }]
      ]
    },
    parse_mode: 'Markdown'
  };

  bot.sendMessage(chatId, welcomeMessage, keyboard);
});

// Initialize channel listener BEFORE registering any other handlers
// This ensures channel_post events are properly captured
let channelListener = null;
function initializeChannelListener() {
  try {
    console.log('🔄 Initializing channel listener...');
    // Pass the main bot instance to the channel listener
    // This way they share the same polling connection
    channelListener = startChannelListener(bot);
    console.log('✅ Channel listener initialized and listening for updates');
  } catch (error) {
    console.error('⚠️  Failed to initialize channel listener:', error.message);
    console.error('   Stack:', error.stack);
    console.error('   Continuing without channel listener...');
    // Don't exit, bot can still work without channel listener
  }
}

// Initialize channel listener FIRST
initializeChannelListener();

// Handle callback queries (button clicks)
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;
  const lang = getUserLanguage(chatId);

  // Answer callback query to remove loading state
  await bot.answerCallbackQuery(query.id);

  if (data === 'show_catalog') {
    await showCatalog(chatId);
  } else if (data === 'list_products') {
    await showProductList(chatId);
  } else if (data.startsWith('cat_')) {
    // Category button clicked
    const category = data.split('_')[1];
    await showProductListByCategory(chatId, category);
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
          [{ text: t(selectedLang, 'viewCatalog'), callback_data: 'show_catalog' }],
          [{ text: t(selectedLang, 'contactUs'), callback_data: 'contact' }],
          [{ text: t(selectedLang, 'changeLanguage'), callback_data: 'change_language' }]
        ]
      },
      parse_mode: 'Markdown'
    };
    bot.sendMessage(chatId, welcomeMessage, keyboard);
  } else if (data === 'view_cart') {
    await showCart(chatId);
  } else if (data.startsWith('addcart_')) {
    const productId = data.split('_')[1];
    
    // Get the product from current state to detect category
    const state = userState[chatId];
    const product = state?.products?.find(p => p._id === productId);
    const category = product?.category;
    
    // Show size selection with category-aware sizes
    const sizeKeyboard = showSizeSelectionKeyboard(productId, category, lang);
    bot.sendMessage(chatId, t(lang, 'selectSize'), sizeKeyboard);
  } else if (data.startsWith('size_')) {
    const [_, productId, size] = data.split('_');
    const userInfo = {
      username: query.from.username,
      firstName: query.from.first_name,
      lastName: query.from.last_name
    };
    const result = await addProductToCart(String(chatId), productId, size, 1, userInfo);
    if (result) {
      bot.sendMessage(chatId, t(lang, 'addedToCart'), {
        reply_markup: {
          inline_keyboard: [
            [{ text: t(lang, 'viewCart'), callback_data: 'view_cart' }],
            [{ text: t(lang, 'viewCatalog'), callback_data: 'show_catalog' }]
          ]
        }
      });
    } else {
      bot.sendMessage(chatId, t(lang, 'errorAddingToCart'));
    }
  } else if (data.startsWith('dec_')) {
    const itemIndex = parseInt(data.split('_')[1]);
    const cart = await getUserCart(String(chatId));
    if (cart && cart.items[itemIndex].quantity > 1) {
      await updateCartItemQuantity(String(chatId), itemIndex, cart.items[itemIndex].quantity - 1);
    } else {
      await removeFromCart(String(chatId), itemIndex);
    }
    await showCart(chatId);
  } else if (data.startsWith('inc_')) {
    const itemIndex = parseInt(data.split('_')[1]);
    const cart = await getUserCart(String(chatId));
    if (cart) {
      await updateCartItemQuantity(String(chatId), itemIndex, cart.items[itemIndex].quantity + 1);
    }
    await showCart(chatId);
  } else if (data.startsWith('rem_')) {
    const itemIndex = parseInt(data.split('_')[1]);
    await removeFromCart(String(chatId), itemIndex);
    await showCart(chatId);
  } else if (data === 'checkout') {
    // PART 2: Instead of creating order directly, show payment method selection
    showPaymentMethodSelection(chatId, lang);
  } else if (data === 'payment_online') {
    // User selected online payment
    const userInfo = {
      username: query.from.username,
      firstName: query.from.first_name,
      lastName: query.from.last_name
    };
    const order = await createOrderWithPaymentMethod(String(chatId), 'online', userInfo);
    if (order) {
      await showOnlinePaymentConfirmation(chatId, order, lang);
    } else {
      bot.sendMessage(chatId, t(lang, 'errorPlacingOrder'));
    }
  } else if (data === 'payment_reservation') {
    // User selected offline store reservation
    const userInfo = {
      username: query.from.username,
      firstName: query.from.first_name,
      lastName: query.from.last_name
    };
    const order = await createOrderWithPaymentMethod(String(chatId), 'offline_reservation', userInfo);
    if (order) {
      await showReservationConfirmation(chatId, order, lang);
    } else {
      bot.sendMessage(chatId, t(lang, 'errorPlacingOrder'));
    }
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


