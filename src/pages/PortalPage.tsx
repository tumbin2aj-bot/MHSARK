import React, {useEffect, useMemo, useState} from 'react';
import {
  Bell,
  Calendar,
  Camera,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  Lock,
  LogOut,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Settings,
  Shield,
  Trash2,
  Upload,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SafeImage, SchoolCrest} from '../components/SchoolCrest';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {
  classLabel,
  compressImageFile,
  fmtNum,
  formatDate,
  getInitials,
  groupLabel,
  makeSubject,
  sectionLabel,
  summarizeResult,
  todayIso,
} from '../lib/utils';
import {PortalUser, UserRole} from '../types/school';

const PASSWORDS_STORAGE_KEY = 'mhs_portal_passwords_v1';

const DEFAULT_PASSWORDS: Record<string, string> = {
  admin: 'mhs107335',
  ict: 'ict107335',
  office: 'off107335',
  teacher: 'mhs123',
  student: 'std123',
};

const PORTAL_ACCOUNTS: {
  username: string;
  defaultPass: string;
  roleTitleBn: string;
  roleTitleEn: string;
  user: PortalUser;
}[] = [
  {
    username: 'admin',
    defaultPass: DEFAULT_PASSWORDS.admin,
    roleTitleBn: 'অ্যাডমিন / প্রধান শিক্ষক',
    roleTitleEn: 'Admin / Headmaster',
    user: {
      id: 'u-admin',
      username: 'admin',
      role: 'admin',
      nameBn: 'মোঃ শাহাব উদ্দিন',
      nameEn: 'Md. Shahab Uddin',
      subtitleBn: 'বিদ্যালয় অ্যাডমিন · প্রধান শিক্ষক (ভারপ্রাপ্ত)',
      subtitleEn: 'School Admin · Head Teacher (Acting)',
    },
  },
  {
    username: 'ict',
    defaultPass: DEFAULT_PASSWORDS.ict,
    roleTitleBn: 'কম্পিউটার শিক্ষক / অপারেটর',
    roleTitleEn: 'ICT Teacher / Operator',
    user: {
      id: 'u-ict',
      username: 'ict',
      role: 'ict',
      nameBn: 'আবদুর রহমান',
      nameEn: 'Abdur Rahman',
      subtitleBn: 'তথ্য ও যোগাযোগ প্রযুক্তি · পোর্টাল অপারেটর',
      subtitleEn: 'ICT · Portal Operator',
    },
  },
  {
    username: 'office',
    defaultPass: DEFAULT_PASSWORDS.office,
    roleTitleBn: 'অফিস ও হিসাব শাখা',
    roleTitleEn: 'Office & Accounts',
    user: {
      id: 'u-office',
      username: 'office',
      role: 'office',
      nameBn: 'এস.এম ছায়েফ উল্যা',
      nameEn: 'S.M. Sayef Ullah',
      subtitleBn: 'অফিস সহকারী কাম-হিসাব সহকারী',
      subtitleEn: 'Office Assistant-cum-Accountant',
    },
  },
  {
    username: 'teacher',
    defaultPass: DEFAULT_PASSWORDS.teacher,
    roleTitleBn: 'শিক্ষক পোর্টাল (সকল শিক্ষক)',
    roleTitleEn: 'Teacher Portal (All Faculty)',
    user: {
      id: 'u-teacher',
      username: 'teacher',
      role: 'teacher',
      nameBn: 'শিক্ষক পোর্টাল',
      nameEn: 'Teacher Portal',
      subtitleBn: 'সকল শিক্ষকের জন্য · তালিকা থেকে নাম বাছাই করুন',
      subtitleEn: 'For all faculty · pick your name inside',
    },
  },
  {
    username: 'student',
    defaultPass: DEFAULT_PASSWORDS.student,
    roleTitleBn: 'শিক্ষার্থী ও অভিভাবক পোর্টাল',
    roleTitleEn: 'Student & Guardian Portal',
    user: {
      id: 'u-student',
      username: 'student',
      role: 'student',
      nameBn: 'শিক্ষার্থী ও অভিভাবক পোর্টাল',
      nameEn: 'Student & Guardian Portal',
      subtitleBn: 'শিক্ষার্থীর নাম এখনো যুক্ত করা হয়নি',
      subtitleEn: 'Student profile not added yet',
    },
  },
];

function loadPasswords(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PASSWORDS_STORAGE_KEY);
    if (!raw) return {...DEFAULT_PASSWORDS};
    return {...DEFAULT_PASSWORDS, ...(JSON.parse(raw) as Record<string, string>)};
  } catch {
    return {...DEFAULT_PASSWORDS};
  }
}

export const PortalPage: React.FC = () => {
  const {
    db,
    lang,
    t,
    route,
    user,
    loginDemo,
    logout,
    notify,
    setPreviewDoc,
    navigate,
    addNotice,
    deleteNotice,
    addTeacher,
    updateTeacherPhoto,
    deleteTeacher,
    addCommitteeMember,
    deleteCommitteeMember,
    addEvent,
    deleteEvent,
    addGalleryItem,
    deleteGalleryItem,
    updateAdmissionStatus,
    toggleSubmissionStatus,
    upsertResult,
    updateSettings,
    exportBackup,
    importBackup,
    resetDemoData,
  } = useSchool();

  const requestedRole = useMemo<UserRole | null>(() => {
    const queryStr = route.split('?')[1] || '';
    const r = new URLSearchParams(queryStr).get('role');
    if (r === 'admin' || r === 'ict' || r === 'office' || r === 'teacher' || r === 'student') return r;
    return null;
  }, [route]);

  const [passwords, setPasswords] = useState<Record<string, string>>(() => loadPasswords());
  const [username, setUsername] = useState(() => requestedRole ?? '');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [dismissRolePrompt, setDismissRolePrompt] = useState(false);

  useEffect(() => {
    setDismissRolePrompt(false);
    if (requestedRole) {
      setUsername(requestedRole);
      setPassword('');
    }
  }, [requestedRole]);

  const [markNameBn, setMarkNameBn] = useState('');
  const [markClass, setMarkClass] = useState<'6' | '7' | '8' | '9' | '10'>('9');
  const [markSection, setMarkSection] = useState<'ক' | 'খ'>('ক');
  const [markGroup, setMarkGroup] = useState<'science' | 'business' | 'humanities'>('science');
  const [markRoll, setMarkRoll] = useState('');
  const [markBn, setMarkBn] = useState('72');
  const [markEn, setMarkEn] = useState('78');
  const [markMath, setMarkMath] = useState('84');
  const [markExtra, setMarkExtra] = useState('80');

  const [adminTab, setAdminTab] = useState<
    'overview' | 'notices' | 'admissions' | 'teachers' | 'events' | 'gallery' | 'inbox' | 'settings'
  >('overview');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMemo, setNoticeMemo] = useState('মুউবি/নোটিশ/২০২৬/৫০');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [tSerial, setTSerial] = useState('');
  const [tNameBn, setTNameBn] = useState('');
  const [tSubBn, setTSubBn] = useState('');
  const [tIndexNo, setTIndexNo] = useState('');
  const [tJoiningDate, setTJoiningDate] = useState('');
  const [tPhoto, setTPhoto] = useState('');
  const [onlyEmptyBulk, setOnlyEmptyBulk] = useState(true);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [cNameBn, setCNameBn] = useState('');
  const [cPosBn, setCPosBn] = useState('');
  const [cTerm, setCTerm] = useState('২০২৫–২০২৭');
  const [cPhone, setCPhone] = useState('');
  const [cPhoto, setCPhoto] = useState('');
  const [evTitleBn, setEvTitleBn] = useState('');
  const [evDate, setEvDate] = useState(todayIso());
  const [gTitleBn, setGTitleBn] = useState('');
  const [gImageData, setGImageData] = useState('');

  const savePassword = (key: string, nextPass: string) => {
    const trimmed = nextPass.trim();
    if (!trimmed) {
      notify(t('পাসওয়ার্ড খালি রাখা যাবে না।', 'Password cannot be empty.'), 'error');
      return;
    }
    setPasswords((prev) => {
      const updated = {...prev, [key]: trimmed};
      try {
        localStorage.setItem(PASSWORDS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    notify(t(`${key} পাসওয়ার্ড হালনাগাদ হয়েছে।`, `Password updated for ${key}.`), 'success');
  };

  const resetPasswords = () => {
    setPasswords({...DEFAULT_PASSWORDS});
    try {
      localStorage.removeItem(PASSWORDS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    notify(t('সব পাসওয়ার্ড পূর্বের অবস্থায় ফিরে গেছে।', 'Default passwords restored.'), 'info');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      notify(t('শর্তাবলী ও গোপনীয়তা নীতিতে টিক চিহ্ন দিন।', 'Please accept Terms & Privacy Policy.'), 'error');
      return;
    }
    const normalizedUser = username.trim().toLowerCase();
    const match = PORTAL_ACCOUNTS.find((a) => {
      const validPass = passwords[a.username] ?? a.defaultPass;
      return a.username.toLowerCase() === normalizedUser && validPass === password.trim();
    });
    if (!match) {
      notify(t('ভুল ইউজারনেম বা পাসওয়ার্ড। সঠিক তথ্য দিন অথবা নিচের কার্ডে ট্যাপ করুন।', 'Invalid credentials.'), 'error');
      return;
    }
    setDismissRolePrompt(true);
    loginDemo(match.user);
  };

  const roleMismatch =
    Boolean(user && requestedRole && !dismissRolePrompt && user.role !== requestedRole);
  const targetAccount = requestedRole
    ? PORTAL_ACCOUNTS.find((a) => a.username === requestedRole)
    : undefined;

  if (!user || roleMismatch) {
    return (
      <div className="bg-app-doodle min-h-[82vh]">
        <PageHeader
          titleBn={targetAccount ? `${targetAccount.roleTitleBn} লগইন` : 'লগইন পোর্টাল (Login)'}
          titleEn={targetAccount ? `${targetAccount.roleTitleEn} Login` : 'Smart School Login'}
          subtitleBn={
            targetAccount
              ? `${targetAccount.user.nameBn} — ${targetAccount.user.subtitleBn}`
              : 'আপনার নির্ধারিত রোল অনুযায়ী ইউজারনেম ও পাসওয়ার্ড দিয়ে প্রবেশ করুন'
          }
          subtitleEn={
            targetAccount
              ? `${targetAccount.user.nameEn} — ${targetAccount.user.subtitleEn}`
              : 'Sign in with your assigned role account'
          }
        />

        {roleMismatch && user && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="bg-[#FFFBEB] border border-[#E6B94D]/70 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-[#78350F] font-semibold">
                {t(
                  `বর্তমানে আপনি "${user.nameBn}" হিসেবে লগইন আছেন। নতুন ভূমিকায় ঢুকতে নিচে লগইন করুন।`,
                  `Currently signed in as "${user.nameEn}". Sign in below to switch roles.`,
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDismissRolePrompt(true)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#E6B94D]/70 text-xs font-bold text-[#78350F] cursor-pointer"
                >
                  {t('আগের ড্যাশবোর্ডে ফিরুন', 'Return to current')}
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="px-3 py-1.5 rounded-xl bg-[#8E0B0B] text-white text-xs font-bold cursor-pointer"
                >
                  {t('লগআউট', 'Logout')}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white border border-[#E6DDD8] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-[#FDF2F2] border border-[#8E0B0B]/30 flex items-center justify-center">
                <SchoolCrest size={48} />
              </div>
              <h2 className="font-editorial text-2xl font-extrabold text-[#8E0B0B]">
                {t('স্বাগতম! (Welcome)', 'Welcome!')}
              </h2>
              <p className="text-xs font-bold text-[#92400E]">
                {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)} · {SCHOOL_INFO.phoneDisplay}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">{t('ইউজারনেম (Username)', 'Username')}</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('যেমন: admin', 'e.g. admin')}
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono outline-none focus:border-[#8E0B0B]/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">{t('পাসওয়ার্ড (Password)', 'Password')}</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('পাসওয়ার্ড লিখুন', 'Enter password')}
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono outline-none focus:border-[#8E0B0B]/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#8E0B0B] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#8E0B0B] rounded"
                  />
                  <span>{t('লগইন মনে রাখুন (Remember Me)', 'Remember Me')}</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 accent-[#8E0B0B] rounded"
                  />
                  <span>
                    {t('আমি ', 'I accept ')}
                    <button type="button" onClick={() => navigate('/legal/terms')} className="text-[#8E0B0B] underline font-bold cursor-pointer">
                      {t('শর্তাবলী', 'Terms and Condition')}
                    </button>
                    {' & '}
                    <button type="button" onClick={() => navigate('/legal/privacy')} className="text-[#8E0B0B] underline font-bold cursor-pointer">
                      {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                    </button>
                    {t(' মেনে নিচ্ছি।', '')}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm sm:text-base cursor-pointer transition-colors"
              >
                {t('লগইন করুন (Login)', 'Login')}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() =>
                    notify(t(`পাসওয়ার্ড সহায়তার জন্য অফিস ফোনে কল করুন: ${SCHOOL_INFO.phoneDisplay}`, `Call office: ${SCHOOL_INFO.phoneDisplay}`), 'info')
                  }
                  className="text-xs font-bold text-[#8E0B0B] hover:underline cursor-pointer"
                >
                  {t('পাসওয়ার্ড ভুলে গেছেন? (Forgot Password?)', 'Forgot Password?')}
                </button>
              </div>
            </form>
          </div>

          {/* 1-Click Role Launcher */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#8E0B0B]">
                {t('১-ক্লিক রোল ভিত্তিক প্রবেশ (Demo Access)', '1-Click Role Access')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {t('নিচের যেকোনো ভূমিকায় ট্যাপ করে সরাসরি ড্যাশবোর্ড ব্যবহার করুন:', 'Tap any role card to open its dashboard immediately:')}
              </p>
              <div className="grid grid-cols-1 gap-3">
                {PORTAL_ACCOUNTS.map((acc) => {
                  const isHighlighted =
                    requestedRole ? acc.username === requestedRole : acc.user.role === 'admin';
                  const activePass = passwords[acc.username] ?? acc.defaultPass;
                  return (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => {
                        setUsername(acc.username);
                        setPassword(activePass);
                        setDismissRolePrompt(true);
                        loginDemo(acc.user);
                      }}
                      className={`text-left rounded-xl p-4 cursor-pointer transition-colors border flex items-start justify-between gap-3 ${
                        isHighlighted
                          ? 'bg-[#FDF2F2] hover:bg-[#FEE2E2]/80 border-[#8E0B0B]/45'
                          : 'bg-[#FBF8F6] hover:bg-[#FDF2F2] border-[#E6DDD8] hover:border-[#8E0B0B]/30'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-extrabold ${isHighlighted ? 'text-[#8E0B0B]' : 'text-slate-900'}`}>
                          {t(acc.roleTitleBn, acc.roleTitleEn)}
                        </div>
                        <div className="text-xs font-bold text-slate-700 mt-0.5">
                          {t(acc.user.nameBn, acc.user.nameEn)}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {t(acc.user.subtitleBn, acc.user.subtitleEn)}
                        </div>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-[#E6DDD8] text-[11px] font-mono font-bold text-[#92400E] whitespace-nowrap">
                        {acc.username} / {activePass}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasStudentProfile = Boolean(user.classLevel && user.roll);
  const myResult = hasStudentProfile
    ? db.results.find((r) => r.classLevel === user.classLevel && r.roll === user.roll)
    : undefined;
  const mySummary = myResult ? summarizeResult(myResult) : null;
  const myFees = hasStudentProfile
    ? db.fees.filter((f) => f.classLevel === user.classLevel && f.roll === user.roll)
    : [];

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn={user.nameBn}
        titleEn={user.nameEn}
        subtitleBn={user.subtitleBn}
        subtitleEn={user.subtitleEn}
        rightSlot={
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FDF2F2] border border-[#8E0B0B]/35 text-[#8E0B0B] text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('লগআউট', 'Logout')}</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* STUDENT / GUARDIAN DASHBOARD */}
        {(user.role === 'student' || user.role === 'guardian') && (
          <div className="space-y-6">
            {!hasStudentProfile && (
              <div className="bg-[#FFFBEB] border border-[#E6B94D]/70 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-[#78350F] font-semibold">
                  {t(
                    'শিক্ষার্থীর নাম ও রোল এখনো ইনপুট দেওয়া হয়নি। অ্যাডমিন প্যানেলে যেতে লগআউট করে admin দিয়ে লগইন করুন।',
                    'Student name and roll have not been entered yet. Log out and sign in with admin to manage school data.',
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => logout(t('লগআউট হয়েছে। এখন admin দিয়ে লগইন করুন।', 'Signed out. Sign in with admin.'))}
                  className="px-3.5 py-2 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  {t('অ্যাডমিন লগইনে যান', 'Switch to Admin Login')}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="text-xs font-bold text-[#8E0B0B]">{t('সর্বশেষ GPA', 'Latest GPA')}</div>
                <div className="font-editorial text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  {mySummary ? `${mySummary.gpa.toFixed(2)} (${mySummary.letter})` : '—'}
                </div>
                <button type="button" onClick={() => navigate('/results')} className="text-xs font-bold text-[#92400E] mt-2 cursor-pointer">
                  {t('নম্বরপত্র দেখুন →', 'Open Marksheet →')}
                </button>
              </div>
              <div className="bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-2xl p-5">
                <div className="text-xs font-bold text-[#8E0B0B]">{t('উপস্থিতি', 'Attendance')}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] mt-1 tabular-nums">
                  {hasStudentProfile && user.roll
                    ? `${fmtNum(db.attendance.filter((a) => a.presentRolls.includes(user.roll!)).length, lang)} / ${fmtNum(db.attendance.length, lang)}`
                    : '—'}
                </div>
              </div>
              <div className="bg-[#FFFBEB] border border-[#E6B94D]/60 rounded-2xl p-5">
                <div className="text-xs font-bold text-[#92400E]">{t('হোমওয়ার্ক ও আইডি', 'Homework & ID')}</div>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  {user.classLevel ? classLabel(user.classLevel, lang) : t('তথ্য যুক্ত হয়নি', 'Not assigned')}
                </div>
                <button type="button" onClick={() => navigate('/homework')} className="text-xs font-bold text-[#8E0B0B] mt-2 cursor-pointer">
                  {t('হোমওয়ার্ক ও আইডি খুলুন →', 'Open Homework →')}
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E6DDD8] rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 bg-[#FBF8F6] border-b border-[#E6DDD8] flex items-center justify-between gap-3">
                <span className="font-extrabold text-[#8E0B0B] text-sm">
                  {t('বেতন ও ফি রসিদ', 'Fee Ledger & Receipts')}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/fees')}
                  className="text-xs font-bold text-[#8E0B0B] hover:underline cursor-pointer"
                >
                  {t('বেতন পরিশোধ করুন →', 'Pay Fees →')}
                </button>
              </div>
              {myFees.length === 0 ? (
                <div className="px-5 py-6 text-center text-xs sm:text-sm text-slate-500">
                  {t('কোনো শিক্ষার্থীর তথ্য এখনো যুক্ত করা হয়নি।', 'No student fee records linked yet.')}
                </div>
              ) : (
                <div className="divide-y divide-[#E6DDD8]/70 text-sm">
                  {myFees.map((f) => {
                    const due = typeof f.dueAmount === 'number' ? f.dueAmount : f.status === 'due' ? f.amount : 0;
                    const paid = typeof f.paidAmount === 'number' ? f.paidAmount : f.status === 'paid' ? f.amount : 0;
                    return (
                      <div key={f.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{t(f.monthBn, f.monthEn)}</div>
                          <div className="text-xs font-mono text-slate-500 tabular-nums">
                            {t('মোট', 'Total')} ৳{fmtNum(f.amount, lang)} · {t('জমা', 'Paid')} ৳{fmtNum(paid, lang)}
                            {due > 0 && !f.dueCleared ? ` · ${t('বকেয়া', 'Due')} ৳${fmtNum(due, lang)}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/fees')}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            due > 0 && !f.dueCleared
                              ? 'bg-[#FFFBEB] text-[#92400E]'
                              : 'bg-[#FDF2F2] text-[#8E0B0B]'
                          }`}
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>{f.receiptNo ?? t('রসিদ দেখুন', 'Receipt')}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* OFFICE & ACCOUNTS DASHBOARD */}
        {user.role === 'office' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="text-xs font-bold text-slate-600">{t('ফি রসিদ', 'Fee Receipts')}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] tabular-nums mt-1">
                  {fmtNum(db.fees.length, lang)}
                </div>
              </div>
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="text-xs font-bold text-slate-600">{t('ভর্তি আবেদন', 'Admissions')}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#92400E] tabular-nums mt-1">
                  {fmtNum(db.admissions.length, lang)}
                </div>
              </div>
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="text-xs font-bold text-slate-600">{t('ভিজিটর লগ', 'Visitors')}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] tabular-nums mt-1">
                  {fmtNum(db.visitors.length, lang)}
                </div>
              </div>
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="text-xs font-bold text-slate-600">{t('নোটিশ', 'Notices')}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#92400E] tabular-nums mt-1">
                  {fmtNum(db.notices.length, lang)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  path: '/fees',
                  bn: 'বেতন ও ফি কাউন্টার',
                  en: 'Fees & Receipt Desk',
                  subBn: 'মাসিক বেতন, পরীক্ষা ফি, বকেয়া ও প্রিন্ট রসিদ',
                  subEn: 'Monthly tuition, exam fees, due tracking & receipt print',
                },
                {
                  path: '/admission',
                  bn: 'ভর্তি আবেদন ও ট্র্যাকিং',
                  en: 'Online Admissions',
                  subBn: 'নতুন ভর্তি ফর্ম ও আবেদন যাচাই',
                  subEn: 'New admissions & tracking',
                },
                {
                  path: '/visitors',
                  bn: 'ভিজিটর লগ (Gate Register)',
                  en: 'Visitor Register',
                  subBn: 'অফিস আগমন-প্রস্থান রেজিস্টার',
                  subEn: 'Office check-in & check-out logs',
                },
                {
                  path: '/homework',
                  bn: 'হোমওয়ার্ক ও আইডি কার্ড',
                  en: 'Homework & ID Card',
                  subBn: 'ডিজিটাল আইডি কার্ড তৈরি ও প্রিন্ট',
                  subEn: 'Generate & print digital student ID cards',
                },
                {
                  path: '/notices',
                  bn: 'নোটিশ বোর্ড',
                  en: 'Notice Board',
                  subBn: 'প্রকাশিত নোটিশ দেখুন ও প্রিন্ট করুন',
                  subEn: 'View & print official notices',
                },
                {
                  path: '/drive',
                  bn: 'গুগল ড্রাইভ ব্যাকআপ',
                  en: 'Google Drive Backup',
                  subBn: 'অফিসের ফাইল সংরক্ষণ ও ব্যাকআপ',
                  subEn: 'Store & back up office records',
                },
              ].map((card) => (
                <button
                  key={card.path}
                  type="button"
                  onClick={() => navigate(card.path)}
                  className="text-left bg-white hover:bg-[#FDF2F2] border border-[#E6DDD8] hover:border-[#8E0B0B]/35 rounded-2xl p-5 cursor-pointer transition-colors"
                >
                  <div className="font-extrabold text-[#8E0B0B] text-base">{t(card.bn, card.en)}</div>
                  <div className="text-xs text-slate-600 mt-1">{t(card.subBn, card.subEn)} →</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TEACHER DASHBOARD */}
        {user.role === 'teacher' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-4 space-y-2">
                <label className="block text-xs font-bold text-[#8E0B0B]">
                  {t('তালিকা থেকে আপনার নাম বাছাই করুন', 'Select your name from faculty list')}
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs sm:text-sm font-bold text-slate-900"
                >
                  <option value="">{t('— শিক্ষক নির্বাচন করুন —', '— Select Teacher —')}</option>
                  {db.teachers.map((tch) => (
                    <option key={tch.id} value={tch.id}>
                      {tch.serialNo ? `${tch.serialNo}. ` : ''}{t(tch.nameBn, tch.nameEn)} — {t(tch.roleBn, tch.roleEn)}
                    </option>
                  ))}
                </select>
                {selectedTeacherId && (() => {
                  const sel = db.teachers.find((x) => x.id === selectedTeacherId);
                  return sel ? (
                    <div className="text-[11px] font-mono text-slate-600 pt-1">
                      {t('ইনডেক্স নং:', 'Index:')} <strong>{sel.indexNo || '—'}</strong> · {t('যোগদান:', 'Joined:')} <strong>{sel.joiningDate || fmtNum(sel.joinYear, lang)}</strong>
                    </div>
                  ) : null;
                })()}
              </div>
              <button
                type="button"
                onClick={() => navigate('/attendance')}
                className="w-full text-left bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-2xl p-5 cursor-pointer"
              >
                <div className="font-extrabold text-[#8E0B0B]">{t('উপস্থিতি গ্রহণ (Attendance)', 'Mark Attendance')}</div>
                <div className="text-xs text-[#8E0B0B] mt-1">{t('দিনভিত্তিক ও বিষয়ভিত্তিক উপস্থিতি খুলুন →', 'Open attendance screen →')}</div>
              </button>
              <button
                type="button"
                onClick={() => navigate('/homework')}
                className="w-full text-left bg-[#FFFBEB] border border-[#E6B94D]/60 rounded-2xl p-5 cursor-pointer"
              >
                <div className="font-extrabold text-[#78350F]">{t('হোমওয়ার্ক ও ক্লাস কাজ', 'Homework & Assignments')}</div>
                <div className="text-xs text-[#92400E] mt-1">{t('হোমওয়ার্ক যুক্ত ও প্রিন্ট করুন →', 'Add & print homework →')}</div>
              </button>
              <button
                type="button"
                onClick={() => navigate('/geofence')}
                className="w-full text-left bg-white border border-[#E6DDD8] rounded-2xl p-5 cursor-pointer"
              >
                <div className="font-extrabold text-slate-900">{t('জিও ফেন্সিং চেক-ইন', 'Campus Geo Fencing')}</div>
                <div className="text-xs text-[#8E0B0B] mt-1">{t('ক্যাম্পাস লোকেশন ও ক্লক-ইন →', 'Open campus clock-in →')}</div>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!markNameBn.trim() || !markRoll.trim()) return;
                const resolvedSec =
                  markClass === '9' || markClass === '10' ? (markGroup === 'humanities' ? 'খ' : 'ক') : markClass === '8' ? markSection : 'ক';
                upsertResult({
                  id: `r-${markClass}-${resolvedSec}-${markRoll.trim()}`,
                  studentNameBn: markNameBn.trim(),
                  studentNameEn: markNameBn.trim(),
                  fatherNameBn: 'অভিভাবক',
                  motherNameBn: 'মাতা',
                  classLevel: markClass,
                  section: resolvedSec,
                  group: markClass === '9' || markClass === '10' ? markGroup : undefined,
                  roll: markRoll.trim(),
                  regNo: `2611073${markRoll.trim()}`,
                  examName: 'annual',
                  year: '2026',
                  subjects: [
                    makeSubject('101', 'বাংলা', 'Bangla', Number(markBn), 0, 0),
                    makeSubject('107', 'ইংরেজি', 'English', Number(markEn), 0, 0),
                    makeSubject('109', 'গণিত', 'Math', Number(markMath), 0, 0),
                    makeSubject('127', 'বিভাগীয় বিষয়', 'Elective', Number(markExtra), 0, 0),
                  ],
                });
                notify(t('নম্বর ও GPA প্রকাশিত হয়েছে।', 'Marks published.'), 'success');
                setMarkNameBn('');
                setMarkRoll('');
              }}
              className="lg:col-span-8 bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-lg font-extrabold text-[#8E0B0B]">
                <FileCheck2 className="w-5 h-5" />
                <span>{t('নম্বর এন্ট্রি ও ফলাফল প্রকাশ', 'Publish Section-wise Result')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required value={markNameBn} onChange={(e) => setMarkNameBn(e.target.value)} placeholder={t('শিক্ষার্থীর নাম', 'Student Name')} className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
                <input type="text" required value={markRoll} onChange={(e) => setMarkRoll(e.target.value)} placeholder={t('রোল নম্বর', 'Roll No')} className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <select value={markClass} onChange={(e) => setMarkClass(e.target.value as typeof markClass)} className="px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold">
                  {['6', '7', '8', '9', '10'].map((c) => <option key={c} value={c}>{classLabel(c, lang)}</option>)}
                </select>
                {markClass === '8' && (
                  <select value={markSection} onChange={(e) => setMarkSection(e.target.value as 'ক' | 'খ')} className="px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold">
                    <option value="ক">{t('শাখা ক', 'Sec A')}</option>
                    <option value="খ">{t('শাখা খ', 'Sec B')}</option>
                  </select>
                )}
                {(markClass === '9' || markClass === '10') && (
                  <select value={markGroup} onChange={(e) => setMarkGroup(e.target.value as typeof markGroup)} className="col-span-2 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold">
                    <option value="science">{t('বিজ্ঞান (শাখা ক)', 'Science (Sec A)')}</option>
                    <option value="business">{t('বাণিজ্য (শাখা ক)', 'Business (Sec A)')}</option>
                    <option value="humanities">{t('মানবিক (শাখা খ)', 'Humanities (Sec B)')}</option>
                  </select>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                <input type="number" value={markBn} onChange={(e) => setMarkBn(e.target.value)} placeholder="বাংলা" className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] font-mono" />
                <input type="number" value={markEn} onChange={(e) => setMarkEn(e.target.value)} placeholder="ইংরেজি" className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] font-mono" />
                <input type="number" value={markMath} onChange={(e) => setMarkMath(e.target.value)} placeholder="গণিত" className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] font-mono" />
                <input type="number" value={markExtra} onChange={(e) => setMarkExtra(e.target.value)} placeholder="বিভাগীয়" className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] font-mono" />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-sm font-bold cursor-pointer">
                {t('প্রকাশ করুন', 'Publish Result')}
              </button>
            </form>
          </div>
        )}

        {/* ADMIN & ICT OPERATOR DASHBOARD */}
        {(user.role === 'admin' || user.role === 'ict') && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {[
                {id: 'overview' as const, icon: Shield, bn: 'সারসংক্ষেপ', en: 'Overview'},
                {id: 'notices' as const, icon: Bell, bn: 'নোটিশ', en: 'Notices'},
                {id: 'admissions' as const, icon: UserCheck, bn: 'ভর্তি অনুমোদন', en: 'Admissions'},
                {id: 'teachers' as const, icon: Users, bn: 'শিক্ষক ও কমিটি', en: 'Teachers & Committee'},
                {id: 'events' as const, icon: Calendar, bn: 'ইভেন্ট', en: 'Events'},
                {id: 'gallery' as const, icon: ImageIcon, bn: 'গ্যালারি', en: 'Gallery'},
                {id: 'inbox' as const, icon: Inbox, bn: 'ইনবক্স', en: 'Inbox'},
                {id: 'settings' as const, icon: Settings, bn: 'সেটিংস ও ব্যাকআপ', en: 'Settings'},
              ].map((tItem) => {
                const Icon = tItem.icon;
                return (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setAdminTab(tItem.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                      adminTab === tItem.id ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 ' : 'bg-white border-[#E6DDD8] text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t(tItem.bn, tItem.en)}</span>
                  </button>
                );
              })}
            </div>

            {adminTab === 'overview' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-600">{t('নোটিশ', 'Notices')}</div>
                  <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] tabular-nums mt-1">{fmtNum(db.notices.length, lang)}</div>
                </div>
                <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-600">{t('ভর্তি আবেদন', 'Admissions')}</div>
                  <div className="font-editorial text-3xl font-extrabold text-[#92400E] tabular-nums mt-1">{fmtNum(db.admissions.length, lang)}</div>
                </div>
                <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-600">{t('ভিজিটর লগ', 'Visitors')}</div>
                  <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] tabular-nums mt-1">{fmtNum(db.visitors.length, lang)}</div>
                </div>
                <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-600">{t('জিও ফেন্স লগ', 'Geo Logs')}</div>
                  <div className="font-editorial text-3xl font-extrabold text-[#92400E] tabular-nums mt-1">{fmtNum(db.geoLogs.length, lang)}</div>
                </div>
              </div>
            )}

            {adminTab === 'notices' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!noticeTitle.trim()) return;
                    addNotice({
                      memoNo: noticeMemo,
                      titleBn: noticeTitle.trim(),
                      titleEn: noticeTitle.trim(),
                      category: 'general',
                      date: todayIso(),
                      summaryBn: noticeSummary.trim() || noticeTitle.trim(),
                      summaryEn: noticeSummary.trim() || noticeTitle.trim(),
                      bodyBn: noticeSummary.trim() || noticeTitle.trim(),
                      bodyEn: noticeSummary.trim() || noticeTitle.trim(),
                      isNew: true,
                      issuedBy: 'প্রধান শিক্ষক',
                    });
                    setNoticeTitle('');
                    setNoticeSummary('');
                    notify(t('নোটিশ প্রকাশিত হয়েছে।', 'Notice published.'), 'success');
                  }}
                  className="lg:col-span-5 bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3"
                >
                  <input type="text" required value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} placeholder={t('নোটিশের শিরোনাম', 'Notice Title')} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
                  <input type="text" value={noticeMemo} onChange={(e) => setNoticeMemo(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs" />
                  <textarea rows={3} value={noticeSummary} onChange={(e) => setNoticeSummary(e.target.value)} placeholder={t('বিবরণ', 'Details')} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
                  <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#E6B94D] text-[#1A1002] text-xs font-bold cursor-pointer">
                    <Plus className="w-4 h-4" />
                    <span>{t('প্রকাশ করুন', 'Publish')}</span>
                  </button>
                </form>
                <div className="lg:col-span-7 space-y-2">
                  {db.notices.map((n) => (
                    <div key={n.id} className="bg-white border border-[#E6DDD8] rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-500">{formatDate(n.date, lang)}</div>
                        <div className="text-sm font-bold text-slate-900">{t(n.titleBn, n.titleEn)}</div>
                      </div>
                      <button type="button" onClick={() => deleteNotice(n.id)} className="p-2 text-[#B91C1C] cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'admissions' && (
              <div className="space-y-3">
                {db.admissions.map((adm) => (
                  <div key={adm.id} className="bg-white border border-[#E6DDD8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#8E0B0B]">{adm.trackingId}</div>
                      <div className="text-sm font-extrabold text-slate-900">{adm.studentNameBn}</div>
                      <div className="text-xs text-slate-600">
                        {classLabel(adm.applyingClass, lang)}
                        {adm.preferredSection ? ` · ${sectionLabel(adm.applyingClass, adm.preferredSection, lang)}` : ''}
                        {adm.group ? ` (${groupLabel(adm.group, lang)})` : ''}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(['pending', 'approved', 'waitlist', 'rejected'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateAdmissionStatus(adm.id, st)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold uppercase border cursor-pointer ${
                            adm.status === st ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 ' : 'bg-[#FBF8F6] border-[#E6DDD8] text-slate-600'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'teachers' && (
              <div className="space-y-8">
                {/* Teachers management */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!tNameBn.trim()) return;
                      const roleText = tSubBn.trim() || 'সহকারী শিক্ষক';
                      const yearMatch = tJoiningDate
                        .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
                        .match(/(\d{4})/);
                      addTeacher({
                        serialNo: tSerial.trim() || undefined,
                        nameBn: tNameBn.trim(),
                        nameEn: tNameBn.trim(),
                        roleBn: roleText,
                        roleEn: roleText,
                        subjectBn: roleText,
                        subjectEn: roleText,
                        indexNo: tIndexNo.trim() || undefined,
                        joiningDate: tJoiningDate.trim() || undefined,
                        qualification: '',
                        department: 'general',
                        joinYear: yearMatch ? Number(yearMatch[1]) : new Date().getFullYear(),
                        phone: '',
                        email: '',
                        photo: tPhoto || undefined,
                      });
                      setTSerial('');
                      setTNameBn('');
                      setTSubBn('');
                      setTIndexNo('');
                      setTJoiningDate('');
                      setTPhoto('');
                      notify(t('শিক্ষক / কর্মচারী যুক্ত হয়েছে।', 'Teacher / staff added.'), 'success');
                    }}
                    className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-3 h-fit"
                  >
                    <h3 className="font-editorial text-base font-extrabold text-[#8E0B0B]">
                      {t('শিক্ষক / কর্মচারী যুক্ত করুন', 'Add Teacher / Staff')}
                    </h3>
                    <input
                      type="text"
                      value={tSerial}
                      onChange={(e) => setTSerial(e.target.value)}
                      placeholder={t('ক্রমিক নং (ঐচ্ছিক, যেমন: ২৬)', 'Serial No (Optional)')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono"
                    />
                    <input
                      type="text"
                      required
                      value={tNameBn}
                      onChange={(e) => setTNameBn(e.target.value)}
                      placeholder={t('নাম *', 'Name *')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={tSubBn}
                      onChange={(e) => setTSubBn(e.target.value)}
                      placeholder={t('পদবি / বিষয় *', 'Designation / Subject *')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      value={tIndexNo}
                      onChange={(e) => setTIndexNo(e.target.value)}
                      placeholder={t('ইনডেক্স নং (যেমন: N১১২৩৮১১)', 'Index No')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono"
                    />
                    <input
                      type="text"
                      value={tJoiningDate}
                      onChange={(e) => setTJoiningDate(e.target.value)}
                      placeholder={t('যোগদানের তারিখ (যেমন: ০১/১২/২০২৫)', 'Joining Date')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                    />
                    <div className="flex items-center gap-3 pt-1">
                      {tPhoto ? (
                        <div className="relative shrink-0">
                          <img
                            src={tPhoto}
                            alt="Preview"
                            className="w-12 h-14 rounded-xl object-cover object-top border border-[#E6DDD8]"
                          />
                          <button
                            type="button"
                            onClick={() => setTPhoto('')}
                            aria-label={t('ছবি সরান', 'Remove photo')}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-12 h-14 rounded-xl bg-[#FDF2F2] border border-dashed border-[#8E0B0B]/35 text-[#8E0B0B] flex items-center justify-center shrink-0">
                          <Camera className="w-5 h-5" />
                        </div>
                      )}
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#FDF2F2] hover:border-[#8E0B0B]/40 text-xs font-bold text-[#8E0B0B] cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{tPhoto ? t('ছবি পরিবর্তন করুন', 'Change Photo') : t('শিক্ষকের ছবি আপলোড', 'Upload Photo')}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const compressed = await compressImageFile(file, 420, 0.8);
                              setTPhoto(compressed);
                            } catch {
                              notify(t('ছবি পড়া যায়নি।', 'Failed to load image.'), 'error');
                            }
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('যুক্ত করুন', 'Add Teacher')}</span>
                    </button>
                  </form>
                  <div className="lg:col-span-8 space-y-3">
                    {/* Serial bulk photo upload bar */}
                    <div className="bg-[#FFFBEB] border border-[#E6B94D]/70 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-extrabold text-[#78350F]">
                          {t('সিরিয়ালি একসাথে ছবি আপলোড', 'Serial Bulk Photo Upload')}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {t(
                            'একাধিক ছবি একসাথে সিলেক্ট করলে ক্রম অনুযায়ী বসবে।',
                            'Pick multiple photos to populate teachers sequentially.',
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={onlyEmptyBulk}
                            onChange={(e) => setOnlyEmptyBulk(e.target.checked)}
                            className="w-3.5 h-3.5 accent-[#8E0B0B] rounded"
                          />
                          <span>{t('শুধু ফাঁকা ছবিগুলোতে বসান', 'Empty slots only')}</span>
                        </label>
                        <label
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                            isBulkUploading
                              ? 'bg-slate-300 text-slate-600 cursor-wait'
                              : 'bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002]'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {isBulkUploading
                              ? t('আপলোড হচ্ছে...', 'Uploading...')
                              : t('ছবি নির্বাচন করুন', 'Upload Photos')}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={isBulkUploading}
                            className="hidden"
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (!files || files.length === 0) return;
                              const targets = onlyEmptyBulk
                                ? db.teachers.filter((tch) => !tch.photo)
                                : db.teachers;
                              if (targets.length === 0) {
                                e.target.value = '';
                                notify(
                                  t('ফাঁকা ছবির কোনো ঘর নেই।', 'No empty photo slots left.'),
                                  'info',
                                );
                                return;
                              }
                              setIsBulkUploading(true);
                              try {
                                const fileArr = Array.from(files);
                                const count = Math.min(fileArr.length, targets.length);
                                for (let i = 0; i < count; i++) {
                                  const compressed = await compressImageFile(fileArr[i], 420, 0.8);
                                  updateTeacherPhoto(targets[i].id, compressed);
                                }
                                notify(
                                  t(
                                    `${fmtNum(count, lang)}টি ছবি সিরিয়ালি যুক্ত হয়েছে।`,
                                    `${count} photos assigned in order.`,
                                  ),
                                  'success',
                                );
                              } catch {
                                notify(t('ছবি প্রসেস করতে সমস্যা হয়েছে।', 'Failed to process images.'), 'error');
                              } finally {
                                setIsBulkUploading(false);
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {db.teachers.map((tch) => (
                        <div
                          key={tch.id}
                          className="bg-white border border-[#E6DDD8] rounded-xl p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {tch.photo ? (
                              <SafeImage
                                src={tch.photo}
                                alt={tch.nameBn}
                                className="w-12 h-14 rounded-xl object-cover object-top border border-[#E6DDD8] shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-14 rounded-xl bg-[#FDF2F2] border border-dashed border-[#8E0B0B]/35 text-[#8E0B0B] flex flex-col items-center justify-center shrink-0">
                                <Camera className="w-4 h-4" />
                              </div>
                            )}
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {tch.serialNo && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#FDF2F2] border border-[#8E0B0B]/20 text-[10px] font-mono font-bold text-[#8E0B0B]">
                                    {tch.serialNo}
                                  </span>
                                )}
                                <span className="text-sm font-extrabold text-slate-900 truncate">
                                  {tch.nameBn}
                                </span>
                              </div>
                              <div className="text-xs font-bold text-[#8E0B0B]">
                                {tch.roleBn}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-slate-600 tabular-nums">
                                <span>
                                  {t('ইনডেক্স:', 'Index:')} <strong className="text-slate-800">{tch.indexNo || '—'}</strong>
                                </span>
                                <span>
                                  {t('যোগদান:', 'Joined:')} <strong className="text-slate-800">{tch.joiningDate || fmtNum(tch.joinYear, lang)}</strong>
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FBF8F6] hover:bg-[#FDF2F2] border border-[#E6DDD8] text-[11px] font-bold text-[#8E0B0B] cursor-pointer whitespace-nowrap">
                              <Upload className="w-3 h-3" />
                              <span>{tch.photo ? t('পরিবর্তন', 'Change') : t('ছবি দিন', 'Photo')}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (!file) return;
                                  try {
                                    const compressed = await compressImageFile(file, 420, 0.8);
                                    updateTeacherPhoto(tch.id, compressed);
                                    notify(t('ছবি আপডেট হয়েছে।', 'Photo updated.'), 'success');
                                  } catch {
                                    notify(t('ছবি পড়া যায়নি।', 'Failed to load image.'), 'error');
                                  }
                                }}
                              />
                            </label>
                            {tch.photo && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateTeacherPhoto(tch.id, undefined);
                                  notify(t('ছবি সরানো হয়েছে।', 'Photo removed.'), 'info');
                                }}
                                className="p-1.5 rounded-lg border border-[#E6DDD8] text-slate-600 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                aria-label={t('ছবি সরান', 'Remove photo')}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                deleteTeacher(tch.id);
                                notify(t('শিক্ষক মুছে ফেলা হয়েছে।', 'Teacher removed.'), 'info');
                              }}
                              className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/15 cursor-pointer"
                              aria-label={t('শিক্ষক মুছুন', 'Delete teacher')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Managing Committee management */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-[#E6DDD8]">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!cNameBn.trim()) return;
                      addCommitteeMember({
                        nameBn: cNameBn.trim(),
                        nameEn: cNameBn.trim(),
                        positionBn: cPosBn.trim() || 'সদস্য',
                        positionEn: cPosBn.trim() || 'Member',
                        term: cTerm.trim() || '২০২৫–২০২৭',
                        phone: cPhone.trim() || undefined,
                        photo: cPhoto || undefined,
                      });
                      setCNameBn('');
                      setCPosBn('');
                      setCPhone('');
                      setCPhoto('');
                      notify(t('কমিটি সদস্য যুক্ত হয়েছে।', 'Committee member added.'), 'success');
                    }}
                    className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-3"
                  >
                    <h3 className="font-editorial text-base font-extrabold text-[#78350F]">
                      {t('কমিটি সদস্য যুক্ত করুন', 'Add Committee Member')}
                    </h3>
                    <input
                      type="text"
                      required
                      value={cNameBn}
                      onChange={(e) => setCNameBn(e.target.value)}
                      placeholder={t('সদস্যের নাম', 'Member Name')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={cPosBn}
                      onChange={(e) => setCPosBn(e.target.value)}
                      placeholder={t('পদবি (যেমন: অভিভাবক সদস্য)', 'Position')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                    />
                    <input
                      type="tel"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      placeholder={t('ফোন নম্বর (যেমন: 017xxxxxxxx)', 'Phone Number')}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                    />
                    <input
                      type="text"
                      value={cTerm}
                      onChange={(e) => setCTerm(e.target.value)}
                      placeholder="২০২৫–২০২৭"
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono"
                    />
                    <div className="flex items-center gap-3 pt-1">
                      {cPhoto ? (
                        <div className="relative shrink-0">
                          <img
                            src={cPhoto}
                            alt="Preview"
                            className="w-12 h-12 rounded-xl object-cover border border-[#E6B94D]/60"
                          />
                          <button
                            type="button"
                            onClick={() => setCPhoto('')}
                            aria-label={t('ছবি সরান', 'Remove photo')}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] border border-dashed border-[#E6B94D] text-[#92400E] flex items-center justify-center shrink-0">
                          <Camera className="w-5 h-5" />
                        </div>
                      )}
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E6B94D]/70 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs font-bold text-[#78350F] cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{cPhoto ? t('ছবি পরিবর্তন করুন', 'Change Photo') : t('সদস্যের ছবি আপলোড', 'Upload Photo')}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const compressed = await compressImageFile(file);
                              setCPhoto(compressed);
                            } catch {
                              notify(t('ছবি পড়া যায়নি।', 'Failed to load image.'), 'error');
                            }
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs font-extrabold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('কমিটিতে যুক্ত করুন', 'Add Member')}</span>
                    </button>
                  </form>
                  <div className="lg:col-span-8 space-y-2">
                    {db.committee.map((cm) => (
                      <div
                        key={cm.id}
                        className="bg-white border border-[#E6DDD8] rounded-xl p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {cm.photo ? (
                            <SafeImage
                              src={cm.photo}
                              alt={cm.nameBn}
                              className="w-10 h-10 rounded-xl object-cover border border-[#E6B94D]/50 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#E6B94D]/60 text-[#78350F] flex items-center justify-center font-editorial text-xs font-extrabold shrink-0">
                              {getInitials(cm.nameEn)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">{cm.nameBn}</div>
                            <div className="text-xs text-slate-500">
                              {cm.positionBn} · <span className="font-mono">{cm.term}</span>
                            </div>
                            {cm.phone && (
                              <a
                                href={`tel:${cm.phone}`}
                                className="inline-flex items-center gap-1 text-xs font-mono text-[#8E0B0B] tabular-nums"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{cm.phone}</span>
                              </a>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            deleteCommitteeMember(cm.id);
                            notify(t('কমিটি সদস্য মুছে ফেলা হয়েছে।', 'Committee member removed.'), 'info');
                          }}
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/15 cursor-pointer shrink-0"
                          aria-label={t('সদস্য মুছুন', 'Delete member')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'events' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!evTitleBn.trim()) return;
                    addEvent({
                      titleBn: evTitleBn.trim(),
                      titleEn: evTitleBn.trim(),
                      date: evDate,
                      time: 'সকাল ১০:০০',
                      venueBn: 'বিদ্যালয় প্রাঙ্গণ',
                      venueEn: 'Main Ground',
                      category: 'academic',
                      status: 'upcoming',
                      createdBy: 'Admin',
                      descriptionBn: evTitleBn.trim(),
                      descriptionEn: evTitleBn.trim(),
                    });
                    setEvTitleBn('');
                    notify(t('ইভেন্ট যুক্ত হয়েছে।', 'Event added.'), 'success');
                  }}
                  className="lg:col-span-4 bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3"
                >
                  <input type="text" required value={evTitleBn} onChange={(e) => setEvTitleBn(e.target.value)} placeholder={t('ইভেন্ট নাম', 'Event Title')} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
                  <input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#E6B94D] text-[#1A1002] text-xs font-bold cursor-pointer">{t('সংরক্ষণ', 'Save')}</button>
                </form>
                <div className="lg:col-span-8 space-y-2">
                  {db.events.map((ev) => (
                    <div key={ev.id} className="bg-white border border-[#E6DDD8] rounded-xl p-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{ev.titleBn} ({formatDate(ev.date, lang)})</span>
                      <button type="button" onClick={() => deleteEvent(ev.id)} className="p-1.5 text-[#B91C1C] cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'gallery' && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!gTitleBn.trim() || !gImageData) return;
                    addGalleryItem({
                      titleBn: gTitleBn.trim(),
                      titleEn: gTitleBn.trim(),
                      category: 'campus',
                      date: todayIso(),
                      image: gImageData,
                      captionBn: gTitleBn.trim(),
                      captionEn: gTitleBn.trim(),
                    });
                    setGTitleBn('');
                    setGImageData('');
                    notify(t('গ্যালারি ছবি আপলোড হয়েছে।', 'Uploaded.'), 'success');
                  }}
                  className="bg-white border border-[#E6DDD8] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-center"
                >
                  <input type="text" required value={gTitleBn} onChange={(e) => setGTitleBn(e.target.value)} placeholder={t('ছবির নাম', 'Photo Title')} className="flex-1 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm w-full" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setGImageData(String(reader.result ?? ''));
                      reader.readAsDataURL(f);
                    }}
                    className="text-xs"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#E6B94D] text-[#1A1002] text-xs font-bold cursor-pointer">{t('আপলোড', 'Upload')}</button>
                </form>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {db.gallery.map((g) => (
                    <div key={g.id} className="bg-white border border-[#E6DDD8] rounded-xl p-3 flex items-center justify-between">
                      <span className="text-xs font-bold truncate">{g.titleBn}</span>
                      <button type="button" onClick={() => deleteGalleryItem(g.id)} className="p-1 text-[#B91C1C] cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'inbox' && (
              <div className="space-y-2.5">
                {db.submissions.map((s) => (
                  <div key={s.id} className="bg-white border border-[#E6DDD8] rounded-xl p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-[#8E0B0B] uppercase">{s.type} · {s.submittedAt}</div>
                      <div className="text-sm font-extrabold text-slate-900">{s.subject}</div>
                      <div className="text-xs text-slate-600">{s.message} ({s.phone})</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSubmissionStatus(s.id)}
                      className="px-3 py-1.5 rounded-lg border border-[#E6DDD8] text-xs font-bold cursor-pointer"
                    >
                      {s.status}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'settings' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3">
                    <div className="text-sm font-extrabold text-[#8E0B0B]">{t('অফিস সময় ও ভর্তি অবস্থা', 'Office Settings')}</div>
                    <input
                      type="text"
                      value={db.settings.officeHoursBn}
                      onChange={(e) => updateSettings({officeHoursBn: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => updateSettings({admissionOpen: !db.settings.admissionOpen})}
                      className="px-4 py-2 rounded-xl bg-[#FDF2F2] text-[#8E0B0B] text-xs font-bold cursor-pointer"
                    >
                      {t('ভর্তি আবেদন:', 'Admission:')} {db.settings.admissionOpen ? 'OPEN' : 'CLOSED'}
                    </button>
                  </div>

                  <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5 flex flex-wrap gap-3 items-center">
                    <button type="button" onClick={exportBackup} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8E0B0B] text-white text-xs font-bold cursor-pointer">
                      <Download className="w-4 h-4" />
                      <span>{t('ব্যাকআপ ডাউনলোড', 'Export Backup')}</span>
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] text-[#8E0B0B] text-xs font-bold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{t('ইম্পোর্ট', 'Import')}</span>
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => importBackup(String(reader.result ?? ''));
                          reader.readAsText(file);
                        }}
                      />
                    </label>
                    <button type="button" onClick={resetDemoData} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-rose-500/30 text-[#B91C1C] text-xs font-bold cursor-pointer">
                      <RotateCcw className="w-4 h-4" />
                      <span>{t('রিসেট', 'Reset')}</span>
                    </button>
                    <button type="button" onClick={() => navigate('/drive')} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#3A1E00] text-xs font-bold cursor-pointer">
                      <HardDrive className="w-4 h-4" />
                      <span>{t('গুগল ড্রাইভ ব্যাকআপ', 'Google Drive Backup')}</span>
                    </button>
                  </div>
                </div>

                {/* Role Passwords Management */}
                <div className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6DDD8]">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#8E0B0B]">
                        {t('পোর্টাল পাসওয়ার্ড পরিচালনা', 'Manage Role Passwords')}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {t(
                          'অ্যাডমিন, কম্পিউটার শিক্ষক/অপারেটর, অফিস ও অন্যান্য রোলের পাসওয়ার্ড পরিবর্তন করুন।',
                          'Update login passwords for Admin, ICT Operator, Office, Teacher, and Student portals.',
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetPasswords}
                      className="px-3 py-1.5 rounded-lg border border-[#E6DDD8] text-[11px] font-bold text-slate-600 hover:text-[#8E0B0B] cursor-pointer"
                    >
                      {t('ডিফল্ট পাসওয়ার্ডে ফিরুন', 'Reset Passwords')}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {PORTAL_ACCOUNTS.map((acc) => (
                      <div key={acc.username} className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-3 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            {t(acc.roleTitleBn, acc.roleTitleEn)}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-[#8E0B0B]">
                            ID: {acc.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            defaultValue={passwords[acc.username] ?? acc.defaultPass}
                            key={`${acc.username}-${passwords[acc.username] ?? acc.defaultPass}`}
                            id={`pass-input-${acc.username}`}
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#E6DDD8] bg-white text-xs font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const el = document.getElementById(`pass-input-${acc.username}`) as HTMLInputElement | null;
                              if (el) savePassword(acc.username, el.value);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            {t('সংরক্ষণ', 'Save')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
