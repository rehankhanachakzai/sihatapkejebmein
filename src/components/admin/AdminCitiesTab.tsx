import React, { useState } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import { seedDefaultCities, upsertCity } from '../../services/adminService';
import { CityRecord, Language } from '../../types/healthcare';

interface AdminCitiesTabProps {
  language: Language;
  t: TranslationBundle;
  cities: CityRecord[];
}

export const AdminCitiesTab: React.FC<AdminCitiesTabProps> = ({
  language,
  t,
  cities,
}) => {
  const [nameEn, setNameEn] = useState('');
  const [nameUr, setNameUr] = useState('');
  const [province, setProvince] = useState('Balochistan');
  const [busy, setBusy] = useState(false);

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedDefaultCities();
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() || !nameUr.trim()) return;
    setBusy(true);
    try {
      await upsertCity({
        id: nameEn,
        nameEn,
        nameUr,
        province: province || 'Balochistan',
        isActive: true,
      });
      setNameEn('');
      setNameUr('');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (city: CityRecord) => {
    await upsertCity({
      id: city.id,
      nameEn: city.nameEn,
      nameUr: city.nameUr,
      province: city.province,
      isActive: !city.isActive,
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0B2545]">{t.adminDashboard.cities.title}</h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B2545] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer self-start"
          >
            <RefreshCw className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
            <span>{t.adminDashboard.cities.seedBtn}</span>
          </button>
        </div>

        <form onSubmit={(e) => void handleAdd(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder={t.adminDashboard.cities.nameEn}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            required
            value={nameUr}
            onChange={(e) => setNameUr(e.target.value)}
            placeholder={t.adminDashboard.cities.nameUr}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="text"
            required
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            placeholder={t.adminDashboard.cities.province}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
          >
            {t.adminDashboard.cities.saveBtn}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cities.map((city) => (
          <div
            key={city.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-[#0B2545]">
                    {language === 'ur' ? city.nameUr : city.nameEn}
                  </h3>
                  <p className="text-xs text-slate-500">{city.province}</p>
                </div>
              </div>
              <span
                className={`text-xs font-bold ${
                  city.isActive ? 'text-[#0D9488]' : 'text-slate-500'
                }`}
              >
                {city.isActive
                  ? t.adminDashboard.doctors.activeStatus
                  : t.adminDashboard.doctors.inactiveStatus}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleToggle(city)}
              className="w-full py-1.5 text-xs font-medium text-[#0B2545] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
            >
              {city.isActive
                ? t.adminDashboard.doctors.deactivate
                : t.adminDashboard.doctors.activate}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
