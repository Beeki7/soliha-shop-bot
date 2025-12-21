const Product = require('../models/Product');
const { PRODUCT_CATEGORIES, FILTER_CATEGORIES } = require('../models/Product');
const path = require('path');

// Helper functions to extract title/description (handles both old string and new object formats)
function getTitle(product, lang) {
  if (typeof product.title === 'string') {
    return lang === 'en' ? product.title : product.title; // Old format only has one language
  }
  if (typeof product.title === 'object' && product.title !== null) {
    return product.title[lang] || product.title.en || '';
  }
  return '';
}

function getDescription(product, lang) {
  if (typeof product.description === 'string') {
    return lang === 'en' ? product.description : product.description; // Old format only has one language
  }
  if (typeof product.description === 'object' && product.description !== null) {
    return product.description[lang] || product.description.en || '';
  }
  return '';
}

// Validate category for product creation (excludes 'all')
function isValidProductCategory(category) {
  return PRODUCT_CATEGORIES.includes(category.toLowerCase());
}

// Validate category for filtering (includes 'all')
function isValidFilterCategory(category) {
  return FILTER_CATEGORIES.includes(category.toLowerCase());
}

// Get all products with optional category filtering
exports.getAllProducts = async (req, res) => {
  try {
    const { lang, category } = req.query;
    
    // Build query object
    let query = {};
    
    // If category is specified and it's not 'all', add it to the query
    if (category && category.toLowerCase() !== 'all') {
      const normalizedCategory = category.toLowerCase();
      
      // Validate category
      if (!isValidProductCategory(normalizedCategory)) {
        return res.status(400).json({ 
          error: 'Invalid category',
          validCategories: PRODUCT_CATEGORIES
        });
      }
      
      query.category = normalizedCategory;
    }
    
    const products = await Product.find(query).sort({ createdAt: -1 });
    
    // Transform products to include language-specific fields
    const transformedProducts = products.map(product => {
      const productObj = product.toObject();
      
      // If language specified, use that language's title/description
      const selectedLang = (lang && ['en', 'uz', 'ru'].includes(lang)) ? lang : 'en';
      productObj.title = getTitle(product, selectedLang);
      productObj.description = getDescription(product, selectedLang);
      
      return productObj;
    });
    
    res.json(transformedProducts);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching products', message: error.message });
  }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
  try {
    const { lang } = req.query;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const productObj = product.toObject();
    
    // If language specified, use that language's title/description
    const selectedLang = (lang && ['en', 'uz', 'ru'].includes(lang)) ? lang : 'en';
    productObj.title = getTitle(product, selectedLang);
    productObj.description = getDescription(product, selectedLang);
    
    res.json(productObj);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching product', message: error.message });
  }
};

// Create new product
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, currency, titleUz, descriptionUz, titleRu, descriptionRu, category } = req.body;
    
    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'Product image is required' });
    }

    // Validate category if provided (but it's optional - can come from AI)
    if (category && !isValidProductCategory(category)) {
      return res.status(400).json({ 
        error: 'Invalid category',
        validCategories: PRODUCT_CATEGORIES
      });
    }

    // Construct image URL (relative to server)
    const imageUrl = `/uploads/${req.file.filename}`;

    // Build multi-language product data
    // Title and description can be null (will be filled by AI before reaching here)
    // But if provided, build the multi-language structure
    const productData = {
      imageUrl,
      price: parseFloat(price),
      currency: currency || 'UZS'
    };

    // Add title (can be null for AI processing)
    if (title !== undefined || titleUz !== undefined || titleRu !== undefined) {
      productData.title = {
        en: title || '',
        uz: titleUz || title || '',
        ru: titleRu || title || ''
      };
    }

    // Add description (can be null for AI processing)
    if (description !== undefined || descriptionUz !== undefined || descriptionRu !== undefined) {
      productData.description = {
        en: description || '',
        uz: descriptionUz || description || '',
        ru: descriptionRu || description || ''
      };
    }

    // Add category (can be null for AI processing)
    if (category !== undefined) {
      productData.category = category;
    }

    const product = new Product(productData);
    const savedProduct = await product.save();
    
    // Return with English title/description for backward compatibility
    const response = savedProduct.toObject();
    response.title = savedProduct.title?.en || '';
    response.description = savedProduct.description?.en || '';
    
    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ error: 'Error creating product', message: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { title, description, price, currency, titleUz, descriptionUz, titleRu, descriptionRu, category } = req.body;
    const updateData = {};

    // Build multi-language update object
    if (title !== undefined || titleUz !== undefined || titleRu !== undefined) {
      updateData.title = {};
      if (title !== undefined) updateData.title.en = title;
      if (titleUz !== undefined) updateData.title.uz = titleUz;
      if (titleRu !== undefined) updateData.title.ru = titleRu;
    }
    
    if (description !== undefined || descriptionUz !== undefined || descriptionRu !== undefined) {
      updateData.description = {};
      if (description !== undefined) updateData.description.en = description;
      if (descriptionUz !== undefined) updateData.description.uz = descriptionUz;
      if (descriptionRu !== undefined) updateData.description.ru = descriptionRu;
    }
    
    if (price !== undefined) updateData.price = parseFloat(price);
    if (currency !== undefined) updateData.currency = currency;
    
    // Validate and add category if provided
    if (category !== undefined) {
      if (!isValidProductCategory(category)) {
        return res.status(400).json({ 
          error: 'Invalid category',
          validCategories: PRODUCT_CATEGORIES
        });
      }
      updateData.category = category;
    }

    // If new image is uploaded, update imageUrl
    if (req.file) {
      // Delete old image file if exists
      const fs = require('fs');
      const currentProduct = await Product.findById(req.params.id);
      if (currentProduct && currentProduct.imageUrl) {
        const oldImagePath = path.join(__dirname, '../../uploads', path.basename(currentProduct.imageUrl));
        if (fs.existsSync(oldImagePath)) {
          try {
            fs.unlinkSync(oldImagePath);
          } catch (fileError) {
            console.error('Error deleting old image file:', fileError);
          }
        }
      }
      updateData.imageUrl = `/uploads/${req.file.filename}`;
    }

    // Validate that at least one field is being updated
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No fields provided for update' });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Return with English title/description for backward compatibility
    const response = product.toObject();
    response.title = product.title?.en || '';
    response.description = product.description?.en || '';

    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Error updating product', message: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Delete the image file from filesystem
    const fs = require('fs');
    const imagePath = path.join(__dirname, '../../uploads', path.basename(product.imageUrl));
    
    if (fs.existsSync(imagePath)) {
      try {
        fs.unlinkSync(imagePath);
        console.log(`Deleted image file: ${imagePath}`);
      } catch (fileError) {
        console.error('Error deleting image file:', fileError);
        // Don't fail the request if file deletion fails
      }
    }

    res.json({ message: 'Product deleted successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting product', message: error.message });
  }
};


