# 🚀 Quick Start Guide - MongoDB Setup

## ✅ What's Been Implemented:

1. **MongoDB Database Service** - Persistent chat storage
2. **Auto-cleanup** - Keeps last 10 sessions
3. **Session Management** - View, load, and delete past chats
4. **History Persistence** - Chat history survives server restarts
5. **Export Functionality** - Download conversations as text files

---

## 🎯 Choose Your MongoDB Setup:

### **Option 1: MongoDB Atlas (Cloud - RECOMMENDED) ⭐**

**Why this is best:**
- ✅ No installation needed
- ✅ FREE forever (512MB storage)
- ✅ Works from anywhere
- ✅ Production-ready
- ✅ 5 minutes setup

**Steps:**

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for FREE account
3. Create a FREE M0 cluster (Shared, 512MB)
4. Click "Connect" → "Connect your application"
5. Copy the connection string:
   ```
   mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/chatbot
   ```

6. Replace `<password>` with your actual password

7. Update your `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:yourpassword@cluster0.xxxxx.mongodb.net/chatbot
   ```

8. In Atlas, go to "Network Access" → Add IP Address → "Allow Access from Anywhere" (0.0.0.0/0)

9. Restart your server:
   ```bash
   node server.js
   ```

10. You should see:
   ```
   ✅ Connected to MongoDB
   🚀 Server running on http://localhost:3000
   ```

---

### **Option 2: Local MongoDB (Windows)**

**For developers who want local database:**

1. **Download MongoDB Community Server:**
   - https://www.mongodb.com/try/download/community
   - Select: Windows → MSI Installer
   - Version: Latest stable

2. **Install:**
   - Run the installer
   - Choose "Complete" installation
   - Install as Windows Service ✓
   - Install MongoDB Compass (GUI tool) ✓

3. **Start MongoDB:**
   ```powershell
   net start MongoDB
   ```

4. **Your `.env` should have:**
   ```env
   MONGODB_URI=mongodb://localhost:27017
   ```

5. **Restart server:**
   ```bash
   node server.js
   ```

---

## 🧪 Testing Connection

After setup, run:
```bash
node server.js
```

**Success output:**
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
📡 API endpoint: http://localhost:3000/api/chat
🤖 Gemini API: Connected ✓
```

**If you see error:**
```
❌ MongoDB connection error
💡 Tip: Make sure MongoDB is running or use MongoDB Atlas
```

**Solutions:**
- **Local MongoDB:** Run `net start MongoDB` in PowerShell as Administrator
- **MongoDB Atlas:** Check connection string, password, and network access whitelist

---

## 📊 Using MongoDB Compass (GUI)

If you installed local MongoDB or want to view Atlas data:

1. Open MongoDB Compass
2. Connect to:
   - Local: `mongodb://localhost:27017`
   - Atlas: Use your connection string
3. Browse databases → `chatbot`
4. Collections:
   - `sessions` - Chat session metadata
   - `messages` - Individual messages

---

## 🎮 Features Available:

### In the Chat Interface:

1. **💬 Chat** - Send messages, get AI responses
2. **📜 History** - View current session messages with timestamps
3. **📁 Archived** - Browse last 10 chat sessions from database
4. **💾 Export** - Download chat history as `.txt` file
5. **🗑️ Delete** - Remove specific sessions permanently
6. **🆕 New Chat** - Start fresh session (old one saved in DB)

### API Endpoints:

- `POST /api/chat` - Send message
- `GET /api/chat/history?sessionId=xxx` - Get session history
- `GET /api/chat/sessions?limit=10` - Get recent sessions
- `DELETE /api/chat/session` - Delete specific session
- `POST /api/chat/clear` - Clear current session

---

## 🔧 Troubleshooting

### MongoDB Connection Failed

**Error:** `❌ MongoDB connection error`

**Solutions:**

1. **For Atlas (Cloud):**
   - Check internet connection
   - Verify connection string in `.env`
   - Check password (no special characters issues)
   - Whitelist IP: 0.0.0.0/0 in Network Access

2. **For Local:**
   ```powershell
   # Check if MongoDB is running
   Get-Service MongoDB
   
   # If not running, start it
   net start MongoDB
   
   # Check if it's listening
   netstat -an | findstr :27017
   ```

### Server Starts but No Data Saved

- Check MongoDB connection log in console
- Verify `.env` file has correct `MONGODB_URI`
- Test MongoDB connection with Compass

### Old Sessions Not Showing

- Make sure you've had at least one conversation
- Check `GET /api/chat/sessions` endpoint directly
- Auto-cleanup keeps only last 10 sessions

---

## 📦 What's Stored in Database:

### Sessions Collection:
```json
{
  "session_id": "session_1234567890_abc123",
  "created_at": 1234567890000,
  "last_activity": 1234567890000,
  "summary": "User looking for phone under 30k...",
  "message_count": 12
}
```

### Messages Collection:
```json
{
  "session_id": "session_1234567890_abc123",
  "role": "user",
  "content": "Best phone under 30k?",
  "timestamp": 1234567890000
}
```

---

## 🎉 You're All Set!

Once MongoDB is connected, your chatbot has:
- ✅ Persistent storage
- ✅ Chat history across restarts
- ✅ Session management
- ✅ Auto-cleanup (keeps last 10)
- ✅ Export functionality

**Open http://localhost:3000 and start chatting!** 📱
