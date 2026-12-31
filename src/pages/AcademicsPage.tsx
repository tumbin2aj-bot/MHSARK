import React, {useState} from 'react';
import {BookOpen, Calendar, ChevronLeft, ChevronRight, Clock, Layers, Printer} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {
  ACADEMIC_CALENDAR,
  CLASS_SECTIONS_STRUCTURE,
  EXAM_SCHEDULE,
  ROUTINE_BY_KEY,
} from '../data/academics';
import {useSchool} from '../lib/store';
import {fmtNum, formatDate, getInitials} from '../lib/utils';

const CLASS_SEC_OPTIONS = [
  {key: '6-ক', labelBn: '৬ষ্ঠ শ্রেণি — সাধারণ শাখা', labelEn: 'Class 6 — General'},
  {key: '7-ক', labelBn: '৭ম শ্রেণি — সাধারণ শাখা', labelEn: 'Class 7 — General'},
  {key: '8-ক', labelBn: '৮ম শ্রেণি — শাখা ক', labelEn: 'Class 8 — Section A'},
  {key: '8-খ', labelBn: '৮ম শ্রেণি — শাখা খ', labelEn: 'Class 8 — Section B'},
  {key: '9-ক', labelBn: '৯ম শ্রেণি — শাখা ক (বিজ্ঞান ও বাণিজ্য)', labelEn: 'Class 9 — Sec A (Sci & Bus)'},
  {key: '9-খ', labelBn: '৯ম শ্রেণি — শাখা খ (মানবিক)', labelEn: 'Class 9 — Sec B (Humanities)'},
  {key: '10-ক', labelBn: '১০ম শ্রেণি — শাখা ক (বিজ্ঞান ও বাণিজ্য)', labelEn: 'Class 10 — Sec A (Sci & Bus)'},
  {key: '10-খ', labelBn: '১০ম শ্রেণি — শাখা খ (মানবিক)', labelEn: 'Class 10 — Sec B (Humanities)'},
];

const CARD_TINTS = {
  pink: 'bg-[#FBF8F6] border-[#E6DDD8]',
  amber: 'bg-[#FFFBEB] border-[#E6B94D]/60',
  green: 'bg-[#FDF2F2] border-[#E8CACA]',
  blue: 'bg-[#FFFBEB] border-[#F0DFAF]',
  violet: 'bg-[#FBF8F6] border-[#E6DDD8]',
};

export const AcademicsPage: React.FC = () => {
  const {db, lang, t, setPreviewDoc} = useSchool();
  const [selectedKey, setSelectedKey] = useState('9-ক');
  const [dayIdx, setDayIdx] = useState(0);
  const [mode, setMode] = useState<'classwise' | 'faculty' | 'exams'>('classwise');
  const [selectedTeacherId, setSelectedTeacherId] = useState(db.teachers[2]?.id ?? db.teachers[0]?.id ?? '');

  const routineDays = ROUTINE_BY_KEY[selectedKey] ?? ROUTINE_BY_KEY['6-ক'];
  const activeDay = routineDays[dayIdx] ?? routineDays[0];
  const activeOpt = CLASS_SEC_OPTIONS.find((o) => o.key === selectedKey) ?? CLASS_SEC_OPTIONS[0];

  const handlePrint = () => {
    const lines = activeDay.periods
      .map((p) => `${fmtNum(p.periodNo, lang)}. ${t(p.subjectBn, p.subjectEn)} (${p.time}) — ${t(p.teacherBn, p.teacherEn)}`)
      .join('\n');
    setPreviewDoc({
      title: `${t('ক্লাস রুটিন', 'Timetable')} — ${t(activeOpt.labelBn, activeOpt.labelEn)}`,
      subtitle: `${t(activeDay.dayBn, activeDay.dayEn)}`,
      body: lines,
      filename: `timetable-${selectedKey}`,
    });
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="ক্লাস রুটিন (Timetable)"
        titleEn="Timetable & Academic Schedule"
        subtitleBn="ডিসেম্বর ২০২৬ · ৮ম (ক ও খ) এবং ৯ম–১০ম শাখা ক (বিজ্ঞান ও বাণিজ্য) ও শাখা খ (মানবিক)"
        subtitleEn="December 2026 · Day-wise class schedule and faculty timetable"
        rightSlot={
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs font-bold cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">{t('প্রিন্ট', 'Print')}</span>
          </button>
        }
      />

      {/* Forest Emerald Day Selector Strip */}
      <div className="bg-[#8E0B0B] text-white border-b border-[#6E0707]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setDayIdx((i) => (i > 0 ? i - 1 : routineDays.length - 1))}
              className="w-8 h-8 rounded-lg border border-white/30 flex items-center justify-center hover:bg-white/15 text-white cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-extrabold tracking-wide">
              {t('ডিসেম্বর ২০২৬ · সাপ্তাহিক রুটিন', 'Dec 2026 · Weekly Schedule')}
            </span>
            <button
              type="button"
              onClick={() => setDayIdx((i) => (i + 1) % routineDays.length)}
              className="w-8 h-8 rounded-lg border border-white/30 flex items-center justify-center hover:bg-white/15 text-white cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2 max-w-xl mx-auto">
            {routineDays.map((d, idx) => {
              const active = idx === dayIdx;
              return (
                <button
                  key={d.dayKey}
                  type="button"
                  onClick={() => setDayIdx(idx)}
                  className={`py-2.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E6B94D] text-[#1A1002] shadow-sm'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  <span className="font-mono text-sm font-extrabold tabular-nums">{fmtNum(d.dayNum, lang)}</span>
                  <span className="text-[11px] font-bold">{t(d.shortBn, d.shortEn)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* Segmented Mode Switcher */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-white border border-[#E6DDD8] rounded-2xl">
          <button
            type="button"
            onClick={() => setMode('classwise')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
              mode === 'classwise'
                ? 'bg-[#8E0B0B] text-white '
                : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
            }`}
          >
            {t('শ্রেণিভিত্তিক (Classwise)', 'Classwise')}
          </button>
          <button
            type="button"
            onClick={() => setMode('faculty')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
              mode === 'faculty'
                ? 'bg-[#8E0B0B] text-white '
                : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
            }`}
          >
            {t('শিক্ষকভিত্তিক (Faculty)', 'Teaching Faculty')}
          </button>
          <button
            type="button"
            onClick={() => setMode('exams')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
              mode === 'exams'
                ? 'bg-[#8E0B0B] text-white '
                : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
            }`}
          >
            {t('পরীক্ষা ও ক্যালেন্ডার', 'Exams & Holidays')}
          </button>
        </div>

        {mode === 'classwise' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E6DDD8] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  {t('শ্রেণি ও শাখা নির্বাচন করুন (Select Class-Sec)', 'Select Class-Sec')}
                </label>
                <select
                  value={selectedKey}
                  onChange={(e) => setSelectedKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold text-[#8E0B0B]"
                >
                  {CLASS_SEC_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {t(o.labelBn, o.labelEn)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-xs font-bold text-[#8E0B0B] bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-xl px-4 py-2.5 shrink-0 tabular-nums">
                {t(activeDay.dayBn, activeDay.dayEn)} · {t(`${fmtNum(activeDay.periods.length, lang)}টি পিরিয়ড`, `${activeDay.periods.length} Periods`)}
              </div>
            </div>

            <div className="space-y-3">
              {activeDay.periods.slice(0, 3).map((p) => (
                <div
                  key={p.periodNo}
                  className={`rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 ${CARD_TINTS[p.tint]}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E6DDD8] flex items-center justify-center font-extrabold text-xs text-[#8E0B0B] shrink-0">
                      {getInitials(p.teacherEn)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                        {t(p.subjectBn, p.subjectEn)}
                      </h3>
                      <p className="text-xs font-bold text-slate-600 truncate">{t(p.teacherBn, p.teacherEn)}</p>
                      <p className="text-[11px] font-semibold text-slate-500 truncate">
                        {t(activeOpt.labelBn, activeOpt.labelEn)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-600 tabular-nums">{p.time}</div>
                    <div className="font-mono text-lg font-extrabold text-[#8E0B0B] mt-0.5 tabular-nums">
                      {fmtNum(p.periodNo, lang)}
                    </div>
                  </div>
                </div>
              ))}

              {/* Break Bar */}
              <div className="flex items-center gap-3 py-2 text-xs font-mono font-bold text-slate-500">
                <div className="flex-1 border-t border-dashed border-[#E6DDD8]" />
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#92400E]" />
                  {t('টিফিন বিরতি: ১২:১৫ PM – ১২:৪৫ PM', 'BREAK TIME: 12:15 PM - 12:45 PM')}
                </span>
                <div className="flex-1 border-t border-dashed border-[#E6DDD8]" />
              </div>

              {activeDay.periods.slice(3).map((p) => (
                <div
                  key={p.periodNo}
                  className={`rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 ${CARD_TINTS[p.tint]}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E6DDD8] flex items-center justify-center font-extrabold text-xs text-[#8E0B0B] shrink-0">
                      {getInitials(p.teacherEn)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                        {t(p.subjectBn, p.subjectEn)}
                      </h3>
                      <p className="text-xs font-bold text-slate-600 truncate">{t(p.teacherBn, p.teacherEn)}</p>
                      <p className="text-[11px] font-semibold text-slate-500 truncate">
                        {t(activeOpt.labelBn, activeOpt.labelEn)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-slate-600 tabular-nums">{p.time}</div>
                    <div className="font-mono text-lg font-extrabold text-[#8E0B0B] mt-0.5 tabular-nums">
                      {fmtNum(p.periodNo, lang)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === 'faculty' && (
          <div className="space-y-4">
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E6DDD8] bg-white text-sm font-bold text-[#8E0B0B]"
            >
              {db.teachers.map((tch) => (
                <option key={tch.id} value={tch.id}>
                  {t(tch.nameBn, tch.nameEn)} — {t(tch.subjectBn, tch.subjectEn)}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CLASS_SECTIONS_STRUCTURE.map((row) => (
                <div key={row.cls} className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#8E0B0B]">
                    <Layers className="w-3.5 h-3.5 text-[#92400E]" />
                    <span>{t(row.titleBn, row.titleEn)}</span>
                  </div>
                  <div className="text-base font-extrabold text-slate-900">{t(row.sectionsBn, row.sectionsEn)}</div>
                  <p className="text-xs text-slate-600">{t(row.detailBn, row.detailEn)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === 'exams' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DDD8] rounded-2xl overflow-x-auto">
              <div className="px-5 py-3.5 bg-[#FBF8F6] border-b border-[#E6DDD8] flex items-center gap-2 font-extrabold text-[#8E0B0B] text-sm">
                <BookOpen className="w-4 h-4" />
                <span>{t('পরীক্ষার সময়সূচি', 'Exam Schedule')}</span>
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E6DDD8] text-xs font-bold text-slate-500">
                    <th className="px-4 py-3">{t('তারিখ', 'Date')}</th>
                    <th className="px-4 py-3">{t('বিষয়', 'Subject')}</th>
                    <th className="px-4 py-3">{t('শ্রেণি', 'Class')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08]">
                  {EXAM_SCHEDULE.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-mono font-bold text-[#8E0B0B] tabular-nums">
                        {formatDate(item.date, lang)}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{t(item.subjectBn, item.subjectEn)}</td>
                      <td className="px-4 py-3 text-slate-600">{item.classes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ACADEMIC_CALENDAR.map((c, idx) => (
                <div key={idx} className="bg-white border border-[#E6DDD8] rounded-2xl p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{t(c.monthBn, c.monthEn)}</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-1">{t(c.eventBn, c.eventEn)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
