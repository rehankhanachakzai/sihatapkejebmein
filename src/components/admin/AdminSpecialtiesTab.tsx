import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { SPECIALTIES } from '../../data/specialties';
import { TranslationBundle } from '../../data/translations';
import { seedDefaultSpecialties, upsertSpecialty } from '../../services/adminService';
import { Language, SpecialtyRecord } from '../../types/healthcare';

interface AdminSpecialtiesTabProps {
  language: Language;
  t: TranslationBundle;
  specialties: SpecialtyRecord[];
}

export const AdminSpecialtiesTab: React.FC<AdminSpecialtiesTabProps> = ({
  language,
  t,
  specialties,
}) => {
  const [nameEn, setNameEn] = useState('');
  const [nameUr, setNameUr] = useState('');
  const [focusEn, setFocusEn] = useState('');
  const [focusUr, setFocusUr] = useState('');
  const [category, setCategory] = useState<'primary' | 'medical' | 'surgical' | 'mental-sensory'>(
    'medical'
  );
  const [busy, setBusy] = useState(false);

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedDefaultSpecialties(SPECIALTIES);
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() || !nameUr.trim()) return;
    setBusy(true);
    try {
      await upsertSpecialty({
        id: nameEn,
        nameEn,
        nameUr,
        focusEn: focusEn || `${nameEn} consultations`,
        focusUr: focusUr || `${nameUr} مشاورت`,
        category,
        isActive: true,
      });
      setNameEn('');
      setNameUr('');
      setFocusEn('');
      setFocusUr('');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (spec: SpecialtyRecord) => {
    await upsertSpecialty({
      id: spec.id,
      nameEn: spec.nameEn,
      nameUr: spec.nameUr,
      focusEn: spec.focusEn,
      focusUr: spec.focusUr,
      category: spec.category,
      isActive: !spec.isActive,
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0B2545]">
            {t.adminDashboard.specialties.title}
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer self-start"
          >
            <RefreshCw className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
            <span>{t.adminDashboard.specialties.seedBtn}</span>
          </button>
        </div>

        <form onSubmit={(e) => void handleAdd(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder={t.adminDashboard.specialties.nameEn}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            required
            value={nameUr}
            onChange={(e) => setNameUr(e.target.value)}
            placeholder={t.adminDashboard.specialties.nameUr}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            value={focusEn}
            onChange={(e) => setFocusEn(e.target.value)}
            placeholder={t.adminDashboard.specialties.focusEn}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={category}
            onChange={(e) =>
              setCategory(
                e.target.value as 'primary' | 'medical' | 'surgical' | 'mental-sensory'
              )
            }
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="primary">Primary</option>
            <option value="medical">Medical</option>
            <option value="surgical">Surgical</option>
            <option value="mental-sensory">Mental & Sensory</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
          >
            {t.adminDashboard.specialties.saveBtn}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {specialties.map((spec) => (
          <div
            key={spec.id}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-400">{spec.id}</span>
                <span
                  className={`text-xs font-bold ${
                    spec.isActive ? 'text-[#0D9488]' : 'text-slate-500'
                  }`}
                >
                  {spec.isActive
                    ? t.adminDashboard.doctors.activeStatus
                    : t.adminDashboard.doctors.inactiveStatus}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#0B2545] mt-1">
                {language === 'ur' ? spec.nameUr : spec.nameEn}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {language === 'ur' ? spec.focusUr : spec.focusEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleToggle(spec)}
              className="w-full py-1.5 text-xs font-medium text-[#0B2545] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
            >
              {spec.isActive
                ? t.adminDashboard.doctors.deactivate
                : t.adminDashboard.doctors.activate}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
