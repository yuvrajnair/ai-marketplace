# Nova Market

Nova Market is an AI-first marketplace landing experience built to put sellers front-and-center. The web app highlights featured brands and offers an OpenAI-powered concierge called **Scout** that crafts custom spotlight placements for new product ideas.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. (Optional) Provide your OpenAI API key by creating a `.env` file:

   ```bash
   echo "OPENAI_API_KEY=your_key" > .env
   ```

   > Without a key, Scout now returns a sample spotlight so you can demo the site instantly.

3. Start the development server:

   ```bash
   npm run start
   ```

   On Windows, use `npm run dev` for the same server with development-friendly environment variables handled via `cross-env`.

   The site will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
.
├── public
│   ├── app.js          # Front-end interactions and AI concierge requests
│   ├── index.html      # Marketplace landing page
│   └── styles.css      # Styling for the experience
├── server.js           # Express server with OpenAI API integration
├── package.json
└── README.md
```

## AI Concierge

The `/api/ai-scout` endpoint proxies requests to OpenAI's Responses API using the `gpt-4.1-mini` model. When no API key is configured the server returns a high-quality sample response and logs a warning so the experience still feels complete while you collect credentials.

## License

This project is provided for demonstration purposes.
