const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../ai-stock-predictor/.env')
});
require('dotenv').config({
    path: path.resolve(__dirname, '.env')
});

const express = require('express');
const { GoogleGenAI } = require('@google/genai');

function createApp({
    ai,
    fetchImpl = fetch,
    env = process.env
} = {}) {
    const app = express();

    app.use(express.json());

    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', 'http://localhost:8000');
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
            return res.sendStatus(204);
        }

        next();
    });

    app.post('/api/stocks', async (req, res) => {
        try {
            const { ticker, startDate, endDate } = req.body;

            if (
                typeof ticker !== 'string' ||
                !/^[A-Z0-9.]{1,10}$/.test(ticker) ||
                typeof startDate !== 'string' ||
                typeof endDate !== 'string'
            ) {
                return res.status(400).json({ error: 'Invalid ticker or date range.' });
            }

            const apiKey = env.POLYGON_API_KEY;
            if (!apiKey) {
                return res.status(500).json({ error: 'Stock API key is not configured.' });
            }

            const url = new URL(
                `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/1/day/${startDate}/${endDate}`
            );
            url.searchParams.set('apiKey', apiKey);

            const response = await fetchImpl(url);
            const data = await response.json();

            if (!response.ok) {
                return res.status(response.status).json({
                    error: 'Stock data request failed.'
                });
            }

            res.json(data);
        } catch (error) {
            console.error('Stock request failed:', error.message);
            res.status(500).json({ error: 'Unable to fetch stock data.' });
        }
    });

    app.post('/api/report', async (req, res) => {
        try {
            const { prompt } = req.body;

            if (typeof prompt !== 'string' || !prompt.trim()) {
                return res.status(400).json({ error: 'Please provide a prompt.' });
            }

            const response = await ai.models.generateContent({
                model: 'gemini-3.5-flash-lite',
                contents: prompt
            });

            res.json({ text: response.text });
        } catch (error) {
            console.error('Gemini request failed:', error.message);
            res.status(500).json({ error: 'Gemini request failed.' });
        }
    });

    return app;
}

module.exports = { createApp };

if (require.main === module) {
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const app = createApp({ ai });

    app.listen(3000, () => {
        console.log('Gemini and stock-data server running at http://localhost:3000');
    });
}