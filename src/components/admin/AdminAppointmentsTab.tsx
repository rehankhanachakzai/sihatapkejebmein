import React, { useState } from 'react';
import { Edit3, Search, X } from 'lucide-react';
import { TranslationBundle } from '../../data/translations';
import { updateAppointmentByAdmin } from '../../services/adminService';
import {
  AppointmentRecord,
  AppointmentStatus,
  Language,
} from '../../types/healthcare';
import { filterAdminAppointments } from '../../utils/adminSystem';

interface AdminAppointmentsTabProps {
  language: Language;
  t: TranslationBundle;
  appointments: AppointmentRecord[];
}

export const AdminAppointmentsTab: React.FC<AdminAppointmentsTabProps> = ({
  language,
  t,
  appointments,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [editing, setEditing] = useState<AppointmentRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<AppointmentStatus>('upcoming');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = filterAdminAppointments(appointments, searchQuery, statusFilter);

  const openManage = (appt: AppointmentRecord) => {
    setEditing(appt);
    setNextStatus(appt.status);
    setPreferredDate(appt.preferredDate);
    setPreferredSlot(appt.preferredSlot);
    setNotes(appt.notes);
    setResolutionNote(appt.adminResolutionNote ?? '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await updateAppointmentByAdmin(editing.id, {
        status: nextStatus,
        preferredDate,
        preferredSlot,
        notes,
        adminResolutionNote: resolutionNote,
      });
      setEditing(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0B2545]">
            {t.adminDashboard.appointments.title}
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.adminDashboard.appointments.searchPlaceholder}
                className="w-full sm:w-64 ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | AppointmentStatus)
              }
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">{t.adminDashboard.appointments.allStatuses}</option>
              <option value="upcoming">{t.dashboard.statusLabels.upcoming}</option>
              <option value="completed">{t.dashboard.statusLabels.completed}</option>
              <option value="missed">{t.dashboard.statusLabels.missed}</option>
              <option value="cancelled">{t.dashboard.statusLabels.cancelled}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            {t.adminDashboard.appointments.emptyText}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pe-3 text-start font-semibold">
                    {t.adminDashboard.appointments.idLabel}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.appointments.patientLabel}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.appointments.doctorLabel}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.appointments.dateTimeLabel}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.appointments.feeLabel}
                  </th>
                  <th className="py-3 px-3 text-start font-semibold">
                    {t.adminDashboard.appointments.statusLabel}
                  </th>
                  <th className="py-3 ps-3 text-end font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pe-3 font-mono text-xs text-slate-600" dir="ltr">
                      <p>{appt.id.slice(0, 10)}</p>
                      <p className="text-[11px] text-[#0D9488]">{appt.consultationRoomId}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-[#0B2545]">
                        {appt.patientName || appt.patientId}
                      </p>
                      {appt.patientContact && (
                        <p className="text-xs text-slate-500" dir="ltr">
                          {appt.patientContact}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">
                      {language === 'ur' ? appt.doctorNameUr : appt.doctorNameEn}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-700">
                      <span dir="ltr" className="tabular-nums font-medium">
                        {appt.preferredDate}
                      </span>
                      <p className="text-slate-500">{appt.preferredSlot}</p>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#0B2545] tabular-nums">
                      PKR {appt.consultationFeePkr.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-xs font-bold uppercase ${
                          appt.status === 'completed'
                            ? 'text-[#0D9488]'
                            : appt.status === 'cancelled'
                            ? 'text-red-700'
                            : appt.status === 'missed'
                            ? 'text-orange-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </td>
                    <td className="py-3.5 ps-3 text-end">
                      <button
                        type="button"
                        onClick={() => openManage(appt)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.adminDashboard.appointments.manageBtn}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2545]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-lg font-bold text-[#0B2545]">
                {t.adminDashboard.appointments.manageBtn}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSave(e)} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    {t.adminDashboard.appointments.statusLabel}
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as AppointmentStatus)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="upcoming">{t.dashboard.statusLabels.upcoming}</option>
                    <option value="completed">{t.dashboard.statusLabels.completed}</option>
                    <option value="missed">{t.dashboard.statusLabels.missed}</option>
                    <option value="cancelled">{t.dashboard.statusLabels.cancelled}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                    {t.dashboard.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                  {t.dashboard.slotLabel}
                </label>
                <input
                  type="text"
                  required
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                  {t.dashboard.notesLabel}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                  {t.adminDashboard.appointments.resolutionNoteLabel}
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  {t.dashboard.actions.cancelEdit}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                >
                  {t.adminDashboard.appointments.saveResolution}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
