import { useState, useMemo } from 'react';
import {
  Users, Search, Filter, ChevronRight, User as UserIcon,
  Building2, Shield, Briefcase, Compass, Mail, Globe, Wallet,
  Heart, Users as UsersIcon, Monitor, Smartphone, Tablet,
  MapPin, Clock, Activity, X, Eye, Trash2, ChevronDown,
  ChevronUp, History, Calendar, ExternalLink, CheckCircle,
  Globe2, Star, Ticket, Route, MessageCircle,
} from 'lucide-react';
import { useUsers } from '../../context/UsersContext';
import { useActivity } from '../../context/ActivityContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import { formatMoney } from '../../lib/utils';
import AdminPage from './AdminPage';
import type { User, UserDevice } from '../../types';

/* ================================================================== */
/*  HELPERS                                                            */
/* ================================================================== */

const roleInfo: Record<
  string,
  { label: string; icon: typeof Shield; color: string; bg: string }
> = {
  admin:   { label: 'Admin',   icon: Shield,    color: 'text-savanna-700', bg: 'bg-savanna-100' },
  host:    { label: 'Host',    icon: Building2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
  guide:   { label: 'Guide',   icon: Briefcase, color: 'text-pink-700',    bg: 'bg-pink-100' },
  tourist: { label: 'Tourist', icon: Compass,   color: 'text-ocean-700',   bg: 'bg-ocean-100' },
};

const deviceIcons = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
  other: Monitor,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  return new Date(iso).toLocaleDateString();
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function AdminUsers() {
  const { users, getUserDevices } = useUsers();
  const { activities, getUserActivities } = useActivity();
  const { user: currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | User['role']>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (roleFilter !== 'all' && u.role !== roleFilter) return false;
        if (
          searchQuery &&
          !u.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !u.email.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [users, roleFilter, searchQuery]
  );

  /* stats */
  const totalUsers = users.length;
  const totalAdmins = users.filter((u) => u.role === 'admin').length;
  const totalHosts = users.filter((u) => u.role === 'host').length;
  const totalGuides = users.filter((u) => u.role === 'guide').length;
  const totalTourists = users.filter((u) => u.role === 'tourist').length;

  /* role chips */
  const roleCounts = {
    all: totalUsers,
    admin: totalAdmins,
    host: totalHosts,
    guide: totalGuides,
    tourist: totalTourists,
  };

  return (
    <AdminPage
      title="Users"
      description="View all users, their profiles, actions & devices"
      icon={Users}
    >
      <div className="space-y-5">
        {/* ============ STAT CARDS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <StatCard label="Total Users" value={totalUsers} icon={Users} color="bg-savanna-100 text-savanna-700" />
          <StatCard label="Admins" value={totalAdmins} icon={Shield} color="bg-emerald-100 text-emerald-700" />
          <StatCard label="Hosts" value={totalHosts} icon={Building2} color="bg-blue-100 text-blue-700" />
          <StatCard label="Guides" value={totalGuides} icon={Briefcase} color="bg-pink-100 text-pink-700" />
          <StatCard label="Tourists" value={totalTourists} icon={Compass} color="bg-ocean-100 text-ocean-700" />
        </div>

        {/* ============ FILTERS ============ */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-slate-500" />
            {(['all', 'admin', 'host', 'guide', 'tourist'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition inline-flex items-center gap-1.5 ${
                  roleFilter === r
                    ? 'bg-savanna-600 text-white'
                    : 'bg-white text-savanna-800 border border-savanna-200 hover:bg-savanna-50'
                }`}
              >
                {r === 'all' ? 'All' : r}
                <span
                  className={`text-[10px] px-1.5 rounded-full ${
                    roleFilter === r
                      ? 'bg-white/20 text-white'
                      : 'bg-savanna-100 text-savanna-700'
                  }`}
                >
                  {roleCounts[r]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ============ USERS LIST ============ */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
            <Users size={40} className="mx-auto text-savanna-300 mb-3" />
            <p className="text-slate-500 text-sm">
              No users match this filter.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-savanna-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-savanna-900">
                Users ({filtered.length})
              </h3>
              <span className="text-xs text-slate-500">
                Click a user to view details
              </span>
            </div>

            <div className="divide-y divide-savanna-100">
              {filtered.map((u) => {
                const info = roleInfo[u.role];
                const RoleIcon = info.icon;
                const devices = getUserDevices(u.id);
                const userActs = getUserActivities(u.id);
                const lastActivity = userActs[0];

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="w-full text-left px-4 py-3 hover:bg-savanna-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shrink-0 bg-gradient-to-br from-savanna-500 to-amber-600`}
                      >
                        {u.name[0]?.toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-savanna-900 truncate">
                            {u.name}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${info.bg} ${info.color}`}
                          >
                            <RoleIcon size={10} />
                            {info.label}
                          </span>
                          {u.id === currentUser?.id && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                          <Mail size={11} /> {u.email}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500 shrink-0">
                        <div className="text-center">
                          <div className="font-bold text-savanna-900">
                            {devices.length}
                          </div>
                          <div className="text-[10px]">Devices</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-savanna-900">
                            {userActs.length}
                          </div>
                          <div className="text-[10px]">Actions</div>
                        </div>
                      </div>

                      {/* Last activity */}
                      <div className="hidden lg:block text-right text-xs text-slate-500 shrink-0 w-32">
                        {lastActivity ? (
                          <>
                            <div className="truncate">
                              {lastActivity.title}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {timeAgo(lastActivity.createdAt)}
                            </div>
                          </>
                        ) : (
                          <span className="text-slate-300">No activity</span>
                        )}
                      </div>

                      <ChevronRight
                        size={18}
                        className="text-slate-400 shrink-0"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ============ USER DETAIL MODAL ============ */}
      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          devices={getUserDevices(selectedUser.id)}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </AdminPage>
  );
}

/* ================================================================== */
/*  STAT CARD                                                          */
/* ================================================================== */

function StatCard({
  label, value, icon: Icon, color,
}: {
  label: string;
  value: number;
  icon: typeof Users;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-4 hover:shadow-md transition">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${color}`}>
        <Icon size={20} />
      </div>
      <div className="text-xl font-extrabold text-savanna-900">{value}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

/* ================================================================== */
/*  USER DETAIL MODAL                                                  */
/* ================================================================== */

function UserDetailModal({
  user, devices, onClose,
}: {
  user: User;
  devices: UserDevice[];
  onClose: () => void;
}) {
  const { getUserActivities } = useActivity();
  const { currency } = useApp();
  const { bookings } = useHost();
  const { payments } = usePayments();

  const [tab, setTab] = useState<'profile' | 'activity' | 'devices'>('profile');
  const activities = getUserActivities(user.id);

  const info = roleInfo[user.role];
  const RoleIcon = info.icon;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-3 p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-extrabold text-lg text-savanna-900 truncate">
                {user.name}
              </h2>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${info.bg} ${info.color}`}
              >
                <RoleIcon size={10} />
                {info.label}
              </span>
            </div>
            <div className="text-sm text-slate-500 truncate flex items-center gap-1 mt-0.5">
              <Mail size={13} /> {user.email}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b border-savanna-200 p-1.5 flex gap-1 overflow-x-auto no-scrollbar shrink-0">
          {[
            { id: 'profile' as const, label: 'Profile', icon: UserIcon },
            { id: 'activity' as const, label: `Activity (${activities.length})`, icon: History },
            { id: 'devices' as const, label: `Devices (${devices.length})`, icon: Monitor },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                tab === id
                  ? 'bg-savanna-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-savanna-50'
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-savanna-50/30">
          {/* ============ PROFILE TAB ============ */}
          {tab === 'profile' && (
            <>
              {/* Basic info */}
              <div className="bg-white rounded-2xl border border-savanna-200 p-4">
                <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
                  <UserIcon size={16} className="text-savanna-600" />
                  Profile Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow label="Full Name" value={user.name} icon={UserIcon} />
                  <InfoRow label="Email" value={user.email} icon={Mail} />
                  <InfoRow
                    label="Role"
                    value={info.label}
                    icon={RoleIcon}
                  />
                  <InfoRow
                    label="Language"
                    value={user.language}
                    icon={Globe}
                  />
                  <InfoRow
                    label="Currency"
                    value={user.currency}
                    icon={Wallet}
                  />
                  <InfoRow
                    label="Budget Type"
                    value={
                      user.budgetType === 'mid'
                        ? 'Mid-Range'
                        : user.budgetType === 'low'
                        ? 'Low Budget'
                        : 'Luxury'
                    }
                    icon={Wallet}
                  />
                  <InfoRow
                    label="Travel Style"
                    value={user.travelStyle}
                    icon={UsersIcon}
                  />
                </div>

                {user.interests.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-savanna-100">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold mb-2 flex items-center gap-1">
                      <Heart size={11} /> Interests
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {user.interests.map((interest) => (
                        <span
                          key={interest}
                          className="text-xs bg-savanna-50 text-savanna-800 px-3 py-1 rounded-full font-medium"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Account stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MiniStat
                  label="Devices Used"
                  value={devices.length}
                  icon={Monitor}
                />
                <MiniStat
                  label="Total Actions"
                  value={activities.length}
                  icon={Activity}
                />
                <MiniStat
                  label="Bookings"
                  value={
                    user.role === 'host'
                      ? bookings.length
                      : user.role === 'tourist'
                      ? 0
                      : 0
                  }
                  icon={Ticket}
                />
                <MiniStat
                  label="Payments"
                  value={
                    user.role === 'host'
                      ? payments.length
                      : 0
                  }
                  icon={Wallet}
                />
              </div>

              {/* Role-specific info */}
              {user.role === 'host' && (
                <div className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
                    <Building2 size={16} className="text-savanna-600" />
                    Host Account
                  </h3>
                  <p className="text-xs text-slate-600">
                    This user manages properties, workers, bookings, and billing.
                    View the <a href="/admin/hosts" className="text-savanna-700 font-semibold hover:underline">hosts page</a> for full details.
                  </p>
                </div>
              )}

              {user.role === 'guide' && (
                <div className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
                    <Briefcase size={16} className="text-savanna-600" />
                    Guide Account
                  </h3>
                  <p className="text-xs text-slate-600">
                    Tour guide offering services. Full profile available on the guides page.
                  </p>
                </div>
              )}

              {user.role === 'tourist' && (
                <div className="bg-white rounded-2xl border border-savanna-200 p-4">
                  <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
                    <Compass size={16} className="text-savanna-600" />
                    Tourist Account
                  </h3>
                  <p className="text-xs text-slate-600">
                    Exploring Tanzania. See activity tab for all their actions.
                  </p>
                </div>
              )}
            </>
          )}

          {/* ============ ACTIVITY TAB ============ */}
          {tab === 'activity' && (
            <div>
              {activities.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
                  <History size={40} className="mx-auto text-savanna-300 mb-3" />
                  <p className="text-slate-500 text-sm">
                    No activity recorded for this user.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
                  <div className="px-4 py-3 border-b border-savanna-100">
                    <h3 className="font-bold text-sm text-savanna-900">
                      All Actions ({activities.length})
                    </h3>
                  </div>
                  <div className="divide-y divide-savanna-100 max-h-[50vh] overflow-y-auto">
                    {activities.map((a) => {
                      const dt = new Date(a.createdAt);
                      return (
                        <div key={a.id} className="px-4 py-3 hover:bg-savanna-50">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-savanna-100 text-savanna-700 flex items-center justify-center shrink-0">
                              <Activity size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-savanna-900">
                                {a.title}
                              </div>
                              {a.description && (
                                <div className="text-xs text-slate-500 mt-0.5">
                                  {a.description}
                                </div>
                              )}
                              <div className="text-[10px] text-slate-400 mt-1">
                                {dt.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============ DEVICES TAB ============ */}
          {tab === 'devices' && (
            <div>
              {devices.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
                  <Monitor size={40} className="mx-auto text-savanna-300 mb-3" />
                  <p className="text-slate-500 text-sm">
                    No devices recorded for this user.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {devices.map((d) => {
                    const DeviceIcon = deviceIcons[d.type];
                    const isCurrent = d.isCurrent;
                    return (
                      <div
                        key={d.id}
                        className={`bg-white rounded-2xl border ${
                          isCurrent ? 'border-emerald-300 border-2' : 'border-savanna-200'
                        } p-4`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-xl bg-savanna-100 text-savanna-700 flex items-center justify-center shrink-0">
                            <DeviceIcon size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-savanna-900">
                                {d.name}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-700">
                                  Current
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs">
                              <div>
                                <div className="text-slate-400 text-[10px] uppercase font-semibold">
                                  Type
                                </div>
                                <div className="text-slate-700 font-medium capitalize">
                                  {d.type}
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-400 text-[10px] uppercase font-semibold">
                                  OS
                                </div>
                                <div className="text-slate-700 font-medium">
                                  {d.os}
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-400 text-[10px] uppercase font-semibold">
                                  Browser
                                </div>
                                <div className="text-slate-700 font-medium">
                                  {d.browser}
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-400 text-[10px] uppercase font-semibold">
                                  IP
                                </div>
                                <div className="text-slate-700 font-mono text-[11px]">
                                  {d.ip}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 mt-3 text-xs text-slate-500 flex-wrap">
                              <span className="flex items-center gap-1">
                                <MapPin size={11} /> {d.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={11} /> First seen{' '}
                                {timeAgo(d.firstSeen)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={11} /> Last seen{' '}
                                {timeAgo(d.lastSeen)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  HELPERS                                                            */
/* ================================================================== */

function InfoRow({
  label, value, icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof UserIcon;
}) {
  return (
    <div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold flex items-center gap-1">
        <Icon size={10} /> {label}
      </div>
      <div className="text-sm font-semibold text-savanna-900 mt-0.5">{value}</div>
    </div>
  );
}

function MiniStat({
  label, value, icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Activity;
}) {
  return (
    <div className="bg-white rounded-xl border border-savanna-200 p-3 text-center">
      <Icon size={16} className="mx-auto text-savanna-600 mb-1" />
      <div className="text-lg font-extrabold text-savanna-900">{value}</div>
      <div className="text-[10px] text-slate-500">{label}</div>
    </div>
  );
}