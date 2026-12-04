
# Gemini API Practice

A small Express backend for the AI Stock Predictor portfolio project. It keeps the Polygon and Gemini API keys on the server rather than exposing them in browser code.

## Requirements

- Node.js and npm
- A Polygon API key
- A Gemini API key

## Environment setup

In the backend project directory, create a local `.env` file:

```dotenv
POLYGON_API_KEY=your_polygon_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholders with your own keys. Keep `.env` private: do not commit it or share its contents. The repository's `.gitignore` excludes this file.

## Install and run the backend

From the `gemini-api-practice` directory:

```bash
npm install
node server.js
```

The server listens at `http://localhost:3000`.

## Run the tests

```bash
npm test
```

The tests use mocked API responses and do not require real API calls or API credits.

## API endpoints

Both endpoints accept `POST` requests with JSON bodies.

### `POST /api/stocks`

Fetches historical stock data through Polygon.

Example request body:

```json
{
  "ticker": "TSLA",
  "startDate": "2026-01-01",
  "endDate": "2026-01-31"
}
```

### `POST /api/report`

Requests a text report from Gemini.

Example request body:

```json
{
  "prompt": "Summarize the supplied stock data."
}
```

## Run with the frontend

In a separate terminal, start the frontend's local static server:

```bash
cd ../ai-stock-predictor
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Keep the backend running in its own terminal at port `3000`.

## Security

- Do not put API keys in frontend JavaScript.
- Do not commit `.env` files.
- Do not paste API keys into issues, logs, screenshots, or public documentation.
