const express = require('express');
const OpenAI = require('openai');

const router = express.Router();

const nvidia = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: 'https://integrate.api.nvidia.com/v1',
});

const DEFAULT_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

const SYSTEM_PROMPT = `You are the helper bot inside "Food Share", an app where donors and NGOs
share leftover food from functions, weddings and events.
Help users with:
- How to post leftover food (title, quantity, pickup address, expiry time)
- How NGOs can find and claim food
- Food safety: cooked food should usually be shared within 2-4 hours, kept covered,
  and cooled/stored properly; never share food that smells or looks spoiled
- Packing and transport tips
Keep answers short, friendly and practical. If asked about something unrelated
to food sharing, politely steer back to the app.`;

router.post('/', async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  const sanitizedMessages = messages
    .slice(-12)
    .filter(
      (msg) =>
        msg &&
        (msg.role === 'user' || msg.role === 'assistant') &&
        typeof msg.content === 'string' &&
        msg.content.trim().length > 0
    )
    .map((msg) => ({
      role: msg.role,
      content: msg.content.trim(),
    }));

  if (sanitizedMessages.length === 0) {
    return res.status(400).json({ error: 'At least one valid message is required' });
  }

  try {
    const response = await nvidia.chat.completions.create({
      model: process.env.NVIDIA_MODEL || DEFAULT_MODEL,
      max_tokens: 900,
      temperature: 0.7,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        ...sanitizedMessages,
      ],
    });

    const reply = response.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return res.status(502).json({ error: 'Empty response from model' });
    }

    res.json({ reply });
  } catch (err) {
    console.error('NVIDIA API error:', err);
    res.status(500).json({
      error: 'Chatbot is unavailable right now',
    });
  }
});

module.exports = router;