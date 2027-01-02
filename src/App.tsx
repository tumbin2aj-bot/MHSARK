import React from 'react';
import {SchoolProvider, useSchool} from './lib/store';
import {Layout} from './components/Layout';
import {HomePage} from './pages/HomePage';
import {AboutPage} from './pages/AboutPage';
import {NoticesPage} from './pages/NoticesPage';
import {AcademicsPage} from './pages/AcademicsPage';
import {PeoplePage} from './pages/PeoplePage';
import {EventsPage, GalleryPage} from './pages/GalleryEventsPage';
import {
  BlueprintPage,
  ContactPage,
  DownloadsPage,
  FaqPage,
  LegalPage,
  NotFoundPage,
} from './pages/DownloadsContactPage';
import {AdmissionPage} from './pages/AdmissionPage';
import {AttendancePage} from './pages/AttendancePage';
import {GeoFencePage} from './pages/GeoFencePage';
import {HomeworkIdPage} from './pages/HomeworkIdPage';
import {ResultsPage} from './pages/ResultsPage';
import {McqCheckerPage} from './pages/McqCheckerPage';
import {PortalPage} from './pages/PortalPage';
import {VisitorLogsPage} from './pages/VisitorLogsPage';
import {FeesPage} from './pages/FeesPage';
import {GoogleDrivePage} from './pages/GoogleDrivePage';
import {LegalDocId} from './types/school';

const LEGAL_IDS: LegalDocId[] = ['privacy', 'terms', 'cookies', 'disclaimer', 'rti'];

const AppRoutes: React.FC = () => {
  const {route} = useSchool();
  const path = route.split('?')[0];

  const renderPage = () => {
    if (path === '/' || path === '') return <HomePage />;
    if (path === '/about') return <AboutPage />;
    if (path === '/notices') return <NoticesPage />;
    if (path === '/academics') return <AcademicsPage />;
    if (path === '/attendance') return <AttendancePage />;
    if (path === '/geofence') return <GeoFencePage />;
    if (path === '/visitors') return <VisitorLogsPage />;
    if (path === '/homework' || path === '/id-card') return <HomeworkIdPage />;
    if (path === '/admission') return <AdmissionPage />;
    if (path === '/fees') return <FeesPage />;
    if (path === '/results') return <ResultsPage />;
    if (path === '/people') return <PeoplePage />;
    if (path === '/events') return <EventsPage />;
    if (path === '/gallery') return <GalleryPage />;
    if (path === '/downloads') return <DownloadsPage />;
    if (path === '/mcq') return <McqCheckerPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/faq') return <FaqPage />;
    if (path === '/portal') return <PortalPage />;
    if (path === '/drive') return <GoogleDrivePage />;
    if (path === '/blueprint') return <BlueprintPage />;
    if (path.startsWith('/legal/')) {
      const id = path.replace('/legal/', '') as LegalDocId;
      if (LEGAL_IDS.includes(id)) return <LegalPage docId={id} />;
    }
    return <NotFoundPage />;
  };

  return <Layout>{renderPage()}</Layout>;
};

export default function App() {
  return (
    <SchoolProvider>
      <AppRoutes />
    </SchoolProvider>
  );
}
