require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");

async function quickTest() {
  try {
    console.log('Testing API Key...');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Say hello in one word"
    });
    
    console.log('✓ API Key is working!');
    console.log('Response:', response.text);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

quickTest();
