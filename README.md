# Momentum AI

> **Tagline:** Execution Over Intention — Student-Friendly Gaming HUD & Local-First Learning Platform.

Momentum AI is a multi-page, offline-capable Progressive Web App (PWA) designed to be simple and welcoming enough for a 10-year-old student while offering advanced study planning, timetable management, mock tests, and execution analytics for college students and competitive exam aspirants.

All user data stays 100% locally in the browser (`localStorage['momentumAI']`, Schema v1.2.0) — zero servers, zero ads, zero public leaderboards, and zero external tracking.

---

## Project Architecture (Multi-Page V2)

```text
momentum-ai/
├── index.html          # Interactive Landing, Live Demo, Quick Onboarding & Today Command HUD
├── quests.html         # My Quests (Quick-Add, Filters, Search, 1-Click Complete + XP & Undo)
├── focus.html          # Focus Arena (15/25/45/60m Timer, Quest Linking, Focus History)
├── timetable.html      # My Classes & Study Hub (Timetable, Study Planner, Subjects, Chapters, Sessions, Mock Tests, Print & ICS Export)
├── recovery.html       # Recovery Hub (Zero-Guilt Capacity Recalculation & Rebalancing)
├── coach.html          # Study Help & AI Coach (Age-Adaptive "Explain This To Me" + Deterministic Rules)
├── wellness.html       # Wellness & Habits (IST-Safe Local Habit Streaks, Sleep, Water, Exercise, Mood)
├── progress.html       # My Progress (Daily Progress Score Formula, Canvas Charts, Accountability Breakdown)
├── achievements.html   # Badges & XP (Ranks, Weekly Learning Goal, 9 Meaningful Achievement Badges)
├── reminders.html      # Reminders (Local-Time Deduplicated Alerts, Snooze, Browser Notifications)
├── profile.html        # My Profile & Safety (Age-Adaptive Learning Level, Guardian Safe Mode, Goals)
├── settings.html       # Settings & Data (Themes, B1 Sample Data, JSON/ICS Export, Restore, State Inspector)
├── privacy.html        # Privacy Policy & Child Safety Statement
├── terms.html          # Terms of Service & Wellness Disclaimer
├── css/
│   ├── style.css       # Design tokens, centralized theme system (Dark, Light, System, High-Contrast), base styles
│   ├── components.css  # Gaming HUD cards, buttons, modals, toast notifications, badges, forms, tables
│   ├── dashboard.css   # Landing, onboarding, companion HUD, and feature-specific layouts
│   └── responsive.css  # 5-tier responsive breakpoints (320px–1440px+), mobile bottom nav, print stylesheet
├── js/
│   ├── script.js       # Core State Engine (Schema v1.2.0), migrations, validation, local dates, toasts, progression, all core modules
│   ├── navigation.js   # Shared Header, Sidebar, Mobile Bottom Nav, Global Search, Demo Banner, Achievements & Profile controllers
│   ├── focus.js        # Focus Session Execution timer & XP integration
│   └── recovery.js     # Zero-guilt Recovery Intelligence workflow
├── assets/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── images/
│       └── hero-grid.svg
├── manifest.json       # PWA Web App Manifest
├── service-worker.js   # Versioned SW v2.0.0 (network-first HTML, SWR static assets, offline fallback)
└── test-suite.js       # Automated Node.js verification suite
```

---

## Key Features

- **Age-Adaptive Experience**: Switch anytime between **Beginner** (larger touch targets, simplified nav, visual guides), **Intermediate** (timetable, subjects, quests, focus, wellness), and **Advanced** (exam presets, mock tests, detailed analytics, state inspector).
- **Gaming HUD Visual System**: Deep charcoal/navy surfaces, neon cyan/electric blue/emerald accents, animated XP & progress bars, Momo study companion, and 4 centralized themes (**Dark HUD**, **Light**, **System**, **High Contrast**).
- **Live Demo Mode & Quick Presets**: Try Momentum AI with sample student data in an isolated session (`momentumAI_demo`) that never overwrites personal records. Quick-start presets for Engineering/B1, JEE, KCET, Exam Sprint, and General/Beginner.
- **Portability**: Export/restore JSON backups, export weekly timetable as `.ics` calendar files, export study plans as Markdown, and print weekly timetables cleanly.
- **Privacy & Child Safety**: Minimal data collection (display name only), Guardian Safe Mode, child-safe local Study Help with accuracy verification reminders, and zero external API calls.

---

## How to Run Locally

No build tools or `npm install` required:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/` in your browser.

## Running Automated Tests

```bash
node test-suite.js
```
