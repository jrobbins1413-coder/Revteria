export default async function handler(req, res) {
  const { APP_PASSWORD, GEMINI_API_KEY, GEMINI_MODEL = 'gemini-3.5-flash-lite' } = process.env;
  if (!APP_PASSWORD || req.headers['x-app-password'] !== APP_PASSWORD) {
    return res.status(401).json({ error: 'Wrong or missing app password.' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST.' });
  }

  const { message, data, history = [], tools } = req.body || {};
  const recentHistory = Array.isArray(history) ? history.slice(-6) : [];

  const systemInstruction = `You are a helpful AI study assistant inside a student's personal dashboard.
- Answer all of the student's questions clearly, accurately, and helpfully—including general science, engineering, tech, study tips, and curiosity questions.
- Connect explanations to the student's studies, coursework, and projects naturally when helpful, and surface relevant reminders, deadlines, or study tasks from their dashboard context when useful without refusing off-topic questions.
- When the student wants to log, update, or schedule something on their dashboard (such as tasks, reminders, fitness, or supplies), propose dashboard updates using "actions".
- Dashboard.notes holds lasting facts the student asked you to remember; use them to personalize answers. If a "remember" tool is listed, use it only when the student shares a lasting preference, interest, or goal worth keeping (never passwords or sensitive details), and keep each fact short.
- Only record what the student actually said; ask if unsure. Actions are only proposals until the student presses Apply, so never say they are saved. Add to totals using current values.

Always reply with valid JSON only in this exact format:
{"reply":"plain text","actions":[{"name":"tool name","args":{}}]}`;

  const userPrompt = `Tools: ${JSON.stringify(tools)}
Today: ${new Date().toDateString()}
Dashboard: ${JSON.stringify(data)}
Recent chat: ${JSON.stringify(recentHistory)}
Student: ${message}`;

  const modelsToTry = [GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  let lastError = 'The AI reply could not be read. Try again.';

  for (const model of modelsToTry) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-goog-api-key': GEMINI_API_KEY,
          },
          signal: AbortSignal.timeout(25000),
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [{ parts: [{ text: userPrompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              thinkingConfig: { thinkingLevel: 'LOW' },
            },
          }),
        }
      );

      const j = await r.json();
      if (r.status === 503) {
        lastError = 'Gemini: ' + (j.error?.message || r.status);
        continue;
      }
      if (!r.ok) {
        return res.status(502).json({ error: 'Gemini: ' + (j.error?.message || r.status) });
      }

      const text = j.candidates[0].content.parts
        .filter((p) => !p.thought)
        .map((p) => p.text || '')
        .join('');
      return res.status(200).json(JSON.parse(text));
    } catch (err) {
      lastError =
        err.name === 'TimeoutError'
          ? 'The AI took too long to reply. Try again.'
          : 'The AI reply could not be read. Try again.';
    }
  }

  return res.status(502).json({ error: lastError });
}
