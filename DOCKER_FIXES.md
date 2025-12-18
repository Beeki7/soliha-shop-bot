# 🔧 Docker Setup - Issues Fixed

This document explains all the issues found and fixes applied to dockerize your project.

---

## ❌ Issues Found in Original Setup

### 1. **Backend Dockerfile Location**
**Problem:** Dockerfile was in `backend/` folder, but `server.js` is in root  
**Fix:** Created `Dockerfile.backend` in root directory

### 2. **Bot Dockerfile Location**  
**Problem:** Dockerfile was in `bot/` folder, but bot uses root `package.json`  
**Fix:** Created `Dockerfile.bot` in root directory with correct context

### 3. **MongoDB Connection**
**Problem:** Code uses `localhost:27017` which doesn't work in Docker  
**Fix:** docker-compose.yml sets `MONGODB_URI=mongodb://mongo:27017/...` (uses service name)

### 4. **Bot API URL**
**Problem:** Bot uses `http://localhost:3000` which doesn't work in Docker  
**Fix:** docker-compose.yml sets `API_URL=http://backend:3000` (uses service name)

### 5. **Wrong Ports**
**Problem:** docker-compose.yml used port 5000, but server.js uses 3000  
**Fix:** Updated to use port 3000 consistently

### 6. **Missing Volumes**
**Problem:** No data persistence for MongoDB or uploads  
**Fix:** Added `mongo_data` volume and `./uploads` volume mount

### 7. **Admin Panel API Calls**
**Problem:** React app uses `http://localhost:3000` which won't work in Docker  
**Fix:** 
- Updated React components to handle empty `REACT_APP_API_URL` (uses relative URLs)
- Nginx in admin-panel container proxies `/api` and `/uploads` to backend

### 8. **Admin Panel Build**
**Problem:** Admin panel needs to be built before serving  
**Fix:** Multi-stage Dockerfile that builds React app, then serves with nginx

### 9. **Missing Network**
**Problem:** Services couldn't communicate  
**Fix:** Created `app-network` bridge network for all services

---

## ✅ What Was Created

### Dockerfiles
1. **Dockerfile.backend** - Builds Express.js backend
2. **Dockerfile.bot** - Builds Telegram bot
3. **Dockerfile.admin** - Multi-stage: Builds React app, serves with nginx

### Configuration Files
1. **docker-compose.yml** - Orchestrates all 4 services
2. **.dockerignore** - Excludes unnecessary files from build context
3. **DOCKER_SETUP.md** - Complete setup guide

### Code Fixes
1. Updated React components to support relative URLs for Docker
2. Added nginx proxy configuration for API and uploads

---

## 🔑 Key Docker Concepts Applied

### Service Names = Hostnames
Inside Docker network, services communicate using service names:
- `mongo` = MongoDB hostname
- `backend` = Backend API hostname
- `bot` = Bot container hostname
- `admin-panel` = Admin panel hostname

**Never use `localhost` inside containers!**

### Port Mapping
- `3000:3000` = Host port 3000 → Container port 3000
- `3001:80` = Host port 3001 → Container port 80 (nginx)

### Volumes
- `mongo_data` = Named volume for MongoDB persistence
- `./uploads:/app/uploads` = Bind mount for uploaded images

### Networks
- `app-network` = Bridge network connecting all services

---

## 📋 Service Architecture

```
┌─────────────────┐
│   Admin Panel   │  Port 3001 (nginx)
│   (React +      │  ──────────────────┐
│    Nginx)       │                    │
└─────────────────┘                    │
         │                              │
         │ Proxies /api and /uploads    │
         ▼                              │
┌─────────────────┐                    │
│    Backend      │  Port 3000         │
│  (Express API)  │  ──────────────────┼───┐
└─────────────────┘                    │   │
         │                              │   │
         │ Connects to                  │   │
         ▼                              │   │
┌─────────────────┐                    │   │
│    MongoDB      │  Port 27017        │   │
│   (Database)    │  ──────────────────┘   │
└─────────────────┘                        │
                                           │
┌─────────────────┐                        │
│  Telegram Bot   │  No port              │
│  (Polling API)  │  ─────────────────────┘
└─────────────────┘
         │
         │ Calls API
         ▼
    Backend:3000
```

---

## 🚀 Quick Start

```bash
# 1. Start Colima
colima start

# 2. Create .env file
cp .env.docker.example .env
# Edit .env and add your TELEGRAM_BOT_TOKEN

# 3. Build and start
docker-compose up -d --build

# 4. Check logs
docker-compose logs -f

# 5. Access services
# - Admin Panel: http://localhost:3001
# - Backend API: http://localhost:3000/api/products
# - Telegram Bot: Search in Telegram
```

---

## 📝 Environment Variables

### Required in .env:
- `TELEGRAM_BOT_TOKEN` - From @BotFather
- `JWT_SECRET` - Random secure string

### Automatically Set by docker-compose.yml:
- `MONGODB_URI=mongodb://mongo:27017/...`
- `API_URL=http://backend:3000` (for bot)
- `REACT_APP_API_URL=` (empty, for relative URLs in admin panel)

---

## ✅ Verification Checklist

After running `docker-compose up -d`:

- [ ] All 4 containers running: `docker-compose ps`
- [ ] Backend responds: `curl http://localhost:3000/api/products`
- [ ] Admin panel loads: http://localhost:3001
- [ ] Can login to admin panel
- [ ] Bot responds in Telegram: `/start`
- [ ] Can add product in admin panel
- [ ] Product appears in bot

---

## 🐛 Common Issues & Solutions

### "Cannot connect to MongoDB"
→ Check MongoDB container: `docker-compose logs mongo`  
→ Wait 10 seconds after starting, MongoDB needs time to initialize

### "Bot not responding"
→ Check bot token in `.env`  
→ Check bot logs: `docker-compose logs bot`

### "Admin panel shows blank"
→ Rebuild admin panel: `docker-compose build admin-panel`  
→ Check nginx logs: `docker-compose logs admin-panel`

### "Port already in use"
→ Change port in docker-compose.yml or stop conflicting service

---

**All fixes are production-ready and follow Docker best practices!** 🎉

