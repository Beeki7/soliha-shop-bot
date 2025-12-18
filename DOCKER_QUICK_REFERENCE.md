# 🐳 Docker Quick Reference Card

## One-Command Setup

```bash
# Start Colima (if not running)
colima start

# Build and start everything
docker-compose up -d --build

# View logs
docker-compose logs -f
```

## Access Points

- **Admin Panel:** http://localhost:3001
- **Backend API:** http://localhost:3000
- **MongoDB:** localhost:27017
- **Telegram Bot:** Search in Telegram app

## Essential Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart a service
docker-compose restart backend

# View logs
docker-compose logs -f backend

# Rebuild after code changes
docker-compose up -d --build

# Check status
docker-compose ps
```

## Service Names (for internal communication)

- `mongo` - MongoDB database
- `backend` - Express.js API
- `bot` - Telegram bot
- `admin-panel` - React admin interface

## Environment Variables

Create `.env` file with:
```
TELEGRAM_BOT_TOKEN=your_token_here
JWT_SECRET=your_secret_here
```

## Troubleshooting

**All containers down?**
```bash
docker-compose up -d
```

**Need to rebuild?**
```bash
docker-compose build --no-cache
docker-compose up -d
```

**Check what's wrong?**
```bash
docker-compose logs -f
```

---

For detailed instructions, see **DOCKER_SETUP.md**

