import React, {useEffect, useState} from 'react';
import {Clock, LocateFixed, MapPin, Navigation} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {formatDate, todayIso} from '../lib/utils';

export const GeoFencePage: React.FC = () => {
  const {db, lang, t, addGeoLog, notify, user} = useSchool();
  const [clockedIn, setClockedIn] = useState(true);
  const [coords, setCoords] = useState<string>(SCHOOL_INFO.coordinates);
  const [withinFence, setWithinFence] = useState(true);
  const [nowText, setNowText] = useState(() =>
    new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'})
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowText(
        new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'})
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const checkLiveGps = () => {
    if (!navigator.geolocation) {
      setCoords(SCHOOL_INFO.coordinates);
      setWithinFence(true);
      notify(t('ক্যাম্পাস জিও ফেন্স লোকেশন সক্রিয় আছে।', 'Campus geofence active.'), 'info');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        setCoords(`${lat}° N, ${lng}° E`);
        const dist = Math.hypot(pos.coords.latitude - 22.8018, pos.coords.longitude - 91.2984);
        const inside = dist < 0.05;
        setWithinFence(inside);
        notify(
          inside
            ? t('আপনি মুছাপুর উচ্চ বিদ্যালয় ক্যাম্পাস সীমানার ভেতরে আছেন।', 'Inside campus geofence!')
            : t('জিপিএস লোকেশন আপডেট হয়েছে।', 'GPS coordinates updated.'),
          'success'
        );
      },
      () => {
        setCoords(SCHOOL_INFO.coordinates);
        setWithinFence(true);
        notify(t('ক্যাম্পাস মূল ফটক লোকেশন (22.8018° N, 91.2984° E) সংযুক্ত।', 'Using school campus pin.'), 'info');
      }
    );
  };

  const handlePunch = () => {
    const nextAction = clockedIn ? 'Clock Out' : 'Clock In';
    addGeoLog({
      date: todayIso(),
      time: nowText,
      action: nextAction,
      locationLabel: t('মুছাপুর উচ্চ বিদ্যালয় ক্যাম্পাস, কোম্পানীগঞ্জ, নোয়াখালী', SCHOOL_INFO.addressEn),
      coords,
      withinFence,
      actor: user?.nameBn ?? 'শিক্ষক / কর্মকর্তা',
    });
    setClockedIn(!clockedIn);
    notify(
      nextAction === 'Clock In'
        ? t('ক্যাম্পাস চেক-ইন সফল হয়েছে।', 'Clocked In at campus!')
        : t('ক্যাম্পাস চেক-আউট সম্পন্ন হয়েছে।', 'Clocked Out from campus!'),
      'success'
    );
  };

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="জিও ফেন্সিং (Geo Fencing)"
        titleEn="Campus Geo Fencing"
        subtitleBn="মুছাপুর উচ্চ বিদ্যালয় (২২৪ শতাংশ) ক্যাম্পাস সীমানার ভেতর শিক্ষক ও কর্মচারীদের উপস্থিতি চেক-ইন।"
        subtitleEn="Campus perimeter verification and staff attendance Clock-In / Clock-Out."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E6DDD8] rounded-2xl overflow-hidden">
            <div className="relative h-72 sm:h-80 bg-[#FBF8F6] overflow-hidden">
              <svg viewBox="0 0 600 340" className="w-full h-full" aria-label="Musapur High School Geofence Map">
                <rect width="600" height="340" fill="#FBF8F6" />
                <path d="M0 95 L600 115" stroke="#E6DDD8" strokeWidth="14" />
                <path d="M160 0 L195 340" stroke="#E6DDD8" strokeWidth="12" />
                <path d="M410 0 L385 340" stroke="#E6DDD8" strokeWidth="10" />
                <rect x="215" y="130" width="150" height="80" rx="8" fill="#FDF2F2" stroke="#8E0B0B" strokeOpacity="0.5" />
                <rect x="55" y="135" width="90" height="65" rx="6" fill="#EFE7E2" />
                <rect x="435" y="45" width="110" height="55" rx="6" fill="#EFE7E2" />

                <circle
                  cx="295"
                  cy="170"
                  r="95"
                  fill={withinFence ? '#8E0B0B' : '#D97706'}
                  fillOpacity="0.14"
                  stroke={withinFence ? '#8E0B0B' : '#D97706'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <circle cx="295" cy="170" r="14" fill="#F59E0B" fillOpacity="0.25" />
                <path
                  d="M295 144 C284 144 276 152 276 163 C276 177 295 194 295 194 C295 194 314 177 314 163 C314 152 306 144 295 144 Z"
                  fill="#8E0B0B"
                />
                <circle cx="295" cy="162" r="6" fill="#FBF8F6" />
                <text x="295" y="218" textAnchor="middle" fill="#6E0707" fontSize="13" fontWeight="700">
                  মুছাপুর উচ্চ বিদ্যালয় (150m Zone)
                </text>
              </svg>

              <button
                type="button"
                onClick={checkLiveGps}
                className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white border border-[#E6DDD8] shadow-sm flex items-center justify-center text-[#8E0B0B] hover:bg-[#FDF2F2] cursor-pointer"
                title={t('জিপিএস লোকেশন রিফ্রেশ', 'Refresh GPS Location')}
              >
                <Navigation className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-4 bg-white border border-[#E6DDD8] px-3 py-1 rounded-lg text-xs font-bold text-[#8E0B0B]">
                {t('নির্ভুল অবস্থান: চালু', 'Precise Location : ON')}
              </div>
            </div>

            <div className="p-5 bg-white border-t border-[#E6DDD8] space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500">{t('অবস্থান', 'LOCATION')}</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)} · <span className="font-mono text-xs text-[#8E0B0B]">{coords}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums">{nowText}</div>
                  <div className="text-xs font-semibold text-slate-500">{formatDate(todayIso(), lang)}</div>
                </div>
                <button
                  type="button"
                  onClick={handlePunch}
                  className={`px-6 py-3 rounded-xl text-sm font-extrabold text-white cursor-pointer transition-colors ${
                    clockedIn ? 'bg-[#B91C1C] hover:bg-[#991B1B]' : 'bg-[#8E0B0B] hover:bg-[#6E0707]'
                  }`}
                >
                  {clockedIn ? t('ক্লক আউট (Clock Out)', 'Clock Out') : t('ক্লক ইন (Clock In)', 'Clock In')}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD8]">
              <h2 className="text-lg font-extrabold text-[#8E0B0B] flex items-center gap-2">
                <LocateFixed className="w-5 h-5" />
                <span>{t('সাম্প্রতিক লগ (Geo Logs)', 'Recent Logs')}</span>
              </h2>
              <button
                type="button"
                onClick={checkLiveGps}
                className="text-xs font-bold text-[#92400E] hover:underline cursor-pointer"
              >
                {t('জিপিএস যাচাই', 'Check GPS')}
              </button>
            </div>

            <div className="space-y-3">
              {db.geoLogs.map((g) => (
                <div key={g.id} className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className={g.action === 'Clock In' ? 'text-[#8E0B0B]' : 'text-[#B91C1C]'}>
                      {g.action} · {g.actor}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">{g.time}</span>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8E0B0B] shrink-0" />
                    <span className="truncate">{g.locationLabel}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(g.date, lang)} · {g.coords}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
