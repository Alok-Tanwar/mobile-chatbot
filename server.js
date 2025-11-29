const express = require('express');
require('dotenv').config();
const path = require('path');
const chatController = require('./controllers/chatController');
const dbService = require('./services/databaseService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static('public'));

// API Routes
app.post('/api/chat', (req, res) => chatController.handleChat(req, res));
app.get('/api/chat/summary', (req, res) => chatController.getSummary(req, res));
app.get('/api/chat/history', (req, res) => chatController.getHistory(req, res));
app.get('/api/chat/sessions', (req, res) => chatController.getRecentSessions(req, res));
app.delete('/api/chat/session', (req, res) => chatController.deleteSession(req, res));
app.post('/api/chat/clear', (req, res) => chatController.clearHistory(req, res));

// Serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/chat`);
  console.log(`🤖 Gemini API: ${process.env.GEMINI_API_KEY ? 'Connected ✓' : 'Not configured ✗'}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await dbService.close();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
