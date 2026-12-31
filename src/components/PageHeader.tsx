import React from 'react';
import {ArrowLeft} from 'lucide-react';
import {useSchool} from '../lib/store';

export const PageHeader: React.FC<{
  titleBn: string;
  titleEn: string;
  subtitleBn?: string;
  subtitleEn?: string;
  backTo?: string;
  rightSlot?: React.ReactNode;
}> = ({titleBn, titleEn, subtitleBn, subtitleEn, backTo = '/', rightSlot}) => {
  const {t, navigate} = useSchool();

  return (
    <section className="bg-[#FBF8F6] border-b border-[#E6DDD8] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate(backTo)}
            aria-label={t('পিছনে যান', 'Back')}
            className="w-10 h-10 rounded-lg bg-white hover:bg-[#8E0B0B]/5 border border-[#E6DDD8] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#8E0B0B]" />
          </button>
          <div className="min-w-0">
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight truncate text-[#8E0B0B]">
              {t(titleBn, titleEn)}
            </h1>
            {(subtitleBn || subtitleEn) && (
              <p className="text-xs sm:text-sm text-[#5B5150] truncate mt-0.5">
                {t(subtitleBn ?? '', subtitleEn ?? '')}
              </p>
            )}
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
};
