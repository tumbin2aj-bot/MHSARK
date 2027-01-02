import React, {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  Camera,
  Download,
  Edit3,
  IdCard,
  Plus,
  Printer,
  Trash2,
  Upload,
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
  sectionLabel,
  todayIso,
} from '../lib/utils';
import {HomeworkItem} from '../types/school';

const ID_CARD_STORAGE_KEY = 'mhs_id_card_draft_v1';

interface IdCardDraft {
  nameBn: string;
  nameEn: string;
  admissionNo: string;
  classLevel: '6' | '7' | '8' | '9' | '10';
  section: 'ক' | 'খ';
  roll: string;
  bloodGroup: string;
  phone: string;
  validThru: string;
  photo: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmbeddedFrame(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function downloadHtmlFile(html: string, filename: string) {
  const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.html') ? filename : `${filename}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function printHtmlViaIframe(
  html: string,
  fallbackFilename: string,
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void,
  t: (bn: string, en: string) => string
) {
  try {
    const existing = document.getElementById('mhs-print-iframe');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'mhs-print-iframe';
    iframe.title = 'Print Document';
    iframe.setAttribute(
      'style',
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;'
    );
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
    }

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        downloadHtmlFile(html, fallbackFilename);
      }
      setTimeout(() => iframe.remove(), 2500);
    }, 250);

    if (isEmbeddedFrame()) {
      notify(
        t(
          'প্রিভিউতে প্রিন্ট ডায়ালগ না এলে পাশের "ডাউনলোড" বাটনে ক্লিক করে ব্রাউজারে খুলে প্রিন্ট করুন।',
          'If print dialog does not open inside preview, use Download to print directly in your browser.'
        ),
        'info'
      );
    }
  } catch {
    downloadHtmlFile(html, fallbackFilename);
  }
}

function buildHomeworkPrintHtml(
  items: HomeworkItem[],
  clsFilter: string,
  lang: 'bn' | 'en'
): string {
  const logoUrl = new URL(
    '/assets/aistudio/school-logo-official_ca32922a.png',
    window.location.origin
  ).href;

  const filterTitle =
    clsFilter === 'all'
      ? lang === 'bn'
        ? 'সকল শ্রেণি'
        : 'All Classes'
      : classLabel(clsFilter, lang);

  const rowsHtml = items
    .map(
      (h, idx) => `
      <tr>
        <td style="text-align:center;width:36px;">${idx + 1}</td>
        <td><strong>${escapeHtml(classLabel(h.classLevel, lang))}</strong><br /><span style="font-size:11px;color:#475569;">${escapeHtml(sectionLabel(h.classLevel, h.section, lang))}</span></td>
        <td><strong>${escapeHtml(lang === 'bn' ? h.subjectBn : h.subjectEn)}</strong><br /><span style="font-size:11px;color:#475569;">${escapeHtml(h.teacherBn)}</span></td>
        <td>
          <div style="font-weight:700;color:#0f172a;">${escapeHtml(lang === 'bn' ? h.titleBn : h.titleEn)}</div>
          ${
            h.detailsBn || h.detailsEn
              ? `<div style="margin-top:4px;font-size:12px;color:#334155;white-space:pre-line;">${escapeHtml(
                  lang === 'bn' ? h.detailsBn ?? h.detailsEn ?? '' : h.detailsEn ?? h.detailsBn ?? ''
                )}</div>`
              : ''
          }
        </td>
        <td style="white-space:nowrap;font-family:monospace;font-size:12px;">${escapeHtml(formatDate(h.dueDate, lang))}</td>
      </tr>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(lang === 'bn' ? 'দৈনিক হোমওয়ার্ক তালিকা' : 'Daily Homework Sheet')}</title>
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Noto+Serif+Bengali:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; background: #f5f2f0; font-family: 'Hind Siliguri', Arial, sans-serif; color: #0f172a; }
    .toolbar { max-width: 820px; margin: 0 auto 12px; display: flex; justify-content: flex-end; }
    .btn { padding: 10px 18px; border-radius: 8px; border: 0; background: #8E0B0B; color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1.5px solid #1e293b; border-radius: 10px; padding: 24px; }
    .head { display: flex; align-items: center; gap: 14px; padding-bottom: 14px; border-bottom: 2px solid #8E0B0B; margin-bottom: 16px; }
    .head img { width: 54px; height: 54px; object-fit: contain; border-radius: 999px; }
    .head h1 { margin: 0; font-family: 'Noto Serif Bengali', serif; font-size: 20px; color: #8E0B0B; }
    .head p { margin: 2px 0 0; font-size: 12px; color: #475569; }
    .sub { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 12px; font-weight: 600; color: #334155; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; vertical-align: top; text-align: left; }
    th { background: #fdf2f2; color: #8E0B0B; font-weight: 700; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none !important; } .sheet { border: 0; padding: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn" onclick="window.print()">${escapeHtml(
      lang === 'bn' ? 'প্রিন্ট / PDF সেভ করুন' : 'Print / Save PDF'
    )}</button>
  </div>
  <div class="sheet">
    <div class="head">
      <img src="${escapeHtml(logoUrl)}" alt="Logo" />
      <div>
        <h1>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.nameBn : SCHOOL_INFO.nameEn)}</h1>
        <p>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.addressBn : SCHOOL_INFO.addressEn)} · EIIN: ${escapeHtml(SCHOOL_INFO.eiin)}</p>
      </div>
    </div>
    <div class="sub">
      <span>${escapeHtml(lang === 'bn' ? `দৈনিক হোমওয়ার্ক — ${filterTitle}` : `Daily Homework — ${filterTitle}`)}</span>
      <span>${escapeHtml(formatDate(todayIso(), lang))}</span>
    </div>
    <table>
      <thead>
        <tr>
          <th style="text-align:center;">#</th>
          <th>${escapeHtml(lang === 'bn' ? 'শ্রেণি ও শাখা' : 'Class')}</th>
          <th>${escapeHtml(lang === 'bn' ? 'বিষয় ও শিক্ষক' : 'Subject')}</th>
          <th>${escapeHtml(lang === 'bn' ? 'হোমওয়ার্ক ও বিস্তারিত' : 'Title & Details')}</th>
          <th>${escapeHtml(lang === 'bn' ? 'জমার তারিখ' : 'Due Date')}</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml || `<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748b;">${escapeHtml(lang === 'bn' ? 'কোনো হোমওয়ার্ক নেই।' : 'No homework assigned.')}</td></tr>`}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

function buildIdCardPrintHtml(card: IdCardDraft, lang: 'bn' | 'en'): string {
  const logoUrl = new URL(
    '/assets/aistudio/school-logo-official_ca32922a.png',
    window.location.origin
  ).href;

  const displayName =
    lang === 'bn'
      ? card.nameBn.trim() || card.nameEn.trim()
      : card.nameEn.trim() || card.nameBn.trim();
  const initials = getInitials(card.nameEn || card.nameBn || 'S');

  const photoHtml = card.photo
    ? `<img src="${escapeHtml(card.photo)}" alt="${escapeHtml(displayName)}" style="width:74px;height:86px;border-radius:10px;object-fit:cover;border:2px solid #8E0B0B;" />`
    : `<div style="width:74px;height:86px;border-radius:10px;background:#fdf2f2;border:2px solid #8E0B0B;color:#8E0B0B;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;">${escapeHtml(initials)}</div>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ID Card — ${escapeHtml(card.admissionNo || card.roll)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Noto+Serif+Bengali:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #f5f2f0; font-family: 'Hind Siliguri', Arial, sans-serif; color: #0f172a; }
    .toolbar { max-width: 400px; margin: 0 auto 14px; display: flex; justify-content: flex-end; }
    .btn { padding: 10px 18px; border-radius: 8px; border: 0; background: #8E0B0B; color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; }
    .card { max-width: 400px; margin: 0 auto; background: #fff; border: 2px solid #8E0B0B; border-radius: 16px; overflow: hidden; }
    .card-head { background: #8E0B0B; color: #fff; padding: 14px 16px; display: flex; align-items: center; gap: 12px; border-bottom: 3px solid #E6B94D; }
    .card-head img { width: 46px; height: 46px; border-radius: 999px; background: #fff; padding: 2px; object-fit: contain; }
    .card-head h1 { margin: 0; font-family: 'Noto Serif Bengali', serif; font-size: 18px; line-height: 1.25; }
    .card-head p { margin: 2px 0 0; font-size: 10.5px; color: #fde68a; }
    .card-body { padding: 18px; }
    .top { display: flex; align-items: center; gap: 14px; padding-bottom: 14px; border-bottom: 1px solid #e6ddd8; }
    .label { font-size: 10px; font-weight: 700; color: #92400e; text-transform: uppercase; letter-spacing: 0.04em; }
    .name { font-size: 19px; font-weight: 800; color: #0f172a; margin-top: 2px; }
    .adm { display: inline-block; margin-top: 6px; padding: 3px 9px; border-radius: 6px; background: #fdf2f2; border: 1px solid #f2caca; font-family: monospace; font-size: 11px; font-weight: 800; color: #8E0B0B; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; font-size: 12px; }
    .grid span { display: block; font-size: 10.5px; color: #64748b; }
    .grid strong { font-size: 12.5px; color: #0f172a; }
    .foot { margin-top: 26px; padding-top: 10px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; font-size: 10.5px; color: #475569; }
    @page { size: A4 portrait; margin: 16mm; }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none !important; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn" onclick="window.print()">${escapeHtml(
      lang === 'bn' ? 'প্রিন্ট / PDF সেভ করুন' : 'Print / Save PDF'
    )}</button>
  </div>
  <div class="card">
    <div class="card-head">
      <img src="${escapeHtml(logoUrl)}" alt="Logo" />
      <div>
        <h1>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.nameBn : SCHOOL_INFO.nameEn)}</h1>
        <p>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.addressBn : SCHOOL_INFO.addressEn)} · EIIN: ${escapeHtml(SCHOOL_INFO.eiin)}</p>
      </div>
    </div>
    <div class="card-body">
      <div class="top">
        ${photoHtml}
        <div>
          <div class="label">${escapeHtml(lang === 'bn' ? 'শিক্ষার্থী পরিচয়পত্র' : 'STUDENT IDENTITY CARD')}</div>
          <div class="name">${escapeHtml(displayName)}</div>
          <div class="adm">${escapeHtml(card.admissionNo || 'ADM107301')}</div>
        </div>
      </div>
      <div class="grid">
        <div><span>${escapeHtml(lang === 'bn' ? 'শ্রেণি ও শাখা' : 'Class & Section')}</span><strong>${escapeHtml(classLabel(card.classLevel, lang))} · ${escapeHtml(sectionLabel(card.classLevel, card.section, lang))}</strong></div>
        <div><span>${escapeHtml(lang === 'bn' ? 'রোল নং' : 'Roll No')}</span><strong style="color:#8E0B0B;font-family:monospace;">${escapeHtml(fmtNum(card.roll || '101', lang))}</strong></div>
        <div><span>${escapeHtml(lang === 'bn' ? 'রক্তের গ্রুপ' : 'Blood Group')}</span><strong>${escapeHtml(card.bloodGroup || '—')}</strong></div>
        <div><span>${escapeHtml(lang === 'bn' ? 'মেয়াদ' : 'Valid Thru')}</span><strong style="font-family:monospace;">${escapeHtml(card.validThru || 'Dec 2027')}</strong></div>
        <div style="grid-column: span 2;"><span>${escapeHtml(lang === 'bn' ? 'অভিভাবক / জরুরি ফোন' : 'Emergency Phone')}</span><strong style="font-family:monospace;">${escapeHtml(card.phone || SCHOOL_INFO.phoneDisplay)}</strong></div>
      </div>
      <div class="foot">
        <span>${escapeHtml(lang === 'bn' ? 'শিক্ষার্থীর স্বাক্ষর' : 'Student Sign')}</span>
        <span>${escapeHtml(lang === 'bn' ? 'প্রধান শিক্ষকের স্বাক্ষর' : 'Headmaster Sign')}</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export const HomeworkIdPage: React.FC = () => {
  const {db, lang, t, addHomework, deleteHomework, user, notify} = useSchool();

  // Homework states
  const [clsFilter, setClsFilter] = useState('all');
  const [hwClass, setHwClass] = useState<'6' | '7' | '8' | '9' | '10'>('9');
  const [hwSec, setHwSec] = useState<'ক' | 'খ'>('ক');
  const [hwSubject, setHwSubject] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwDetails, setHwDetails] = useState('');
  const [hwDueDate, setHwDueDate] = useState(todayIso());
  const [hwTeacher, setHwTeacher] = useState(user?.nameBn ?? '');

  // Digital ID Card editable draft (persisted in localStorage)
  const defaultDraft = useMemo<IdCardDraft>(
    () => ({
      nameBn: user?.role === 'student' && user.classLevel && user.roll ? user.nameBn : '',
      nameEn: user?.role === 'student' && user.classLevel && user.roll ? user.nameEn : '',
      admissionNo: '',
      classLevel: (user?.classLevel as IdCardDraft['classLevel']) || '10',
      section: (user?.section as IdCardDraft['section']) || 'ক',
      roll: user?.roll ?? '',
      bloodGroup: '',
      phone: '',
      validThru: 'Dec 2027',
      photo: '',
    }),
    [user]
  );

  const [idCard, setIdCard] = useState<IdCardDraft>(() => {
    try {
      const saved = localStorage.getItem(ID_CARD_STORAGE_KEY);
      if (saved) {
        return {...defaultDraft, ...JSON.parse(saved)};
      }
    } catch {
      // ignore storage errors
    }
    return defaultDraft;
  });

  const [showIdEditor, setShowIdEditor] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(ID_CARD_STORAGE_KEY, JSON.stringify(idCard));
    } catch {
      // ignore quota errors
    }
  }, [idCard]);

  const items = db.homework.filter((h) => clsFilter === 'all' || h.classLevel === clsFilter);

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwSubject.trim() || !hwTitle.trim()) {
      notify(t('বিষয় ও হোমওয়ার্কের শিরোনাম লিখুন।', 'Enter subject and homework title.'), 'error');
      return;
    }
    addHomework({
      classLevel: hwClass,
      section: hwSec,
      subjectBn: hwSubject.trim(),
      subjectEn: hwSubject.trim(),
      titleBn: hwTitle.trim(),
      titleEn: hwTitle.trim(),
      detailsBn: hwDetails.trim() || undefined,
      detailsEn: hwDetails.trim() || undefined,
      dueDate: hwDueDate || todayIso(),
      teacherBn: hwTeacher.trim() || user?.nameBn || 'শ্রেণি শিক্ষক',
    });
    setHwSubject('');
    setHwTitle('');
    setHwDetails('');
    notify(t('হোমওয়ার্ক যুক্ত হয়েছে।', 'Homework assigned.'), 'success');
  };

  const handlePickRosterStudent = (studentId: string) => {
    const found = db.roster.find((s) => s.id === studentId);
    if (!found) return;
    setIdCard((prev) => ({
      ...prev,
      nameBn: found.nameBn,
      nameEn: found.nameEn,
      admissionNo: found.admissionNo || prev.admissionNo,
      classLevel: found.classLevel,
      section: found.section,
      roll: found.roll,
      phone: found.phone || prev.phone,
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 420, 0.82);
      setIdCard((prev) => ({...prev, photo: compressed}));
      notify(t('শিক্ষার্থীর ছবি যুক্ত হয়েছে।', 'Student photo updated.'), 'success');
    } catch {
      notify(t('ছবি পড়া যায়নি।', 'Failed to read image.'), 'error');
    }
  };

  const handlePrintHomework = () => {
    const html = buildHomeworkPrintHtml(items, clsFilter, lang);
    printHtmlViaIframe(html, `homework-${clsFilter}-${todayIso()}.html`, notify, t);
  };

  const handleDownloadHomework = () => {
    const html = buildHomeworkPrintHtml(items, clsFilter, lang);
    downloadHtmlFile(html, `homework-${clsFilter}-${todayIso()}.html`);
    notify(t('প্রিন্ট-রেডি হোমওয়ার্ক ফাইল ডাউনলোড হয়েছে।', 'Printable homework file downloaded.'), 'success');
  };

  const handlePrintIdCard = () => {
    const html = buildIdCardPrintHtml(idCard, lang);
    printHtmlViaIframe(html, `id-card-${idCard.admissionNo || idCard.roll}.html`, notify, t);
  };

  const handleDownloadIdCard = () => {
    const html = buildIdCardPrintHtml(idCard, lang);
    downloadHtmlFile(html, `id-card-${idCard.admissionNo || idCard.roll}.html`);
    notify(t('প্রিন্ট-রেডি আইডি কার্ড ডাউনলোড হয়েছে।', 'Printable ID card downloaded.'), 'success');
  };

  return (
    <div className="bg-app-doodle min-h-[calc(100vh-4rem)]">
      <PageHeader
        titleBn="হোমওয়ার্ক ও ডিজিটাল আইডি কার্ড"
        titleEn="Homework & Digital ID Card"
        subtitleBn="বিস্তারিত বাড়ির কাজ, প্রিন্ট শিট ও ছবিযুক্ত এডিটেবল আইডি কার্ড।"
        subtitleEn="Detailed homework board, printable sheets & editable photo ID card."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Homework Section */}
        <section className="lg:col-span-7 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B] flex items-center gap-2">
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>{t('দৈনিক হোমওয়ার্ক', 'Daily Homework')}</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={clsFilter}
                onChange={(e) => setClsFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#E6DDD8] bg-white text-xs font-bold text-[#8E0B0B]"
              >
                <option value="all">{t('সকল শ্রেণি', 'All Classes')}</option>
                {(['6', '7', '8', '9', '10'] as const).map((c) => (
                  <option key={c} value={c}>{classLabel(c, lang)}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handlePrintHomework}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t('প্রিন্ট', 'Print')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadHomework}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E6DDD8] bg-white hover:bg-[#FDF2F2] text-[#8E0B0B] text-xs font-bold cursor-pointer whitespace-nowrap"
                title={t('প্রিন্ট HTML ডাউনলোড', 'Download printable HTML')}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {items.length === 0 ? (
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 text-center text-sm text-slate-500">
                {t('এই শ্রেণির জন্য কোনো হোমওয়ার্ক নেই।', 'No homework assigned for this class.')}
              </div>
            ) : (
              items.map((h) => (
                <article
                  key={h.id}
                  className="bg-white border border-[#E6DDD8] rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-[#8E0B0B]">
                      {classLabel(h.classLevel, lang)} · {sectionLabel(h.classLevel, h.section, lang)}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {formatDate(h.dueDate, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          deleteHomework(h.id);
                          notify(t('হোমওয়ার্ক মুছে ফেলা হয়েছে।', 'Homework removed.'), 'info');
                        }}
                        aria-label={t('মুছুন', 'Delete')}
                        className="p-1 rounded-lg text-rose-700 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-base font-extrabold text-slate-900">
                    {t(h.titleBn, h.titleEn)}
                  </div>
                  {(h.detailsBn || h.detailsEn) && (
                    <p className="text-xs sm:text-sm text-slate-700 bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl px-3 py-2 whitespace-pre-line leading-relaxed">
                      {t(h.detailsBn ?? h.detailsEn ?? '', h.detailsEn ?? h.detailsBn ?? '')}
                    </p>
                  )}
                  <div className="text-xs font-semibold text-slate-600">
                    {t(h.subjectBn, h.subjectEn)} · {h.teacherBn}
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Responsive Non-Overflowing Add Homework Form */}
          <form
            onSubmit={handleAddHomework}
            className="bg-white border border-[#E6DDD8] rounded-2xl p-4 sm:p-5 space-y-3 overflow-hidden"
          >
            <div className="text-sm font-extrabold text-[#8E0B0B]">
              {t('নতুন হোমওয়ার্ক যোগ করুন', 'Assign Homework')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <select
                value={hwClass}
                onChange={(e) => setHwClass(e.target.value as typeof hwClass)}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold"
              >
                {(['6', '7', '8', '9', '10'] as const).map((c) => (
                  <option key={c} value={c}>{classLabel(c, lang)}</option>
                ))}
              </select>
              <select
                value={hwSec}
                onChange={(e) => setHwSec(e.target.value as 'ক' | 'খ')}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold"
              >
                <option value="ক">{t('শাখা ক', 'Sec A')}</option>
                <option value="খ">{t('শাখা খ', 'Sec B')}</option>
              </select>
              <input
                type="date"
                value={hwDueDate}
                onChange={(e) => setHwDueDate(e.target.value)}
                className="col-span-2 sm:col-span-1 w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={hwSubject}
                onChange={(e) => setHwSubject(e.target.value)}
                placeholder={t('বিষয় (যেমন: গণিত)', 'Subject (e.g. Math)')}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm"
              />
              <input
                type="text"
                value={hwTeacher}
                onChange={(e) => setHwTeacher(e.target.value)}
                placeholder={t('শিক্ষকের নাম (ঐচ্ছিক)', 'Teacher name (optional)')}
                className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder={t('হোমওয়ার্কের শিরোনাম লিখুন', 'Homework title')}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm"
            />
            <textarea
              rows={3}
              value={hwDetails}
              onChange={(e) => setHwDetails(e.target.value)}
              placeholder={t(
                'বিস্তারিত বিবরণ / পৃষ্ঠা নম্বর / অনুশীলনী নির্দেশনা লিখুন...',
                'Detailed instructions, chapter/page numbers, exercises...'
              )}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm resize-y"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{t('হোমওয়ার্ক যুক্ত করুন', 'Add Homework')}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Digital Student ID Card + Editor */}
        <section className="lg:col-span-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B] flex items-center gap-2">
              <IdCard className="w-5 h-5 shrink-0" />
              <span>{t('ডিজিটাল আইডি কার্ড', 'Digital ID Card')}</span>
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrintIdCard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t('প্রিন্ট', 'Print')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadIdCard}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E6DDD8] bg-white hover:bg-[#FDF2F2] text-[#8E0B0B] text-xs font-bold cursor-pointer whitespace-nowrap"
                title={t('প্রিন্ট HTML ডাউনলোড', 'Download printable HTML')}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowIdEditor((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                  showIdEditor
                    ? 'bg-[#FFFBEB] border-[#E6B94D] text-[#78350F]'
                    : 'bg-white border-[#E6DDD8] text-slate-700'
                }`}
                title={t('তথ্য পরিবর্তন', 'Edit card')}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Digital ID Card Preview */}
          <div className="bg-white border-2 border-[#8E0B0B]/35 rounded-2xl overflow-hidden shadow-md">
            <div className="bg-[#8E0B0B] text-white p-4 flex items-center gap-3 border-b-2 border-[#E6B94D]">
              <SchoolCrest size={44} className="shrink-0" />
              <div className="min-w-0">
                <div className="font-editorial text-lg font-extrabold leading-tight truncate">
                  {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                </div>
                <div className="text-[11px] text-[#FDE68A]">
                  {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)} · EIIN: {SCHOOL_INFO.eiin}
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div className="flex items-center gap-3.5 border-b border-[#E6DDD8] pb-4">
                {idCard.photo ? (
                  <SafeImage
                    src={idCard.photo}
                    alt={idCard.nameBn || idCard.nameEn}
                    className="w-[74px] h-[86px] rounded-xl object-cover border-2 border-[#8E0B0B]/60 shrink-0"
                  />
                ) : (
                  <div className="w-[74px] h-[86px] rounded-xl bg-[#FDF2F2] border-2 border-dashed border-[#8E0B0B]/40 text-[#8E0B0B] flex flex-col items-center justify-center shrink-0">
                    <span className="font-editorial font-extrabold text-xl leading-none">
                      {getInitials(idCard.nameEn || idCard.nameBn || 'S')}
                    </span>
                    <span className="text-[9px] font-semibold mt-1 text-[#8E0B0B]/70">
                      {t('ছবি নেই', 'No Photo')}
                    </span>
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-[#92400E] uppercase tracking-wide">
                    {t('শিক্ষার্থী পরিচয়পত্র', 'STUDENT IDENTITY CARD')}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 mt-0.5 truncate">
                    {lang === 'bn'
                      ? idCard.nameBn || idCard.nameEn
                      : idCard.nameEn || idCard.nameBn}
                  </div>
                  <div className="inline-block mt-1.5 font-mono text-[11px] font-extrabold text-[#8E0B0B] bg-[#FDF2F2] border border-[#8E0B0B]/30 px-2.5 py-0.5 rounded-md">
                    {idCard.admissionNo || 'ADM107301'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{t('শ্রেণি ও শাখা', 'Class & Section')}</span>
                  <span className="font-extrabold text-slate-900">
                    {classLabel(idCard.classLevel, lang)} · {sectionLabel(idCard.classLevel, idCard.section, lang)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('রোল নং', 'Roll No')}</span>
                  <span className="font-mono font-extrabold text-[#8E0B0B] tabular-nums">
                    {fmtNum(idCard.roll || '101', lang)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('রক্তের গ্রুপ', 'Blood Group')}</span>
                  <span className="font-extrabold text-slate-900">{idCard.bloodGroup || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('মেয়াদ', 'Valid Thru')}</span>
                  <span className="font-mono font-bold text-slate-900">{idCard.validThru || 'Dec 2027'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">{t('অভিভাবক / জরুরি ফোন', 'Emergency Phone')}</span>
                  <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                    {idCard.phone || SCHOOL_INFO.phoneDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Editable Digital ID Card Form */}
          {showIdEditor && (
            <div className="bg-white border border-[#E6B94D]/70 rounded-2xl p-4 sm:p-5 space-y-3 overflow-hidden">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6DDD8]">
                <h3 className="text-sm font-extrabold text-[#78350F]">
                  {t('আইডি কার্ডের তথ্য ও ছবি ইনপুট করুন', 'Edit ID Card Info & Photo')}
                </h3>
                <button
                  type="button"
                  onClick={() => setIdCard(defaultDraft)}
                  className="text-[11px] font-bold text-[#8E0B0B] hover:underline cursor-pointer"
                >
                  {t('রিসেট', 'Reset')}
                </button>
              </div>

              {db.roster.length > 0 && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t('তালিকা থেকে দ্রুত শিক্ষার্থী বেছে নিন', 'Quick pick from student roster')}
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handlePickRosterStudent(e.target.value);
                    }}
                    className="w-full min-w-0 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold"
                  >
                    <option value="">{t('— শিক্ষার্থী নির্বাচন করুন —', '— Select student —')}</option>
                    {db.roster.map((s) => (
                      <option key={s.id} value={s.id}>
                        {t(s.nameBn, s.nameEn)} — {classLabel(s.classLevel, lang)} ({s.roll})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Student Photo Upload */}
              <div className="flex items-center gap-3 pt-1">
                {idCard.photo ? (
                  <div className="relative shrink-0">
                    <img
                      src={idCard.photo}
                      alt="ID Preview"
                      className="w-12 h-14 rounded-xl object-cover border border-[#8E0B0B]/40"
                    />
                    <button
                      type="button"
                      onClick={() => setIdCard((prev) => ({...prev, photo: ''}))}
                      aria-label={t('ছবি সরান', 'Remove photo')}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-12 h-14 rounded-xl bg-[#FDF2F2] border border-dashed border-[#8E0B0B]/40 text-[#8E0B0B] flex items-center justify-center shrink-0">
                    <Camera className="w-5 h-5" />
                  </div>
                )}
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#8E0B0B]/30 bg-[#FDF2F2] hover:bg-[#F9E4E4] text-xs font-bold text-[#8E0B0B] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {idCard.photo
                      ? t('শিক্ষার্থীর ছবি পরিবর্তন করুন', 'Change Student Photo')
                      : t('শিক্ষার্থীর ছবি আপলোড করুন', 'Upload Student Photo')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t('শিক্ষার্থীর নাম', 'Student Name')}
                  </label>
                  <input
                    type="text"
                    value={idCard.nameBn}
                    onChange={(e) =>
                      setIdCard((prev) => ({
                        ...prev,
                        nameBn: e.target.value,
                        nameEn: prev.nameEn === prev.nameBn ? e.target.value : prev.nameEn,
                      }))
                    }
                    placeholder={t('নাম লিখুন', 'Full Name')}
                    className="w-full min-w-0 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t('আইডি / ভর্তি নং', 'ID / Admission No')}
                  </label>
                  <input
                    type="text"
                    value={idCard.admissionNo}
                    onChange={(e) => setIdCard((prev) => ({...prev, admissionNo: e.target.value}))}
                    placeholder="ADM107301"
                    className="w-full min-w-0 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t('শ্রেণি', 'Class')}
                  </label>
                  <select
                    value={idCard.classLevel}
                    onChange={(e) =>
                      setIdCard((prev) => ({
                        ...prev,
                        classLevel: e.target.value as IdCardDraft['classLevel'],
                      }))
                    }
                    className="w-full min-w-0 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold"
                  >
                    {(['6', '7', '8', '9', '10'] as const).map((c) => (
                      <option key={c} value={c}>{classLabel(c, lang)}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {t('শাখা', 'Section')}
                    </label>
                    <select
                      value={idCard.section}
                      onChange={(e) =>
                        setIdCard((prev) => ({
                          ...prev,
                          section: e.target.value as 'ক' | 'খ',
                        }))
                      }
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold"
                    >
                      <option value="ক">{t('ক', 'A')}</option>
                      <option value="খ">{t('খ', 'B')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {t('রোল', 'Roll')}
                    </label>
                    <input
                      type="text"
                      value={idCard.roll}
                      onChange={(e) => setIdCard((prev) => ({...prev, roll: e.target.value}))}
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-mono tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t('ফোন নম্বর', 'Phone')}
                  </label>
                  <input
                    type="tel"
                    value={idCard.phone}
                    onChange={(e) => setIdCard((prev) => ({...prev, phone: e.target.value}))}
                    placeholder="017xxxxxxxx"
                    className="w-full min-w-0 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-mono tabular-nums"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {t('রক্তের গ্রুপ', 'Blood')}
                    </label>
                    <input
                      type="text"
                      value={idCard.bloodGroup}
                      onChange={(e) => setIdCard((prev) => ({...prev, bloodGroup: e.target.value}))}
                      placeholder="O+"
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {t('মেয়াদ', 'Valid')}
                    </label>
                    <input
                      type="text"
                      value={idCard.validThru}
                      onChange={(e) => setIdCard((prev) => ({...prev, validThru: e.target.value}))}
                      placeholder="Dec 2027"
                      className="w-full min-w-0 px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
