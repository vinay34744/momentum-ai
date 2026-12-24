/**
 * Momentum AI — Serverless AI Study Coach Endpoint (Vercel Serverless Function)
 * Route: POST /api/chat
 *
 * SETUP:
 * - In Vercel Project Settings -> Environment Variables, add:
 *     GEMINI_API_KEY = your_google_gemini_api_key
 * - For local testing with Vercel CLI (`vercel dev`), add to `.env.local` (never commit `.env.local`):
 *     GEMINI_API_KEY=your_google_gemini_api_key
 */

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function buildSystemInstruction(studyMode, learningLevel) {
    const levelGuide =
        learningLevel === 'Beginner'
            ? 'Use simple, encouraging everyday language suitable for a 10–13 year old student. Use relatable examples and short paragraphs.'
            : learningLevel === 'Advanced'
                ? 'Provide rigorous, structured explanations suitable for college students and competitive exam aspirants, including edge cases and concise formulas.'
                : 'Use clear, student-friendly explanations suitable for high school or early college learners, balancing intuition with accuracy.';

    const modeGuide =
        studyMode === 'Quiz Me'
            ? 'Mode: Quiz Me. Ask 2–3 focused practice questions on the student’s topic first, wait for their attempt or provide collapsible hints, and give encouraging feedback.'
            : studyMode === 'Step-by-Step'
                ? 'Mode: Step-by-Step. Break the concept or problem down into numbered, bite-sized steps with a brief check-in at the end.'
                : 'Mode: Explain Simply. Explain the core idea clearly with one concrete everyday example and a short 2-line takeaway.';

    return [
        'You are Momentum AI, a friendly, accurate, concise student study companion.',
        levelGuide,
        modeGuide,
        'Formatting: Use clean Markdown (short headings, bullet points, bold key terms, and fenced code blocks when showing code).',
        'Safety & Honesty: Keep all guidance strictly educational, age-appropriate, and safe. Never help with cheating or unsafe topics. If a fact might vary by syllabus or textbook, remind the student to verify with their teacher or textbook.'
    ].join(' ');
}

module.exports = async function handler(req, res) {
    // Allow only POST
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed. Use POST /api/chat.' });
    }

    // Read API key strictly from server environment variables (never hardcoded)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(503).json({
            error: 'AI Coach is not configured yet. Please set the GEMINI_API_KEY environment variable in Vercel (or .env.local for local dev).',
            code: 'MISSING_API_KEY'
        });
    }

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const messages = Array.isArray(body.messages) ? body.messages : [];
        const studyMode = typeof body.studyMode === 'string' ? body.studyMode : 'Explain Simply';
        const learningLevel = typeof body.learningLevel === 'string' ? body.learningLevel : 'Intermediate';

        if (messages.length === 0) {
            return res.status(400).json({ error: 'Please provide at least one message.' });
        }

        // Convert recent chat history (last 12 turns) to Gemini contents format
        const contents = messages.slice(-12).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: String(m.content || '').slice(0, 4000) }]
        }));

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;

        const geminiRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{ text: buildSystemInstruction(studyMode, learningLevel) }]
                },
                contents,
                generationConfig: {
                    temperature: 0.6,
                    maxOutputTokens: 1024
                }
            })
        });

        if (geminiRes.status === 429) {
            return res.status(429).json({
                error: 'The AI Coach is temporarily rate-limited. Please wait a few seconds and try again.',
                code: 'RATE_LIMITED'
            });
        }

        if (!geminiRes.ok) {
            const errText = await geminiRes.text().catch(() => '');
            console.error('[api/chat] Gemini API error:', geminiRes.status, errText);
            return res.status(502).json({
                error: 'Could not reach the AI model right now. Please try again in a moment.',
                code: 'UPSTREAM_ERROR'
            });
        }

        const data = await geminiRes.json();
        const reply =
            data &&
            data.candidates &&
            data.candidates[0] &&
            data.candidates[0].content &&
            Array.isArray(data.candidates[0].content.parts)
                ? data.candidates[0].content.parts.map((p) => p.text || '').join('').trim()
                : '';

        if (!reply) {
            return res.status(502).json({
                error: 'Received an empty response from the AI model. Please rephrase and try again.',
                code: 'EMPTY_REPLY'
            });
        }

        return res.status(200).json({ reply });
    } catch (err) {
        console.error('[api/chat] Server error:', err);
        return res.status(500).json({
            error: 'Something went wrong while contacting Study Help. Please try again.',
            code: 'INTERNAL_ERROR'
        });
    }
};
