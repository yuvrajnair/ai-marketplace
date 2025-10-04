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

const SAMPLE_SCOUT_RESPONSE = (prompt) => {
  const safePrompt = escapeForMarkdown(prompt?.trim() || 'Your product idea');
  return `### Scout Spotlight\n\n**What we're exploring**\n\n- ${safePrompt}\n\n**Why it could win**\n\n- Emerging demand from AI-personalized buyers\n- Space for differentiated brand stories\n- Early mover advantage with Nova Market merchandising\n\n**Next steps**\n\n- Package hero imagery and value prop\n- Share early adopter incentives\n- Submit your seller profile for fast-track review`;
};

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

app.post('/api/ai-scout', async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: 'Please provide a product or need to explore.' });
  }

  const client = getOpenAIClient();

  if (!client) {
    console.warn('OpenAI API key not found. Returning sample response.');
    return res.json({ message: SAMPLE_SCOUT_RESPONSE(prompt) });
  }

  try {
    const response = await client.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content:
            'You are Scout, an expert AI marketplace concierge that spots high-potential products and sellers. Give concise, upbeat recommendations with headlines and bullet points.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const message = response.output_text?.trim();

    if (!message) {
      return res.status(502).json({ error: 'The AI returned an empty response. Try again.' });
    }

    return res.json({ message });
  } catch (error) {
    console.error('AI Scout error:', error);
    const message = error?.response?.data?.error?.message || 'We could not reach the AI concierge. Please try again soon.';
    return res.status(502).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`AI Marketplace running at http://localhost:${port}`);
});
