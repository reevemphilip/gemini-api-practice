require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

async function main() {
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: 'Explain quantum computing to a 10-year-old in 3 short sentences.'
    });

    console.log(response.text);
}

main().catch((err) => {
    console.error('Gemini request failed:', err.message);
});
