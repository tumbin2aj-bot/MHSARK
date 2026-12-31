# মুছাপুর উচ্চ বিদ্যালয় | Musapur High School Portal

Official bilingual (বাংলা / English) school web application and installable Progressive Web App (PWA) for **Musapur High School**, Musapur, Companiganj, Noakhali (**Estd: 1972 · EIIN: 107335**).

---

## Key Features

- **Royal Crimson & Heritage Gold Branding**
  - Top 3D school title banner (`public/assets/aistudio/Screenshot_20261231_172054_Chrome_2_90315b69.jpg`) paired with the official circular school crest (`public/assets/aistudio/school-logo-official_ca32922a.png`).
  - Responsive navigation with stacked mobile accordion menu, desktop horizontal dropdown menu bar, and instant live search.
- **Streamlined Fee Payment & Receipt Desk (`/fees`)**
  - Single unified multi-select dropdown for monthly tuition (multiple months at once), Half-Yearly & Annual exam fees, and previous due clearance.
  - Partial payment handling, sequential receipt numbering, saved receipts ledger, and print-ready official A4 receipt view.
- **Google Drive Cloud Manager (`/drive`)**
  - Client-side Firebase Auth + Google Sign-In (`in-memory` access token only).
  - Browse folders, search files, create folders, upload/download files, delete files (with confirmation modal), and one-click JSON backup & restore of school data.
- **Role-Based School Portal (`/portal`)**
  - Student, Guardian, Teacher, and Admin dashboards with local data persistence and quick links to Google Drive backup.
- **Complete School Modules**
  - Home Page (`/`), About (`/about`), Notices (`/notices`), Academics & Routine (`/academics`), Teachers & Committee (`/people`).
  - Online Admission (`/admission`), Results & GPA Marksheet (`/results`), MCQ/OMR Checker (`/mcq`).
  - Attendance (`/attendance`), Geo Fencing (`/geofence`), Visitor Logs (`/visitors`), Homework & ID Card (`/homework`).
  - Events & Gallery (`/events`, `/gallery`), Downloads, FAQ, Contact, and Legal pages.
- **PWA & Offline Support**
  - Built with `vite-plugin-pwa` using redirect-safe production-only Service Worker registration.

---

## Project Structure

```text
musapur-high-school/
├── index.html
├── metadata.json
├── firebase-applet-config.json
├── package.json
├── package-lock.json
├── bun.lock
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
├── README.md
├── public/
│   ├── icon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── assets/
│       ├── cultural_stage_campus.jpg
│       ├── futuristic_campus_2046.jpg
│       ├── school_library_campus.jpg
│       ├── science_lab_campus.jpg
│       ├── sports_day_campus.jpg
│       └── aistudio/
│           ├── school-logo-official_ca32922a.png
│           └── Screenshot_20261231_172054_Chrome_2_90315b69.jpg
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── components/
    │   ├── Layout.tsx
    │   ├── PageHeader.tsx
    │   ├── PWAInstallButton.tsx
    │   └── SchoolCrest.tsx
    ├── data/
    │   ├── academics.ts
    │   ├── assets.ts
    │   └── seed.ts
    ├── hooks/
    │   ├── useOnlineStatus.ts
    │   └── usePWAInstall.ts
    ├── lib/
    │   ├── googleDrive.ts
    │   ├── store.tsx
    │   └── utils.ts
    ├── types/
    │   └── school.ts
    └── pages/
        ├── AboutPage.tsx
        ├── AcademicsPage.tsx
        ├── AdmissionPage.tsx
        ├── AttendancePage.tsx
        ├── DownloadsContactPage.tsx
        ├── FeesPage.tsx
        ├── GalleryEventsPage.tsx
        ├── GeoFencePage.tsx
        ├── GoogleDrivePage.tsx
        ├── HomePage.tsx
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
- **Firebase Auth** (Google Sign-In for Google Drive v3 REST API)
- **lucide-react** icons
- **vite-plugin-pwa**

---

## Running Locally

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start development server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

---

## Environment Variables

Copy `.env.example` to `.env` if needed for optional configuration:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```
