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

  const renderPage = () => {
    if (route === '/' || route === '') return <HomePage />;
    if (route === '/about') return <AboutPage />;
    if (route === '/notices') return <NoticesPage />;
    if (route === '/academics') return <AcademicsPage />;
    if (route === '/attendance') return <AttendancePage />;
    if (route === '/geofence') return <GeoFencePage />;
    if (route === '/visitors') return <VisitorLogsPage />;
    if (route === '/homework' || route === '/id-card') return <HomeworkIdPage />;
    if (route === '/admission') return <AdmissionPage />;
    if (route === '/fees') return <FeesPage />;
    if (route === '/results') return <ResultsPage />;
    if (route === '/people') return <PeoplePage />;
    if (route === '/events') return <EventsPage />;
    if (route === '/gallery') return <GalleryPage />;
    if (route === '/downloads') return <DownloadsPage />;
    if (route === '/mcq') return <McqCheckerPage />;
    if (route === '/contact') return <ContactPage />;
    if (route === '/faq') return <FaqPage />;
    if (route === '/portal') return <PortalPage />;
    if (route === '/drive') return <GoogleDrivePage />;
    if (route === '/blueprint') return <BlueprintPage />;
    if (route.startsWith('/legal/')) {
      const id = route.replace('/legal/', '') as LegalDocId;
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
