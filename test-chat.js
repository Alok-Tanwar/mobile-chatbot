require('dotenv').config();
const geminiService = require('./services/geminiService');

async function testChat() {
  console.log('Testing Gemini Chat Service...\n');
  
  try {
    const response = await geminiService.chat("Best camera phone under 30000", "");
    console.log('✓ Chat Response:\n');
    console.log(response);
    console.log('\n\n✓ Test successful! Your backend is working perfectly.');
  } catch (error) {
    console.error('✗ Test failed:', error.message);
  }
}

testChat();
