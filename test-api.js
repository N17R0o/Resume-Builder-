import { GoogleGenAI } from '@google/genai';

async function test() {
  const apiKey = process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Set VITE_GEMINI_API_KEY before running this script.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello'
    });
    console.log(response.text);
  } catch (error) {
    console.error('Gemini API test failed:', error.message);
    process.exitCode = 1;
  }
}

test();
