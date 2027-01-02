import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ChevronDown,
  Download,
  Mail,
  MapPin,
  Menu,
  Phone,
  Printer,
  Search,
  X,
} from 'lucide-react';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {downloadDocumentFile, formatDate} from '../lib/utils';
import {OfflineIndicator, PWAInstallButton} from './PWAInstallButton';
import {SchoolCrest} from './SchoolCrest';

interface MenuGroup {
  id: string;
  bn: string;
  en: string;
  path?: string;
  items?: {bn: string; en: string; path: string}[];
}

const NAV_GROUPS: MenuGroup[] = [
  {id: 'home', bn: 'হোম পেজ', en: 'Home Page', path: '/'},
  {
    id: 'about',
    bn: 'আমাদের সম্পর্কে',
    en: 'About Us',
    items: [
      {bn: 'ইতিহাস ও প্রাতিষ্ঠানিক তথ্য', en: 'History & School Profile', path: '/about'},
      {bn: 'শিক্ষকমণ্ডলী ও পরিচালনা পর্ষদ', en: 'Faculty & Committee', path: '/people'},
      {bn: 'যোগাযোগ ও ঠিকানা', en: 'Contact & Location', path: '/contact'},
      {bn: 'জিজ্ঞাসা (FAQ)', en: 'FAQ', path: '/faq'},
    ],
  },
  {
    id: 'academics',
    bn: 'একাডেমিক',
    en: 'Academics',
    items: [
      {bn: 'ক্লাস রুটিন (Timetable)', en: 'Timetable', path: '/academics'},
      {bn: 'উপস্থিতি (Attendance)', en: 'Attendance', path: '/attendance'},
      {bn: 'জিও ফেন্সিং', en: 'Geo Fencing', path: '/geofence'},
      {bn: 'হোমওয়ার্ক ও আইডি কার্ড', en: 'Homework & ID Card', path: '/homework'},
    ],
  },
  {
    id: 'facilities',
    bn: 'সুবিধাসমূহ',
    en: 'Facilities',
    items: [
      {bn: 'নোটিশ বোর্ড', en: 'Notice Board', path: '/notices'},
      {bn: 'ডাউনলোড ও ফরম', en: 'Downloads & Forms', path: '/downloads'},
    ],
  },
  {
    id: 'admission',
    bn: 'ভর্তি',
    en: 'Admission',
    items: [
      {bn: 'অনলাইন ভর্তি আবেদন', en: 'Online Admission', path: '/admission?tab=apply'},
      {bn: 'ভর্তি নির্দেশিকা ও আসন', en: 'Guidelines & Seats', path: '/admission?tab=seats'},
    ],
  },
  {
    id: 'events',
    bn: 'ইভেন্ট',
    en: 'Events',
    items: [
      {bn: 'ইভেন্ট ক্যালেন্ডার', en: 'Events Calendar', path: '/events'},
      {bn: 'ফটো গ্যালারি', en: 'Photo Gallery', path: '/gallery'},
    ],
  },
  {
    id: 'achievements',
    bn: 'ফলাফল ও অর্জন',
    en: 'Achievements',
    items: [
      {bn: 'ফলাফল ও GPA নম্বরপত্র', en: 'Results & GPA', path: '/results'},
      {bn: 'MCQ / OMR মডেল টেস্ট', en: 'MCQ / OMR Model Tests', path: '/mcq'},
    ],
  },
  {
    id: 'fees',
    bn: 'ফি ও পোর্টাল',
    en: 'Fees & Portal',
    items: [
      {bn: 'বেতন, পরীক্ষা ফি ও রসিদ', en: 'Fees, Dues & Receipts', path: '/fees'},
      {bn: 'ভিজিটর লগ (Gate Register)', en: 'Visitor Logs', path: '/visitors'},
      {bn: 'বিদ্যালয় অ্যাডমিন (প্রধান শিক্ষক)', en: 'School Admin (Headmaster)', path: '/portal?role=admin'},
      {bn: 'কম্পিউটার শিক্ষক / অপারেটর', en: 'ICT / Portal Operator', path: '/portal?role=ict'},
      {bn: 'অফিস ও হিসাব শাখা', en: 'Office & Accounts', path: '/portal?role=office'},
      {bn: 'শিক্ষক পোর্টাল', en: 'Teacher Portal', path: '/portal?role=teacher'},
      {bn: 'শিক্ষার্থী ও অভিভাবক পোর্টাল', en: 'Student & Guardian Portal', path: '/portal?role=student'},
      {bn: 'গুগল ড্রাইভ (Google Drive)', en: 'Google Drive', path: '/drive'},
    ],
  },
];

export const Layout: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {
    db,
    lang,
    toggleLang,
    t,
    route,
    navigate,
    searchOpen,
    setSearchOpen,
    drawerOpen,
    setDrawerOpen,
    previewDoc,
    setPreviewDoc,
    toasts,
    user,
  } = useSchool();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<string | null>(null);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(route === '/');
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(route === '/' || route === '');
    setOpenDesktopMenu(null);
    setExpandedMobileGroup(null);
  }, [route]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
        setPreviewDoc(null);
        setOpenDesktopMenu(null);
        setSearchFocused(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDesktopMenu(null);
        setSearchFocused(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [setSearchOpen, setDrawerOpen, setPreviewDoc]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const items: {label: string; type: string; path: string}[] = [];

    db.notices.forEach((n) => {
      if (n.titleBn.toLowerCase().includes(q) || n.titleEn.toLowerCase().includes(q)) {
        items.push({label: t(n.titleBn, n.titleEn), type: t('নোটিশ', 'Notice'), path: '/notices'});
      }
    });
    db.teachers.forEach((tch) => {
      if (tch.nameBn.toLowerCase().includes(q) || tch.nameEn.toLowerCase().includes(q)) {
        items.push({label: `${t(tch.nameBn, tch.nameEn)}`, type: t('শিক্ষক', 'Teacher'), path: '/people'});
      }
    });
    const modules = [
      {bn: 'বেতন ও পরীক্ষার ফি (Online Fee Payment)', en: 'Online Fee Payment & Receipt', path: '/fees'},
      {bn: 'ক্লাস রুটিন (Timetable)', en: 'Timetable', path: '/academics'},
      {bn: 'উপস্থিতি (Attendance)', en: 'Attendance', path: '/attendance'},
      {bn: 'জিও ফেন্সিং (Geo Fencing)', en: 'Geo Fencing', path: '/geofence'},
      {bn: 'ভিজিটর লগ (Visitor Logs)', en: 'Visitor Logs', path: '/visitors'},
      {bn: 'ইভেন্ট ও গ্যালারি', en: 'Events & Gallery', path: '/events'},
      {bn: 'ভর্তি আবেদন ও ফি', en: 'Admission', path: '/admission'},
      {bn: 'ফলাফল ও GPA নম্বরপত্র', en: 'Results', path: '/results'},
      {bn: 'MCQ / OMR মূল্যায়ন', en: 'MCQ Checker', path: '/mcq'},
      {bn: 'হোমওয়ার্ক ও আইডি কার্ড', en: 'Homework & ID', path: '/homework'},
      {bn: 'শিক্ষক ও কমিটি', en: 'Teachers & Committee', path: '/people'},
      {bn: 'গুগল ড্রাইভ (Google Drive)', en: 'Google Drive', path: '/drive'},
    ];
    modules.forEach((m) => {
      if (m.bn.toLowerCase().includes(q) || m.en.toLowerCase().includes(q)) {
        items.push({label: t(m.bn, m.en), type: t('মডিউল', 'Module'), path: m.path});
      }
    });
    return items.slice(0, 10);
  }, [searchQuery, db, t]);

  const handleNav = (path: string) => {
    navigate(path);
    setOpenDesktopMenu(null);
    setSearchFocused(false);
    setSearchQuery('');
    if (window.innerWidth < 1024) {
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <OfflineIndicator />

      {/* Royal Crimson Heritage Header — Banner & Logo at Top, Info & Links Below */}
      <header ref={navRef} className="bg-[#960000] text-white shadow-md no-print relative z-40">
        {/* Row 1 (Very Top): School Logo aligned Left + Large 3D School Name Banner */}
        <div className="masthead-banner-bg relative w-full border-b border-[#E6B94D]/45 overflow-hidden">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 py-1.5 sm:py-2.5">
            <button
              type="button"
              onClick={() => handleNav('/')}
              aria-label={t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
              className="flex items-center justify-center gap-2 sm:gap-4 lg:gap-6 w-full cursor-pointer group focus:outline-none"
            >
              <SchoolCrest
                size={96}
                className="shrink-0 w-12 h-12 sm:w-[70px] sm:h-[70px] md:w-20 md:h-20 lg:w-24 lg:h-24 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-[1.04]"
              />
              <div className="flex-1 min-w-0 max-w-[820px] xl:max-w-[880px] flex items-center justify-center">
                <img
                  src="/assets/aistudio/Screenshot_20261231_172054_Chrome_2_90315b69.jpg"
                  alt={t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                  loading="eager"
                  decoding="sync"
                  className="masthead-banner-img block w-full h-auto max-h-[115px] sm:max-h-[185px] lg:max-h-[250px] object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                />
              </div>
            </button>
          </div>
        </div>

        {/* Row 2 (Below Banner): Established Info + Single-Line Utility Links */}
        <div className="bg-[#7D0404] border-b border-white/15">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5">
            <div className="flex items-center justify-center lg:justify-start gap-2 text-[11px] sm:text-xs font-semibold text-[#FDE68A] tracking-wide whitespace-nowrap">
              <span>{t('স্থাপিত: ১৯৭২ · EIIN: ১০৭৩৩৫', 'Musapur High School · Estd: 1972 · EIIN: 107335')}</span>
              <span className="hidden md:inline text-[#FDE68A]/60">·</span>
              <span className="hidden md:inline text-white/85 font-medium">
                {t('মুছাপুর, কোম্পানীগঞ্জ, নোয়াখালী', 'Musapur, Companiganj, Noakhali')}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-2.5 sm:gap-x-3.5 gap-y-1 text-[11.5px] sm:text-[13px] font-medium text-white/95">
              {[
                {bn: 'নোটিশ', en: 'Notices', path: '/notices'},
                {bn: 'ইভেন্ট', en: 'News', path: '/events'},
                {bn: 'গ্যালারি', en: 'Gallery', path: '/gallery'},
                {bn: 'যোগাযোগ', en: 'Contact', path: '/contact'},
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNav(link.path)}
                  className="inline-flex items-center gap-1 hover:text-[#FDE68A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FDE68A] shrink-0" aria-hidden="true" />
                  <span>{t(link.bn, link.en)}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1 text-[#FDE68A] hover:text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FDE68A] shrink-0" aria-hidden="true" />
                <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3">
          {/* Row 2: Spacious Crisp White Search Input Bar */}
          <div className="relative max-w-full lg:max-w-2xl mb-3 sm:mb-4">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={t('নোটিশ, শিক্ষক, রুটিন, ফলাফল বা বেতন খুঁজুন...', 'Search notices, teachers, routine, results, or fees...')}
                className="w-full h-12 sm:h-[52px] pl-12 pr-10 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-sm sm:text-[15px] shadow-md outline-none focus:ring-2 focus:ring-[#E6B94D]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-700 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchFocused && searchQuery.trim() && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white text-slate-900 border border-[#E6DDD8] rounded-lg shadow-2xl max-h-72 overflow-y-auto z-50 divide-y divide-slate-100">
                {searchResults.length > 0 ? (
                  searchResults.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#FBF8F6] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-slate-900 truncate">{item.label}</span>
                      <span className="text-xs font-mono text-[#8E0B0B] shrink-0">{item.type}</span>
                    </button>
                  ))
                ) : (
                  <p className="text-center text-sm text-slate-500 py-4">
                    {t('কোনো তথ্য পাওয়া যায়নি।', 'No matching results found.')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mobile Row: Home Page + Hamburger Toggle */}
          <div className="flex lg:hidden items-center justify-between pt-2 pb-2 border-t border-white/15">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="text-base font-medium text-white hover:text-[#FDE68A] tracking-wide cursor-pointer"
            >
              {t('হোম পেজ', 'Home Page')}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={t('মেনু খুলুন বা বন্ধ করুন', 'Toggle menu')}
              aria-expanded={mobileMenuOpen}
              className="px-3 py-1.5 rounded border border-white/30 bg-[#7A0505] hover:bg-[#660404] text-white cursor-pointer transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Stacked Crimson Accordion Navigation (exact reference style) */}
          {mobileMenuOpen && (
            <nav aria-label="Mobile Menu" className="lg:hidden pb-3 space-y-1 border-t border-white/15 pt-2">
              {NAV_GROUPS.filter((g) => g.id !== 'home').map((group) => {
                const isExpanded = expandedMobileGroup === group.id;
                return (
                  <div key={group.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedMobileGroup(isExpanded ? null : group.id)}
                      className="w-full flex items-center gap-2 py-2.5 text-left text-[17px] font-medium text-white hover:text-[#FDE68A] cursor-pointer transition-colors"
                    >
                      <span>{t(group.bn, group.en)}</span>
                      <ChevronDown
                        className={`w-4 h-4 fill-white text-white transition-transform duration-150 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isExpanded && group.items && (
                      <div className="bg-[#760303] border border-[#E6B94D]/45 rounded-xl px-3.5 py-2 my-1.5 space-y-1">
                        {group.items.map((sub) => (
                          <button
                            key={sub.bn}
                            type="button"
                            onClick={() => handleNav(sub.path)}
                            className="flex items-center gap-2 w-full text-left py-2 text-sm font-semibold text-white/95 hover:text-[#FDE68A] border-b border-white/10 last:border-b-0 cursor-pointer"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FDE68A] shrink-0" aria-hidden="true" />
                            <span>{t(sub.bn, sub.en)}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          )}
        </div>

        {/* Desktop Horizontal Dropdown Navigation Bar */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:block bg-[#7D0404] border-t border-white/15"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1">
            {NAV_GROUPS.map((group) => {
              const hasItems = Boolean(group.items && group.items.length > 0);
              const isOpen = openDesktopMenu === group.id;
              const currentPath = route.split('?')[0];
              const isActive =
                (group.path ? group.path.split('?')[0] === currentPath : false) ||
                (group.items?.some((item) => item.path.split('?')[0] === currentPath) ?? false);
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => hasItems && setOpenDesktopMenu(group.id)}
                  onMouseLeave={() => hasItems && setOpenDesktopMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!hasItems && group.path) {
                        handleNav(group.path);
                      } else {
                        setOpenDesktopMenu(isOpen ? null : group.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-3.5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#FDE68A] bg-[#630202]'
                        : 'text-white hover:text-[#FDE68A] hover:bg-[#630202]/70'
                    }`}
                  >
                    <span>{t(group.bn, group.en)}</span>
                    {hasItems && <ChevronDown className="w-3.5 h-3.5 opacity-85" />}
                  </button>

                  {hasItems && isOpen && (
                    <div
                      className={`absolute top-full min-w-[240px] bg-white text-slate-900 border border-[#E6DDD8] rounded-b-lg shadow-xl py-1.5 z-50 ${
                        group.id === 'fees' || group.id === 'achievements' ? 'right-0' : 'left-0'
                      }`}
                    >
                      {group.items!.map((sub) => (
                        <button
                          key={sub.bn}
                          type="button"
                          onClick={() => handleNav(sub.path)}
                          className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-800 hover:bg-[#FDF2F2] hover:text-[#8E0B0B] cursor-pointer whitespace-nowrap"
                        >
                          {t(sub.bn, sub.en)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="flex-1 bg-white">{children}</main>

      {/* Heritage Deep Crimson Footer */}
      <footer className="bg-[#6E0707] text-white border-t-4 border-[#E6B94D] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <SchoolCrest size={50} />
                <div>
                  <div
                    className={
                      lang === 'en'
                        ? 'font-school-wordmark italic text-xl font-semibold text-white leading-tight'
                        : 'font-school-heading text-2xl font-normal leading-tight'
                    }
                  >
                    {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                  </div>
                  <div className="text-xs font-mono text-[#FDE68A] tabular-nums">
                    EIIN: {SCHOOL_INFO.eiin} · MPO: {SCHOOL_INFO.mpo}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <PWAInstallButton variant="ghost" />
                <button
                  type="button"
                  onClick={toggleLang}
                  className="px-3 py-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer transition-colors"
                >
                  {lang === 'bn' ? 'English' : 'বাংলা'}
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-editorial text-sm font-bold text-[#FDE68A] mb-3">
                {t('গুরুত্বপূর্ণ মডিউল', 'Quick Modules')}
              </h3>
              <ul className="space-y-2 text-sm text-white/90">
                {[
                  {path: '/fees', bn: 'স্কুল অটোমেশন ও ফি', en: 'School Automation & Fees'},
                  {path: '/portal?role=admin', bn: 'বিদ্যালয় অ্যাডমিন (প্রধান শিক্ষক)', en: 'School Admin (Headmaster)'},
                  {path: '/portal?role=ict', bn: 'কম্পিউটার শিক্ষক / অপারেটর', en: 'ICT / Portal Operator'},
                  {path: '/portal?role=office', bn: 'অফিস ও হিসাব শাখা', en: 'Office & Accounts'},
                  {path: '/academics', bn: 'ক্লাস রুটিন (Timetable)', en: 'Timetable'},
                  {path: '/attendance', bn: 'উপস্থিতি (Attendance)', en: 'Attendance'},
                  {path: '/people', bn: 'শিক্ষক ও কমিটি', en: 'Faculty & Committee'},
                  {path: '/results', bn: 'ফলাফল ও GPA', en: 'Results & GPA'},
                  {path: '/drive', bn: 'গুগল ড্রাইভ (Google Drive)', en: 'Google Drive'},
                ].map((item) => (
                  <li key={item.bn}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className="hover:text-[#FDE68A] font-medium cursor-pointer transition-colors"
                    >
                      {t(item.bn, item.en)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-editorial text-sm font-bold text-[#FDE68A] mb-3">
                {t('নীতিমালা ও তথ্য', 'Policies & Links')}
              </h3>
              <ul className="space-y-2 text-sm text-white/90">
                {[
                  {path: '/legal/privacy', bn: 'গোপনীয়তা নীতি (Privacy)', en: 'Privacy Policy'},
                  {path: '/legal/terms', bn: 'ব্যবহারের শর্তাবলী (Terms)', en: 'Terms of Use'},
                  {path: '/legal/rti', bn: 'তথ্য অধিকার (RTI)', en: 'Right to Information'},
                  {path: '/about', bn: 'আমাদের সম্পর্কে', en: 'About School'},
                  {path: '/faq', bn: 'জিজ্ঞাসা (FAQ)', en: 'FAQ'},
                ].map((item) => (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className="hover:text-[#FDE68A] font-medium cursor-pointer transition-colors"
                    >
                      {t(item.bn, item.en)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5 text-sm text-white/90">
              <h3 className="font-editorial text-sm font-bold text-[#FDE68A]">
                {t('অফিস যোগাযোগ', 'School Office')}
              </h3>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FDE68A] mt-1 shrink-0" />
                <span>{t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FDE68A] shrink-0" />
                <a href="tel:01746041157" className="font-mono font-bold text-white hover:underline tabular-nums">
                  {SCHOOL_INFO.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FDE68A] shrink-0" />
                <span className="font-mono text-xs">{SCHOOL_INFO.email}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-5 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/80">
            <span>© ২০২৬ {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}</span>
            <span className="font-mono tabular-nums">EIIN {SCHOOL_INFO.eiin} · {SCHOOL_INFO.phoneDisplay}</span>
          </div>
        </div>
      </footer>

      {/* Optional Global Search Modal (triggered from other views) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center p-4 pt-16"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bg-white border border-[#E6DDD8] rounded-xl max-w-xl w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
              <Search className="w-5 h-5 text-[#8E0B0B]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('বেতন, রুটিন, উপস্থিতি, ভিজিটর বা নোটিশ খুঁজুন...', 'Search fees, timetable, attendance...')}
                className="w-full text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-3">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#FDF2F2] flex items-center justify-between cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-900">{item.label}</span>
                  <span className="text-xs font-mono text-[#8E0B0B]">{item.type}</span>
                </button>
              ))}
              {searchQuery.trim() && searchResults.length === 0 && (
                <p className="text-center text-sm text-slate-500 py-4">{t('কিছু পাওয়া যায়নি।', 'No results found.')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Drawer state compatibility */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="bg-[#960000] text-white w-full rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-editorial text-lg font-bold">{t('সব মেনু', 'All Menus')}</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded bg-white/15 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_GROUPS.flatMap((g) => (g.items ? g.items : [{bn: g.bn, en: g.en, path: g.path ?? '/'}])).map((item, i) => (
                <button
                  key={`${item.path}-${i}`}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    handleNav(item.path);
                  }}
                  className="text-left px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                >
                  {t(item.bn, item.en)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Printable Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white text-slate-900 border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl print-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print">
              <span className="text-sm font-extrabold text-[#8E0B0B]">{t('ডকুমেন্ট প্রিন্ট / ডাউনলোড', 'Print / Download Document')}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadDocumentFile(previewDoc)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6DDD8] bg-[#FBF8F6] text-[#8E0B0B] text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('ডাউনলোড', 'Download')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t('প্রিন্ট', 'Print')}</span>
                </button>
                <button type="button" onClick={() => setPreviewDoc(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <SchoolCrest size={48} />
                <div>
                  <h2 className="font-school-wordmark text-xl font-bold text-[#8E0B0B]">
                    {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)} · EIIN {SCHOOL_INFO.eiin} · {SCHOOL_INFO.phoneDisplay}
                  </p>
                </div>
              </div>
              <div>
                {previewDoc.date && <div className="text-xs text-slate-500">{formatDate(previewDoc.date, lang)}</div>}
                <h3 className="font-editorial text-lg font-bold text-slate-900">{previewDoc.title}</h3>
                {previewDoc.subtitle && <p className="text-sm text-slate-600">{previewDoc.subtitle}</p>}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-900 bg-[#FBF8F6] border border-[#E6DDD8] rounded-lg p-4 leading-relaxed">
                {previewDoc.body}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-6 right-4 z-50 space-y-2 max-w-sm no-print">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-lg border shadow-xl text-sm font-bold ${
                toast.tone === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : toast.tone === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
