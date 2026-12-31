import React, {useState} from 'react';
import {ImageOff} from 'lucide-react';

export const OFFICIAL_SCHOOL_LOGO = '/assets/aistudio/school-logo-official_ca32922a.png';

export const SchoolCrest: React.FC<{className?: string; size?: number}> = ({
  className = '',
  size = 56,
}) => {
  const hasExplicitSize = /\bw-|\bh-/.test(className);
  return (
    <span
      style={hasExplicitSize ? undefined : {width: size, height: size}}
      className={`inline-flex items-center justify-center rounded-full bg-white ring-2 ring-[#E6B94D] shadow-sm overflow-hidden shrink-0 ${className}`}
    >
      <img
        src={OFFICIAL_SCHOOL_LOGO}
        alt="মুছাপুর উচ্চ বিদ্যালয় — মূল লোগো"
        className="w-full h-full object-contain scale-[1.03]"
      />
    </span>
  );
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}> = ({src, alt, className = '', loading = 'lazy'}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FBF8F6] border border-[#E6DDD8] text-[#6B5A55] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 mb-1.5 text-[#8E0B0B]/50" />
        <span className="text-xs px-3 text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
