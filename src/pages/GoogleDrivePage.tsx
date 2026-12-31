import React, {useCallback, useEffect, useRef, useState} from 'react';
import {User} from 'firebase/auth';
import {
  AlertTriangle,
  CloudUpload,
  Download,
  ExternalLink,
  File,
  FileJson,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {PageHeader} from '../components/PageHeader';
import {
  createDriveFolder,
  deleteDriveFile,
  downloadDriveFileText,
  downloadDriveFileToDevice,
  DriveAboutInfo,
  DriveApiError,
  DriveFileItem,
  formatBytes,
  getDriveAbout,
  initGoogleDriveAuth,
  listDriveFiles,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  uploadFileToDrive,
  uploadJsonBackupToDrive,
} from '../lib/googleDrive';
import {useSchool} from '../lib/store';
import {formatDate, todayIso} from '../lib/utils';

const GoogleLogoSvg: React.FC = () => (
  <svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="gsi-material-button-icon"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

function getFileIcon(mimeType: string) {
  if (mimeType === 'application/vnd.google-apps.folder') {
    return <Folder className="w-5 h-5 text-[#B45309]" />;
  }
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType.includes('csv')) {
    return <FileSpreadsheet className="w-5 h-5 text-emerald-700" />;
  }
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="w-5 h-5 text-sky-700" />;
  }
  if (mimeType === 'application/json') {
    return <FileJson className="w-5 h-5 text-[#8E0B0B]" />;
  }
  if (mimeType.includes('document') || mimeType.includes('pdf') || mimeType.includes('text')) {
    return <FileText className="w-5 h-5 text-[#8E0B0B]" />;
  }
  return <File className="w-5 h-5 text-slate-500" />;
}

export const GoogleDrivePage: React.FC = () => {
  const {db, lang, t, importBackup, notify} = useSchool();

  // Auth gate states (always signed-out default; never mock Drive data)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Live Drive data
  const [about, setAbout] = useState<DriveAboutInfo | null>(null);
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [folderStack, setFolderStack] = useState<{id: string | null; name: string}[]>([
    {id: null, name: 'My Drive'},
  ]);

  // Actions state
  const [busyAction, setBusyAction] = useState(false);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mandatory explicit confirmation modal for destructive/mutating operations
  const [confirmDelete, setConfirmDelete] = useState<DriveFileItem | null>(null);
  const [confirmRestore, setConfirmRestore] = useState<DriveFileItem | null>(null);

  const currentFolder = folderStack[folderStack.length - 1];

  const loadDriveData = useCallback(
    async (activeToken: string, folderId: string | null, query: string) => {
      setIsLoadingFiles(true);
      setApiError(null);
      try {
        const [aboutData, fileList] = await Promise.all([
          getDriveAbout(activeToken),
          listDriveFiles(activeToken, {folderId, query, pageSize: 40}),
        ]);
        setAbout(aboutData);
        setFiles(fileList);
      } catch (err) {
        if (err instanceof DriveApiError && err.status === 401) {
          setToken(null);
          setNeedsAuth(true);
          setAuthNotice(
            t(
              'গুগল সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার সাইন ইন করুন।',
              'Your Google session expired. Please sign in again to continue.'
            )
          );
          return;
        }
        setApiError(
          err instanceof Error
            ? err.message
            : t('গুগল ড্রাইভ থেকে তথ্য আনা যায়নি।', 'Failed to load files from Google Drive.')
        );
      } finally {
        setIsLoadingFiles(false);
      }
    },
    [t]
  );

  useEffect(() => {
    const unsubscribe = initGoogleDriveAuth(
      (signedInUser, accessToken) => {
        setAuthUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setAuthUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (token && !needsAuth) {
      void loadDriveData(token, currentFolder.id, searchQuery);
    }
  }, [token, needsAuth, currentFolder.id]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await signInWithGoogleDrive();
      setAuthUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      setFolderStack([{id: null, name: t('আমার ড্রাইভ', 'My Drive')}]);
    } catch {
      setAuthNotice(
        t(
          'সাইন-ইন বাতিল হয়েছে বা পপ-আপ ব্লক করা আছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।',
          'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
        )
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutGoogleDrive();
    setAuthUser(null);
    setToken(null);
    setAbout(null);
    setFiles([]);
    setNeedsAuth(true);
    setFolderStack([{id: null, name: t('আমার ড্রাইভ', 'My Drive')}]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    void loadDriveData(token, searchQuery.trim() ? null : currentFolder.id, searchQuery);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setBusyAction(true);
    try {
      await createDriveFolder(token, newFolderName.trim(), currentFolder.id);
      setNewFolderName('');
      setNewFolderOpen(false);
      notify(t('নতুন ফোল্ডার তৈরি হয়েছে।', 'Folder created in Google Drive.'), 'success');
      await loadDriveData(token, currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        setNeedsAuth(true);
        setToken(null);
      } else {
        notify(
          err instanceof Error ? err.message : t('ফোল্ডার তৈরি করা যায়নি।', 'Could not create folder.'),
          'error'
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleUploadDeviceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;
    setBusyAction(true);
    try {
      await uploadFileToDrive(token, file, currentFolder.id);
      notify(
        t(`“${file.name}” গুগল ড্রাইভে আপলোড হয়েছে।`, `Uploaded "${file.name}" to Google Drive.`),
        'success'
      );
      await loadDriveData(token, currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        setNeedsAuth(true);
        setToken(null);
      } else {
        notify(
          err instanceof Error ? err.message : t('ফাইল আপলোড করা যায়নি।', 'File upload failed.'),
          'error'
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleBackupSchoolData = async () => {
    if (!token) return;
    setBusyAction(true);
    try {
      const filename = `musapur-high-school-backup-${todayIso()}.json`;
      await uploadJsonBackupToDrive(token, filename, db, currentFolder.id);
      notify(
        t(
          `বিদ্যালয়ের সম্পূর্ণ ব্যাকআপ “${filename}” গুগল ড্রাইভে সংরক্ষিত হয়েছে।`,
          `School backup "${filename}" saved to Google Drive.`
        ),
        'success'
      );
      await loadDriveData(token, currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        setNeedsAuth(true);
        setToken(null);
      } else {
        notify(
          err instanceof Error ? err.message : t('ব্যাকআপ সংরক্ষণ করা যায়নি।', 'Backup upload failed.'),
          'error'
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!token || !confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    setBusyAction(true);
    try {
      await deleteDriveFile(token, target.id);
      notify(
        t(`“${target.name}” গুগল ড্রাইভ থেকে মুছে ফেলা হয়েছে।`, `Deleted "${target.name}" from Google Drive.`),
        'success'
      );
      await loadDriveData(token, currentFolder.id, searchQuery);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        setNeedsAuth(true);
        setToken(null);
      } else {
        notify(
          err instanceof Error ? err.message : t('ফাইল মুছে ফেলা যায়নি।', 'Could not delete file.'),
          'error'
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const executeConfirmedRestore = async () => {
    if (!token || !confirmRestore) return;
    const target = confirmRestore;
    setConfirmRestore(null);
    setBusyAction(true);
    try {
      const jsonText = await downloadDriveFileText(token, target.id);
      const ok = importBackup(jsonText);
      if (!ok) {
        notify(
          t('এই JSON ফাইলটি বৈধ বিদ্যালয় ব্যাকআপ নয়।', 'This JSON file is not a valid school backup.'),
          'error'
        );
      }
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        setNeedsAuth(true);
        setToken(null);
      } else {
        notify(
          err instanceof Error ? err.message : t('ব্যাকআপ পুনরুদ্ধার করা যায়নি।', 'Could not restore backup.'),
          'error'
        );
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleDownload = async (file: DriveFileItem) => {
    if (!token) return;
    try {
      await downloadDriveFileToDevice(token, file);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t('ফাইল ডাউনলোড করা যায়নি।', 'Download failed.'),
        'error'
      );
    }
  };

  const usageNum = Number(about?.storageQuota?.usage ?? 0);
  const limitNum = Number(about?.storageQuota?.limit ?? 0);
  const usagePct = limitNum > 0 ? Math.min(100, Math.round((usageNum / limitNum) * 100)) : 0;

  return (
    <div className="bg-app-doodle min-h-[calc(100vh-4rem)]">
      <PageHeader
        titleBn="গুগল ড্রাইভ (Google Drive)"
        titleEn="Google Drive Cloud Manager"
        subtitleBn="বিদ্যালয়ের নথি, ফি রসিদ ব্যাকআপ ও ফাইল সরাসরি গুগল ড্রাইভে সংরক্ষণ ও ব্যবস্থাপনা"
        subtitleEn="Browse files, upload school documents, and store or restore JSON backups in Google Drive"
        rightSlot={
          !needsAuth && !isCheckingAuth ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FDF2F2] border border-[#8E0B0B]/35 text-[#8E0B0B] text-xs font-bold cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('ডিসকানেক্ট / লগআউট', 'Sign out')}</span>
            </button>
          ) : undefined
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isCheckingAuth ? (
          <div className="glass-panel rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#8E0B0B] animate-spin" />
            <p className="text-sm font-semibold text-slate-600">
              {t('গুগল ড্রাইভ সংযোগ যাচাই হচ্ছে...', 'Checking Google Drive connection...')}
            </p>
          </div>
        ) : needsAuth ? (
          /* Signed-out Connect Screen (zero mock/fake files) */
          <section className="max-w-2xl mx-auto glass-panel rounded-2xl p-6 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FDF2F2] border border-[#8E0B0B]/25 flex items-center justify-center text-[#8E0B0B]">
              <HardDrive className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#8E0B0B]">
                {t('গুগল ড্রাইভ সংযুক্ত করুন', 'Connect Google Drive')}
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                {t(
                  'আপনার অনুমতি সাপেক্ষে এই অ্যাপটি সরাসরি Google Drive অ্যাক্সেস করবে—যাতে আপনি বিদ্যালয়ের নথিপত্র আপলোড, ফোল্ডার ব্যবস্থাপনা এবং সম্পূর্ণ ডাটা ব্যাকআপ ও পুনরুদ্ধার করতে পারেন।',
                  'With your permission, this app connects directly to Google Drive so you can browse your real files, create folders, upload school documents, and back up or restore school records.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
              {[
                {
                  icon: CloudUpload,
                  bn: 'বিদ্যালয়ের ডাটা ব্যাকআপ',
                  en: 'One-click JSON backups',
                },
                {
                  icon: Folder,
                  bn: 'আসল ফাইল ও ফোল্ডার',
                  en: 'Browse & organize folders',
                },
                {
                  icon: RotateCcw,
                  bn: 'নিরাপদ পুনরুদ্ধার',
                  en: 'Confirmed restore & delete',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.en}
                    className="p-3 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] flex items-center gap-2.5"
                  >
                    <Icon className="w-4 h-4 text-[#8E0B0B] shrink-0" />
                    <span className="font-semibold text-slate-800">{t(feat.bn, feat.en)}</span>
                  </div>
                );
              })}
            </div>

            {authNotice && (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#E6B94D] text-[#78350F] text-xs sm:text-sm p-3 text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authNotice}</span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button"
              >
                <GoogleLogoSvg />
                <span>
                  {isLoggingIn
                    ? t('সাইন ইন হচ্ছে...', 'Signing in...')
                    : t('Sign in with Google', 'Sign in with Google')}
                </span>
              </button>
            </div>
          </section>
        ) : (
          /* Authenticated Live Google Drive Workspace */
          <div className="space-y-5">
            {/* Connected Account & Storage Summary */}
            <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#FDF2F2] border border-[#8E0B0B]/25 text-[#8E0B0B] flex items-center justify-center font-bold shrink-0 overflow-hidden">
                  {about?.user?.photoLink || authUser?.photoURL ? (
                    <img
                      src={about?.user?.photoLink || authUser?.photoURL || ''}
                      alt={about?.user?.displayName || authUser?.displayName || 'User'}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <HardDrive className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 truncate">
                    {about?.user?.displayName || authUser?.displayName || 'Google Drive User'}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {about?.user?.emailAddress || authUser?.email || ''}
                  </div>
                </div>
              </div>

              {limitNum > 0 && (
                <div className="w-full md:w-64 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span>{t('ড্রাইভ স্টোরেজ', 'Drive Storage')}</span>
                    <span className="font-mono font-bold text-[#8E0B0B]">
                      {formatBytes(about?.storageQuota?.usage)} / {formatBytes(about?.storageQuota?.limit)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFE7E2] overflow-hidden">
                    <div
                      className="h-full bg-[#8E0B0B] rounded-full transition-all"
                      style={{width: `${usagePct}%`}}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Primary Actions Bar */}
            <section className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={busyAction}
                onClick={handleBackupSchoolData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 transition-colors"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{t('বিদ্যালয়ের ব্যাকআপ সংরক্ষণ করুন', 'Backup School Data')}</span>
              </button>

              <button
                type="button"
                disabled={busyAction}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E6B94D] hover:bg-[#D4A437] text-[#3A1E00] text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{t('ফাইল আপলোড', 'Upload File')}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleUploadDeviceFile}
                className="hidden"
              />

              <button
                type="button"
                disabled={busyAction}
                onClick={() => setNewFolderOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FDF2F2] border border-[#E6DDD8] text-slate-800 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 transition-colors"
              >
                <FolderPlus className="w-4 h-4 text-[#8E0B0B]" />
                <span>{t('নতুন ফোল্ডার', 'New Folder')}</span>
              </button>

              <button
                type="button"
                disabled={isLoadingFiles || busyAction}
                onClick={() => token && void loadDriveData(token, currentFolder.id, searchQuery)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-[#FBF8F6] border border-[#E6DDD8] text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                title={t('রিফ্রেশ', 'Refresh')}
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{t('রিফ্রেশ', 'Refresh')}</span>
              </button>
            </section>

            {/* Inline New Folder Form */}
            {newFolderOpen && (
              <form
                onSubmit={handleCreateFolder}
                className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
              >
                <input
                  type="text"
                  required
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder={t('ফোল্ডারের নাম (যেমন: Musapur School Backups)', 'Folder name (e.g. Musapur School Backups)')}
                  className="futuristic-input flex-1 px-3.5 py-2 rounded-lg text-sm"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-4 py-2 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-xs font-bold cursor-pointer"
                  >
                    {t('তৈরি করুন', 'Create')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewFolderOpen(false);
                      setNewFolderName('');
                    }}
                    className="px-3 py-2 rounded-lg border border-[#E6DDD8] text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t('বাতিল', 'Cancel')}
                  </button>
                </div>
              </form>
            )}

            {/* Search & Folder Breadcrumbs */}
            <section className="glass-panel rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#E6DDD8] bg-[#FBF8F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700">
                  {folderStack.map((crumb, idx) => (
                    <React.Fragment key={crumb.id ?? 'root'}>
                      {idx > 0 && <span className="text-slate-400">/</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setFolderStack((prev) => prev.slice(0, idx + 1));
                        }}
                        className={`cursor-pointer hover:text-[#8E0B0B] ${
                          idx === folderStack.length - 1 ? 'text-[#8E0B0B]' : 'text-slate-600'
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                <form onSubmit={handleSearchSubmit} className="relative sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('ফাইলের নাম লিখে খুঁজুন...', 'Search Drive files...')}
                    className="futuristic-input w-full pl-9 pr-8 py-2 rounded-lg text-xs sm:text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        if (token) void loadDriveData(token, currentFolder.id, '');
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>
              </div>

              {apiError && (
                <div className="p-4 bg-[#FDF2F2] border-b border-[#E6DDD8] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#8E0B0B]">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{apiError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => token && void loadDriveData(token, currentFolder.id, searchQuery)}
                    className="px-3 py-1 rounded-lg bg-[#8E0B0B] text-white text-xs font-bold cursor-pointer"
                  >
                    {t('আবার চেষ্টা করুন', 'Retry')}
                  </button>
                </div>
              )}

              {isLoadingFiles ? (
                <div className="p-5 space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-12 rounded-xl bg-[#FBF8F6] border border-[#E6DDD8] animate-pulse"
                    />
                  ))}
                </div>
              ) : files.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Folder className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {t('এই ফোল্ডারে কোনো ফাইল পাওয়া যায়নি', 'No files found in this folder')}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t(
                      'উপরের বাটন থেকে ফাইল আপলোড করুন অথবা বিদ্যালয়ের ব্যাকআপ সংরক্ষণ করুন।',
                      'Use the buttons above to upload a file or save a school data backup.'
                    )}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E6DDD8]">
                  {files.map((file) => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                    const isJsonBackup =
                      file.mimeType === 'application/json' || file.name.toLowerCase().endsWith('.json');
                    const isGoogleNative = file.mimeType.startsWith('application/vnd.google-apps.');

                    return (
                      <li
                        key={file.id}
                        className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBF8F6] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isFolder) {
                              setSearchQuery('');
                              setFolderStack((prev) => [...prev, {id: file.id, name: file.name}]);
                            }
                          }}
                          className={`flex items-center gap-3 min-w-0 text-left flex-1 ${
                            isFolder ? 'cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span className="w-9 h-9 rounded-lg bg-[#FBF8F6] border border-[#E6DDD8] flex items-center justify-center shrink-0">
                            {getFileIcon(file.mimeType)}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {file.name}
                            </div>
                            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2">
                              {file.modifiedTime && (
                                <span>{formatDate(file.modifiedTime.slice(0, 10), lang)}</span>
                              )}
                              {!isFolder && file.size && (
                                <span className="font-mono tabular-nums">{formatBytes(file.size)}</span>
                              )}
                            </div>
                          </div>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {isJsonBackup && (
                            <button
                              type="button"
                              onClick={() => setConfirmRestore(file)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] border border-[#E6B94D] text-[#78350F] text-xs font-bold cursor-pointer hover:bg-[#FEF3C7]"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{t('পুনরুদ্ধার', 'Restore')}</span>
                            </button>
                          )}
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E6DDD8] text-slate-700 text-xs font-semibold hover:border-[#8E0B0B] hover:text-[#8E0B0B]"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{t('খুলুন', 'Open')}</span>
                            </a>
                          )}
                          {!isFolder && !isGoogleNative && (
                            <button
                              type="button"
                              onClick={() => handleDownload(file)}
                              className="p-1.5 rounded-lg bg-white border border-[#E6DDD8] text-slate-700 hover:border-[#8E0B0B] hover:text-[#8E0B0B] cursor-pointer"
                              title={t('ডাউনলোড', 'Download')}
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(file)}
                            className="p-1.5 rounded-lg bg-white border border-[#E6DDD8] text-rose-700 hover:bg-rose-50 hover:border-rose-300 cursor-pointer"
                            title={t('মুছুন', 'Delete')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal: Delete File from Google Drive */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E6DDD8] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-editorial text-lg font-bold text-slate-900">
                  {t('গুগল ড্রাইভ থেকে মুছে ফেলবেন?', 'Delete from Google Drive?')}
                </h3>
                <p className="text-sm text-slate-600 mt-1 break-words">
                  {t(
                    `আপনি কি নিশ্চিতভাবে “${confirmDelete.name}” ফাইলটি স্থায়ীভাবে মুছে ফেলতে চান? এটি পূর্বাবস্থায় ফেরানো যাবে না।`,
                    `Are you sure you want to permanently delete "${confirmDelete.name}" from Google Drive? This action cannot be undone.`
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-[#E6DDD8] text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={executeConfirmedDelete}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
              >
                {t('হ্যাঁ, মুছে ফেলুন', 'Confirm Delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal: Restore JSON Backup over Local School Data */}
      {confirmRestore && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E6DDD8] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#E6B94D] flex items-center justify-center text-[#92400E] shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-editorial text-lg font-bold text-slate-900">
                  {t('ব্যাকআপ পুনরুদ্ধার করবেন?', 'Restore backup?')}
                </h3>
                <p className="text-sm text-slate-600 mt-1 break-words">
                  {t(
                    `“${confirmRestore.name}” থেকে বিদ্যালয়ের তথ্য লোড করলে বর্তমান ব্রাউজারে সংরক্ষিত তথ্য প্রতিস্থাপিত হবে। চালিয়ে যেতে চান?`,
                    `Restoring "${confirmRestore.name}" will replace the school records currently saved in this browser. Do you want to continue?`
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRestore(null)}
                className="px-4 py-2 rounded-lg border border-[#E6DDD8] text-sm font-semibold text-slate-700 cursor-pointer"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={executeConfirmedRestore}
                className="px-4 py-2 rounded-lg bg-[#8E0B0B] hover:bg-[#6E0707] text-white text-sm font-bold cursor-pointer"
              >
                {t('হ্যাঁ, পুনরুদ্ধার করুন', 'Confirm Restore')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
