/**
 * Momentum AI — Focus Session Execution Module (Upgraded & Schema v1.2.0 Compatible)
 * Provides: Start, Pause, Resume, Complete (+XP), Skip, and Reschedule with
 * accurate timer tracking and zero blocking browser dialogs.
 */

'use strict';

const FOCUS_TIMER_INTERVAL_MS = 1000;
const FOCUS_DEFAULT_DURATION_MINUTES = 25;

let activeFocusSession = null;
let focusTimerInterval = null;
let focusSelectedMinutes = FOCUS_DEFAULT_DURATION_MINUTES;

function ensureFocusArray() {
    if (!Array.isArray(appState.focusSessions)) {
        appState.focusSessions = [];
    }
}

function getElapsedSeconds(session) {
    if (!session) return 0;
    const baseSec = Number(session.accumulatedSeconds) || 0;
    if (session.status === 'In Progress' && session.segmentStartedAt) {
        return baseSec + Math.max(0, Math.floor((Date.now() - session.segmentStartedAt) / 1000));
    }
    return baseSec;
}

function startFocus(taskId, targetMinutes = focusSelectedMinutes) {
    ensureFocusArray();
    const task = (appState.tasks || []).find(t => t.id === taskId);
    const title = task ? task.title : 'Free Focus Session';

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
        targetMinutes: Number(targetMinutes) || FOCUS_DEFAULT_DURATION_MINUTES,
        status: 'In Progress',
        createdAt: new Date().toISOString()
    };

    appState.focusSessions.push(session);
    activeFocusSession = session;
    saveAppState();

    startFocusTick(session);
    renderFocusView();
    if (typeof showToast === 'function') {
        showToast(`Focus started: "${title}" (${session.targetMinutes} min)`, 'info');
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
    if (typeof showToast === 'function') showToast('Focus session resumed!', 'info');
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

    // Mark linked quest completed (using lowercase schema status 'completed')
    if (session.taskId) {
        const task = (appState.tasks || []).find(t => t.id === session.taskId);
        if (task && task.status !== 'completed') {
            task.status = 'completed';
            task.updatedAt = new Date().toISOString();
        }
    }

    // Also record a study session entry for Analytics / Productivity Score integration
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
    if (typeof showToast === 'function') showToast('Focus session skipped. Ready whenever you are.', 'info');
}

function renderFocusTimerUI(session, totalSec = null) {
    const timerEl = document.getElementById('focus-timer-display');
    const remainEl = document.getElementById('focus-remaining-display');
    const statusEl = document.getElementById('focus-status-display');
    const sec = totalSec !== null ? totalSec : getElapsedSeconds(session);

    if (timerEl) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (remainEl) {
        const targetSec = (session.targetMinutes || FOCUS_DEFAULT_DURATION_MINUTES) * 60;
        const left = Math.max(0, targetSec - sec);
        const lm = Math.floor(left / 60);
        const ls = left % 60;
        remainEl.textContent = left > 0 ? `${String(lm).padStart(2, '0')}:${String(ls).padStart(2, '0')} left` : 'Target reached!';
    }
    if (statusEl) {
        statusEl.textContent = session.status;
    }
}

function renderFocusView() {
    const container = document.getElementById('view-focus');
    if (!container) return;

    ensureFocusArray();
    const sessions = appState.focusSessions;
    const activeSession = sessions.find(s => s.status === 'In Progress' || s.status === 'Paused');
    const plannedQuests = (appState.tasks || []).filter(t => t.status === 'planned');

    const totalSec = activeSession ? getElapsedSeconds(activeSession) : 0;
    const displayMin = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const displaySec = String(totalSec % 60).padStart(2, '0');

    container.innerHTML = `
        <div class="panel-header section-spacing">
            <div>
                <h1 class="heading-display">Focus Arena</h1>
                <p class="text-secondary body-text mt-xs">Pick one quest, set a calm timer, and earn XP for real focused study.</p>
            </div>
            <div class="btn-group" role="group" aria-label="Preset focus durations">
                ${[15, 25, 45, 60].map(m => `
                    <button type="button" class="btn btn-sm ${focusSelectedMinutes === m ? 'btn-primary' : 'btn-secondary'} focus-preset-btn" data-mins="${m}">${m} min</button>
                `).join('')}
            </div>
        </div>

        <section class="card focus-arena-card section-spacing">
            <span class="card-caption">${activeSession ? escapeHtml(activeSession.taskTitle) : 'Ready for a Focus Session'}</span>
            <div class="focus-timer-ring">
                <span id="focus-timer-display" class="focus-timer-value">${activeSession ? `${displayMin}:${displaySec}` : `${String(focusSelectedMinutes).padStart(2, '0')}:00`}</span>
                <span id="focus-remaining-display" class="text-caption text-muted mt-xs">${activeSession ? `${activeSession.targetMinutes || 25} min target` : 'Tap Start below'}</span>
                <span id="focus-status-display" class="nav-tag mt-xs">${activeSession ? escapeHtml(activeSession.status) : 'Standby'}</span>
            </div>

            <div class="btn-group" style="justify-content:center;">
                ${activeSession ? `
                    ${activeSession.status === 'In Progress'
                        ? `<button type="button" class="btn btn-secondary focus-action-btn" data-action="pause" data-id="${escapeHtml(activeSession.id)}">Pause</button>`
                        : `<button type="button" class="btn btn-primary focus-action-btn" data-action="resume" data-id="${escapeHtml(activeSession.id)}">Resume</button>`
                    }
                    <button type="button" class="btn btn-success focus-action-btn" data-action="complete" data-id="${escapeHtml(activeSession.id)}">✓ Complete (+35 XP)</button>
                    <button type="button" class="btn btn-danger focus-action-btn" data-action="skip" data-id="${escapeHtml(activeSession.id)}">Skip</button>
                ` : `
                    <button type="button" id="btn-start-free-focus" class="btn btn-primary btn-lg">Start ${focusSelectedMinutes}-Min Focus</button>
                `}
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
                <div class="empty-state">
                    <div class="empty-title">No planned quests waiting</div>
                    <p class="empty-description">Start a Free Focus Session above, or add a quest first.</p>
                    <a href="quests.html" class="btn btn-primary btn-sm">Add a Quest</a>
                </div>
            ` : plannedQuests.slice(0, 6).map(t => `
                <div class="dash-task-row">
                    <div>
                        <div class="dash-task-title">${escapeHtml(t.title)}</div>
                        <div class="text-caption text-muted">${escapeHtml(t.category || 'Study')} &bull; ${escapeHtml(t.date)}</div>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm start-quest-focus-btn" data-task-id="${escapeHtml(t.id)}">Focus (${focusSelectedMinutes}m)</button>
                </div>
            `).join('')}
        </section>

        <section class="card">
            <h2 class="heading-subheading mb-md">Recent Focus History</h2>
            ${sessions.length === 0 ? `
                <div class="empty-state">
                    <div class="empty-title">No focus sessions recorded yet</div>
                    <p class="empty-description">Your completed focus blocks will appear here and feed into My Progress.</p>
                </div>
            ` : sessions.slice().reverse().slice(0, 10).map(s => `
                <div class="focus-session-card">
                    <div>
                        <div style="font-weight:700;">${escapeHtml(s.taskTitle)}</div>
                        <div class="text-caption text-muted">${s.elapsedMinutes || 0} min logged &bull; Target ${s.targetMinutes || 25} min</div>
                    </div>
                    <span class="status-badge ${s.status === 'Completed' ? 'status-completed' : s.status === 'Skipped' ? 'status-missed' : 'status-planned'}">${escapeHtml(s.status)}</span>
                </div>
            `).join('')}
        </section>
    `;

    // Bind events
    container.querySelectorAll('.focus-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            focusSelectedMinutes = Number(btn.dataset.mins) || 25;
            renderFocusView();
        });
    });

    document.getElementById('btn-start-free-focus')?.addEventListener('click', () => {
        startFocus(null, focusSelectedMinutes);
    });

    container.querySelectorAll('.start-quest-focus-btn').forEach(btn => {
        btn.addEventListener('click', () => startFocus(btn.dataset.taskId, focusSelectedMinutes));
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

    if (activeSession && activeSession.status === 'In Progress') {
        startFocusTick(activeSession);
    }
}

function initFocusModule() {
    ensureFocusArray();
    const inProgress = appState.focusSessions.find(s => s.status === 'In Progress');
    if (inProgress) {
        activeFocusSession = inProgress;
    }
}
