import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  FileText,
  Printer,
  Receipt,
  Search,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SchoolCrest} from '../components/SchoolCrest';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {
  classLabel,
  fmtNum,
  formatDate,
  sectionLabel,
} from '../lib/utils';
import {FeeRecord, PaymentMethod, StudentRosterItem} from '../types/school';

const MONTHS_DATA = [
  {bn: 'জানুয়ারি', en: 'January'},
  {bn: 'ফেব্রুয়ারি', en: 'February'},
  {bn: 'মার্চ', en: 'March'},
  {bn: 'এপ্রিল', en: 'April'},
  {bn: 'মে', en: 'May'},
  {bn: 'জুন', en: 'June'},
  {bn: 'জুলাই', en: 'July'},
  {bn: 'আগস্ট', en: 'August'},
  {bn: 'সেপ্টেম্বর', en: 'September'},
  {bn: 'অক্টোবর', en: 'October'},
  {bn: 'নভেম্বর', en: 'November'},
  {bn: 'ডিসেম্বর', en: 'December'},
];

const DEFAULT_MONTHLY_RATE: Record<string, number> = {
  '6': 300,
  '7': 300,
  '8': 350,
  '9': 400,
  '10': 400,
};

const DEFAULT_EXAM_FEE_1: Record<string, number> = {
  '6': 400,
  '7': 400,
  '8': 450,
  '9': 500,
  '10': 500,
};

const DEFAULT_EXAM_FEE_2: Record<string, number> = {
  '6': 450,
  '7': 450,
  '8': 500,
  '9': 600,
  '10': 600,
};

const PAYMENT_METHODS: {
  id: PaymentMethod;
  bn: string;
  en: string;
  icon: React.FC<{className?: string}>;
}[] = [
  {id: 'cash', bn: 'নগদ', en: 'Cash', icon: Banknote},
  {id: 'bkash', bn: 'বিকাশ', en: 'bKash', icon: Smartphone},
  {id: 'nagad', bn: 'নগদ অ্যাপ', en: 'Nagad', icon: Wallet},
  {id: 'rocket', bn: 'রকেট', en: 'Rocket', icon: CreditCard},
  {id: 'bank', bn: 'ব্যাংক', en: 'Bank', icon: Building2},
];

function getMethodLabel(method: PaymentMethod | undefined, lang: 'bn' | 'en'): string {
  const found = PAYMENT_METHODS.find((m) => m.id === method);
  if (!found) return lang === 'bn' ? 'নগদ' : 'Cash';
  return lang === 'bn' ? found.bn : found.en;
}

function getRecordDue(f: FeeRecord): number {
  if (typeof f.dueAmount === 'number') return Math.max(0, f.dueAmount);
  return f.status === 'due' ? f.amount : 0;
}

function getRecordPaid(f: FeeRecord): number {
  if (typeof f.paidAmount === 'number') return Math.max(0, f.paidAmount);
  return f.status === 'paid' ? f.amount : 0;
}

function computeStudentActiveDue(
  fees: FeeRecord[],
  classLevel: string,
  roll: string,
  section?: string
): number {
  const cleanRoll = roll.trim();
  if (!cleanRoll) return 0;
  return fees.reduce((sum, f) => {
    const match =
      f.classLevel === classLevel &&
      f.roll.trim() === cleanRoll &&
      (!section || !f.section || f.section === section);
    if (!match || f.dueCleared) return sum;
    return sum + getRecordDue(f);
  }, 0);
}

function computeStudentTotalPaid(
  fees: FeeRecord[],
  classLevel: string,
  roll: string,
  section?: string
): number {
  const cleanRoll = roll.trim();
  if (!cleanRoll) return 0;
  return fees.reduce((sum, f) => {
    const match =
      f.classLevel === classLevel &&
      f.roll.trim() === cleanRoll &&
      (!section || !f.section || f.section === section);
    if (!match) return sum;
    return sum + getRecordPaid(f);
  }, 0);
}

function computeStudentPaidMonths(
  fees: FeeRecord[],
  classLevel: string,
  roll: string,
  section?: string
): Set<string> {
  const set = new Set<string>();
  const cleanRoll = roll.trim();
  if (!cleanRoll) return set;
  fees.forEach((f) => {
    const match =
      f.classLevel === classLevel &&
      f.roll.trim() === cleanRoll &&
      (!section || !f.section || f.section === section);
    if (!match) return;
    if (Array.isArray(f.selectedMonths)) {
      f.selectedMonths.forEach((m) => set.add(m));
    }
  });
  return set;
}

/** Deterministic geometric SVG verification code for printed receipts */
const ReceiptQrSvg: React.FC<{value: string}> = ({value}) => {
  const size = 9;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner =
        (r < 2 && c < 2) ||
        (r < 2 && c >= size - 2) ||
        (r >= size - 2 && c < 2);
      if (isCorner) {
        cells.push(true);
      } else {
        hash ^= r * 31 + c * 17;
        hash = Math.imul(hash, 16777619);
        cells.push((hash >>> 0) % 2 === 0);
      }
    }
  }
  return (
    <svg
      width="68"
      height="68"
      viewBox={`0 0 ${size} ${size}`}
      className="border border-slate-300 bg-white p-1 rounded"
      aria-label={`Verification code ${value}`}
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width="0.9"
            height="0.9"
            rx="0.12"
            fill="#0F172A"
          />
        ) : null
      )}
    </svg>
  );
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPrintableReceiptHtml(
  record: FeeRecord,
  activeStudentDue: number,
  lang: 'bn' | 'en'
): string {
  const paid = getRecordPaid(record);
  const due = getRecordDue(record);
  const receiptId = record.receiptNo ?? record.id.toUpperCase();
  const logoUrl = new URL(
    '/assets/aistudio/school-logo-official_ca32922a.png',
    window.location.origin
  ).href;

  const studentName =
    lang === 'bn'
      ? record.studentNameBn ?? record.studentNameEn ?? `রোল ${record.roll}`
      : record.studentNameEn ?? record.studentNameBn ?? `Roll ${record.roll}`;
  const altName =
    lang === 'bn'
      ? record.studentNameEn && record.studentNameEn !== studentName
        ? record.studentNameEn
        : ''
      : record.studentNameBn && record.studentNameBn !== studentName
      ? record.studentNameBn
      : '';

  const rows: string[] = [];
  let idx = 1;
  const monthText =
    record.selectedMonths && record.selectedMonths.length > 0
      ? record.selectedMonths.join(', ')
      : record.monthBn;
  const tuitionAmt =
    typeof record.monthlyFeeTotal === 'number'
      ? record.monthlyFeeTotal
      : !record.examFee1Enabled && !record.examFee2Enabled && !record.previousDueIncluded
      ? record.amount
      : 0;
  if (tuitionAmt > 0) {
    const rateNote =
      record.monthlyRate && record.monthlyRate > 0
        ? ` (৳${record.monthlyRate} × ${record.selectedMonths?.length ?? 1})`
        : '';
    rows.push(
      `<tr><td class="num">${idx++}</td><td>${escapeHtml(
        lang === 'bn' ? `মাসিক বেতন — ${monthText}${rateNote}` : `Monthly Tuition — ${monthText}${rateNote}`
      )}</td><td class="amt">৳${fmtNum(tuitionAmt, lang)}</td></tr>`
    );
  }
  if (record.examFee1Enabled && (record.examFee1Amount ?? 0) > 0) {
    rows.push(
      `<tr><td class="num">${idx++}</td><td>${escapeHtml(
        lang === 'bn'
          ? record.examFee1LabelBn ?? 'অর্ধ-বার্ষিক পরীক্ষা ফি'
          : record.examFee1LabelEn ?? 'Half-Yearly Exam Fee'
      )}</td><td class="amt">৳${fmtNum(record.examFee1Amount ?? 0, lang)}</td></tr>`
    );
  }
  if (record.examFee2Enabled && (record.examFee2Amount ?? 0) > 0) {
    rows.push(
      `<tr><td class="num">${idx++}</td><td>${escapeHtml(
        lang === 'bn'
          ? record.examFee2LabelBn ?? 'বার্ষিক পরীক্ষা ফি'
          : record.examFee2LabelEn ?? 'Annual Exam Fee'
      )}</td><td class="amt">৳${fmtNum(record.examFee2Amount ?? 0, lang)}</td></tr>`
    );
  }
  if ((record.previousDueIncluded ?? 0) > 0) {
    rows.push(
      `<tr><td class="num">${idx++}</td><td>${escapeHtml(
        lang === 'bn' ? 'পূর্বের বকেয়া সমন্বয়' : 'Previous Due Included'
      )}</td><td class="amt">৳${fmtNum(record.previousDueIncluded ?? 0, lang)}</td></tr>`
    );
  }
  if ((record.discount ?? 0) > 0) {
    rows.push(
      `<tr class="disc"><td class="num">—</td><td>${escapeHtml(
        lang === 'bn' ? 'ছাড় / বৃত্তি' : 'Scholarship / Discount'
      )}</td><td class="amt">−৳${fmtNum(record.discount ?? 0, lang)}</td></tr>`
    );
  }

  const badgeText =
    due === 0 || record.dueCleared
      ? lang === 'bn'
        ? 'পরিশোধিত'
        : 'PAID IN FULL'
      : paid === 0
      ? lang === 'bn'
        ? 'বকেয়া'
        : 'UNPAID / DUE'
      : lang === 'bn'
      ? 'আংশিক পরিশোধ'
      : 'PARTIAL PAID';
  const badgeClass =
    due === 0 || record.dueCleared ? 'badge-paid' : 'badge-due';

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(receiptId)} — ${escapeHtml(SCHOOL_INFO.nameBn)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Noto+Serif+Bengali:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; background: #f5f2f0; font-family: 'Hind Siliguri', Arial, sans-serif; color: #0f172a; }
    .toolbar { max-width: 740px; margin: 0 auto 14px; display: flex; gap: 10px; justify-content: flex-end; }
    .btn { padding: 10px 18px; border-radius: 8px; border: 0; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; }
    .btn-print { background: #8E0B0B; color: #fff; }
    .sheet { max-width: 740px; margin: 0 auto; background: #fff; border: 1.5px solid #1e293b; border-radius: 10px; padding: 28px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-bottom: 16px; border-bottom: 2px solid #0f172a; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand img { width: 62px; height: 62px; object-fit: contain; border-radius: 999px; }
    .brand h1 { margin: 0; font-family: 'Noto Serif Bengali', serif; font-size: 22px; color: #8E0B0B; line-height: 1.25; }
    .brand p { margin: 2px 0 0; font-size: 12px; color: #475569; }
    .meta { text-align: right; }
    .meta .title { font-size: 15px; font-weight: 700; color: #0f172a; }
    .meta .rcp { font-family: monospace; font-size: 13px; font-weight: 700; color: #8E0B0B; margin-top: 2px; }
    .meta .date { font-size: 11px; color: #475569; margin-top: 2px; }
    .badge { display: inline-block; margin-top: 6px; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .badge-paid { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .badge-due { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
    .info { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; margin: 18px 0; padding: 12px 14px; background: #fbf8f6; border: 1px solid #e6ddd8; border-radius: 8px; font-size: 13px; }
    .info strong { color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13.5px; }
    th, td { padding: 9px 10px; border: 1px solid #cbd5e1; }
    th { background: #f1f5f9; text-align: left; font-weight: 700; }
    .num { width: 42px; text-align: center; }
    .amt { width: 130px; text-align: right; font-family: monospace; font-weight: 700; }
    .disc td { color: #166534; background: #f0fdf4; }
    tfoot td { font-weight: 700; background: #f8fafc; }
    .paid-row td { color: #166534; }
    .due-row td { color: #92400e; }
    .notes { margin-top: 14px; font-size: 12px; color: #334155; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 46px; font-size: 12px; color: #334155; text-align: center; }
    .sigs div { border-top: 1px solid #475569; padding-top: 6px; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: 1px solid #0f172a; border-radius: 0; max-width: 100%; padding: 20px; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn btn-print" onclick="window.print()">${escapeHtml(
      lang === 'bn' ? 'প্রিন্ট / PDF সেভ করুন' : 'Print / Save as PDF'
    )}</button>
  </div>
  <article class="sheet">
    <div class="head">
      <div class="brand">
        <img src="${escapeHtml(logoUrl)}" alt="Logo" />
        <div>
          <h1>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.nameBn : SCHOOL_INFO.nameEn)}</h1>
          <p>${escapeHtml(lang === 'bn' ? SCHOOL_INFO.addressBn : SCHOOL_INFO.addressEn)}</p>
          <p>EIIN: ${escapeHtml(SCHOOL_INFO.eiin)} · MPO: ${escapeHtml(SCHOOL_INFO.mpo)} · ${escapeHtml(SCHOOL_INFO.phoneDisplay)}</p>
        </div>
      </div>
      <div class="meta">
        <div class="title">${escapeHtml(lang === 'bn' ? 'অফিশিয়াল মানি রসিদ' : 'Official Money Receipt')}</div>
        <div class="rcp">${escapeHtml(receiptId)}</div>
        <div class="date">${escapeHtml(formatDate(record.paidDate ?? '', lang))}${
          record.paidTime ? ` · ${escapeHtml(record.paidTime)}` : ''
        }</div>
        <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
      </div>
    </div>

    <div class="info">
      <div>${escapeHtml(lang === 'bn' ? 'শিক্ষার্থীর নাম' : 'Student Name')}: <strong>${escapeHtml(studentName)}</strong>${
        altName ? ` (${escapeHtml(altName)})` : ''
      }</div>
      <div>${escapeHtml(lang === 'bn' ? 'শ্রেণি ও শাখা' : 'Class & Section')}: <strong>${escapeHtml(
        classLabel(record.classLevel, lang)
      )} (${escapeHtml(record.section ?? 'ক')})</strong></div>
      <div>${escapeHtml(lang === 'bn' ? 'রোল নম্বর' : 'Roll No')}: <strong>${escapeHtml(record.roll)}</strong></div>
      <div>${escapeHtml(lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method')}: <strong>${escapeHtml(
        getMethodLabel(record.paymentMethod, lang)
      )}</strong>${record.transactionRef ? ` (${escapeHtml(record.transactionRef)})` : ''}</div>
      ${
        record.guardianPhone
          ? `<div>${escapeHtml(lang === 'bn' ? 'অভিভাবকের ফোন' : 'Guardian Phone')}: <strong>${escapeHtml(
              record.guardianPhone
            )}</strong></div>`
          : ''
      }
      <div>${escapeHtml(lang === 'bn' ? 'মোট সক্রিয় বকেয়া' : 'Total Active Due')}: <strong>৳${fmtNum(
        activeStudentDue,
        lang
      )}</strong></div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="num">#</th>
          <th>${escapeHtml(lang === 'bn' ? 'ফি বিবরণ' : 'Fee Particulars')}</th>
          <th class="amt">${escapeHtml(lang === 'bn' ? 'পরিমাণ' : 'Amount')}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.join('\n')}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="text-align:right">${escapeHtml(lang === 'bn' ? 'সর্বমোট বিল' : 'Total Payable')}</td>
          <td class="amt">৳${fmtNum(record.amount, lang)}</td>
        </tr>
        <tr class="paid-row">
          <td colspan="2" style="text-align:right">${escapeHtml(lang === 'bn' ? 'এখন পরিশোধিত (জমা)' : 'Amount Paid Now')}</td>
          <td class="amt">৳${fmtNum(paid, lang)}</td>
        </tr>
        <tr class="due-row">
          <td colspan="2" style="text-align:right">${escapeHtml(lang === 'bn' ? 'এই রসিদে অবশিষ্ট বকেয়া' : 'Remaining Due on Receipt')}</td>
          <td class="amt">৳${fmtNum(due, lang)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="notes">
      <div>${
        record.remarks
          ? `<strong>${escapeHtml(lang === 'bn' ? 'মন্তব্য:' : 'Note:')}</strong> ${escapeHtml(record.remarks)}`
          : ''
      }</div>
      <div>EIIN ${escapeHtml(SCHOOL_INFO.eiin)} · ${escapeHtml(receiptId)}</div>
    </div>

    <div class="sigs">
      <div>${escapeHtml(lang === 'bn' ? 'শিক্ষার্থী / অভিভাবকের স্বাক্ষর' : 'Student / Guardian Signature')}</div>
      <div>${escapeHtml(
        lang === 'bn'
          ? `আদায়কারীর স্বাক্ষর (${record.collectedBy ?? 'হিসাব শাখা'})`
          : `Authorized Signature (${record.collectedBy ?? 'Accounts'})`
      )}</div>
    </div>
  </article>
</body>
</html>`;
}

interface ReceiptModalProps {
  record: FeeRecord;
  activeStudentDue: number;
  lang: 'bn' | 'en';
  t: (bn: string, en: string) => string;
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  onClose: () => void;
  onNewPayment: () => void;
  onSettleDue: (rec: FeeRecord) => void;
}

const FeeReceiptView: React.FC<ReceiptModalProps> = ({
  record,
  activeStudentDue,
  lang,
  t,
  notify,
  onClose,
  onNewPayment,
  onSettleDue,
}) => {
  const paid = getRecordPaid(record);
  const due = getRecordDue(record);
  const receiptId = record.receiptNo ?? record.id.toUpperCase();
  const displayName =
    lang === 'bn'
      ? record.studentNameBn ?? record.studentNameEn ?? `রোল ${record.roll}`
      : record.studentNameEn ?? record.studentNameBn ?? `Roll ${record.roll}`;

  const downloadPrintableHtml = () => {
    const html = buildPrintableReceiptHtml(record, activeStudentDue, lang);
    const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receiptId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(
      t(
        'প্রিন্ট-রেডি রসিদ ফাইল ডাউনলোড হয়েছে। ফাইলটি খুলে "প্রিন্ট / PDF সেভ করুন" চাপুন।',
        'Printable receipt downloaded. Open it in your browser and tap Print / Save as PDF.'
      ),
      'success'
    );
  };

  const handlePrint = () => {
    const html = buildPrintableReceiptHtml(record, activeStudentDue, lang);
    const inEmbeddedFrame = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    try {
      const existing = document.getElementById('mhs-print-iframe');
      if (existing) existing.remove();

      const iframe = document.createElement('iframe');
      iframe.id = 'mhs-print-iframe';
      iframe.title = 'Print Receipt';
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
          try {
            window.print();
          } catch {
            downloadPrintableHtml();
          }
        }
        setTimeout(() => iframe.remove(), 2500);
      }, 250);

      if (inEmbeddedFrame) {
        notify(
          t(
            'প্রিন্ট ডায়ালগ না এলে "ডাউনলোড" বাটনে ক্লিক করে রসিদ ফাইলটি ব্রাউজারে খুলে প্রিন্ট করুন।',
            'If the print dialog does not open inside preview, use Download to print it directly.'
          ),
          'info'
        );
      }
    } catch {
      downloadPrintableHtml();
    }
  };

  return (
    <div className="space-y-4">
      {/* Action toolbar — hidden on print */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2.5 text-sm font-bold text-[#8E0B0B]">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>
            {t('রসিদ সফলভাবে সংরক্ষিত ও তৈরি হয়েছে', 'Receipt saved and ready to print')} ·{' '}
            <span className="font-mono text-slate-900 tabular-nums">{receiptId}</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{t('প্রিন্ট করুন', 'Print Receipt')}</span>
          </button>
          <button
            type="button"
            onClick={downloadPrintableHtml}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#F3ECE8] text-slate-900 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{t('ডাউনলোড', 'Download')}</span>
          </button>
          {due > 0 && !record.dueCleared && (
            <button
              type="button"
              onClick={() => onSettleDue(record)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
            >
              <span>{t('বাকি পরিশোধ', 'Settle Due')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onNewPayment}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#FDF2F2] text-slate-900 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors"
          >
            <span>{t('নতুন পেমেন্ট', 'New Payment')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E6DDD8] hover:bg-[#FBF8F6] text-slate-500 cursor-pointer"
            aria-label={t('বন্ধ করুন', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pure crisp white official voucher for both screen showcase & A4 print */}
      <article className="print-receipt-area print-sheet bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl max-w-3xl mx-auto p-6 sm:p-8 space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-slate-900">
          <div className="flex items-center gap-3.5">
            <SchoolCrest size={56} className="shrink-0" />
            <div>
              <h2 className="font-editorial text-2xl font-extrabold text-emerald-950 leading-tight">
                {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}
              </p>
              <p className="text-xs font-mono text-slate-600 tabular-nums">
                EIIN: {SCHOOL_INFO.eiin} · MPO: {SCHOOL_INFO.mpo} · {SCHOOL_INFO.phoneDisplay}
              </p>
            </div>
          </div>
          <div className="sm:text-right space-y-1">
            <div className="font-editorial text-base font-extrabold text-slate-900">
              {t('অফিশিয়াল মানি রসিদ', 'Official Money Receipt')}
            </div>
            <div className="font-mono text-xs font-bold text-emerald-900 tabular-nums">
              {receiptId}
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {record.paidDate ? formatDate(record.paidDate, lang) : ''}
              {record.paidTime ? ` · ${record.paidTime}` : ''}
            </div>
          </div>
        </header>

        {/* Student details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
          <div className="space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t('শিক্ষার্থীর নাম:', 'Student Name:')}</span>
              <span className="font-bold text-slate-900 text-right">{displayName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t('শ্রেণি ও শাখা:', 'Class & Section:')}</span>
              <span className="font-semibold text-slate-900 text-right">
                {classLabel(record.classLevel, lang)} ·{' '}
                {sectionLabel(record.classLevel, record.section ?? 'ক', lang)}
              </span>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t('রোল নম্বর:', 'Roll No:')}</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {fmtNum(record.roll, lang)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t('পেমেন্ট মাধ্যম:', 'Payment Method:')}</span>
              <span className="font-semibold text-slate-900">
                {getMethodLabel(record.paymentMethod, lang)}
                {record.transactionRef ? ` · ${record.transactionRef}` : ''}
              </span>
            </div>
            {record.guardianPhone && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('অভিভাবকের ফোন:', 'Guardian Phone:')}</span>
                <span className="font-mono text-slate-800 tabular-nums">
                  {record.guardianPhone}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200">
            <thead>
              <tr className="bg-slate-900 text-white text-left">
                <th className="py-2.5 px-3 font-bold w-12">{t('ক্রম', '#')}</th>
                <th className="py-2.5 px-3 font-bold">{t('ফি-এর বিবরণ', 'Fee Description')}</th>
                <th className="py-2.5 px-3 font-bold text-right w-36">{t('পরিমাণ (৳)', 'Amount (BDT)')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(() => {
                let row = 0;
                const rows: React.ReactNode[] = [];
                if ((record.monthlyFeeTotal ?? 0) > 0) {
                  row += 1;
                  const monthsText =
                    record.selectedMonths && record.selectedMonths.length > 0
                      ? record.selectedMonths.join(', ')
                      : record.monthBn;
                  rows.push(
                    <tr key="monthly">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">{fmtNum(row, lang)}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">
                          {t('মাসিক বেতন', 'Monthly Tuition Fee')}
                        </div>
                        <div className="text-xs text-slate-500">
                          {monthsText}
                          {record.monthlyRate
                            ? ` · ৳${fmtNum(record.monthlyRate, lang)} × ${fmtNum(record.selectedMonths?.length ?? 1, lang)}`
                            : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                        ৳{fmtNum(record.monthlyFeeTotal ?? 0, lang)}
                      </td>
                    </tr>
                  );
                }
                if (record.examFee1Enabled && (record.examFee1Amount ?? 0) > 0) {
                  row += 1;
                  rows.push(
                    <tr key="exam1">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">{fmtNum(row, lang)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {t(
                          record.examFee1LabelBn ?? 'অর্ধ-বার্ষিক পরীক্ষা ফি',
                          record.examFee1LabelEn ?? 'Half-Yearly Exam Fee'
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                        ৳{fmtNum(record.examFee1Amount ?? 0, lang)}
                      </td>
                    </tr>
                  );
                }
                if (record.examFee2Enabled && (record.examFee2Amount ?? 0) > 0) {
                  row += 1;
                  rows.push(
                    <tr key="exam2">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">{fmtNum(row, lang)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {t(
                          record.examFee2LabelBn ?? 'বার্ষিক পরীক্ষা ফি',
                          record.examFee2LabelEn ?? 'Annual Exam Fee'
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                        ৳{fmtNum(record.examFee2Amount ?? 0, lang)}
                      </td>
                    </tr>
                  );
                }
                if ((record.previousDueIncluded ?? 0) > 0) {
                  row += 1;
                  rows.push(
                    <tr key="prevDue">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">{fmtNum(row, lang)}</td>
                      <td className="py-2.5 px-3 font-semibold text-amber-800">
                        {t('পূর্বের বকেয়া সমন্বয়', 'Previous Due Carried Forward')}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-800 tabular-nums">
                        ৳{fmtNum(record.previousDueIncluded ?? 0, lang)}
                      </td>
                    </tr>
                  );
                }
                if (rows.length === 0) {
                  rows.push(
                    <tr key="legacy">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">{fmtNum(1, lang)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {t(record.monthBn, record.monthEn)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                        ৳{fmtNum(record.amount, lang)}
                      </td>
                    </tr>
                  );
                }
                if ((record.discount ?? 0) > 0) {
                  rows.push(
                    <tr key="discount" className="bg-emerald-50/50">
                      <td className="py-2 px-3 text-slate-500">—</td>
                      <td className="py-2 px-3 font-semibold text-emerald-800">
                        {t('ছাড় / বৃত্তি', 'Scholarship / Discount')}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-800 tabular-nums">
                        −৳{fmtNum(record.discount ?? 0, lang)}
                      </td>
                    </tr>
                  );
                }
                return rows;
              })()}
            </tbody>
            <tfoot className="bg-slate-50 border-t-2 border-slate-900 text-sm">
              <tr>
                <td colSpan={2} className="py-2.5 px-3 font-bold text-slate-900 text-right">
                  {t('সর্বমোট বিল', 'Total Payable')}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                  ৳{fmtNum(record.amount, lang)}
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="py-2.5 px-3 font-bold text-emerald-800 text-right">
                  {t('এখন পরিশোধিত (জমা)', 'Amount Paid Now')}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold text-emerald-800 tabular-nums">
                  ৳{fmtNum(paid, lang)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className={`py-2.5 px-3 font-bold text-right ${
                    due > 0 && !record.dueCleared ? 'text-amber-800' : 'text-slate-600'
                  }`}
                >
                  {t('এই রসিদে অবশিষ্ট বকেয়া', 'Remaining Due on Receipt')}
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-mono font-extrabold tabular-nums ${
                    due > 0 && !record.dueCleared ? 'text-amber-800' : 'text-slate-700'
                  }`}
                >
                  ৳{fmtNum(due, lang)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Status & Notes */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="space-y-1.5">
            <div className="text-sm font-extrabold text-slate-900">
              {t('অবস্থা:', 'Status:')}{' '}
              {due === 0 ? (
                <span className="text-emerald-800">
                  {t('সম্পূর্ণ পরিশোধিত', 'Fully Paid')}
                </span>
              ) : record.dueCleared ? (
                <span className="text-emerald-800">
                  {t(
                    `পরবর্তী রসিদ (${record.clearedByReceiptNo})-এ বকেয়া সমন্বিত`,
                    `Due cleared in receipt ${record.clearedByReceiptNo}`
                  )}
                </span>
              ) : (
                <span className="text-amber-800">
                  {t(
                    `আংশিক পরিশোধিত — ৳${fmtNum(due, lang)} বকেয়া রয়েছে`,
                    `Partial Payment — ৳${fmtNum(due, lang)} Due`
                  )}
                </span>
              )}
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {t(
                `শিক্ষার্থীর বর্তমান মোট সক্রিয় বকেয়া: ৳${fmtNum(activeStudentDue, lang)}`,
                `Student current total active due: ৳${fmtNum(activeStudentDue, lang)}`
              )}
            </div>
            {record.remarks && (
              <p className="text-xs text-slate-600">
                {t('মন্তব্য:', 'Note:')} {record.remarks}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <ReceiptQrSvg value={`${receiptId}-${record.roll}-${paid}`} />
            <div className="text-[11px] font-mono text-slate-500 leading-snug">
              <div>{t('ডিজিটাল যাচাই', 'Digital Verify')}</div>
              <div className="font-bold text-slate-800">{receiptId.slice(-8)}</div>
              <div>EIIN {SCHOOL_INFO.eiin}</div>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <footer className="grid grid-cols-2 gap-8 pt-10 text-xs text-slate-600">
          <div className="text-center border-t border-slate-400 pt-2">
            {t('শিক্ষার্থী / অভিভাবকের স্বাক্ষর', 'Student / Guardian Signature')}
          </div>
          <div className="text-center border-t border-slate-400 pt-2">
            {t(
              `আদায়কারীর স্বাক্ষর (${record.collectedBy ?? 'হিসাব শাখা'})`,
              `Authorized Signature (${record.collectedBy ?? 'Accounts'})`
            )}
          </div>
        </footer>
      </article>
    </div>
  );
};

export const FeesPage: React.FC = () => {
  const {db, lang, t, addFeePayment, deleteFeeRecord, notify, user} = useSchool();

  const [activeTab, setActiveTab] = useState<'pay' | 'history' | 'dues'>('pay');
  const [studentMode, setStudentMode] = useState<'roster' | 'custom'>('roster');
  const [rosterClassFilter, setRosterClassFilter] = useState<string>('all');
  const [showAltName, setShowAltName] = useState(false);
  const [feeMenuOpen, setFeeMenuOpen] = useState(false);

  const initialStudent = db.roster[0];
  const [selectedStudentId, setSelectedStudentId] = useState<string>(initialStudent?.id ?? '');
  const [studentNameBn, setStudentNameBn] = useState(initialStudent?.nameBn ?? '');
  const [studentNameEn, setStudentNameEn] = useState(initialStudent?.nameEn ?? '');
  const [classLevel, setClassLevel] = useState<string>(initialStudent?.classLevel ?? '10');
  const [section, setSection] = useState<'ক' | 'খ'>(initialStudent?.section ?? 'ক');
  const [roll, setRoll] = useState(initialStudent?.roll ?? '101');
  const [guardianPhone, setGuardianPhone] = useState(initialStudent?.phone ?? '');

  // Fee components — start completely empty (0) unless the student has an active due
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [monthlyRate, setMonthlyRate] = useState<number>(
    DEFAULT_MONTHLY_RATE[initialStudent?.classLevel ?? '10'] ?? 400
  );
  const [exam1Enabled, setExam1Enabled] = useState(false);
  const [exam1Amount, setExam1Amount] = useState<number>(
    DEFAULT_EXAM_FEE_1[initialStudent?.classLevel ?? '10'] ?? 500
  );
  const [exam2Enabled, setExam2Enabled] = useState(false);
  const [exam2Amount, setExam2Amount] = useState<number>(
    DEFAULT_EXAM_FEE_2[initialStudent?.classLevel ?? '10'] ?? 600
  );
  const [includePreviousDue, setIncludePreviousDue] = useState(true);
  const [discount, setDiscount] = useState<number>(0);

  // Payment input
  const [paidNowInput, setPaidNowInput] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [transactionRef, setTransactionRef] = useState('');
  const [remarks, setRemarks] = useState('');

  // Receipt viewer & history filters
  const [activeReceipt, setActiveReceipt] = useState<FeeRecord | null>(null);
  const [historyQuery, setHistoryQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'due'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredRoster = useMemo(
    () =>
      db.roster.filter(
        (s) => rosterClassFilter === 'all' || s.classLevel === rosterClassFilter
      ),
    [db.roster, rosterClassFilter]
  );

  const applyStudent = (s: StudentRosterItem) => {
    setSelectedStudentId(s.id);
    setStudentNameBn(s.nameBn);
    setStudentNameEn(s.nameEn);
    setClassLevel(s.classLevel);
    setSection(s.section);
    setRoll(s.roll);
    setGuardianPhone(s.phone);
    setMonthlyRate(DEFAULT_MONTHLY_RATE[s.classLevel] ?? 400);
    setExam1Amount(DEFAULT_EXAM_FEE_1[s.classLevel] ?? 500);
    setExam2Amount(DEFAULT_EXAM_FEE_2[s.classLevel] ?? 600);
    setIncludePreviousDue(true);
    setPaidNowInput('');
  };

  const previousDue = useMemo(
    () => computeStudentActiveDue(db.fees, classLevel, roll, section),
    [db.fees, classLevel, roll, section]
  );

  const studentTotalPaidSoFar = useMemo(
    () => computeStudentTotalPaid(db.fees, classLevel, roll, section),
    [db.fees, classLevel, roll, section]
  );

  const studentPaidMonths = useMemo(
    () => computeStudentPaidMonths(db.fees, classLevel, roll, section),
    [db.fees, classLevel, roll, section]
  );

  const monthlyFeeTotal = selectedMonths.length * Math.max(0, Number(monthlyRate) || 0);
  const examFee1Total = exam1Enabled ? Math.max(0, Number(exam1Amount) || 0) : 0;
  const examFee2Total = exam2Enabled ? Math.max(0, Number(exam2Amount) || 0) : 0;
  const carriedDue = includePreviousDue ? previousDue : 0;
  const safeDiscount = Math.max(0, Number(discount) || 0);
  const currentCharges = monthlyFeeTotal + examFee1Total + examFee2Total;
  const grandTotal = Math.max(0, currentCharges + carriedDue - safeDiscount);

  const paidNowNum =
    paidNowInput.trim() === ''
      ? grandTotal
      : Math.max(0, Math.min(grandTotal, Number(paidNowInput) || 0));
  const remainingDue = Math.max(0, grandTotal - paidNowNum);

  const toggleMonth = (bnMonth: string) => {
    setSelectedMonths((prev) =>
      prev.includes(bnMonth) ? prev.filter((m) => m !== bnMonth) : [...prev, bnMonth]
    );
  };

  const handleRosterClassChange = (nextClass: string) => {
    setRosterClassFilter(nextClass);
    const matching = db.roster.filter(
      (s) => nextClass === 'all' || s.classLevel === nextClass
    );
    if (matching.length > 0) {
      applyStudent(matching[0]);
    } else if (nextClass !== 'all') {
      setClassLevel(nextClass);
      setMonthlyRate(DEFAULT_MONTHLY_RATE[nextClass] ?? 400);
      setExam1Amount(DEFAULT_EXAM_FEE_1[nextClass] ?? 500);
      setExam2Amount(DEFAULT_EXAM_FEE_2[nextClass] ?? 600);
    }
  };

  const selectedFeeCount =
    selectedMonths.length +
    (exam1Enabled ? 1 : 0) +
    (exam2Enabled ? 1 : 0) +
    (includePreviousDue && previousDue > 0 ? 1 : 0);

  const selectedFeePreview = [
    ...selectedMonths.map((bn) =>
      t(bn, MONTHS_DATA.find((m) => m.bn === bn)?.en.slice(0, 3) ?? bn)
    ),
    ...(exam1Enabled ? [t('অর্ধ-বার্ষিক ফি', 'Half-Yearly')] : []),
    ...(exam2Enabled ? [t('বার্ষিক ফি', 'Annual')] : []),
    ...(includePreviousDue && previousDue > 0 ? [t('পূর্বের বকেয়া', 'Prev Due')] : []),
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNameBn.trim() && !studentNameEn.trim()) {
      notify(t('শিক্ষার্থীর নাম লিখুন।', 'Please enter student name.'), 'error');
      return;
    }
    if (!roll.trim()) {
      notify(t('রোল নম্বর লিখুন।', 'Please enter roll number.'), 'error');
      return;
    }
    if (grandTotal <= 0) {
      notify(
        t('কমপক্ষে মাসিক বেতন, পরীক্ষার ফি বা পূর্বের বকেয়া নির্বাচন করুন।', 'Select at least one fee item or due balance.'),
        'error'
      );
      return;
    }

    const monthsLabelBn =
      selectedMonths.length > 0
        ? selectedMonths.join(', ')
        : carriedDue > 0
        ? 'পূর্বের বকেয়া পরিশোধ'
        : 'পরীক্ষার ফি';
    const monthsLabelEn =
      selectedMonths.length > 0
        ? selectedMonths
            .map((bn) => MONTHS_DATA.find((m) => m.bn === bn)?.en ?? bn)
            .join(', ')
        : carriedDue > 0
        ? 'Previous Due Settlement'
        : 'Exam Fee';

    const status: FeeRecord['status'] =
      remainingDue === 0 ? 'paid' : paidNowNum === 0 ? 'due' : 'partial';

    const created = addFeePayment(
      {
        roll: roll.trim(),
        classLevel,
        section,
        studentNameBn: studentNameBn.trim() || studentNameEn.trim(),
        studentNameEn: studentNameEn.trim() || studentNameBn.trim(),
        guardianPhone: guardianPhone.trim() || undefined,
        monthBn: monthsLabelBn,
        monthEn: monthsLabelEn,
        selectedMonths: [...selectedMonths],
        monthlyRate: Number(monthlyRate) || 0,
        monthlyFeeTotal,
        examFee1Enabled: exam1Enabled,
        examFee1LabelBn: 'অর্ধ-বার্ষিক পরীক্ষা ফি',
        examFee1LabelEn: 'Half-Yearly Exam Fee',
        examFee1Amount: examFee1Total,
        examFee2Enabled: exam2Enabled,
        examFee2LabelBn: 'বার্ষিক পরীক্ষা ফি',
        examFee2LabelEn: 'Annual Exam Fee',
        examFee2Amount: examFee2Total,
        previousDueIncluded: carriedDue,
        discount: safeDiscount,
        amount: grandTotal,
        paidAmount: paidNowNum,
        dueAmount: remainingDue,
        status,
        paymentMethod,
        transactionRef: transactionRef.trim() || undefined,
        remarks: remarks.trim() || undefined,
        collectedBy: user?.nameBn ?? 'হিসাব শাখা',
      },
      {clearPreviousDues: includePreviousDue && previousDue > 0}
    );

    setActiveReceipt(created);
    setSelectedMonths([]);
    setExam1Enabled(false);
    setExam2Enabled(false);
    setDiscount(0);
    setFeeMenuOpen(false);
    setTransactionRef('');
    setRemarks('');
    setPaidNowInput('');
    notify(
      remainingDue > 0
        ? t(
            `রসিদ ${created.receiptNo} সংরক্ষিত হয়েছে · অবশিষ্ট বকেয়া ৳${fmtNum(remainingDue, lang)}`,
            `Receipt ${created.receiptNo} saved · Remaining due ৳${remainingDue}`
          )
        : t(
            `রসিদ ${created.receiptNo} সফলভাবে পরিশোধিত ও সংরক্ষিত হয়েছে।`,
            `Receipt ${created.receiptNo} paid in full & saved.`
          ),
      'success'
    );
  };

  const handleSettleStudentDue = (
    targetClass: string,
    targetRoll: string,
    targetSection: 'ক' | 'খ' = 'ক',
    targetNameBn?: string,
    targetNameEn?: string,
    targetPhone?: string
  ) => {
    const matched = db.roster.find(
      (s) =>
        s.classLevel === targetClass &&
        s.roll === targetRoll &&
        s.section === targetSection
    );
    if (matched) {
      setStudentMode('roster');
      applyStudent(matched);
    } else {
      setStudentMode('custom');
      setClassLevel(targetClass);
      setRoll(targetRoll);
      setSection(targetSection);
      setStudentNameBn(targetNameBn ?? `রোল ${targetRoll}`);
      setStudentNameEn(targetNameEn ?? `Roll ${targetRoll}`);
      setGuardianPhone(targetPhone ?? '');
    }
    setSelectedMonths([]);
    setExam1Enabled(false);
    setExam2Enabled(false);
    setDiscount(0);
    setIncludePreviousDue(true);
    setPaidNowInput('');
    setActiveReceipt(null);
    setActiveTab('pay');
  };

  // Global stats
  const totalCollected = useMemo(
    () => db.fees.reduce((sum, f) => sum + getRecordPaid(f), 0),
    [db.fees]
  );

  const outstandingStudents = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        classLevel: string;
        section: 'ক' | 'খ';
        roll: string;
        nameBn: string;
        nameEn: string;
        phone: string;
        due: number;
        paid: number;
        latestReceipt?: string;
      }
    >();
    db.fees.forEach((f) => {
      const sec = (f.section ?? 'ক') as 'ক' | 'খ';
      const key = `${f.classLevel}|${sec}|${f.roll}`;
      const existing = map.get(key) ?? {
        key,
        classLevel: f.classLevel,
        section: sec,
        roll: f.roll,
        nameBn: f.studentNameBn ?? `রোল ${f.roll}`,
        nameEn: f.studentNameEn ?? `Roll ${f.roll}`,
        phone: f.guardianPhone ?? '',
        due: 0,
        paid: 0,
        latestReceipt: f.receiptNo,
      };
      existing.paid += getRecordPaid(f);
      if (!f.dueCleared) {
        existing.due += getRecordDue(f);
      }
      if (f.receiptNo && !existing.latestReceipt) existing.latestReceipt = f.receiptNo;
      map.set(key, existing);
    });
    return Array.from(map.values()).filter((s) => s.due > 0);
  }, [db.fees]);

  const totalActiveDue = useMemo(
    () => outstandingStudents.reduce((sum, s) => sum + s.due, 0),
    [outstandingStudents]
  );

  const filteredHistory = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    return db.fees.filter((f) => {
      const due = getRecordDue(f);
      if (statusFilter === 'paid' && due > 0 && !f.dueCleared) return false;
      if (statusFilter === 'due' && (due === 0 || f.dueCleared)) return false;
      if (!q) return true;
      return (
        (f.studentNameBn ?? '').toLowerCase().includes(q) ||
        (f.studentNameEn ?? '').toLowerCase().includes(q) ||
        (f.receiptNo ?? '').toLowerCase().includes(q) ||
        f.roll.toLowerCase().includes(q)
      );
    });
  }, [db.fees, historyQuery, statusFilter]);

  return (
    <div className="bg-app-doodle min-h-[calc(100vh-4rem)]">
      <PageHeader
        titleBn="বেতন ও পরীক্ষার ফি"
        titleEn="Tuition & Exam Fee Desk"
        subtitleBn="বেতন, পরীক্ষার ফি, বকেয়া হিসাব ও ডিজিটাল রসিদ"
        subtitleEn="Tuition, exam fees, due tracking & printable receipts"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4">
        {/* Ultra-Compact 3-Column Summary Strip (no giant stacked cards on mobile) */}
        <section className="glass-panel rounded-xl grid grid-cols-3 divide-x divide-[#E6DDD8] overflow-hidden no-print">
          <div className="px-2.5 sm:px-5 py-3 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-2">
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                {t('মোট আদায়', 'Collected')}
              </div>
              <div className="font-editorial text-lg sm:text-2xl font-extrabold text-[#8E0B0B] tabular-nums leading-tight mt-0.5">
                ৳{fmtNum(totalCollected.toLocaleString('en-US'), lang)}
              </div>
            </div>
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-[#FDF2F2] border border-[#8E0B0B]/25 items-center justify-center text-[#8E0B0B] shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="px-2.5 sm:px-5 py-3 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-2">
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                {t('সক্রিয় বকেয়া', 'Active Due')}
              </div>
              <div className="font-editorial text-lg sm:text-2xl font-extrabold text-[#92400E] tabular-nums leading-tight mt-0.5">
                ৳{fmtNum(totalActiveDue.toLocaleString('en-US'), lang)}
              </div>
            </div>
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#E6B94D]/60 items-center justify-center text-[#92400E] shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="px-2.5 sm:px-5 py-3 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-2">
            <div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                {t('রসিদ সংখ্যা', 'Receipts')}
              </div>
              <div className="font-editorial text-lg sm:text-2xl font-extrabold text-slate-900 tabular-nums leading-tight mt-0.5">
                {fmtNum(db.fees.length, lang)}
              </div>
            </div>
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 items-center justify-center text-sky-800 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>
        </section>

        {/* Single-Row 3-Column Mode Tabs (zero wrapping on mobile) */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] sm:w-fit no-print">
          {[
            {id: 'pay' as const, shortBn: 'নতুন জমা', bn: 'নতুন বেতন ও ফি', en: 'Pay Fees'},
            {
              id: 'history' as const,
              shortBn: `রসিদ (${fmtNum(db.fees.length, lang)})`,
              bn: `সংরক্ষিত রসিদ (${fmtNum(db.fees.length, lang)})`,
              en: `Receipts (${db.fees.length})`,
            },
            {
              id: 'dues' as const,
              shortBn: `বকেয়া (${fmtNum(outstandingStudents.length, lang)})`,
              bn: `বকেয়া তালিকা (${fmtNum(outstandingStudents.length, lang)})`,
              en: `Dues (${outstandingStudents.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'pay') setActiveReceipt(null);
              }}
              className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer text-center ${
                activeTab === tab.id
                  ? 'bg-[#8E0B0B] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-white'
              }`}
            >
              <span className="sm:hidden">{lang === 'bn' ? tab.shortBn : tab.en}</span>
              <span className="hidden sm:inline">{t(tab.bn, tab.en)}</span>
            </button>
          ))}
        </div>

        {/* If a receipt is actively displayed, render it cleanly */}
        {activeReceipt ? (
          <FeeReceiptView
            record={activeReceipt}
            activeStudentDue={computeStudentActiveDue(
              db.fees,
              activeReceipt.classLevel,
              activeReceipt.roll,
              activeReceipt.section
            )}
            lang={lang}
            t={t}
            notify={notify}
            onClose={() => setActiveReceipt(null)}
            onNewPayment={() => {
              setActiveReceipt(null);
              setActiveTab('pay');
              setSelectedMonths([]);
              setExam1Enabled(false);
              setExam2Enabled(false);
              setDiscount(0);
              setFeeMenuOpen(false);
              setPaidNowInput('');
            }}
            onSettleDue={(rec) =>
              handleSettleStudentDue(
                rec.classLevel,
                rec.roll,
                (rec.section ?? 'ক') as 'ক' | 'খ',
                rec.studentNameBn,
                rec.studentNameEn,
                rec.guardianPhone
              )
            }
          />
        ) : activeTab === 'pay' ? (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start no-print"
          >
            {/* Left Column: Compact Unified Form */}
            <div className="lg:col-span-7 space-y-5">
              {/* 01. Student Identification (Zero Duplication) */}
              <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E6DDD8]">
                  <div>
                    <h2 className="font-editorial text-xl font-extrabold text-slate-900">
                      {t('০১. শিক্ষার্থীর তথ্য', '01. Student Information')}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {t('শ্রেণি ও শিক্ষার্থী বেছে নিন অথবা নতুন নাম লিখুন', 'Select class & student or enter custom details')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8]">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentMode('roster');
                        const found = filteredRoster[0] ?? db.roster[0];
                        if (found) applyStudent(found);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        studentMode === 'roster'
                          ? 'bg-white text-[#8E0B0B] border border-[#E6DDD8] shadow-xs'
                          : 'text-slate-500 hover:text-[#8E0B0B]'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      {t('তালিকা', 'Roster')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentMode('custom')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        studentMode === 'custom'
                          ? 'bg-white text-[#8E0B0B] border border-[#E6DDD8] shadow-xs'
                          : 'text-slate-500 hover:text-[#8E0B0B]'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {t('নতুন / কাস্টম', 'Custom')}
                    </button>
                  </div>
                </div>

                {studentMode === 'roster' ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-4">
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {t('শ্রেণি', 'Class')}
                        </label>
                        <select
                          value={rosterClassFilter}
                          onChange={(e) => handleRosterClassChange(e.target.value)}
                          className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                        >
                          <option value="all">{t('সকল শ্রেণি', 'All Classes')}</option>
                          {['6', '7', '8', '9', '10'].map((c) => (
                            <option key={c} value={c}>
                              {classLabel(c, lang)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-8">
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {t('শিক্ষার্থী বেছে নিন', 'Choose Student')}
                        </label>
                        <select
                          value={selectedStudentId}
                          onChange={(e) => {
                            const found = db.roster.find((s) => s.id === e.target.value);
                            if (found) applyStudent(found);
                          }}
                          className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm"
                        >
                          {filteredRoster.length > 0 ? (
                            filteredRoster.map((s) => (
                              <option key={s.id} value={s.id}>
                                {t(s.nameBn, s.nameEn)} — {classLabel(s.classLevel, lang)} ({s.section}) · {t('রোল', 'Roll')} {fmtNum(s.roll, lang)}
                              </option>
                            ))
                          ) : (
                            <option value="">{t('এই শ্রেণিতে কোনো শিক্ষার্থী নেই', 'No students in this class')}</option>
                          )}
                        </select>
                      </div>
                    </div>

                    {/* Selected student compact summary card (no duplicate inputs) */}
                    <div className="rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 truncate">
                          {t(studentNameBn || studentNameEn, studentNameEn || studentNameBn)}
                        </div>
                        <div className="text-slate-600 tabular-nums">
                          {classLabel(classLevel, lang)} · {t('শাখা', 'Sec')} {sectionLabel(classLevel, section, lang)} · {t('রোল', 'Roll')} {fmtNum(roll, lang)}
                          {guardianPhone ? ` · ${guardianPhone}` : ''}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs shrink-0">
                        <span className="text-slate-600">
                          {t('জমা:', 'Paid:')}{' '}
                          <strong className="font-mono text-emerald-700 tabular-nums">
                            ৳{fmtNum(studentTotalPaidSoFar, lang)}
                          </strong>
                        </span>
                        <span className="text-slate-600">
                          {t('বকেয়া:', 'Due:')}{' '}
                          <strong
                            className={`font-mono tabular-nums ${
                              previousDue > 0 ? 'text-[#92400E]' : 'text-[#8E0B0B]'
                            }`}
                          >
                            ৳{fmtNum(previousDue, lang)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="block text-xs font-semibold text-slate-600">
                          {t('শিক্ষার্থীর নাম', 'Student Name')}
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowAltName((v) => !v)}
                          className="text-[11px] font-bold text-[#8E0B0B] hover:underline cursor-pointer"
                        >
                          {showAltName
                            ? t('− ইংরেজি নাম লুকান', '− Hide Bangla name')
                            : t('+ ইংরেজি নাম (ঐচ্ছিক)', '+ Bangla name (optional)')}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={lang === 'bn' ? studentNameBn : studentNameEn}
                        onChange={(e) => {
                          if (lang === 'bn') {
                            setStudentNameBn(e.target.value);
                            if (!showAltName) setStudentNameEn(e.target.value);
                          } else {
                            setStudentNameEn(e.target.value);
                            if (!showAltName) setStudentNameBn(e.target.value);
                          }
                        }}
                        placeholder={t('যেমন: তানভীর আহমেদ বা Tanvir Ahmed', 'e.g. Tanvir Ahmed')}
                        className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>

                    {showAltName && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {lang === 'bn'
                            ? t('শিক্ষার্থীর নাম (ইংরেজি — ঐচ্ছিক)', 'Student Name (English — Optional)')
                            : t('শিক্ষার্থীর নাম (বাংলা — ঐচ্ছিক)', 'Student Name (Bangla — Optional)')}
                        </label>
                        <input
                          type="text"
                          value={lang === 'bn' ? studentNameEn : studentNameBn}
                          onChange={(e) => {
                            if (lang === 'bn') setStudentNameEn(e.target.value);
                            else setStudentNameBn(e.target.value);
                          }}
                          placeholder={lang === 'bn' ? 'e.g. Tanvir Ahmed' : 'যেমন: তানভীর আহমেদ'}
                          className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {t('শ্রেণি', 'Class')}
                        </label>
                        <select
                          value={classLevel}
                          onChange={(e) => {
                            const c = e.target.value;
                            setClassLevel(c);
                            setMonthlyRate(DEFAULT_MONTHLY_RATE[c] ?? 400);
                            setExam1Amount(DEFAULT_EXAM_FEE_1[c] ?? 500);
                            setExam2Amount(DEFAULT_EXAM_FEE_2[c] ?? 600);
                          }}
                          className="futuristic-input w-full px-2.5 py-2.5 rounded-xl text-sm"
                        >
                          {['6', '7', '8', '9', '10'].map((c) => (
                            <option key={c} value={c}>
                              {classLabel(c, lang)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {t('শাখা', 'Section')}
                        </label>
                        <select
                          value={section}
                          onChange={(e) => setSection(e.target.value as 'ক' | 'খ')}
                          className="futuristic-input w-full px-2.5 py-2.5 rounded-xl text-sm"
                        >
                          <option value="ক">{t('ক', 'A')}</option>
                          <option value="খ">{t('খ', 'B')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          {t('রোল', 'Roll')}
                        </label>
                        <input
                          type="text"
                          value={roll}
                          onChange={(e) => setRoll(e.target.value)}
                          placeholder="101"
                          className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        {t('অভিভাবকের মোবাইল নম্বর (ঐচ্ছিক)', 'Guardian Phone (Optional)')}
                      </label>
                      <input
                        type="tel"
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* 02. Unified Multi-Select Fee Dropdown Menu (Months + Exam Fees + Previous Due) */}
              <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="pb-3 border-b border-[#E6DDD8]">
                  <h2 className="font-editorial text-xl font-extrabold text-slate-900">
                    {t('০২. ফি নির্বাচন (বেতন, পরীক্ষা ও বকেয়া)', '02. Select Fees (Tuition, Exams & Due)')}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      'একই ড্রপডাউন মেনু থেকে একাধিক মাস, অর্ধ-বার্ষিক ও বার্ষিক পরীক্ষার ফি এক সাথে বেছে নিন',
                      'Pick multiple months, exam fees, and previous dues from one dropdown menu'
                    )}
                  </p>
                </div>

                {/* Single Dropdown Trigger */}
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setFeeMenuOpen((v) => !v)}
                    aria-expanded={feeMenuOpen}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      feeMenuOpen
                        ? 'bg-[#FDF2F2] border-[#8E0B0B] ring-2 ring-[#8E0B0B]/15'
                        : 'bg-[#FBF8F6] border-[#D6CCC7] hover:border-[#8E0B0B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {selectedFeeCount > 0
                          ? t(
                              `${fmtNum(selectedFeeCount, lang)}টি ফি নির্বাচিত`,
                              `${selectedFeeCount} fee item${selectedFeeCount > 1 ? 's' : ''} selected`
                            )
                          : t('ফি ও মাস নির্বাচন করুন...', 'Choose months & exam fees...')}
                      </div>
                      <div className="text-xs text-slate-600 truncate mt-0.5">
                        {selectedFeePreview.length > 0
                          ? selectedFeePreview.join(' · ')
                          : t(
                              'ট্যাপ করে একাধিক মাস ও পরীক্ষার ফি সিলেক্ট করুন',
                              'Tap to select multiple months & exam fees'
                            )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-extrabold text-[#8E0B0B] tabular-nums">
                        ৳{fmtNum(currentCharges + carriedDue, lang)}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#8E0B0B] transition-transform duration-150 ${
                          feeMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {/* Unified Multi-Select Dropdown Panel */}
                  {feeMenuOpen && (
                    <div className="rounded-xl border border-[#8E0B0B]/35 bg-white shadow-lg p-4 space-y-4">
                      {/* Monthly Tuition Multi-Select Checkboxes */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#8E0B0B] uppercase tracking-wide">
                            {t('মাসিক বেতন (একাধিক সিলেক্ট করুন)', 'Monthly Tuition (Multi-Select)')}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                            <span>{t('প্রতি মাস ৳', 'Rate ৳')}</span>
                            <input
                              type="number"
                              min={0}
                              value={monthlyRate}
                              onChange={(e) => setMonthlyRate(Number(e.target.value) || 0)}
                              className="futuristic-input w-20 px-2 py-1 rounded-lg text-xs font-mono tabular-nums"
                            />
                          </label>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                          {MONTHS_DATA.map((m) => {
                            const checked = selectedMonths.includes(m.bn);
                            const alreadyPaid = studentPaidMonths.has(m.bn);
                            return (
                              <button
                                key={m.bn}
                                type="button"
                                onClick={() => toggleMonth(m.bn)}
                                className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-left text-xs cursor-pointer transition-colors ${
                                  checked
                                    ? 'bg-[#FDF2F2] border-[#8E0B0B] text-[#8E0B0B] font-bold'
                                    : 'bg-[#FBF8F6] border-[#E6DDD8] text-slate-700 hover:border-[#8E0B0B]/50'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                      checked
                                        ? 'bg-[#8E0B0B] border-[#6E0707] text-white'
                                        : 'bg-white border-slate-300'
                                    }`}
                                  >
                                    {checked && <Check className="w-3 h-3" />}
                                  </span>
                                  <span className="truncate">{t(m.bn, m.en.slice(0, 3))}</span>
                                </span>
                                {alreadyPaid && (
                                  <span className="text-[10px] font-bold text-emerald-700 shrink-0">
                                    {t('দেওয়া', 'Paid')}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Exam Fees Checkboxes inside the same dropdown */}
                      <div className="pt-3 border-t border-[#E6DDD8] space-y-2">
                        <div className="text-xs font-extrabold text-[#8E0B0B] uppercase tracking-wide">
                          {t('পরীক্ষার ফি', 'Exam Fees')}
                        </div>

                        <div
                          className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors ${
                            exam1Enabled
                              ? 'bg-[#FDF2F2] border-[#8E0B0B]/50'
                              : 'bg-[#FBF8F6] border-[#E6DDD8]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExam1Enabled((v) => !v)}
                            className="flex items-center gap-2 text-left text-xs sm:text-sm font-bold text-slate-900 cursor-pointer flex-1 min-w-0"
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                exam1Enabled
                                  ? 'bg-[#8E0B0B] border-[#6E0707] text-white'
                                  : 'bg-white border-slate-300'
                              }`}
                            >
                              {exam1Enabled && <Check className="w-3 h-3" />}
                            </span>
                            <span className="truncate">
                              {t('১ম পরীক্ষা · অর্ধ-বার্ষিক ফি', 'Exam 1 · Half-Yearly Fee')}
                            </span>
                          </button>
                          <input
                            type="number"
                            min={0}
                            aria-label={t('অর্ধ-বার্ষিক পরীক্ষার ফি', 'Half-Yearly exam fee')}
                            value={exam1Amount}
                            onChange={(e) => setExam1Amount(Number(e.target.value) || 0)}
                            disabled={!exam1Enabled}
                            className="futuristic-input w-20 px-2 py-1 rounded-lg text-xs font-mono tabular-nums disabled:opacity-45 shrink-0"
                          />
                        </div>

                        <div
                          className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors ${
                            exam2Enabled
                              ? 'bg-[#FDF2F2] border-[#8E0B0B]/50'
                              : 'bg-[#FBF8F6] border-[#E6DDD8]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExam2Enabled((v) => !v)}
                            className="flex items-center gap-2 text-left text-xs sm:text-sm font-bold text-slate-900 cursor-pointer flex-1 min-w-0"
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                exam2Enabled
                                  ? 'bg-[#8E0B0B] border-[#6E0707] text-white'
                                  : 'bg-white border-slate-300'
                              }`}
                            >
                              {exam2Enabled && <Check className="w-3 h-3" />}
                            </span>
                            <span className="truncate">
                              {t('২য় পরীক্ষা · বার্ষিক ফি', 'Exam 2 · Annual Fee')}
                            </span>
                          </button>
                          <input
                            type="number"
                            min={0}
                            aria-label={t('বার্ষিক পরীক্ষার ফি', 'Annual exam fee')}
                            value={exam2Amount}
                            onChange={(e) => setExam2Amount(Number(e.target.value) || 0)}
                            disabled={!exam2Enabled}
                            className="futuristic-input w-20 px-2 py-1 rounded-lg text-xs font-mono tabular-nums disabled:opacity-45 shrink-0"
                          />
                        </div>
                      </div>

                      {/* Previous Due inside same dropdown if student owes anything */}
                      {previousDue > 0 && (
                        <div className="pt-3 border-t border-[#E6DDD8]">
                          <button
                            type="button"
                            onClick={() => setIncludePreviousDue((v) => !v)}
                            className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left cursor-pointer ${
                              includePreviousDue
                                ? 'bg-[#FFFBEB] border-[#D4A437]'
                                : 'bg-[#FBF8F6] border-[#E6DDD8]'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#78350F] min-w-0">
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                  includePreviousDue
                                    ? 'bg-[#E6B94D] border-[#D4A437] text-[#1A1002]'
                                    : 'bg-white border-slate-300'
                                }`}
                              >
                                {includePreviousDue && <Check className="w-3 h-3" />}
                              </span>
                              <span className="truncate">
                                {t('পূর্বের বকেয়া সমন্বয় করুন', 'Include previous unpaid due')}
                              </span>
                            </span>
                            <span className="font-mono text-xs font-extrabold text-[#92400E] tabular-nums shrink-0">
                              +৳{fmtNum(previousDue, lang)}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Dropdown Action Row */}
                      <div className="pt-3 border-t border-[#E6DDD8] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMonths([]);
                            setExam1Enabled(false);
                            setExam2Enabled(false);
                            setIncludePreviousDue(false);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#E6DDD8] text-xs font-semibold text-slate-600 hover:text-rose-700 hover:border-rose-300 cursor-pointer"
                        >
                          {t('সব মুছুন', 'Clear All')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeeMenuOpen(false)}
                          className="px-4 py-1.5 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer"
                        >
                          {t('সম্পন্ন', 'Done')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Selected Fee Chips (always visible even when dropdown is closed) */}
                  {selectedFeeCount > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMonths.map((bn) => (
                        <button
                          key={bn}
                          type="button"
                          onClick={() => toggleMonth(bn)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FDF2F2] border border-[#8E0B0B]/25 text-[#8E0B0B] text-xs font-bold cursor-pointer hover:bg-[#FAE6E6]"
                        >
                          <span>
                            {t(bn, MONTHS_DATA.find((m) => m.bn === bn)?.en.slice(0, 3) ?? bn)} · ৳{fmtNum(monthlyRate, lang)}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                      {exam1Enabled && (
                        <button
                          type="button"
                          onClick={() => setExam1Enabled(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FDF2F2] border border-[#8E0B0B]/25 text-[#8E0B0B] text-xs font-bold cursor-pointer hover:bg-[#FAE6E6]"
                        >
                          <span>
                            {t('অর্ধ-বার্ষিক ফি', 'Half-Yearly')} · ৳{fmtNum(exam1Amount, lang)}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {exam2Enabled && (
                        <button
                          type="button"
                          onClick={() => setExam2Enabled(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FDF2F2] border border-[#8E0B0B]/25 text-[#8E0B0B] text-xs font-bold cursor-pointer hover:bg-[#FAE6E6]"
                        >
                          <span>
                            {t('বার্ষিক ফি', 'Annual')} · ৳{fmtNum(exam2Amount, lang)}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {includePreviousDue && previousDue > 0 && (
                        <button
                          type="button"
                          onClick={() => setIncludePreviousDue(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFFBEB] border border-[#D4A437] text-[#92400E] text-xs font-bold cursor-pointer"
                        >
                          <span>
                            {t('পূর্বের বকেয়া', 'Prev Due')} · ৳{fmtNum(previousDue, lang)}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Compact Waiver & Remarks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#E6DDD8]">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      {t('ছাড় / বৃত্তি (ঐচ্ছিক, ৳)', 'Waiver / Discount (Optional)')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                      className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      {t('মন্তব্য (ঐচ্ছিক)', 'Remarks (Optional)')}
                    </label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder={t('যেমন: বাকি টাকা আগামী মাসে পরিশোধ হবে', 'e.g. Balance next month')}
                      className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Sticky Live Summary & Checkout */}
            <aside className="lg:col-span-5 lg:sticky lg:top-20 glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="pb-4 border-b border-[#E6DDD8]">
                <h2 className="font-editorial text-xl font-extrabold text-slate-900">
                  {t('লাইভ হিসাব ও পেমেন্ট', 'Live Bill Summary')}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {studentNameBn || studentNameEn || t('শিক্ষার্থী নির্বাচন করুন', 'Select student')} ·{' '}
                  {classLabel(classLevel, lang)} ({section}) · {t('রোল', 'Roll')}{' '}
                  <span className="font-mono tabular-nums">{fmtNum(roll, lang)}</span>
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {t('মাসিক বেতন', 'Monthly Tuition')} ({fmtNum(selectedMonths.length, lang)}{' '}
                    {t('মাস', 'mo')})
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ৳{fmtNum(monthlyFeeTotal, lang)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {t('অর্ধ-বার্ষিক পরীক্ষা ফি', 'Half-Yearly Exam Fee')}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ৳{fmtNum(examFee1Total, lang)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {t('বার্ষিক পরীক্ষা ফি', 'Annual Exam Fee')}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ৳{fmtNum(examFee2Total, lang)}
                  </span>
                </div>
                {carriedDue > 0 && (
                  <div className="flex justify-between text-[#92400E]">
                    <span>{t('পূর্বের বকেয়া যুক্ত', 'Previous Due')}</span>
                    <span className="font-mono font-semibold tabular-nums">
                      +৳{fmtNum(carriedDue, lang)}
                    </span>
                  </div>
                )}
                {safeDiscount > 0 && (
                  <div className="flex justify-between text-[#8E0B0B]">
                    <span>{t('ছাড় / বৃত্তি', 'Discount')}</span>
                    <span className="font-mono font-semibold tabular-nums">
                      −৳{fmtNum(safeDiscount, lang)}
                    </span>
                  </div>
                )}

                <div className="pt-3 mt-2 border-t border-[#E6DDD8] flex justify-between items-baseline">
                  <span className="font-bold text-slate-900">
                    {t('সর্বমোট প্রদেয় বিল', 'Grand Total Payable')}
                  </span>
                  <span className="font-editorial text-3xl font-extrabold text-slate-900 tabular-nums">
                    ৳{fmtNum(grandTotal, lang)}
                  </span>
                </div>
              </div>

              {/* Partial / Full Payment Input */}
              <div className="space-y-2.5 pt-3 border-t border-[#E6DDD8]">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-900">
                    {t('এখন জমা দিচ্ছেন (৳)', 'Amount Paying Now (BDT)')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaidNowInput(String(grandTotal))}
                      className="px-2 py-1 rounded-md bg-[#FDF2F2] hover:bg-[#FAE6E6] text-[#8E0B0B] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      {t('সম্পূর্ণ', 'Full')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaidNowInput(String(Math.round(grandTotal / 2)))}
                      className="px-2 py-1 rounded-md bg-[#FBF8F6] hover:bg-[#F3ECE8] text-slate-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      {t('৫০%', '50%')}
                    </button>
                    {monthlyFeeTotal > 0 && (
                      <button
                        type="button"
                        onClick={() => setPaidNowInput(String(monthlyFeeTotal))}
                        className="px-2 py-1 rounded-md bg-[#FBF8F6] hover:bg-[#F3ECE8] text-slate-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        {t('মাসিক', 'Tuition')}
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  max={grandTotal}
                  value={paidNowInput === '' ? grandTotal : paidNowInput}
                  onChange={(e) => setPaidNowInput(e.target.value)}
                  className="futuristic-input w-full px-4 py-3 rounded-xl text-lg font-mono font-bold text-[#8E0B0B] tabular-nums"
                />

                {/* Remaining Due Live Readout */}
                <div
                  className={`rounded-xl px-4 py-3 border flex items-center justify-between gap-2 ${
                    remainingDue > 0
                      ? 'bg-[#FFFBEB] border-[#E6B94D]/60 text-[#78350F]'
                      : 'bg-[#FDF2F2] border-[#8E0B0B]/30 text-[#8E0B0B]'
                  }`}
                >
                  <span className="text-xs font-bold">
                    {remainingDue > 0
                      ? t('পরিশোধের পর বকেয়া থাকবে', 'Remaining Due Balance')
                      : t('অবস্থা: সম্পূর্ণ পরিশোধিত', 'Status: Fully Paid')}
                  </span>
                  <span className="font-mono text-base font-extrabold tabular-nums">
                    ৳{fmtNum(remainingDue, lang)}
                  </span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5 pt-2">
                <label className="block text-xs font-bold text-slate-600">
                  {t('পেমেন্ট মাধ্যম', 'Payment Method')}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#8E0B0B] text-white border-[#6E0707]'
                            : 'bg-[#FBF8F6] border-[#E6DDD8] text-slate-700 hover:border-[#E6DDD8]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{t(pm.bn, pm.en)}</span>
                      </button>
                    );
                  })}
                </div>
                {paymentMethod !== 'cash' && (
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder={t('ট্রানজেকশন / রেফারেন্স আইডি (ঐচ্ছিক)', 'Transaction / Reference ID (optional)')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <Receipt className="w-5 h-5" />
                <span>{t('রসিদ তৈরি ও সংরক্ষণ করুন', 'Generate & Save Receipt')}</span>
              </button>
            </aside>
          </form>
        ) : activeTab === 'history' ? (
          /* Saved Receipts Ledger */
          <section className="glass-panel rounded-2xl overflow-hidden no-print">
            <div className="p-5 border-b border-[#E6DDD8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder={t('নাম, রোল বা রসিদ নম্বর দিয়ে খুঁজুন...', 'Search by name, roll, or receipt #...')}
                  className="futuristic-input w-full pl-10 pr-4 py-2 rounded-xl text-sm"
                />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] w-fit">
                {[
                  {id: 'all' as const, bn: 'সব', en: 'All'},
                  {id: 'paid' as const, bn: 'পরিশোধিত', en: 'Paid'},
                  {id: 'due' as const, bn: 'বকেয়া আছে', en: 'With Due'},
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      statusFilter === f.id
                        ? 'bg-white text-[#8E0B0B] border border-[#E6DDD8] shadow-xs'
                        : 'text-slate-500 hover:text-[#8E0B0B]'
                    }`}
                  >
                    {t(f.bn, f.en)}
                  </button>
                ))}
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-slate-500">
                  {t('কোনো সংরক্ষিত রসিদ পাওয়া যায়নি।', 'No saved receipts match your filter.')}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('pay')}
                  className="px-4 py-2 rounded-xl bg-[#8E0B0B] text-white text-sm font-bold cursor-pointer"
                >
                  {t('প্রথম বেতন জমা দিন', 'Record First Payment')}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E6DDD8] bg-[#FBF8F6] text-left text-xs text-slate-500">
                      <th className="py-3 px-4 font-semibold">{t('রসিদ ও তারিখ', 'Receipt & Date')}</th>
                      <th className="py-3 px-4 font-semibold">{t('শিক্ষার্থী', 'Student')}</th>
                      <th className="py-3 px-4 font-semibold">{t('বিবরণ', 'Items')}</th>
                      <th className="py-3 px-4 font-semibold text-right">{t('মোট বিল', 'Total')}</th>
                      <th className="py-3 px-4 font-semibold text-right">{t('জমা', 'Paid')}</th>
                      <th className="py-3 px-4 font-semibold text-right">{t('বকেয়া', 'Due')}</th>
                      <th className="py-3 px-4 font-semibold text-right">{t('অ্যাকশন', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredHistory.map((f) => {
                      const paid = getRecordPaid(f);
                      const due = getRecordDue(f);
                      return (
                        <tr key={f.id} className="hover:bg-[#FBF8F6] transition-colors">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono text-xs font-bold text-[#8E0B0B] tabular-nums">
                              {f.receiptNo ?? f.id.toUpperCase()}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {f.paidDate ? formatDate(f.paidDate, lang) : '—'}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">
                              {lang === 'bn'
                                ? f.studentNameBn ?? f.studentNameEn ?? `রোল ${f.roll}`
                                : f.studentNameEn ?? f.studentNameBn ?? `Roll ${f.roll}`}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {classLabel(f.classLevel, lang)} ({f.section ?? 'ক'}) · {t('রোল', 'Roll')}{' '}
                              {fmtNum(f.roll, lang)}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 max-w-[220px]">
                            <div className="truncate">{t(f.monthBn, f.monthEn)}</div>
                            <div className="text-slate-500 mt-0.5">
                              {getMethodLabel(f.paymentMethod, lang)}
                              {f.examFee1Enabled ? ` · ${t('অর্ধ-বার্ষিক', 'Half-Yr')}` : ''}
                              {f.examFee2Enabled ? ` · ${t('বার্ষিক', 'Annual')}` : ''}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-slate-900 tabular-nums whitespace-nowrap">
                            ৳{fmtNum(f.amount, lang)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-[#8E0B0B] tabular-nums whitespace-nowrap">
                            ৳{fmtNum(paid, lang)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                            {due === 0 ? (
                              <span className="text-[#8E0B0B] text-xs">{t('পরিশোধিত', 'Paid')}</span>
                            ) : f.dueCleared ? (
                              <span className="text-slate-500 text-xs">{t('সমন্বিত', 'Cleared')}</span>
                            ) : (
                              <span className="text-[#92400E]">৳{fmtNum(due, lang)}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setActiveReceipt(f)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDF2F2] hover:bg-[#FAE6E6] text-[#8E0B0B] text-xs font-bold cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>{t('রসিদ', 'Receipt')}</span>
                              </button>
                              {due > 0 && !f.dueCleared && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSettleStudentDue(
                                      f.classLevel,
                                      f.roll,
                                      (f.section ?? 'ক') as 'ক' | 'খ',
                                      f.studentNameBn,
                                      f.studentNameEn,
                                      f.guardianPhone
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] hover:bg-[#E6B94D]/30 text-[#78350F] text-xs font-bold cursor-pointer"
                                >
                                  {t('পরিশোধ', 'Pay Due')}
                                </button>
                              )}
                              {confirmDeleteId === f.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteFeeRecord(f.id);
                                    setConfirmDeleteId(null);
                                    notify(t('রসিদ মুছে ফেলা হয়েছে।', 'Receipt deleted.'), 'info');
                                  }}
                                  className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                                >
                                  {t('নিশ্চিত', 'Confirm')}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(f.id)}
                                  className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-700 cursor-pointer"
                                  aria-label={t('মুছুন', 'Delete')}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          /* Outstanding Dues Ledger */
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5 no-print">
            <div className="pb-4 border-b border-[#E6DDD8]">
              <h2 className="font-editorial text-xl font-extrabold text-slate-900">
                {t('বকেয়া থাকা শিক্ষার্থীদের তালিকা', 'Students With Active Due Balances')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('এক ক্লিকে যেকোনো শিক্ষার্থীর অবশিষ্ট বকেয়া পরিশোধ ও নতুন রসিদ তৈরি করুন', 'Click settle to carry forward the balance into a new receipt')}
              </p>
            </div>

            {outstandingStudents.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <p className="text-sm font-bold text-slate-900">
                  {t('কারও কোনো বকেয়া নেই!', 'Zero outstanding student dues!')}
                </p>
                <p className="text-xs text-slate-500">
                  {t('সকল সংরক্ষিত বেতন ও পরীক্ষার ফি সম্পূর্ণ পরিশোধিত।', 'All recorded tuition and exam fees are paid in full.')}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08]">
                {outstandingStudents.map((st) => (
                  <div
                    key={st.key}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-base font-extrabold text-slate-900">
                        {t(st.nameBn, st.nameEn)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {classLabel(st.classLevel, lang)} · {sectionLabel(st.classLevel, st.section, lang)} ·{' '}
                        {t('রোল', 'Roll')} {fmtNum(st.roll, lang)}
                        {st.phone ? ` · ${st.phone}` : ''}
                      </div>
                      <div className="text-xs text-[#8E0B0B] mt-1 tabular-nums">
                        {t('মোট পরিশোধিত:', 'Total Paid:')} ৳{fmtNum(st.paid, lang)}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="sm:text-right">
                        <div className="text-[11px] text-slate-500">{t('সক্রিয় বকেয়া', 'Balance Due')}</div>
                        <div className="font-editorial text-2xl font-extrabold text-[#92400E] tabular-nums">
                          ৳{fmtNum(st.due, lang)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleSettleStudentDue(
                            st.classLevel,
                            st.roll,
                            st.section,
                            st.nameBn,
                            st.nameEn,
                            st.phone
                          )
                        }
                        className="px-4 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors"
                      >
                        {t('বাকি পরিশোধ →', 'Settle Due →')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
