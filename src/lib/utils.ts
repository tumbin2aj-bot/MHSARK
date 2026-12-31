import {Language, PrintableDocument, StudentResult, SubjectMark} from '../types/school';
import {SCHOOL_INFO} from '../data/assets';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function fmtNum(input: string | number, lang: Language): string {
  return lang === 'bn' ? toBnDigits(input) : String(input);
}

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatDate(iso: string, lang: Language): string {
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  if (lang === 'bn') {
    return `${toBnDigits(d)} ${BN_MONTHS[m - 1] ?? ''} ${toBnDigits(y)}`;
  }
  return `${d} ${EN_MONTHS[m - 1] ?? ''} ${y}`;
}

export function getGrade(marks: number): {letter: string; point: number} {
  if (marks >= 80) return {letter: 'A+', point: 5.0};
  if (marks >= 70) return {letter: 'A', point: 4.0};
  if (marks >= 60) return {letter: 'A-', point: 3.5};
  if (marks >= 50) return {letter: 'B', point: 3.0};
  if (marks >= 40) return {letter: 'C', point: 2.0};
  if (marks >= 33) return {letter: 'D', point: 1.0};
  return {letter: 'F', point: 0.0};
}

export function summarizeResult(result: StudentResult): {
  totalMarks: number;
  maxMarks: number;
  gpa: number;
  letter: string;
  passed: boolean;
} {
  const totalMarks = result.subjects.reduce((sum, s) => sum + s.total, 0);
  const maxMarks = result.subjects.length * 100;
  const grades = result.subjects.map((s) => getGrade(s.total));
  const passed = grades.every((g) => g.point > 0);
  const gpa = passed && grades.length > 0
    ? Number((grades.reduce((sum, g) => sum + g.point, 0) / grades.length).toFixed(2))
    : 0.0;

  let letter = 'F';
  if (passed) {
    if (gpa >= 5.0) letter = 'A+';
    else if (gpa >= 4.0) letter = 'A';
    else if (gpa >= 3.5) letter = 'A-';
    else if (gpa >= 3.0) letter = 'B';
    else if (gpa >= 2.0) letter = 'C';
    else if (gpa >= 1.0) letter = 'D';
  }
  return {totalMarks, maxMarks, gpa, letter, passed};
}

export function makeSubject(
  code: string,
  nameBn: string,
  nameEn: string,
  written: number,
  mcq: number,
  practical = 0
): SubjectMark {
  return {code, nameBn, nameEn, written, mcq, practical, total: written + mcq + practical};
}

export function classLabel(cls: string, lang: Language): string {
  const mapBn: Record<string, string> = {
    '6': '৬ষ্ঠ শ্রেণি',
    '7': '৭ম শ্রেণি',
    '8': '৮ম শ্রেণি',
    '9': '৯ম শ্রেণি',
    '10': '১০ম শ্রেণি',
  };
  const mapEn: Record<string, string> = {
    '6': 'Class 6',
    '7': 'Class 7',
    '8': 'Class 8',
    '9': 'Class 9',
    '10': 'Class 10',
  };
  return lang === 'bn' ? (mapBn[cls] ?? `শ্রেণি ${cls}`) : (mapEn[cls] ?? `Class ${cls}`);
}

export function sectionLabel(cls: string, sec: 'ক' | 'খ', lang: Language): string {
  if (cls === '9' || cls === '10') {
    if (sec === 'ক') return lang === 'bn' ? 'শাখা ক (বিজ্ঞান ও বাণিজ্য)' : 'Section A (Science & Business)';
    return lang === 'bn' ? 'শাখা খ (মানবিক)' : 'Section B (Humanities)';
  }
  if (sec === 'ক') return lang === 'bn' ? 'শাখা ক' : 'Section A';
  return lang === 'bn' ? 'শাখা খ' : 'Section B';
}

export function groupLabel(group: string | undefined, lang: Language): string {
  if (!group) return lang === 'bn' ? 'সাধারণ' : 'General';
  if (lang === 'bn') {
    return group === 'science' ? 'বিজ্ঞান' : group === 'humanities' ? 'মানবিক' : 'ব্যবসায় শিক্ষা';
  }
  return group === 'science' ? 'Science' : group === 'humanities' ? 'Humanities' : 'Business Studies';
}

export function examLabel(exam: StudentResult['examName'], lang: Language): string {
  const bn: Record<StudentResult['examName'], string> = {
    'annual': 'বার্ষিক পরীক্ষা',
    'half-yearly': 'অর্ধবার্ষিক পরীক্ষা',
    'pre-test': 'প্রাক-নির্বাচনি পরীক্ষা',
    'test': 'নির্বাচনি পরীক্ষা',
  };
  const en: Record<StudentResult['examName'], string> = {
    'annual': 'Annual Examination',
    'half-yearly': 'Half-Yearly Examination',
    'pre-test': 'Pre-Test Examination',
    'test': 'Test Examination',
  };
  return lang === 'bn' ? bn[exam] : en[exam];
}

export function categoryLabel(cat: string, lang: Language): string {
  const bn: Record<string, string> = {
    exam: 'পরীক্ষা',
    admission: 'ভর্তি',
    holiday: 'ছুটি',
    academic: 'একাডেমিক',
    general: 'সাধারণ',
    sports: 'ক্রীড়া',
    science: 'বিজ্ঞান',
    cultural: 'সাংস্কৃতিক',
    national: 'জাতীয় দিবস',
    campus: 'ক্যাম্পাস',
    form: 'আবেদন ফরম',
    routine: 'রুটিন',
    syllabus: 'সিলেবাস',
    policy: 'নীতিমালা',
  };
  const en: Record<string, string> = {
    exam: 'Examination',
    admission: 'Admission',
    holiday: 'Holiday',
    academic: 'Academic',
    general: 'General',
    sports: 'Sports',
    science: 'Science',
    cultural: 'Cultural',
    national: 'National Day',
    campus: 'Campus',
    form: 'Forms',
    routine: 'Routine',
    syllabus: 'Syllabus',
    policy: 'Policy',
  };
  return lang === 'bn' ? (bn[cat] ?? cat) : (en[cat] ?? cat);
}

export function getInitials(nameEn: string): string {
  const clean = nameEn.replace(/^(Md\.|Mrs\.|Mr\.|Ms\.|Dr\.|Mst\.)\s+/i, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function generateTrackingId(): string {
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `MHS-2026-${suffix}`;
}

export function downloadDocumentFile(doc: PrintableDocument): void {
  const header = `${SCHOOL_INFO.nameBn} (${SCHOOL_INFO.nameEn})\n${SCHOOL_INFO.addressBn} | EIIN: ${SCHOOL_INFO.eiin} | MPO: ${SCHOOL_INFO.mpo}\n${SCHOOL_INFO.boardBn}\n${'='.repeat(64)}\n`;
  const meta = [
    doc.memoNo ? `স্মারক নং: ${doc.memoNo}` : '',
    doc.date ? `তারিখ: ${doc.date}` : '',
  ]
    .filter(Boolean)
    .join('   |   ');
  const content = `${header}${meta ? meta + '\n' : ''}\n${doc.title}\n${doc.subtitle ? doc.subtitle + '\n' : ''}${'-'.repeat(64)}\n\n${doc.body}\n\n${'-'.repeat(64)}\nযোগাযোগ: ${SCHOOL_INFO.phoneDisplay} | ${SCHOOL_INFO.email}\n`;
  const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = doc.filename.endsWith('.txt') ? doc.filename : `${doc.filename}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Resize and compress an uploaded image file to a compact JPEG data URL for localStorage */
export function compressImageFile(file: File, maxSize = 400, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

