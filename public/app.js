// Chat Application Logic
let sessionId = localStorage.getItem('chatSessionId');

// Create session ID if it doesn't exist
if (!sessionId) {
    sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('chatSessionId', sessionId);
}

const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const charCount = document.getElementById('charCount');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadChatHistory();
    userInput.focus();
    adjustTextareaHeight();
});

// Load chat history on page load
async function loadChatHistory() {
    try {
        const response = await fetch(`/api/chat/history?sessionId=${sessionId}`);
        const data = await response.json();
        
        if (data.history && data.history.length > 0) {
            // Clear welcome message
            chatMessages.innerHTML = '';
            
            // Restore all messages
            data.history.forEach(msg => {
                // Map 'assistant' to 'bot' for CSS classes
                const displayRole = msg.role === 'assistant' ? 'bot' : msg.role;
                addMessage(msg.content, displayRole);
            });
        }
    } catch (error) {
        console.error('Failed to load history:', error);
    }
}

// Character counter
userInput.addEventListener('input', () => {
    charCount.textContent = userInput.value.length;
    adjustTextareaHeight();
});

// Auto-resize textarea
function adjustTextareaHeight() {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
}

// Send message on Enter (Shift+Enter for new line)
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Send button click
sendBtn.addEventListener('click', sendMessage);

// Clear chat button
clearBtn.addEventListener('click', clearChat);

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // Disable input
    userInput.disabled = true;
    sendBtn.disabled = true;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Clear input
    userInput.value = '';
    charCount.textContent = '0';
    adjustTextareaHeight();
    
    // Show loading
    loadingIndicator.style.display = 'block';
    scrollToBottom();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                sessionId: sessionId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store session ID
            if (data.sessionId) {
                sessionId = data.sessionId;
                localStorage.setItem('chatSessionId', sessionId);
            }
            
            // Add bot response
            addMessage(data.message, 'bot');
            
        } else {
            addMessage('Sorry, something went wrong. Please try again.', 'error');
        }
        
    } catch (error) {
        console.error('Error:', error);
        addMessage('Failed to connect to the server. Please check your connection.', 'error');
    } finally {
        // Hide loading and re-enable input
        loadingIndicator.style.display = 'none';
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// Add message to chat
function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // Format text (preserve line breaks, parse lists, etc.)
    contentDiv.innerHTML = formatMessage(text);
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    scrollToBottom();
}

// Format message text
function formatMessage(text) {
    // Convert markdown-style formatting to HTML
    let formatted = text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\*(.+?)\*/g, '<em>$1</em>') // Italic
        .replace(/₹(\d+)/g, '<span class="price">₹$1</span>') // Highlight prices
        .replace(/\n/g, '<br>'); // Line breaks
    
    // Convert bullet points
    formatted = formatted.replace(/^[\*\-]\s+(.+)$/gm, '<li>$1</li>');
    if (formatted.includes('<li>')) {
        formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    }
    
    return formatted;
}

// Scroll to bottom of chat
function scrollToBottom() {
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);
}

// Clear chat (start new session)
async function clearChat() {
    const confirmed = confirm('Start a new chat? Previous conversation will be saved in history.');
    if (!confirmed) return;
    
    try {
        // Create new session
        sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('chatSessionId', sessionId);
        
        // Clear UI
        chatMessages.innerHTML = '';
        
        // Show welcome message
        const welcomeDiv = document.createElement('div');
        welcomeDiv.className = 'message bot-message';
        welcomeDiv.innerHTML = `
            <div class="message-content">
                <p>🎉 New chat started! Previous conversation saved in database.</p>
                <p>👋 Hello! I'm your mobile shopping assistant. How can I help you today?</p>
            </div>
        `;
        chatMessages.appendChild(welcomeDiv);
        
        userInput.focus();
        
    } catch (error) {
        console.error('Error clearing chat:', error);
    }
}

// View full chat history - Show all sessions (last 10)
async function viewHistory() {
    // Always show all archived sessions
    viewArchivedChats();
}

// Show history modal
function showHistoryModal(data) {
    const modal = document.createElement('div');
    modal.className = 'history-modal';
    modal.innerHTML = `
        <div class="history-content">
            <div class="history-header">
                <h2>📜 Chat History (${data.messageCount} messages)</h2>
                <button onclick="closeHistoryModal()" class="close-btn">×</button>
            </div>
            <div class="history-body">
                ${data.history.map(msg => `
                    <div class="history-message ${msg.role}">
                        <strong>${msg.role === 'user' ? '👤 You' : '🤖 Assistant'}:</strong>
                        <p>${formatMessage(msg.content)}</p>
                        <small>${new Date(msg.timestamp).toLocaleString()}</small>
                    </div>
                `).join('')}
            </div>
            <div class="history-footer">
                <button onclick="viewArchivedChats()" class="archive-btn">📁 Archived</button>
                <button onclick="exportChat()" class="export-btn">💾 Export</button>
                <button onclick="closeHistoryModal()" class="close-modal-btn">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Close history modal
window.closeHistoryModal = function() {
    const modal = document.querySelector('.history-modal');
    if (modal) modal.remove();
}

// View archived chats (from database)
window.viewArchivedChats = async function() {
    try {
        const response = await fetch('/api/chat/sessions?limit=10');
        const data = await response.json();
        
        if (!data.sessions || data.sessions.length === 0) {
            alert('No chat history available. Start a conversation first!');
            return;
        }

        const archiveModal = document.createElement('div');
        archiveModal.className = 'history-modal archive-modal';
        archiveModal.innerHTML = `
            <div class="history-content">
                <div class="history-header">
                    <h2>📜 Chat History (Last 10)</h2>
                    <button onclick="closeArchiveModal()" class="close-btn">×</button>
                </div>
                <div class="history-body">
                    ${data.sessions.map((session, index) => {
                        const isCurrentSession = session.session_id === sessionId;
                        return `
                        <div class="archive-item ${isCurrentSession ? 'current-session' : ''}">
                            <div onclick="loadArchivedSession('${session.session_id}')">
                                <strong>💬 ${isCurrentSession ? 'Current Chat' : 'Chat ' + (index + 1)}</strong>
                                <p>📅 ${new Date(session.created_at).toLocaleString()}</p>
                                <small>💬 ${session.message_count} messages</small>
                                ${session.summary ? `<p class="session-summary">${session.summary.substring(0, 100)}...</p>` : ''}
                            </div>
                            <button onclick="deleteArchivedSession('${session.session_id}', event)" class="delete-session-btn">🗑️</button>
                        </div>
                    `;
                    }).join('')}
                </div>
                <div class="history-footer">
                    <button onclick="closeArchiveModal()" class="close-modal-btn">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(archiveModal);
    } catch (error) {
        console.error('Failed to load sessions:', error);
        alert('Failed to load chat history');
    }
}

window.deleteArchivedSession = async function(sessionIdToDelete, event) {
    if (event) event.stopPropagation();
    
    if (!confirm('Delete this chat permanently?')) return;
    
    try {
        const response = await fetch('/api/chat/session', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: sessionIdToDelete })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeArchiveModal();
            alert('✅ Chat deleted successfully');
        }
    } catch (error) {
        console.error('Delete failed:', error);
        alert('❌ Failed to delete chat');
    }
}

// Close archive modal
window.closeArchiveModal = function() {
    const modals = document.querySelectorAll('.history-modal');
    modals.forEach(m => m.remove());
}

// Load archived session
window.loadArchivedSession = async function(oldSessionId) {
    try {
        const response = await fetch(`/api/chat/history?sessionId=${oldSessionId}`);
        const data = await response.json();
        
        if (data.history && data.history.length > 0) {
            // Switch to archived session
            sessionId = oldSessionId;
            localStorage.setItem('chatSessionId', oldSessionId);
            
            // Clear and reload messages
            chatMessages.innerHTML = '';
            data.history.forEach(msg => {
                // Map 'assistant' to 'bot' for CSS classes
                const displayRole = msg.role === 'assistant' ? 'bot' : msg.role;
                addMessage(msg.content, displayRole);
            });
            
            closeArchiveModal();
            alert('✅ Archived chat loaded! You can continue this conversation.');
        } else {
            alert('❌ This archived chat is no longer available on the server.');
        }
    } catch (error) {
        console.error('Failed to load archived session:', error);
        alert('❌ Failed to load archived chat.');
    }
}

// Export chat history
window.exportChat = async function() {
    try {
        const response = await fetch(`/api/chat/history?sessionId=${sessionId}`);
        const data = await response.json();
        
        let textContent = `Mobile Shopping Chat History\n`;
        textContent += `Export Date: ${new Date().toLocaleString()}\n`;
        textContent += `Total Messages: ${data.messageCount}\n`;
        textContent += `Session Started: ${new Date(data.startTime).toLocaleString()}\n\n`;
        textContent += `Conversation Summary:\n${data.summary}\n\n`;
        textContent += '='.repeat(70) + '\n\n';
        
        data.history.forEach(msg => {
            const role = msg.role === 'user' ? 'YOU' : 'ASSISTANT';
            const time = new Date(msg.timestamp).toLocaleString();
            textContent += `[${role}] ${time}\n`;
            textContent += `${msg.content}\n\n`;
            textContent += '-'.repeat(70) + '\n\n';
        });
        
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mobile-chat-history-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
        alert('✅ Chat history exported successfully!');
    } catch (error) {
        console.error('Export failed:', error);
        alert('❌ Failed to export chat history.');
    }
}
