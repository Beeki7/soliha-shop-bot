# 🌐 Language & Currency Support - Complete Setup

## ✅ What Was Added

### 1. **Backend (Node.js/Express)**
- ✅ Updated Product model to support multi-language titles/descriptions
- ✅ Added currency field to products
- ✅ API endpoints now accept `?lang=en|uz|ru` query parameter
- ✅ Backward compatible with existing products (string format)

### 2. **Telegram Bot**
- ✅ Language selection (English, Uzbek, Russian)
- ✅ Currency conversion (USD → UZS, RUB)
- ✅ Fetches products in user's selected language
- ✅ Displays prices in appropriate currency

### 3. **Admin Panel (React)**
- ✅ Language selector in header
- ✅ Currency selector in header
- ✅ Multi-language product form (English, Uzbek, Russian fields)
- ✅ Currency selection for products
- ✅ Products display in selected language
- ✅ Prices display in selected currency

### 4. **Frontend Integration**
- ✅ Language context for state management
- ✅ Currency context for state management
- ✅ Preferences saved in localStorage

---

## 📋 How It Works

### Backend API

**Get products with language:**
```bash
GET /api/products?lang=uz  # Returns products in Uzbek
GET /api/products?lang=ru  # Returns products in Russian
GET /api/products          # Returns products in English (default)
```

**Product Model Structure:**
```javascript
{
  title: {
    en: "Dress",
    uz: "Ko'ylak",
    ru: "Платье"
  },
  description: {
    en: "Beautiful dress",
    uz: "Chiroyli ko'ylak",
    ru: "Красивое платье"
  },
  price: 25.99,  // Always in USD
  currency: "USD",  // Preferred display currency
  imageUrl: "/uploads/image.jpg"
}
```

### Telegram Bot

1. User selects language on first `/start`
2. Bot stores language preference
3. Bot fetches products with `?lang=uz` (or selected language)
4. Bot displays products in user's language
5. Bot converts prices:
   - English: `$25.99`
   - Uzbek: `311 880 so'm`
   - Russian: `$25.99 (≈ 2 339 руб)`

### Admin Panel

1. Admin selects language/currency in header
2. Products fetch with `?lang=uz` (or selected language)
3. Products display in selected language
4. Prices display in selected currency
5. When adding/editing products:
   - English fields are required
   - Uzbek and Russian fields are optional
   - Currency can be selected

---

## 🔄 Migration from Old Format

**Old products (string format) still work:**
```javascript
{
  title: "Dress",  // Old format
  description: "Beautiful dress"
}
```

**New products (multi-language format):**
```javascript
{
  title: {
    en: "Dress",
    uz: "Ko'ylak",
    ru: "Платье"
  },
  description: {
    en: "Beautiful dress",
    uz: "Chiroyli ko'ylak",
    ru: "Красивое платье"
  }
}
```

**Backend automatically handles both formats!**

---

## 💱 Currency Conversion Rates

- **1 USD = 12,000 UZS** (Uzbek Sum)
- **1 USD = 90 RUB** (Russian Ruble)

**Note:** Update these rates in:
- `bot/index.js` - `formatPrice()` function
- `admin-panel/src/components/ProductList.js` - `formatPrice()` function

---

## 🎯 Usage Examples

### Admin Panel

1. **Select Language:**
   - Click language dropdown in header
   - Choose: English, Uzbek, or Russian
   - Products refresh in selected language

2. **Select Currency:**
   - Click currency dropdown in header
   - Choose: USD, UZS, or RUB
   - Prices display in selected currency

3. **Add Product:**
   - Fill English fields (required)
   - Fill Uzbek fields (optional)
   - Fill Russian fields (optional)
   - Select currency preference
   - Save product

### Telegram Bot

1. **First Time:**
   - User sends `/start`
   - Bot shows language selection
   - User selects language
   - Bot remembers preference

2. **Change Language:**
   - Click "🌐 Change Language" button
   - Select new language
   - All messages update

---

## 📝 Files Modified

### Backend
- `backend/models/Product.js` - Multi-language schema
- `backend/controllers/productController.js` - Language-aware endpoints

### Bot
- `bot/index.js` - Language selection, currency conversion
- `bot/languages.js` - Translation system

### Admin Panel
- `admin-panel/src/App.js` - Added LanguageProvider
- `admin-panel/src/context/LanguageContext.js` - New context
- `admin-panel/src/components/Dashboard.js` - Language/currency selectors
- `admin-panel/src/components/ProductForm.js` - Multi-language form
- `admin-panel/src/components/ProductList.js` - Currency formatting
- `admin-panel/src/components/Dashboard.css` - Selector styles

---

## ✅ Testing Checklist

- [ ] Admin panel language selector works
- [ ] Admin panel currency selector works
- [ ] Products display in selected language
- [ ] Prices display in selected currency
- [ ] Can add product with multi-language fields
- [ ] Can edit product with multi-language fields
- [ ] Telegram bot language selection works
- [ ] Telegram bot shows products in selected language
- [ ] Telegram bot shows prices in correct currency
- [ ] Old products (string format) still work

---

## 🚀 Next Steps

1. **Restart services:**
   ```bash
   docker-compose restart backend bot admin-panel
   ```

2. **Test admin panel:**
   - Select different languages
   - Add product with multi-language fields
   - Verify products display correctly

3. **Test Telegram bot:**
   - Select language
   - Browse products
   - Verify language and currency display

---

**All language and currency features are now integrated across the entire system!** 🎉

