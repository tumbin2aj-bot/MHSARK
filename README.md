# মুছাপুর উচ্চ বিদ্যালয় | Musapur High School Portal

Official bilingual (বাংলা / English) school web application and installable Progressive Web App (PWA) for **Musapur High School**, Musapur, Companiganj, Noakhali (**Estd: 1972 · EIIN: 107335**).

---

## Key Features

- **Royal Crimson & Heritage Gold Branding**
  - Official circular school crest (`public/assets/aistudio/school-logo-official_ca32922a.png`) displayed across the header, footer, login screen, student ID cards, marksheets, and official fee receipts.
  - Bilingual calligraphic/serif typography (`Galada`, `Noto Serif Bengali`, `Tiro Bangla`, `Cormorant Garamond`, `Hind Siliguri`, `IBM Plex Mono`).
  - Responsive navigation with stacked mobile accordion menu, desktop horizontal dropdown menu bar, and instant live search.
- **Online Fee Payment & Receipt Desk (`/fees`)**
  - Multi-month tuition selection plus **2 exam fees** (Half-Yearly & Annual).
  - Partial payment handling with automatic due calculation and due-clearance tracking.
  - Sequential receipt numbering, saved receipts ledger, and print-ready official A4 receipt view.
- **Role-Based School Portal (`/portal`)**
  - Student, Guardian, Teacher, and Admin dashboards with local data persistence.
  - Admin controls to add and delete **Teachers** and **Managing Committee** members (also available directly on `/people`).
- **Complete School Modules**
  - Home Page (`/`) with Admission Guidelines, campus overview, quick services, and latest notices.
  - About (`/about`), Notices (`/notices`), Academics & Routine (`/academics`), Teachers & Committee (`/people`).
  - Online Admission (`/admission`), Results & GPA Marksheet (`/results`), MCQ/OMR Checker (`/mcq`).
  - Attendance (`/attendance`), Geo Fencing (`/geofence`), Visitor Logs (`/visitors`), Homework & ID Card (`/homework`).
  - Events & Gallery (`/events`, `/gallery`), Downloads, FAQ, Contact, and Legal pages.
- **PWA & Offline Support**
  - Built with `vite-plugin-pwa` using redirect-safe production-only Service Worker registration.

---

## Project Structure

```text
.
├── index.html                  # HTML entry point, metadata, and Google Fonts
├── metadata.json               # App metadata & capabilities
├── package.json                # Dependencies & npm scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + Tailwind v4 + PWA configuration
├── .env.example                # Environment variable template
├── README.md                   # Project documentation (this file)
├── public/
│   ├── icon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── assets/
│       ├── futuristic_campus_2046.jpg
│       └── aistudio/
│           └── school-logo-official_ca32922a.png
└── src/
    ├── App.tsx                 # Route & view controller
    ├── main.tsx                # React mount & safe SW registration
    ├── index.css               # Theme tokens, typography & print styles
    ├── components/
    │   ├── Layout.tsx          # Header, nav menus, search, footer & modals
    │   ├── PageHeader.tsx      # Inner page header banner
    │   ├── PWAInstallButton.tsx
    │   └── SchoolCrest.tsx     # Official circular logo & SafeImage helper
    ├── data/
    │   ├── academics.ts        # Routines, calendar & exam schedules
    │   ├── assets.ts           # School info & media path references
    │   └── seed.ts             # Initial bilingual school seed data
    ├── hooks/
    │   ├── useOnlineStatus.ts
    │   └── usePWAInstall.ts
    ├── lib/
    │   ├── store.tsx           # School state provider & localStorage sync
    │   └── utils.ts            # Bilingual formatting & helper utilities
    ├── types/
    │   └── school.ts           # Shared TypeScript interfaces
    └── pages/
        ├── HomePage.tsx
        ├── AboutPage.tsx
        ├── AcademicsPage.tsx
        ├── AdmissionPage.tsx
        ├── AttendancePage.tsx
        ├── DownloadsContactPage.tsx
        ├── FeesPage.tsx
        ├── GalleryEventsPage.tsx
        ├── GeoFencePage.tsx
        ├── HomeworkIdPage.tsx
        ├── McqCheckerPage.tsx
        ├── NoticesPage.tsx
        ├── PeoplePage.tsx
        ├── PortalPage.tsx
        ├── ResultsPage.tsx
        └── VisitorLogsPage.tsx
```

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **lucide-react** icons
- **vite-plugin-pwa**

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

---

## Environment Variables

Copy `.env.example` to `.env` if needed for optional server-side configuration:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

---

## Bundled Archive

A clean standalone archive of the project files (excluding `node_modules`, build caches, and temporary reference screenshots) is included at the project root as `musapur-high-school-project.zip`.
