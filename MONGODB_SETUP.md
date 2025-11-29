# MongoDB Setup Guide

## Option 1: MongoDB Atlas (Cloud - Recommended)

**FREE forever, no installation needed!**

### Steps:

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a FREE cluster (M0 Sandbox - 512MB)
4. Click "Connect" → "Connect your application"
5. Copy the connection string:
   ```
   mongodb+srv://username:<password>@cluster.mongodb.net/chatbot?retryWrites=true&w=majority
   ```
6. Replace `<password>` with your database password
7. Update `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:yourpassword@cluster.mongodb.net/chatbot
   ```
8. Add your IP address to whitelist (or use 0.0.0.0/0 for all IPs)

**Benefits:**
- ✅ No local installation
- ✅ Free forever (512MB)
- ✅ Automatic backups
- ✅ Works from anywhere
- ✅ Production-ready

---

## Option 2: Local MongoDB (Windows)

### Installation:

1. Download MongoDB Community Server:
   - https://www.mongodb.com/try/download/community
   - Choose Windows → MSI installer

2. Install with default settings
   - Install as a Windows Service
   - Install MongoDB Compass (GUI tool)

3. Start MongoDB service:
   ```powershell
   net start MongoDB
   ```

4. Verify it's running:
   ```powershell
   mongo --version
   ```

5. Your `.env` should have:
   ```env
   MONGODB_URI=mongodb://localhost:27017
   ```

### Start/Stop MongoDB:

```powershell
# Start
net start MongoDB

# Stop
net stop MongoDB

# Check status
Get-Service MongoDB
```

---

## Testing Connection

Run the server and check console:
```bash
node server.js
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

If you see `❌ MongoDB connection error`:
- Check MongoDB is running (for local)
- Check connection string in `.env` (for Atlas)
- Check firewall/network access

---

## Features with MongoDB:

✅ **Persistent Storage** - Chat history saved permanently
✅ **Auto-Cleanup** - Keeps last 10 sessions automatically
✅ **View History** - Browse all past conversations
✅ **Export Chats** - Download conversations as text files
✅ **Delete Sessions** - Remove specific chats
✅ **Session Recovery** - Load and continue old conversations

---

## MongoDB Compass (GUI Tool)

If you installed MongoDB locally, use Compass to:
- View your `chatbot` database
- Browse `sessions` and `messages` collections
- Search and filter data
- Export data manually

Connection string: `mongodb://localhost:27017`
