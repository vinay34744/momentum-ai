/**
 * Momentum AI — Shared Multi-Page Navigation, Clean Vector Icons,
 * Global Search, Achievements Page & Profile Page Controller
 */

'use strict';

const SVG_ICONS = {
    home: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m9 12 2 2 4-4"/></svg>',
    timer: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>',
    book: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    help: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/></svg>',
    award: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    chart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/></svg>',
    refresh: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
    heart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    bell: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    user: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>',
    settings: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    gauge: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
};

const NAV_ITEMS = [
    { href: 'index.html',        id: 'dashboard',    icon: 'home',     label: 'Today',        group: 'Daily',    beginner: true },
    { href: 'quests.html',       id: 'quests',       icon: 'check',    label: 'My Quests',    group: 'Daily',    beginner: true },
    { href: 'focus.html',        id: 'focus',        icon: 'timer',    label: 'Focus Arena',  group: 'Daily',    beginner: true },
    { href: 'timetable.html',    id: 'timetable',    icon: 'book',     label: 'My Classes',   group: 'Study',    beginner: true },
    { href: 'coach.html',        id: 'coach',        icon: 'help',     label: 'Study Help',   group: 'Study',    beginner: true },
    { href: 'achievements.html', id: 'achievements', icon: 'award',    label: 'Badges & XP',  group: 'Progress', beginner: true },
    { href: 'progress.html',     id: 'progress',     icon: 'chart',    label: 'My Progress',  group: 'Progress', beginner: false },
    { href: 'recovery.html',     id: 'recovery',     icon: 'refresh',  label: 'Recovery',     group: 'Progress', beginner: false },
    { href: 'wellness.html',     id: 'wellness',     icon: 'heart',    label: 'Wellness',     group: 'Routines', beginner: false },
    { href: 'reminders.html',    id: 'reminders',    icon: 'bell',     label: 'Reminders',    group: 'Routines', beginner: false },
    { href: 'profile.html',      id: 'profile',      icon: 'user',     label: 'My Profile',   group: 'Account',  beginner: true },
    { href: 'settings.html',     id: 'settings',     icon: 'settings', label: 'Settings',     group: 'Account',  beginner: false }
];

const MOBILE_NAV_ITEMS = [
    { href: 'index.html',     id: 'dashboard', icon: 'home',  label: 'Today' },
    { href: 'quests.html',    id: 'quests',    icon: 'check', label: 'Quests' },
    { href: 'focus.html',     id: 'focus',     icon: 'timer', label: 'Focus' },
    { href: 'timetable.html', id: 'timetable', icon: 'book',  label: 'Classes' },
    { href: 'coach.html',     id: 'coach',     icon: 'help',  label: 'Help' }
];

function getCurrentPageId() {
    const bodyPage = document.body && document.body.getAttribute('data-page');
    if (bodyPage) return bodyPage;
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const match = NAV_ITEMS.find(item => item.href === file);
    return match ? match.id : 'dashboard';
}

function updateHeaderHud() {
    const plannedToday = (appState.tasks || []).filter(t => t.date === getTodayDateString() && t.status === 'planned').length;
    const questBadge = document.getElementById('nav-count-quests');
    if (questBadge) {
        questBadge.textContent = String(plannedToday);
        questBadge.classList.toggle('hidden', plannedToday === 0);
    }

    const activeRem = (appState.reminders || []).filter(r => r.enabled && !r.handled).length;
    const remBadge = document.getElementById('nav-count-reminders');
    if (remBadge) {
        remBadge.textContent = String(activeRem);
        remBadge.classList.toggle('hidden', activeRem === 0);
    }
}

function initGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const resultsBox = document.getElementById('global-search-results');
    if (!input || !resultsBox) return;

    const runSearch = () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
            resultsBox.classList.add('hidden');
            resultsBox.innerHTML = '';
            return;
        }
        const matches = [];
        NAV_ITEMS.forEach(item => {
            if (item.label.toLowerCase().includes(q)) {
                matches.push({ title: item.label, kind: 'Page', href: item.href });
            }
        });
        (appState.tasks || []).forEach(t => {
            if ((t.title || '').toLowerCase().includes(q)) {
                matches.push({ title: t.title, kind: `Task`, href: 'quests.html' });
            }
        });
        ((appState.timetable && appState.timetable.entries) || []).forEach(c => {
            if ((c.title || '').toLowerCase().includes(q)) {
                matches.push({ title: `${c.title} (${c.day})`, kind: 'Class', href: 'timetable.html' });
            }
        });
        (appState.subjects || []).forEach(s => {
            if ((s.name || '').toLowerCase().includes(q)) {
                matches.push({ title: s.name, kind: 'Subject', href: 'timetable.html#subjects' });
            }
        });

        if (matches.length === 0) {
            resultsBox.innerHTML = `<div class="text-caption text-muted" style="padding:var(--space-2) var(--space-3);">No results for "${escapeHtml(q)}"</div>`;
        } else {
            resultsBox.innerHTML = matches.slice(0, 8).map(m => `
                <a class="search-result-item" href="${escapeHtml(m.href)}">
                    <span>${escapeHtml(m.title)}</span>
                    <span class="nav-tag">${escapeHtml(m.kind)}</span>
                </a>
            `).join('');
        }
        resultsBox.classList.remove('hidden');
    };

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', runSearch);
    document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            input.focus();
            input.select();
        }
    });
    document.addEventListener('click', e => {
        if (!input.contains(e.target) && !resultsBox.contains(e.target)) {
            resultsBox.classList.add('hidden');
        }
    });
}

function initSharedNavigation() {
    const activePage = getCurrentPageId();
    const headerSlot = document.getElementById('shared-header-slot');
    const sidebarSlot = document.getElementById('shared-sidebar-slot');
    const bottomNavSlot = document.getElementById('shared-bottom-nav-slot');

    const currentTheme = (appState.settings && appState.settings.theme) || 'light';
    const currentLevel = (appState.profile && appState.profile.learningLevel) || 'Intermediate';

    if (headerSlot) {
        headerSlot.innerHTML = `
            <header class="app-header">
                <div class="header-container">
                    <div class="brand">
                        <button type="button" id="btn-mobile-menu" class="mobile-menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false">${SVG_ICONS.menu}</button>
                        <a href="index.html" class="brand-title-link header-brand-mobile" id="brand-link">
                            <span class="brand-logo-mark" aria-hidden="true">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5l8 7 8-7v14"/></svg>
                            </span>
                            <span class="brand-text-group">
                                <span class="brand-title">Momentum AI</span>
                                <span class="brand-tagline">Student Companion</span>
                            </span>
                        </a>
                    </div>

                    <div class="header-search-wrap">
                        <span class="header-search-icon" aria-hidden="true">${SVG_ICONS.search}</span>
                        <label for="global-search-input" class="sr-only">Search tasks, classes, and subjects</label>
                        <input id="global-search-input" class="header-search-input" type="search" placeholder="Search tasks, classes, subjects..." autocomplete="off">
                        <kbd class="header-search-kbd" aria-hidden="true">⌘K</kbd>
                        <div id="global-search-results" class="header-search-results hidden" role="listbox"></div>
                    </div>

                    <div class="header-actions">
                        <div class="header-control-group" title="Choose your interface and study difficulty level">
                            <span class="header-control-icon" aria-hidden="true">${SVG_ICONS.gauge}</span>
                            <label for="header-level-select" class="header-control-label">Level</label>
                            <select id="header-level-select" class="level-select-pill" aria-label="Difficulty and Learning Level">
                                <option value="Beginner" ${currentLevel === 'Beginner' ? 'selected' : ''}>Beginner</option>
                                <option value="Intermediate" ${currentLevel === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                                <option value="Advanced" ${currentLevel === 'Advanced' ? 'selected' : ''}>Advanced</option>
                            </select>
                        </div>

                        <div class="header-control-group" title="Choose application color theme">
                            <span class="header-control-icon" aria-hidden="true">${SVG_ICONS.sun}</span>
                            <label for="theme-select" class="header-control-label">Theme</label>
                            <select id="theme-select" class="theme-dropdown" aria-label="Color Theme">
                                <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Light</option>
                                <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Dark</option>
                                <option value="system" ${currentTheme === 'system' ? 'selected' : ''}>System</option>
                                <option value="high-contrast" ${currentTheme === 'high-contrast' ? 'selected' : ''}>High Contrast</option>
                            </select>
                        </div>
                    </div>
                </div>
            </header>
        `;
    }

    if (sidebarSlot) {
        const topGroups = ['Daily', 'Study', 'Progress', 'Routines'];
        const bottomGroups = ['Account'];

        const renderGroupList = (groupNames) => groupNames.map(groupName => {
            const items = NAV_ITEMS.filter(i => i.group === groupName);
            return `
                <div>
                    <div class="nav-section-label">${escapeHtml(groupName)}</div>
                    <ul class="nav-list">
                        ${items.map(item => `
                            <li class="${item.beginner ? '' : 'advanced-only'}">
                                <a href="${escapeHtml(item.href)}" class="nav-link ${item.id === activePage ? 'active' : ''}" ${item.id === activePage ? 'aria-current="page"' : ''}>
                                    <span class="nav-icon" aria-hidden="true">${SVG_ICONS[item.icon] || ''}</span>
                                    <span>${escapeHtml(item.label)}</span>
                                    ${item.id === 'quests' ? '<span class="nav-badge-count hidden" id="nav-count-quests">0</span>' : ''}
                                    ${item.id === 'reminders' ? '<span class="nav-badge-count hidden" id="nav-count-reminders">0</span>' : ''}
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }).join('');

        sidebarSlot.innerHTML = `
            <div id="nav-drawer-backdrop" class="nav-backdrop hidden" aria-hidden="true"></div>
            <nav id="app-nav-drawer" class="app-nav" aria-label="Main Navigation">
                <div class="sidebar-top-section">
                    <a href="index.html" class="brand-title-link sidebar-brand-header">
                        <span class="brand-logo-mark" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5l8 7 8-7v14"/></svg>
                        </span>
                        <span class="brand-text-group">
                            <span class="brand-title">Momentum AI</span>
                            <span class="brand-tagline">Student Companion</span>
                        </span>
                    </a>
                    ${renderGroupList(topGroups)}
                </div>
                <div class="sidebar-bottom-section">
                    ${renderGroupList(bottomGroups)}
                </div>
            </nav>
        `;

        // Enable fixed sidebar layout on pages where sidebar is present
        if (!document.getElementById('view-landing')) {
            document.body.classList.add('has-sidebar');
        }
    }

    if (bottomNavSlot) {
        bottomNavSlot.innerHTML = `
            <nav class="mobile-bottom-nav" aria-label="Mobile Quick Navigation">
                <ul class="mobile-bottom-nav-list">
                    ${MOBILE_NAV_ITEMS.map(item => `
                        <li>
                            <a href="${escapeHtml(item.href)}" class="mobile-bottom-link ${item.id === activePage ? 'active' : ''}" ${item.id === activePage ? 'aria-current="page"' : ''}>
                                <span class="nav-icon" aria-hidden="true">${SVG_ICONS[item.icon] || ''}</span>
                                <span>${escapeHtml(item.label)}</span>
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </nav>
        `;
    }

    const menuBtn = document.getElementById('btn-mobile-menu');
    const drawer = document.getElementById('app-nav-drawer');
    const backdrop = document.getElementById('nav-drawer-backdrop');
    if (menuBtn && drawer) {
        const toggleDrawer = (open) => {
            drawer.classList.toggle('nav-open', open);
            if (backdrop) backdrop.classList.toggle('hidden', !open);
            menuBtn.setAttribute('aria-expanded', String(open));
        };
        menuBtn.addEventListener('click', () => toggleDrawer(!drawer.classList.contains('nav-open')));
        if (backdrop) backdrop.addEventListener('click', () => toggleDrawer(false));
    }

    const levelSel = document.getElementById('header-level-select');
    if (levelSel) {
        levelSel.addEventListener('change', () => {
            if (!appState.profile) appState.profile = createInitialState().profile;
            appState.profile.learningLevel = levelSel.value;
            applyLearningLevel(levelSel.value);
            saveAppState();
            showToast(`Learning level updated to ${levelSel.value}.`, 'info');
        });
    }

    updateHeaderHud();
    initGlobalSearch();
}

/**
 * Renders Badges & XP Page (achievements.html) strictly from actual user activity
 */
function renderAchievementsPage() {
    const root = document.getElementById('achievements-root');
    if (!root || typeof computeProgression !== 'function') return;

    const prog = computeProgression(appState);
    const weeklyPct = Math.min(100, Math.round((prog.weeklyCompleted / Math.max(1, prog.weeklyGoal)) * 100));

    root.innerHTML = `
        <section class="card section-spacing">
            <div class="flex-header mb-sm">
                <div>
                    <span class="card-caption">Your Learning Level</span>
                    <h2 class="heading-heading mt-xs">${prog.xp > 0 ? `Level ${prog.level} — ${escapeHtml(prog.rankTitle)}` : 'Just Getting Started'}</h2>
                    <p class="text-secondary text-small">XP is earned strictly when you complete real tasks, study sessions, chapters, and revisions.</p>
                </div>
                <span class="nav-tag text-mono">${prog.xp} XP</span>
            </div>
            <div class="xp-bar-track mb-xs">
                <div class="xp-bar-fill" style="width:${prog.levelProgressPct}%;"></div>
            </div>
            <div class="flex-header text-caption text-muted text-mono">
                <span>${prog.xp} / ${prog.nextLevelXp} XP to next level</span>
                <span>${prog.unlockedCount} of ${prog.achievements.length} badges earned</span>
            </div>
        </section>

        <section class="grid grid-3 gap-md section-spacing">
            <article class="card">
                <div class="card-caption">Weekly Task Goal</div>
                <div class="card-value">${prog.weeklyCompleted} / ${prog.weeklyGoal}</div>
                <div class="progress-bar-track mt-xs mb-xs">
                    <div class="progress-bar-fill" style="width:${weeklyPct}%;"></div>
                </div>
                <div class="card-subtext">Completed in the last 7 days</div>
            </article>
            <article class="card">
                <div class="card-caption">Habit Streak</div>
                <div class="card-value">${prog.bestHabitStreak}d</div>
                <div class="card-subtext">Consistent daily check-ins</div>
            </article>
            <article class="card">
                <div class="card-caption">Badges Earned</div>
                <div class="card-value">${prog.unlockedCount}</div>
                <div class="card-subtext">Private milestones on your device</div>
            </article>
        </section>

        <section class="card">
            <div class="flex-header mb-md">
                <div>
                    <h2 class="heading-subheading">Milestones</h2>
                    <p class="text-secondary text-small">Complete real study actions to unlock each badge.</p>
                </div>
                <div class="form-group" style="flex-direction:row;align-items:center;gap:var(--space-2);">
                    <label for="weekly-goal-input" class="text-caption text-muted">Weekly Goal:</label>
                    <input id="weekly-goal-input" type="number" class="form-input form-input-sm" min="3" max="50" value="${prog.weeklyGoal}" style="width:80px;">
                </div>
            </div>
            <div class="badge-grid">
                ${prog.achievements.map(a => `
                    <article class="achievement-card ${a.unlocked ? 'unlocked' : 'locked'}">
                        <div class="flex-header">
                            <div class="achievement-icon" aria-hidden="true">${SVG_ICONS.award}</div>
                            <span class="status-badge ${a.unlocked ? 'status-completed' : 'status-planned'}">${a.unlocked ? 'Earned' : 'Not yet'}</span>
                        </div>
                        <h3 class="heading-subheading text-small">${escapeHtml(a.title)}</h3>
                        <p class="text-secondary text-caption">${escapeHtml(a.desc)}</p>
                    </article>
                `).join('')}
            </div>
        </section>
    `;

    const goalInput = document.getElementById('weekly-goal-input');
    if (goalInput) {
        goalInput.addEventListener('change', () => {
            const val = Math.max(3, Math.min(50, Number(goalInput.value) || 10));
            if (!appState.gamification) appState.gamification = { weeklyGoalTasks: val, unlockedAchievementIds: [] };
            appState.gamification.weeklyGoalTasks = val;
            saveAppState();
            renderAchievementsPage();
            showToast(`Weekly goal updated to ${val} tasks.`, 'success');
        });
    }
}

/**
 * Renders My Profile & Safety Page (profile.html)
 */
function renderProfilePage() {
    const root = document.getElementById('profile-root');
    if (!root) return;

    const p = appState.profile || createInitialState().profile;
    const guardianOn = !!(appState.settings && appState.settings.guardianMode);

    root.innerHTML = `
        <section class="grid grid-2 gap-lg section-spacing">
            <article class="card">
                <span class="card-caption">Your Profile</span>
                <h2 class="heading-heading mt-xs">${escapeHtml(p.name || 'Welcome')}</h2>
                <p class="text-secondary text-small mb-md">${escapeHtml(p.learningLevel || 'Intermediate')} Level &bull; Stored only on this device</p>

                <form id="form-profile-quick">
                    <div class="form-group mb-md">
                        <label for="profile-display-name" class="form-label">Name or Nickname</label>
                        <input id="profile-display-name" type="text" class="form-input" maxlength="40" value="${escapeHtml(p.name || '')}" placeholder="Enter your name">
                        <span class="text-caption text-muted">No email, phone number, or account sign-up needed.</span>
                    </div>
                    <div class="form-group mb-md">
                        <label for="profile-learning-level" class="form-label">Learning Level</label>
                        <select id="profile-learning-level" class="form-select">
                            <option value="Beginner" ${p.learningLevel === 'Beginner' ? 'selected' : ''}>Beginner — Simple layout, larger buttons, clear guides</option>
                            <option value="Intermediate" ${p.learningLevel === 'Intermediate' ? 'selected' : ''}>Intermediate — Subjects, timetable, tasks, and focus timer</option>
                            <option value="Advanced" ${p.learningLevel === 'Advanced' ? 'selected' : ''}>Advanced — Detailed analytics, exam prep, and custom plans</option>
                        </select>
                    </div>
                    <div class="grid grid-2 gap-md mb-md">
                        <div class="form-group">
                            <label for="profile-wake" class="form-label">Wake-up Time</label>
                            <input id="profile-wake" type="time" class="form-input" value="${escapeHtml(p.wakeTime || '07:00')}">
                        </div>
                        <div class="form-group">
                            <label for="profile-sleep" class="form-label">Bedtime</label>
                            <input id="profile-sleep" type="time" class="form-input" value="${escapeHtml(p.sleepTime || '23:00')}">
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">Save Profile</button>
                </form>
            </article>

            <article class="card">
                <span class="card-caption">Privacy &amp; Safety</span>
                <h2 class="heading-subheading mt-xs mb-sm">Private Local Storage</h2>
                <p class="text-secondary text-small mb-md">
                    Your tasks, timetable, and study notes stay inside your browser’s local storage. Nothing is uploaded or shared publicly.
                </p>

                <div class="flex-header mb-md" style="padding:var(--space-3);background:var(--bg-elevated);border-radius:var(--radius-sm);border:1px solid var(--border-subtle);">
                    <div>
                        <div class="text-small" style="font-weight:600;">Guardian Safe Mode</div>
                        <div class="text-caption text-muted">Keeps Beginner-friendly layout and simple guidance.</div>
                    </div>
                    <button type="button" id="btn-toggle-guardian" class="btn ${guardianOn ? 'btn-success' : 'btn-secondary'} btn-sm">
                        ${guardianOn ? 'Enabled' : 'Enable'}
                    </button>
                </div>

                <div class="btn-group">
                    <a href="privacy.html" class="btn btn-secondary btn-sm">Privacy Policy</a>
                    <a href="settings.html" class="btn btn-secondary btn-sm">Settings &amp; Backup</a>
                    <button type="button" id="btn-profile-reset-all" class="btn btn-danger btn-sm">Reset All Data</button>
                </div>
            </article>
        </section>

        <section class="card">
            <div class="flex-header mb-md">
                <div>
                    <h2 class="heading-subheading">Study Goals</h2>
                    <p class="text-secondary text-small">Personal milestones you have set for yourself.</p>
                </div>
                <button type="button" id="btn-profile-add-goal" class="btn btn-primary btn-sm">+ Add Goal</button>
            </div>
            <div id="dash-goals-list-container"></div>
        </section>
    `;

    renderDashboardGoals();

    document.getElementById('form-profile-quick')?.addEventListener('submit', e => {
        e.preventDefault();
        appState.profile.name = (document.getElementById('profile-display-name')?.value || '').trim();
        appState.profile.learningLevel = document.getElementById('profile-learning-level')?.value || 'Intermediate';
        appState.profile.wakeTime = document.getElementById('profile-wake')?.value || '07:00';
        appState.profile.sleepTime = document.getElementById('profile-sleep')?.value || '23:00';
        applyLearningLevel(appState.profile.learningLevel);
        saveAppState();
        renderProfilePage();
        showToast("Profile saved.", "success");
    });

    document.getElementById('btn-profile-reset-all')?.addEventListener('click', () => {
        openCompleteResetDialog();
    });

    document.getElementById('btn-toggle-guardian')?.addEventListener('click', () => {
        if (!appState.settings) appState.settings = { theme: 'light' };
        appState.settings.guardianMode = !appState.settings.guardianMode;
        if (appState.settings.guardianMode) {
            appState.profile.learningLevel = 'Beginner';
            applyLearningLevel('Beginner');
        }
        saveAppState();
        renderProfilePage();
        showToast(`Guardian Safe Mode ${appState.settings.guardianMode ? 'enabled' : 'disabled'}.`, 'info');
    });

    document.getElementById('btn-profile-add-goal')?.addEventListener('click', () => {
        const existing = document.getElementById('profile-new-goal-input');
        if (existing) { existing.focus(); return; }
        const wrap = document.createElement('form');
        wrap.className = 'quick-add-bar mb-md';
        wrap.innerHTML = `
            <input id="profile-new-goal-input" class="form-input" type="text" placeholder="Enter a study goal (e.g. Finish Science Chapter 4)" maxlength="80" required>
            <select id="profile-new-goal-cat" class="form-select">
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Fitness">Health</option>
            </select>
            <button type="submit" class="btn btn-primary">Save</button>
            <button type="button" id="profile-cancel-goal" class="btn btn-secondary">Cancel</button>
        `;
        const container = document.getElementById('dash-goals-list-container');
        container?.parentNode?.insertBefore(wrap, container);
        document.getElementById('profile-new-goal-input')?.focus();
        document.getElementById('profile-cancel-goal')?.addEventListener('click', () => wrap.remove());
        wrap.addEventListener('submit', ev => {
            ev.preventDefault();
            const val = (document.getElementById('profile-new-goal-input')?.value || '').trim();
            const cat = document.getElementById('profile-new-goal-cat')?.value || 'Study';
            if (!val) return;
            appState.goals.push({
                id: generateId(),
                type: cat,
                title: val,
                target: '',
                deadline: null,
                priority: 'Medium',
                status: 'active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            saveAppState();
            wrap.remove();
            renderDashboardGoals();
            showToast(`Goal added: "${val}"`, 'success');
        });
    });
}

/**
 * Accessible Complete Reset Dialog (My Profile -> Settings -> Reset All Data)
 * Lets the student choose whether to also clear timetable & subjects.
 */
function openCompleteResetDialog() {
    let modal = document.getElementById('modal-complete-reset');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-complete-reset';
        modal.className = 'modal-backdrop hidden';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'complete-reset-title');
        modal.innerHTML = `
            <div class="modal-card modal-card-sm">
                <div class="modal-header">
                    <h3 class="heading-heading text-danger" id="complete-reset-title">Reset All Data?</h3>
                    <button type="button" id="btn-cr-close" class="btn-close" aria-label="Close">&times;</button>
                </div>
                <div class="modal-body">
                    <p class="body-text text-secondary mb-md">
                        All locally stored progress — XP, level, badges, quests, study sessions, and habits — will be permanently deleted and cannot be undone.
                    </p>
                    <label style="display:flex;align-items:center;gap:8px;font-size:var(--text-sm);margin-bottom:var(--space-4);cursor:pointer;">
                        <input type="checkbox" id="chk-cr-include-timetable" checked>
                        <span>Also clear timetable and subjects (complete reset)</span>
                    </label>
                    <div class="modal-footer">
                        <button type="button" id="btn-cr-cancel" class="btn btn-secondary">Cancel</button>
                        <button type="button" id="btn-cr-confirm" class="btn btn-danger">Reset All Data</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const close = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden', 'true'); };
    document.getElementById('btn-cr-close').onclick = close;
    document.getElementById('btn-cr-cancel').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
    document.getElementById('btn-cr-confirm').onclick = () => {
        const includeTT = !!document.getElementById('chk-cr-include-timetable')?.checked;
        close();
        resetAllUserData({ includeTimetableAndSubjects: includeTT });
        if (window.location.pathname.indexOf('index.html') === -1 && window.location.pathname !== '/') {
            window.location.href = 'index.html';
        }
    };

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
}

