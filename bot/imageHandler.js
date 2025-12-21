// Image Handler for Channel Posts
// Downloads images from Telegram and saves them locally

const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Download image from Telegram and save to uploads folder
 * Uses the same storage logic as the admin panel
 * 
 * @param {TelegramBot} bot - Telegram bot instance
 * @param {string} fileId - Telegram file ID from message
 * @returns {Promise<{filename: string, url: string}|null>} Saved file info or null if failed
 */
async function downloadAndSaveImage(bot, fileId) {
  try {
    console.log(`\n📥 IMAGE DOWNLOAD PROCESS`);
    console.log(`   File ID: ${fileId.substring(0, 30)}...`);

    // Get file info from Telegram
    console.log(`   Step 1️⃣: Requesting file info from Telegram...`);
    const file = await bot.getFile(fileId);
    
    if (!file || !file.file_path) {
      console.error(`   ❌ FAILED: No file info returned`);
      console.error(`      Response:`, file);
      return null;
    }

    console.log(`   ✅ File info received`);
    console.log(`      File path: ${file.file_path}`);
    console.log(`      File size: ${file.file_size} bytes`);

    // Construct download URL
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const downloadUrl = `https://api.telegram.org/file/bot${botToken}/${file.file_path}`;

    console.log(`   Step 2️⃣: Downloading image from Telegram...`);
    console.log(`      URL: ${downloadUrl.substring(0, 80)}...`);

    // Download the image
    const response = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 30000, // 30 second timeout for large images
    });

    if (!response.data || response.data.length === 0) {
      console.error(`   ❌ FAILED: Downloaded data is empty`);
      return null;
    }

    console.log(`   ✅ Image downloaded`);
    console.log(`      Downloaded size: ${response.data.length} bytes`);
    console.log(`      HTTP status: ${response.status}`);

    // Generate unique filename (same format as multer)
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const filename = `product-${uniqueSuffix}.jpg`;

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '../uploads');
    console.log(`   Step 3️⃣: Saving to disk...`);
    console.log(`      Directory: ${uploadsDir}`);

    if (!fs.existsSync(uploadsDir)) {
      console.log(`      Creating uploads directory...`);
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log(`      ✅ Directory created`);
    }

    // Save file
    const filePath = path.join(uploadsDir, filename);
    console.log(`      Saving to: ${filePath}`);
    fs.writeFileSync(filePath, response.data);

    // Verify file was saved
    if (!fs.existsSync(filePath)) {
      console.error(`   ❌ FAILED: File not found after write`);
      return null;
    }

    const savedFileSize = fs.statSync(filePath).size;
    console.log(`   ✅ File saved successfully`);
    console.log(`      Saved size: ${savedFileSize} bytes`);

    // Return relative URL (same format as multer uploads)
    const imageUrl = `/uploads/${filename}`;

    console.log(`   Step 4️⃣: Image ready for API upload`);
    console.log(`      Public URL: ${imageUrl}\n`);

    return {
      filename,
      url: imageUrl,
      absolutePath: filePath
    };
  } catch (error) {
    console.error(`   ❌ IMAGE DOWNLOAD FAILED`);
    console.error(`      Error: ${error.message}`);
    
    if (error.response?.status) {
      console.error(`      HTTP Status: ${error.response.status}`);
    }
    if (error.response?.data) {
      console.error(`      Response data:`, error.response.data);
    }
    
    console.error(`      Stack:`, error.stack);
    return null;
  }
}

/**
 * Check if downloaded image file exists
 * @param {string} imageUrl - Relative URL from downloadAndSaveImage
 * @returns {boolean} True if file exists
 */
function imageFileExists(imageUrl) {
  if (!imageUrl) return false;
  
  const filename = imageUrl.split('/').pop();
  const filePath = path.join(__dirname, '../uploads', filename);
  const exists = fs.existsSync(filePath);
  
  console.log(`🔍 Image file existence check: ${imageUrl}`);
  console.log(`   Path: ${filePath}`);
  console.log(`   Exists: ${exists ? '✅ YES' : '❌ NO'}`);
  
  return exists;
}

module.exports = {
  downloadAndSaveImage,
  imageFileExists
};
