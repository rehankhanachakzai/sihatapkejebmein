import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  LockKeyhole,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TranslationBundle } from '../data/translations';
import {
  submitDoctorApplication,
  subscribeMyDoctorApplications,
} from '../services/adminService';
import {
  DoctorApplicationRecord,
  DocumentAttachmentMeta,
  Language,
  PageId,
} from '../types/healthcare';
import { validateFullDoctorApplication } from '../utils/adminSystem';
import { formatCityName, getSpecialtyById } from '../utils/filtering';

interface JoinDoctorPageProps {
  language: Language;
  t: TranslationBundle;
  onNavigate?: (page: PageId) => void;
}

export const JoinDoctorPage: React.FC<JoinDoctorPageProps> = ({ language, t, onNavigate }) => {
  const {
    user,
    authBusy,
    patientProfile,
    isAccountDeactivated,
    isDoctor,
    signInWithGoogle,
    activeSpecialties,
    activeCities,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityId, setCityId] = useState(activeCities[0]?.id || 'quetta');
  const [specialtyId, setSpecialtyId] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [university, setUniversity] = useState('');
  const [graduationYear, setGraduationYear] = useState('2018');
  const [experience, setExperience] = useState('');
  const [pmdcNumber, setPmdcNumber] = useState('');

  const [docType, setDocType] = useState<DocumentAttachmentMeta['type']>('pmdc');
  const [docNote, setDocNote] = useState('');
  const [submittedDocuments, setSubmittedDocuments] = useState<DocumentAttachmentMeta[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const [myApps, setMyApps] = useState<DoctorApplicationRecord[]>([]);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
    if ((patientProfile?.displayName || user?.displayName) && !fullName) {
      setFullName(patientProfile?.displayName || user?.displayName || '');
    }
    if (patientProfile?.phone && !phone) {
      setPhone(patientProfile.phone);
    }
  }, [user?.email, user?.displayName, patientProfile?.displayName, patientProfile?.phone]);

  useEffect(() => {
    if (!user) {
      setMyApps([]);
      return;
    }
    const unsub = subscribeMyDoctorApplications(
      user.uid,
      setMyApps,
      (err) => console.warn('My doctor applications subscription error:', err.message)
    );
    return () => unsub();
  }, [user]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (submittedDocuments.length >= 5) return;

    setSubmittedDocuments((prev) => [
      ...prev,
      {
        type: docType,
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
        referenceNote: docNote.trim() || `${docType.toUpperCase()} uploaded`,
      },
    ]);
    setDocNote('');
    e.target.value = '';
  };

  const handleAddDocumentReference = () => {
    if (submittedDocuments.length >= 5) return;
    const label = docNote.trim() || `${docType.toUpperCase()}-credential-reference.pdf`;
    setSubmittedDocuments((prev) => [
      ...prev,
      {
        type: docType,
        fileName: label,
        mimeType: 'application/pdf',
        sizeBytes: 0,
        referenceNote: docNote.trim() || `${docType.toUpperCase()} document reference`,
      },
    ]);
    setDocNote('');
  };

  const handleRemoveDocument = (index: number) => {
    setSubmittedDocuments((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    if (isAccountDeactivated) {
      setSubmitError(t.joinDoctorPage.deactivatedBody);
      return;
    }

    const parsedYear = Number(graduationYear);
    const res = validateFullDoctorApplication({
      fullName,
      phone,
      email,
      cityId,
      specialtyId,
      qualifications,
      university,
      graduationYear: parsedYear,
      experience,
      pmdcNumber,
      submittedDocuments,
    });

    if (!res.valid) {
      setErrors(res.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const appId = await submitDoctorApplication(user.uid, {
        fullName,
        phone,
        email,
        cityId,
        specialtyId,
        qualifications,
        university,
        graduationYear: parsedYear,
        experience,
        pmdcNumber,
        submittedDocuments,
      });
      setSubmittedAppId(appId);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName(user?.displayName || '');
    setPhone('');
    setEmail(user?.email || '');
    setCityId(activeCities[0]?.id || 'quetta');
    setSpecialtyId('');
    setQualifications('');
    setUniversity('');
    setGraduationYear('2018');
    setExperience('');
    setPmdcNumber('');
    setSubmittedDocuments([]);
    setErrors({});
    setSubmitError(null);
    setSubmittedAppId(null);
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B2545]">{t.joinDoctorPage.title}</h1>
          <p className="text-base sm:text-lg text-slate-600">{t.joinDoctorPage.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Benefits & Applicant Status Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#0B2545]">{t.joinDoctorPage.benefitsTitle}</h2>
              <div className="space-y-4">
                {t.joinDoctorPage.benefits.map((item, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs font-bold text-[#0D9488] tabular-nums">0{idx + 1}.</p>
                    <h3 className="text-base font-bold text-[#0B2545] mt-1">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {user && myApps.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h2 className="text-base font-bold text-[#0B2545] border-b border-slate-100 pb-3">
                  {t.joinDoctorPage.myAppsTitle}
                </h2>
                <div className="space-y-3">
                  {myApps.map((app) => {
                    const spec = getSpecialtyById(activeSpecialties, app.specialtyId);
                    const specLabel = language === 'ur' ? spec?.nameUr : spec?.nameEn;
                    return (
                      <div
                        key={app.id}
                        className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0B2545]">{app.fullName}</span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              app.status === 'APPROVED'
                                ? 'text-[#0D9488]'
                                : app.status === 'REJECTED'
                                ? 'text-red-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {app.status === 'APPROVED' && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {app.status === 'REJECTED' && (
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {app.status === 'PENDING' && (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{t.joinDoctorPage.statusLabels[app.status]}</span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {specLabel || app.specialtyId} ·{' '}
                          {formatCityName(app.cityId, language, activeCities)} · PMDC:{' '}
                          <span dir="ltr" className="font-medium">
                            {app.pmdcNumber}
                          </span>
                        </p>
                        {app.status === 'REJECTED' && app.rejectionReason && (
                          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2 mt-1">
                            <span className="font-semibold">
                              {t.joinDoctorPage.rejectionReasonLabel}:{' '}
                            </span>
                            {app.rejectionReason}
                          </p>
                        )}
                        {app.status === 'APPROVED' && onNavigate && (
                          <button
                            type="button"
                            onClick={() => onNavigate('doctor-dashboard')}
                            className="mt-1.5 inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                          >
                            {t.nav.doctorDashboard}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {isDoctor && onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('doctor-dashboard')}
                    className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.nav.doctorDashboard}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Onboarding Form Column */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {!user ? (
              <div className="py-8 text-center space-y-5">
                <div className="w-12 h-12 rounded-xl bg-[#0B2545]/5 border border-slate-200 flex items-center justify-center mx-auto">
                  <LockKeyhole className="w-6 h-6 text-[#0B2545]" aria-hidden="true" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-xl font-bold text-[#0B2545]">
                    {t.joinDoctorPage.signInGateTitle}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {t.joinDoctorPage.signInGateBody}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authBusy ? t.dashboard.signingIn : t.joinDoctorPage.signInBtn}
                </button>
              </div>
            ) : isAccountDeactivated ? (
              <div role="alert" className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6 text-red-700" aria-hidden="true" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-xl font-bold text-red-800">
                    {t.joinDoctorPage.deactivatedTitle}
                  </h2>
                  <p className="text-sm text-red-700 leading-relaxed">
                    {t.joinDoctorPage.deactivatedBody}
                  </p>
                </div>
              </div>
            ) : submittedAppId ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#0D9488] mx-auto" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#0B2545]">
                  {t.joinDoctorPage.successTitle}
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  {t.joinDoctorPage.successBody}
                </p>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-start text-sm max-w-md mx-auto space-y-1.5">
                  <p>
                    <span className="text-slate-500">Application ID:</span>{' '}
                    <span dir="ltr" className="font-mono text-xs text-[#0B2545]">
                      {submittedAppId}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">{t.joinDoctorPage.fullName}:</span>{' '}
                    <span className="font-semibold text-[#0B2545]">{fullName}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">{t.joinDoctorPage.licenseLabel}:</span>{' '}
                    <span dir="ltr" className="font-semibold text-[#0B2545]">
                      {pmdcNumber}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                >
                  {t.joinDoctorPage.submitAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
                <div className="space-y-1 border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-bold text-[#0B2545]">
                    {t.joinDoctorPage.formTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {t.joinDoctorPage.formSubtitle}
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-doc-name"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.fullName}
                    </label>
                    <input
                      id="join-doc-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.joinDoctorPage.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.fullName as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-doc-phone"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.phoneLabel}
                    </label>
                    <input
                      id="join-doc-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.joinDoctorPage.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.phone as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-doc-email"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.emailLabel}
                    </label>
                    <input
                      id="join-doc-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.joinDoctorPage.emailPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.email as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-doc-city"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.city}
                    </label>
                    <select
                      id="join-doc-city"
                      value={cityId}
                      onChange={(e) => setCityId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488]"
                    >
                      {activeCities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {language === 'ur' ? c.nameUr : c.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-doc-specialty"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.specialty}
                    </label>
                    <select
                      id="join-doc-specialty"
                      value={specialtyId}
                      onChange={(e) => setSpecialtyId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0D9488]"
                    >
                      <option value="">{t.joinDoctorPage.selectSpecialty}</option>
                      {activeSpecialties.map((spec) => (
                        <option key={spec.id} value={spec.id}>
                          {language === 'ur' ? spec.nameUr : spec.nameEn}
                        </option>
                      ))}
                    </select>
                    {errors.specialtyId && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.specialtyId as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-doc-qualifications"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.qualificationsLabel}
                    </label>
                    <input
                      id="join-doc-qualifications"
                      type="text"
                      value={qualifications}
                      onChange={(e) => setQualifications(e.target.value)}
                      placeholder={t.joinDoctorPage.qualificationsPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.qualifications && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.qualifications as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-doc-university"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.universityLabel}
                    </label>
                    <input
                      id="join-doc-university"
                      type="text"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder={t.joinDoctorPage.universityPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.university && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.university as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-doc-grad-year"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.graduationYearLabel}
                    </label>
                    <input
                      id="join-doc-grad-year"
                      type="number"
                      min={1950}
                      max={2035}
                      dir="ltr"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder={t.joinDoctorPage.graduationYearPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488] tabular-nums"
                    />
                    {errors.graduationYear && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.graduationYear as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="join-doc-exp"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.experienceLabel}
                    </label>
                    <input
                      id="join-doc-exp"
                      type="text"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder={t.joinDoctorPage.experiencePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.experience && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.experience as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="join-doc-license"
                      className="block text-sm font-medium text-[#0B2545] mb-1.5"
                    >
                      {t.joinDoctorPage.licenseLabel}
                    </label>
                    <input
                      id="join-doc-license"
                      type="text"
                      dir="ltr"
                      value={pmdcNumber}
                      onChange={(e) => setPmdcNumber(e.target.value)}
                      placeholder={t.joinDoctorPage.licensePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D9488]"
                    />
                    {errors.pmdcNumber && (
                      <p className="text-xs text-red-600 mt-1">
                        {t.validation[errors.pmdcNumber as keyof typeof t.validation]}
                      </p>
                    )}
                  </div>
                </div>

                {/* Protected Document Attachments */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0B2545]">
                      {t.joinDoctorPage.documentsLabel}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{t.joinDoctorPage.documentsHelp}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <select
                      aria-label={t.joinDoctorPage.documentsLabel}
                      value={docType}
                      onChange={(e) =>
                        setDocType(e.target.value as DocumentAttachmentMeta['type'])
                      }
                      className="sm:col-span-4 px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="pmdc">{t.joinDoctorPage.docTypes.pmdc}</option>
                      <option value="degree">{t.joinDoctorPage.docTypes.degree}</option>
                      <option value="cnic">{t.joinDoctorPage.docTypes.cnic}</option>
                      <option value="other">{t.joinDoctorPage.docTypes.other}</option>
                    </select>

                    <input
                      type="text"
                      value={docNote}
                      onChange={(e) => setDocNote(e.target.value)}
                      placeholder={t.joinDoctorPage.docNotePlaceholder}
                      className="sm:col-span-5 px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white"
                    />

                    <div className="sm:col-span-3 flex items-center gap-1.5">
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B2545] bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                        <span>File</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={handleFilePick}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleAddDocumentReference}
                        aria-label={t.joinDoctorPage.addDocBtn}
                        className="inline-flex items-center justify-center px-2.5 py-2 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {submittedDocuments.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {submittedDocuments.map((docItem, idx) => (
                        <li
                          key={`${docItem.fileName}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0B2545] truncate">
                                {t.joinDoctorPage.docTypes[docItem.type]} — {docItem.fileName}
                              </p>
                              {docItem.referenceNote && (
                                <p className="text-slate-500 truncate">{docItem.referenceNote}</p>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveDocument(idx)}
                            className="inline-flex items-center gap-1 text-red-600 hover:underline shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.joinDoctorPage.removeDoc}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {errors.submittedDocuments && (
                    <p className="text-xs text-red-600">
                      {t.validation[errors.submittedDocuments as keyof typeof t.validation]}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? t.joinDoctorPage.submittingBtn : t.joinDoctorPage.submitBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
