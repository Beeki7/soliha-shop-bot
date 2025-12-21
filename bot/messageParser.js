// Message Parser for Channel Posts
// Extracts product data from channel caption text
// Expected format: TITLE | DESCRIPTION | PRICE | CATEGORY

const { PRODUCT_CATEGORIES } = require('./constants');

/**
 * Parse channel post caption to extract product information
 * Supports BOTH:
 * 1. Full format: "TITLE | DESCRIPTION | PRICE | CATEGORY"
 * 2. Price-only format: "450000" (price only - AI will generate other fields)
 * 
 * @param {string} caption - The caption text from channel post
 * @returns {object|null} Parsed product data or null if invalid
 */
function parseProductFromCaption(caption) {
  if (!caption || typeof caption !== 'string') {
    console.error('❌ Caption is not a string or is empty');
    return null;
  }

  console.log(`\n🔍 CAPTION PARSING STEP`);
  console.log(`   Raw caption: "${caption}"`);

  // First, try to extract price (handles "450000", "450,000", and "300 000" formats)
  const priceMatch = caption.trim().match(/^\s*(\d+(?:[,\s]\d+)*)\s*$/);
  
  // Check if this is a price-only post
  if (priceMatch) {
    console.log(`\n💡 DETECTED: Price-only post (no title/description/category)`);
    const priceStr = priceMatch[1];
    const price = parsePrice(priceStr);
    
    if (price === null) {
      console.error(`❌ PARSING FAILED: Invalid price format`);
      return null;
    }

    console.log(`✅ PRICE-ONLY POST DETECTED`);
    console.log(`   Price: ${price} UZS`);
    console.log(`   ℹ️  AI will generate: title, description, category\n`);

    // Return partial product data - AI will fill in the rest
    return {
      title: null,           // AI will generate
      description: null,     // AI will generate
      price,
      category: null,        // AI will generate
      fromChannelPriceOnly: true  // Flag to indicate this needs AI processing
    };
  }

  // Split by pipe character for full format
  const parts = caption.split('|').map(part => part.trim());

  console.log(`   Parts found: ${parts.length}`);
  parts.forEach((p, i) => {
    console.log(`     [${i}] = "${p}" (length: ${p.length})`);
  });

  // Must have exactly 4 parts
  if (parts.length !== 4) {
    console.error(`❌ PARSING FAILED: Expected 4 parts separated by |, got ${parts.length}`);
    
    // Provide helpful error message
    if (parts.length === 1 && !isNaN(parts[0].replace(/\s/g, ''))) {
      console.error(`\n   ⚠️  It looks like you posted only a price: "${caption}"`);
      console.error(`\n   📝 CORRECT FORMATS SUPPORTED:`);
      console.error(`      1. FULL: TITLE | DESCRIPTION | PRICE | CATEGORY`);
      console.error(`         Example: Elegant Dress | Beautiful black evening gown | 450000 | long-dresses`);
      console.error(`\n      2. PRICE ONLY: Just the price number`);
      console.error(`         Example: 450000`);
      console.error(`         → AI will auto-generate title, description, and category`);
      console.error(`\n   💡 CATEGORIES AVAILABLE:`);
      console.error(`      shoes, long-dresses, bags, pants-skirts, coats-jackets, tshirts-sweaters, sets`);
    } else {
      console.error(`\n   📝 REQUIRED FORMAT:`);
      console.error(`      TITLE | DESCRIPTION | PRICE | CATEGORY`);
      console.error(`   Current parts: ${parts.length} (expected 4)`);
    }
    
    return null;
  }

  const [title, description, priceStr, category] = parts;

  console.log(`   ✓ Title: "${title}"`);
  console.log(`   ✓ Description: "${description}"`);
  console.log(`   ✓ Price string: "${priceStr}"`);
  console.log(`   ✓ Category: "${category}"`);

  // Validate title
  if (!title || title.length === 0 || title.length > 200) {
    console.error(`❌ PARSING FAILED: Title invalid - length ${title.length} (must be 1-200)`);
    return null;
  }

  // Validate description
  if (!description || description.length === 0 || description.length > 2000) {
    console.error(`❌ PARSING FAILED: Description invalid - length ${description.length} (must be 1-2000)`);
    return null;
  }

  // Validate and parse price
  const price = parsePrice(priceStr);
  if (price === null) {
    console.error(`❌ PARSING FAILED: Price validation failed`);
    return null;
  }

  // Validate category
  const normalizedCategory = category.toLowerCase();
  console.log(`   Category check: "${category}" -> "${normalizedCategory}"`);
  console.log(`   Valid categories: ${PRODUCT_CATEGORIES.join(', ')}`);
  
  if (!PRODUCT_CATEGORIES.includes(normalizedCategory)) {
    console.error(`❌ PARSING FAILED: Invalid category "${normalizedCategory}"`);
    console.error(`   Valid categories: ${PRODUCT_CATEGORIES.join(', ')}`);
    return null;
  }

  console.log(`✅ CAPTION PARSING SUCCESS`);
  console.log(`   Title: "${title}"`);
  console.log(`   Description: "${description}"`);
  console.log(`   Price: ${price} UZS`);
  console.log(`   Category: ${normalizedCategory}\n`);

  return {
    title,
    description,
    price,
    category: normalizedCategory
  };
}

/**
 * Parse and validate price
 * @param {string} priceStr - Price string (e.g., "450000" or "450,000")
 * @returns {number|null} Price as number or null if invalid
 */
function parsePrice(priceStr) {
  console.log(`   Price validation: "${priceStr}"`);
  
  if (!priceStr || typeof priceStr !== 'string') {
    console.error(`     ❌ Not a string or empty`);
    return null;
  }

  // Remove commas and spaces
  const cleaned = priceStr.trim().replace(/,/g, '').replace(/\s/g, '');
  console.log(`     After cleanup: "${cleaned}"`);

  // Must be a valid number
  if (!/^\d+$/.test(cleaned)) {
    console.error(`     ❌ Contains non-numeric characters`);
    return null;
  }

  const price = parseInt(cleaned, 10);
  console.log(`     Parsed as: ${price}`);

  // Price must be positive
  if (price <= 0) {
    console.error(`     ❌ Not positive`);
    return null;
  }

  // Price must be reasonable (max 100 million UZS)
  if (price > 100000000) {
    console.error(`     ❌ Too high (> 100M)`);
    return null;
  }

  console.log(`     ✅ Valid: ${price} UZS`);
  return price;
}

/**
 * Log parsing error in a user-friendly way
 * @param {string} caption - The caption that failed to parse
 * @param {string} error - Error message
 */
function logParsingError(caption, error) {
  console.error('❌ Channel Post Parsing Error:');
  console.error(`   Caption: "${caption}"`);
  console.error(`   Error: ${error}`);
  console.error(`   Expected format: TITLE | DESCRIPTION | PRICE | CATEGORY`);
  console.error(`   Example: Elegant Dress | Beautiful black evening gown | 450000 | long-dresses`);
}

module.exports = {
  parseProductFromCaption,
  parsePrice,
  logParsingError
};
