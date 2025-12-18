# 👗 Telegram Bot for Women's Clothing Online Store

A complete production-ready Telegram bot for an online women's clothing store with a separate admin panel for product management.

## 🚀 Features

### Telegram Bot
- Beautiful welcome message with `/start` command
- Product listing with images, titles, descriptions, and prices
- Inline keyboard navigation (Previous/Next pagination)
- Order button for each product
- Contact admin functionality
- Clean and user-friendly interface
- Comprehensive error handling

### Admin Panel
- Modern React-based admin dashboard
- Secure authentication (JWT-based)
- Product management (Create, Read, Update, Delete)
- Image upload functionality
- Real-time product updates in Telegram bot
- Responsive and elegant design

### Backend API
- RESTful API architecture
- MongoDB database with Mongoose
- JWT authentication for admin routes
- Image upload handling with Multer
- Comprehensive error handling and validation

## 📋 Prerequisites 

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **Telegram Bot Token** (from [@BotFather](https://t.me/botfather))

## 🛠️ Installation

### 1. Clone or Navigate to Project Directory

```bash
cd telegram-clothing-store
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Install Admin Panel Dependencies

```bash
cd admin-panel
npm install
cd ..
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and fill in your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/telegram-clothing-store
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/telegram-clothing-store

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

# JWT Secret for Admin Authentication
JWT_SECRET=your_secure_random_string_here

# Admin Credentials (default - change in production!)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 5. Get Your Telegram Bot Token

1. Open Telegram and search for [@BotFather](https://t.me/botfather)
2. Send `/newbot` command
3. Follow the instructions to create your bot
4. Copy the token provided
5. Paste it in your `.env` file as `TELEGRAM_BOT_TOKEN`

## 🚀 Running the Application

### Option 1: Run Everything Separately

#### Terminal 1: Start Backend Server

```bash
npm start
# Or for development with auto-reload:
npm run dev
```

The server will start on `http://localhost:3000`

#### Terminal 2: Start Telegram Bot

```bash
npm run bot
# Or for development with auto-reload:
npm run dev:bot
```

#### Terminal 3: Start Admin Panel (Development)

```bash
cd admin-panel
npm start
```

The admin panel will open at `http://localhost:3000` (or another port if 3000 is taken)

### Option 2: Production Build

For production, build the admin panel first:

```bash
cd admin-panel
npm run build
cd ..
```

Then the backend server will serve the built admin panel automatically when you run:

```bash
npm start
```

## 📱 Using the Telegram Bot

1. Open Telegram and search for your bot (using the username you set with BotFather)
2. Send `/start` to begin
3. Use the inline buttons to:
   - Browse products
   - Navigate between products (Previous/Next)
   - Place orders
   - Contact admin

## 🔐 Admin Panel Access

1. Navigate to `http://localhost:3000` (or your configured port)
2. Login with default credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
3. **⚠️ IMPORTANT:** Change these credentials in production!

### Admin Panel Features

- **Dashboard:** View all products in a grid layout
- **Add Product:** Click "Add New Product" button
  - Upload product image
  - Enter title, description, and price
  - Save to add to Telegram bot instantly
- **Edit Product:** Click "Edit" on any product card
- **Delete Product:** Click "Delete" on any product card (with confirmation)

## 📁 Project Structure

```
telegram-clothing-store/
├── backend/
│   ├── config/
│   │   └── multer.js          # Image upload configuration
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   └── productController.js # Product CRUD operations
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── models/
│   │   ├── Admin.js           # Admin user model
│   │   └── Product.js         # Product model
│   └── routes/
│       ├── authRoutes.js      # Authentication routes
│       └── productRoutes.js   # Product API routes
├── bot/
│   └── index.js               # Telegram bot logic
├── admin-panel/
│   ├── public/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/           # React context (Auth)
│   │   └── App.js
│   └── package.json
├── uploads/                   # Uploaded product images (auto-created)
├── server.js                  # Express server entry point
├── package.json
├── .env                       # Environment variables (create from .env.example)
└── README.md
```

## 🔌 API Endpoints

### Public Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product by ID

### Protected Endpoints (Require JWT Token)

- `POST /api/products` - Create new product
  - Headers: `Authorization: Bearer <token>`
  - Body: FormData with `title`, `description`, `price`, `image`
- `PUT /api/products/:id` - Update product
  - Headers: `Authorization: Bearer <token>`
  - Body: FormData with fields to update
- `DELETE /api/products/:id` - Delete product
  - Headers: `Authorization: Bearer <token>`

### Authentication Endpoints

- `POST /api/auth/login` - Admin login
  - Body: `{ username, password }`
  - Returns: `{ token, username }`
- `GET /api/auth/verify` - Verify token
  - Headers: `Authorization: Bearer <token>`

## 🔒 Security Notes

1. **Change Default Admin Credentials:** Update `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`
2. **Use Strong JWT Secret:** Generate a secure random string for `JWT_SECRET`
3. **MongoDB Security:** Use authentication for MongoDB in production
4. **Environment Variables:** Never commit `.env` file to version control
5. **HTTPS:** Use HTTPS in production for secure API communication

## 🐛 Troubleshooting

### Bot Not Responding
- Verify `TELEGRAM_BOT_TOKEN` is correct in `.env`
- Ensure bot is running (`npm run bot`)
- Check bot is not blocked or deleted in Telegram

### MongoDB Connection Error
- Ensure MongoDB is running locally, or
- Verify MongoDB Atlas connection string is correct
- Check network connectivity

### Image Upload Issues
- Ensure `uploads/` directory exists (created automatically)
- Check file size (max 5MB)
- Verify file type (jpeg, jpg, png, gif, webp only)

### Admin Panel Not Loading
- Ensure backend server is running
- Check browser console for errors
- Verify API_URL in admin panel matches backend port

## 📝 Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3000) |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token from BotFather | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `ADMIN_USERNAME` | Admin login username | No (default: admin) |
| `ADMIN_PASSWORD` | Admin login password | No (default: admin123) |
| `NODE_ENV` | Environment (development/production) | No |

## 🚀 Deployment

### Backend Deployment

1. Set environment variables on your hosting platform
2. Ensure MongoDB is accessible (use MongoDB Atlas for cloud)
3. Update `API_URL` in bot configuration if needed
4. Run `npm start` or use PM2 for process management

### Admin Panel Deployment

1. Build the React app: `cd admin-panel && npm run build`
2. The built files are served automatically by the Express server
3. Or deploy `admin-panel/build` to a static hosting service

### Telegram Bot

The bot runs as a Node.js process. Deploy it on:
- Heroku
- Railway
- DigitalOcean
- AWS EC2
- Any Node.js hosting platform

## 📄 License

ISC

## 👥 Support

For issues or questions, please check:
1. This README
2. Error logs in console
3. Telegram Bot API documentation
4. MongoDB connection status

## 🎉 Next Steps

- Add order management system
- Implement payment integration
- Add product categories
- Implement user cart functionality
- Add analytics and reporting
- Enhance error handling and logging
- Add product search functionality

---

**Built with ❤️ for women's fashion e-commerce**


