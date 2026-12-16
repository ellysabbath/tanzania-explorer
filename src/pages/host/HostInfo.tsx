import { useState } from 'react';
import {
  Edit, Save, FileText, Phone, Mail, MapPin, CreditCard, CheckCircle,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';

function Field({
  label, icon: Icon, value, disabled, onChange,
}: {
  label: string;
  icon: typeof Phone;
  value: string;
  disabled: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-savanna-900 mb-1.5 flex items-center gap-1.5">
        <Icon size={13} className="text-savanna-600" /> {label}
      </label>
      <input
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
      />
    </div>
  );
}

export default function HostInfo() {
  const { profile, updateProfile } = useHost();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(profile);

  const save = () => {
    updateProfile(form);
    setEditMode(false);
  };

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-xl sm:text-2xl font-extrabold shrink-0">
              {profile.businessName[0]}
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-lg sm:text-2xl text-savanna-900 truncate">
                {profile.businessName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1">
                {profile.verified && (
                  <CheckCircle size={14} className="text-emerald-500" />
                )}
                {profile.verified ? 'Verified Host' : 'Pending Verification'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setEditMode(!editMode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs sm:text-sm font-semibold hover:bg-savanna-100 transition shrink-0"
          >
            <Edit size={14} /> {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
            Business Bio
          </label>
          <textarea
            disabled={!editMode}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm disabled:bg-savanna-50 focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
      </div>

      {/* Business Details */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
          <FileText size={18} className="text-savanna-600" /> Business Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <Field label="Phone" icon={Phone} value={form.phone} disabled={!editMode} onChange={(v) => setForm({ ...form, phone: v })} />
          <Field label="Email" icon={Mail} value={form.email} disabled={!editMode} onChange={(v) => setForm({ ...form, email: v })} />
          <Field label="Address" icon={MapPin} value={form.address} disabled={!editMode} onChange={(v) => setForm({ ...form, address: v })} />
          <Field label="Region" icon={MapPin} value={form.region} disabled={!editMode} onChange={(v) => setForm({ ...form, region: v })} />
          <Field label="Tax ID (TIN)" icon={FileText} value={form.taxId} disabled={!editMode} onChange={(v) => setForm({ ...form, taxId: v })} />
          <Field label="License Number" icon={FileText} value={form.licenseNumber} disabled={!editMode} onChange={(v) => setForm({ ...form, licenseNumber: v })} />
        </div>
      </div>

      {/* Payout Details */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-6">
        <h3 className="font-bold text-sm sm:text-base text-savanna-900 mb-4 flex items-center gap-2">
          <CreditCard size={18} className="text-savanna-600" /> Payout Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Field label="Bank Name" icon={CreditCard} value={form.bankName} disabled={!editMode} onChange={(v) => setForm({ ...form, bankName: v })} />
          <Field label="Bank Account" icon={CreditCard} value={form.bankAccount} disabled={!editMode} onChange={(v) => setForm({ ...form, bankAccount: v })} />
          <Field label="Mobile Money" icon={Phone} value={form.mobileMoney} disabled={!editMode} onChange={(v) => setForm({ ...form, mobileMoney: v })} />
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Joined{' '}
          {new Date(profile.joinedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          })}
        </p>
      </div>

      {editMode && (
        <div className="flex gap-2">
          <button
            onClick={save}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Save size={16} /> Save Changes
          </button>
          <button
            onClick={() => {
              setForm(profile);
              setEditMode(false);
            }}
            className="px-5 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}