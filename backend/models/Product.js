const mongoose = require('mongoose');

// Flexible schema that supports both old (string) and new (multi-language object) formats
const productSchema = new mongoose.Schema({
  // Multi-language titles (supports both object and string for backward compatibility)
  title: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Product title is required'],
    validate: {
      validator: function(v) {
        // Accept either string or object with en/uz/ru
        if (typeof v === 'string') return v.trim().length > 0;
        if (typeof v === 'object' && v !== null) {
          return v.en && v.en.trim().length > 0;
        }
        return false;
      },
      message: 'Title must be a string or object with at least English (en) field'
    }
  },
  // Multi-language descriptions (supports both object and string for backward compatibility)
  description: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Product description is required'],
    validate: {
      validator: function(v) {
        // Accept either string or object with en/uz/ru
        if (typeof v === 'string') return v.trim().length > 0;
        if (typeof v === 'object' && v !== null) {
          return v.en && v.en.trim().length > 0;
        }
        return false;
      },
      message: 'Description must be a string or object with at least English (en) field'
    }
  },
  // Base price in USD
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  // Currency settings
  currency: {
    type: String,
    enum: ['USD', 'UZS', 'RUB'],
    default: 'USD'
  },
  imageUrl: {
    type: String,
    required: [true, 'Product image is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for backward compatibility (returns English by default)
productSchema.virtual('titleString').get(function() {
  return this.title?.en || this.title || '';
});

productSchema.virtual('descriptionString').get(function() {
  return this.description?.en || this.description || '';
});

module.exports = mongoose.model('Product', productSchema);


