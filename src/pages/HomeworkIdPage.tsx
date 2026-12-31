import React, {useState} from 'react';
import {BookOpen, IdCard, Plus, Printer} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SchoolCrest} from '../components/SchoolCrest';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {classLabel, fmtNum, formatDate, sectionLabel, todayIso} from '../lib/utils';

export const HomeworkIdPage: React.FC = () => {
  const {db, lang, t, addHomework, user, notify} = useSchool();
  const [clsFilter, setClsFilter] = useState('all');
  const [hwSubject, setHwSubject] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwClass, setHwClass] = useState<'6' | '7' | '8' | '9' | '10'>('9');
  const [hwSec, setHwSec] = useState<'ক' | 'খ'>('ক');

  const items = db.homework.filter((h) => clsFilter === 'all' || h.classLevel === clsFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwSubject.trim() || !hwTitle.trim()) return;
    addHomework({
      classLevel: hwClass,
      section: hwSec,
      subjectBn: hwSubject.trim(),
      subjectEn: hwSubject.trim(),
      titleBn: hwTitle.trim(),
      titleEn: hwTitle.trim(),
      dueDate: todayIso(),
      teacherBn: user?.nameBn ?? 'শ্রেণি শিক্ষক',
    });
    setHwSubject('');
    setHwTitle('');
    notify(t('হোমওয়ার্ক যুক্ত হয়েছে।', 'Homework assigned.'), 'success');
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="হোমওয়ার্ক ও ডিজিটাল আইডি কার্ড"
        titleEn="Homework & Digital ID Card"
        subtitleBn="শ্রেণি ও শাখাভিত্তিক বাড়ির কাজ এবং প্রিন্টযোগ্য শিক্ষার্থী আইডি কার্ড।"
        subtitleEn="Class-wise homework board and printable Student / Employee ID Card."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Homework Section */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B] flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>{t('দৈনিক হোমওয়ার্ক', 'Daily Homework')}</span>
            </h2>
            <select
              value={clsFilter}
              onChange={(e) => setClsFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E6DDD8] bg-white text-xs font-bold text-[#8E0B0B]"
            >
              <option value="all">{t('সকল শ্রেণি', 'All Classes')}</option>
              {(['6', '7', '8', '9', '10'] as const).map((c) => (
                <option key={c} value={c}>{classLabel(c, lang)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {items.map((h) => (
              <div key={h.id} className="bg-white border border-[#E6DDD8] rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-[#8E0B0B]">
                  <span>
                    {classLabel(h.classLevel, lang)} · {sectionLabel(h.classLevel, h.section, lang)}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">{formatDate(h.dueDate, lang)}</span>
                </div>
                <div className="text-base font-extrabold text-slate-900">{t(h.titleBn, h.titleEn)}</div>
                <div className="text-xs font-semibold text-slate-600">
                  {t(h.subjectBn, h.subjectEn)} · {h.teacherBn}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAdd} className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3">
            <div className="text-sm font-extrabold text-[#8E0B0B]">{t('নতুন হোমওয়ার্ক যোগ করুন', 'Assign Homework')}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select value={hwClass} onChange={(e) => setHwClass(e.target.value as typeof hwClass)} className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold">
                {['6', '7', '8', '9', '10'].map((c) => <option key={c} value={c}>{classLabel(c, lang)}</option>)}
              </select>
              <select value={hwSec} onChange={(e) => setHwSec(e.target.value as 'ক' | 'খ')} className="px-2.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs font-bold">
                <option value="ক">{t('শাখা ক', 'Sec A')}</option>
                <option value="খ">{t('শাখা খ', 'Sec B')}</option>
              </select>
              <input type="text" required value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} placeholder={t('বিষয়', 'Subject')} className="col-span-2 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-xs" />
            </div>
            <div className="flex gap-2">
              <input type="text" required value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder={t('বাড়ির কাজের বিবরণ লিখুন', 'Homework instructions')} className="flex-1 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm" />
              <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs font-bold cursor-pointer">
                <Plus className="w-4 h-4" />
                <span>{t('যুক্ত', 'Add')}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Digital Student ID Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B] flex items-center gap-2">
              <IdCard className="w-5 h-5" />
              <span>{t('ডিজিটাল আইডি কার্ড', 'Digital ID Card')}</span>
            </h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white  text-xs font-bold cursor-pointer no-print"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('প্রিন্ট', 'Print')}</span>
            </button>
          </div>

          <div className="bg-white border-2 border-[#8E0B0B]/30 rounded-2xl overflow-hidden shadow-md print-sheet">
            <div className="bg-[#8E0B0B] text-white  p-4 flex items-center gap-3 border-b-2 border-[#C27803]">
              <SchoolCrest size={42} />
              <div>
                <div className="font-editorial text-lg font-extrabold">{t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}</div>
                <div className="text-[11px] text-[#D6E6DF]">
                  {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)} · EIIN: {SCHOOL_INFO.eiin}
                </div>
              </div>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center justify-between border-b border-[#E6DDD8] pb-3">
                <div>
                  <div className="text-xs font-bold text-[#92400E] uppercase">{t('শিক্ষার্থী পরিচয়পত্র', 'STUDENT IDENTITY CARD')}</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-0.5">{user ? t(user.nameBn, user.nameEn) : 'তানভীর আহমেদ'}</div>
                </div>
                <div className="font-mono text-xs font-extrabold text-[#8E0B0B] bg-[#FDF2F2] border border-[#8E0B0B]/30 px-3 py-1.5 rounded-lg">
                  ADM107301
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{t('শ্রেণি ও শাখা', 'Class & Section')}</span>
                  <span className="font-extrabold text-slate-900">
                    {classLabel(user?.classLevel ?? '10', lang)} · {sectionLabel(user?.classLevel ?? '10', user?.section ?? 'ক', lang)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('রোল নং', 'Roll No')}</span>
                  <span className="font-mono font-extrabold text-[#8E0B0B] tabular-nums">{fmtNum(user?.roll ?? '101', lang)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('অফিস ফোন', 'Emergency Phone')}</span>
                  <span className="font-mono font-extrabold text-slate-900 tabular-nums">{SCHOOL_INFO.phoneDisplay}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('মেয়াদ', 'Valid Thru')}</span>
                  <span className="font-mono font-bold text-slate-900">Dec 2027</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
