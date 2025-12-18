# 🐳 Docker Setup Guide for Colima (macOS)

Complete guide to run your Telegram Clothing Store using Docker with Colima.

---

## 📋 Prerequisites

1. **Colima installed and running**
2. **Docker CLI installed**
3. **Your project code ready**

---

## 🔧 Step 1: Install Colima (if not already installed)

```bash
# Install Colima using Homebrew
brew install colima

# Start Colima with default settings
colima start

# Verify Docker is working
docker ps
```

If you see an empty list (no error), Colima is working! ✅

---

## 📝 Step 2: Configure Environment Variables

1. **Create `.env` file in project root:**

```bash
cp .env.docker.example .env
```

2. **Edit `.env` file and fill in your values:**

```env
# Required: Get from @BotFather on Telegram
TELEGRAM_BOT_TOKEN=your_actual_bot_token_here

# Required: Generate a strong random string
JWT_SECRET=your_secure_random_string_here

# Optional: Change admin credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

**Important Notes:**
- `MONGODB_URI` and `API_URL` are automatically set by docker-compose.yml
- You can override them in `.env` if needed
- **Never commit `.env` to git!**

---

## 🏗️ Step 3: Build Docker Images

Build all Docker images:

```bash
docker-compose build
```

This will:
- Build backend image
- Build bot image  
- Build admin panel image (includes React build)
- Pull MongoDB image

**First build takes 5-10 minutes** (downloading images, installing dependencies, building React app).

---

## 🚀 Step 4: Start All Services

Start everything with one command:

```bash
docker-compose up -d
```

The `-d` flag runs containers in the background (detached mode).

**What this starts:**
- ✅ MongoDB on port 27017
- ✅ Backend API on port 3000
- ✅ Telegram Bot (no port, communicates with Telegram API)
- ✅ Admin Panel on port 3001

---

## ✅ Step 5: Verify Everything is Running

### Check Container Status

```bash
docker-compose ps
```

You should see all 4 services with status "Up":

```
NAME                      STATUS
telegram-store-mongo      Up
telegram-store-backend    Up
telegram-store-bot        Up
telegram-store-admin      Up
```

### Check Logs

**View all logs:**
```bash
docker-compose logs -f
```

**View specific service logs:**
```bash
# Backend logs
docker-compose logs -f backend

# Bot logs
docker-compose logs -f bot

# MongoDB logs
docker-compose logs -f mongo

# Admin panel logs
docker-compose logs -f admin-panel
```

### Test Services

1. **Backend API:**
   ```bash
   curl http://localhost:3000/api/products
   ```
   Should return `[]` (empty array) if no products yet.

2. **Admin Panel:**
   Open browser: http://localhost:3001
   - Should show login page
   - Login with: `admin` / `admin123`

3. **Telegram Bot:**
   - Open Telegram
   - Search for your bot
   - Send `/start`
   - Bot should respond!

---

## 🛠️ Common Commands

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove Volumes (⚠️ Deletes Data)
```bash
docker-compose down -v
```

### Restart a Specific Service
```bash
docker-compose restart backend
docker-compose restart bot
```

### Rebuild After Code Changes
```bash
# Rebuild and restart
docker-compose up -d --build

# Or rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

### View Real-time Logs
```bash
docker-compose logs -f
```

### Execute Commands Inside Container
```bash
# Access backend container shell
docker-compose exec backend sh

# Access MongoDB shell
docker-compose exec mongo mongosh
```

---

## 🔍 Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Check:**
1. MongoDB container is running: `docker-compose ps`
2. Backend logs: `docker-compose logs backend`
3. MongoDB is ready: `docker-compose logs mongo`

**Fix:**
```bash
# Restart MongoDB
docker-compose restart mongo

# Wait 10 seconds, then restart backend
docker-compose restart backend
```

---

### Issue: "Bot not responding"

**Check:**
1. Bot token is correct in `.env`
2. Bot container is running: `docker-compose ps bot`
3. Bot logs: `docker-compose logs bot`

**Fix:**
```bash
# Check .env file has correct TELEGRAM_BOT_TOKEN
# Restart bot
docker-compose restart bot
```

---

### Issue: "Admin panel shows blank page"

**Check:**
1. Admin panel container is running
2. Browser console for errors
3. Admin panel logs: `docker-compose logs admin-panel`

**Fix:**
```bash
# Rebuild admin panel
docker-compose build admin-panel
docker-compose up -d admin-panel
```

---

### Issue: "Port already in use"

**Error:** `Bind for 0.0.0.0:3000 failed: port is already allocated`

**Fix:**
```bash
# Find what's using the port
lsof -i :3000

# Kill the process, or change port in docker-compose.yml
```

---

### Issue: "Images not found"

**Error:** `ERROR: Service 'backend' failed to build`

**Fix:**
```bash
# Make sure you're in project root
pwd
# Should show: .../cursor-apps

# Rebuild from scratch
docker-compose build --no-cache
```

---

## 📊 Service Communication

Inside Docker network, services communicate using service names:

- **Bot → Backend:** `http://backend:3000`
- **Backend → MongoDB:** `mongodb://mongo:27017`
- **Admin Panel → Backend:** `http://backend:3000` (via nginx proxy)

**Never use `localhost` inside containers!** Use service names.

---

## 💾 Data Persistence

- **MongoDB data:** Stored in Docker volume `mongo_data`
- **Uploaded images:** Stored in `./uploads` directory (mounted as volume)

**To backup MongoDB:**
```bash
docker-compose exec mongo mongodump --out=/data/backup
```

**To restore:**
```bash
docker-compose exec mongo mongorestore /data/backup
```

---

## 🔄 Development Workflow

### Making Code Changes

1. **Edit code** in your editor
2. **Rebuild affected service:**
   ```bash
   docker-compose build backend
   docker-compose up -d backend
   ```
3. **Or rebuild all:**
   ```bash
   docker-compose up -d --build
   ```

### Hot Reload (Optional)

For development, you can mount source code as volumes for hot reload. This requires modifying docker-compose.yml (not included in production setup).

---

## 🚢 Production Deployment

For production:

1. **Use strong secrets** in `.env`
2. **Change admin credentials**
3. **Use environment-specific MongoDB** (MongoDB Atlas recommended)
4. **Set up reverse proxy** (nginx/traefik) for HTTPS
5. **Use Docker secrets** instead of `.env` file
6. **Set up monitoring** and logging

---

## 📝 Quick Reference

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after changes
docker-compose up -d --build

# Check status
docker-compose ps

# Restart service
docker-compose restart <service-name>
```

---

## ✅ Success Checklist

After setup, verify:

- [ ] All containers are running: `docker-compose ps`
- [ ] Backend API responds: `curl http://localhost:3000/api/products`
- [ ] Admin panel loads: http://localhost:3001
- [ ] Can login to admin panel
- [ ] Telegram bot responds to `/start`
- [ ] Can add product in admin panel
- [ ] Product appears in Telegram bot

---

**🎉 You're all set! Your application is running in Docker with Colima!**

For questions or issues, check the logs first: `docker-compose logs -f`

