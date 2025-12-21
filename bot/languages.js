// Language translations for Telegram Bot
// Supports: English (en), Uzbek (uz), Russian (ru)

const translations = {
  en: {
    // Welcome messages
    welcome: `👋 *Welcome to our Women's Clothing Store!*\n\n` +
      `Discover our latest collection of elegant and stylish clothing.\n\n` +
      `Use the buttons below to browse our products or type /products to see all items.`,
    
    // Buttons
    browseProducts: '👗 Browse Products',
    contactUs: '📞 Contact Us',
    viewCatalog: '📚 View Catalog',
    previous: '⬅️ Previous',
    next: 'Next ➡️',
    orderNow: '🛒 Order Now',
    contactAdmin: '📞 Contact Admin',
    viewAllProducts: '📋 View All Products',
    changeLanguage: '🌐 Change Language',
    
    // Category buttons
    categoryShoes: '👠 Shoes',
    categoryDresses: '👗 Long Dresses',
    categoryBags: '👜 Bags',
    categoryPants: '👖 Pants & Skirts',
    categoryCoats: '🧥 Coats & Jackets',
    categoryTshirts: '👕 T-Shirts & Sweaters',
    categorySets: '✨ Sets',
    categoryAll: '📋 All Products',
    
    // Language selection
    selectLanguage: '🌐 *Select Language / Выберите язык / Tilni tanlang*',
    languageChanged: '✅ Language changed to English',
    
    // Product messages
    noProducts: '😔 Sorry, we currently have no products available. Please check back later!',
    noProductsInCategory: '😔 Sorry, we currently have no products in this category. Try another category!',
    noProductsAvailable: 'No products available. Type /start to begin.',
    errorLoadingProduct: '❌ Error loading product. Please try again.',
    price: 'Price',
    
    // Contact message
    contactInfo: `📞 *Contact Information*\n\n` +
      `For inquiries, orders, or support, please contact our admin:\n\n` +
      `You can reach us through this bot or email us at @bekii7`,
    
    // Order message
    orderRequest: 'Order Request',
    orderReceived: 'Your order request has been received! Our admin will contact you shortly to confirm your order.\n\n' +
      'Please make sure you\'re ready to provide your shipping address when contacted.',
    
    // Commands
    productsCommand: 'Products',
    
    // Cart messages
    addToCart: '➕ Add to Cart',
    viewCart: '🛒 View Cart',
    selectSize: '📏 Select Size',
    sizeSelected: 'Size: ',
    quantity: 'Quantity',
    increase: '➕',
    decrease: '➖',
    remove: '❌ Remove',
    cartEmpty: '🛒 Your cart is empty. Start shopping!',
    cartTotal: 'Cart Total',
    cartItems: 'Items in cart',
    placeOrder: '✅ Place Order',
    goBack: '⬅️ Back',
    goToCatalog: '📚 Back to Catalog',
    confirmOrder: '✅ Confirm Order',
    cancelOrder: '❌ Cancel',
    orderConfirmed: '✅ Order confirmed!',
    orderNumberLabel: 'Order #',
    subtotal: 'Subtotal',
    grandTotal: 'Grand Total',
    orderDetails: '📋 Order Details',
    orderPlaced: '✅ Your order has been placed successfully!',
    adminNotification: 'New order received',
    addedToCart: '✅ Product added to cart!',
    errorAddingToCart: '❌ Error adding product to cart. Please try again.',
    errorPlacingOrder: '❌ Error placing order. Please try again.',
    selectCategory: 'Please select a category to browse:',
    
    // Checkout options (NEW)
    choosePaymentMethod: '💳 <b>How would you like to complete your purchase?</b>\n\n' +
      '🔹 <b>Pay Online:</b> Complete payment now via Telegram\n' +
      '🔹 <b>Reserve in Store:</b> Reserve items for 24 hours, try them on in store, pay later',
    payOnline: '💳 Pay Online',
    reserveInStore: '🛍️ Reserve in Store (24h)',
    reservationInfo: '📍 <b>Store Reservation (24 Hours)</b>\n\n' +
      '✅ Your items will be held for you\n' +
      '⏰ Valid for 24 hours from now\n' +
      '🏪 Visit our store to try items and pay\n\n' +
      '<b>Expires:</b> ',
    reservationConfirmed: '✅ <b>Reservation Confirmed!</b>\n\n' +
      '📌 Order #: ',
    reservationExpiresIn: '\n⏰ Expires in 24 hours\n' +
      '🏪 Visit our store to complete purchase\n' +
      '👤 Show this order number to staff',
    onlinePaymentInfo: '💳 <b>Online Payment</b>\n\n' +
      'Proceeding to secure payment...\n' +
      'Order #: ',
    onlinePaymentProcessing: '\n\n' +
      'Please complete the payment to finalize your order.',
    onlinePaidSuccess: '✅ <b>Payment Received!</b>\n\n' +
      '🎉 Your order has been confirmed\n' +
      '📌 Order #: ',
    onlinePaidMessage: '\n\n' +
      'Thank you for your purchase! Your items will be prepared for shipment.',
  },
  
  uz: {
    // Welcome messages
    welcome: `👋 *Ayollar Kiyimlar Do'koniga Xush Kelibsiz!*\n\n` +
      `Bizning zamonaviy va nafis kiyimlar to'plamimizni kashf eting.\n\n` +
      `Mahsulotlarni ko'rish uchun quyidagi tugmalardan foydalaning yoki /products buyrug'ini kiriting.`,
    
    // Buttons
    browseProducts: '👗 Mahsulotlarni Ko\'rish',
    contactUs: '📞 Biz Bilan Bog\'lanish',
    viewCatalog: '📚 Katalogni Ko\'rish',
    previous: '⬅️ Oldingi',
    next: 'Keyingi ➡️',
    orderNow: '🛒 Buyurtma Berish',
    contactAdmin: '📞 Admin Bilan Bog\'lanish',
    viewAllProducts: '📋 Barcha Mahsulotlar',
    changeLanguage: '🌐 Tilni O\'zgartirish',
    
    // Category buttons
    categoryShoes: '👠 TuflI',
    categoryDresses: '👗 Uzun Ko\'ylaklar',
    categoryBags: '👜 Sumkalar',
    categoryPants: '👖 Shim va Yubkalar',
    categoryCoats: '🧥 Palto va Jaketlar',
    categoryTshirts: '👕 Ko\'ylaklar va Sviterlar',
    categorySets: '✨ To\'plamlar',
    categoryAll: '📋 Barcha Mahsulotlar',
    
    // Language selection
    selectLanguage: '🌐 *Tilni tanlang / Выберите язык / Select Language*',
    languageChanged: '✅ Til O\'zbek tiliga o\'zgartirildi',
    
    // Product messages
    noProducts: '😔 Kechirasiz, hozirda bizda mahsulotlar mavjud emas. Iltimos, keyinroq qayta tekshiring!',
    noProductsInCategory: '😔 Kechirasiz, bu kategoriyada mahsulotlar mavjud emas. Boshqa kategoriyani sinab ko\'ring!',
    noProductsAvailable: 'Mahsulotlar mavjud emas. Boshlash uchun /start buyrug\'ini kiriting.',
    errorLoadingProduct: '❌ Mahsulotni yuklashda xatolik yuz berdi. Iltimos, qayta urinib ko\'ring.',
    price: 'Narx',
    
    // Contact message
    contactInfo: `📞 *Aloqa Ma'lumotlari*\n\n` +
      `Savollar, buyurtmalar yoki yordam uchun adminimiz bilan bog'laning:\n\n` +
      `Siz bizga ushbu bot orqali yoki @bekii7 elektron pochta orqali murojaat qilishingiz mumkin.`,
    
    // Order message
    orderRequest: 'Buyurtma So\'rovi',
    orderReceived: 'Sizning buyurtma so\'rovingiz qabul qilindi! Adminimiz buyurtmangizni tasdiqlash uchun tez orada siz bilan bog\'lanadi.\n\n' +
      'Iltimos, siz bilan bog\'lanishganda yetkazib berish manzilingizni taqdim etishga tayyor bo\'ling.',
    
    // Commands
    productsCommand: 'Mahsulotlar',
    
    // Cart messages
    addToCart: '➕ Savatchaga Qo\'shish',
    viewCart: '🛒 Savatchani Ko\'rish',
    selectSize: '📏 Olchamni Tanlang',
    sizeSelected: 'Olchami: ',
    quantity: 'Miqdori',
    increase: '➕',
    decrease: '➖',
    remove: '❌ O\'chirish',
    cartEmpty: '🛒 Sizning savatchangiz bo\'sh. Xarid qilishni boshlang!',
    cartTotal: 'Savatchaning Umumiy Narxi',
    cartItems: 'Savatchada narsalar',
    placeOrder: '✅ Buyurtma Berish',
    goBack: '⬅️ Orqaga',
    goToCatalog: '📚 Katalogga Orqaga',
    confirmOrder: '✅ Buyurtmani Tasdiqlash',
    cancelOrder: '❌ Bekor Qilish',
    orderConfirmed: '✅ Buyurtma tasdiqlandi!',
    orderNumberLabel: 'Buyurtma #',
    subtotal: 'Oraliq Jami',
    grandTotal: 'Umumiy Jami',
    orderDetails: '📋 Buyurtma Tafsilotlari',
    orderPlaced: '✅ Buyurtmangiz muvaffaqiyatli joylashtirildi!',
    adminNotification: 'Yangi buyurtma qabul qilindi',
    addedToCart: '✅ Mahsulot savatchaga qo\'shildi!',
    errorAddingToCart: '❌ Mahsulotni savatchaga qo\'shishda xatolik. Iltimos, qayta urinib ko\'ring.',
    errorPlacingOrder: '❌ Buyurtma berishda xatolik. Iltimos, qayta urinib ko\'ring.',
    selectCategory: 'Katalogdan kategoriyani tanlang:',
    
    // Checkout options (NEW)
    choosePaymentMethod: '💳 <b>Sotib olishni qanday tugatmoqchisiz?</b>\n\n' +
      '🔹 <b>Onlayn To\'lash:</b> Hoziroq Telegram orqali to\'lov qiling\n' +
      '🔹 <b>Do\'konga Bron Qilish:</b> 24 soat uchun mahsulotlarni saqlating, do\'konda kiyib ko\'ring, keyin to\'lang',
    payOnline: '💳 Onlayn To\'lash',
    reserveInStore: '🛍️ Do\'konga Bron Qilish (24s)',
    reservationInfo: '📍 <b>Do\'konga Bron Qilish (24 Soat)</b>\n\n' +
      '✅ Sizning mahsulotlar saqlanadi\n' +
      '⏰ Hozirdan boshlab 24 soat amal qiladi\n' +
      '🏪 Do\'konga kelip mahsulotlarni kiyib ko\'ring va to\'lang\n\n' +
      '<b>Muddati tugaydi:</b> ',
    reservationConfirmed: '✅ <b>Bron  Tasdiqlandi!</b>\n\n' +
      '📌 Buyurtma #: ',
    reservationExpiresIn: '\n⏰ 24 soat ichida muddati tugaydi\n' +
      '🏪 Sotib olishni tugatish uchun do\'konga kelayotgan\n' +
      '👤 Xodimga ushbu buyurtma raqamini ko\'rsiting',
    onlinePaymentInfo: '💳 <b>Onlayn To\'lash</b>\n\n' +
      'Xavfsiz to\'lov tizimiga jo\'natilmoqda...\n' +
      'Buyurtma #: ',
    onlinePaymentProcessing: '\n\n' +
      'Buyurtmangizni tasdiqlab olish uchun to\'lovni tugatib oling.',
    onlinePaidSuccess: '✅ <b>To\'lov Qabul Qilindi!</b>\n\n' +
      '🎉 Buyurtmangiz tasdiqlandi\n' +
      '📌 Buyurtma #: ',
    onlinePaidMessage: '\n\n' +
      'Xarid qilganingiz uchun rahmat! Sizning mahsulotlar yuborilishga tayyorlanadi.',
  },
  
  ru: {
    // Welcome messages
    welcome: `👋 *Добро пожаловать в наш магазин женской одежды!*\n\n` +
      `Откройте для себя нашу последнюю коллекцию элегантной и стильной одежды.\n\n` +
      `Используйте кнопки ниже для просмотра товаров или введите /products, чтобы увидеть все товары.`,
    
    // Buttons
    browseProducts: '👗 Просмотреть товары',
    contactUs: '📞 Связаться с нами',
    viewCatalog: '📚 Просмотреть каталог',
    previous: '⬅️ Назад',
    next: 'Далее ➡️',
    orderNow: '🛒 Заказать сейчас',
    contactAdmin: '📞 Связаться с администратором',
    viewAllProducts: '📋 Просмотреть все товары',
    changeLanguage: '🌐 Изменить язык',
    
    // Category buttons
    categoryShoes: '👠 Туфли',
    categoryDresses: '👗 Длинные платья',
    categoryBags: '👜 Сумки',
    categoryPants: '👖 Брюки и юбки',
    categoryCoats: '🧥 Пальто и куртки',
    categoryTshirts: '👕 Рубашки и свитеры',
    categorySets: '✨ Комплекты',
    categoryAll: '📋 Все товары',
    
    // Language selection
    selectLanguage: '🌐 *Выберите язык / Select Language / Tilni tanlang*',
    languageChanged: '✅ Язык изменен на русский',
    
    // Product messages
    noProducts: '😔 Извините, в настоящее время у нас нет товаров. Пожалуйста, зайдите позже!',
    noProductsInCategory: '😔 Извините, в этой категории нет товаров. Попробуйте другую категорию!',
    noProductsAvailable: 'Товары недоступны. Введите /start для начала.',
    errorLoadingProduct: '❌ Ошибка загрузки товара. Пожалуйста, попробуйте снова.',
    price: 'Цена',
    
    // Contact message
    contactInfo: `📞 *Контактная информация*\n\n` +
      `По вопросам, заказам или поддержке, пожалуйста, свяжитесь с нашим администратором:\n\n` +
      `Вы можете связаться с нами через этого бота или написать нам на @bekii7`,
    
    // Order message
    orderRequest: 'Запрос на заказ',
    orderReceived: 'Ваш запрос на заказ получен! Наш администратор свяжется с вами в ближайшее время для подтверждения заказа.\n\n' +
      'Пожалуйста, убедитесь, что вы готовы предоставить адрес доставки при обращении.',
    
    // Commands
    productsCommand: 'Товары',
    
    // Cart messages
    addToCart: '➕ Добавить в корзину',
    viewCart: '🛒 Просмотреть корзину',
    selectSize: '📏 Выберите размер',
    sizeSelected: 'Размер: ',
    quantity: 'Количество',
    increase: '➕',
    decrease: '➖',
    remove: '❌ Удалить',
    cartEmpty: '🛒 Ваша корзина пуста. Начните покупки!',
    cartTotal: 'Итого в корзине',
    cartItems: 'Товаров в корзине',
    placeOrder: '✅ Оформить заказ',
    goBack: '⬅️ Назад',
    goToCatalog: '📚 В каталог',
    confirmOrder: '✅ Подтвердить заказ',
    cancelOrder: '❌ Отмена',
    orderConfirmed: '✅ Заказ подтвержден!',
    orderNumberLabel: 'Заказ #',
    subtotal: 'Промежуточный итог',
    grandTotal: 'Итого',
    orderDetails: '📋 Детали заказа',
    orderPlaced: '✅ Ваш заказ успешно размещен!',
    adminNotification: 'Получен новый заказ',
    addedToCart: '✅ Товар добавлен в корзину!',
    errorAddingToCart: '❌ Ошибка добавления товара в корзину. Пожалуйста, попробуйте снова.',
    errorPlacingOrder: '❌ Ошибка при оформлении заказа. Пожалуйста, попробуйте снова.',
    selectCategory: 'Пожалуйста, выберите категорию для просмотра:',
    
    // Checkout options (NEW)
    choosePaymentMethod: '💳 <b>Как вы хотите завершить покупку?</b>\n\n' +
      '🔹 <b>Оплатить онлайн:</b> Заплатите сейчас через Telegram\n' +
      '🔹 <b>Зарезервировать в магазине:</b> Зарезервируйте товары на 24 часа, примерьте в магазине, оплатите позже',
    payOnline: '💳 Оплатить онлайн',
    reserveInStore: '🛍️ Зарезервировать (24ч)',
    reservationInfo: '📍 <b>Резервирование в магазине (24 часа)</b>\n\n' +
      '✅ Ваши товары будут зарезервированы\n' +
      '⏰ Действительно 24 часа с данного момента\n' +
      '🏪 Посетите наш магазин, примерьте и оплатите\n\n' +
      '<b>Истекает:</b> ',
    reservationConfirmed: '✅ <b>Резервирование Подтверждено!</b>\n\n' +
      '📌 Заказ #: ',
    reservationExpiresIn: '\n⏰ Истекает через 24 часа\n' +
      '🏪 Посетите магазин для завершения покупки\n' +
      '👤 Покажите номер заказа сотруднику',
    onlinePaymentInfo: '💳 <b>Онлайн оплата</b>\n\n' +
      'Переход к защищенной оплате...\n' +
      'Заказ #: ',
    onlinePaymentProcessing: '\n\n' +
      'Пожалуйста, завершите оплату для подтверждения заказа.',
    onlinePaidSuccess: '✅ <b>Платеж Получен!</b>\n\n' +
      '🎉 Ваш заказ подтвержден\n' +
      '📌 Заказ #: ',
    onlinePaidMessage: '\n\n' +
      'Спасибо за вашу покупку! Ваш товар готовится к отправке.',
  }
};

// Get translation for a key
function t(lang, key) {
  const langData = translations[lang] || translations.en;
  return langData[key] || translations.en[key] || key;
}

// User language storage (will be passed from main bot file)
let userStateRef = null;

// Initialize with userState reference
function initUserState(userState) {
  userStateRef = userState;
}

// Get user language (default: English)
function getUserLanguage(chatId) {
  // In production, store this in database
  // For now, use userState
  if (!userStateRef) return 'en';
  return userStateRef[chatId]?.language || 'en';
}

// Set user language
function setUserLanguage(chatId, lang) {
  if (!userStateRef) {
    userStateRef = {};
  }
  if (!userStateRef[chatId]) {
    userStateRef[chatId] = {};
  }
  userStateRef[chatId].language = lang;
}

module.exports = {
  translations,
  t,
  getUserLanguage,
  setUserLanguage,
  initUserState
};

