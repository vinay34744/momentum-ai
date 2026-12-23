# Momentum AI

<<<<<<< HEAD
> **Execution Over Intention.**  
> A student-friendly, gamified learning and productivity platform designed to help students plan, focus, learn, and make consistent progress.

Momentum AI is a multi-page, offline-capable Progressive Web App (PWA) built to make learning and productivity accessible to students of different age groups and experience levels.

Designed with simplicity in mind, it provides an intuitive experience for beginners while offering advanced tools for college students and competitive examination aspirants.

From managing daily tasks and study sessions to organizing timetables, tracking progress, and preparing for examinations, Momentum AI brings essential student productivity tools together in one platform.

### Core Principles

- **Local-first:** All personal application data is stored locally in the browser.
- **Privacy-focused:** No backend servers, advertisements, public leaderboards, or external tracking.
- **Beginner-friendly:** An age-adaptive interface designed to make navigation easy for younger students.
- **Execution-focused:** Encourages consistent action rather than relying on motivation alone.
- **Offline-capable:** Core application features remain accessible without an internet connection after the required assets are cached.
=======
> **Tagline:** Execution Over Intention — A Calm, Simple, Local-First Student Companion.

Momentum AI is a multi-page, offline-capable Progressive Web App (PWA) designed to be simple enough for a 10-year-old student on day one while offering structured timetable management, study planning, focus sessions, mock tests, and honest progress analytics for high school, college, and competitive exam students.

Every new student starts with a **100% clean, empty workspace** — no preloaded classes, no fake study history, no artificial XP, and no pre-earned badges. All data stays strictly local in your browser (`localStorage['momentumAI']`, Schema v1.2.0) with zero servers, zero ads, zero public leaderboards, and zero external tracking.
>>>>>>> 74589aa (License and Readme file update)

---

## Project Architecture
<<<<<<< HEAD

Momentum AI follows a modular, multi-page architecture (V2), with shared styles, reusable JavaScript modules, and centralized application state management.

```text
momentum-ai/
├── index.html          # Landing Page, Live Demo, Onboarding & Today Dashboard
├── quests.html         # Quest Management, Search, Filters & XP Tracking
├── focus.html          # Focus Timer, Quest Linking & Session History
├── timetable.html      # Timetable, Study Planner, Subjects & Mock Tests
├── recovery.html       # Recovery Hub & Study Plan Rebalancing
├── coach.html          # Study Help & AI Coach
├── wellness.html       # Wellness, Habits, Sleep & Daily Tracking
├── progress.html       # Progress Dashboard, Analytics & Charts
├── achievements.html   # XP, Ranks, Weekly Goals & Achievement Badges
├── reminders.html      # Reminders, Notifications & Snooze
├── profile.html        # Student Profile, Learning Level & Safety Settings
├── settings.html       # Themes, Data Management & Application Settings
=======

```text
momentum-ai/
├── index.html          # Clean Welcome, Skippable 5-Step Onboarding & Today Dashboard
├── quests.html         # My Quests (Quick-Add, Filters, Search, 1-Click Complete + Real XP & Undo)
├── focus.html          # Focus Arena (15/25/45/60m Timer, Quest Linking, Study Time Logging)
├── timetable.html      # My Classes (Weekly Timetable, Study Planner, Subjects & Chapters, Sessions, Mock Tests, Print & .ics Export)
├── recovery.html       # Recovery Hub (Zero-Guilt Capacity Recalculation & Rebalancing)
├── coach.html          # Study Help & AI Coach (Age-Adaptive "Explain This To Me" + Deterministic Pattern Rules)
├── wellness.html       # Wellness & Habits (Local-Timezone Habit Streaks, Sleep, Water, Exercise, Mood)
├── progress.html       # My Progress (Daily Progress Score, Canvas Charts, Accountability Breakdown)
├── achievements.html   # Badges & XP (0 XP Clean Start, Real Activity Levels, Weekly Goal, 9 Private Badges)
├── reminders.html      # Reminders (Local-Time Deduplicated Alerts, Snooze, Browser Notifications)
├── profile.html        # My Profile & Safety (Learning Level, Guardian Safe Mode, Study Goals, Reset All Data)
├── settings.html       # Settings (Themes, Study Targets, JSON/ICS Backup & Restore, Fresh Start Reset, Data Summary)
>>>>>>> 74589aa (License and Readme file update)
├── privacy.html        # Privacy Policy & Child Safety Statement
├── terms.html          # Terms of Service & Wellness Disclaimer
│
├── css/
<<<<<<< HEAD
│   ├── style.css       # Design Tokens, Themes & Global Styles
│   ├── components.css  # Reusable UI Components
│   ├── dashboard.css   # Dashboard & Feature-Specific Layouts
│   └── responsive.css  # Responsive Layouts & Print Styles
│
├── js/
│   ├── script.js       # Core State Engine, Storage & Application Logic
│   ├── navigation.js   # Shared Navigation & Global Controllers
│   ├── focus.js        # Focus Timer & Session Management
│   └── recovery.js     # Recovery & Study Plan Rebalancing
│
├── assets/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── images/
│       └── hero-grid.svg
│
├── manifest.json       # PWA Configuration
├── service-worker.js   # Offline Caching & Service Worker Management
└── test-suite.js       # Automated Verification Tests
=======
│   ├── style.css       # Design tokens, Warm Light (default) / Calm Dark / System / High-Contrast themes
│   ├── components.css  # Clean cards, buttons, modals, toast notifications, forms, tables, tabs
│   ├── dashboard.css   # Welcome screen, skippable onboarding, dashboard, focus, and study layouts
│   └── responsive.css  # Responsive breakpoints (320px–1440px+), mobile bottom nav, print stylesheet
├── js/
│   ├── script.js       # Core State Engine (Schema v1.2.0), migrations, validation, local dates, toasts, progression, reset
│   ├── navigation.js   # Shared Header, Sidebar & Mobile Bottom Nav (crisp SVG icons), Global Search, Achievements & Profile
│   ├── focus.js        # Focus Session Execution timer & XP integration
│   └── recovery.js     # Zero-guilt Recovery Intelligence workflow
├── assets/
│   ├── icon-192.png
│   └── icon-512.png
├── manifest.json       # PWA Web App Manifest
├── service-worker.js   # Versioned SW v3.1.0 (network-first HTML, stale-while-revalidate assets, offline fallback)
├── test-suite.js       # Automated Node.js test suite (59 tests)
└── LICENSE             # MIT License
>>>>>>> 74589aa (License and Readme file update)
```

---

## Key Features

<<<<<<< HEAD
### 1. Age-Adaptive Learning Experience

An interface designed to accommodate different learning needs and experience levels.

- **Beginner:** Simplified navigation, larger touch targets, and visual guidance.
- **Intermediate:** Access to timetables, subjects, quests, focus sessions, and wellness tools.
- **Advanced:** Detailed analytics, examination presets, mock tests, and advanced application settings.

### 2. Gamified Productivity System

A gaming-inspired interface that makes everyday learning more engaging without compromising usability.

- XP and progression tracking.
- Achievement badges and ranking system.
- Animated progress indicators.
- Momo, the study companion.
- Daily quests and weekly learning goals.
- Four centralized themes: Dark HUD, Light, System, and High Contrast.

### 3. Live Demo & Quick Start

Explore the application using isolated sample data without modifying personal records.

Available presets include:

- Engineering / B1
- JEE Preparation
- KCET Preparation
- Exam Sprint
- General / Beginner

### 4. Study Planning & Time Management

Organize academic responsibilities and manage study sessions.

- Customizable weekly timetables.
- Subject and chapter management.
- Study session planning.
- Mock test organization.
- Focus timer with multiple durations.
- Quest-linked focus sessions.
- Printable timetables.
- Calendar export in `.ics` format.

### 5. Recovery & Consistency

Momentum AI recognizes that study plans sometimes need adjustments.

The Recovery Hub helps students recalculate their available study capacity and rebalance unfinished tasks without treating missed targets as failures.

### 6. Progress & Accountability

Understand how consistently you are working towards your goals.

- Daily progress scoring.
- Focus session history.
- Quest completion statistics.
- Progress charts.
- Achievement tracking.
- Weekly learning goals.
- Accountability breakdown.

### 7. Wellness & Healthy Habits

Support a balanced learning routine with simple daily tracking.

- Sleep tracking.
- Water intake tracking.
- Exercise tracking.
- Mood tracking.
- Habit streaks.
- Local-time-aware daily records.

### 8. Privacy & Child Safety

Privacy and responsible use are central to Momentum AI.

- Application data is stored locally in the browser.
- No backend account system.
- No advertisements.
- No public leaderboards.
- No external tracking services.
- Guardian Safe Mode.
- Age-adaptive learning levels.
- Study assistance with accuracy verification reminders.

### 9. Data Portability

Students remain in control of their application data.

- Export personal data as JSON.
- Restore data from JSON backups.
- Export weekly timetables as `.ics` files.
- Export study plans as Markdown.
- Print weekly timetables.
- Inspect application state through advanced settings.
=======
- **Clean First-Time Start**: Brand-new users start with `0` tasks, `0` classes, `0` subjects, `0` XP, `Level 1`, and `0` earned badges. Refreshing never restores demo data.
- **Calm, Student-Friendly Design**: Warm-white backgrounds (`#faf9f6`), crisp white cards, restrained blue/teal/green accents, clean vector SVG icons, and 4 centralized themes (**Warm Light**, **Calm Dark**, **System**, **High Contrast**).
- **Skippable 5-Step Onboarding**: Enter your name (optional), pick a learning level (**Beginner**, **Intermediate**, **Advanced**), add your own subjects, set a study goal, and optionally add a first class — or skip straight to the empty workspace.
- **Real Activity Progress & Badges**: XP, levels, streaks, and all 9 achievement badges are earned strictly from real completed quests, study sessions, chapters, revisions, and habits.
- **Age-Adaptive Study Help**: Local, child-safe "Explain This To Me" study guide tailored to Beginner, Intermediate, or Advanced levels, paired with deterministic rule-based schedule and pattern insights.
- **Portability & Complete Reset**: Export/restore JSON backups, export weekly timetables as `.ics` calendar files, export study plans as Markdown, print weekly timetables, or use **Reset All Data** in Profile/Settings (with optional timetable & subject clearing).
- **Privacy & Child Safety**: Minimal personal information (optional display name only), Guardian Safe Mode, zero external API calls, and 100% local browser persistence.
>>>>>>> 74589aa (License and Readme file update)

---

## Technology Stack

Momentum AI is built using standard web technologies without requiring a frontend framework or build pipeline.

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, themes & responsive layouts |
| JavaScript (Vanilla) | Application logic & interactions |
| LocalStorage | Local data persistence |
| Service Workers | Offline functionality |
| Web App Manifest | Progressive Web App configuration |
| Node.js | Automated test execution |

---

## Data Storage

Momentum AI uses browser LocalStorage to persist application data.

**Storage key:** `localStorage['momentumAI']`

**Current schema version:** `1.2.0`

The application uses a centralized state structure to manage student information, quests, study sessions, timetable data, achievements, and other application records.

No application backend is required for its core functionality.

*Note: LocalStorage is browser-specific. Data may be lost if browser storage is cleared, so users should regularly export backups.*

---

## Getting Started

### Prerequisites

- Python 3 installed.
- A modern web browser.
- Git (optional, for cloning the repository).

### 1. Clone the Repository

```bash
git clone https://github.com/vinay34744/momentum-ai.git
```

### 2. Navigate to the Project

```bash
cd momentum-ai
```

### 3. Start the Local Development Server

```bash
python3 -m http.server 8000
```

### 4. Open Momentum AI

Visit the following address in your browser:

```text
http://localhost:8000/
```

No `npm install`, dependency installation, or build process is required.

---

---

## Running Automated Tests

Momentum AI includes a Node.js-based automated verification suite.

Run the following command from the project root:

```bash
node test-suite.js
```

<<<<<<< HEAD
The test suite checks application functionality and helps identify potential regressions during development.

---

## Project Goals

Momentum AI aims to make productive learning easier and more accessible.

Its goal is not to create another complicated productivity dashboard, but to provide a practical environment where students can:

- Understand what they need to do.
- Organize their academic responsibilities.
- Focus on one task at a time.
- Track their actual progress.
- Recover from missed targets.
- Build consistent learning habits.

> **Plan less. Execute more. Keep moving forward.**

---

## Repository

**GitHub:** https://github.com/vinay34744/momentum-ai

**Project:** Momentum AI

**Tagline:** Execution Over Intention.
=======
Covers schema v1.2.0 compatibility, migrations, XSS escaping, local-timezone habit streaks, reminder deduplication, XP/badge progression, multi-page integrity, Service Worker v3.1.0 caching, and end-to-end fresh-start/reset persistence (59 tests).

---

## License

This project is licensed under the [MIT License](LICENSE).
>>>>>>> 74589aa (License and Readme file update)
