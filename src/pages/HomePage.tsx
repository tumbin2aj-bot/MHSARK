import React, {useMemo} from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckSquare,
  ClipboardList,
  Download,
  FileCheck2,
  Fingerprint,
  GraduationCap,
  HardDrive,
  IdCard,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Phone,
  Receipt,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {SafeImage} from '../components/SchoolCrest';
import {SCHOOL_IMAGES, SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {categoryLabel, fmtNum, formatDate} from '../lib/utils';

export const HomePage: React.FC = () => {
  const {db, lang, t, navigate, setPreviewDoc} = useSchool();

  const feeStats = useMemo(() => {
    let collected = 0;
    let activeDue = 0;
    db.fees.forEach((f) => {
      collected += typeof f.paidAmount === 'number' ? f.paidAmount : f.status === 'paid' ? f.amount : 0;
      if (!f.dueCleared) {
        activeDue += typeof f.dueAmount === 'number' ? f.dueAmount : f.status === 'due' ? f.amount : 0;
      }
    });
    return {collected, activeDue};
  }, [db.fees]);

  const modules = [
    {path: '/fees', icon: Receipt, bn: 'বেতন ও পরীক্ষার ফি', en: 'Fees & Receipt'},
    {path: '/admission', icon: UserCheck, bn: 'ভর্তি আবেদন', en: 'Admissions'},
    {path: '/academics', icon: Calendar, bn: 'ক্লাস রুটিন', en: 'Timetable'},
    {path: '/attendance', icon: CheckSquare, bn: 'উপস্থিতি', en: 'Attendance'},
    {path: '/results', icon: FileCheck2, bn: 'ফলাফল ও GPA', en: 'Exams & GPA'},
    {path: '/people', icon: Users, bn: 'শিক্ষক ও কমিটি', en: 'Faculty & Committee'},
    {path: '/events', icon: CalendarCheck, bn: 'ইভেন্ট', en: 'Events'},
    {path: '/gallery', icon: ImageIcon, bn: 'গ্যালারি', en: 'Gallery'},
    {path: '/geofence', icon: Fingerprint, bn: 'জিও ফেন্সিং', en: 'Geo Fencing'},
    {path: '/visitors', icon: ClipboardList, bn: 'ভিজিটর লগ', en: 'Visitor Logs'},
    {path: '/notices', icon: Bell, bn: 'নোটিশ বোর্ড', en: 'Notifications'},
    {path: '/mcq', icon: GraduationCap, bn: 'MCQ / OMR', en: 'MCQ Prep'},
    {path: '/homework', icon: BookOpen, bn: 'হোমওয়ার্ক', en: 'Homework'},
    {path: '/homework', icon: IdCard, bn: 'আইডি কার্ড', en: 'ID Card'},
    {path: '/downloads', icon: Download, bn: 'ডাউনলোড', en: 'Downloads'},
    {path: '/contact', icon: MessageSquare, bn: 'যোগাযোগ', en: 'Contact'},
    {path: '/drive', icon: HardDrive, bn: 'গুগল ড্রাইভ', en: 'Google Drive'},
    {path: '/portal', icon: ShieldCheck, bn: 'পোর্টাল লগইন', en: 'Admin / Login'},
  ];

  return (
    <div className="bg-white text-slate-900">
      {/* Editorial Admission Guidelines Hero Section — echoing reference screenshot */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 border-b border-[#E6DDD8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#8E0B0B] leading-[1.15] tracking-tight">
              {t('ভর্তি নির্দেশিকা', 'Admission Guidelines')}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
              {t(
                `${SCHOOL_INFO.nameBn} (${SCHOOL_INFO.addressBn}) — স্থাপিত ১৯৭২, স্বীকৃতি ১৯৮৬, EIIN: ${SCHOOL_INFO.eiin}, MPO: ${SCHOOL_INFO.mpo}। ২০২৭ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে অনলাইনে ভর্তি আবেদন, বেতন ও পরীক্ষার ফি পরিশোধ, ফলাফল ও ডিজিটাল রসিদ এখন একই পোর্টালে।`,
                `${SCHOOL_INFO.nameEn} (${SCHOOL_INFO.addressEn}) — Founded 1972, Recognized 1986, EIIN: ${SCHOOL_INFO.eiin}, MPO: ${SCHOOL_INFO.mpo}. Online admissions for Session 2027, monthly tuition & exam fee payment, live due tracking, and GPA results unified in one portal.`
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-1">
              <div className="p-3.5 rounded-lg bg-[#FBF8F6] border border-[#E6DDD8]">
                <div className="font-bold text-[#8E0B0B]">{t('৮ম শ্রেণি', 'Class 8')}</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {t('২টি শাখা: শাখা ক ও শাখা খ', '2 Sections: Section A & B')}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FBF8F6] border border-[#E6DDD8]">
                <div className="font-bold text-[#8E0B0B]">{t('৯ম–১০ম শ্রেণি', 'Classes 9–10')}</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {t('ক (বিজ্ঞান ও বাণিজ্য) · খ (মানবিক)', 'Sec A (Sci/Bus) · Sec B (Hum)')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/admission')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t('অনলাইন ভর্তি আবেদন', 'Apply for Admission')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/fees')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E6B94D] hover:bg-[#D4A437] text-[#3A1E00] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Receipt className="w-4 h-4" />
                <span>{t('বেতন ও পরীক্ষার ফি', 'Pay Tuition & Fees')}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#8E0B0B]" />
                {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}
              </span>
              <a
                href={`tel:${SCHOOL_INFO.phoneDisplay}`}
                className="inline-flex items-center gap-1.5 font-mono font-bold text-[#8E0B0B] hover:underline tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {SCHOOL_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Framed Campus Visual */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-xl overflow-hidden border border-[#E6DDD8] shadow-sm bg-[#FBF8F6] aspect-[16/10]">
              <SafeImage
                src={SCHOOL_IMAGES.heroCampus}
                alt={t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600 px-1">
              <span className="font-semibold text-[#8E0B0B] flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                {t('২২৪ শতাংশ সবুজ ক্যাম্পাস · কুমিল্লা শিক্ষা বোর্ড', '224 Decimals Campus · Cumilla Board')}
              </span>
              <span className="font-mono tabular-nums">EIIN {SCHOOL_INFO.eiin}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid: Smart Modules + Notices + Summary */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* All School Modules Directory */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b-2 border-[#8E0B0B]">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#8E0B0B]">
                {t('ডিজিটাল সেবা ও মডিউলসমূহ', 'Digital School Services')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {t('বেতন ও রসিদ, রুটিন, উপস্থিতি, শিক্ষক ও কমিটি, ফলাফল ও ভর্তি সব এক জায়গায়', 'Quick access to Fees, Timetable, Attendance, Faculty, Results & Admissions')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="text-xs sm:text-sm font-bold text-[#8E0B0B] hover:underline cursor-pointer"
            >
              {t('বিদ্যালয় পরিচিতি →', 'About School →')}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {modules.map((m, idx) => {
              const Icon = m.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => navigate(m.path)}
                  className="flex flex-col items-center text-center p-4 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-white hover:border-[#8E0B0B] hover:shadow-md transition-all group cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#8E0B0B]/10 group-hover:bg-[#8E0B0B] text-[#8E0B0B] group-hover:text-white flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="mt-2.5 text-xs font-bold text-slate-900 group-hover:text-[#8E0B0B] leading-tight">
                    {t(m.bn, m.en)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notices + Live Campus Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E6DDD8] rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD8]">
              <h2 className="font-editorial text-2xl font-bold text-[#8E0B0B]">
                {t('সর্বশেষ নোটিশ বোর্ড', 'Recent Notices')}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/notices')}
                className="text-xs font-bold text-[#8E0B0B] hover:underline cursor-pointer"
              >
                {t('সব দেখুন →', 'View All →')}
              </button>
            </div>
            <div className="divide-y divide-[#E6DDD8]">
              {db.notices.slice(0, 4).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() =>
                    setPreviewDoc({
                      title: t(n.titleBn, n.titleEn),
                      subtitle: n.issuedBy,
                      memoNo: n.memoNo,
                      date: n.date,
                      body: t(n.bodyBn, n.bodyEn),
                      filename: n.id,
                    })
                  }
                  className="w-full text-left py-4 first:pt-4 last:pb-1 hover:bg-[#FBF8F6] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-slate-500 tabular-nums">
                    {formatDate(n.date, lang)} · {categoryLabel(n.category, lang)} ·{' '}
                    <span className="font-mono text-[#8E0B0B]">{n.memoNo}</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                    {t(n.titleBn, n.titleEn)}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                    {t(n.summaryBn, n.summaryEn)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD8]">
              <h2 className="font-editorial text-2xl font-bold text-[#8E0B0B]">
                {t('বিদ্যালয় পরিসংখ্যান', 'Campus Summary')}
              </h2>
              <span className="text-xs font-mono font-semibold text-slate-500">2026</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/fees')}
                className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B] rounded-lg p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-semibold text-slate-600">{t('মোট বেতন আদায়', 'Fees Collected')}</div>
                <div className="font-editorial text-2xl font-bold text-emerald-800 tabular-nums mt-1">
                  ৳{fmtNum(feeStats.collected, lang)}
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate('/fees')}
                className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B] rounded-lg p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-semibold text-slate-600">{t('সক্রিয় বকেয়া', 'Active Dues')}</div>
                <div className="font-editorial text-2xl font-bold text-amber-700 tabular-nums mt-1">
                  ৳{fmtNum(feeStats.activeDue, lang)}
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate('/people')}
                className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B] rounded-lg p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-semibold text-slate-600">{t('শিক্ষক ও কমিটি', 'Faculty & Comm.')}</div>
                <div className="font-editorial text-2xl font-bold text-[#8E0B0B] tabular-nums mt-1">
                  {fmtNum(db.teachers.length + db.committee.length, lang)}
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate('/admission')}
                className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B] rounded-lg p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-semibold text-slate-600">{t('ভর্তি আবেদন', 'Admissions')}</div>
                <div className="font-editorial text-2xl font-bold text-[#8E0B0B] tabular-nums mt-1">
                  {fmtNum(db.admissions.length, lang)}
                </div>
              </button>
            </div>

            <div className="pt-2 border-t border-[#E6DDD8] flex items-center justify-between text-xs text-slate-600">
              <span>{t('অফিস সময়', 'Office Hours')}</span>
              <span className="font-semibold text-slate-900">
                {t(db.settings.officeHoursBn, db.settings.officeHoursEn)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
