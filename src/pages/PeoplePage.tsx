import React, {useMemo, useState} from 'react';
import {
  Camera,
  Lock,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {SafeImage} from '../components/SchoolCrest';
import {SCHOOL_INFO} from '../data/assets';
import {useSchool} from '../lib/store';
import {compressImageFile, fmtNum, getInitials} from '../lib/utils';
import {Teacher} from '../types/school';

const DEPTS: {id: 'all' | Teacher['department']; bn: string; en: string}[] = [
  {id: 'all', bn: 'সকল', en: 'All'},
  {id: 'administration', bn: 'প্রশাসন', en: 'Administration'},
  {id: 'science', bn: 'বিজ্ঞান', en: 'Science'},
  {id: 'business', bn: 'ব্যবসায় শিক্ষা', en: 'Business'},
  {id: 'humanities', bn: 'মানবিক ও ভাষা', en: 'Humanities & Lang'},
  {id: 'general', bn: 'সাধারণ', en: 'General'},
  {id: 'staff', bn: 'অফিস ও কর্মচারী', en: 'Office Staff'},
];

const ADD_DEPTS: {id: Teacher['department']; bn: string; en: string}[] = [
  {id: 'administration', bn: 'প্রশাসন', en: 'Administration'},
  {id: 'science', bn: 'বিজ্ঞান', en: 'Science'},
  {id: 'business', bn: 'ব্যবসায় শিক্ষা', en: 'Business'},
  {id: 'humanities', bn: 'মানবিক ও ভাষা', en: 'Humanities & Lang'},
  {id: 'general', bn: 'সাধারণ', en: 'General'},
  {id: 'staff', bn: 'অফিস ও কর্মচারী', en: 'Office Staff'},
];

export const PeoplePage: React.FC = () => {
  const {
    db,
    lang,
    t,
    user,
    navigate,
    addTeacher,
    deleteTeacher,
    addCommitteeMember,
    deleteCommitteeMember,
    notify,
  } = useSchool();

  const isAdmin = user?.role === 'admin';

  const [dept, setDept] = useState<'all' | Teacher['department']>('all');
  const [query, setQuery] = useState('');

  // Teacher add form state (Admin only)
  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [tNameBn, setTNameBn] = useState('');
  const [tNameEn, setTNameEn] = useState('');
  const [tRoleBn, setTRoleBn] = useState('সহকারী শিক্ষক');
  const [tRoleEn, setTRoleEn] = useState('Assistant Teacher');
  const [tSubjectBn, setTSubjectBn] = useState('');
  const [tSubjectEn, setTSubjectEn] = useState('');
  const [tDept, setTDept] = useState<Teacher['department']>('general');
  const [tQualification, setTQualification] = useState('');
  const [tJoinYear, setTJoinYear] = useState(String(new Date().getFullYear()));
  const [tPhone, setTPhone] = useState<string>(SCHOOL_INFO.phoneDisplay);
  const [tEmail, setTEmail] = useState<string>(SCHOOL_INFO.email);
  const [tPhoto, setTPhoto] = useState<string>('');

  // Committee add form state (Admin only)
  const [showCommitteeForm, setShowCommitteeForm] = useState(false);
  const [cNameBn, setCNameBn] = useState('');
  const [cNameEn, setCNameEn] = useState('');
  const [cPosBn, setCPosBn] = useState('');
  const [cPosEn, setCPosEn] = useState('');
  const [cTerm, setCTerm] = useState('২০২৫–২০২৭');
  const [cPhone, setCPhone] = useState('');
  const [cPhoto, setCPhoto] = useState('');

  // Inline 2-step delete confirmations
  const [confirmTeacherId, setConfirmTeacherId] = useState<string | null>(null);
  const [confirmCommitteeId, setConfirmCommitteeId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.teachers.filter((tch) => {
      if (dept !== 'all' && tch.department !== dept) return false;
      if (!q) return true;
      return (
        tch.nameBn.toLowerCase().includes(q) ||
        tch.nameEn.toLowerCase().includes(q) ||
        tch.subjectBn.toLowerCase().includes(q) ||
        tch.roleBn.toLowerCase().includes(q)
      );
    });
  }, [db.teachers, dept, query]);

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tNameBn.trim() && !tNameEn.trim()) {
      notify(t('শিক্ষকের নাম লিখুন।', 'Please enter teacher name.'), 'error');
      return;
    }
    addTeacher({
      nameBn: tNameBn.trim() || tNameEn.trim(),
      nameEn: tNameEn.trim() || tNameBn.trim(),
      roleBn: tRoleBn.trim() || 'সহকারী শিক্ষক',
      roleEn: tRoleEn.trim() || 'Assistant Teacher',
      subjectBn: tSubjectBn.trim() || 'সাধারণ',
      subjectEn: tSubjectEn.trim() || tSubjectBn.trim() || 'General',
      qualification: tQualification.trim() || '—',
      department: tDept,
      joinYear: Number(tJoinYear) || new Date().getFullYear(),
      phone: tPhone.trim() || SCHOOL_INFO.phoneDisplay,
      email: tEmail.trim() || SCHOOL_INFO.email,
      photo: tPhoto || undefined,
    });
    setTNameBn('');
    setTNameEn('');
    setTSubjectBn('');
    setTSubjectEn('');
    setTQualification('');
    setTPhoto('');
    setShowTeacherForm(false);
    notify(t('নতুন শিক্ষক সফলভাবে যুক্ত হয়েছে।', 'New teacher added successfully.'), 'success');
  };

  const handleAddCommittee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cNameBn.trim() && !cNameEn.trim()) {
      notify(t('সদস্যের নাম লিখুন।', 'Please enter member name.'), 'error');
      return;
    }
    addCommitteeMember({
      nameBn: cNameBn.trim() || cNameEn.trim(),
      nameEn: cNameEn.trim() || cNameBn.trim(),
      positionBn: cPosBn.trim() || 'সদস্য',
      positionEn: cPosEn.trim() || cPosBn.trim() || 'Member',
      term: cTerm.trim() || '২০২৫–২০২৭',
      phone: cPhone.trim() || undefined,
      photo: cPhoto || undefined,
    });
    setCNameBn('');
    setCNameEn('');
    setCPosBn('');
    setCPosEn('');
    setCPhone('');
    setCPhoto('');
    setShowCommitteeForm(false);
    notify(t('কমিটি সদস্য সফলভাবে যুক্ত হয়েছে।', 'Committee member added successfully.'), 'success');
  };

  return (
    <div className="bg-app-doodle min-h-[calc(100vh-4rem)]">
      <PageHeader
        titleBn="শিক্ষকমণ্ডলী ও পরিচালনা পর্ষদ"
        titleEn="Faculty & Managing Committee"
        subtitleBn="মুছাপুর উচ্চ বিদ্যালয়ের অভিজ্ঞ প্রধান শিক্ষক, সহকারী শিক্ষক ও কর্মচারীবৃন্দ।"
        subtitleEn="Dedicated teachers, subject specialists, and managing committee."
        rightSlot={
          isAdmin ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF2F2] border border-[#8E0B0B]/30 text-[#8E0B0B] text-xs font-bold whitespace-nowrap">
              <ShieldCheck className="w-4 h-4" />
              <span>{t('অ্যাডমিন এডিট মোড চালু', 'Admin Edit Mode')}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#F3ECE8] text-xs font-bold text-slate-900 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-[#92400E]" />
              <span>{t('অ্যাডমিন লগইন (সম্পাদনা)', 'Admin Login to Edit')}</span>
            </button>
          )
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-8">
        {/* Search & Department Filters */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8E0B0B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('শিক্ষকের নাম বা বিষয় লিখুন...', 'Search teacher name or subject...')}
              className="futuristic-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {DEPTS.map((d) => {
              const active = dept === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDept(d.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#8E0B0B] text-white border-[#6E0707]'
                      : 'bg-[#FBF8F6] border-[#E6DDD8] text-slate-600 hover:border-[#8E0B0B]/50 hover:text-[#8E0B0B]'
                  }`}
                >
                  {t(d.bn, d.en)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Teaching Faculty & Staff Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-editorial text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#92400E]" />
                <span>{t('শিক্ষক ও কর্মচারী তালিকা', 'Teaching Faculty & Staff')}</span>
              </h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                ({fmtNum(filtered.length, lang)})
              </span>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowTeacherForm((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  showTeacherForm
                    ? 'bg-[#FBF8F6] border border-[#E6DDD8] text-slate-900'
                    : 'bg-[#8E0B0B] hover:bg-[#6E0707] text-white'
                }`}
              >
                {showTeacherForm ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                <span>
                  {showTeacherForm
                    ? t('ফর্ম বন্ধ করুন', 'Close Form')
                    : t('শিক্ষক যোগ করুন', 'Add Teacher')}
                </span>
              </button>
            )}
          </div>

          {/* Admin: Inline Add Teacher Form */}
          {isAdmin && showTeacherForm && (
            <form
              onSubmit={handleAddTeacher}
              className="glass-panel rounded-2xl p-5 sm:p-6 border border-[#8E0B0B]/30 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E6DDD8]">
                <h3 className="font-editorial text-lg font-extrabold text-[#8E0B0B]">
                  {t('নতুন শিক্ষক / কর্মচারী যুক্ত করুন', 'Add New Teacher / Staff')}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('নাম (বাংলা) *', 'Name (Bangla) *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={tNameBn}
                    onChange={(e) => setTNameBn(e.target.value)}
                    placeholder={t('যেমন: মো. কামরুল ইসলাম', 'e.g. মো. কামরুল ইসলাম')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('নাম (ইংরেজি)', 'Name (English)')}
                  </label>
                  <input
                    type="text"
                    value={tNameEn}
                    onChange={(e) => setTNameEn(e.target.value)}
                    placeholder="e.g. Md. Kamrul Islam"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('বিভাগ', 'Department')}
                  </label>
                  <select
                    value={tDept}
                    onChange={(e) => setTDept(e.target.value as Teacher['department'])}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  >
                    {ADD_DEPTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {t(d.bn, d.en)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('পদবি (বাংলা)', 'Role (Bangla)')}
                  </label>
                  <input
                    type="text"
                    value={tRoleBn}
                    onChange={(e) => setTRoleBn(e.target.value)}
                    placeholder={t('যেমন: সহকারী শিক্ষক', 'e.g. Assistant Teacher')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('পদবি (ইংরেজি)', 'Role (English)')}
                  </label>
                  <input
                    type="text"
                    value={tRoleEn}
                    onChange={(e) => setTRoleEn(e.target.value)}
                    placeholder="Assistant Teacher"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('বিষয় (বাংলা)', 'Subject (Bangla)')}
                  </label>
                  <input
                    type="text"
                    value={tSubjectBn}
                    onChange={(e) => setTSubjectBn(e.target.value)}
                    placeholder={t('যেমন: গণিত', 'e.g. গণিত')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('বিষয় (ইংরেজি)', 'Subject (English)')}
                  </label>
                  <input
                    type="text"
                    value={tSubjectEn}
                    onChange={(e) => setTSubjectEn(e.target.value)}
                    placeholder="Mathematics"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('শিক্ষাগত যোগ্যতা', 'Qualification')}
                  </label>
                  <input
                    type="text"
                    value={tQualification}
                    onChange={(e) => setTQualification(e.target.value)}
                    placeholder="M.Sc., B.Ed."
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t('যোগদান সাল', 'Join Year')}
                    </label>
                    <input
                      type="number"
                      value={tJoinYear}
                      onChange={(e) => setTJoinYear(e.target.value)}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t('মোবাইল', 'Phone')}
                    </label>
                    <input
                      type="tel"
                      value={tPhone}
                      onChange={(e) => setTPhone(e.target.value)}
                      className="futuristic-input w-full px-3 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('ইমেইল', 'Email')}
                  </label>
                  <input
                    type="email"
                    value={tEmail}
                    onChange={(e) => setTEmail(e.target.value)}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('শিক্ষকের ছবি (ঐচ্ছিক)', 'Teacher Photo (Optional)')}
                  </label>
                  <div className="flex items-center gap-3">
                    {tPhoto ? (
                      <div className="relative shrink-0">
                        <img
                          src={tPhoto}
                          alt="Preview"
                          className="w-11 h-11 rounded-xl object-cover border border-[#E6DDD8]"
                        />
                        <button
                          type="button"
                          onClick={() => setTPhoto('')}
                          aria-label={t('ছবি সরান', 'Remove photo')}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#FDF2F2] border border-dashed border-[#8E0B0B]/35 text-[#8E0B0B] flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E6DDD8] bg-[#FBF8F6] hover:bg-[#FDF2F2] text-xs font-bold text-[#8E0B0B] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{tPhoto ? t('পরিবর্তন', 'Change') : t('ছবি আপলোড', 'Upload')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            setTPhoto(await compressImageFile(file));
                          } catch {
                            notify(t('ছবি পড়া যায়নি।', 'Failed to load image.'), 'error');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E6DDD8]">
                <button
                  type="button"
                  onClick={() => setShowTeacherForm(false)}
                  className="px-4 py-2 rounded-xl border border-[#E6DDD8] text-xs font-bold text-slate-600 hover:text-[#8E0B0B] cursor-pointer"
                >
                  {t('বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('তালিকায় যুক্ত করুন', 'Save Teacher')}</span>
                </button>
              </div>
            </form>
          )}

          {filtered.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-500">
              {t('কোনো শিক্ষক পাওয়া যায়নি।', 'No teachers found.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((tch) => (
                <article
                  key={tch.id}
                  className="glass-panel rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {tch.photo ? (
                        <SafeImage
                          src={tch.photo}
                          alt={t(tch.nameBn, tch.nameEn)}
                          className="w-14 h-14 rounded-2xl object-cover border border-[#E6DDD8] shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[#FDF2F2] border border-[#8E0B0B]/30 text-[#8E0B0B] flex items-center justify-center font-editorial font-extrabold text-base shrink-0">
                          {getInitials(tch.nameEn)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900 truncate">
                          {t(tch.nameBn, tch.nameEn)}
                        </h3>
                        <div className="text-xs font-bold text-[#8E0B0B]">
                          {t(tch.roleBn, tch.roleEn)}
                        </div>
                        <div className="text-xs text-slate-600">
                          {t(tch.subjectBn, tch.subjectEn)}
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        {confirmTeacherId === tch.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                deleteTeacher(tch.id);
                                setConfirmTeacherId(null);
                                notify(t('শিক্ষকের নাম মুছে ফেলা হয়েছে।', 'Teacher removed.'), 'info');
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              {t('মুছুন', 'Confirm')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmTeacherId(null)}
                              className="p-1 rounded-lg bg-[#FBF8F6] text-slate-700 cursor-pointer"
                              aria-label={t('বাতিল', 'Cancel')}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmTeacherId(tch.id)}
                            className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/15 cursor-pointer transition-colors"
                            aria-label={t('শিক্ষক মুছুন', 'Delete teacher')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-[#E6DDD8]">
                    <div>
                      <span className="font-bold text-slate-900">{t('যোগ্যতা:', 'Qualification:')}</span>{' '}
                      {tch.qualification}
                    </div>
                    <div className="tabular-nums">
                      <span className="font-bold text-slate-900">{t('যোগদান:', 'Joined:')}</span>{' '}
                      {fmtNum(tch.joinYear, lang)}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={`tel:${tch.phone || SCHOOL_INFO.phoneDisplay}`}
                        className="inline-flex items-center gap-1 font-mono font-bold text-[#8E0B0B] tabular-nums"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#92400E]" />
                        <span>{tch.phone || SCHOOL_INFO.phoneDisplay}</span>
                      </a>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{tch.email}</span>
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Managing Committee Section */}
        <section className="glass-panel rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6DDD8]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#92400E]" />
              <h2 className="font-editorial text-xl font-extrabold text-slate-900">
                {t('ম্যানেজিং কমিটি (Managing Committee)', 'Managing Committee')}
              </h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                ({fmtNum(db.committee.length, lang)})
              </span>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowCommitteeForm((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  showCommitteeForm
                    ? 'bg-[#FBF8F6] border border-[#E6DDD8] text-slate-900'
                    : 'bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002]'
                }`}
              >
                {showCommitteeForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {showCommitteeForm
                    ? t('ফর্ম বন্ধ করুন', 'Close Form')
                    : t('কমিটি সদস্য যোগ করুন', 'Add Committee Member')}
                </span>
              </button>
            )}
          </div>

          {/* Admin: Inline Add Committee Member Form */}
          {isAdmin && showCommitteeForm && (
            <form
              onSubmit={handleAddCommittee}
              className="rounded-2xl p-4 sm:p-5 bg-[#FBF8F6] border border-[#E6B94D]/60 space-y-4"
            >
              <h3 className="font-editorial text-base font-extrabold text-[#78350F]">
                {t('নতুন কমিটি সদস্য যুক্ত করুন', 'Add New Committee Member')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('সদস্যের নাম (বাংলা) *', 'Member Name (Bangla) *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={cNameBn}
                    onChange={(e) => setCNameBn(e.target.value)}
                    placeholder={t('যেমন: মো. আনোয়ার হোসেন', 'e.g. মো. আনোয়ার হোসেন')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('সদস্যের নাম (ইংরেজি)', 'Member Name (English)')}
                  </label>
                  <input
                    type="text"
                    value={cNameEn}
                    onChange={(e) => setCNameEn(e.target.value)}
                    placeholder="e.g. Md. Anwar Hossain"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('পদবি (বাংলা) *', 'Position (Bangla) *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={cPosBn}
                    onChange={(e) => setCPosBn(e.target.value)}
                    placeholder={t('যেমন: অভিভাবক সদস্য', 'e.g. অভিভাবক সদস্য')}
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('পদবি (ইংরেজি)', 'Position (English)')}
                  </label>
                  <input
                    type="text"
                    value={cPosEn}
                    onChange={(e) => setCPosEn(e.target.value)}
                    placeholder="Guardian Member"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('মেয়াদ / সেশন', 'Term')}
                  </label>
                  <input
                    type="text"
                    value={cTerm}
                    onChange={(e) => setCTerm(e.target.value)}
                    placeholder="২০২৫–২০২৭"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('মোবাইল নম্বর', 'Phone Number')}
                  </label>
                  <input
                    type="tel"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="futuristic-input w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t('সদস্যের ছবি (ঐচ্ছিক)', 'Member Photo (Optional)')}
                  </label>
                  <div className="flex items-center gap-3">
                    {cPhoto ? (
                      <div className="relative shrink-0">
                        <img
                          src={cPhoto}
                          alt="Preview"
                          className="w-11 h-11 rounded-xl object-cover border border-[#E6B94D]/60"
                        />
                        <button
                          type="button"
                          onClick={() => setCPhoto('')}
                          aria-label={t('ছবি সরান', 'Remove photo')}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] border border-dashed border-[#E6B94D] text-[#92400E] flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E6B94D]/70 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs font-bold text-[#78350F] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{cPhoto ? t('পরিবর্তন', 'Change') : t('ছবি আপলোড', 'Upload')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            setCPhoto(await compressImageFile(file));
                          } catch {
                            notify(t('ছবি পড়া যায়নি।', 'Failed to load image.'), 'error');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E6DDD8]">
                <button
                  type="button"
                  onClick={() => setShowCommitteeForm(false)}
                  className="px-4 py-2 rounded-xl border border-[#E6DDD8] text-xs font-bold text-slate-600 hover:text-[#8E0B0B] cursor-pointer"
                >
                  {t('বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#1A1002] text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('কমিটিতে যুক্ত করুন', 'Save Member')}</span>
                </button>
              </div>
            </form>
          )}

          {db.committee.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              {t('কমিটির কোনো সদস্যের নাম নেই।', 'No committee members added yet.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {db.committee.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#FBF8F6] border border-[#E6DDD8] rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {c.photo ? (
                      <SafeImage
                        src={c.photo}
                        alt={t(c.nameBn, c.nameEn)}
                        className="w-12 h-12 rounded-xl object-cover border border-[#E6B94D]/60 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] border border-[#E6B94D]/60 text-[#78350F] flex items-center justify-center font-editorial font-extrabold text-sm shrink-0">
                        {getInitials(c.nameEn)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">
                        {t(c.nameBn, c.nameEn)}
                      </div>
                      <div className="text-xs font-bold text-[#8E0B0B] mt-0.5">
                        {t(c.positionBn, c.positionEn)}
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                        {c.term}
                      </div>
                      {c.phone && (
                        <a
                          href={`tel:${c.phone}`}
                          className="inline-flex items-center gap-1 mt-1 text-xs font-mono font-bold text-[#8E0B0B] tabular-nums"
                        >
                          <Phone className="w-3 h-3 text-[#92400E]" />
                          <span>{c.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 shrink-0">
                      {confirmCommitteeId === c.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              deleteCommitteeMember(c.id);
                              setConfirmCommitteeId(null);
                              notify(t('কমিটি সদস্যের নাম মুছে ফেলা হয়েছে।', 'Committee member removed.'), 'info');
                            }}
                            className="px-2 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            {t('মুছুন', 'Confirm')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCommitteeId(null)}
                            className="p-1 rounded-lg bg-[#FBF8F6] text-slate-700 cursor-pointer"
                            aria-label={t('বাতিল', 'Cancel')}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCommitteeId(c.id)}
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/15 cursor-pointer transition-colors"
                          aria-label={t('সদস্য মুছুন', 'Delete member')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
