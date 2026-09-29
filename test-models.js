const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf-8');
const match = env.match(/GEMINI_API_KEY=(.*)/);
const key = match ? match[1].trim() : '';
const ai = new GoogleGenerativeAI(key);
(async () => {
  const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
  try {
    const res = await model.generateContent("hello");
    console.log("Success with gemini-1.5-flash!");
  } catch (e) {
    console.error("gemini-1.5-flash failed:", e.message);
    try {
      const model2 = ai.getGenerativeModel({ model: 'gemini-pro' });
      await model2.generateContent("hello");
      console.log("Success with gemini-pro!");
    } catch (e2) {
      console.error("gemini-pro failed:", e2.message);
    }
  }
})();
