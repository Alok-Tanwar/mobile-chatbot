const geminiService = require('../services/geminiService');
const dbService = require('../services/databaseService');

class ChatController {
  constructor() {
    // Cleanup old sessions every 6 hours
    this.cleanupInterval = setInterval(() => this.cleanupOldSessions(), 6 * 3600000);
  }

  async handleChat(req, res) {
    try {
      const { message, sessionId } = req.body;

      if (!message) {
        return res.status(400).json({ 
          error: 'Message is required' 
        });
      }

      // Validate message length
      if (message.length > 1000) {
        return res.status(400).json({
          error: 'Message too long. Please keep it under 1000 characters.'
        });
      }

      const session = sessionId || `session_${Date.now()}`;

      // Get existing session from database
      let existingSession = await dbService.getSession(session);
      const summary = existingSession?.summary || "";

      // Call Gemini with conversation summary
      const aiResponse = await geminiService.chat(message, summary);

      // Save messages to database
      await dbService.saveMessage(session, 'user', message);
      await dbService.saveMessage(session, 'assistant', aiResponse);

      // Generate updated summary
      const newSummary = await geminiService.generateSummary(
        message, 
        aiResponse, 
        summary
      );

      // Get message count and update session
      const messageCount = await dbService.getMessageCount(session);
      await dbService.saveSession(session, newSummary, messageCount);

      res.json({
        success: true,
        message: aiResponse,
        sessionId: session,
        metadata: {
          messageCount: messageCount,
          conversationSummary: newSummary
        }
      });

    } catch (error) {
      console.error('Chat Controller Error:', error);
      res.status(500).json({ 
        success: false,
        error: 'Failed to process your request. Please try again.' 
      });
    }
  }

  async getSummary(req, res) {
    try {
      const { sessionId } = req.query;
      
      if (!sessionId) {
        return res.status(400).json({ 
          error: 'sessionId required' 
        });
      }

      const session = await dbService.getSession(sessionId);
      const messageCount = await dbService.getMessageCount(sessionId);
      
      res.json({
        success: true,
        sessionId,
        summary: session?.summary || "",
        messageCount: messageCount,
        startTime: session?.created_at || Date.now(),
        lastActive: session?.last_activity || Date.now()
      });
    } catch (error) {
      console.error('Get summary error:', error);
      res.status(500).json({ error: 'Failed to get summary' });
    }
  }

  async getHistory(req, res) {
    try {
      const { sessionId } = req.query;
      
      if (!sessionId) {
        return res.status(400).json({ 
          error: 'sessionId required' 
        });
      }

      const history = await dbService.getSessionHistory(sessionId);
      const session = await dbService.getSession(sessionId);

      res.json({
        success: true,
        history: history,
        summary: session?.summary || "",
        messageCount: history.length,
        startTime: session?.created_at || Date.now()
      });
    } catch (error) {
      console.error('Get history error:', error);
      res.status(500).json({ error: 'Failed to retrieve history' });
    }
  }

  async getRecentSessions(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const sessions = await dbService.getRecentSessions(limit);
      
      res.json({ 
        success: true,
        sessions: sessions 
      });
    } catch (error) {
      console.error('Get recent sessions error:', error);
      res.status(500).json({ error: 'Failed to retrieve sessions' });
    }
  }

  async deleteSession(req, res) {
    try {
      const { sessionId } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ 
          error: 'sessionId required' 
        });
      }

      await dbService.deleteSession(sessionId);
      
      res.json({ 
        success: true,
        message: 'Session deleted successfully' 
      });
    } catch (error) {
      console.error('Delete session error:', error);
      res.status(500).json({ error: 'Failed to delete session' });
    }
  }

  async clearHistory(req, res) {
    try {
      const { sessionId } = req.body;
      
      if (sessionId) {
        await dbService.deleteSession(sessionId);
      }

      res.json({ 
        success: true, 
        message: 'Conversation cleared' 
      });
    } catch (error) {
      console.error('Clear history error:', error);
      res.status(500).json({ error: 'Failed to clear history' });
    }
  }

  async cleanupOldSessions() {
    try {
      await dbService.cleanupOldSessions(10); // Keep last 10 sessions
      console.log('🧹 Old sessions cleaned up');
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }
}

module.exports = new ChatController();
