import React, {useMemo, useState} from 'react';
import {Clock, Plus, UserPlus, X} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {useSchool} from '../lib/store';
import {fmtNum, formatDate, todayIso} from '../lib/utils';

export const VisitorLogsPage: React.FC = () => {
  const {db, lang, t, addVisitor, checkoutVisitor, notify} = useSchool();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('শ্রেণি শিক্ষকের সাথে সাক্ষাৎ');
  const [mobile, setMobile] = useState('');
  const [meetingWith, setMeetingWith] = useState('প্রধান শিক্ষক');
  const [count, setCount] = useState('1');
  const [remarks, setRemarks] = useState('');

  const filtered = useMemo(() => {
    return db.visitors.filter((v) => {
      if (fromDate && v.date < fromDate) return false;
      if (toDate && v.date > toDate) return false;
      return true;
    });
  }, [db.visitors, fromDate, toDate]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) return;
    addVisitor({
      visitorName: name.trim(),
      purpose: purpose.trim(),
      mobile: mobile.trim(),
      meetingWith: meetingWith.trim(),
      visitorCount: Number(count) || 1,
      date: todayIso(),
      checkInTime: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
      remarks: remarks.trim() || undefined,
    });
    setName('');
    setMobile('');
    setRemarks('');
    setShowModal(false);
    notify(t('নতুন ভিজিটর এন্ট্রি যুক্ত হয়েছে।', 'New visitor logged.'), 'success');
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="ভিজিটর লগ (Visitor Logs)"
        titleEn="Visitor Logs"
        subtitleBn="বিদ্যালয়ে আগত অভিভাবক ও অতিথিদের নিরাপদ প্রবেশ ও প্রস্থান নিবন্ধন।"
        subtitleEn="Track, manage, and secure campus visitor check-ins and check-outs."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="bg-white border border-[#E6DDD8] rounded-2xl p-4 space-y-2">
          <div className="text-sm font-extrabold text-[#8E0B0B]">{t('তারিখ অনুযায়ী খুঁজুন (Date Range)', 'Date Range')}</div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((v) => (
            <div key={v.id} className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-[#E6DDD8]">
                <span className="font-mono text-base font-extrabold text-[#8E0B0B]">{v.visitorCode}</span>
                <span className="text-xs font-mono text-slate-500">{formatDate(v.date, lang)}</span>
              </div>

              <div className="text-sm space-y-1 text-slate-600">
                <div>
                  <span className="font-bold text-slate-900">{t('অতিথির নাম:', 'Visitor Name :')}</span> {v.visitorName}
                </div>
                <div>
                  <span className="font-bold text-slate-900">{t('উদ্দেশ্য:', 'Purpose :')}</span> {v.purpose}
                </div>
                <div className="font-mono tabular-nums">
                  <span className="font-sans font-bold text-slate-900">{t('মোবাইল:', 'Mobile No :')}</span> {v.mobile}
                </div>
                <div>
                  <span className="font-bold text-slate-900">{t('সাক্ষাৎ করবেন:', 'Meeting With :')}</span> {v.meetingWith}
                </div>
                <div>
                  <span className="font-bold text-slate-900">{t('সংখ্যা:', 'No. of Visitors :')}</span>{' '}
                  <span className="font-mono tabular-nums">{fmtNum(v.visitorCount, lang)}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {t('প্রবেশ:', 'Check In :')} <span className="font-mono font-bold text-slate-900">{v.checkInTime}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t('প্রস্থান:', 'Check Out :')}</span>
                  {v.checkOutTime ? (
                    <span className="font-mono font-bold text-[#8E0B0B]">{v.checkOutTime}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        checkoutVisitor(v.id);
                        notify(t('চেক-আউট সময় সংরক্ষিত হয়েছে।', 'Visitor checked out.'), 'success');
                      }}
                      className="px-3 py-1 rounded-lg bg-[#FFFBEB] border border-[#E6B94D]/60 hover:bg-[#F5EBD6] text-[#92400E] text-xs font-extrabold cursor-pointer"
                    >
                      {t('Check Out করুন', 'Check Out')}
                    </button>
                  )}
                </div>
                {v.remarks && (
                  <div className="text-xs text-slate-500 pt-1">
                    {t('মন্তব্য:', 'Remarks :')} {v.remarks}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="w-full py-3.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>{t('+ নতুন ভিজিটর যুক্ত করুন (+ Add New Visitor)', '+ Add New Visitor')}</span>
        </button>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E6DDD8] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#8E0B0B] flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <span>{t('নতুন ভিজিটর নিবন্ধন', 'Add New Visitor')}</span>
              </h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-[#FBF8F6] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('অতিথির পূর্ণ নাম *', 'Visitor Full Name *')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm"
            />
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder={t('মোবাইল নম্বর *', 'Mobile Number *')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm font-mono"
            />
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={t('আগমনের উদ্দেশ্য', 'Purpose')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={meetingWith}
                onChange={(e) => setMeetingWith(e.target.value)}
                placeholder={t('কার সাথে সাক্ষাৎ', 'Meeting With')}
                className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm"
              />
              <input
                type="number"
                min={1}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                placeholder={t('সংখ্যা', 'Count')}
                className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm font-mono"
              />
            </div>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={t('সংক্ষিপ্ত মন্তব্য (ঐচ্ছিক)', 'Remarks (optional)')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm cursor-pointer"
            >
              {t('চেক-ইন সম্পন্ন করুন', 'Save Check-In')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
