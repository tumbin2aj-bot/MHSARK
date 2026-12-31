import React from 'react';
import {Award, BookOpen, Building2, CheckCircle2, Compass, Layers, MapPin, Phone, ShieldCheck} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SafeImage} from '../components/SchoolCrest';
import {CLASS_SECTIONS_STRUCTURE} from '../data/academics';
import {SCHOOL_IMAGES, SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {fmtNum} from '../lib/utils';

export const AboutPage: React.FC = () => {
  const {db, lang, t, navigate} = useSchool();

  const facts = [
    {bn: 'প্রতিষ্ঠানের নাম', en: 'Institution Name', val: t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)},
    {bn: 'EIIN নম্বর', en: 'EIIN Code', val: SCHOOL_INFO.eiin, mono: true},
    {bn: 'MPO কোড', en: 'MPO Code', val: SCHOOL_INFO.mpo, mono: true},
    {bn: 'শিক্ষা বোর্ড', en: 'Education Board', val: t(SCHOOL_INFO.boardBn, SCHOOL_INFO.boardEn)},
    {bn: 'প্রতিষ্ঠার তারিখ', en: 'Date of Establishment', val: t(SCHOOL_INFO.foundedDateBn, SCHOOL_INFO.foundedDateEn)},
    {bn: 'প্রথম স্বীকৃতি', en: 'First Recognition', val: t(SCHOOL_INFO.recognitionDateBn, SCHOOL_INFO.recognitionDateEn)},
    {bn: 'মোট জমির পরিমাণ', en: 'Total Land Area', val: t(SCHOOL_INFO.totalLandBn, SCHOOL_INFO.totalLandEn)},
    {bn: 'বিভাগসমূহ', en: 'Academic Groups', val: t(SCHOOL_INFO.groupsBn, SCHOOL_INFO.groupsEn)},
    {bn: 'অফিশিয়াল মোবাইল', en: 'Official Phone', val: SCHOOL_INFO.phoneDisplay, mono: true},
    {bn: 'ইমেইল ও ঠিকানা', en: 'Email & Location', val: `${SCHOOL_INFO.email} · ${t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}`},
  ];

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="আমাদের সম্পর্কে (About School)"
        titleEn="About Musapur High School"
        subtitleBn="প্রতিষ্ঠিত ১৯৭২ · ঐতিহ্যবাহী মাধ্যমিক বিদ্যাপীঠ · মুছাপুর, কোম্পানীগঞ্জ, নোয়াখালী।"
        subtitleEn="Founded 1972 · Secondary School under Cumilla Education Board."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Campus Hero Card */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 items-stretch">
          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E6DDD8] min-h-[260px]">
            <SafeImage
              src={SCHOOL_IMAGES.heroCampus}
              alt={t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-3.5">
            <div className="text-xs font-mono font-semibold text-[#8E0B0B] tabular-nums">
              EIIN {SCHOOL_INFO.eiin} · MPO {SCHOOL_INFO.mpo} · {t('প্রতিষ্ঠিত ১৯৭২', 'ESTD. 1972')}
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-extrabold text-[#8E0B0B]">
              {t(SCHOOL_INFO.nameBn, SCHOOL_INFO.nameEn)}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                '১৯৭২ সালের ১ জানুয়ারি নোয়াখালী জেলার কোম্পানীগঞ্জ উপজেলার মুছাপুরে স্থানীয় শিক্ষানুরাগীদের উদ্যোগে মুছাপুর উচ্চ বিদ্যালয় প্রতিষ্ঠিত হয়। ১৯৮৬ সালে মাধ্যমিক স্তরের স্বীকৃতি লাভের পর থেকে প্রতিষ্ঠানটি বিজ্ঞান, ব্যবসায় শিক্ষা ও মানবিক বিভাগে মানসম্মত শিক্ষা প্রদান করে আসছে।',
                'Established on 1 January 1972 in Musapur, Companiganj, Noakhali, Musapur High School gained secondary recognition in 1986 and offers Science, Business Studies, and Humanities under the Cumilla Education Board.'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="tel:01746041157"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-bold tabular-nums transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{SCHOOL_INFO.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/people')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#8E0B0B]/30 bg-[#FDF2F2] hover:bg-[#D7EAE2] text-[#8E0B0B] text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>{t('শিক্ষকমণ্ডলী দেখুন', 'View Faculty')}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#8E0B0B] font-extrabold text-base">
              <Compass className="w-5 h-5 text-[#8E0B0B]" />
              <span>{t('আমাদের লক্ষ্য (Mission)', 'Our Mission')}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'গ্রামীণ ও উপকূলীয় অঞ্চলের প্রতিটি শিক্ষার্থীর জন্য নৈতিকতা, বিজ্ঞানমনস্কতা ও প্রযুক্তি-নির্ভর আধুনিক মাধ্যমিক শিক্ষা নিশ্চিত করা।',
                'To ensure ethical, scientific, and technology-enabled secondary education for every learner in our coastal community.'
              )}
            </p>
          </div>
          <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-base">
              <Award className="w-5 h-5 text-[#92400E]" />
              <span>{t('আমাদের দৃষ্টিভঙ্গি (Vision)', 'Our Vision')}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(
                'সৎ, দক্ষ ও দেশপ্রেমিক নাগরিক গড়ে তোলা এবং নোয়াখালী জেলার অন্যতম আদর্শ ডিজিটাল বিদ্যাপীঠ হিসেবে অগ্রণী ভূমিকা পালন করা।',
                'To nurture honest, capable citizens and lead as an exemplary digital secondary school in Noakhali.'
              )}
            </p>
          </div>
        </section>

        {/* Class & Section Structure */}
        <section className="bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E6DDD8]">
            <Layers className="w-5 h-5 text-[#92400E]" />
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
              {t('শ্রেণি ও শাখা কাঠামো (Class & Section Format)', 'Class & Section Structure')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CLASS_SECTIONS_STRUCTURE.map((item) => {
              const highlight = item.cls === '8' || item.cls === '9' || item.cls === '10';
              return (
                <div
                  key={item.cls}
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    highlight ? 'bg-[#FFFBEB] border-[#E6B94D]/60' : 'bg-[#FBF8F6] border-[#E6DDD8]'
                  }`}
                >
                  <div className="text-base font-extrabold text-[#8E0B0B]">
                    {t(item.titleBn, item.titleEn)}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {t(item.sectionsBn, item.sectionsEn)}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t(item.detailBn, item.detailEn)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Institutional Profile Table */}
        <section className="bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8E0B0B]" />
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
              {t('প্রাতিষ্ঠানিক প্রোফাইল (Official Facts)', 'Official Institutional Profile')}
            </h2>
          </div>
          <div className="divide-y divide-white/[0.08] border border-[#E6DDD8] rounded-xl overflow-hidden">
            {facts.map((f, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 px-4 py-3 text-sm bg-white even:bg-[#FBF8F6]"
              >
                <div className="sm:col-span-4 font-bold text-slate-600">{t(f.bn, f.en)}</div>
                <div
                  className={`sm:col-span-8 font-extrabold text-slate-900 ${
                    f.mono ? 'font-mono tabular-nums text-[#8E0B0B]' : ''
                  }`}
                >
                  {f.val}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Managing Committee Overview */}
        <section className="bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#E6DDD8]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#92400E]" />
              <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
                {t('বিদ্যালয় পরিচালনা পর্ষদ (Managing Committee)', 'Managing Committee')}
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {t('মোট সদস্য:', 'Members:')} {fmtNum(db.committee.length, lang)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {db.committee.map((m) => (
              <div
                key={m.id}
                className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#8E0B0B] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{t(m.nameBn, m.nameEn)}</div>
                  <div className="text-xs font-bold text-[#8E0B0B] mt-0.5">{t(m.positionBn, m.positionEn)}</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">{m.term}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
            <MapPin className="w-4 h-4 text-[#8E0B0B]" />
            <span>{t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)} · {SCHOOL_INFO.coordinates}</span>
          </div>
        </section>
      </div>
    </div>
  );
};
