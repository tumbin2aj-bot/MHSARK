import React from 'react';
import {ArrowRight, Award, BookOpen, Building2, Compass, MapPin, Phone, ShieldCheck, Users} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SafeImage} from '../components/SchoolCrest';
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
        titleBn="আমাদের সম্পর্কে"
        titleEn="About Musapur High School"
        subtitleBn="প্রতিষ্ঠিত ১৯৭২ · ইতিহাস, লক্ষ্য, দৃষ্টিভঙ্গি ও প্রাতিষ্ঠানিক তথ্য।"
        subtitleEn="Founded 1972 · History, mission, vision, and official school profile."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Campus Hero Card */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 items-stretch">
          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E6DDD8] min-h-[240px]">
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
                href={`tel:${SCHOOL_INFO.phoneDisplay}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-bold tabular-nums transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{SCHOOL_INFO.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/people')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#8E0B0B]/30 bg-[#FDF2F2] hover:bg-[#FEE2E2]/80 text-[#8E0B0B] text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Building2 className="w-4 h-4" />
                <span>{t('শিক্ষকমণ্ডলী ও কমিটি দেখুন', 'View Faculty & Committee')}</span>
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

        {/* Institutional Profile Table */}
        <section className="bg-white border border-[#E6DDD8] rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8E0B0B]" />
            <h2 className="font-editorial text-xl font-extrabold text-[#8E0B0B]">
              {t('প্রাতিষ্ঠানিক প্রোফাইল (Official Facts)', 'Official Institutional Profile')}
            </h2>
          </div>
          <div className="divide-y divide-[#E6DDD8]/70 border border-[#E6DDD8] rounded-xl overflow-hidden">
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

        {/* Quick Links to Related Dedicated Pages */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('/people')}
            className="text-left bg-white hover:bg-[#FDF2F2] border border-[#E6DDD8] hover:border-[#8E0B0B]/35 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
          >
            <Users className="w-5 h-5 text-[#8E0B0B]" />
            <div className="text-base font-extrabold text-slate-900 flex items-center justify-between gap-2">
              <span>{t('শিক্ষক ও কর্মচারী', 'Faculty & Staff')}</span>
              <ArrowRight className="w-4 h-4 text-[#8E0B0B]" />
            </div>
            <p className="text-xs text-slate-600 tabular-nums">
              {t(`মোট ${fmtNum(db.teachers.length, lang)} জন শিক্ষক ও কর্মচারী`, `${db.teachers.length} faculty & staff members`)}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/people')}
            className="text-left bg-white hover:bg-[#FFFBEB] border border-[#E6DDD8] hover:border-[#E6B94D]/70 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-5 h-5 text-[#92400E]" />
            <div className="text-base font-extrabold text-slate-900 flex items-center justify-between gap-2">
              <span>{t('পরিচালনা পর্ষদ', 'Managing Committee')}</span>
              <ArrowRight className="w-4 h-4 text-[#92400E]" />
            </div>
            <p className="text-xs text-slate-600 tabular-nums">
              {t(`মোট ${fmtNum(db.committee.length, lang)} জন কমিটি সদস্য`, `${db.committee.length} committee members`)}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="text-left bg-white hover:bg-[#FDF2F2] border border-[#E6DDD8] hover:border-[#8E0B0B]/35 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
          >
            <MapPin className="w-5 h-5 text-[#8E0B0B]" />
            <div className="text-base font-extrabold text-slate-900 flex items-center justify-between gap-2">
              <span>{t('যোগাযোগ ও ঠিকানা', 'Contact & Location')}</span>
              <ArrowRight className="w-4 h-4 text-[#8E0B0B]" />
            </div>
            <p className="text-xs text-slate-600">
              {t(SCHOOL_INFO.addressBn, SCHOOL_INFO.addressEn)}
            </p>
          </button>
        </section>
      </div>
    </div>
  );
};
