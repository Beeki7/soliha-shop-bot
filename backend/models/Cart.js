const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  title: String, // Snapshot of title at time of adding
  price: Number, // Snapshot of price at time of adding
  imageUrl: String, // Snapshot of image at time of adding
  category: String, // Product category to determine size type
  size: {
    type: String,
    required: true,
    // Accept both letter sizes (XS, S, M, L, XL, XXL) and numeric shoe sizes (36-41)
    validate: {
      validator: function(v) {
        const letterSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
        const shoeSizes = ['36', '37', '38', '39', '40', '41'];
        return letterSizes.includes(v) || shoeSizes.includes(v);
      },
      message: 'Size must be a valid letter size (XS-XXL) or shoe size (36-41)'
    }
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
});

const cartSchema = new mongoose.Schema({
  // Telegram user identification
  telegramId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  username: String, // Telegram username
  firstName: String, // User first name
  lastName: String, // User last name
  
  // Cart items
  items: [cartItemSchema],
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt before saving
cartSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Cart', cartSchema);
