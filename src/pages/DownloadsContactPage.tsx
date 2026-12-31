import React, {useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileText,
  HelpCircle,
  LayoutGrid,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {FAQ_ITEMS, LEGAL_DOCUMENTS} from '../data/academics';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {categoryLabel, downloadDocumentFile, formatDate} from '../lib/utils';
import {ContactSubmission, LegalDocId} from '../types/school';

export const DownloadsPage: React.FC = () => {
  const {db, lang, t, setPreviewDoc} = useSchool();
  const [cat, setCat] = useState('all');

  const items = db.downloads.filter((d) => cat === 'all' || d.category === cat);

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="ডাউনলোড কর্নার (Downloads)"
        titleEn="Downloads Center"
        subtitleBn="ভর্তি ফরম, ক্লাস রুটিন, সিলেবাস, নীতিমালা ও প্রিন্টযোগ্য ডকুমেন্ট।"
        subtitleEn="Download admission forms, timetables, syllabus guides, and policies."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="flex flex-wrap gap-2">
          {['all', 'form', 'routine', 'syllabus', 'policy'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition-colors ${
                cat === c
                  ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 '
                  : 'bg-white border-[#E6DDD8] text-slate-600 hover:border-[#8E0B0B]/30'
              }`}
            >
              {c === 'all' ? t('সকল ডকুমেন্ট', 'All Files') : categoryLabel(c, lang)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((d) => (
            <div
              key={d.id}
              className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#8E0B0B]">
                    {categoryLabel(d.category, lang)} · {formatDate(d.updatedAt, lang)} · {d.sizeLabel}
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                    {t(d.titleBn, d.titleEn)}
                  </h2>
                </div>
                <FileText className="w-5 h-5 text-[#92400E] shrink-0" />
              </div>

              <p className="text-xs sm:text-sm text-slate-600">{t(d.descriptionBn, d.descriptionEn)}</p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewDoc({
                      title: t(d.titleBn, d.titleEn),
                      date: d.updatedAt,
                      body: t(d.documentBodyBn, d.documentBodyEn),
                      filename: d.id,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF2F2] border border-[#8E0B0B]/30 text-[#8E0B0B] text-xs font-extrabold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t('দেখুন ও প্রিন্ট', 'Preview / Print')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadDocumentFile({
                      title: t(d.titleBn, d.titleEn),
                      date: d.updatedAt,
                      body: t(d.documentBodyBn, d.documentBodyEn),
                      filename: d.id,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs font-extrabold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('ডাউনলোড', 'Download')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const {db, t, submitContact, notify} = useSchool();
  const [type, setType] = useState<ContactSubmission['type']>('contact');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    submitContact({
      type,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      subject: subject.trim() || t('সাধারণ যোগাযোগ', 'General Inquiry'),
      message: message.trim(),
    });
    setName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
    notify(t('আপনার বার্তা সফলভাবে পাঠানো হয়েছে।', 'Message submitted successfully.'), 'success');
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="যোগাযোগ ও অভিযোগ (Contact & RTI)"
        titleEn="Contact & Feedback"
        subtitleBn="অফিস সময়, জরুরি ফোন, প্রত্যয়নপত্রের আবেদন এবং অভিযোগ/তথ্য অধিকার।"
        subtitleEn="School office hours, direct phone, certificate requests, and feedback."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-3">
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
              {t('অফিস ঠিকানা ও যোগাযোগ', 'Official Contact')}
            </h2>
            <div className="space-y-2.5 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8E0B0B] mt-1 shrink-0" />
                <span>{t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#92400E] shrink-0" />
                <a
                  href="tel:01746041157"
                  className="font-mono text-base font-extrabold text-[#8E0B0B] tabular-nums"
                >
                  {SCHOOL_INFO.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#8E0B0B] shrink-0" />
                <span className="font-mono text-xs sm:text-sm">{SCHOOL_INFO.email}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#E6DDD8] text-xs font-bold text-slate-600">
              {t('অফিস সময়:', 'Office Hours:')} {t(db.settings.officeHoursBn, db.settings.officeHoursEn)}
            </div>
          </div>

          <div className="bg-[#FFFBEB] border border-[#E6B94D]/60 rounded-2xl p-5 space-y-1.5">
            <div className="text-sm font-extrabold text-[#78350F]">
              {t('EIIN ও বোর্ড তথ্য', 'Board Affiliation')}
            </div>
            <p className="text-xs text-slate-600 tabular-nums">
              EIIN: {SCHOOL_INFO.eiin} · MPO: {SCHOOL_INFO.mpo} · {t(SCHOOL_INFO.boardBn, SCHOOL_INFO.boardEn)}
            </p>
            <a
              href={SCHOOL_INFO.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-extrabold text-[#8E0B0B] hover:underline pt-1"
            >
              {t('গুগল ম্যাপে অবস্থান দেখুন →', 'Open Campus in Google Maps →')}
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
            {t('বার্তা / আবেদন পাঠান', 'Send Message or Request')}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {id: 'contact', bn: 'সাধারণ', en: 'Contact'},
              {id: 'certificate', bn: 'প্রত্যয়নপত্র', en: 'Certificate'},
              {id: 'complaint', bn: 'অভিযোগ', en: 'Grievance'},
              {id: 'rti', bn: 'তথ্য অধিকার', en: 'RTI'},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setType(item.id as ContactSubmission['type'])}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                  type === item.id
                    ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 '
                    : 'bg-white border-[#E6DDD8] text-slate-600'
                }`}
              >
                {t(item.bn, item.en)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('আপনার নাম *', 'Your Name *')}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t('মোবাইল নম্বর *', 'Mobile Number *')}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono outline-none focus:border-[#8E0B0B]/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('ইমেইল (ঐচ্ছিক)', 'Email (optional)')}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t('বিষয়', 'Subject')}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
          </div>

          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('বিস্তারিত লিখুন... *', 'Write your message... *')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>{t('বার্তা জমা দিন', 'Submit Message')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const {t} = useSchool();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="সাধারণ জিজ্ঞাসা (FAQ)"
        titleEn="Frequently Asked Questions"
        subtitleBn="ভর্তি, শাখা বিন্যাস, ফলাফল, EIIN ও অফিস সংক্রান্ত সচরাচর জিজ্ঞাসিত প্রশ্ন।"
        subtitleEn="Common questions about admissions, sections, results, and office hours."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={idx} className="bg-white border border-[#E6DDD8] rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5 text-sm sm:text-base font-extrabold text-[#8E0B0B]">
                  <HelpCircle className="w-4 h-4 text-[#92400E] shrink-0" />
                  <span>{t(item.qBn, item.qEn)}</span>
                </span>
                {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
              </button>
              {open && (
                <div className="px-5 pb-4 pt-2 text-sm text-slate-600 leading-relaxed border-t border-[#E6DDD8]">
                  {t(item.aBn, item.aEn)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{docId: LegalDocId}> = ({docId}) => {
  const {t} = useSchool();
  const doc = LEGAL_DOCUMENTS[docId];

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn={doc.titleBn}
        titleEn={doc.titleEn}
        subtitleBn={doc.updatedBn}
        subtitleEn={doc.updatedEn}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-4">
        {doc.sections.map((sec, idx) => (
          <section key={idx} className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-2">
            <h2 className="text-base sm:text-lg font-extrabold text-[#8E0B0B]">
              {t(sec.headingBn, sec.headingEn)}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t(sec.bodyBn, sec.bodyEn)}</p>
          </section>
        ))}
      </div>
    </div>
  );
};

export const BlueprintPage: React.FC = () => {
  const {t, navigate} = useSchool();
  const routes = [
    {path: '/', bn: 'স্মার্ট অ্যাপ ড্যাশবোর্ড', en: 'Smart Dashboard'},
    {path: '/academics', bn: 'ক্লাস রুটিন ও টিচার ফ্যাকাল্টি', en: 'Timetable & Faculty'},
    {path: '/attendance', bn: 'দৈনিক ও বিষয়ভিত্তিক উপস্থিতি', en: 'Attendance (Day/Subject Wise)'},
    {path: '/geofence', bn: 'ক্যাম্পাস জিও ফেন্সিং চেক-ইন', en: 'Geo Fencing Campus Map'},
    {path: '/visitors', bn: 'ভিজিটর লগ (প্রবেশ/প্রস্থান)', en: 'Visitor Logs'},
    {path: '/events', bn: 'ইভেন্ট ও ক্যালেন্ডার', en: 'Events & Calendar'},
    {path: '/gallery', bn: 'ক্যাম্পাস ফটো গ্যালারি', en: 'Photo Gallery'},
    {path: '/admission', bn: 'অনলাইন ভর্তি আবেদন', en: 'Online Admission'},
    {path: '/results', bn: 'ফলাফল ও GPA নম্বরপত্র', en: 'Results & Marksheet'},
    {path: '/mcq', bn: 'MCQ / OMR উত্তরপত্র মূল্যায়ন', en: 'MCQ OMR Checker'},
    {path: '/homework', bn: 'হোমওয়ার্ক ও ডিজিটাল আইডি কার্ড', en: 'Homework & Student ID Card'},
    {path: '/notices', bn: 'নোটিশ বোর্ড', en: 'Notice Board'},
    {path: '/people', bn: 'শিক্ষকমণ্ডলী ও কমিটি', en: 'Teachers & Committee'},
    {path: '/about', bn: 'আমাদের সম্পর্কে', en: 'About School'},
    {path: '/downloads', bn: 'ডাউনলোড কর্নার', en: 'Downloads'},
    {path: '/contact', bn: 'যোগাযোগ ও অভিযোগ', en: 'Contact & RTI'},
    {path: '/portal', bn: 'পোর্টাল লগইন (৪টি ভূমিকা)', en: '4-Role Portal Login'},
  ];

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="স্মার্ট স্কুল অ্যাপ সাইটম্যাপ"
        titleEn="Smart School App Sitemap"
        subtitleBn="মুছাপুর উচ্চ বিদ্যালয় স্মার্ট অ্যাপের সব মডিউল ও পেজের তালিকা।"
        subtitleEn="Complete directory of every smart school module and page."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {routes.map((r) => (
            <button
              key={r.path}
              type="button"
              onClick={() => navigate(r.path)}
              className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B]/30 rounded-2xl p-4 flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <div>
                <div className="text-sm font-extrabold text-slate-900">{t(r.bn, r.en)}</div>
                <div className="text-xs font-mono text-[#8E0B0B]">{r.path}</div>
              </div>
              <LayoutGrid className="w-4 h-4 text-[#92400E] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const {t, navigate} = useSchool();
  return (
    <div className="bg-app-doodle py-16 px-4">
      <div className="max-w-md mx-auto bg-white border border-[#E6DDD8] rounded-3xl p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#92400E] mx-auto" />
        <h1 className="font-editorial text-2xl font-extrabold text-[#8E0B0B]">
          {t('পৃষ্ঠাটি পাওয়া যায়নি', 'Page Not Found')}
        </h1>
        <p className="text-sm text-slate-600">
          {t('আপনি যে ঠিকানায় যেতে চাইছেন তা খুঁজে পাওয়া যায়নি।', 'The requested route does not exist.')}
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-6 py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-sm font-extrabold cursor-pointer"
        >
          {t('মূল ড্যাশবোর্ডে ফিরুন', 'Back to Dashboard')}
        </button>
      </div>
    </div>
  );
};
