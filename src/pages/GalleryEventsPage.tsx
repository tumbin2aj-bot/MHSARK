import React, {useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight, Image as ImageIcon, Trash2, X} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SafeImage} from '../components/SchoolCrest';
import {useSchool} from '../lib/store';
import {categoryLabel, fmtNum, formatDate} from '../lib/utils';
import {GalleryItem} from '../types/school';

const EVENT_TINTS = [
  'bg-[#FFFBEB] border-[#E6B94D]/60',
  'bg-[#FDF2F2] border-[#E8CACA]',
  'bg-[#FBF8F6] border-[#E6DDD8]',
  'bg-[#FBF8F6] border-[#E6DDD8]',
];

const CALENDAR_DAYS = [
  {num: '13', bn: 'রবি', en: 'Sun'},
  {num: '14', bn: 'সোম', en: 'Mon'},
  {num: '15', bn: 'মঙ্গল', en: 'Tue'},
  {num: '16', bn: 'বুধ', en: 'Wed'},
  {num: '17', bn: 'বৃহঃ', en: 'Thu'},
  {num: '18', bn: 'শুক্র', en: 'Fri'},
];

const EventGalleryContent: React.FC<{defaultTab: 'events' | 'gallery'}> = ({defaultTab}) => {
  const {db, lang, t, deleteEvent, user, notify} = useSchool();
  const [tab, setTab] = useState<'events' | 'gallery'>(defaultTab);
  const [selectedDay, setSelectedDay] = useState('16');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [secFilter, setSecFilter] = useState<string>('all');
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);

  const filteredEvents = useMemo(
    () => db.events.filter((e) => catFilter === 'all' || e.category === catFilter),
    [db.events, catFilter]
  );

  const filteredGallery = useMemo(
    () => db.gallery.filter((g) => catFilter === 'all' || g.category === catFilter),
    [db.gallery, catFilter]
  );

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="ইভেন্ট ও গ্যালারি (Events & Gallery)"
        titleEn="Events & Gallery"
        subtitleBn="বিদ্যালয়ের অনুষ্ঠান, ক্রীড়া, বিজ্ঞান মেলা ও ক্যাম্পাস গ্যালারি।"
        subtitleEn="Organize, showcase, and cherish school celebrations and campus photos."
      />

      {/* Forest Emerald Calendar Strip */}
      <div className="bg-[#8E0B0B] text-white border-b border-[#6E0707]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <button type="button" onClick={() => setSelectedDay('15')} className="w-8 h-8 rounded-lg border border-white/30 flex items-center justify-center hover:bg-white/15 text-white cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-extrabold">{t('ডিসেম্বর ২০২৬', 'Dec 2026')}</span>
            <button type="button" onClick={() => setSelectedDay('17')} className="w-8 h-8 rounded-lg border border-white/30 flex items-center justify-center hover:bg-white/15 text-white cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-6 gap-2 max-w-xl mx-auto">
            {CALENDAR_DAYS.map((d) => {
              const active = d.num === selectedDay;
              return (
                <button
                  key={d.num}
                  type="button"
                  onClick={() => setSelectedDay(d.num)}
                  className={`py-2 rounded-xl flex flex-col items-center cursor-pointer transition-colors ${
                    active ? 'bg-[#E6B94D] text-[#1A1002]' : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  <span className="font-mono text-sm font-extrabold tabular-nums">{fmtNum(d.num, lang)}</span>
                  <span className="text-[11px] font-bold">{t(d.bn, d.en)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-white border border-[#E6DDD8] rounded-2xl sm:w-72">
            <button
              type="button"
              onClick={() => {
                setTab('events');
                setCatFilter('all');
              }}
              className={`py-2 px-4 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
                tab === 'events' ? 'bg-[#8E0B0B] text-white ' : 'text-slate-600 hover:text-[#8E0B0B]'
              }`}
            >
              {t('ইভেন্ট', 'Events')}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('gallery');
                setCatFilter('all');
              }}
              className={`py-2 px-4 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
                tab === 'gallery' ? 'bg-[#8E0B0B] text-white ' : 'text-slate-600 hover:text-[#8E0B0B]'
              }`}
            >
              {t('গ্যালারি', 'Gallery')}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-96">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-white text-xs sm:text-sm font-bold text-[#8E0B0B]"
            >
              <option value="all">{t('সকল শ্রেণি / বিভাগ', 'All Categories')}</option>
              {tab === 'events' ? (
                <>
                  <option value="national">{categoryLabel('national', lang)}</option>
                  <option value="academic">{categoryLabel('academic', lang)}</option>
                  <option value="sports">{categoryLabel('sports', lang)}</option>
                  <option value="science">{categoryLabel('science', lang)}</option>
                </>
              ) : (
                <>
                  <option value="campus">{categoryLabel('campus', lang)}</option>
                  <option value="academic">{categoryLabel('academic', lang)}</option>
                  <option value="sports">{categoryLabel('sports', lang)}</option>
                  <option value="cultural">{categoryLabel('cultural', lang)}</option>
                </>
              )}
            </select>
            <select
              value={secFilter}
              onChange={(e) => setSecFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-white text-xs sm:text-sm font-bold text-[#8E0B0B]"
            >
              <option value="all">{t('সকল শাখা (ক ও খ)', 'All Sections (A & B)')}</option>
              <option value="ক">{t('শাখা ক (বিজ্ঞান ও বাণিজ্য)', 'Section A')}</option>
              <option value="খ">{t('শাখা খ (মানবিক)', 'Section B')}</option>
            </select>
          </div>
        </div>

        {tab === 'events' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map((ev, idx) => {
              const [, m, d] = ev.date.split('-');
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              return (
                <article
                  key={ev.id}
                  className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-4 ${EVENT_TINTS[idx % EVENT_TINTS.length]}`}
                >
                  <div className="w-14 h-16 rounded-xl bg-white border border-[#E6DDD8] flex flex-col items-center justify-center shrink-0">
                    <span className="font-mono text-lg font-extrabold text-slate-900 leading-none tabular-nums">
                      {fmtNum(d ?? '16', lang)}
                    </span>
                    <span className="text-[11px] font-bold text-[#8E0B0B] mt-1">
                      {monthNames[Number(m) - 1] ?? 'Dec'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-extrabold text-slate-900">{t(ev.titleBn, ev.titleEn)}</h2>
                      {(user?.role === 'admin' || user?.role === 'ict') && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteEvent(ev.id);
                            notify(t('ইভেন্ট মুছে ফেলা হয়েছে।', 'Event deleted.'), 'info');
                          }}
                          className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-bold text-[#8E0B0B]">
                      {t(ev.venueBn, ev.venueEn)} · {ev.time}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {t(ev.descriptionBn, ev.descriptionEn)}
                    </p>
                    <div className="text-[11px] font-semibold text-slate-500 pt-1">
                      {t('তৈরি:', 'Created By :')} {ev.createdBy ?? 'Admin'} · {formatDate(ev.date, lang)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'gallery' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredGallery.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActivePhoto(g)}
                className="text-left bg-white border border-[#E6DDD8] hover:border-[#8E0B0B]/30 rounded-2xl overflow-hidden cursor-pointer group transition-colors"
              >
                <SafeImage
                  src={g.image}
                  alt={t(g.titleBn, g.titleEn)}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="p-4">
                  <div className="text-xs font-bold text-[#8E0B0B]">
                    {categoryLabel(g.category, lang)} · {formatDate(g.date, lang)}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-0.5">{t(g.titleBn, g.titleEn)}</div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{t(g.captionBn, g.captionEn)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="bg-white border border-[#E6DDD8] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E6DDD8] flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#8E0B0B]">
                <ImageIcon className="w-4 h-4" />
                {t(activePhoto.titleBn, activePhoto.titleEn)}
              </span>
              <button type="button" onClick={() => setActivePhoto(null)} className="p-1.5 rounded-lg hover:bg-[#FBF8F6] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <SafeImage src={activePhoto.image} alt={t(activePhoto.titleBn, activePhoto.titleEn)} className="w-full max-h-[60vh] object-cover" />
            <div className="p-4 text-sm text-slate-600">{t(activePhoto.captionBn, activePhoto.captionEn)}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export const EventsPage: React.FC = () => <EventGalleryContent defaultTab="events" />;
export const GalleryPage: React.FC = () => <EventGalleryContent defaultTab="gallery" />;
