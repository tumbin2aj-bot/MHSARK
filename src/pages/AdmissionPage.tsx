import React, {useEffect, useState} from 'react';
import {CheckCircle2, FileCheck2, Phone, Printer, Search, UserPlus} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {ADMISSION_SEATS} from '../data/academics';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {classLabel, fmtNum, formatDate, groupLabel, sectionLabel} from '../lib/utils';
import {AdmissionApplication} from '../types/school';

export const AdmissionPage: React.FC = () => {
  const {db, lang, t, route, submitAdmission, setPreviewDoc, notify} = useSchool();
  const [tab, setTab] = useState<'apply' | 'track' | 'seats'>(() => {
    const tParam = new URLSearchParams(route.split('?')[1] || '').get('tab');
    return tParam === 'track' || tParam === 'seats' ? tParam : 'apply';
  });

  useEffect(() => {
    const tParam = new URLSearchParams(route.split('?')[1] || '').get('tab');
    if (tParam === 'apply' || tParam === 'track' || tParam === 'seats') {
      setTab(tParam);
    }
  }, [route]);

  const [studentNameBn, setStudentNameBn] = useState('');
  const [studentNameEn, setStudentNameEn] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [dob, setDob] = useState('');
  const [birthRegNo, setBirthRegNo] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [religion, setReligion] = useState('ইসলাম');
  const [applyingClass, setApplyingClass] = useState<'6' | '7' | '8' | '9'>('6');
  const [preferredSection, setPreferredSection] = useState<'ক' | 'খ'>('ক');
  const [group, setGroup] = useState<'science' | 'business' | 'humanities'>('science');
  const [previousSchool, setPreviousSchool] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [address, setAddress] = useState('');

  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);
  const [trackInput, setTrackInput] = useState('MHS-2026-1042');

  const handleGroupChange = (nextGroup: 'science' | 'business' | 'humanities') => {
    setGroup(nextGroup);
    setPreferredSection(nextGroup === 'humanities' ? 'খ' : 'ক');
  };

  const handleClassChange = (cls: '6' | '7' | '8' | '9') => {
    setApplyingClass(cls);
    if (cls === '9') setPreferredSection(group === 'humanities' ? 'খ' : 'ক');
    else if (cls !== '8') setPreferredSection('ক');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNameBn.trim() || !fatherName.trim() || !guardianPhone.trim()) return;
    const resolvedSection =
      applyingClass === '9' ? (group === 'humanities' ? 'খ' : 'ক') : applyingClass === '8' ? preferredSection : undefined;

    const created = submitAdmission({
      studentNameBn: studentNameBn.trim(),
      studentNameEn: studentNameEn.trim() || studentNameBn.trim(),
      fatherName: fatherName.trim(),
      motherName: motherName.trim() || '—',
      dob: dob || '2014-01-01',
      birthRegNo: birthRegNo.trim() || '—',
      gender,
      religion,
      applyingClass,
      preferredSection: resolvedSection,
      group: applyingClass === '9' ? group : undefined,
      previousSchool: previousSchool.trim() || '—',
      guardianPhone: guardianPhone.trim(),
      address: address.trim() || 'মুছাপুর, কোম্পানীগঞ্জ, নোয়াখালী',
    });

    setSubmittedApp(created);
    setTrackInput(created.trackingId);
    notify(t(`আবেদন জমা হয়েছে! ট্র্যাকিং আইডি: ${created.trackingId}`, `Submitted: ${created.trackingId}`), 'success');
  };

  const openSlip = (app: AdmissionApplication) => {
    const secLine = app.preferredSection ? `\nশাখা: ${sectionLabel(app.applyingClass, app.preferredSection, lang)}` : '';
    const grpLine = app.group ? `\nবিভাগ: ${groupLabel(app.group, lang)}` : '';
    setPreviewDoc({
      title: t('ভর্তি আবেদন স্লিপ', 'Admission Slip'),
      memoNo: app.trackingId,
      date: app.submittedAt,
      body: `শিক্ষার্থী: ${app.studentNameBn}\nপিতা: ${app.fatherName}\nশ্রেণি: ${classLabel(app.applyingClass, lang)}${secLine}${grpLine}\nমোবাইল: ${app.guardianPhone}\nঅফিস ফোন: ${SCHOOL_INFO.phoneDisplay}`,
      filename: `admission-${app.trackingId}`,
    });
  };

  const trackedApp = db.admissions.find(
    (a) => a.trackingId.toLowerCase() === trackInput.trim().toLowerCase()
  );

  return (
    <div className="bg-app-doodle">
      <PageHeader
        titleBn="অনলাইন ভর্তি (Admissions)"
        titleEn="Admissions"
        subtitleBn={`${t(db.settings.admissionSession, 'Session 2027')} · শেষ তারিখ: ${formatDate(db.settings.admissionDeadline, lang)}`}
        subtitleEn="Online Admission Form, Seat Capacity & Status Tracking"
        rightSlot={
          <a href="tel:01746041157" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] text-slate-900 font-mono text-xs font-bold tabular-nums">
            <Phone className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span>{SCHOOL_INFO.phoneDisplay}</span>
          </a>
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-white border border-[#E6DDD8] rounded-2xl">
          {[
            {id: 'apply' as const, icon: UserPlus, bn: 'ভর্তি ফরম', en: 'Apply Form'},
            {id: 'track' as const, icon: Search, bn: 'আবেদন ট্র্যাক', en: 'Track Status'},
            {id: 'seats' as const, icon: FileCheck2, bn: 'আসন ও ফি', en: 'Seats & Fees'},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-[#8E0B0B] text-white ' : 'text-slate-600 hover:text-[#8E0B0B] hover:bg-[#FBF8F6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t(item.bn, item.en)}</span>
              </button>
            );
          })}
        </div>

        {tab === 'apply' && (
          <div className="bg-white border border-[#E6DDD8] rounded-2xl p-6">
            {submittedApp ? (
              <div className="bg-[#FDF2F2] border border-[#8E0B0B]/30 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#8E0B0B] font-extrabold text-lg">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t('আবেদন জমা হয়েছে!', 'Application Submitted!')}</span>
                </div>
                <div className="font-mono text-base font-extrabold text-[#8E0B0B]">{submittedApp.trackingId}</div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openSlip(submittedApp)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white  text-xs font-bold cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{t('স্লিপ প্রিন্ট', 'Print Slip')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedApp(null)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#E6DDD8] text-xs font-bold text-slate-900 cursor-pointer"
                  >
                    {t('আরেকটি আবেদন', 'Apply Again')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input type="text" required value={studentNameBn} onChange={(e) => setStudentNameBn(e.target.value)} placeholder={t('শিক্ষার্থীর নাম (বাংলায়) *', 'Student Name (Bangla) *')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="text" value={studentNameEn} onChange={(e) => setStudentNameEn(e.target.value)} placeholder={t('নাম (ইংরেজিতে)', 'Name (English)')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="text" required value={fatherName} onChange={(e) => setFatherName(e.target.value)} placeholder={t('পিতার নাম *', "Father's Name *")} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="text" value={motherName} onChange={(e) => setMotherName(e.target.value)} placeholder={t('মাতার নাম', "Mother's Name")} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="text" value={birthRegNo} onChange={(e) => setBirthRegNo(e.target.value)} placeholder={t('জন্ম নিবন্ধন নম্বর', 'Birth Reg No')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm font-mono" />
                </div>

                <div className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select value={applyingClass} onChange={(e) => handleClassChange(e.target.value as typeof applyingClass)} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-white text-sm font-bold text-[#8E0B0B]">
                    <option value="6">{t('৬ষ্ঠ শ্রেণি (সাধারণ)', 'Class 6')}</option>
                    <option value="7">{t('৭ম শ্রেণি (সাধারণ)', 'Class 7')}</option>
                    <option value="8">{t('৮ম শ্রেণি (শাখা ক ও খ)', 'Class 8 (Sec A & B)')}</option>
                    <option value="9">{t('৯ম শ্রেণি (শাখা ক ও খ)', 'Class 9 (Sec A & B)')}</option>
                  </select>
                  {applyingClass === '8' && (
                    <select value={preferredSection} onChange={(e) => setPreferredSection(e.target.value as 'ক' | 'খ')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-white text-sm font-bold">
                      <option value="ক">{t('শাখা ক', 'Section A')}</option>
                      <option value="খ">{t('শাখা খ', 'Section B')}</option>
                    </select>
                  )}
                  {applyingClass === '9' && (
                    <select value={group} onChange={(e) => handleGroupChange(e.target.value as typeof group)} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] bg-white text-sm font-bold">
                      <option value="science">{t('বিজ্ঞান বিভাগ → শাখা ক', 'Science → Section A')}</option>
                      <option value="business">{t('বাণিজ্য বিভাগ → শাখা ক', 'Business → Section A')}</option>
                      <option value="humanities">{t('মানবিক বিভাগ → শাখা খ', 'Humanities → Section B')}</option>
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select value={gender} onChange={(e) => setGender(e.target.value as 'male' | 'female')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm bg-white">
                    <option value="male">{t('ছাত্র', 'Male')}</option>
                    <option value="female">{t('ছাত্রী', 'Female')}</option>
                  </select>
                  <input type="text" value={religion} onChange={(e) => setReligion(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="tel" required value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} placeholder={t('অভিভাবকের মোবাইল *', 'Guardian Phone *')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm font-mono" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" value={previousSchool} onChange={(e) => setPreviousSchool(e.target.value)} placeholder={t('পূর্ববর্তী বিদ্যালয়', 'Previous School')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                  <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t('ঠিকানা', 'Address')} className="px-3.5 py-2.5 rounded-xl border border-[#E6DDD8] text-sm" />
                </div>

                <button type="submit" className="w-full py-3 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] font-extrabold text-sm cursor-pointer transition-colors">
                  {t('আবেদন জমা দিন', 'Submit Application')}
                </button>
              </form>
            )}
          </div>
        )}

        {tab === 'track' && (
          <div className="max-w-xl bg-white border border-[#E6DDD8] rounded-2xl p-6 space-y-4">
            <input type="text" value={trackInput} onChange={(e) => setTrackInput(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-[#E6DDD8] font-mono text-sm" />
            {trackedApp ? (
              <div className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-4 space-y-2">
                <div className="flex justify-between font-mono text-xs font-bold text-[#8E0B0B]">
                  <span>{trackedApp.trackingId}</span>
                  <span className="uppercase">{trackedApp.status}</span>
                </div>
                <div className="text-base font-extrabold text-slate-900">{trackedApp.studentNameBn}</div>
                <button type="button" onClick={() => openSlip(trackedApp)} className="text-xs font-bold text-[#92400E] hover:underline cursor-pointer">
                  {t('স্লিপ প্রিন্ট করুন →', 'Print Slip →')}
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-500">{t('আবেদন পাওয়া যায়নি।', 'Not found.')}</p>
            )}
          </div>
        )}

        {tab === 'seats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ADMISSION_SEATS.map((s) => (
              <div key={s.cls} className="bg-white border border-[#E6DDD8] rounded-2xl p-5 space-y-1">
                <div className="flex justify-between font-extrabold text-[#8E0B0B]">
                  <span>{classLabel(s.cls, lang)}</span>
                  <span className="font-mono tabular-nums">{fmtNum(s.seats, lang)} {t('টি আসন', 'Seats')}</span>
                </div>
                <div className="text-sm font-bold text-slate-900">{t(s.feeBn, s.feeEn)}</div>
                <p className="text-xs text-slate-600">{t(s.eligibilityBn, s.eligibilityEn)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
