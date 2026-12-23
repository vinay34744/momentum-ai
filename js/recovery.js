/**
 * Momentum AI — Recovery Intelligence Module (Upgraded & Schema v1.2.0 Compatible)
 * Recalculates realistic capacity after missed or unfinished quests — zero guilt, zero shame.
 */

'use strict';

const RECOVERY_BUFFER_MINUTES = 15;
const RECOVERY_MAX_PROPOSALS = 5;

function identifyUnfinishedTasks() {
    const today = getTodayDateString();
    return (appState.tasks || []).filter(t =>
        t.status === 'missed' || (t.status === 'planned' && t.date && t.date <= today)
    );
}

function determineAvailableTime() {
    const academic = appState.academicProfile || {};
    const targetHours = Number(academic.dailyStudyTargetHours) || 3;
    return Math.round(targetHours * 60);
}

function recalculateRemainingCapacity(availableMinutes) {
    const today = getTodayDateString();
    const focusMins = (appState.focusSessions || [])
        .filter(s => s.createdAt && s.createdAt.startsWith(today))
        .reduce((sum, s) => sum + (Number(s.elapsedMinutes) || 0), 0);
    const studyMins = (appState.studySessions || [])
        .filter(s => (s.date || '').startsWith(today))
        .reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
    const used = Math.max(focusMins, studyMins);
    return Math.max(0, availableMinutes - used - RECOVERY_BUFFER_MINUTES);
}

function reprioritizeTasks(tasks) {
    const priMap = { high: 3, medium: 2, low: 1 };
    return tasks.slice().sort((a, b) => {
        const pA = priMap[String(a.priority || 'medium').toLowerCase()] || 2;
        const pB = priMap[String(b.priority || 'medium').toLowerCase()] || 2;
        if (pA !== pB) return pB - pA;
        return String(a.date || '').localeCompare(String(b.date || ''));
    });
}

function proposeRevisedSchedule(tasks, remainingMinutes) {
    const proposals = [];
    let accumulated = 0;
    for (const task of tasks) {
        const est = Number(task.estimatedDuration) || 45;
        if (accumulated + est <= remainingMinutes || proposals.length === 0) {
            proposals.push({
                id: generateId(),
                taskId: task.id,
                taskTitle: task.title,
                originalDate: task.date,
                estimatedMinutes: est,
                proposedStart: accumulated,
                proposedEnd: accumulated + est,
                reason: task.status === 'missed'
                    ? 'Previously missed — re-queued gently into your remaining realistic window.'
                    : 'Still pending — fits cleanly within today’s remaining capacity.',
                status: 'Proposed',
                approved: false
            });
            accumulated += est;
        }
        if (proposals.length >= RECOVERY_MAX_PROPOSALS) break;
    }
    return proposals;
}

function applyApprovedRecovery(taskId, proposalId) {
    const proposal = (appState.recoveryPlans || []).find(p => p.id === proposalId);
    const task = (appState.tasks || []).find(t => t.id === taskId);
    if (task) {
        task.date = getTodayDateString();
        task.status = 'planned';
        task.updatedAt = new Date().toISOString();
    }
    if (proposal) {
        proposal.approved = true;
        proposal.status = 'Approved';
    }
    saveAppState();
    renderRecoveryView();
    if (typeof showToast === 'function') {
        showToast(`Rescheduled "${task ? task.title : 'quest'}" into today’s realistic plan.`, 'success');
    }
}

function rejectRecoveryProposal(taskId, proposalId) {
    const proposal = (appState.recoveryPlans || []).find(p => p.id === proposalId);
    if (proposal) {
        proposal.approved = false;
        proposal.status = 'Deferred';
    }
    const task = (appState.tasks || []).find(t => t.id === taskId);
    if (task) {
        task.date = getTomorrowStr();
        task.status = 'planned';
        task.updatedAt = new Date().toISOString();
    }
    saveAppState();
    renderRecoveryView();
    if (typeof showToast === 'function') {
        showToast(`Moved "${task ? task.title : 'quest'}" gently to tomorrow.`, 'info');
    }
}

function renderRecoveryView() {
    const container = document.getElementById('view-recovery');
    if (!container) return;

    const unfinished = identifyUnfinishedTasks();
    const available = determineAvailableTime();
    const remaining = recalculateRemainingCapacity(available);
    const reprioritized = reprioritizeTasks(unfinished);
    const proposals = proposeRevisedSchedule(reprioritized, remaining);

    appState.recoveryPlans = proposals;
    saveAppState();

    container.innerHTML = `
        <div class="panel-header section-spacing">
            <div>
                <h1 class="heading-display">Recovery Hub</h1>
                <p class="text-secondary body-text mt-xs">A missed quest is just data, never a failure. Recalculate your day calmly.</p>
            </div>
            <a href="quests.html" class="btn btn-secondary btn-sm">View All Quests</a>
        </div>

        <section class="grid grid-3 gap-md section-spacing">
            <article class="card">
                <div class="card-caption">Unfinished Quests</div>
                <div class="card-value">${unfinished.length}</div>
                <div class="card-subtext">Pending or missed items</div>
            </article>
            <article class="card">
                <div class="card-caption">Daily Study Capacity</div>
                <div class="card-value">${available} min</div>
                <div class="card-subtext">From your academic profile</div>
            </article>
            <article class="card">
                <div class="card-caption">Remaining Realistic Window</div>
                <div class="card-value">${remaining} min</div>
                <div class="card-subtext">Includes ${RECOVERY_BUFFER_MINUTES}m recovery buffer</div>
            </article>
        </section>

        <section class="card">
            <h2 class="heading-subheading mb-xs">Recommended Recovery Plan</h2>
            <p class="text-secondary text-small mb-md">Approve what fits today, or defer extras to tomorrow with one click.</p>
            <div id="recovery-approval-panel">
                ${proposals.length === 0 ? `
                    <div class="empty-state">
                        <div class="empty-title">All caught up!</div>
                        <p class="empty-description">No unfinished or missed quests need recovery right now. Keep your steady pace.</p>
                        <a href="index.html" class="btn btn-primary btn-sm">Back to Today</a>
                    </div>
                ` : proposals.map(p => `
                    <div class="recovery-proposal-card">
                        <div style="flex:1;">
                            <div style="font-weight:700;">${escapeHtml(p.taskTitle)}</div>
                            <div class="text-caption text-secondary mt-xs">${escapeHtml(p.reason)}</div>
                            <div class="text-caption text-muted text-mono mt-xs">Est. ${p.estimatedMinutes} min &bull; Slot +${p.proposedStart}–${p.proposedEnd}m</div>
                        </div>
                        <div class="btn-group">
                            <button type="button" class="btn btn-success btn-sm approval-btn" data-task-id="${escapeHtml(p.taskId)}" data-proposal-id="${escapeHtml(p.id)}">✓ Fit Today</button>
                            <button type="button" class="btn btn-secondary btn-sm reject-btn" data-task-id="${escapeHtml(p.taskId)}" data-proposal-id="${escapeHtml(p.id)}">Move to Tomorrow</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;

    container.querySelectorAll('.approval-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            applyApprovedRecovery(btn.getAttribute('data-task-id'), btn.getAttribute('data-proposal-id'));
        });
    });

    container.querySelectorAll('.reject-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            rejectRecoveryProposal(btn.getAttribute('data-task-id'), btn.getAttribute('data-proposal-id'));
        });
    });
}

function initRecoveryModule() {
    if (!Array.isArray(appState.recoveryPlans)) {
        appState.recoveryPlans = [];
    }
}
