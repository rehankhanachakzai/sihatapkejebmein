import React, { useState } from 'react';
import { Edit3, Search, X } from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import { updateDoctorByAdmin } from '../../services/adminService';
import {
  CityRecord,
  DirectoryDoctorRecord,
  Language,
  SpecialtyItem,
} from '../../types/healthcare';
import { filterAdminDoctors } from '../../utils/adminSystem';
import { formatCityName, getSpecialtyById } from '../../utils/filtering';

interface AdminDoctorsTabProps {
  language: Language;
  t: TranslationBundle;
  doctors: DirectoryDoctorRecord[];
  specialties: SpecialtyItem[];
  cities: CityRecord[];
}

export const AdminDoctorsTab: React.FC<AdminDoctorsTabProps> = ({
  language,
  t,
  doctors,
  specialties,
  cities,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [editingDoctor, setEditingDoctor] = useState<DirectoryDoctorRecord | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameUr, setNameUr] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [cityId, setCityId] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [experience, setExperience] = useState('');
  const [availabilityEn, setAvailabilityEn] = useState('');
  const [availabilityUr, setAvailabilityUr] = useState('');
  const [bioEn, setBioEn] = useState('');
  const [bioUr, setBioUr] = useState('');
  const [fee, setFee] = useState('1500');
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = filterAdminDoctors(doctors, searchQuery, cityFilter, specialtyFilter);

  const startEdit = (doc: DirectoryDoctorRecord) => {
    setEditingDoctor(doc);
    setNameEn(doc.nameEn);
    setNameUr(doc.nameUr);
    setSpecialtyId(doc.specialtyId);
    setCityId(doc.cityId);
    setQualifications(doc.qualifications);
    setExperience(doc.experience);
    setAvailabilityEn(doc.availabilityEn);
    setAvailabilityUr(doc.availabilityUr);
    setBioEn(doc.bioEn);
    setBioUr(doc.bioUr);
    setFee(String(doc.consultationFeePkr));
    setIsActive(doc.isActive);
    setError(null);
  };

  const handleToggleActive = async (doc: DirectoryDoctorRecord) => {
    await updateDoctorByAdmin(doc.id, {
      nameEn: doc.nameEn,
      nameUr: doc.nameUr,
      specialtyId: doc.specialtyId,
      cityId: doc.cityId,
      qualifications: doc.qualifications,
      experience: doc.experience,
      availabilityEn: doc.availabilityEn,
      availabilityUr: doc.availabilityUr,
      bioEn: doc.bioEn,
      bioUr: doc.bioUr,
      consultationFeePkr: doc.consultationFeePkr,
      isActive: !doc.isActive,
      isVerifiedByAdmin: doc.isVerifiedByAdmin,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;
    setBusy(true);
    setError(null);
    try {
      await updateDoctorByAdmin(editingDoctor.id, {
        nameEn,
        nameUr,
        specialtyId,
        cityId,
        qualifications,
        experience,
        availabilityEn,
        availabilityUr,
        bioEn,
        bioUr,
        consultationFeePkr: Number(fee) || 0,
        isActive,
        isVerifiedByAdmin: editingDoctor.isVerifiedByAdmin,
      });
      setEditingDoctor(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0B2545]">{t.adminDashboard.doctors.title}</h2>
          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.adminDashboard.doctors.searchPlaceholder}
                className="ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">{t.adminDashboard.doctors.allCities}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'ur' ? c.nameUr : c.nameEn}
                </option>
              ))}
            </select>

            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">{t.adminDashboard.doctors.allSpecialties}</option>
              {specialties.map((s) => (
                <option key={s.id} value={s.id}>
                  {language === 'ur' ? s.nameUr : s.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            {t.adminDashboard.doctors.emptyText}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((doc) => {
              const spec = getSpecialtyById(specialties, doc.specialtyId);
              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          doc.isActive ? 'text-[#0D9488]' : 'text-slate-500'
                        }`}
                      >
                        {doc.isActive
                          ? t.adminDashboard.doctors.activeStatus
                          : t.adminDashboard.doctors.inactiveStatus}
                      </p>
                      <h3 className="text-base font-bold text-[#0B2545]">
                        {language === 'ur' ? doc.nameUr : doc.nameEn}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {(language === 'ur' ? spec?.nameUr : spec?.nameEn) || doc.specialtyId} ·{' '}
                        {formatCityName(doc.cityId, language, cities)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#0B2545] tabular-nums shrink-0">
                      PKR {doc.consultationFeePkr.toLocaleString()}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600">{doc.qualifications}</p>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(doc)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0B2545] bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      {doc.isActive
                        ? t.adminDashboard.doctors.deactivate
                        : t.adminDashboard.doctors.activate}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(doc)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.adminDashboard.doctors.editDoctor}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editingDoctor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2545]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-lg font-bold text-[#0B2545]">
                {t.adminDashboard.doctors.editDoctor}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDoctor(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="p-5 space-y-4 text-sm">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Name (EN)
                  </label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Name (UR)
                  </label>
                  <input
                    type="text"
                    required
                    value={nameUr}
                    onChange={(e) => setNameUr(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Specialty
                  </label>
                  <select
                    value={specialtyId}
                    onChange={(e) => setSpecialtyId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>
                        {language === 'ur' ? s.nameUr : s.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    City
                  </label>
                  <select
                    value={cityId}
                    onChange={(e) => setCityId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'ur' ? c.nameUr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Consultation Fee (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    dir="ltr"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Experience
                  </label>
                  <input
                    type="text"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                  Qualifications
                </label>
                <input
                  type="text"
                  required
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Availability (EN)
                  </label>
                  <input
                    type="text"
                    required
                    value={availabilityEn}
                    onChange={(e) => setAvailabilityEn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Availability (UR)
                  </label>
                  <input
                    type="text"
                    required
                    value={availabilityUr}
                    onChange={(e) => setAvailabilityUr(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Bio (EN)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={bioEn}
                    onChange={(e) => setBioEn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    Bio (UR)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={bioUr}
                    onChange={(e) => setBioUr(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#0B2545]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#0D9488]"
                />
                <span>{t.adminDashboard.doctors.activeStatus}</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  {t.dashboard.actions.cancelEdit}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                >
                  {t.adminDashboard.doctors.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
