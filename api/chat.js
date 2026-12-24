/**
 * Momentum AI — Vercel Serverless AI Study Coach Endpoint
 * Location: /api/chat.js (served by Vercel at POST /api/chat)
 * Module format: CommonJS (no package.json "type": "module" in project root)
 *
 * LOCAL & DEPLOYMENT NOTE:
 * - Requires Vercel (`vercel dev` locally or your live Vercel deployment).
 * - Plain static servers (e.g. `python3 -m http.server`) do NOT execute serverless functions.
 * - Set `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables
 *   (or `.env.local` for `vercel dev`). Never hardcode API keys in source files.
 */

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function buildSystemInstruction(mode, learningLevel) {
    const levelGuide =
        learningLevel === 'Beginner'
            ? 'Use simple, encouraging everyday language suitable for a 10–13 year old student. Use relatable examples and short paragraphs.'
            : learningLevel === 'Advanced'
                ? 'Provide rigorous, structured explanations suitable for college students and competitive exam aspirants, including edge cases and concise formulas.'
                : 'Use clear, student-friendly explanations suitable for high school or early college learners, balancing intuition with accuracy.';

    const modeGuide =
        mode === 'Quiz Me'
            ? 'Mode: Quiz Me. Ask 2–3 focused practice questions on the student’s topic first, wait for their attempt or offer hints, and give encouraging feedback.'
            : mode === 'Step-by-Step'
                ? 'Mode: Step-by-Step. Break the concept or problem into numbered, bite-sized steps with a brief check-in at the end.'
                : 'Mode: Explain Simply. Explain the core idea clearly with one concrete everyday example and a short takeaway.';

    return [
        'You are Momentum AI, a friendly, accurate, concise student study companion.',
        levelGuide,
        modeGuide,
        'Formatting: Use clean Markdown (short headings, bullet points, bold key terms, and fenced code blocks when showing code).',
        'Safety & Honesty: Keep all guidance strictly educational, age-appropriate, and safe. Remind the student to verify critical exam facts with their teacher or textbook.'
    ].join(' ');
}

function parseRequestBody(req) {
    if (!req.body) return {};
    if (typeof req.body === 'string') {
        return JSON.parse(req.body);
    }
    if (Buffer.isBuffer(req.body)) {
        return JSON.parse(req.body.toString('utf8'));
    }
    return req.body;
}

module.exports = async function handler(req, res) {
    setCorsHeaders(res);

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return res.status(405).json({ error: 'Method not allowed. Use POST /api/chat.' });
    }

    // Read API key strictly from Vercel server environment variables
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        console.error('[api/chat] Missing GEMINI_API_KEY environment variable.');
        return res.status(500).json({
            error: 'GEMINI_API_KEY is not configured on the server.'
        });
    }

    let body;
    try {
        body = parseRequestBody(req);
    } catch (parseErr) {
        console.error('[api/chat] Invalid JSON body:', parseErr);
        return res.status(400).json({ error: 'Invalid JSON request body.' });
    }

    const mode = typeof body.mode === 'string'
        ? body.mode
        : (typeof body.studyMode === 'string' ? body.studyMode : 'Explain Simply');
    const learningLevel = typeof body.learningLevel === 'string' ? body.learningLevel : 'Intermediate';

    // Support both `{ message, mode, history }` and legacy `{ messages, studyMode }`
    let contents = [];
    if (typeof body.message === 'string' && body.message.trim()) {
        const history = Array.isArray(body.history) ? body.history : [];
        contents = history
            .filter((m) => m && typeof m.content === 'string' && m.content.trim())
            .slice(-10)
            .map((m) => ({
                role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
                parts: [{ text: m.content.trim().slice(0, 4000) }]
            }));
        contents.push({
            role: 'user',
            parts: [{ text: body.message.trim().slice(0, 4000) }]
        });
    } else if (Array.isArray(body.messages) && body.messages.length > 0) {
        contents = body.messages
            .filter((m) => m && typeof m.content === 'string' && m.content.trim())
            .slice(-12)
            .map((m) => ({
                role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
                parts: [{ text: m.content.trim().slice(0, 4000) }]
            }));
    }

    if (contents.length === 0) {
        return res.status(400).json({ error: 'Please enter a message before sending.' });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
        const geminiRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{ text: buildSystemInstruction(mode, learningLevel) }]
                },
                contents,
                generationConfig: {
                    temperature: 0.6,
                    maxOutputTokens: 1024
                }
            })
        });

        const rawText = await geminiRes.text();
        let data = null;
        try {
            data = rawText ? JSON.parse(rawText) : null;
        } catch (_) {
            data = null;
        }

        if (!geminiRes.ok) {
            const upstreamMsg =
                (data && data.error && data.error.message) ||
                rawText ||
                `Upstream Gemini API returned HTTP ${geminiRes.status}`;
            console.error('[api/chat] Gemini API error:', geminiRes.status, upstreamMsg);
            return res.status(geminiRes.status === 429 ? 429 : 502).json({
                error: `Gemini API error (${geminiRes.status}): ${upstreamMsg}`
            });
        }

        const reply =
            data &&
            data.candidates &&
            data.candidates[0] &&
            data.candidates[0].content &&
            Array.isArray(data.candidates[0].content.parts)
                ? data.candidates[0].content.parts.map((p) => p.text || '').join('').trim()
                : '';

        if (!reply) {
            const finishReason = data && data.candidates && data.candidates[0] ? data.candidates[0].finishReason : 'UNKNOWN';
            console.error('[api/chat] Empty reply from Gemini:', JSON.stringify(data));
            return res.status(502).json({
                error: `Gemini returned an empty reply (finishReason: ${finishReason}). Please try rephrasing.`
            });
        }

        return res.status(200).json({ reply });
    } catch (err) {
        console.error('[api/chat] Network or runtime error:', err);
        return res.status(500).json({
            error: `Server error contacting Gemini API: ${err && err.message ? err.message : 'Unknown error'}`
        });
    }
};
