const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const axios = require('axios');

// Helper function to send order notification to admin
async function notifyAdminOfOrder(order) {
  try {
    const adminChatId = process.env.ADMIN_TELEGRAM_ID;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!adminChatId || !botToken) {
      console.warn('⚠️  Admin notification skipped: ADMIN_TELEGRAM_ID or TELEGRAM_BOT_TOKEN not set');
      return;
    }

    // Validate admin chat ID is a number
    const chatId = parseInt(adminChatId, 10);
    if (isNaN(chatId)) {
      console.error('❌ Invalid ADMIN_TELEGRAM_ID format:', adminChatId);
      return;
    }

    // Validate order has required fields
    if (!order.orderNumber || !order.items || order.items.length === 0) {
      console.error('❌ Order missing required fields for notification');
      return;
    }

    // Format order message for admin
    let message = `📦 <b>NEW ORDER RECEIVED</b>\n\n`;
    message += `<b>Order #:</b> ${order.orderNumber}\n`;
    message += `<b>Customer:</b> ${order.firstName || 'Unknown'} ${order.lastName || ''}\n`;
    message += `<b>Username:</b> @${order.username || 'N/A'}\n`;
    message += `<b>Telegram ID:</b> ${order.telegramId}\n\n`;
    
    message += `<b>Items:</b>\n`;
    order.items.forEach((item, index) => {
      message += `${index + 1}. <b>${item.title || 'Unknown'}</b>\n`;
      message += `   Size: ${item.size || 'N/A'} | Qty: ${item.quantity || 0} | Price: ${(item.price || 0).toLocaleString()} ${order.currency}\n`;
    });
    
    message += `\n<b>Total:</b> ${(order.totalPrice || 0).toLocaleString()} ${order.currency}\n`;
    message += `<b>Status:</b> ${order.status}\n`;
    message += `<b>Date:</b> ${new Date(order.createdAt).toLocaleString()}`;

    // Send via Telegram Bot API
    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    await axios.post(telegramApiUrl, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    }, { timeout: 5000 });

    console.log(`✅ Order notification sent to admin (Chat ID: ${chatId})`);
  } catch (error) {
    console.error('❌ Failed to notify admin of order:', error.response?.status, error.response?.data || error.message);
    // Don't throw - order was already created, this is just a notification
  }
}

// Helper function to send reservation notification to admin (with expiration info)
async function notifyAdminOfReservation(order) {
  try {
    const adminChatId = process.env.ADMIN_TELEGRAM_ID;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!adminChatId || !botToken) {
      console.warn('⚠️  Admin notification skipped: ADMIN_TELEGRAM_ID or TELEGRAM_BOT_TOKEN not set');
      return;
    }

    // Validate admin chat ID is a number
    const chatId = parseInt(adminChatId, 10);
    if (isNaN(chatId)) {
      console.error('❌ Invalid ADMIN_TELEGRAM_ID format:', adminChatId);
      return;
    }

    // Validate order has required fields
    if (!order.orderNumber || !order.items || order.items.length === 0) {
      console.error('❌ Order missing required fields for notification');
      return;
    }

    // Format reservation message for admin
    let message = `🛍️ <b>NEW STORE RESERVATION</b>\n\n`;
    message += `<b>Order #:</b> ${order.orderNumber}\n`;
    message += `<b>Customer:</b> ${order.firstName || 'Unknown'} ${order.lastName || ''}\n`;
    message += `<b>Username:</b> @${order.username || 'N/A'}\n`;
    message += `<b>Telegram ID:</b> ${order.telegramId}\n\n`;
    
    message += `<b>Reserved Items:</b>\n`;
    order.items.forEach((item, index) => {
      message += `${index + 1}. <b>${item.title || 'Unknown'}</b>\n`;
      message += `   Size: ${item.size || 'N/A'} | Qty: ${item.quantity || 0} | Price: ${(item.price || 0).toLocaleString()} ${order.currency}\n`;
    });
    
    message += `\n<b>Total:</b> ${(order.totalPrice || 0).toLocaleString()} ${order.currency}\n`;
    message += `<b>Status:</b> RESERVED (In Store)\n`;
    
    // Calculate expiration time (24 hours from now)
    if (order.reservationExpiresAt) {
      const expirationTime = new Date(order.reservationExpiresAt);
      message += `⏰ <b>Expires:</b> ${expirationTime.toLocaleString()}\n`;
    }
    message += `<b>Created:</b> ${new Date(order.createdAt).toLocaleString()}`;

    // Send via Telegram Bot API
    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    await axios.post(telegramApiUrl, {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    }, { timeout: 5000 });

    console.log(`✅ Reservation notification sent to admin (Chat ID: ${chatId})`);
  } catch (error) {
    console.error('❌ Failed to notify admin of reservation:', error.response?.status, error.response?.data || error.message);
    // Don't throw - order was already created, this is just a notification
  }
}

// Get user's cart
exports.getCart = async (req, res) => {
  try {
    const { telegramId } = req.params;
    
    let cart = await Cart.findOne({ telegramId });
    
    if (!cart) {
      cart = new Cart({
        telegramId,
        items: []
      });
    }
    
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching cart', message: error.message });
  }
};

// Add product to cart
exports.addToCart = async (req, res) => {
  try {
    const { telegramId } = req.params;
    const { productId, size, quantity = 1, username, firstName, lastName } = req.body;
    
    if (!productId || !size) {
      return res.status(400).json({ error: 'Product ID and size are required' });
    }
    
    // Get product details
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Find or create cart
    let cart = await Cart.findOne({ telegramId });
    if (!cart) {
      cart = new Cart({
        telegramId,
        username,
        firstName,
        lastName,
        items: []
      });
    }
    
    // Check if item already exists in cart (same product, same size)
    const existingItemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId && item.size === size
    );
    
    if (existingItemIndex > -1) {
      // Increase quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        productId,
        title: typeof product.title === 'string' ? product.title : product.title.en,
        price: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
        size,
        quantity
      });
    }
    
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error adding to cart', message: error.message });
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const { telegramId, itemIndex } = req.params;
    const { quantity } = req.body;
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }
    
    const cart = await Cart.findOne({ telegramId });
    if (!cart || !cart.items[itemIndex]) {
      return res.status(404).json({ error: 'Cart or item not found' });
    }
    
    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error updating cart', message: error.message });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { telegramId, itemIndex } = req.params;
    
    const cart = await Cart.findOne({ telegramId });
    if (!cart || !cart.items[itemIndex]) {
      return res.status(404).json({ error: 'Cart or item not found' });
    }
    
    cart.items.splice(itemIndex, 1);
    await cart.save();
    
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error removing from cart', message: error.message });
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    const { telegramId } = req.params;
    
    const cart = await Cart.findOne({ telegramId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    cart.items = [];
    await cart.save();
    
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error clearing cart', message: error.message });
  }
};

// Create order from cart with payment method selection
exports.createOrder = async (req, res) => {
  try {
    const { telegramId } = req.params;
    const { username, firstName, lastName, paymentMethod = 'online' } = req.body;
    
    // Validate payment method
    if (!['online', 'offline_reservation'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method' });
    }
    
    // Get cart
    const cart = await Cart.findOne({ telegramId });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }
    
    // Create order items and calculate total
    const orderItems = [];
    let totalPrice = 0;
    
    for (const item of cart.items) {
      const subtotal = item.price * item.quantity;
      totalPrice += subtotal;
      
      orderItems.push({
        productId: item.productId,
        title: item.title,
        price: item.price,
        size: item.size,
        quantity: item.quantity,
        subtotal
      });
    }
    
    // Determine order status and reservation expiration based on payment method
    let orderStatus = 'pending';
    let reservationExpiresAt = null;
    
    if (paymentMethod === 'offline_reservation') {
      orderStatus = 'reserved';
      // Set expiration to 24 hours from now
      reservationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    }
    
    // Create order
    const order = new Order({
      telegramId,
      username,
      firstName,
      lastName,
      items: orderItems,
      subtotal: totalPrice,
      totalPrice,
      currency: 'UZS',
      status: orderStatus,
      paymentMethod,
      reservationExpiresAt
    });
    
    await order.save();
    
    // Clear cart after successful order
    cart.items = [];
    await cart.save();
    
    // Notify admin about the new order/reservation
    if (paymentMethod === 'offline_reservation') {
      await notifyAdminOfReservation(order);
    } else {
      await notifyAdminOfOrder(order);
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Error creating order', message: error.message });
  }
};

// Get user's orders
exports.getUserOrders = async (req, res) => {
  try {
    const { telegramId } = req.params;
    
    const orders = await Order.find({ telegramId }).sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching orders', message: error.message });
  }
};

// Get specific order
exports.getOrder = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    
    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching order', message: error.message });
  }
};

// Confirm order (admin)
exports.confirmOrder = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    
    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    order.status = 'confirmed';
    order.confirmedAt = Date.now();
    await order.save();
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Error confirming order', message: error.message });
  }
};

// Update order status (admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'paid', 'reserved', 'expired', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    order.status = status;
    await order.save();
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Error updating order status', message: error.message });
  }
};

// Expire reservation (called by background job)
exports.expireReservation = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    
    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    if (order.status !== 'reserved') {
      return res.status(400).json({ error: 'Order is not a reservation' });
    }
    
    order.status = 'expired';
    await order.save();
    
    console.log(`✅ Reservation ${orderNumber} expired`);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Error expiring reservation', message: error.message });
  }
};

// Get all orders (admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching orders', message: error.message });
  }
};

// Expire all reservations that have exceeded 24 hours (called by cron job)
exports.expireAllReservations = async (req, res) => {
  try {
    const now = new Date();
    
    // Find all reserved orders that have expired
    const expiredReservations = await Order.updateMany(
      {
        status: 'reserved',
        reservationExpiresAt: { $lt: now }
      },
      {
        status: 'expired'
      }
    );
    
    console.log(`✅ Expired ${expiredReservations.modifiedCount} reservations`);
    res.json({ 
      message: 'Reservation expiration job completed',
      expiredCount: expiredReservations.modifiedCount 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error expiring reservations', message: error.message });
  }
};
