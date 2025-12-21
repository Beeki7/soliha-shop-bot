const mongoose = require('mongoose');

// Import categories from bot constants to keep them in sync
// Define product categories locally as well for the model
const PRODUCT_CATEGORIES = [
  'shoes',
  'long-dresses',
  'bags',
  'pants-skirts',
  'coats-jackets',
  'tshirts-sweaters',
  'sets'
];

const FILTER_CATEGORIES = [
  'all',
  ...PRODUCT_CATEGORIES
];

// Flexible schema that supports both old (string) and new (multi-language object) formats
const productSchema = new mongoose.Schema({
  // Multi-language titles (supports both object and string for backward compatibility)
  // OPTIONAL - Can be filled by AI image analysis
  title: {
    type: mongoose.Schema.Types.Mixed,
    required: [false, 'Product title is required'],
    validate: {
      validator: function(v) {
        // Accept null/undefined (for AI generation)
        if (v === null || v === undefined) return true;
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
  // OPTIONAL - Can be filled by AI image analysis
  description: {
    type: mongoose.Schema.Types.Mixed,
    required: [false, 'Product description is required'],
    validate: {
      validator: function(v) {
        // Accept null/undefined (for AI generation)
        if (v === null || v === undefined) return true;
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
    enum: ['UZS', 'USD', 'RUB'],
    default: 'UZS'
  },
  // Add category field with enum validation
  // OPTIONAL - Can be filled by AI image analysis
  category: {
    type: String,
    enum: PRODUCT_CATEGORIES,
    default: 'shoes',
    lowercase: true,
    trim: true,
    required: [false, 'Product category is optional']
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
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
module.exports.FILTER_CATEGORIES = FILTER_CATEGORIES;


