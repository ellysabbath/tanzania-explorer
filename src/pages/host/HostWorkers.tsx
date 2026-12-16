import { useState, useMemo } from 'react';
import {
  Users, Plus, Edit, Trash2, Phone, Mail, DollarSign, Calendar,
  X, Save, MapPin, Search, Filter, Briefcase,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { workerRoles, shiftOptions } from '../../data/hostData';
import { formatMoney, uid } from '../../lib/utils';
import type { Worker } from '../../types';

export default function HostWorkers() {
  const { properties, workers, addWorker, updateWorker, deleteWorker } = useHost();
  const { currency } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return workers.filter((w) => {
      if (query && !w.name.toLowerCase().includes(query.toLowerCase()) &&
          !w.phone.includes(query)) return false;
      if (roleFilter !== 'all' && w.role !== roleFilter) return false;
      if (statusFilter !== 'all' && w.status !== statusFilter) return false;
      if (propertyFilter !== 'all' && w.propertyId !== propertyFilter) return false;
      return true;
    });
  }, [workers, query, roleFilter, statusFilter, propertyFilter]);

  const activeWorkers = workers.filter((w) => w.status === 'active');
  const totalSalaries = activeWorkers.reduce((s, w) => s + w.salary, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg sm:text-xl text-savanna-900">
            Workers ({workers.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage staff, roles, shifts & salaries
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-savanna-600 text-white text-xs sm:text-sm font-semibold hover:bg-savanna-700 transition self-start sm:self-auto"
        >
          <Plus size={16} /> Add Worker
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
          <div className="text-xs text-slate-500">Total workers</div>
          <div className="text-xl sm:text-2xl font-extrabold text-savanna-900">
            {workers.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
          <div className="text-xs text-slate-500">Active</div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-700">
            {activeWorkers.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
          <div className="text-xs text-slate-500">On leave</div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-700">
            {workers.filter((w) => w.status === 'on-leave').length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
          <div className="text-xs text-slate-500">Monthly salaries</div>
          <div className="text-base sm:text-lg font-extrabold text-savanna-900">
            {formatMoney(totalSalaries, currency)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or phone..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          >
            <option value="all">All Properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          >
            <option value="all">All Roles</option>
            {workerRoles.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="on-leave">On Leave</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>
      </div>

      {/* Workers list */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Users size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">
            {workers.length === 0
              ? 'No workers yet. Add your first staff member.'
              : 'No workers match your filters.'}
          </p>
          {workers.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
            >
              <Plus size={16} /> Add Worker
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filtered.map((w) => {
            const prop = properties.find((p) => p.id === w.propertyId);
            return (
              <div
                key={w.id}
                className="bg-white rounded-2xl border border-savanna-200 p-4 flex flex-col"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={w.photo ?? `https://i.pravatar.cc/150?u=${w.id}`}
                    alt={w.name}
                    className="w-14 h-14 rounded-xl object-cover ring-2 ring-savanna-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-savanna-900 truncate">
                        {w.name}
                      </h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                          w.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : w.status === 'on-leave'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>
                    <div className="text-xs text-savanna-700 font-semibold capitalize flex items-center gap-1 mt-0.5">
                      <Briefcase size={12} /> {w.role.replace('-', ' ')}
                    </div>
                    {prop && (
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={11} /> {prop.name}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Phone size={12} className="text-savanna-600" /> {w.phone}
                  </div>
                  {w.email && (
                    <div className="flex items-center gap-1.5 text-slate-600 truncate">
                      <Mail size={12} className="text-savanna-600" /> {w.email}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Calendar size={12} className="text-savanna-600" />
                    <span className="capitalize">{w.shift.replace('-', ' ')}</span>
                    <span className="text-slate-400">· since {w.startDate}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-savanna-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-500">Salary</div>
                    <div className="font-extrabold text-savanna-900">
                      {formatMoney(w.salary, currency)}
                      <span className="text-xs text-slate-500 font-normal">/mo</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditing(w)}
                      className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-600 transition"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove ${w.name} from staff?`)) deleteWorker(w.id);
                      }}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {w.notes && (
                  <div className="mt-2 text-[11px] text-slate-500 italic">
                    Note: {w.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(showForm || editing) && (
        <WorkerFormModal
          worker={editing}
          properties={properties}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={(w) => {
            if (editing) updateWorker(w);
            else addWorker(w);
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

/* ---- Worker form modal ---- */
function WorkerFormModal({
  worker,
  properties,
  onClose,
  onSave,
}: {
  worker: Worker | null;
  properties: import('../../types').HostProperty[];
  onClose: () => void;
  onSave: (w: Worker) => void;
}) {
  const [form, setForm] = useState<Worker>(
    worker || {
      id: uid(),
      hostId: 'host1',
      propertyId: properties[0]?.id ?? '',
      name: '',
      role: 'housekeeper',
      phone: '',
      email: '',
      photo: '',
      salary: 200,
      shift: 'morning',
      startDate: new Date().toISOString().split('T')[0],
      status: 'active',
    }
  );

  const handleSave = () => {
    if (!form.name.trim()) return alert('Name required');
    if (!form.phone.trim()) return alert('Phone required');
    if (!form.propertyId) return alert('Select a property');
    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-savanna-200 shrink-0">
          <h2 className="font-extrabold text-base sm:text-lg text-savanna-900">
            {worker ? 'Edit Worker' : 'Add New Worker'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Full Name *
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. John Mollel"
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Role *
              </label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as Worker['role'] })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                {workerRoles.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Property *
              </label>
              <select
                value={form.propertyId}
                onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Phone *
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+255 754 000 000"
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="worker@example.com"
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Photo URL (optional)
            </label>
            <input
              value={form.photo}
              onChange={(e) => setForm({ ...form, photo: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Monthly Salary (USD)
              </label>
              <input
                type="number"
                min={0}
                value={form.salary}
                onChange={(e) =>
                  setForm({ ...form, salary: Number(e.target.value) })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Shift
              </label>
              <select
                value={form.shift}
                onChange={(e) =>
                  setForm({ ...form, shift: e.target.value as Worker['shift'] })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                {shiftOptions.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Worker['status'] })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                <option value="active">Active</option>
                <option value="on-leave">On Leave</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Notes (optional)
            </label>
            <textarea
              value={form.notes ?? ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="e.g. Back on 15 Feb"
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>
        </div>

        <div className="flex gap-2 p-4 border-t border-savanna-200 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Save size={16} /> {worker ? 'Save Changes' : 'Add Worker'}
          </button>
        </div>
      </div>
    </div>
  );
}