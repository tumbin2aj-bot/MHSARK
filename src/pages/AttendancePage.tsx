import React, {useMemo, useState} from 'react';
import {Bell, Check, Phone, Smartphone, SmartphoneNfc, X} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {classLabel, fmtNum, getInitials, sectionLabel, todayIso} from '../lib/utils';

export const AttendancePage: React.FC = () => {
  const {db, lang, t, saveAttendance, notify, user} = useSchool();
  const [mode, setMode] = useState<'day' | 'subject'>('day');
  const [cls, setCls] = useState<'6' | '7' | '8' | '9' | '10'>('10');
  const [sec, setSec] = useState<'ক' | 'খ'>('ক');
  const [subject, setSubject] = useState('সাধারণ গণিত');
  const [date, setDate] = useState(todayIso());

  const hasTwoSections = cls === '8' || cls === '9' || cls === '10';
  const effectiveSec: 'ক' | 'খ' = hasTwoSections ? sec : 'ক';

  const students = useMemo(
    () => db.roster.filter((s) => s.classLevel === cls && s.section === effectiveSec),
    [db.roster, cls, effectiveSec]
  );

  const existingRecord = db.attendance.find(
    (a) => a.date === date && a.classLevel === cls && a.section === effectiveSec
  );

  const [statusMap, setStatusMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    db.roster.forEach((s) => {
      init[s.roll] = existingRecord ? existingRecord.presentRolls.includes(s.roll) : s.isAppUser;
    });
    return init;
  });

  const setStudentPresent = (roll: string, present: boolean) => {
    setStatusMap((prev) => ({...prev, [roll]: present}));
  };

  const handleSave = () => {
    const presentRolls: string[] = [];
    const absentRolls: string[] = [];
    students.forEach((s) => {
      const isPresent = statusMap[s.roll] ?? true;
      if (isPresent) presentRolls.push(s.roll);
      else absentRolls.push(s.roll);
    });
    saveAttendance({
      date,
      classLevel: cls,
      section: effectiveSec,
      mode,
      subjectName: mode === 'subject' ? subject : undefined,
      presentRolls,
      absentRolls,
      markedBy: user?.nameBn ?? 'শ্রেণি শিক্ষক',
    });
    notify(
      t(
        `${classLabel(cls, lang)} (${effectiveSec}) উপস্থিতি সংরক্ষিত — উপস্থিত ${fmtNum(presentRolls.length, lang)} জন`,
        `Attendance saved for Class ${cls} (${effectiveSec})`
      ),
      'success'
    );
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="উপস্থিতি গ্রহণ (Mark Attendance)"
        titleEn="Mark Attendance"
        subtitleBn="দিনভিত্তিক ও বিষয়ভিত্তিক উপস্থিতি গ্রহণ, রোল ও ভর্তি নম্বরসহ তাৎক্ষণিক সংরক্ষণ।"
        subtitleEn="Day-wise and subject-wise student attendance by class and section."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5">
        <div className="text-lg font-extrabold text-slate-900">
          {t('উপস্থিতি নিন', 'Mark Attendance')}
        </div>

        {/* Segmented Control */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-white border border-[#E6DDD8] rounded-2xl">
          <button
            type="button"
            onClick={() => setMode('day')}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
              mode === 'day'
                ? 'bg-[#8E0B0B] text-white '
                : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
            }`}
          >
            {t('দিনভিত্তিক (Day Wise)', 'Day Wise')}
          </button>
          <button
            type="button"
            onClick={() => setMode('subject')}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
              mode === 'subject'
                ? 'bg-[#8E0B0B] text-white '
                : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
            }`}
          >
            {t('বিষয়ভিত্তিক (Subject Wise)', 'Subject Wise')}
          </button>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-[#E6DDD8] rounded-2xl p-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">{t('শ্রেণি নির্বাচন *', 'Select Class *')}</label>
            <select
              value={cls}
              onChange={(e) => setCls(e.target.value as typeof cls)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold text-[#8E0B0B]"
            >
              {(['10', '9', '8', '7', '6'] as const).map((c) => (
                <option key={c} value={c}>{classLabel(c, lang)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">{t('শাখা নির্বাচন *', 'Select Section *')}</label>
            <select
              value={effectiveSec}
              disabled={!hasTwoSections}
              onChange={(e) => setSec(e.target.value as 'ক' | 'খ')}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold text-[#8E0B0B] disabled:opacity-60"
            >
              <option value="ক">{sectionLabel(cls, 'ক', lang)}</option>
              {hasTwoSections && <option value="খ">{sectionLabel(cls, 'খ', lang)}</option>}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">
              {mode === 'subject' ? t('বিষয়', 'Subject') : t('তারিখ', 'Date')}
            </label>
            {mode === 'subject' ? (
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold"
              >
                <option>বাংলা</option>
                <option>ইংরেজি</option>
                <option>সাধারণ গণিত</option>
                <option>বিজ্ঞান / পদার্থবিজ্ঞান</option>
                <option>হিসাববিজ্ঞান</option>
                <option>ইতিহাস ও পৌরনীতি</option>
              </select>
            ) : (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono"
              />
            )}
          </div>
        </div>

        {/* Clean Unboxed Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 px-1">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-[#9F1239]">
              <SmartphoneNfc className="w-3.5 h-3.5" />
              {t('অফলাইন অভিভাবক (Non App)', 'Non App users')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#8E0B0B]">
              <Smartphone className="w-3.5 h-3.5" />
              {t('অ্যাপ ব্যবহারকারী (App users)', 'App users')}
            </span>
          </div>
          <span className="font-mono text-[#8E0B0B] tabular-nums">
            {t(`মোট শিক্ষার্থী: ${fmtNum(students.length, lang)} জন`, `Total: ${students.length}`)}
          </span>
        </div>

        {/* Student Roster Cards */}
        <div className="space-y-3">
          {students.map((st) => {
            const isPresent = statusMap[st.roll] ?? true;
            return (
              <div
                key={st.id}
                className="bg-white border border-[#E6DDD8] rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] text-[#8E0B0B] flex items-center justify-center font-extrabold text-sm shrink-0">
                    {getInitials(st.nameEn)}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-sm sm:text-base font-extrabold truncate ${st.isAppUser ? 'text-[#8E0B0B]' : 'text-[#9F1239]'}`}>
                      {t(st.nameBn, st.nameEn)}
                    </div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums">
                      {t('রোল নং:', 'Roll No :')} {fmtNum(st.roll, lang)} · {t('ভর্তি নং:', 'Adm :')} {st.admissionNo}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${SCHOOL_INFO.phoneDisplay}`}
                    aria-label="Call Guardian"
                    className="w-9 h-9 rounded-full border border-[#E6DDD8] flex items-center justify-center text-slate-600 hover:bg-[#FBF8F6]"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                  {!isPresent && (
                    <button
                      type="button"
                      onClick={() =>
                        notify(t(`${st.nameBn}-এর অভিভাবকের জন্য অনুপস্থিত বার্তা প্রস্তুত।`, `Absence alert ready for ${st.nameEn}`), 'info')
                      }
                      aria-label="Notify"
                      className="w-9 h-9 rounded-full border border-[#E6DDD8] flex items-center justify-center text-[#92400E] hover:bg-[#FFFBEB] cursor-pointer"
                    >
                      <Bell className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStudentPresent(st.roll, true)}
                    aria-label="Present"
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      isPresent
                        ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 '
                        : 'bg-white border-[#E6DDD8] text-slate-500 hover:border-[#8E0B0B]/30'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentPresent(st.roll, false)}
                    aria-label="Absent"
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      !isPresent
                        ? 'bg-[#B91C1C] border-[#B91C1C] text-slate-900'
                        : 'bg-white border-[#E6DDD8] text-slate-500 hover:border-[#B91C1C]'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm sm:text-base cursor-pointer transition-colors"
        >
          {t('উপস্থিতি সংরক্ষণ করুন', 'Save Attendance')}
        </button>
      </div>
    </div>
  );
};
