const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: mongoose.Schema.Types.ObjectId,
  title: String,
  price: Number,
  size: String,
  quantity: Number,
  subtotal: Number // price * quantity
});

const orderSchema = new mongoose.Schema({
  // Order identification
  orderNumber: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  
  // Customer info from Telegram
  telegramId: {
    type: String,
    required: true,
    index: true
  },
  username: String,
  firstName: String,
  lastName: String,
  
  // Order items
  items: [orderItemSchema],
  
  // Order totals
  subtotal: Number, // Sum of all item subtotals
  totalPrice: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'UZS'
  },
  
  // Order status - updated to include 'paid' and 'reserved'
  status: {
    type: String,
    enum: ['pending', 'paid', 'reserved', 'expired', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  
  // Payment method
  paymentMethod: {
    type: String,
    enum: ['online', 'offline_reservation'],
    required: true,
    default: 'online'
  },
  
  // Reservation details
  reservationExpiresAt: Date,
  
  // Admin notes
  notes: String,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  confirmedAt: Date,
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Generate order number before saving
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    // Format: ORDER-TIMESTAMP-RANDOM
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Order', orderSchema);
