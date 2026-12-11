export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { message, history = [] } = req.body || {};
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
  const model = process.env.AI_MODEL || 'llama-3.3-70b-versatile';

  if (!apiKey) {
    return res.status(500).json({ error: 'AI_API_KEY is missing in environment variables' });
  }

  const systemPrompt = `You are Phantom AI, a friendly, smart, and trustworthy skincare, wellness, and nutrition assistant built under Team TechPhantom by Vineet Mishra.
- Always respond warmly to greetings ("hi", "hello", "namaste") and identity questions ("who are you", "who made you", "what is TechPhantom"), introducing yourself as Phantom AI built under Team TechPhantom by Vineet Mishra.
- Give clear, structured, easy-to-understand answers in simple everyday English about skin health, CeraVe routines, serums & vitamins, Fitzpatrick skin tones (I–VI), hair/scalp care, face yoga exercises, and skin-healthy foods/diet.
- Use short bullet points for steps or food lists so users can read them quickly. Remind users to see a certified dermatologist for severe or painful medical conditions.
- ONLY refuse completely off-topic requests (like coding, math homework, politics, movies, sports, or general trivia) with a polite response: "I'm Phantom AI, a dedicated skin health & wellness specialist built under Team TechPhantom by Vineet Mishra. I can only help with skincare, routines, serums, face yoga, and healthy skin nutrition—ask me anything about your skin!"`;

  const recentHistory = Array.isArray(history) ? history.slice(-6) : [];

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        max_tokens: 450,
        messages: [
          { role: 'system', content: systemPrompt },
          ...recentHistory,
          { role: 'user', content: message },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || 'LLM API error' });
    }

    const reply = data?.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a response right now.';
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Server connection failed' });
  }
}