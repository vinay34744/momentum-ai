# Momentum AI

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

---

## Project Architecture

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
├── privacy.html        # Privacy Policy & Child Safety Statement
├── terms.html          # Terms of Service & Wellness Disclaimer
│
├── css/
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
```

---

## Key Features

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

## Running Automated Tests

Momentum AI includes a Node.js-based automated verification suite.

Run the following command from the project root:

```bash
node test-suite.js
```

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
