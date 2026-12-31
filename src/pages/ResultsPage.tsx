import React, {useMemo, useState} from 'react';
import {Award, CheckCircle2, Printer, Search, Trophy} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SchoolCrest} from '../components/SchoolCrest';
import {SSC_ARCHIVE} from '../data/academics';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {classLabel, examLabel, fmtNum, getGrade, groupLabel, sectionLabel, summarizeResult} from '../lib/utils';
import {StudentResult} from '../types/school';

export const ResultsPage: React.FC = () => {
  const {db, lang, t} = useSchool();
  const [tab, setTab] = useState<'lookup' | 'merit' | 'archive'>('lookup');
  const [cls, setCls] = useState('10');
  const [section, setSection] = useState<'all' | 'ক' | 'খ'>('all');
  const [exam, setExam] = useState<StudentResult['examName']>('annual');
  const [rollQuery, setRollQuery] = useState('101');
  const [selected, setSelected] = useState<StudentResult | null>(() => db.results[0] ?? null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = rollQuery.trim().toLowerCase();
    const found = db.results.find(
      (r) =>
        r.classLevel === cls &&
        (section === 'all' || r.section === section) &&
        r.examName === exam &&
        (!q || r.roll.toLowerCase() === q || r.regNo.toLowerCase() === q)
    );
    setSelected(found ?? null);
  };

  const meritList = useMemo(
    () =>
      [...db.results]
        .map((r) => ({r, s: summarizeResult(r)}))
        .sort((a, b) => b.s.gpa - a.s.gpa || b.s.totalMarks - a.s.totalMarks),
    [db.results]
  );

  const activeSummary = selected ? summarizeResult(selected) : null;

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="ফলাফল ও GPA নম্বরপত্র (Results)"
        titleEn="Exam Results & Marksheets"
        subtitleBn="শ্রেণি, শাখা (ক/খ) ও রোল নম্বর দিয়ে ফলাফল দেখুন এবং প্রিন্ট করুন।"
        subtitleEn="Search section-wise student marksheets, merit rankings, and SSC records."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-white border border-[#E6DDD8] rounded-2xl no-print">
          {[
            {id: 'lookup' as const, icon: Search, bn: 'ফলাফল খুঁজুন', en: 'Lookup'},
            {id: 'merit' as const, icon: Trophy, bn: 'মেধা তালিকা', en: 'Merit List'},
            {id: 'archive' as const, icon: Award, bn: 'এসএসসি রেকর্ড', en: 'SSC Archive'},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-[#8E0B0B] text-white ' : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t(item.bn, item.en)}</span>
              </button>
            );
          })}
        </div>

        {tab === 'lookup' && (
          <div className="space-y-5">
            <form onSubmit={handleLookup} className="bg-white border border-[#E6DDD8] rounded-2xl p-4 grid grid-cols-2 lg:grid-cols-5 gap-3 no-print">
              <select value={cls} onChange={(e) => setCls(e.target.value)} className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold">
                {['10', '9', '8', '7', '6'].map((c) => <option key={c} value={c}>{classLabel(c, lang)}</option>)}
              </select>
              <select value={section} onChange={(e) => setSection(e.target.value as 'all' | 'ক' | 'খ')} className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold">
                <option value="all">{t('সকল শাখা', 'All Sections')}</option>
                <option value="ক">{sectionLabel(cls, 'ক', lang)}</option>
                <option value="খ">{sectionLabel(cls, 'খ', lang)}</option>
              </select>
              <select value={exam} onChange={(e) => setExam(e.target.value as StudentResult['examName'])} className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold">
                <option value="annual">{examLabel('annual', lang)}</option>
                <option value="half-yearly">{examLabel('half-yearly', lang)}</option>
                <option value="test">{examLabel('test', lang)}</option>
              </select>
              <input type="text" value={rollQuery} onChange={(e) => setRollQuery(e.target.value)} placeholder="Roll (101/201)" className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono font-bold" />
              <button type="submit" className="col-span-2 lg:col-span-1 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-sm font-extrabold cursor-pointer transition-colors">
                {t('দেখুন', 'Search')}
              </button>
            </form>

            <div className="flex flex-wrap gap-2 text-xs no-print">
              {db.results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setCls(r.classLevel);
                    setSection(r.section);
                    setRollQuery(r.roll);
                    setSelected(r);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#E6DDD8] bg-white hover:border-[#8E0B0B]/30 text-slate-900 font-bold cursor-pointer"
                >
                  {classLabel(r.classLevel, lang)} ({r.section}) · {fmtNum(r.roll, lang)}
                </button>
              ))}
            </div>

            {selected && activeSummary ? (
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-5 print-sheet">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6DDD8]">
                  <div className="flex items-center gap-3">
                    <SchoolCrest size={44} />
                    <div>
                      <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
                        {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {examLabel(selected.examName, lang)} {selected.year} · EIIN {SCHOOL_INFO.eiin} · {SCHOOL_INFO.phoneDisplay}
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white  text-xs font-bold no-print cursor-pointer">
                    <Printer className="w-4 h-4" />
                    <span>{t('প্রিন্ট', 'Print')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-4 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-xs text-slate-500 block">{t('নাম', 'Name')}</span>
                      <span className="font-extrabold text-slate-900">{t(selected.studentNameBn, selected.studentNameEn)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">{t('শ্রেণি ও শাখা', 'Class & Section')}</span>
                      <span className="font-bold text-[#8E0B0B]">{classLabel(selected.classLevel, lang)} · {sectionLabel(selected.classLevel, selected.section, lang)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">{t('রোল ও বিভাগ', 'Roll & Stream')}</span>
                      <span className="font-mono font-bold tabular-nums">{fmtNum(selected.roll, lang)} · {groupLabel(selected.group, lang)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">{t('পিতা / মাতা', 'Parents')}</span>
                      <span className="font-semibold text-slate-900">{selected.fatherNameBn}</span>
                    </div>
                  </div>

                  <div className={`rounded-xl border p-4 ${activeSummary.passed ? 'bg-[#FDF2F2] border-[#8E0B0B]/30 text-[#8E0B0B]' : 'bg-rose-500/12 border-rose-500/30 text-rose-950'}`}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>GPA</span>
                      <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> {activeSummary.passed ? 'PASSED' : 'FAILED'}</span>
                    </div>
                    <div className="font-editorial text-3xl font-extrabold mt-1 tabular-nums">
                      {activeSummary.gpa.toFixed(2)} ({activeSummary.letter})
                    </div>
                    <div className="text-xs font-bold tabular-nums">
                      {fmtNum(activeSummary.totalMarks, lang)} / {fmtNum(activeSummary.maxMarks, lang)}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E6DDD8] rounded-xl">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#FBF8F6] border-b border-[#E6DDD8] text-xs font-extrabold text-[#8E0B0B]">
                        <th className="px-4 py-3">{t('বিষয়', 'Subject')}</th>
                        <th className="px-4 py-3 text-right">{t('লিখিত', 'Written')}</th>
                        <th className="px-4 py-3 text-right">MCQ</th>
                        <th className="px-4 py-3 text-right">{t('মোট', 'Total')}</th>
                        <th className="px-4 py-3 text-center">{t('গ্রেড', 'Grade')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.08]">
                      {selected.subjects.map((sub, i) => {
                        const g = getGrade(sub.total);
                        return (
                          <tr key={i}>
                            <td className="px-4 py-2.5 font-bold text-slate-900">{t(sub.nameBn, sub.nameEn)}</td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">{fmtNum(sub.written, lang)}</td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">{fmtNum(sub.mcq, lang)}</td>
                            <td className="px-4 py-2.5 text-right font-mono font-extrabold text-[#8E0B0B] tabular-nums">{fmtNum(sub.total, lang)}</td>
                            <td className="px-4 py-2.5 text-center font-mono font-extrabold">{g.letter}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 bg-white border border-[#E6DDD8] rounded-2xl text-sm text-slate-500">
                {t('কোনো ফলাফল পাওয়া যায়নি। উপরের নমুনা রোল থেকে বেছে দেখুন।', 'No matching result found.')}
              </div>
            )}
          </div>
        )}

        {tab === 'merit' && (
          <div className="bg-white border border-[#E6DDD8] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FBF8F6] border-b border-[#E6DDD8] text-xs font-extrabold text-[#8E0B0B]">
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">{t('নাম', 'Student')}</th>
                  <th className="px-4 py-3">{t('শ্রেণি ও শাখা', 'Class & Sec')}</th>
                  <th className="px-4 py-3 text-right">{t('মোট', 'Total')}</th>
                  <th className="px-4 py-3 text-right">GPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08]">
                {meritList.map(({r, s}, i) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono font-bold tabular-nums">{fmtNum(i + 1, lang)}</td>
                    <td className="px-4 py-3 font-extrabold">{t(r.studentNameBn, r.studentNameEn)}</td>
                    <td className="px-4 py-3">{classLabel(r.classLevel, lang)} ({r.section})</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{fmtNum(s.totalMarks, lang)}</td>
                    <td className="px-4 py-3 text-right font-mono font-extrabold text-[#8E0B0B] tabular-nums">{s.gpa.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'archive' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SSC_ARCHIVE.map((a) => (
              <div key={a.year} className="bg-white border border-[#E6DDD8] rounded-2xl p-5">
                <div className="font-mono text-xs font-bold text-[#92400E]">SSC {a.year}</div>
                <div className="font-editorial text-3xl font-extrabold text-[#8E0B0B] tabular-nums mt-1">{a.passRate}</div>
                <div className="text-xs font-bold text-slate-600 mt-1 tabular-nums">GPA-5: {fmtNum(a.gpa5, lang)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
