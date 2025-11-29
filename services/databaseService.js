const { MongoClient } = require('mongodb');

class DatabaseService {
  constructor() {
    this.url = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    this.dbName = 'chatbot';
    this.client = null;
    this.db = null;
    this.inMemorySessions = new Map();
    this.inMemoryMessages = new Map();
    this.connect();
  }

  async connect() {
    try {
      this.client = new MongoClient(this.url);
      await this.client.connect();
      this.db = this.client.db(this.dbName);
      console.log('✅ Connected to MongoDB');
      
      await this.db.collection('sessions').createIndex({ session_id: 1 }, { unique: true });
      await this.db.collection('sessions').createIndex({ last_activity: -1 });
      await this.db.collection('messages').createIndex({ session_id: 1, timestamp: 1 });
      
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      console.log('⚠️  Running in MEMORY-ONLY mode (data will not persist)');
      console.log('💡 To enable persistence, setup MongoDB (see QUICK_START.md)');
      
      this.db = null;
      this.inMemorySessions = new Map();
      this.inMemoryMessages = new Map();
    }
  }

  async saveSession(sessionId, summary = "", messageCount = 0) {
    try {
      const now = Date.now();
      
      if (!this.db) {
        this.inMemorySessions.set(sessionId, {
          session_id: sessionId,
          created_at: this.inMemorySessions.has(sessionId) ? this.inMemorySessions.get(sessionId).created_at : now,
          last_activity: now,
          summary: summary,
          message_count: messageCount
        });
        return;
      }
      
      await this.db.collection('sessions').updateOne(
        { session_id: sessionId },
        {
          $set: {
            session_id: sessionId,
            last_activity: now,
            summary: summary,
            message_count: messageCount
          },
          $setOnInsert: {
            created_at: now
          }
        },
        { upsert: true }
      );
    } catch (error) {
      console.error('Save session error:', error);
      throw error;
    }
  }

  async saveMessage(sessionId, role, content) {
    try {
      const message = {
        session_id: sessionId,
        role: role,
        content: content,
        timestamp: Date.now()
      };
      
      if (!this.db) {
        if (!this.inMemoryMessages.has(sessionId)) {
          this.inMemoryMessages.set(sessionId, []);
        }
        this.inMemoryMessages.get(sessionId).push(message);
        return;
      }
      
      await this.db.collection('messages').insertOne(message);
    } catch (error) {
      console.error('Save message error:', error);
      throw error;
    }
  }

  async getSessionHistory(sessionId) {
    try {
      if (!this.db) {
        const messages = this.inMemoryMessages.get(sessionId) || [];
        return messages.map(msg => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp
        }));
      }
      
      const messages = await this.db.collection('messages')
        .find({ session_id: sessionId })
        .sort({ timestamp: 1 })
        .toArray();
      
      return messages.map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp
      }));
    } catch (error) {
      console.error('Get history error:', error);
      return [];
    }
  }

  async getSession(sessionId) {
    try {
      if (!this.db) {
        return this.inMemorySessions.get(sessionId) || null;
      }
      
      return await this.db.collection('sessions').findOne({ session_id: sessionId });
    } catch (error) {
      console.error('Get session error:', error);
      return null;
    }
  }

  async getRecentSessions(limit = 10) {
    try {
      if (!this.db) {
        const sessions = Array.from(this.inMemorySessions.values())
          .sort((a, b) => b.last_activity - a.last_activity)
          .slice(0, limit);
        return sessions;
      }
      
      return await this.db.collection('sessions')
        .find()
        .sort({ last_activity: -1 })
        .limit(limit)
        .toArray();
    } catch (error) {
      console.error('Get recent sessions error:', error);
      return [];
    }
  }

  async getMessageCount(sessionId) {
    try {
      if (!this.db) {
        return (this.inMemoryMessages.get(sessionId) || []).length;
      }
      
      return await this.db.collection('messages').countDocuments({ session_id: sessionId });
    } catch (error) {
      console.error('Get message count error:', error);
      return 0;
    }
  }

  async deleteSession(sessionId) {
    try {
      if (!this.db) {
        this.inMemoryMessages.delete(sessionId);
        this.inMemorySessions.delete(sessionId);
        return;
      }
      
      await this.db.collection('messages').deleteMany({ session_id: sessionId });
      await this.db.collection('sessions').deleteOne({ session_id: sessionId });
    } catch (error) {
      console.error('Delete session error:', error);
      throw error;
    }
  }

  async cleanupOldSessions(keepLast = 10) {
    try {
      if (!this.db) {
        const sessions = Array.from(this.inMemorySessions.values())
          .sort((a, b) => b.last_activity - a.last_activity);
        
        if (sessions.length > keepLast) {
          sessions.slice(keepLast).forEach(session => {
            this.inMemorySessions.delete(session.session_id);
            this.inMemoryMessages.delete(session.session_id);
          });
          console.log(`🧹 Cleaned up ${sessions.length - keepLast} old sessions`);
        }
        return;
      }
      
      const allSessions = await this.db.collection('sessions')
        .find()
        .sort({ last_activity: -1 })
        .skip(keepLast)
        .toArray();
      
      const sessionIdsToDelete = allSessions.map(s => s.session_id);
      
      if (sessionIdsToDelete.length > 0) {
        await this.db.collection('messages').deleteMany({
          session_id: { $in: sessionIdsToDelete }
        });
        await this.db.collection('sessions').deleteMany({
          session_id: { $in: sessionIdsToDelete }
        });
        console.log(`🧹 Cleaned up ${sessionIdsToDelete.length} old sessions`);
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  async getSessionCount() {
    try {
      if (!this.db) {
        return this.inMemorySessions.size;
      }
      
      return await this.db.collection('sessions').countDocuments();
    } catch (error) {
      return 0;
    }
  }

  async close() {
    if (this.client) {
      await this.client.close();
      console.log('MongoDB connection closed');
    }
  }
}

module.exports = new DatabaseService();
