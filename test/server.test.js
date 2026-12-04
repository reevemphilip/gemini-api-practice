const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');

let server;
let baseUrl;

const mockAI = {
    models: {
        generateContent: async ({ contents }) => ({
            text: `Mock report for: ${contents}`
        })
    }
};

before(async () => {
    const app = createApp({
        ai: mockAI,
        env: { POLYGON_API_KEY: 'test-key' },
        fetchImpl: async () => ({
            ok: true,
            status: 200,
            json: async () => ({ ticker: 'TSLA', results: [] })
        })
    });

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));

    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test('POST /api/stocks returns stock data', async () => {
    const response = await fetch(`${baseUrl}/api/stocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ticker: 'TSLA',
            startDate: '2026-12-01',
            endDate: '2026-12-03'
        })
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ticker: 'TSLA', results: [] });
});

test('POST /api/stocks rejects an invalid ticker', async () => {
    const response = await fetch(`${baseUrl}/api/stocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ticker: 'tsla!',
            startDate: '2026-12-01',
            endDate: '2026-12-03'
        })
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
        error: 'Invalid ticker or date range.'
    });
});

test('POST /api/report returns a mocked Gemini report', async () => {
    const response = await fetch(`${baseUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Summarize TSLA data' })
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        text: 'Mock report for: Summarize TSLA data'
    });
});

test('POST /api/report rejects an empty prompt', async () => {
    const response = await fetch(`${baseUrl}/api/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: '   ' })
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
        error: 'Please provide a prompt.'
    });
});
