import {LegalDocId} from '../types/school';

export interface PeriodItem {
  subjectBn: string;
  subjectEn: string;
  teacherBn: string;
  teacherEn: string;
  time: string;
  periodNo: number;
  tint: 'pink' | 'blue' | 'green' | 'amber' | 'violet';
}

export interface RoutineDay {
  dayKey: string;
  dayNum: string;
  shortBn: string;
  shortEn: string;
  dayBn: string;
  dayEn: string;
  periods: PeriodItem[];
}

const DAYS_META = [
  {dayKey: 'sun', dayNum: '13', shortBn: 'রবি', shortEn: 'Sun', dayBn: 'রবিবার', dayEn: 'Sunday'},
  {dayKey: 'mon', dayNum: '14', shortBn: 'সোম', shortEn: 'Mon', dayBn: 'সোমবার', dayEn: 'Monday'},
  {dayKey: 'tue', dayNum: '15', shortBn: 'মঙ্গল', shortEn: 'Tue', dayBn: 'মঙ্গলবার', dayEn: 'Tuesday'},
  {dayKey: 'wed', dayNum: '16', shortBn: 'বুধ', shortEn: 'Wed', dayBn: 'বুধবার', dayEn: 'Wednesday'},
  {dayKey: 'thu', dayNum: '17', shortBn: 'বৃহঃ', shortEn: 'Thu', dayBn: 'বৃহস্পতিবার', dayEn: 'Thursday'},
];

const TIMES = [
  '10:00 AM - 10:45 AM',
  '10:45 AM - 11:30 AM',
  '11:30 AM - 12:15 PM',
  '12:45 PM - 01:30 PM',
  '01:30 PM - 02:15 PM',
  '02:15 PM - 03:00 PM',
];

const TINTS: PeriodItem['tint'][] = ['pink', 'amber', 'green', 'blue', 'violet', 'pink'];

function buildSchedule(
  matrix: {bn: string; en: string; tBn: string; tEn: string}[][]
): RoutineDay[] {
  return DAYS_META.map((d, dIdx) => ({
    ...d,
    periods: (matrix[dIdx] ?? matrix[0]).map((p, pIdx) => ({
      subjectBn: p.bn,
      subjectEn: p.en,
      teacherBn: p.tBn,
      teacherEn: p.tEn,
      time: TIMES[pIdx] ?? '02:15 PM - 03:00 PM',
      periodNo: pIdx + 1,
      tint: TINTS[pIdx % TINTS.length],
    })),
  }));
}

export const ROUTINE_BY_KEY: Record<string, RoutineDay[]> = {
  '6-ক': buildSchedule([
    [
      {bn: 'বাংলা', en: 'Bangla', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'ইংরেজি', en: 'English', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'বাওবি', en: 'BGS', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'ধর্ম শিক্ষা', en: 'Religion', tBn: 'মাওলানা আ. হালিম', tEn: 'Abdul Halim'},
    ],
    [
      {bn: 'ইংরেজি', en: 'English', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বাংলা', en: 'Bangla', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'শারীরিক শিক্ষা', en: 'Physical Ed.', tBn: 'কামাল উদ্দিন', tEn: 'Kamal Uddin'},
    ],
  ]),
  '7-ক': buildSchedule([
    [
      {bn: 'ইংরেজি', en: 'English', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'বাংলা', en: 'Bangla', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
      {bn: 'কৃষিশিক্ষা', en: 'Agriculture', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
    ],
  ]),
  '8-ক': buildSchedule([
    [
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
      {bn: 'ধর্ম শিক্ষা', en: 'Religion', tBn: 'মাওলানা আ. হালিম', tEn: 'Abdul Halim'},
    ],
    [
      {bn: 'বাংলা ২য়', en: 'Bangla 2nd', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'ইংরেজি ২য়', en: 'English 2nd', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বাওবি', en: 'BGS', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'কৃষিশিক্ষা', en: 'Agriculture', tBn: 'মো. জহিরুল হক', tEn: 'Zahirul Haque'},
    ],
  ]),
  '8-খ': buildSchedule([
    [
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'গণিত', en: 'Mathematics', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'বিজ্ঞান', en: 'Science', tBn: 'সুমন চন্দ্র দাস', tEn: 'Sumon Das'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'ধর্ম শিক্ষা', en: 'Religion', tBn: 'মাওলানা আ. হালিম', tEn: 'Abdul Halim'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
    ],
  ]),
  '9-ক': buildSchedule([
    [
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'সাধারণ গণিত', en: 'General Math', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'পদার্থ / হিসাববিজ্ঞান', en: 'Physics / Accounting', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'রসায়ন / ফিন্যান্স', en: 'Chemistry / Finance', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
    ],
    [
      {bn: 'ইংরেজি ২য়', en: 'English 2nd', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'রসায়ন / ফিন্যান্স', en: 'Chemistry / Finance', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'সাধারণ গণিত', en: 'General Math', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'জীববিজ্ঞান / ব্যব. উদ্যোগ', en: 'Biology / Bus. Ent.', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'বাংলা ২য়', en: 'Bangla 2nd', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'ধর্ম ও নৈতিকতা', en: 'Religion', tBn: 'মাওলানা আ. হালিম', tEn: 'Abdul Halim'},
    ],
  ]),
  '9-খ': buildSchedule([
    [
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'সাধারণ গণিত', en: 'General Math', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'ইতিহাস ও বিশ্বসভ্যতা', en: 'History', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'পৌরনীতি ও নাগরিকতা', en: 'Civics', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
    ],
  ]),
  '10-ক': buildSchedule([
    [
      {bn: 'পদার্থ / হিসাববিজ্ঞান', en: 'Physics / Accounting', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'সাধারণ গণিত', en: 'General Math', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'রসায়ন / ফিন্যান্স', en: 'Chemistry / Finance', tBn: 'সুমন দাস / জহিরুল হক', tEn: 'Sumon / Zahirul'},
      {bn: 'আইসিটি ল্যাব', en: 'ICT Lab', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
    ],
  ]),
  '10-খ': buildSchedule([
    [
      {bn: 'ইতিহাস ও বিশ্বসভ্যতা', en: 'History', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'বাংলা ১ম', en: 'Bangla 1st', tBn: 'মো. আবুল কালাম আজাদ', tEn: 'Abul Kalam Azad'},
      {bn: 'সাধারণ গণিত', en: 'General Math', tBn: 'মো. সাইফুল ইসলাম', tEn: 'Saiful Islam'},
      {bn: 'ইংরেজি ১ম', en: 'English 1st', tBn: 'নাজমুন নাহার বেগম', tEn: 'Nazmun Nahar'},
      {bn: 'ভূগোল ও অর্থনীতি', en: 'Geography & Econ.', tBn: 'তাহমিনা সুলতানা', tEn: 'Tahmina Sultana'},
      {bn: 'আইসিটি', en: 'ICT', tBn: 'ফারজানা আক্তার', tEn: 'Farjana Akter'},
    ],
  ]),
};

export const CLASS_SECTIONS_STRUCTURE = [
  {
    cls: '6',
    titleBn: '৬ষ্ঠ শ্রেণি',
    titleEn: 'Class 6',
    sectionsBn: 'সাধারণ শাখা',
    sectionsEn: 'General Section',
    detailBn: 'প্রাথমিক ভিত্তি ও এনসিটিবি সাধারণ পাঠ্যক্রম',
    detailEn: 'Foundation secondary curriculum (NCTB)',
  },
  {
    cls: '7',
    titleBn: '৭ম শ্রেণি',
    titleEn: 'Class 7',
    sectionsBn: 'সাধারণ শাখা',
    sectionsEn: 'General Section',
    detailBn: 'সাধারণ পাঠ্যক্রম ও আইসিটি হাতে-কলমে শিক্ষা',
    detailEn: 'General curriculum with hands-on ICT',
  },
  {
    cls: '8',
    titleBn: '৮ম শ্রেণি',
    titleEn: 'Class 8',
    sectionsBn: '২টি শাখা — শাখা ক ও শাখা খ',
    sectionsEn: '2 Sections — Section A (ক) & Section B (খ)',
    detailBn: 'শিক্ষার্থীর সংখ্যানুযায়ী ক ও খ — দুই শাখায় শ্রেণি কার্যক্রম',
    detailEn: 'Two balanced sections (A & B) for focused classroom attention',
  },
  {
    cls: '9',
    titleBn: '৯ম শ্রেণি',
    titleEn: 'Class 9',
    sectionsBn: 'শাখা ক (বিজ্ঞান ও বাণিজ্য) · শাখা খ (মানবিক)',
    sectionsEn: 'Section A (Science & Business) · Section B (Humanities)',
    detailBn: 'শাখা ক-তে বিজ্ঞান ও ব্যবসায় শিক্ষা; শাখা খ-তে মানবিক বিভাগ',
    detailEn: 'Section A hosts Science & Business Studies; Section B hosts Humanities',
  },
  {
    cls: '10',
    titleBn: '১০ম শ্রেণি',
    titleEn: 'Class 10',
    sectionsBn: 'শাখা ক (বিজ্ঞান ও বাণিজ্য) · শাখা খ (মানবিক)',
    sectionsEn: 'Section A (Science & Business) · Section B (Humanities)',
    detailBn: 'শাখা ক-তে বিজ্ঞান ও ব্যবসায় শিক্ষা; শাখা খ-তে মানবিক বিভাগ (এসএসসি প্রস্তুতি)',
    detailEn: 'Section A hosts Science & Business Studies; Section B hosts Humanities (SSC prep)',
  },
];

export const EXAM_SCHEDULE = [
  {date: '2026-11-22', subjectBn: 'বাংলা ১ম পত্র', subjectEn: 'Bangla 1st Paper', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-11-24', subjectBn: 'বাংলা ২য় পত্র', subjectEn: 'Bangla 2nd Paper', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-11-26', subjectBn: 'ইংরেজি ১ম পত্র', subjectEn: 'English 1st Paper', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-11-29', subjectBn: 'ইংরেজি ২য় পত্র', subjectEn: 'English 2nd Paper', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-12-01', subjectBn: 'সাধারণ গণিত', subjectEn: 'General Mathematics', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-12-03', subjectBn: 'বিজ্ঞান / পদার্থ / হিসাববিজ্ঞান (শাখা ক) ও ইতিহাস (শাখা খ)', subjectEn: 'Science / Physics / Accounting (Sec A) & History (Sec B)', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১:০০'},
  {date: '2026-12-06', subjectBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', subjectEn: 'ICT', classes: '৬ষ্ঠ – ৯ম', time: 'সকাল ১০:০০ – দুপুর ১২:০০'},
];

export const ACADEMIC_CALENDAR = [
  {monthBn: 'জানুয়ারি ২০২৭', monthEn: 'January 2027', eventBn: 'নতুন শিক্ষাবর্ষের পাঠ্যবই বিতরণ ও ক্লাস শুরু', eventEn: 'Textbook distribution & new session begins'},
  {monthBn: 'ফেব্রুয়ারি ২০২৭', monthEn: 'February 2027', eventBn: 'বার্ষিক ক্রীড়া প্রতিযোগিতা ও আন্তর্জাতিক মাতৃভাষা দিবস', eventEn: 'Annual sports & International Mother Language Day'},
  {monthBn: 'মার্চ ২০২৭', monthEn: 'March 2027', eventBn: 'মহান স্বাধীনতা ও জাতীয় দিবস উদযাপন', eventEn: 'Independence & National Day observance'},
  {monthBn: 'জুন ২০২৭', monthEn: 'June 2027', eventBn: 'অর্ধবার্ষিক ও প্রাক-নির্বাচনি পরীক্ষা', eventEn: 'Half-yearly & Pre-test examinations'},
  {monthBn: 'অক্টোবর ২০২৭', monthEn: 'October 2027', eventBn: 'দশম শ্রেণির (শাখা ক ও খ) নির্বাচনি পরীক্ষা ও অভিভাবক সমাবেশ', eventEn: 'Class 10 (Sec A & B) Test exam & Guardian assembly'},
  {monthBn: 'নভেম্বর–ডিসেম্বর ২০২৭', monthEn: 'Nov–Dec 2027', eventBn: 'বার্ষিক পরীক্ষা, বিজয় দিবস ও ফলাফল প্রকাশ', eventEn: 'Annual exam, Victory Day & Result publication'},
];

export const SSC_ARCHIVE = [
  {year: '2025', appeared: 148, passed: 132, passRate: '89.19%', gpa5: 14},
  {year: '2024', appeared: 142, passed: 124, passRate: '87.32%', gpa5: 11},
  {year: '2023', appeared: 136, passed: 116, passRate: '85.29%', gpa5: 9},
  {year: '2022', appeared: 129, passed: 109, passRate: '84.50%', gpa5: 8},
];

export const ADMISSION_SEATS = [
  {cls: '6', seats: 120, feeBn: '৫০০ টাকা (সেশন ফিসহ প্রযোজ্য)', feeEn: 'BDT 500 (plus applicable session fee)', eligibilityBn: '৫ম শ্রেণি উত্তীর্ণ ও সরকারি বয়সসীমা অনুযায়ী (ন্যূনতম ১১+ বছর)', eligibilityEn: 'Completed Class 5 per government age policy'},
  {cls: '7', seats: 25, feeBn: '৫৫০ টাকা (আসন শূন্য সাপেক্ষে)', feeEn: 'BDT 550 (subject to vacancy)', eligibilityBn: '৬ষ্ঠ শ্রেণি উত্তীর্ণ ও ছাড়পত্র (TC)', eligibilityEn: 'Passed Class 6 with Transfer Certificate'},
  {cls: '8', seats: 30, feeBn: '৬০০ টাকা (শাখা ক ও খ — শূন্য আসন সাপেক্ষে)', feeEn: 'BDT 600 (Section A & B vacancies)', eligibilityBn: '৭ম শ্রেণি উত্তীর্ণ ও ছাড়পত্র (TC)', eligibilityEn: 'Passed Class 7 with Transfer Certificate'},
  {cls: '9', seats: 40, feeBn: '৬৫০ টাকা (শাখা ক: বিজ্ঞান/বাণিজ্য · শাখা খ: মানবিক)', feeEn: 'BDT 650 (Sec A: Sci/Bus · Sec B: Hum)', eligibilityBn: '৮ম শ্রেণি উত্তীর্ণ, বোর্ড রেজিস্ট্রেশন ও ছাড়পত্র', eligibilityEn: 'Passed Class 8 with registration & TC'},
];

export const FAQ_ITEMS = [
  {
    qBn: 'মুছাপুর উচ্চ বিদ্যালয়ের EIIN, MPO ও যোগাযোগ নম্বর কত?',
    qEn: 'What are the EIIN, MPO, and official phone numbers?',
    aBn: 'প্রতিষ্ঠানের EIIN নম্বর 107335, MPO নম্বর 1103041301 এবং অফিশিয়াল ফোন নম্বর 01746041157। এটি কুমিল্লা শিক্ষা বোর্ডের অধিভুক্ত।',
    aEn: 'The EIIN is 107335, MPO code is 1103041301, and official phone is 01746041157, affiliated with the Cumilla Education Board.',
  },
  {
    qBn: '৮ম, ৯ম ও ১০ম শ্রেণির শাখা বিন্যাস কীভাবে সাজানো হয়েছে?',
    qEn: 'How are the sections structured in Classes 8, 9, and 10?',
    aBn: '৮ম শ্রেণিতে ২টি শাখা (শাখা ক ও শাখা খ) রয়েছে। ৯ম ও ১০ম শ্রেণিতেও ২টি করে শাখা রয়েছে — শাখা ক-তে বিজ্ঞান ও বাণিজ্য (ব্যবসায় শিক্ষা) এবং শাখা খ-তে মানবিক বিভাগ।',
    aEn: 'Class 8 has 2 sections (Section A & B). Both Class 9 and Class 10 have Section A for Science & Business Studies and Section B for Humanities.',
  },
  {
    qBn: 'অনলাইন ভর্তি আবেদন করার পর কী করতে হবে?',
    qEn: 'What are the next steps after submitting the online admission form?',
    aBn: 'আবেদন জমা দেওয়ার সাথে সাথে একটি ট্র্যাকিং নম্বর ও প্রিন্টযোগ্য স্লিপ পাবেন। সেটি প্রিন্ট করে জন্ম নিবন্ধন, পূর্ববর্তী শ্রেণির প্রত্যয়নপত্র ও ২ কপি পাসপোর্ট ছবিসহ বিদ্যালয় অফিসে জমা দিন।',
    aEn: 'Print the generated tracking slip and submit it to the school office with the birth certificate copy, testimonial/TC, and 2 passport photos.',
  },
  {
    qBn: 'কীভাবে শিক্ষার্থীর পরীক্ষার ফলাফল দেখা যাবে?',
    qEn: 'How can I check exam results?',
    aBn: 'ফলাফল পাতায় গিয়ে শ্রেণি, শাখা, পরীক্ষা, সাল ও রোল নম্বর লিখলেই তাৎক্ষণিক নম্বরপত্র ও GPA দেখা এবং প্রিন্ট/PDF সংরক্ষণ করা যাবে।',
    aEn: 'Go to the Results page, select the class, exam, year, and enter the roll number to view and print the full marksheet with GPA.',
  },
  {
    qBn: 'অফিস সময় ও যোগাযোগের ঠিকানা কী?',
    qEn: 'What are the office hours and phone number?',
    aBn: 'রবিবার থেকে বৃহস্পতিবার সকাল ৯:০০টা থেকে বিকাল ৪:০০টা। অফিশিয়াল মোবাইল: 01746041157 · ইমেইল: sm107335@gmail.com।',
    aEn: 'Sunday to Thursday, 9:00 AM to 4:00 PM. Phone: 01746041157 · Email: sm107335@gmail.com.',
  },
];

export const LEGAL_DOCUMENTS: Record<
  LegalDocId,
  {titleBn: string; titleEn: string; updatedBn: string; updatedEn: string; sections: {headingBn: string; headingEn: string; bodyBn: string; bodyEn: string}[]}
> = {
  privacy: {
    titleBn: 'গোপনীয়তা নীতি (Privacy Policy)',
    titleEn: 'Privacy Policy',
    updatedBn: 'সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬',
    updatedEn: 'Last updated: 16 December 2026',
    sections: [
      {
        headingBn: '১. কোন তথ্য সংগ্রহ করা হয়',
        headingEn: '1. Information We Collect',
        bodyBn: 'অনলাইন ভর্তি আবেদন, ভিজিটর লগ, যোগাযোগ ফর্ম, প্রত্যয়নপত্রের আবেদন বা তথ্য অধিকার (RTI) অনুরোধের মাধ্যমে শিক্ষার্থী, অতিথি ও অভিভাবকের প্রয়োজনীয় তথ্য সংগ্রহ করা হয়।',
        bodyEn: 'We collect student, visitor, and guardian details only when submitted through admission, visitor log, contact, certificate, or RTI forms.',
      },
      {
        headingBn: '২. তথ্য ব্যবহারের উদ্দেশ্য ও সংরক্ষণ',
        headingEn: '2. Purpose & Retention',
        bodyBn: 'সংগৃহীত তথ্য কেবল ভর্তি প্রক্রিয়া, উপস্থিতি, ক্যাম্পাস নিরাপত্তা, একাডেমিক ফলাফল ও অভিভাবক যোগাযোগের কাজে ব্যবহৃত হয়।',
        bodyEn: 'Collected data is used strictly for admissions, attendance, campus security, academic results, and guardian communication.',
      },
      {
        headingBn: '৩. যোগাযোগ',
        headingEn: '3. Contact for Privacy',
        bodyBn: 'যেকোনো তথ্যের সংশোধন বা অপসারণের জন্য 01746041157 অথবা sm107335@gmail.com-এ যোগাযোগ করুন।',
        bodyEn: 'For corrections or removal requests, contact 01746041157 or sm107335@gmail.com.',
      },
    ],
  },
  terms: {
    titleBn: 'ব্যবহারের শর্তাবলী (Terms of Use)',
    titleEn: 'Terms of Use',
    updatedBn: 'সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬',
    updatedEn: 'Last updated: 16 December 2026',
    sections: [
      {
        headingBn: '১. সাধারণ গ্রহণযোগ্যতা',
        headingEn: '1. Acceptance of Terms',
        bodyBn: 'মুছাপুর উচ্চ বিদ্যালয়ের স্মার্ট অ্যাপ ও পোর্টাল ব্যবহার করার মাধ্যমে আপনি প্রাতিষ্ঠানিক নিয়ম ও শর্তাবলী মেনে নিতে সম্মত হচ্ছেন।',
        bodyEn: 'By accessing the Musapur High School smart portal and PWA, you agree to these institutional terms.',
      },
    ],
  },
  cookies: {
    titleBn: 'কুকি ও লোকাল স্টোরেজ নীতি',
    titleEn: 'Cookie & Local Storage Policy',
    updatedBn: 'সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬',
    updatedEn: 'Last updated: 16 December 2026',
    sections: [
      {
        headingBn: '১. প্রয়োজনীয় স্টোরেজ',
        headingEn: '1. Essential Storage Only',
        bodyBn: 'এই অ্যাপে কোনো বিজ্ঞাপনী ট্র্যাকিং কুকি নেই। কেবল ভাষা পছন্দ, অফলাইন ক্যাশ ও পোর্টাল রেকর্ড সংরক্ষণে ব্রাউজার স্টোরেজ ব্যবহৃত হয়।',
        bodyEn: 'Zero advertising cookies are used. Local browser storage is used only for language preference, offline cache, and portal records.',
      },
    ],
  },
  disclaimer: {
    titleBn: 'দাবিত্যাগ (Disclaimer)',
    titleEn: 'Disclaimer',
    updatedBn: 'সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬',
    updatedEn: 'Last updated: 16 December 2026',
    sections: [
      {
        headingBn: '১. তথ্যের চূড়ান্ত প্রামাণ্যতা',
        headingEn: '1. Official Record Authority',
        bodyBn: 'অ্যাপের কোনো তথ্যের সাথে বিদ্যালয় অফিসের স্বাক্ষরিত মূল রেজিস্টার বা কুমিল্লা শিক্ষা বোর্ডের নথির অমিল থাকলে মূল স্বাক্ষরিত নথিই চূড়ান্ত বলে গণ্য হবে।',
        bodyEn: 'Signed physical school registers and Cumilla Education Board records prevail in case of any discrepancy.',
      },
    ],
  },
  rti: {
    titleBn: 'তথ্য অধিকার (RTI) ও অভিযোগ নীতি',
    titleEn: 'Right to Information (RTI) & Grievance Policy',
    updatedBn: 'সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬',
    updatedEn: 'Last updated: 16 December 2026',
    sections: [
      {
        headingBn: '১. দায়িত্বপ্রাপ্ত কর্মকর্তা',
        headingEn: '1. Designated Officer',
        bodyBn: 'তথ্য প্রদানকারী কর্মকর্তা: প্রধান শিক্ষক, মুছাপুর উচ্চ বিদ্যালয়, মুছাপুর, কোম্পানীগঞ্জ, নোয়াখালী। ফোন: 01746041157 · ইমেইল: sm107335@gmail.com।',
        bodyEn: 'Designated Officer: Head Teacher, Musapur High School, Companiganj, Noakhali. Phone: 01746041157 · Email: sm107335@gmail.com.',
      },
    ],
  },
};
