import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {
  AdmissionApplication,
  AttendanceRecord,
  CommitteeMember,
  ContactSubmission,
  FeeRecord,
  GalleryItem,
  GeoFenceLog,
  HomeworkItem,
  Language,
  McqExam,
  Notice,
  PortalAccountRequest,
  PortalUser,
  PrintableDocument,
  SchoolDatabase,
  SchoolEvent,
  SchoolSettings,
  StudentResult,
  Teacher,
  VisitorLog,
} from '../types/school';
import {createSeedDatabase} from '../data/seed';
import {generateTrackingId, todayIso, uid} from './utils';

const DB_KEY = 'mhs_smart_app_v3';
const LANG_KEY = 'mhs_school_lang_v1';
const SESSION_KEY = 'mhs_school_session_v1';
const SESSION_TTL_MS = 30 * 60 * 1000;

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface StoredSession {
  user: PortalUser;
  expiresAt: number;
}

const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/head_teacher_portrait_1797446397239.jpg': '',
  '/src/assets/images/science_classroom_1797446398150.jpg': '/assets/science_lab_campus.jpg',
  '/src/assets/images/campus_sports_1797446398169.jpg': '/assets/sports_day_campus.jpg',
  '/src/assets/images/school_library_1797446399291.jpg': '/assets/school_library_campus.jpg',
  '/src/assets/images/cultural_program_1797446399698.jpg': '/assets/cultural_stage_campus.jpg',
};

function fixImageUrl(url?: string): string | undefined {
  if (!url) return url;
  return Object.prototype.hasOwnProperty.call(LEGACY_IMAGE_MAP, url)
    ? LEGACY_IMAGE_MAP[url]
    : url;
}

function loadDatabase(): SchoolDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return createSeedDatabase();
    const parsed = JSON.parse(raw) as Partial<SchoolDatabase>;
    const seed = createSeedDatabase();
    const merged: SchoolDatabase = {
      ...seed,
      ...parsed,
      settings: {...seed.settings, ...(parsed.settings ?? {})},
    };
    const FACULTY_MIGRATION_KEY = 'mhs_faculty_real_v2';
    const hasMigratedFaculty = localStorage.getItem(FACULTY_MIGRATION_KEY) === '1';
    const isLegacyDemoFaculty =
      !hasMigratedFaculty &&
      merged.teachers.some((tch) => tch.id === 't-1' && !tch.indexNo);

    if (isLegacyDemoFaculty) {
      try {
        localStorage.setItem(FACULTY_MIGRATION_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }

    const finalTeachers = isLegacyDemoFaculty
      ? seed.teachers
      : merged.teachers.map((tch) => ({...tch, photo: fixImageUrl(tch.photo)}));

    return {
      ...merged,
      teachers: finalTeachers,
      events: merged.events.map((ev) => ({...ev, image: fixImageUrl(ev.image)})),
      gallery: merged.gallery.map((g) => ({...g, image: fixImageUrl(g.image) ?? '/assets/futuristic_campus_2046.jpg'})),
    };
  } catch {
    return createSeedDatabase();
  }
}

function getHashRoute(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
}

interface SchoolContextValue {
  db: SchoolDatabase;
  lang: Language;
  setLang: (l: Language) => void;
  toggleLang: () => void;
  t: (bn: string, en: string) => string;
  route: string;
  navigate: (path: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  previewDoc: PrintableDocument | null;
  setPreviewDoc: (doc: PrintableDocument | null) => void;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  user: PortalUser | null;
  loginDemo: (user: PortalUser) => void;
  logout: (reason?: string) => void;

  addNotice: (notice: Omit<Notice, 'id'>) => void;
  deleteNotice: (id: string) => void;
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, patch: Partial<Teacher>) => void;
  updateTeacherPhoto: (id: string, photo: string | undefined) => void;
  deleteTeacher: (id: string) => void;
  addCommitteeMember: (member: Omit<CommitteeMember, 'id'>) => void;
  deleteCommitteeMember: (id: string) => void;
  addEvent: (ev: Omit<SchoolEvent, 'id'>) => void;
  deleteEvent: (id: string) => void;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  deleteGalleryItem: (id: string) => void;
  submitAdmission: (
    app: Omit<AdmissionApplication, 'id' | 'trackingId' | 'submittedAt' | 'status'>
  ) => AdmissionApplication;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status']) => void;
  submitContact: (sub: Omit<ContactSubmission, 'id' | 'submittedAt' | 'status'>) => void;
  toggleSubmissionStatus: (id: string) => void;
  upsertResult: (res: StudentResult) => void;
  saveAttendance: (rec: AttendanceRecord) => void;
  addVisitor: (v: Omit<VisitorLog, 'id' | 'visitorCode'>) => void;
  checkoutVisitor: (id: string) => void;
  addGeoLog: (g: Omit<GeoFenceLog, 'id'>) => void;
  addHomework: (h: Omit<HomeworkItem, 'id'>) => void;
  deleteHomework: (id: string) => void;
  addMcqExam: (exam: Omit<McqExam, 'id' | 'createdAt'>) => McqExam;
  addFeePayment: (
    payment: Omit<FeeRecord, 'id' | 'receiptNo' | 'paidDate' | 'paidTime'>,
    options?: {clearPreviousDues?: boolean}
  ) => FeeRecord;
  deleteFeeRecord: (id: string) => void;
  submitAccountRequest: (
    req: Omit<PortalAccountRequest, 'id' | 'submittedAt' | 'status'>
  ) => void;
  updateAccountRequest: (id: string, status: PortalAccountRequest['status']) => void;
  updateSettings: (patch: Partial<SchoolSettings>) => void;
  exportBackup: () => void;
  importBackup: (jsonText: string) => boolean;
  resetDemoData: () => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export const SchoolProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [db, setDb] = useState<SchoolDatabase>(() => loadDatabase());
  const [lang, setLangState] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });
  const [route, setRoute] = useState<string>(() => getHashRoute());
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PrintableDocument | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [user, setUser] = useState<PortalUser | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredSession;
      if (parsed.expiresAt <= Date.now()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      if (
        parsed.user.nameBn === 'তানভীর আহমেদ' ||
        parsed.user.subtitleBn.includes('তানভীর আহমেদ') ||
        parsed.user.nameBn === 'মো. সাইফুল ইসলাম'
      ) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return parsed.user;
    } catch {
      return null;
    }
  });

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), {id, text, tone}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota
    }
  }, [db]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    const onHash = () => {
      setRoute(getHashRoute());
      setDrawerOpen(false);
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as StoredSession;
        if (parsed.expiresAt <= Date.now()) {
          localStorage.removeItem(SESSION_KEY);
          setUser(null);
          notify(lang === 'bn' ? 'সেশন সময় শেষ হয়েছে।' : 'Session expired.', 'info');
        }
      } catch {
        // Ignore
      }
    }, 30000);
    return () => window.clearInterval(timer);
  }, [user, lang, notify]);

  const setLang = useCallback((l: Language) => setLangState(l), []);
  const toggleLang = useCallback(() => setLangState((prev) => (prev === 'bn' ? 'en' : 'bn')), []);
  const t = useCallback((bn: string, en: string) => (lang === 'bn' ? bn : en), [lang]);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = `#${normalized}`;
    setRoute(normalized);
    setDrawerOpen(false);
    setSearchOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const appendLog = (prev: SchoolDatabase, action: string, actorOverride?: string) => [
    {
      id: uid('log'),
      timestamp: `${todayIso()} ${new Date().toTimeString().slice(0, 5)}`,
      actor: actorOverride ?? user?.nameBn ?? 'সিস্টেম',
      action,
    },
    ...prev.auditLogs.slice(0, 49),
  ];

  const loginDemo = useCallback(
    (nextUser: PortalUser) => {
      setUser(nextUser);
      try {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({user: nextUser, expiresAt: Date.now() + SESSION_TTL_MS})
        );
      } catch {
        // Ignore
      }
      notify(lang === 'bn' ? `স্বাগতম, ${nextUser.nameBn}` : `Welcome, ${nextUser.nameEn}`, 'success');
    },
    [lang, notify]
  );

  const logout = useCallback(
    (reason?: string) => {
      setUser(null);
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // Ignore
      }
      notify(reason ?? (lang === 'bn' ? 'সফলভাবে লগআউট হয়েছে।' : 'Signed out.'), 'info');
    },
    [lang, notify]
  );

  const addNotice = useCallback(
    (notice: Omit<Notice, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        notices: [{...notice, id: uid('n')}, ...prev.notices],
        auditLogs: appendLog(prev, `নতুন নোটিশ: "${notice.titleBn}"`),
      }));
    },
    [user]
  );

  const deleteNotice = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        notices: prev.notices.filter((n) => n.id !== id),
        auditLogs: appendLog(prev, `নোটিশ মুছে ফেলা হয়েছে (${id})`),
      }));
    },
    [user]
  );

  const addTeacher = useCallback(
    (teacher: Omit<Teacher, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        teachers: [...prev.teachers, {...teacher, id: uid('t')}],
        auditLogs: appendLog(prev, `শিক্ষক যুক্ত: "${teacher.nameBn}"`),
      }));
    },
    [user]
  );

  const updateTeacher = useCallback(
    (id: string, patch: Partial<Teacher>) => {
      setDb((prev) => ({
        ...prev,
        teachers: prev.teachers.map((item) => (item.id === id ? {...item, ...patch} : item)),
        auditLogs: appendLog(prev, `শিক্ষকের তথ্য হালনাগাদ (${id})`),
      }));
    },
    [user]
  );

  const updateTeacherPhoto = useCallback(
    (id: string, photo: string | undefined) => {
      setDb((prev) => ({
        ...prev,
        teachers: prev.teachers.map((item) => (item.id === id ? {...item, photo} : item)),
      }));
    },
    []
  );

  const deleteTeacher = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        teachers: prev.teachers.filter((item) => item.id !== id),
        auditLogs: appendLog(prev, `শিক্ষক অপসারণ (${id})`),
      }));
    },
    [user]
  );

  const addCommitteeMember = useCallback(
    (member: Omit<CommitteeMember, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        committee: [...prev.committee, {...member, id: uid('c')}],
        auditLogs: appendLog(prev, `কমিটি সদস্য যুক্ত: "${member.nameBn}"`),
      }));
    },
    [user]
  );

  const deleteCommitteeMember = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        committee: prev.committee.filter((item) => item.id !== id),
        auditLogs: appendLog(prev, `কমিটি সদস্য অপসারণ (${id})`),
      }));
    },
    [user]
  );

  const addEvent = useCallback(
    (ev: Omit<SchoolEvent, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        events: [{...ev, id: uid('e')}, ...prev.events],
        auditLogs: appendLog(prev, `ইভেন্ট যুক্ত: "${ev.titleBn}"`),
      }));
    },
    [user]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
        auditLogs: appendLog(prev, `ইভেন্ট মুছে ফেলা হয়েছে (${id})`),
      }));
    },
    [user]
  );

  const addGalleryItem = useCallback(
    (item: Omit<GalleryItem, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        gallery: [{...item, id: uid('g')}, ...prev.gallery],
        auditLogs: appendLog(prev, `গ্যালারিতে ছবি যুক্ত: "${item.titleBn}"`),
      }));
    },
    [user]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
        auditLogs: appendLog(prev, `গ্যালারি থেকে ছবি অপসারণ`),
      }));
    },
    [user]
  );

  const submitAdmission = useCallback(
    (app: Omit<AdmissionApplication, 'id' | 'trackingId' | 'submittedAt' | 'status'>) => {
      const created: AdmissionApplication = {
        ...app,
        id: uid('adm'),
        trackingId: generateTrackingId(),
        submittedAt: todayIso(),
        status: 'pending',
      };
      setDb((prev) => ({
        ...prev,
        admissions: [created, ...prev.admissions],
        auditLogs: appendLog(prev, `ভর্তি আবেদন জমা: ${created.trackingId}`, created.studentNameBn),
      }));
      return created;
    },
    []
  );

  const updateAdmissionStatus = useCallback(
    (id: string, status: AdmissionApplication['status']) => {
      setDb((prev) => ({
        ...prev,
        admissions: prev.admissions.map((a) => (a.id === id ? {...a, status} : a)),
        auditLogs: appendLog(prev, `ভর্তি অবস্থা → ${status}`),
      }));
    },
    [user]
  );

  const submitContact = useCallback((sub: Omit<ContactSubmission, 'id' | 'submittedAt' | 'status'>) => {
    const created: ContactSubmission = {
      ...sub,
      id: uid('sub'),
      submittedAt: todayIso(),
      status: 'unread',
    };
    setDb((prev) => ({
      ...prev,
      submissions: [created, ...prev.submissions],
    }));
  }, []);

  const toggleSubmissionStatus = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === id ? {...s, status: s.status === 'unread' ? 'resolved' : 'unread'} : s
      ),
    }));
  }, []);

  const upsertResult = useCallback(
    (res: StudentResult) => {
      setDb((prev) => {
        const exists = prev.results.some((r) => r.id === res.id);
        return {
          ...prev,
          results: exists ? prev.results.map((r) => (r.id === res.id ? res : r)) : [res, ...prev.results],
          auditLogs: appendLog(prev, `ফলাফল প্রকাশ: শ্রেণি ${res.classLevel} (${res.section}) · রোল ${res.roll}`),
        };
      });
    },
    [user]
  );

  const saveAttendance = useCallback(
    (rec: AttendanceRecord) => {
      setDb((prev) => {
        const filtered = prev.attendance.filter(
          (a) => !(a.date === rec.date && a.classLevel === rec.classLevel && a.section === rec.section)
        );
        return {
          ...prev,
          attendance: [rec, ...filtered],
          auditLogs: appendLog(
            prev,
            `উপস্থিতি সংরক্ষণ: শ্রেণি ${rec.classLevel} (${rec.section ?? 'ক'}) · উপস্থিত ${rec.presentRolls.length} জন`
          ),
        };
      });
    },
    [user]
  );

  const addVisitor = useCallback(
    (v: Omit<VisitorLog, 'id' | 'visitorCode'>) => {
      setDb((prev) => {
        const code = `VID${String(prev.visitors.length + 1).padStart(3, '0')}`;
        return {
          ...prev,
          visitors: [{...v, id: uid('vis'), visitorCode: code}, ...prev.visitors],
          auditLogs: appendLog(prev, `ভিজিটর এন্ট্রি: ${v.visitorName} (${code})`),
        };
      });
    },
    [user]
  );

  const checkoutVisitor = useCallback(
    (id: string) => {
      const nowStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      setDb((prev) => ({
        ...prev,
        visitors: prev.visitors.map((v) => (v.id === id ? {...v, checkOutTime: nowStr} : v)),
        auditLogs: appendLog(prev, `ভিজিটর চেক-আউট (${id})`),
      }));
    },
    [user]
  );

  const addGeoLog = useCallback(
    (g: Omit<GeoFenceLog, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        geoLogs: [{...g, id: uid('geo')}, ...prev.geoLogs],
        auditLogs: appendLog(prev, `জিও ফেন্স ${g.action}: ${g.coords}`),
      }));
    },
    [user]
  );

  const addHomework = useCallback(
    (h: Omit<HomeworkItem, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        homework: [{...h, id: uid('hw')}, ...prev.homework],
        auditLogs: appendLog(prev, `নতুন হোমওয়ার্ক: ${h.titleBn}`),
      }));
    },
    [user]
  );

  const deleteHomework = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        homework: prev.homework.filter((item) => item.id !== id),
        auditLogs: appendLog(prev, `হোমওয়ার্ক অপসারণ (${id})`),
      }));
    },
    [user]
  );

  const addMcqExam = useCallback(
    (exam: Omit<McqExam, 'id' | 'createdAt'>) => {
      const created: McqExam = {...exam, id: uid('mcq'), createdAt: todayIso()};
      setDb((prev) => ({
        ...prev,
        mcqExams: [created, ...prev.mcqExams],
        auditLogs: appendLog(prev, `নতুন MCQ উত্তরপত্র: "${exam.titleBn}"`),
      }));
      return created;
    },
    [user]
  );

  const addFeePayment = useCallback(
    (
      payment: Omit<FeeRecord, 'id' | 'receiptNo' | 'paidDate' | 'paidTime'>,
      options?: {clearPreviousDues?: boolean}
    ) => {
      const now = new Date();
      const maxSeq = db.fees.reduce((max, f) => {
        const m = f.receiptNo?.match(/(\d+)$/);
        return m ? Math.max(max, Number(m[1])) : max;
      }, 93);
      const seq = String(maxSeq + 1).padStart(4, '0');
      const receiptNo = `MHS-${now.getFullYear()}-RCP-${seq}`;
      const created: FeeRecord = {
        ...payment,
        id: uid('fee'),
        receiptNo,
        paidDate: todayIso(),
        paidTime: now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
        collectedBy: payment.collectedBy ?? user?.nameBn ?? 'হিসাব শাখা',
      };
      setDb((prev) => {
        const nextFees = prev.fees.map((f) => {
          if (!options?.clearPreviousDues) return f;
          const sameStudent =
            f.classLevel === payment.classLevel &&
            f.roll === payment.roll &&
            (!f.section || !payment.section || f.section === payment.section);
          const hasDue = !f.dueCleared && ((f.dueAmount ?? (f.status === 'due' ? f.amount : 0)) > 0);
          if (sameStudent && hasDue) {
            return {
              ...f,
              dueCleared: true,
              clearedByReceiptNo: receiptNo,
            };
          }
          return f;
        });
        return {
          ...prev,
          fees: [created, ...nextFees],
          auditLogs: appendLog(
            prev,
            `বেতন রসিদ তৈরি: ${receiptNo} · রোল ${payment.roll} · জমা ৳${payment.paidAmount ?? payment.amount} · বকেয়া ৳${payment.dueAmount ?? 0}`
          ),
        };
      });
      return created;
    },
    [db.fees.length, user]
  );

  const deleteFeeRecord = useCallback(
    (id: string) => {
      setDb((prev) => {
        const target = prev.fees.find((f) => f.id === id);
        const restored = prev.fees
          .filter((f) => f.id !== id)
          .map((f) =>
            target?.receiptNo && f.clearedByReceiptNo === target.receiptNo
              ? {...f, dueCleared: false, clearedByReceiptNo: undefined}
              : f
          );
        return {
          ...prev,
          fees: restored,
          auditLogs: appendLog(prev, `বেতন রসিদ মুছে ফেলা হয়েছে (${target?.receiptNo ?? id})`),
        };
      });
    },
    [user]
  );

  const submitAccountRequest = useCallback((req: Omit<PortalAccountRequest, 'id' | 'submittedAt' | 'status'>) => {
    setDb((prev) => ({
      ...prev,
      accountRequests: [{...req, id: uid('req'), submittedAt: todayIso(), status: 'pending'}, ...prev.accountRequests],
    }));
  }, []);

  const updateAccountRequest = useCallback(
    (id: string, status: PortalAccountRequest['status']) => {
      setDb((prev) => ({
        ...prev,
        accountRequests: prev.accountRequests.map((r) => (r.id === id ? {...r, status} : r)),
        auditLogs: appendLog(prev, `অ্যাকাউন্ট আবেদন → ${status}`),
      }));
    },
    [user]
  );

  const updateSettings = useCallback(
    (patch: Partial<SchoolSettings>) => {
      setDb((prev) => ({
        ...prev,
        settings: {...prev.settings, ...patch},
        auditLogs: appendLog(prev, `সেটিংস হালনাগাদ করা হয়েছে।`),
      }));
    },
    [user]
  );

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `musapur-smart-app-${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify(lang === 'bn' ? 'ব্যাকআপ ডাউনলোড হয়েছে।' : 'Backup JSON downloaded.', 'success');
  }, [db, lang, notify]);

  const importBackup = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<SchoolDatabase>;
        if (!Array.isArray(parsed.notices) || !Array.isArray(parsed.results)) return false;
        const seed = createSeedDatabase();
        setDb({...seed, ...parsed, settings: {...seed.settings, ...(parsed.settings ?? {})}});
        notify(lang === 'bn' ? 'ব্যাকআপ পুনরুদ্ধার হয়েছে।' : 'Backup restored.', 'success');
        return true;
      } catch {
        return false;
      }
    },
    [lang, notify]
  );

  const resetDemoData = useCallback(() => {
    setDb(createSeedDatabase());
    notify(lang === 'bn' ? 'প্রাথমিক তথ্য রিসেট হয়েছে।' : 'Default data restored.', 'info');
  }, [lang, notify]);

  return (
    <SchoolContext.Provider
      value={{
        db,
        lang,
        setLang,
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
        notify,
        user,
        loginDemo,
        logout,
        addNotice,
        deleteNotice,
        addTeacher,
        updateTeacher,
        updateTeacherPhoto,
        deleteTeacher,
        addCommitteeMember,
        deleteCommitteeMember,
        addEvent,
        deleteEvent,
        addGalleryItem,
        deleteGalleryItem,
        submitAdmission,
        updateAdmissionStatus,
        submitContact,
        toggleSubmissionStatus,
        upsertResult,
        saveAttendance,
        addVisitor,
        checkoutVisitor,
        addGeoLog,
        addHomework,
        deleteHomework,
        addMcqExam,
        addFeePayment,
        deleteFeeRecord,
        submitAccountRequest,
        updateAccountRequest,
        updateSettings,
        exportBackup,
        importBackup,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
