import React, {useState} from 'react';
import {CheckCircle2, CheckSquare, Plus, RotateCcw, XCircle} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {useSchool} from '../lib/store';
import {fmtNum} from '../lib/utils';

type Option = 'A' | 'B' | 'C' | 'D';

export const McqCheckerPage: React.FC = () => {
  const {db, lang, t, addMcqExam, notify} = useSchool();
  const [selectedExamId, setSelectedExamId] = useState(db.mcqExams[0]?.id ?? '');
  const activeExam = db.mcqExams.find((e) => e.id === selectedExamId) ?? db.mcqExams[0];
  const [answers, setAnswers] = useState<Record<number, Option>>({});
  const [evaluated, setEvaluated] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newKeyText, setNewKeyText] = useState('A B C D A B C D A B');

  const createKey = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = newKeyText.toUpperCase().replace(/[^ABCD]/g, '').split('') as Option[];
    if (!newTitle.trim() || parsed.length < 3) return;
    const created = addMcqExam({
      titleBn: newTitle.trim(),
      titleEn: newTitle.trim(),
      subjectBn: 'সাধারণ',
      classLevel: '10',
      answerKey: parsed,
    });
    setSelectedExamId(created.id);
    setAnswers({});
    setEvaluated(false);
    setShowCreator(false);
    setNewTitle('');
    notify(t('নতুন উত্তরপত্র সংরক্ষিত।', 'Answer key saved.'), 'success');
  };

  const totalQ = activeExam?.answerKey.length ?? 0;
  let correctCount = 0;
  activeExam?.answerKey.forEach((k, i) => {
    if (answers[i] === k) correctCount += 1;
  });

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="MCQ ও OMR মূল্যায়ন"
        titleEn="MCQ & OMR Prep"
        subtitleBn="ডিজিটাল OMR বাবল চিহ্নিত করুন এবং তাৎক্ষণিক স্কোর দেখুন।"
        subtitleEn="Interactive OMR bubble scoring and practice exams."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6DDD8] rounded-2xl p-4">
          <select
            value={activeExam?.id ?? ''}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              setAnswers({});
              setEvaluated(false);
            }}
            className="flex-1 min-w-[220px] px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-bold text-[#8E0B0B]"
          >
            {db.mcqExams.map((ex) => (
              <option key={ex.id} value={ex.id}>{t(ex.titleBn, ex.titleEn)}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowCreator((s) => !s)} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#FDF2F2] border border-[#8E0B0B]/30 text-xs font-bold text-[#8E0B0B] cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>{t('নতুন সেট', 'New Set')}</span>
            </button>
            <button type="button" onClick={() => {setAnswers({}); setEvaluated(false);}} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-[#E6DDD8] text-xs font-bold text-slate-600 cursor-pointer">
              <RotateCcw className="w-4 h-4" />
              <span>{t('রিসেট', 'Reset')}</span>
            </button>
          </div>
        </div>

        {showCreator && (
          <form onSubmit={createKey} className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3">
            <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t('পরীক্ষার নাম', 'Title')} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
            <input type="text" required value={newKeyText} onChange={(e) => setNewKeyText(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] font-mono text-sm uppercase" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#E6B94D] text-[#1A1002] text-xs font-bold cursor-pointer">{t('সংরক্ষণ', 'Save')}</button>
          </form>
        )}

        {activeExam && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-[#8E0B0B]">
                <CheckSquare className="w-5 h-5" />
                <span>{t('OMR বাবল উত্তরপত্র', 'OMR Bubble Grid')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeExam.answerKey.map((correctOpt, idx) => {
                  const chosen = answers[idx];
                  const ok = evaluated && chosen === correctOpt;
                  const bad = evaluated && chosen && chosen !== correctOpt;
                  return (
                    <div key={idx} className={`flex items-center justify-between px-3.5 py-2 rounded-xl border ${ok ? 'bg-[#FDF2F2] border-[#8E0B0B]/30' : bad ? 'bg-rose-500/12 border-rose-500/30' : 'bg-[#FBF8F6] border-[#E6DDD8]'}`}>
                      <span className="font-mono text-xs font-bold tabular-nums">{fmtNum(idx + 1, lang)}.</span>
                      <div className="flex gap-1.5">
                        {(['A', 'B', 'C', 'D'] as Option[]).map((o) => (
                          <button
                            key={o}
                            type="button"
                            onClick={() => {setAnswers((p) => ({...p, [idx]: o})); setEvaluated(false);}}
                            className={`w-8 h-8 rounded-full font-mono text-xs font-extrabold border cursor-pointer ${chosen === o ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 ' : 'bg-white border-[#E6DDD8] text-slate-900'}`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                      <span className="w-8 text-right text-xs font-mono">
                        {evaluated && (ok ? <CheckCircle2 className="w-4 h-4 text-[#8E0B0B] inline" /> : <span className="text-[#B91C1C]"><XCircle className="w-3.5 h-3.5 inline" /> {correctOpt}</span>)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <button type="button" onClick={() => setEvaluated(true)} className="w-full py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm cursor-pointer transition-colors">
                {t('যাচাই ও স্কোর দেখুন', 'Evaluate & Score')}
              </button>
            </div>

            <div className="lg:col-span-4 bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-2xl p-6 h-fit">
              <div className="text-xs font-bold text-[#8E0B0B] uppercase">{t('স্কোর', 'Score')}</div>
              <div className="font-editorial text-4xl font-extrabold text-[#8E0B0B] mt-2 tabular-nums">
                {evaluated ? `${fmtNum(correctCount, lang)} / ${fmtNum(totalQ, lang)}` : '—'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
