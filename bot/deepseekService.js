// DeepSeek AI Service
// Analyzes product images and generates product metadata (title, description, category)

const axios = require('axios');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
const { PRODUCT_CATEGORIES } = require('./constants');

/**
 * Convert image file to base64
 * @param {string} imagePath - Path to image file
 * @returns {Promise<string>} Base64 encoded image
 */
async function imageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer.toString('base64');
  } catch (error) {
    console.error(`❌ Error reading image file: ${error.message}`);
    return null;
  }
}

/**
 * Generate AI prompt for product analysis
 * @returns {string} System prompt
 */
function getSystemPrompt() {
  return `You are an AI assistant for an online women's clothing store.
Analyze the provided product image and return ONLY valid JSON.

Generate:
- title (short, elegant, shop-ready, max 100 characters)
- description (2–3 sentences, in Uzbek language)
- category (choose ONE from the list below)

Allowed categories:
- shoes
- long-dresses
- bags
- pants-skirts
- coats-jackets
- tshirts-sweaters
- sets

Rules:
- All products are for women
- Do NOT include emojis
- Do NOT include price
- Output ONLY valid JSON with no markdown code blocks
- Return JSON in this exact format:
{
  "title": "product title",
  "description": "product description in Uzbek",
  "category": "category_name"
}`;
}

/**
 * Call DeepSeek API with image to generate product metadata
 * @param {string} imagePath - Path to product image
 * @returns {Promise<object|null>} Generated product data {title, description, category} or null if failed
 */
async function analyzeProductImage(imagePath) {
  try {
    if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY.trim() === '' || DEEPSEEK_API_KEY === 'your-deepseek-api-key-here') {
      console.error('\n❌ DeepSeek API key is not configured');
      console.error('   DEEPSEEK_API_KEY is missing or empty in .env');
      console.error('\n   💡 You have two options:');
      console.error('\n   OPTION 1 (Recommended): Post products with full information');
      console.error('      Format: TITLE | DESCRIPTION | PRICE | CATEGORY');
      console.error('      Example: Elegant Dress | Beautiful black evening gown | 450000 | long-dresses');
      console.error('      ✅ No API key needed - instant processing');
      console.error('\n   OPTION 2: Enable AI processing');
      console.error('      1. Get API key: https://platform.deepseek.com');
      console.error('      2. Set DEEPSEEK_API_KEY in your .env file');
      console.error('      3. Then you can post price-only: 450000');
      console.error('      4. AI will auto-generate title, description, and category\n');
      return null;
    }

    console.log(`\n🤖 DEEPSEEK AI ANALYSIS STARTED`);
    console.log(`   Image: ${imagePath}`);

    // Check if file exists
    if (!fs.existsSync(imagePath)) {
      console.error(`❌ Image file not found: ${imagePath}`);
      return null;
    }

    // Convert image to base64
    console.log(`   📷 Converting image to base64...`);
    const base64Image = await imageToBase64(imagePath);
    if (!base64Image) {
      return null;
    }
    console.log(`   ✅ Image converted (${base64Image.length} bytes)`);

    // Prepare request payload
    const payload = {
      model: 'deepseek-vision',
      messages: [
        {
          role: 'system',
          content: getSystemPrompt()
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            },
            {
              type: 'text',
              text: 'Analyze this product image and generate metadata for my online clothing store.'
            }
          ]
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    };

    console.log(`   🔄 Sending request to DeepSeek API...`);
    console.log(`      URL: ${DEEPSEEK_API_URL}`);

    // Make API call
    const response = await axios.post(DEEPSEEK_API_URL, payload, {
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    console.log(`   ✅ DeepSeek API response received`);

    // Extract response content
    const content = response.data?.choices?.[0]?.message?.content;
    if (!content) {
      console.error('❌ No content in DeepSeek response');
      console.error(`   Response: ${JSON.stringify(response.data, null, 2)}`);
      return null;
    }

    console.log(`   📝 AI Response content:`);
    console.log(`      "${content}"`);

    // Parse JSON from response
    let jsonData;
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('❌ No JSON found in response');
        return null;
      }
      jsonData = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error(`❌ Failed to parse JSON from response: ${parseError.message}`);
      console.error(`   Raw content: "${content}"`);
      return null;
    }

    // Validate response structure
    if (!jsonData.title || !jsonData.description || !jsonData.category) {
      console.error('❌ Response missing required fields');
      console.error(`   Fields: title=${!!jsonData.title}, description=${!!jsonData.description}, category=${!!jsonData.category}`);
      return null;
    }

    // Validate category
    const normalizedCategory = jsonData.category.toLowerCase().replace(/_/g, '-');
    if (!PRODUCT_CATEGORIES.includes(normalizedCategory)) {
      console.error(`❌ Invalid category from AI: "${jsonData.category}"`);
      console.error(`   Valid categories: ${PRODUCT_CATEGORIES.join(', ')}`);
      // Try to find closest match or default
      console.log(`   ⚠️  Defaulting to 'shoes'`);
      jsonData.category = 'shoes';
    } else {
      jsonData.category = normalizedCategory;
    }

    // Trim and validate title
    jsonData.title = (jsonData.title || '').trim().substring(0, 200);
    if (!jsonData.title) {
      console.error('❌ Title is empty after trimming');
      return null;
    }

    // Trim and validate description
    jsonData.description = (jsonData.description || '').trim().substring(0, 2000);
    if (!jsonData.description) {
      console.error('❌ Description is empty after trimming');
      return null;
    }

    console.log(`\n✅ AI ANALYSIS SUCCESSFUL`);
    console.log(`   Title: "${jsonData.title}"`);
    console.log(`   Description: "${jsonData.description.substring(0, 50)}..."`);
    console.log(`   Category: ${jsonData.category}\n`);

    return jsonData;

  } catch (error) {
    console.error(`❌ DeepSeek API error: ${error.message}`);
    if (error.response?.data) {
      console.error(`   API Response: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    if (error.response?.status) {
      console.error(`   HTTP Status: ${error.response.status}`);
    }
    return null;
  }
}

/**
 * Check if product needs AI processing
 * @param {object} productData - Product data object
 * @returns {boolean} True if AI analysis is needed
 */
function needsAIProcessing(productData) {
  return (
    productData.fromChannelPriceOnly || 
    !productData.title || 
    !productData.description || 
    !productData.category
  );
}

module.exports = {
  analyzeProductImage,
  needsAIProcessing,
  getSystemPrompt
};
