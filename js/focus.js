/**
 * Momentum AI — Focus Arena Execution Module (Custom Timer, SVG Progress Ring & Atmospheres)
 * Preserves existing IDs, appState.focusSessions, studySessions logging, and XP progression.
 */

'use strict';

const FOCUS_TIMER_INTERVAL_MS = 1000;
const FOCUS_DEFAULT_DURATION_MINUTES = 25;
const FOCUS_PRESET_MINUTES = [15, 25, 45, 60];
const FOCUS_ATMOSPHERE_KEY = 'momentumAI_focus_atmosphere';
const FOCUS_RING_RADIUS = 108;
const FOCUS_RING_CIRCUMFERENCE = 2 * Math.PI * FOCUS_RING_RADIUS;

let activeFocusSession = null;
let focusTimerInterval = null;
let focusSelectedSeconds = FOCUS_DEFAULT_DURATION_MINUTES * 60;
let focusCustomOpen = false;
let focusInlineEditing = false;

function ensureFocusArray() {
    if (!Array.isArray(appState.focusSessions)) {
        appState.focusSessions = [];
    }
}

function getSavedAtmosphere() {
    try {
        const saved = localStorage.getItem(FOCUS_ATMOSPHERE_KEY);
        if (['clean', 'aurora', 'sunset', 'lofi'].includes(saved)) return saved;
    } catch (_) {}
    return 'aurora';
}

function applyFocusAtmosphere(mood) {
    const valid = ['clean', 'aurora', 'sunset', 'lofi'].includes(mood) ? mood : 'aurora';
    if (document.body) {
        document.body.setAttribute('data-atmosphere', valid);
    }
    try {
        localStorage.setItem(FOCUS_ATMOSPHERE_KEY, valid);
    } catch (_) {}
}

function formatClock(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDurationLabel(totalSeconds) {
    const safe = Math.max(1, Math.floor(Number(totalSeconds) || 60));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    if (s === 0) return `${m}-Min`;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function formatTargetSummary(session) {
    const sec = Number(session.targetSeconds) || ((Number(session.targetMinutes) || FOCUS_DEFAULT_DURATION_MINUTES) * 60);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s === 0 ? `${m} min` : `${m}:${String(s).padStart(2, '0')}`;
}

function isPresetSelected() {
    return (focusSelectedSeconds % 60 === 0) && FOCUS_PRESET_MINUTES.includes(focusSelectedSeconds / 60);
}

function setCustomDurationSeconds(totalSeconds) {
    const clamped = Math.max(10, Math.min(180 * 60, Math.floor(Number(totalSeconds) || 1500)));
    focusSelectedSeconds = clamped;
}

function parseClockInput(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    if (text.includes(':')) {
        const parts = text.split(':');
        const m = parseInt(parts[0], 10);
        const s = parseInt(parts[1], 10);
        if (Number.isNaN(m) || Number.isNaN(s) || m < 0 || s < 0 || s > 59) return null;
        const total = m * 60 + s;
        return total >= 10 ? Math.min(180 * 60, total) : null;
    }
    const mins = parseFloat(text);
    if (Number.isNaN(mins) || mins <= 0) return null;
    return Math.max(10, Math.min(180 * 60, Math.round(mins * 60)));
}

function getElapsedSeconds(session) {
    if (!session) return 0;
    const baseSec = Number(session.accumulatedSeconds) || 0;
    if (session.status === 'In Progress' && session.segmentStartedAt) {
        return baseSec + Math.max(0, Math.floor((Date.now() - session.segmentStartedAt) / 1000));
    }
    return baseSec;
}

function startFocus(taskId, targetSeconds = focusSelectedSeconds) {
    ensureFocusArray();
    const task = (appState.tasks || []).find(t => t.id === taskId);
    const title = task ? task.title : 'Free Focus Session';
    const cleanTargetSec = Math.max(10, Math.min(180 * 60, Math.floor(Number(targetSeconds) || (FOCUS_DEFAULT_DURATION_MINUTES * 60))));

    // Pause any other in-progress session first
    appState.focusSessions.forEach(s => {
        if (s.status === 'In Progress') pauseFocus(s.id, true);
    });

    const session = {
        id: generateId(),
        taskId: task ? task.id : null,
        taskTitle: title,
        startTime: Date.now(),
        segmentStartedAt: Date.now(),
        accumulatedSeconds: 0,
        endTime: null,
        elapsedMinutes: 0,
        targetSeconds: cleanTargetSec,
        targetMinutes: Number((cleanTargetSec / 60).toFixed(2)),
        status: 'In Progress',
        createdAt: new Date().toISOString()
    };

    appState.focusSessions.push(session);
    activeFocusSession = session;
    focusCustomOpen = false;
    focusInlineEditing = false;
    saveAppState();

    startFocusTick(session);
    renderFocusView();
    if (typeof showToast === 'function') {
        showToast(`Focus started: "${title}" (${formatTargetSummary(session)})`, 'info');
    }
}

function startFocusTick(session) {
    if (focusTimerInterval) clearInterval(focusTimerInterval);
    focusTimerInterval = setInterval(() => {
        const totalSec = getElapsedSeconds(session);
        session.elapsedMinutes = Math.floor(totalSec / 60);
        renderFocusTimerUI(session, totalSec);
    }, FOCUS_TIMER_INTERVAL_MS);
}

function pauseFocus(sessionId, silent = false) {
    ensureFocusArray();
    const session = appState.focusSessions.find(s => s.id === sessionId);
    if (!session) return;

    session.accumulatedSeconds = getElapsedSeconds(session);
    session.elapsedMinutes = Math.floor(session.accumulatedSeconds / 60);
    session.segmentStartedAt = null;
    session.status = 'Paused';
    saveAppState();

    if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
    }

    if (!silent) {
        renderFocusView();
        if (typeof showToast === 'function') showToast('Focus session paused.', 'info');
    }
}

function resumeFocus(sessionId) {
    ensureFocusArray();
    const session = appState.focusSessions.find(s => s.id === sessionId);
    if (!session) return;

    session.status = 'In Progress';
    session.segmentStartedAt = Date.now();
    activeFocusSession = session;
    saveAppState();

    startFocusTick(session);
    renderFocusView();
    if (typeof showToast === 'function') showToast('Focus session resumed.', 'info');
}

function completeFocus(sessionId) {
    ensureFocusArray();
    const session = appState.focusSessions.find(s => s.id === sessionId);
    if (!session) return;

    session.accumulatedSeconds = getElapsedSeconds(session);
    session.elapsedMinutes = Math.max(1, Math.round(session.accumulatedSeconds / 60));
    session.segmentStartedAt = null;
    session.endTime = Date.now();
    session.status = 'Completed';

    if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
    }

    if (session.taskId) {
        const task = (appState.tasks || []).find(t => t.id === session.taskId);
        if (task && task.status !== 'completed') {
            task.status = 'completed';
            task.updatedAt = new Date().toISOString();
        }
    }

    if (Array.isArray(appState.studySessions)) {
        appState.studySessions.push({
            id: generateId(),
            subjectId: null,
            chapter: session.taskTitle,
            chapterId: null,
            date: getTodayDateString(),
            startTime: new Date(session.startTime).toISOString(),
            endTime: new Date(session.endTime).toISOString(),
            duration: session.elapsedMinutes,
            questionsSolved: 0,
            accuracyPercent: null,
            notes: 'Logged via Focus Arena',
            createdAt: new Date().toISOString()
        });
    }

    saveAppState();
    renderFocusView();
    if (typeof renderTaskList === 'function') renderTaskList();
    if (typeof showToast === 'function') {
        showToast(`Focus complete! Logged ${session.elapsedMinutes} min (+35 XP)`, 'success');
    }
}

function skipFocus(sessionId) {
    ensureFocusArray();
    const session = appState.focusSessions.find(s => s.id === sessionId);
    if (!session) return;

    session.segmentStartedAt = null;
    session.status = 'Skipped';
    saveAppState();

    if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
    }

    renderFocusView();
    if (typeof showToast === 'function') showToast('Focus session skipped.', 'info');
}

function updateSvgRingOffset(elapsedSec, targetSec) {
    const ringEl = document.getElementById('focus-svg-progress');
    if (!ringEl) return;
    const ratio = targetSec > 0 ? Math.min(1, Math.max(0, elapsedSec / targetSec)) : 0;
    // Start full ring in standby (offset 0); while running, fill smoothly from 0% -> 100%
    const offset = FOCUS_RING_CIRCUMFERENCE * (1 - ratio);
    ringEl.style.strokeDashoffset = String(offset);
}

function renderFocusTimerUI(session, totalSec = null) {
    const timerEl = document.getElementById('focus-timer-display');
    const remainEl = document.getElementById('focus-remaining-display');
    const statusEl = document.getElementById('focus-status-display');
    const sec = totalSec !== null ? totalSec : getElapsedSeconds(session);
    const targetSec = Number(session.targetSeconds) || ((Number(session.targetMinutes) || FOCUS_DEFAULT_DURATION_MINUTES) * 60);
    const left = Math.max(0, targetSec - sec);

    if (timerEl) {
        timerEl.textContent = formatClock(left > 0 ? left : sec);
    }
    if (remainEl) {
        remainEl.textContent = left > 0 ? `${formatClock(sec)} elapsed` : 'Target reached!';
    }
    if (statusEl) {
        statusEl.textContent = session.status;
    }
    updateSvgRingOffset(sec, targetSec);
}

function renderFocusView() {
    const container = document.getElementById('view-focus');
    if (!container) return;

    ensureFocusArray();
    const currentMood = getSavedAtmosphere();
    applyFocusAtmosphere(currentMood);

    const sessions = appState.focusSessions;
    const activeSession = sessions.find(s => s.status === 'In Progress' || s.status === 'Paused');
    const plannedQuests = (appState.tasks || []).filter(t => t.status === 'planned');

    const isRunning = !!(activeSession && activeSession.status === 'In Progress');
    const totalSec = activeSession ? getElapsedSeconds(activeSession) : 0;
    const targetSec = activeSession
        ? (Number(activeSession.targetSeconds) || ((Number(activeSession.targetMinutes) || FOCUS_DEFAULT_DURATION_MINUTES) * 60))
        : focusSelectedSeconds;
    const remainingSec = activeSession ? Math.max(0, targetSec - totalSec) : focusSelectedSeconds;
    const initialDashOffset = activeSession
        ? FOCUS_RING_CIRCUMFERENCE * (1 - Math.min(1, totalSec / Math.max(1, targetSec)))
        : 0;

    const customMins = Math.floor(focusSelectedSeconds / 60);
    const customSecs = focusSelectedSeconds % 60;
    const customActive = focusCustomOpen || !isPresetSelected();
    const startLabel = `Start ${formatDurationLabel(focusSelectedSeconds)} Focus`;

    const statusBadgeClass = (st) => {
        if (st === 'Completed') return 'is-completed';
        if (st === 'Skipped') return 'is-skipped';
        if (st === 'Paused') return 'is-paused';
        return 'is-progress';
    };

    container.innerHTML = `
        <div class="panel-header section-spacing">
            <div>
                <h1 class="heading-display">Focus Arena</h1>
                <p class="text-secondary text-small mt-xs">Pick a quest or set any custom timer, and study calmly without distractions.</p>
            </div>
            <div class="btn-group" role="group" aria-label="Preset focus durations">
                ${FOCUS_PRESET_MINUTES.map(m => `
                    <button type="button" class="btn btn-sm ${(!customActive && focusSelectedSeconds === m * 60) ? 'btn-primary' : 'btn-secondary'} focus-preset-btn" data-mins="${m}">${m} min</button>
                `).join('')}
                <button type="button" id="btn-focus-custom-toggle" class="btn btn-sm ${customActive ? 'btn-primary' : 'btn-secondary'}" aria-expanded="${String(focusCustomOpen)}">Custom</button>
            </div>
        </div>

        <section class="card focus-arena-card section-spacing">
            <span class="card-caption">${activeSession ? escapeHtml(activeSession.taskTitle) : 'Ready for a Focus Session'}</span>

            ${(!activeSession && focusCustomOpen) ? `
                <div class="mt-md">
                    <form id="focus-custom-form" class="focus-custom-bar">
                        <button type="button" id="btn-custom-minus-5" class="btn btn-secondary btn-sm" title="Subtract 5 minutes">-5m</button>
                        <div class="focus-custom-field">
                            <label for="focus-custom-min" class="sr-only">Minutes</label>
                            <input id="focus-custom-min" type="number" class="focus-custom-input" min="0" max="180" value="${customMins}">
                            <span class="focus-custom-unit">min</span>
                        </div>
                        <span class="focus-custom-colon" aria-hidden="true">:</span>
                        <div class="focus-custom-field">
                            <label for="focus-custom-sec" class="sr-only">Seconds</label>
                            <input id="focus-custom-sec" type="number" class="focus-custom-input" min="0" max="59" value="${customSecs}">
                            <span class="focus-custom-unit">sec</span>
                        </div>
                        <button type="button" id="btn-custom-plus-5" class="btn btn-secondary btn-sm" title="Add 5 minutes">+5m</button>
                        <button type="submit" class="btn btn-primary btn-sm">Apply</button>
                    </form>
                </div>
            ` : ''}

            <div class="focus-ring-wrapper ${isRunning ? 'is-running' : ''}">
                <svg class="focus-ring-svg" viewBox="0 0 244 244" aria-hidden="true">
                    <defs>
                        <linearGradient id="focusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#2563eb"/>
                            <stop offset="55%" stop-color="#6366f1"/>
                            <stop offset="100%" stop-color="#06b6d4"/>
                        </linearGradient>
                    </defs>
                    <circle class="focus-ring-track" cx="122" cy="122" r="${FOCUS_RING_RADIUS}"></circle>
                    <circle id="focus-svg-progress" class="focus-ring-progress" cx="122" cy="122" r="${FOCUS_RING_RADIUS}"
                        stroke-dasharray="${FOCUS_RING_CIRCUMFERENCE}"
                        stroke-dashoffset="${initialDashOffset}"></circle>
                </svg>

                <div class="focus-ring-center">
                    ${(!activeSession && focusInlineEditing) ? `
                        <label for="focus-inline-input" class="sr-only">Enter custom time (MM:SS or minutes)</label>
                        <input id="focus-inline-input" type="text" class="focus-inline-clock-input" value="${formatClock(focusSelectedSeconds)}" placeholder="25:00" aria-label="Custom focus duration">
                        <span class="text-caption text-muted">Press Enter to set</span>
                    ` : `
                        <button type="button" id="btn-focus-clock-edit" class="focus-timer-display-btn ${!activeSession ? 'is-editable' : ''}" ${activeSession ? 'disabled' : ''} title="${!activeSession ? 'Click to type a custom duration' : ''}">
                            <span id="focus-timer-display" class="focus-timer-value">${formatClock(activeSession ? (remainingSec > 0 ? remainingSec : totalSec) : focusSelectedSeconds)}</span>
                            ${!activeSession ? `<span class="focus-timer-edit-hint" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg></span>` : ''}
                        </button>
                        <span id="focus-remaining-display" class="text-caption text-muted">${activeSession ? `${formatClock(totalSec)} elapsed` : 'Click time to customize'}</span>
                    `}
                    <span id="focus-status-display" class="nav-tag mt-xs">${activeSession ? escapeHtml(activeSession.status) : 'Standby'}</span>
                </div>
            </div>

            <div class="btn-group" style="justify-content:center;">
                ${activeSession ? `
                    ${activeSession.status === 'In Progress'
                        ? `<button type="button" class="btn btn-secondary focus-action-btn" data-action="pause" data-id="${escapeHtml(activeSession.id)}">Pause</button>`
                        : `<button type="button" class="btn btn-primary focus-action-btn" data-action="resume" data-id="${escapeHtml(activeSession.id)}">Resume</button>`
                    }
                    <button type="button" class="btn btn-success focus-action-btn" data-action="complete" data-id="${escapeHtml(activeSession.id)}">Complete (+35 XP)</button>
                    <button type="button" class="btn btn-danger focus-action-btn" data-action="skip" data-id="${escapeHtml(activeSession.id)}">Skip</button>
                ` : `
                    <button type="button" id="btn-start-free-focus" class="btn btn-primary btn-lg">${escapeHtml(startLabel)}</button>
                `}
            </div>

            <div class="focus-atmosphere-bar" role="group" aria-label="Focus Atmosphere">
                <span class="focus-atmosphere-label">Atmosphere:</span>
                ${[
                    { id: 'clean', label: 'Clean' },
                    { id: 'aurora', label: 'Aurora' },
                    { id: 'sunset', label: 'Sunset' },
                    { id: 'lofi', label: 'Lo-Fi Dark' }
                ].map(m => `
                    <button type="button" class="focus-mood-pill ${currentMood === m.id ? 'active' : ''}" data-mood="${m.id}">${m.label}</button>
                `).join('')}
            </div>
        </section>

        <section class="card section-spacing">
            <div class="flex-header mb-md">
                <div>
                    <h2 class="heading-subheading">Focus on a Quest</h2>
                    <p class="text-secondary text-small">Start a timed session linked directly to one of your planned quests.</p>
                </div>
                <a href="quests.html" class="btn btn-secondary btn-sm">Manage Quests</a>
            </div>
            ${plannedQuests.length === 0 ? `
                <div class="focus-empty-quest-box">
                    <div class="focus-empty-illustration" aria-hidden="true">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                    </div>
                    <div class="empty-title">No planned quests waiting</div>
                    <p class="empty-description">Start a Free Focus Session above, or add a study quest to link your timer.</p>
                    <a href="quests.html" class="btn btn-primary btn-sm">Add a Quest</a>
                </div>
            ` : plannedQuests.slice(0, 6).map(t => `
                <div class="dash-task-row">
                    <div>
                        <div class="dash-task-title">${escapeHtml(t.title)}</div>
                        <div class="text-caption text-muted">${escapeHtml(t.category || 'Study')} &bull; ${escapeHtml(t.date)}</div>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm start-quest-focus-btn" data-task-id="${escapeHtml(t.id)}">Focus (${escapeHtml(formatDurationLabel(focusSelectedSeconds))})</button>
                </div>
            `).join('')}
        </section>

        <section class="card">
            <h2 class="heading-subheading mb-md">Recent Focus History</h2>
            ${sessions.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-title">No focus sessions recorded yet</div>
                    <p class="empty-description">Your completed focus blocks will appear here and count toward My Progress.</p>
                </div>
            ` : sessions.slice().reverse().slice(0, 10).map(s => `
                <div class="focus-session-card">
                    <div>
                        <div style="font-weight:600;">${escapeHtml(s.taskTitle)}</div>
                        <div class="text-caption text-muted text-mono">${s.elapsedMinutes || 0} min logged &bull; Target ${escapeHtml(formatTargetSummary(s))}</div>
                    </div>
                    <span class="focus-status-pill ${statusBadgeClass(s.status)}">${escapeHtml(s.status)}</span>
                </div>
            `).join('')}
        </section>
    `;

    // Preset duration pills
    container.querySelectorAll('.focus-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            focusSelectedSeconds = (Number(btn.dataset.mins) || 25) * 60;
            focusCustomOpen = false;
            focusInlineEditing = false;
            renderFocusView();
        });
    });

    // Custom toggle button
    document.getElementById('btn-focus-custom-toggle')?.addEventListener('click', () => {
        if (activeSession) {
            if (typeof showToast === 'function') showToast('Pause or finish your active session to change duration.', 'info');
            return;
        }
        focusCustomOpen = !focusCustomOpen;
        focusInlineEditing = false;
        renderFocusView();
        if (focusCustomOpen) document.getElementById('focus-custom-min')?.focus();
    });

    // Custom duration bar controls
    const customForm = document.getElementById('focus-custom-form');
    if (customForm) {
        const minEl = document.getElementById('focus-custom-min');
        const secEl = document.getElementById('focus-custom-sec');

        const applyFromInputs = (closeBar = false) => {
            const m = Math.max(0, Math.min(180, parseInt(minEl?.value || '0', 10) || 0));
            const s = Math.max(0, Math.min(59, parseInt(secEl?.value || '0', 10) || 0));
            const total = m * 60 + s;
            if (total < 10) {
                if (typeof showToast === 'function') showToast('Please set at least 10 seconds.', 'warning');
                return;
            }
            setCustomDurationSeconds(total);
            if (closeBar) focusCustomOpen = false;
            renderFocusView();
        };

        document.getElementById('btn-custom-minus-5')?.addEventListener('click', () => {
            setCustomDurationSeconds(focusSelectedSeconds - 300);
            renderFocusView();
        });

        document.getElementById('btn-custom-plus-5')?.addEventListener('click', () => {
            setCustomDurationSeconds(focusSelectedSeconds + 300);
            renderFocusView();
        });

        customForm.addEventListener('submit', e => {
            e.preventDefault();
            applyFromInputs(true);
        });
    }

    // Click-to-edit clock in Standby mode
    document.getElementById('btn-focus-clock-edit')?.addEventListener('click', () => {
        if (activeSession) return;
        focusInlineEditing = true;
        renderFocusView();
        const inp = document.getElementById('focus-inline-input');
        if (inp) {
            inp.focus();
            inp.select();
        }
    });

    const inlineInput = document.getElementById('focus-inline-input');
    if (inlineInput) {
        const commitInline = () => {
            const parsed = parseClockInput(inlineInput.value);
            if (parsed !== null) {
                setCustomDurationSeconds(parsed);
            } else if (typeof showToast === 'function') {
                showToast('Use MM:SS (e.g. 12:30) or minutes (e.g. 37).', 'warning');
            }
            focusInlineEditing = false;
            renderFocusView();
        };
        inlineInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                commitInline();
            } else if (e.key === 'Escape') {
                focusInlineEditing = false;
                renderFocusView();
            }
        });
        inlineInput.addEventListener('blur', commitInline);
    }

    // Start / Quest / Session Actions
    document.getElementById('btn-start-free-focus')?.addEventListener('click', () => {
        startFocus(null, focusSelectedSeconds);
    });

    container.querySelectorAll('.start-quest-focus-btn').forEach(btn => {
        btn.addEventListener('click', () => startFocus(btn.dataset.taskId, focusSelectedSeconds));
    });

    container.querySelectorAll('.focus-action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const id = btn.dataset.id;
            if (action === 'pause') pauseFocus(id);
            if (action === 'resume') resumeFocus(id);
            if (action === 'complete') completeFocus(id);
            if (action === 'skip') skipFocus(id);
        });
    });

    // Atmosphere Switcher
    container.querySelectorAll('.focus-mood-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            applyFocusAtmosphere(btn.dataset.mood);
            renderFocusView();
        });
    });

    if (activeSession && activeSession.status === 'In Progress') {
        startFocusTick(activeSession);
    }
}

function initFocusModule() {
    ensureFocusArray();
    applyFocusAtmosphere(getSavedAtmosphere());
    const inProgress = appState.focusSessions.find(s => s.status === 'In Progress');
    if (inProgress) {
        activeFocusSession = inProgress;
    }
}
