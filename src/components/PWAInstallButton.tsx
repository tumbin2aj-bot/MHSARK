import React, {useState} from 'react';
import {CheckCircle2, Download, Share, WifiOff, X} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useSchool} from '../lib/store';

export const PWAInstallButton: React.FC<{variant?: 'solid' | 'ghost'}> = ({variant = 'solid'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {t, notify} = useSchool();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E0B0B] bg-[#FDF2F2] border border-[#F2CACA] px-3 py-1.5 rounded-lg whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5" />
        {t('অ্যাপ ইনস্টলড', 'Installed')}
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        notify(t('বিদ্যালয় অ্যাপ ইনস্টল হয়েছে।', 'School app installed.'), 'success');
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'solid'
            ? 'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E6B94D] hover:bg-[#D4A437] text-[#3A1E00] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4" />
        <span>{t('অ্যাপ ইনস্টল করুন', 'Install App')}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-white border border-[#E6DDD8] rounded-xl max-w-md w-full p-6 shadow-2xl text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 className="font-editorial text-lg font-bold text-[#8E0B0B]">
                {t('মোবাইল অ্যাপ ইনস্টল নির্দেশিকা', 'Install Mobile App')}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>
                  {t('Safari-এর নিচের Share আইকনে ট্যাপ করুন', 'Tap Share in Safari')} (
                  <Share className="w-3.5 h-3.5 inline text-[#8E0B0B]" />)।
                </li>
                <li>{t('"Add to Home Screen" বেছে নিন।', 'Choose "Add to Home Screen".')}</li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>
                  {t(
                    'Chrome/Edge মেনু (⋮) থেকে "Install App" বা "Add to Home screen" চাপুন।',
                    'Open Chrome/Edge menu (⋮) and tap "Install App" or "Add to Home screen".'
                  )}
                </li>
              </ol>
            )}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-sm font-bold cursor-pointer"
              >
                {t('ঠিক আছে', 'Got it')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {t} = useSchool();
  if (isOnline) return null;

  return (
    <div className="bg-[#FEF3C7] border-b border-[#F59E0B]/40 text-[#78350F] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 no-print">
      <WifiOff className="w-4 h-4 shrink-0 text-[#B45309]" />
      <span>{t('অফলাইন মোড চালু — সংরক্ষিত তথ্য দেখতে পারবেন।', 'Offline mode — saved data stays available.')}</span>
    </div>
  );
};
