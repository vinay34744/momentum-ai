/**
 * Momentum AI — AI Study Coach Chatbot Controller (js/coach.js)
 * Connects to POST /api/chat (Vercel serverless Gemini endpoint) without exposing any API keys.
 *
 * LOCAL TESTING NOTE:
 * `/api/chat` is a Vercel Serverless Function. It works on your live Vercel deployment
 * or locally via `vercel dev`, and will NOT execute on a plain static server like `python3 -m http.server`.
 */

'use strict';

const COACH_CHAT_STORAGE_KEY = 'momentumAI_coach_chat_v1';
const COACH_MODES = ['Explain Simply', 'Quiz Me', 'Step-by-Step'];
const COACH_STARTER_PROMPTS = [
    'Explain recursion with an example',
    'Create a 2-hour exam revision plan',
    'Quiz me on calculus basics',
    'Help me summarize my notes'
];

const coachChatState = {
    messages: [],
    studyMode: 'Explain Simply',
    isGenerating: false,
    lastFailedPrompt: null
};

function loadCoachHistory() {
    try {
        const raw = localStorage.getItem(COACH_CHAT_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.messages)) {
            coachChatState.messages = parsed.messages.slice(-40);
        }
        if (COACH_MODES.includes(parsed.studyMode)) {
            coachChatState.studyMode = parsed.studyMode;
        }
    } catch (_) {}
}

function saveCoachHistory() {
    try {
        localStorage.setItem(
            COACH_CHAT_STORAGE_KEY,
            JSON.stringify({
                studyMode: coachChatState.studyMode,
                messages: coachChatState.messages.slice(-40)
            })
        );
    } catch (_) {}
}

/**
 * Safe Markdown renderer (HTML-escapes first to prevent XSS)
 * Supports: fenced code blocks with Copy button, inline code, headings, bold, italic, and lists.
 */
function renderSafeMarkdown(rawText) {
    const text = String(rawText || '');
    const codeBlocks = [];

    // Extract fenced code blocks before escaping
    const withPlaceholders = text.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
        const idx = codeBlocks.length;
        codeBlocks.push({ lang: lang || 'code', code: code.replace(/\n$/, '') });
        return `@@CODEBLOCK_${idx}@@`;
    });

    const lines = escapeHtml(withPlaceholders).split('\n');
    const out = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (inOl) { out.push('</ol>'); inOl = false; }
    };

    const formatInline = (str) => {
        return str
            .replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    };

    for (const line of lines) {
        const trimmed = line.trim();

        // Code block placeholder
        const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
        if (cbMatch) {
            closeLists();
            const block = codeBlocks[Number(cbMatch[1])];
            const safeLang = escapeHtml(block.lang);
            const safeCode = escapeHtml(block.code);
            out.push(
                `<div class="chat-code-block">` +
                    `<div class="chat-code-header">` +
                        `<span class="chat-code-lang">${safeLang}</span>` +
                        `<button type="button" class="chat-copy-btn" data-copy-code="true">Copy</button>` +
                    `</div>` +
                    `<pre><code>${safeCode}</code></pre>` +
                `</div>`
            );
            continue;
        }

        if (!trimmed) {
            closeLists();
            continue;
        }

        if (/^###\s+/.test(trimmed)) {
            closeLists();
            out.push(`<h4 class="chat-md-h4">${formatInline(trimmed.replace(/^###\s+/, ''))}</h4>`);
        } else if (/^##\s+/.test(trimmed)) {
            closeLists();
            out.push(`<h3 class="chat-md-h3">${formatInline(trimmed.replace(/^##\s+/, ''))}</h3>`);
        } else if (/^[-*]\s+/.test(trimmed)) {
            if (inOl) { out.push('</ol>'); inOl = false; }
            if (!inUl) { out.push('<ul class="chat-md-list">'); inUl = true; }
            out.push(`<li>${formatInline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
        } else if (/^\d+\.\s+/.test(trimmed)) {
            if (inUl) { out.push('</ul>'); inUl = false; }
            if (!inOl) { out.push('<ol class="chat-md-list">'); inOl = true; }
            out.push(`<li>${formatInline(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
        } else {
            closeLists();
            out.push(`<p class="chat-md-p">${formatInline(trimmed)}</p>`);
        }
    }
    closeLists();
    return out.join('');
}

function scrollChatToBottom() {
    const feed = document.getElementById('coach-chat-feed');
    if (feed) {
        feed.scrollTop = feed.scrollHeight;
    }
}

function renderCoachChat() {
    const feed = document.getElementById('coach-chat-feed');
    const sendBtn = document.getElementById('btn-coach-send');
    const clearBtn = document.getElementById('btn-coach-clear');
    const statusDot = document.getElementById('coach-status-text');
    if (!feed) return;

    // Sync study mode pills
    document.querySelectorAll('.coach-mode-pill').forEach((btn) => {
        const active = btn.dataset.mode === coachChatState.studyMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    if (sendBtn) sendBtn.disabled = coachChatState.isGenerating;
    if (clearBtn) clearBtn.disabled = coachChatState.messages.length === 0 && !coachChatState.isGenerating;
    if (statusDot) statusDot.textContent = coachChatState.isGenerating ? 'Thinking...' : 'Ready to help';

    if (coachChatState.messages.length === 0 && !coachChatState.isGenerating) {
        const userName = (appState && appState.profile && appState.profile.name) ? `, ${escapeHtml(appState.profile.name)}` : '';
        feed.innerHTML = `
            <div class="chat-welcome">
                <div class="chat-ai-avatar chat-welcome-avatar" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5l8 7 8-7v14"/></svg>
                </div>
                <h2 class="heading-heading">Hi${userName}, what are we studying today?</h2>
                <p class="text-secondary text-small mt-xs">Ask any concept, paste notes to summarize, or pick a prompt below. Active mode: <strong>${escapeHtml(coachChatState.studyMode)}</strong>.</p>
                <div class="chat-starter-grid">
                    ${COACH_STARTER_PROMPTS.map((p) => `
                        <button type="button" class="chat-starter-chip" data-starter="${escapeHtml(p)}">
                            <span>${escapeHtml(p)}</span>
                            <span class="chat-starter-arrow" aria-hidden="true">&rarr;</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        return;
    }

    const bubblesHtml = coachChatState.messages.map((msg, idx) => {
        if (msg.role === 'user') {
            return `
                <div class="chat-row chat-row-user">
                    <div class="chat-bubble chat-bubble-user">${escapeHtml(msg.content).replace(/\n/g, '<br>')}</div>
                </div>
            `;
        }
        if (msg.isError) {
            return `
                <div class="chat-row chat-row-ai">
                    <div class="chat-ai-avatar" aria-hidden="true">M</div>
                    <div class="chat-bubble chat-bubble-error">
                        <div class="text-small" style="font-weight:600;margin-bottom:4px;">Couldn't reach AI Coach</div>
                        <p class="text-small text-secondary">${escapeHtml(msg.content)}</p>
                        <div class="btn-group mt-sm">
                            <button type="button" class="btn btn-secondary btn-sm btn-coach-retry" data-retry-idx="${idx}">Retry</button>
                            <button type="button" class="btn btn-secondary btn-sm btn-coach-local-fallback" data-fallback-idx="${idx}">Use Local Study Guide</button>
                        </div>
                    </div>
                </div>
            `;
        }
        return `
            <div class="chat-row chat-row-ai">
                <div class="chat-ai-avatar" aria-hidden="true">M</div>
                <div class="chat-bubble chat-bubble-ai">
                    <div class="chat-markdown">${renderSafeMarkdown(msg.content)}</div>
                    <div class="chat-bubble-meta">Momentum AI &bull; Verify key exam facts with your teacher or textbook</div>
                </div>
            </div>
        `;
    }).join('');

    const typingHtml = coachChatState.isGenerating ? `
        <div class="chat-row chat-row-ai" aria-live="polite" aria-label="AI Coach is typing">
            <div class="chat-ai-avatar" aria-hidden="true">M</div>
            <div class="chat-bubble chat-bubble-ai chat-typing-bubble">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        </div>
    ` : '';

    feed.innerHTML = `<div class="chat-messages-stack">${bubblesHtml}${typingHtml}</div>`;
    scrollChatToBottom();
}

async function sendCoachMessage(rawPrompt) {
    const text = String(rawPrompt || '').trim();
    if (!text || coachChatState.isGenerating) return;

    // Capture prior conversation turns BEFORE appending the current user message
    const history = coachChatState.messages
        .filter((m) => !m.isError)
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

    coachChatState.messages.push({
        role: 'user',
        content: text,
        timestamp: new Date().toISOString()
    });
    coachChatState.isGenerating = true;
    coachChatState.lastFailedPrompt = null;
    saveCoachHistory();
    renderCoachChat();

    const learningLevel = (appState && appState.profile && appState.profile.learningLevel) || 'Intermediate';

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: text,
                mode: coachChatState.studyMode,
                learningLevel,
                history
            })
        });

        const rawText = await response.text();
        let data = null;
        try {
            data = rawText ? JSON.parse(rawText) : null;
        } catch (_) {
            data = null;
        }

        if (!response.ok || !data || !data.reply) {
            let errMsg = data && data.error ? data.error : '';
            if (!errMsg) {
                if (response.status === 404 || response.status === 501) {
                    errMsg = `HTTP ${response.status}: /api/chat is not running here. Deploy on Vercel or run "vercel dev" locally (plain static servers like python3 -m http.server cannot execute serverless functions).`;
                } else {
                    const snippet = rawText ? rawText.replace(/<[^>]+>/g, ' ').trim().slice(0, 180) : '';
                    errMsg = `HTTP ${response.status}${snippet ? `: ${snippet}` : ': Failed to get a valid JSON reply from /api/chat.'}`;
                }
            }
            throw new Error(errMsg);
        }

        coachChatState.messages.push({
            role: 'assistant',
            content: data.reply,
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        const message = offline
            ? 'You appear to be offline. Reconnect to use the live AI Coach, or use the offline Local Study Guide below.'
            : (err && err.message ? err.message : 'Unable to connect to /api/chat.');
        coachChatState.lastFailedPrompt = text;
        coachChatState.messages.push({
            role: 'assistant',
            content: message,
            isError: true,
            originalPrompt: text,
            timestamp: new Date().toISOString()
        });
    } finally {
        coachChatState.isGenerating = false;
        saveCoachHistory();
        renderCoachChat();
    }
}

function buildLocalMarkdownFallback(topic) {
    const level = (appState && appState.profile && appState.profile.learningLevel) || 'Intermediate';
    const mode = coachChatState.studyMode;
    return [
        `### Offline Study Guide: ${topic}`,
        `**Mode:** ${mode} | **Level:** ${level}`,
        '',
        `- **Core Idea:** Write a 1-sentence definition of **${topic}** in your own words.`,
        `- **Everyday Example:** Connect **${topic}** to a real situation or worked problem from your textbook.`,
        `- **3 Quick Check Questions:**`,
        `  1. What problem does **${topic}** solve?`,
        `  2. What happens if one part or condition changes?`,
        `  3. Can you teach **${topic}** out loud in 30 seconds without notes?`,
        `- **Mini Revision Plan:** 15 mins today, 5 mins tomorrow, and 5 mins this weekend.`
    ].join('\n');
}

function autoResizeTextarea(textarea) {
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(160, Math.max(44, textarea.scrollHeight))}px`;
}

function initCoachChat() {
    const feed = document.getElementById('coach-chat-feed');
    const form = document.getElementById('coach-chat-form');
    const input = document.getElementById('coach-chat-input');
    const clearBtn = document.getElementById('btn-coach-clear');
    if (!feed || !form || !input) return;

    loadCoachHistory();
    renderCoachChat();

    // Study mode selector pills
    document.querySelectorAll('.coach-mode-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
            coachChatState.studyMode = btn.dataset.mode || 'Explain Simply';
            saveCoachHistory();
            renderCoachChat();
        });
    });

    // Clear chat
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (coachChatState.messages.length === 0) return;
            coachChatState.messages = [];
            saveCoachHistory();
            renderCoachChat();
            if (typeof showToast === 'function') showToast('Chat cleared.', 'info');
        });
    }

    // Delegated clicks inside chat feed (starter chips, copy code, retry, local fallback)
    feed.addEventListener('click', (e) => {
        const starter = e.target.closest('.chat-starter-chip');
        if (starter) {
            sendCoachMessage(starter.dataset.starter || '');
            return;
        }

        const copyBtn = e.target.closest('.chat-copy-btn');
        if (copyBtn) {
            const codeEl = copyBtn.closest('.chat-code-block')?.querySelector('code');
            if (codeEl && navigator.clipboard) {
                navigator.clipboard.writeText(codeEl.textContent || '').then(() => {
                    copyBtn.textContent = 'Copied';
                    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
                });
            }
            return;
        }

        const retryBtn = e.target.closest('.btn-coach-retry');
        if (retryBtn) {
            const idx = Number(retryBtn.dataset.retryIdx);
            const errMsg = coachChatState.messages[idx];
            const prompt = (errMsg && errMsg.originalPrompt) || coachChatState.lastFailedPrompt;
            if (prompt) {
                coachChatState.messages.splice(idx, 1);
                // Remove duplicate trailing user message so sendCoachMessage doesn't duplicate it
                const last = coachChatState.messages[coachChatState.messages.length - 1];
                if (last && last.role === 'user' && last.content === prompt) {
                    coachChatState.messages.pop();
                }
                sendCoachMessage(prompt);
            }
            return;
        }

        const fallbackBtn = e.target.closest('.btn-coach-local-fallback');
        if (fallbackBtn) {
            const idx = Number(fallbackBtn.dataset.fallbackIdx);
            const errMsg = coachChatState.messages[idx];
            const prompt = (errMsg && errMsg.originalPrompt) || 'this topic';
            coachChatState.messages[idx] = {
                role: 'assistant',
                content: buildLocalMarkdownFallback(prompt),
                timestamp: new Date().toISOString()
            };
            saveCoachHistory();
            renderCoachChat();
        }
    });

    // Auto-expanding textarea & Enter-to-send (Shift+Enter for newline)
    input.addEventListener('input', () => autoResizeTextarea(input));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.dispatchEvent(new Event('submit', { cancelable: true }));
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text || coachChatState.isGenerating) return;
        input.value = '';
        autoResizeTextarea(input);
        sendCoachMessage(text);
    });
}

document.addEventListener('DOMContentLoaded', initCoachChat);
