import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const escapeForMarkdown = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const SAMPLE_STYLIST_RESPONSE = (prompt) => {
  const safePrompt = escapeForMarkdown(prompt?.trim() || 'a new look');
  return `### Spotlight Look\n\n**You asked for**\n- ${safePrompt}\n\n**Instant try-on**\n- Fit view: relaxed shoulders, tapered waist and a mid-hip fall\n- Style view: layered with cropped chinos, white low-top sneakers, tan leather band watch\n- Mood view: dial from Sunday brunch to early-evening drinks with a linen blazer overlay\n\n**Smart alternatives**\n1. BreezeTone linen shirt in seafoam — breathable weave, pairs with muted chinos\n2. Driftwood cotton-linen band collar — sharper collar stand, slim through the torso\n3. Clay & Co. dobby weave shirt — subtle texture for date-night polish\n\n**Delivery & payment**\n- Ships within 2-4 days to metro cities (free express for members)\n- Pay with UPI, major credit cards, COD or 3-month interest-free EMI\n\n**Review pulse**\n- 94% say the color stays true after 10 washes\n- If you flex between M and L, choose L — gentle shrink on first wash\n\n**Care & credibility**\n- Organic linen spun in Kochi, stitched in a certified fair-wage unit\n- Cold machine wash, air dry recommended\n\nNeed me to build the full look or show it on a different body type?`;
};

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const normalizeMessages = (body = {}) => {
  const { messages, prompt } = body;

  if (Array.isArray(messages) && messages.length > 0) {
    return messages
      .filter((entry) => entry?.role && entry?.content)
      .map((entry) => ({
        role: entry.role,
        content: typeof entry.content === 'string' ? entry.content : String(entry.content || '')
      }));
  }

  if (prompt && prompt.trim()) {
    return [{ role: 'user', content: prompt.trim() }];
  }

  return [];
};

const handleStylistRequest = async (req, res) => {
  const chatMessages = normalizeMessages(req.body);

  if (!chatMessages.length) {
    return res.status(400).json({ error: 'Please tell the stylist what you are looking for.' });
  }

  const lastMessage = chatMessages[chatMessages.length - 1]?.content || '';
  const client = getOpenAIClient();

  if (!client) {
    console.warn('OpenAI API key not found. Returning sample stylist response.');
    return res.json({ message: SAMPLE_STYLIST_RESPONSE(lastMessage) });
  }

  try {
    const response = await client.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content:
            'You are Nova Stylist, an AI fashion concierge for 30-40 year olds. Respond like a personal stylist inside a conversational marketplace. For every reply, give: 1) a spotlight outfit with Fit, Style, and Mood views, 2) 2-3 curated alternatives, 3) delivery window and payment options, 4) review highlights and care/origin notes. Use short markdown sections with headings and bullet lists so the UI can render clean cards.'
        },
        ...chatMessages
      ]
    });

    const message = response.output_text?.trim();

    if (!message) {
      return res.status(502).json({ error: 'The stylist returned an empty response. Try again.' });
    }

    return res.json({ message });
  } catch (error) {
    console.error('AI Stylist error:', error);
    const message =
      error?.response?.data?.error?.message || 'We could not reach the AI stylist. Please try again soon.';
    return res.status(502).json({ error: message });
  }
};

app.post('/api/ai-stylist', handleStylistRequest);
app.post('/api/ai-scout', handleStylistRequest);

app.listen(port, () => {
  console.log(`AI Marketplace running at http://localhost:${port}`);
});
