import React, {useMemo, useState} from 'react';
import {Bell, Download, Eye, Mail, Pin, Search, Trash2} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {useSchool} from '../lib/store';
import {categoryLabel, downloadDocumentFile, fmtNum, formatDate} from '../lib/utils';
import {NoticeCategory} from '../types/school';

const CATEGORIES: ('all' | NoticeCategory)[] = [
  'all',
  'admission',
  'exam',
  'academic',
  'holiday',
  'general',
];

export const NoticesPage: React.FC = () => {
  const {db, lang, t, setPreviewDoc, submitContact, user, deleteNotice, notify} = useSchool();
  const [cat, setCat] = useState<'all' | NoticeCategory>('all');
  const [query, setQuery] = useState('');
  const [subPhone, setSubPhone] = useState('');
  const [subName, setSubName] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.notices.filter((n) => {
      if (cat !== 'all' && n.category !== cat) return false;
      if (!q) return true;
      return (
        n.titleBn.toLowerCase().includes(q) ||
        n.titleEn.toLowerCase().includes(q) ||
        n.memoNo.toLowerCase().includes(q) ||
        n.summaryBn.toLowerCase().includes(q)
      );
    });
  }, [db.notices, cat, query]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subPhone.trim()) return;
    submitContact({
      type: 'subscriber',
      name: subName.trim() || t('অভিভাবক', 'Guardian'),
      phone: subPhone.trim(),
      subject: t('নোটিশ সতর্কতা নিবন্ধন', 'Notice Alert Subscription'),
      message: t('এসএমএস ও নোটিশ আপডেটের জন্য আবেদন', 'Requested notice alert updates'),
    });
    setSubName('');
    setSubPhone('');
    notify(t('নোটিশ সতর্কতা তালিকায় যুক্ত হয়েছেন।', 'Subscribed to school notice alerts.'), 'success');
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="নোটিশ বোর্ড (Notice Board)"
        titleEn="Notice Board"
        subtitleBn="বিদ্যালয়ের সর্বশেষ ঘোষণা, পরীক্ষার সময়সূচি, ছুটি ও প্রশাসনিক প্রজ্ঞাপন।"
        subtitleEn="Official circulars, exam announcements, holiday lists, and notices."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="bg-white border border-[#E6DDD8] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E0B0B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('শিরোনাম বা স্মারক নম্বর দিয়ে খুঁজুন...', 'Search notice title or memo number...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = cat === c;
              const label =
                c === 'all' ? t('সকল নোটিশ', 'All Notices') : categoryLabel(c, lang);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#8E0B0B] text-white border-[#8E0B0B]/30 '
                      : 'bg-white border-[#E6DDD8] text-slate-600 hover:border-[#8E0B0B]/30'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            {filtered.length === 0 ? (
              <div className="bg-white border border-[#E6DDD8] rounded-2xl p-8 text-center text-sm text-slate-500">
                {t('কোনো নোটিশ পাওয়া যায়নি।', 'No notices match your filter.')}
              </div>
            ) : (
              filtered.map((n) => (
                <article
                  key={n.id}
                  className="bg-white border border-[#E6DDD8] hover:border-[#8E0B0B]/30 rounded-2xl p-5 space-y-2.5 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#8E0B0B] tabular-nums flex flex-wrap items-center gap-1.5">
                      {n.isPinned && <Pin className="w-3.5 h-3.5 text-[#92400E]" />}
                      <span>{formatDate(n.date, lang)}</span>
                      <span>·</span>
                      <span>{categoryLabel(n.category, lang)}</span>
                      <span>·</span>
                      <span className="font-mono">{n.memoNo}</span>
                      {n.isNew && (
                        <>
                          <span>·</span>
                          <span className="text-[#92400E] font-extrabold">{t('নতুন', 'NEW')}</span>
                        </>
                      )}
                    </div>

                    {(user?.role === 'admin' || user?.role === 'ict') && (
                      <button
                        type="button"
                        onClick={() => {
                          deleteNotice(n.id);
                          notify(t('নোটিশ অপসারণ করা হয়েছে।', 'Notice deleted.'), 'info');
                        }}
                        className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-rose-500/12 cursor-pointer"
                        aria-label={t('মুছুন', 'Delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {t(n.titleBn, n.titleEn)}
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {t(n.summaryBn, n.summaryEn)}
                  </p>

                  <div className="pt-2.5 border-t border-[#E6DDD8] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {t('প্রেরক:', 'Issued By:')} {n.issuedBy}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            title: t(n.titleBn, n.titleEn),
                            subtitle: n.issuedBy,
                            memoNo: n.memoNo,
                            date: n.date,
                            body: t(n.bodyBn, n.bodyEn),
                            filename: n.id,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF2F2] border border-[#8E0B0B]/30 text-[#8E0B0B] text-xs font-extrabold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t('বিস্তারিত / প্রিন্ট', 'Read / Print')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadDocumentFile({
                            title: t(n.titleBn, n.titleEn),
                            subtitle: n.issuedBy,
                            memoNo: n.memoNo,
                            date: n.date,
                            body: t(n.bodyBn, n.bodyEn),
                            filename: n.id,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E6DDD8] bg-white text-slate-600 hover:text-[#8E0B0B] text-xs font-bold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t('ডাউনলোড', 'Download')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#8E0B0B] font-extrabold text-sm">
                <Bell className="w-4 h-4 text-[#92400E]" />
                <span>{t('নোটিশ পরিসংখ্যান', 'Board Summary')}</span>
              </div>
              <div className="text-xs sm:text-sm text-slate-900 tabular-nums">
                {t('মোট প্রকাশিত নোটিশ:', 'Total Circulars:')} <strong>{fmtNum(db.notices.length, lang)}</strong> ·{' '}
                {t('নতুন:', 'New:')} <strong>{fmtNum(db.notices.filter((n) => n.isNew).length, lang)}</strong>
              </div>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-[#8E0B0B] font-extrabold text-sm">
                <Mail className="w-4 h-4 text-[#92400E]" />
                <span>{t('অভিভাবক নোটিশ সতর্কতা', 'Guardian Alert Registry')}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t(
                  'পরীক্ষা, ছুটি ও জরুরি নোটিশ সরাসরি জানতে আপনার মোবাইল নম্বর নিবন্ধন করুন।',
                  'Register your phone number to receive school exam & holiday alerts.'
                )}
              </p>
              <input
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder={t('অভিভাবক / শিক্ষার্থীর নাম', 'Guardian / Student Name')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm outline-none focus:border-[#8E0B0B]/30"
              />
              <input
                type="tel"
                required
                value={subPhone}
                onChange={(e) => setSubPhone(e.target.value)}
                placeholder={t('মোবাইল নম্বর (যেমন 017XXXXXXXX) *', 'Mobile Number *')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] text-sm font-mono outline-none focus:border-[#8E0B0B]/30"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-sm font-extrabold cursor-pointer transition-colors"
              >
                {t('সতর্কতা চালু করুন', 'Subscribe Alerts')}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
};
