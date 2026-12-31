import React, {useState} from 'react';
import {CheckCircle2, Copy, Download, Share, Smartphone, WifiOff, X} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useSchool} from '../lib/store';

export const PWAInstallButton: React.FC<{variant?: 'solid' | 'ghost'}> = ({variant = 'solid'}) => {
  const {isInstallable, isInstalled, isIOS, isInFrame, install} = usePWAInstall();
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
        return;
      }
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      notify(t('অ্যাপের লিংক কপি হয়েছে। Chrome-এ পেস্ট করে খুলুন।', 'App link copied. Open it in Chrome.'), 'success');
    } catch {
      notify(t('লিংক কপি করা যায়নি।', 'Could not copy link.'), 'error');
    }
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
            className="bg-white border border-[#E6DDD8] rounded-xl max-w-md w-full p-6 shadow-2xl text-slate-900 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#8E0B0B] shrink-0" />
                <h3 className="font-editorial text-lg font-bold text-[#8E0B0B]">
                  {t('মোবাইল অ্যাপ ইনস্টল নির্দেশিকা', 'Install Mobile App')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInFrame && (
              <div className="rounded-lg bg-[#FFFBEB] border border-[#E6B94D]/70 p-3 text-xs text-[#78350F] leading-relaxed">
                {t(
                  'আপনি এখন প্রিভিউ ফ্রেমের ভেতরে আছেন। প্রিভিউতে ব্রাউজার সরাসরি ইনস্টল পপআপ দেখায় না—অ্যাপের পাবলিশড লিংকটি সরাসরি Chrome বা Safari ব্রাউজারে খুলে নিচের ধাপ অনুসরণ করুন।',
                  'You are viewing inside a preview frame. Open the published app URL directly in Chrome or Safari to trigger the native install prompt.'
                )}
              </div>
            )}

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>
                  {t('Safari ব্রাউজারের নিচের Share আইকনে ট্যাপ করুন', 'Tap Share in Safari')} (
                  <Share className="w-3.5 h-3.5 inline text-[#8E0B0B]" />)।
                </li>
                <li>{t('"Add to Home Screen" বেছে নিয়ে "Add" চাপুন।', 'Choose "Add to Home Screen" and tap Add.')}</li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>
                  {t(
                    'অ্যাপের সরাসরি লিংকটি Android Chrome বা কম্পিউটারের Chrome/Edge-এ খুলুন।',
                    'Open the direct app URL in Chrome or Edge.'
                  )}
                </li>
                <li>
                  {t(
                    'মেনু (⋮) থেকে "Install App" বা "Add to Home screen" চাপুন।',
                    'Open the browser menu (⋮) and tap "Install App" or "Add to Home screen".'
                  )}
                </li>
              </ol>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#FDF2F2] text-[#8E0B0B] text-xs font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{t('লিংক কপি করুন', 'Copy Link')}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs sm:text-sm font-bold cursor-pointer"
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
