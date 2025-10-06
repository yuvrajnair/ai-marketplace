# Nova Wardrobe

Nova Wardrobe is an AI-powered fashion marketplace that lets shoppers aged 30–40 discover and buy outfits through a conversational stylist. The experience combines realistic try-ons, curated alternatives, and checkout-ready recommendations in a single interface.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. (Optional) Provide your OpenAI API key by creating a `.env` file:

   ```bash
   echo "OPENAI_API_KEY=your_key" > .env
   ```

   > Without a key, the stylist returns a rich sample response so you can demo the flow instantly.

3. Start the development server:

   ```bash
   npm run start
   ```

   On Windows, you can run `npm run dev` for the same server with cross-platform environment variables handled via `cross-env`.

   The site will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
.
├── public
│   ├── app.js          # Front-end chat experience and stylist requests
│   ├── index.html      # Landing page and chat UI
│   └── styles.css      # Styling for the Nova Wardrobe experience
├── server.js           # Express server with OpenAI integration + sample fallback
├── package.json
└── README.md
```

## AI Stylist Endpoint

The `/api/ai-stylist` endpoint powers the conversational marketplace. It accepts a chat history payload and responds with Markdown-formatted sections covering:

- Spotlight outfit with Fit, Style, and Mood views
- 2–3 curated alternatives
- Delivery ETA and payment options
- Review highlights, care notes, and origin details

When no API key is configured, the server returns a detailed sample response and logs a warning so the experience still feels complete.

## License

This project is provided for demonstration purposes.
