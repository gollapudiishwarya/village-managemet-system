import { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Droplets,
  Eye,
  FileText,
  Home,
  Landmark,
  LayoutDashboard,
  Pencil,
  Phone,
  Plus,
  Save,
  Search,
  Siren,
  Trash2,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '@/components/DashboardLayout';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  SectionCard,
  StatCard,
  StatusBadge,
  Toast,
  inputClass,
  useToast,
} from '@/components/ui';
import type {
  Announcement,
  Category,
  Complaint,
  ComplaintStatus,
  EmergencyContact,
  Household,
  Scheme,
  Session,
  VillageService,
} from '@/lib/types';
import { COMPLAINT_CATEGORIES } from '@/lib/types';
import {
  loadAnnouncements,
  loadCitizens,
  loadComplaints,
  loadEmergency,
  loadHouseholds,
  loadSchemes,
  loadServices,
  nextId,
  saveAnnouncements,
  saveCitizens,
  saveComplaints,
  saveEmergency,
  saveHouseholds,
  saveSchemes,
  saveServices,
} from '@/lib/storage';
import { formatDate, formatDateTime, isTenDigits, todayISO } from '@/lib/utils';

const NAV: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { key: 'citizens', label: 'Citizen Management', icon: <Users size={18} /> },
  { key: 'households', label: 'Household Management', icon: <Home size={18} /> },
  { key: 'complaints', label: 'Complaint Management', icon: <FileText size={18} /> },
  { key: 'services', label: 'Village Services', icon: <Droplets size={18} /> },
  { key: 'schemes', label: 'Government Schemes', icon: <Landmark size={18} /> },
  { key: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
  { key: 'emergency', label: 'Emergency Contacts', icon: <Siren size={18} /> },
];

type Refresh = () => void;

export function WorkerDashboard({ session }: { session: Session }) {
  const [active, setActive] = useState('dashboard');
  const [version, setVersion] = useState(0);
  const [toast, showToast] = useToast();
  const [viewing, setViewing] = useState<Complaint | null>(null);

  const refresh: Refresh = () => setVersion((v) => v + 1);

  return (
    <DashboardLayout session={session} navItems={NAV} active={active} onNavigate={setActive}>
      <DashboardView key={active === 'dashboard' ? `dash-${version}` : 'dash'} onNavigate={setActive} />
      {active === 'citizens' && <CitizensSection key={`cit-${version}`} onToast={showToast} onRefresh={refresh} />}
      {active === 'households' && <HouseholdsSection key={`hh-${version}`} onToast={showToast} onRefresh={refresh} />}
      {active === 'complaints' && (
        <ComplaintsSection key={`cmp-${version}`} onToast={showToast} onRefresh={refresh} onView={setViewing} />
      )}
      {active === 'services' && <ServicesSection key={`svc-${version}`} onToast={showToast} onRefresh={refresh} />}
      {active === 'schemes' && <SchemesSection key={`sch-${version}`} onToast={showToast} onRefresh={refresh} />}
      {active === 'announcements' && <AnnouncementsSection key={`ann-${version}`} onToast={showToast} onRefresh={refresh} />}
      {active === 'emergency' && <EmergencySection key={`emg-${version}`} onToast={showToast} onRefresh={refresh} />}

      <WorkerComplaintDetailModal complaint={viewing} onClose={() => setViewing(null)} />
      <Toast message={toast} />
    </DashboardLayout>
  );
}

function DashboardView({ onNavigate }: { onNavigate: (key: string) => void }) {
  const citizens = loadCitizens();
  const households = loadHouseholds();
  const complaints = loadComplaints();
  const recentCitizens = [...citizens].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5);
  const recentComplaints = [...complaints].sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1)).slice(0, 5);

  const count = (s: ComplaintStatus) => complaints.filter((c) => c.status === s).length;

  const bars: Array<{ label: string; value: number; color: string }> = [
    { label: 'Submitted', value: count('Submitted'), color: 'bg-gray-400' },
    { label: 'Pending', value: count('Pending'), color: 'bg-amber-500' },
    { label: 'In Progress', value: count('In Progress'), color: 'bg-blue-500' },
    { label: 'Resolved', value: count('Resolved'), color: 'bg-green-600' },
    { label: 'Rejected', value: count('Rejected'), color: 'bg-red-500' },
  ];
  const max = Math.max(1, ...bars.map((b) => b.value));

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-green-700 to-green-600 p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold">Village Administration Overview</h1>
        <p className="mt-1 text-green-100">Manage citizens, households and complaints from one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={<Users size={22} />} label="Total Citizens" value={citizens.length} onClick={() => onNavigate('citizens')} />
        <StatCard icon={<Home size={22} />} label="Total Households" value={households.length} tone="emerald" onClick={() => onNavigate('households')} />
        <StatCard icon={<FileText size={22} />} label="Total Complaints" value={complaints.length} tone="blue" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<Clock size={22} />} label="Pending Complaints" value={count('Pending')} tone="amber" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<BarChart3 size={22} />} label="In Progress Complaints" value={count('In Progress')} tone="blue" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<CheckCircle2 size={22} />} label="Resolved Complaints" value={count('Resolved')} tone="green" onClick={() => onNavigate('complaints')} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Complaint Statistics" subtitle="Complaints grouped by current status">
          <div className="space-y-3">
            {bars.map((b) => (
              <div key={b.label}>
                <div className="mb-1 flex justify-between text-xs font-medium text-gray-600">
                  <span>{b.label}</span>
                  <span>{b.value}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div className={`h-full rounded-full ${b.color}`} style={{ width: `${(b.value / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Complaints"
          action={<Button variant="ghost" onClick={() => onNavigate('complaints')}>View all</Button>}
        >
          {recentComplaints.length === 0 ? (
            <EmptyState message="No complaints yet." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentComplaints.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">{c.id} - {c.category}</p>
                    <p className="truncate text-xs text-gray-500">{c.citizenName}, {formatDate(c.submittedAt)}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Recently Registered Citizens"
          action={<Button variant="ghost" onClick={() => onNavigate('citizens')}>View all</Button>}
        >
          {recentCitizens.length === 0 ? (
            <EmptyState message="No citizens registered." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentCitizens.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-800">
                    {c.fullName.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">{c.fullName}</p>
                    <p className="text-xs text-gray-500">{c.id} - Ward {c.ward} - {c.category}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Latest Village Activities"
          subtitle="Most recent announcements posted for citizens"
          action={<Button variant="ghost" onClick={() => onNavigate('announcements')}>Manage</Button>}
        >
          {loadAnnouncements().slice(0, 4).length === 0 ? (
            <EmptyState message="No announcements posted." />
          ) : (
            <ul className="space-y-3">
              {loadAnnouncements().slice(0, 4).map((a) => (
                <li key={a.id} className="rounded-lg bg-green-50/60 p-3">
                  <p className="text-sm font-semibold text-gray-800">{a.title}</p>
                  {a.eventDate && <p className="text-xs font-medium text-green-700">Event date: {formatDate(a.eventDate)}</p>}
                  <p className="text-xs text-gray-500">Posted {formatDateTime(a.postedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 sm:col-span-2">
      <AlertCircle size={16} className="shrink-0" />
      {message}
    </div>
  );
}

function TableWrap({ children, minWidth = 900 }: { children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

const th = 'pb-3 pr-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500';
const td = 'py-3 pr-4 align-top';

/* ---------- Citizen Management ---------- */

function CitizensSection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const [query, setQuery] = useState('');
  const [wardFilter, setWardFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<ReturnType<typeof loadCitizens>[number] | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<ReturnType<typeof loadCitizens>[number] | null>(null);

  const citizens = loadCitizens();
  const wards = [...new Set(citizens.map((c) => c.ward))].sort();

  const filtered = citizens.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || c.fullName.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.mobile.includes(q);
    const matchW = wardFilter === 'All' || c.ward === wardFilter;
    const matchC = categoryFilter === 'All' || c.category === categoryFilter;
    return matchQ && matchW && matchC;
  });

  const confirmDelete = () => {
    if (!deleting) return;
    saveCitizens(loadCitizens().filter((c) => c.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Citizen record deleted.');
  };

  return (
    <>
      <SectionCard
        title="Citizen Management"
        subtitle={`${citizens.length} registered citizens`}
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> Add New Citizen</Button>}
      >
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative sm:max-w-xs w-full sm:w-auto flex-1 min-w-[200px]">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className={`${inputClass} pl-9`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, ID, mobile..."
            />
          </div>
          <select className={`${inputClass} sm:max-w-[160px]`} value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
            <option>All</option>
            {wards.map((w) => <option key={w}>Ward {w}</option>)}
          </select>
          <select className={`${inputClass} sm:max-w-[160px]`} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option>All</option>
            <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No citizens match your search." />
        ) : (
          <TableWrap minWidth={860}>
            <thead>
              <tr className="border-b border-gray-200">
                <th className={th}>Citizen ID</th>
                <th className={th}>Name</th>
                <th className={th}>Mobile</th>
                <th className={th}>Ward</th>
                <th className={th}>Category</th>
                <th className={th}>House</th>
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => (
                <tr key={c.id} className="transition hover:bg-green-50/40">
                  <td className={`${td} font-semibold text-gray-800`}>{c.id}</td>
                  <td className={td}>
                    <p className="font-medium text-gray-800">{c.fullName}</p>
                    <p className="text-xs text-gray-500">{c.gender}, {formatDate(c.dob)}</p>
                  </td>
                  <td className={`${td} text-gray-700`}>{c.mobile}</td>
                  <td className={`${td} text-gray-700`}>{c.ward}</td>
                  <td className={td}><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">{c.category}</span></td>
                  <td className={`${td} text-gray-700`}>{c.houseNumber || '-'}</td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      <Button variant="ghost" onClick={() => setEditing(c)} aria-label={`Edit ${c.fullName}`}><Pencil size={15} /></Button>
                      <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(c)} aria-label={`Delete ${c.fullName}`}><Trash2 size={15} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>

      <CitizenFormModal
        open={adding || !!editing}
        citizen={editing}
        onClose={() => { setAdding(false); setEditing(null); }}
        onSaved={(msg) => { onRefresh(); onToast(msg); setAdding(false); setEditing(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Citizen"
        message={`Are you sure you want to delete the record of ${deleting?.fullName ?? ''} (${deleting?.id ?? ''})? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function CitizenFormModal({ open, citizen, onClose, onSaved }: {
  open: boolean;
  citizen: ReturnType<typeof loadCitizens>[number] | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState(() => ({
    fullName: citizen?.fullName ?? '',
    fatherName: citizen?.fatherName ?? '',
    dob: citizen?.dob ?? '',
    gender: citizen?.gender ?? 'Male',
    mobile: citizen?.mobile ?? '',
    email: citizen?.email ?? '',
    houseNumber: citizen?.houseNumber ?? '',
    village: citizen?.village ?? 'Rampur',
    ward: citizen?.ward ?? '1',
    address: citizen?.address ?? '',
    category: citizen?.category ?? 'General',
    password: citizen?.password ?? '',
  }));
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim()) return setError('Full name is required.');
    if (!form.dob) return setError('Date of birth is required.');
    if (!isTenDigits(form.mobile)) return setError('Mobile number must be exactly 10 digits.');
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 6) return setError('Login password must be at least 6 characters.');

    const citizens = loadCitizens();
    if (citizen) {
      if (citizens.some((c) => c.mobile === form.mobile && c.id !== citizen.id)) {
        return setError('Another citizen already uses this mobile number.');
      }
      saveCitizens(citizens.map((c) => (c.id === citizen.id ? { ...c, ...form } : c)));
      onSaved(`Citizen ${form.fullName} updated.`);
    } else {
      if (citizens.some((c) => c.mobile === form.mobile)) {
        return setError('An account with this mobile number already exists.');
      }
      const id = nextId('citizen', 'CIT', 3);
      saveCitizens([...citizens, { ...form, id, createdAt: new Date().toISOString() }]);
      onSaved(`Citizen ${form.fullName} added with ID ${id}.`);
    }
  };

  return (
    <Modal open={open} title={citizen ? `Edit Citizen - ${citizen.id}` : 'Add New Citizen'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <ErrorNote message={error} />
        <Field label="Full Name" required><input className={inputClass} value={form.fullName} onChange={set('fullName')} /></Field>
        <Field label="Father's / Husband's Name"><input className={inputClass} value={form.fatherName} onChange={set('fatherName')} /></Field>
        <Field label="Date of Birth" required><input type="date" className={inputClass} value={form.dob} onChange={set('dob')} /></Field>
        <Field label="Gender" required>
          <select className={inputClass} value={form.gender} onChange={set('gender')}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </Field>
        <Field label="Mobile Number" required>
          <input
            className={inputClass}
            value={form.mobile}
            onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
            inputMode="numeric"
          />
        </Field>
        <Field label="Email Address"><input className={inputClass} value={form.email} onChange={set('email')} /></Field>
        <Field label="House Number"><input className={inputClass} value={form.houseNumber} onChange={set('houseNumber')} /></Field>
        <Field label="Ward Number" required>
          <select className={inputClass} value={form.ward} onChange={set('ward')}>
            {['1', '2', '3', '4'].map((w) => <option key={w} value={w}>Ward {w}</option>)}
          </select>
        </Field>
        <Field label="Village Name" required><input className={inputClass} value={form.village} onChange={set('village')} /></Field>
        <Field label="Household Category" required>
          <select className={inputClass} value={form.category} onChange={set('category')}>
            <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Full Address"><textarea className={inputClass} rows={2} value={form.address} onChange={set('address')} /></Field>
        </div>
        <Field label="Login Password" required><input className={inputClass} value={form.password} onChange={set('password')} placeholder="Min 6 characters" /></Field>
        <div className="flex items-end gap-3 sm:col-span-2">
          <Button type="submit"><Save size={16} /> {citizen ? 'Save Changes' : 'Add Citizen'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Household Management ---------- */

function HouseholdsSection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Household | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Household | null>(null);

  const households = loadHouseholds();
  const q = query.trim().toLowerCase();
  const filtered = households.filter(
    (h) =>
      !q ||
      h.id.toLowerCase().includes(q) ||
      h.houseNumber.toLowerCase().includes(q) ||
      h.headOfFamily.toLowerCase().includes(q) ||
      h.ward.includes(q)
  );

  const confirmDelete = () => {
    if (!deleting) return;
    saveHouseholds(loadHouseholds().filter((h) => h.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Household record deleted.');
  };

  return (
    <>
      <SectionCard
        title="Household Management"
        subtitle={`${households.length} households recorded`}
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> Add Household</Button>}
      >
        <div className="mb-4">
          <div className="relative sm:max-w-sm">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className={`${inputClass} pl-9`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID, house no, head of family, ward..."
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No households match your search." />
        ) : (
          <TableWrap minWidth={880}>
            <thead>
              <tr className="border-b border-gray-200">
                <th className={th}>Household ID</th>
                <th className={th}>Head of Family</th>
                <th className={th}>House No.</th>
                <th className={th}>Members</th>
                <th className={th}>Category</th>
                <th className={th}>Ward</th>
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((h) => (
                <tr key={h.id} className="transition hover:bg-green-50/40">
                  <td className={`${td} font-semibold text-gray-800`}>{h.id}</td>
                  <td className={`${td} font-medium text-gray-800`}>{h.headOfFamily}</td>
                  <td className={`${td} text-gray-700`}>{h.houseNumber}</td>
                  <td className={td}>
                    <p className="text-gray-800"><span className="font-semibold">{h.totalMembers}</span> total</p>
                    <p className="text-xs text-gray-500">{h.maleMembers}M / {h.femaleMembers}F / {h.children} children</p>
                  </td>
                  <td className={td}><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">{h.category}</span></td>
                  <td className={`${td} text-gray-700`}>{h.ward}</td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      <Button variant="ghost" onClick={() => setEditing(h)} aria-label={`Edit household ${h.id}`}><Pencil size={15} /></Button>
                      <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(h)} aria-label={`Delete household ${h.id}`}><Trash2 size={15} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>

      <HouseholdFormModal
        open={adding || !!editing}
        household={editing}
        onClose={() => { setAdding(false); setEditing(null); }}
        onSaved={(msg) => { onRefresh(); onToast(msg); setAdding(false); setEditing(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Household"
        message={`Delete household ${deleting?.id ?? ''} (Head: ${deleting?.headOfFamily ?? ''})? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function HouseholdFormModal({ open, household, onClose, onSaved }: {
  open: boolean;
  household: Household | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState(() => ({
    houseNumber: household?.houseNumber ?? '',
    headOfFamily: household?.headOfFamily ?? '',
    totalMembers: household?.totalMembers ?? 1,
    maleMembers: household?.maleMembers ?? 0,
    femaleMembers: household?.femaleMembers ?? 0,
    children: household?.children ?? 0,
    category: household?.category ?? 'General',
    ward: household?.ward ?? '1',
    address: household?.address ?? '',
  }));
  const [error, setError] = useState<string | null>(null);

  const num = (v: string) => Math.max(0, Math.min(50, Number(v) || 0));
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.houseNumber.trim()) return setError('House number is required.');
    if (!form.headOfFamily.trim()) return setError('Head of family is required.');

    const data = {
      ...form,
      totalMembers: num(String(form.totalMembers)),
      maleMembers: num(String(form.maleMembers)),
      femaleMembers: num(String(form.femaleMembers)),
      children: num(String(form.children)),
    };
    const households = loadHouseholds();
    if (household) {
      saveHouseholds(households.map((h) => (h.id === household.id ? { ...h, ...data } : h)));
      onSaved(`Household ${household.id} updated.`);
    } else {
      const id = nextId('household', 'H', 3);
      saveHouseholds([...households, { ...data, id }]);
      onSaved(`Household ${id} added.`);
    }
  };

  return (
    <Modal open={open} title={household ? `Edit Household - ${household.id}` : 'Add Household'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <ErrorNote message={error} />
        <Field label="House Number" required><input className={inputClass} value={form.houseNumber} onChange={set('houseNumber')} /></Field>
        <Field label="Head of Family" required><input className={inputClass} value={form.headOfFamily} onChange={set('headOfFamily')} /></Field>
        <Field label="Total Family Members" required><input type="number" min={1} max={50} className={inputClass} value={form.totalMembers} onChange={set('totalMembers')} /></Field>
        <Field label="Male Members"><input type="number" min={0} max={50} className={inputClass} value={form.maleMembers} onChange={set('maleMembers')} /></Field>
        <Field label="Female Members"><input type="number" min={0} max={50} className={inputClass} value={form.femaleMembers} onChange={set('femaleMembers')} /></Field>
        <Field label="Children"><input type="number" min={0} max={50} className={inputClass} value={form.children} onChange={set('children')} /></Field>
        <Field label="Household Category" required>
          <select className={inputClass} value={form.category} onChange={set('category')}>
            <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
          </select>
        </Field>
        <Field label="Ward Number" required>
          <select className={inputClass} value={form.ward} onChange={set('ward')}>
            {['1', '2', '3', '4'].map((w) => <option key={w} value={w}>Ward {w}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address"><textarea className={inputClass} rows={2} value={form.address} onChange={set('address')} /></Field>
        </div>
        <div className="flex items-end gap-3 sm:col-span-2">
          <Button type="submit"><Save size={16} /> {household ? 'Save Changes' : 'Add Household'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Complaint Management ---------- */

const COMPLAINT_STATUSES: ComplaintStatus[] = ['Submitted', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

function ComplaintsSection({ onToast, onRefresh, onView }: {
  onToast: (m: string) => void;
  onRefresh: Refresh;
  onView: (c: Complaint) => void;
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updating, setUpdating] = useState<Complaint | null>(null);
  const [deleting, setDeleting] = useState<Complaint | null>(null);

  const complaints = loadComplaints();
  const q = query.trim().toLowerCase();
  const filtered = complaints.filter((c) => {
    const matchQ =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.citizenName.toLowerCase().includes(q) ||
      c.mobile.includes(q) ||
      c.description.toLowerCase().includes(q);
    const matchC = categoryFilter === 'All' || c.category === categoryFilter;
    const matchS = statusFilter === 'All' || c.status === statusFilter;
    return matchQ && matchC && matchS;
  });

  const confirmDelete = () => {
    if (!deleting) return;
    saveComplaints(loadComplaints().filter((c) => c.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Complaint deleted.');
  };

  return (
    <>
      <SectionCard
        title="Complaint Management"
        subtitle={`${complaints.length} complaints received from citizens`}
      >
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className={`${inputClass} pl-9`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID, citizen, mobile..."
            />
          </div>
          <select className={`${inputClass} sm:max-w-[180px]`} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option>All</option>
            {COMPLAINT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={`${inputClass} sm:max-w-[160px]`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All</option>
            {COMPLAINT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No complaints match your filters." />
        ) : (
          <TableWrap minWidth={1040}>
            <thead>
              <tr className="border-b border-gray-200">
                <th className={th}>Complaint ID</th>
                <th className={th}>Citizen</th>
                <th className={th}>Category</th>
                <th className={th}>Description / Location</th>
                <th className={th}>Date</th>
                <th className={th}>Assigned</th>
                <th className={th}>Status</th>
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => (
                <tr key={c.id} className="align-top transition hover:bg-green-50/40">
                  <td className={`${td} font-semibold text-gray-800`}>{c.id}</td>
                  <td className={td}>
                    <p className="font-medium text-gray-800">{c.citizenName}</p>
                    <p className="text-xs text-gray-500">{c.mobile}</p>
                  </td>
                  <td className={`${td} text-gray-700`}>{c.category}</td>
                  <td className={`${td} max-w-[240px]`}>
                    <p className="line-clamp-2 text-gray-600">{c.description}</p>
                    <p className="mt-0.5 text-xs text-gray-400">{c.location}</p>
                  </td>
                  <td className={`${td} text-gray-500`}>{formatDate(c.submittedAt)}</td>
                  <td className={`${td} text-gray-700`}>{c.assignedWorker || '-'}</td>
                  <td className={td}><StatusBadge status={c.status} /></td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1.5">
                      <Button variant="ghost" onClick={() => onView(c)} aria-label={`View ${c.id}`}><Eye size={15} /></Button>
                      <Button variant="ghost" onClick={() => setUpdating(c)} aria-label={`Update ${c.id}`}><Pencil size={15} /></Button>
                      <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(c)} aria-label={`Delete ${c.id}`}><Trash2 size={15} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>

      <UpdateComplaintModal
        open={!!updating}
        complaint={updating}
        onClose={() => setUpdating(null)}
        onSaved={(msg) => { onRefresh(); onToast(msg); setUpdating(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Complaint"
        message={`Delete complaint ${deleting?.id ?? ''}? The citizen will no longer see it. This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function UpdateComplaintModal({ open, complaint, onClose, onSaved }: {
  open: boolean;
  complaint: Complaint | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [status, setStatus] = useState<ComplaintStatus>('Pending');
  const [worker, setWorker] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [initialised, setInitialised] = useState<string | null>(null);

  if (complaint && initialised !== complaint.id) {
    setInitialised(complaint.id);
    setStatus(complaint.status);
    setWorker(complaint.assignedWorker);
    setRemarks(complaint.remarks);
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!complaint) return;
    if (!remarks.trim()) return setError('Please add worker remarks explaining the action taken.');
    const now = new Date().toISOString();
    saveComplaints(
      loadComplaints().map((c) =>
        c.id === complaint.id ? { ...c, status, assignedWorker: worker.trim(), remarks: remarks.trim(), updatedAt: now } : c
      )
    );
    onSaved(`Complaint ${complaint.id} updated. The citizen can now see the new status.`);
  };

  return (
    <Modal open={open} title={complaint ? `Update Complaint ${complaint.id}` : ''} onClose={onClose}>
      {complaint && (
        <form onSubmit={submit} className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
            <p><span className="font-semibold text-gray-800">{complaint.citizenName}</span> - {complaint.category}</p>
            <p className="mt-1">{complaint.description}</p>
          </div>
          <Field label="Complaint Status" required>
            <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)}>
              {COMPLAINT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Assign to Worker">
            <input className={inputClass} value={worker} onChange={(e) => setWorker(e.target.value)} placeholder="e.g. Worker W001" />
          </Field>
          <Field label="Worker Remarks" required>
            <textarea className={inputClass} rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Explain the action taken..." />
          </Field>
          <div className="flex gap-3">
            <Button type="submit"><Save size={16} /> Update Complaint</Button>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function WorkerComplaintDetailModal({ complaint, onClose }: { complaint: Complaint | null; onClose: () => void }) {
  return (
    <Modal open={!!complaint} title={complaint ? `Complaint ${complaint.id}` : ''} onClose={onClose}>
      {complaint && (
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Status</span>
            <StatusBadge status={complaint.status} />
          </div>
          <p><span className="font-semibold">Citizen:</span> {complaint.citizenName} ({complaint.mobile})</p>
          <p><span className="font-semibold">Category:</span> {complaint.category}</p>
          <p><span className="font-semibold">Description:</span> {complaint.description}</p>
          <p><span className="font-semibold">Location:</span> {complaint.location}</p>
          <p><span className="font-semibold">Submitted:</span> {formatDateTime(complaint.submittedAt)}</p>
          <p><span className="font-semibold">Assigned Worker:</span> {complaint.assignedWorker || 'Not yet assigned'}</p>
          <p><span className="font-semibold">Worker Remarks:</span> {complaint.remarks || '-'}</p>
          {complaint.image && (
            <div>
              <p className="font-semibold">Attached Photo:</p>
              <img src={complaint.image} alt="Complaint attachment" className="mt-2 max-h-56 w-full rounded-lg object-cover" />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

/* ---------- Services Management ---------- */

function ServicesSection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const [editing, setEditing] = useState<VillageService | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<VillageService | null>(null);

  const services = loadServices();

  const confirmDelete = () => {
    if (!deleting) return;
    saveServices(loadServices().filter((s) => s.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Service deleted.');
  };

  return (
    <>
      <SectionCard
        title="Village Services Management"
        subtitle={`${services.length} services offered to citizens`}
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> Add New Service</Button>}
      >
        {services.length === 0 ? (
          <EmptyState message="No services added yet." />
        ) : (
          <TableWrap minWidth={800}>
            <thead>
              <tr className="border-b border-gray-200">
                <th className={th}>Service ID</th>
                <th className={th}>Service Name</th>
                <th className={th}>Responsible Worker</th>
                <th className={th}>Contact</th>
                <th className={th}>Availability</th>
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {services.map((s) => (
                <tr key={s.id} className="align-top transition hover:bg-green-50/40">
                  <td className={`${td} font-semibold text-gray-800`}>{s.id}</td>
                  <td className={td}>
                    <p className="font-medium text-gray-800">{s.name}</p>
                    <p className="max-w-[280px] text-xs text-gray-500">{s.description}</p>
                  </td>
                  <td className={`${td} text-gray-700`}>{s.worker}</td>
                  <td className={`${td} text-gray-700`}>{s.contact}</td>
                  <td className={`${td} text-gray-700`}>{s.availability}</td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      <Button variant="ghost" onClick={() => setEditing(s)} aria-label={`Edit service ${s.id}`}><Pencil size={15} /></Button>
                      <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(s)} aria-label={`Delete service ${s.id}`}><Trash2 size={15} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>

      <ServiceFormModal
        open={adding || !!editing}
        service={editing}
        onClose={() => { setAdding(false); setEditing(null); }}
        onSaved={(msg) => { onRefresh(); onToast(msg); setAdding(false); setEditing(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Service"
        message={`Delete service ${deleting?.name ?? ''} (${deleting?.id ?? ''})? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function ServiceFormModal({ open, service, onClose, onSaved }: {
  open: boolean;
  service: VillageService | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState(() => ({
    name: service?.name ?? '',
    description: service?.description ?? '',
    worker: service?.worker ?? '',
    contact: service?.contact ?? '',
    availability: service?.availability ?? '',
  }));
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) return setError('Service name is required.');
    if (!form.description.trim()) return setError('Service description is required.');
    if (!isTenDigits(form.contact)) return setError('Contact number must be exactly 10 digits.');
    const services = loadServices();
    if (service) {
      saveServices(services.map((s) => (s.id === service.id ? { ...s, ...form } : s)));
      onSaved(`Service ${form.name} updated.`);
    } else {
      const id = nextId('service', 'S', 3);
      saveServices([...services, { ...form, id }]);
      onSaved(`Service ${form.name} added with ID ${id}.`);
    }
  };

  return (
    <Modal open={open} title={service ? `Edit Service - ${service.id}` : 'Add New Service'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <Field label="Service Name" required><input className={inputClass} value={form.name} onChange={set('name')} /></Field>
        <Field label="Description" required>
          <textarea className={inputClass} rows={3} value={form.description} onChange={set('description')} />
        </Field>
        <Field label="Responsible Worker" required><input className={inputClass} value={form.worker} onChange={set('worker')} /></Field>
        <Field label="Contact Number" required>
          <input
            className={inputClass}
            value={form.contact}
            onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
            inputMode="numeric"
          />
        </Field>
        <Field label="Availability" required><input className={inputClass} value={form.availability} onChange={set('availability')} placeholder="e.g. Mon-Sat, 9 AM - 5 PM" /></Field>
        <div className="flex gap-3">
          <Button type="submit"><Save size={16} /> {service ? 'Save Changes' : 'Add Service'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Schemes Management ---------- */

function SchemesSection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const [editing, setEditing] = useState<Scheme | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Scheme | null>(null);

  const schemes = loadSchemes();

  const confirmDelete = () => {
    if (!deleting) return;
    saveSchemes(loadSchemes().filter((s) => s.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Scheme deleted.');
  };

  return (
    <>
      <SectionCard
        title="Government Schemes Management"
        subtitle={`${schemes.length} schemes published to citizens`}
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> Add Government Scheme</Button>}
      >
        {schemes.length === 0 ? (
          <EmptyState message="No schemes added yet." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {schemes.map((s) => (
              <div key={s.id} className="rounded-xl border border-gray-100 p-4 transition hover:border-green-200 hover:shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{s.name}</p>
                    <p className="text-xs text-gray-400">{s.id} - Last date: {s.lastDate}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" onClick={() => setEditing(s)} aria-label={`Edit scheme ${s.id}`}><Pencil size={15} /></Button>
                    <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(s)} aria-label={`Delete scheme ${s.id}`}><Trash2 size={15} /></Button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">{s.description}</p>
                <p className="mt-2 text-xs text-gray-500"><span className="font-medium text-gray-700">Eligibility:</span> {s.eligibility}</p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SchemeFormModal
        open={adding || !!editing}
        scheme={editing}
        onClose={() => { setAdding(false); setEditing(null); }}
        onSaved={(msg) => { onRefresh(); onToast(msg); setAdding(false); setEditing(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Scheme"
        message={`Delete scheme ${deleting?.name ?? ''} (${deleting?.id ?? ''})? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function SchemeFormModal({ open, scheme, onClose, onSaved }: {
  open: boolean;
  scheme: Scheme | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState(() => ({
    name: scheme?.name ?? '',
    description: scheme?.description ?? '',
    eligibility: scheme?.eligibility ?? '',
    documents: scheme?.documents ?? '',
    process: scheme?.process ?? '',
    lastDate: scheme?.lastDate ?? '',
  }));
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) return setError('Scheme name is required.');
    if (!form.description.trim()) return setError('Description is required.');
    if (!form.eligibility.trim()) return setError('Eligibility criteria is required.');
    const schemes = loadSchemes();
    if (scheme) {
      saveSchemes(schemes.map((s) => (s.id === scheme.id ? { ...s, ...form } : s)));
      onSaved(`Scheme ${form.name} updated.`);
    } else {
      const id = nextId('scheme', 'GS', 3);
      saveSchemes([...schemes, { ...form, id }]);
      onSaved(`Scheme ${form.name} added with ID ${id}.`);
    }
  };

  return (
    <Modal open={open} title={scheme ? `Edit Scheme - ${scheme.id}` : 'Add Government Scheme'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <ErrorNote message={error} />
        <div className="sm:col-span-2">
          <Field label="Scheme Name" required><input className={inputClass} value={form.name} onChange={set('name')} /></Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" required><textarea className={inputClass} rows={2} value={form.description} onChange={set('description')} /></Field>
        </div>
        <Field label="Eligibility Criteria" required><textarea className={inputClass} rows={2} value={form.eligibility} onChange={set('eligibility')} /></Field>
        <Field label="Required Documents"><textarea className={inputClass} rows={2} value={form.documents} onChange={set('documents')} /></Field>
        <Field label="Application Process"><textarea className={inputClass} rows={2} value={form.process} onChange={set('process')} /></Field>
        <Field label="Last Date"><input type="date" className={inputClass} value={form.lastDate} onChange={set('lastDate')} min={todayISO()} /></Field>
        <div className="flex items-end gap-3 sm:col-span-2">
          <Button type="submit"><Save size={16} /> {scheme ? 'Save Changes' : 'Add Scheme'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Announcements Management ---------- */

function AnnouncementsSection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const announcements = [...loadAnnouncements()].sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));

  const confirmDelete = () => {
    if (!deleting) return;
    saveAnnouncements(loadAnnouncements().filter((a) => a.id !== deleting.id));
    setDeleting(null);
    onRefresh();
    onToast('Announcement deleted.');
  };

  return (
    <>
      <SectionCard
        title="Announcements Management"
        subtitle="Announcements published here appear instantly on the citizen dashboard"
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> Create Announcement</Button>}
      >
        {announcements.length === 0 ? (
          <EmptyState message="No announcements posted yet." />
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <article key={a.id} className="rounded-xl border border-gray-100 p-4 transition hover:border-green-200">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-800">{a.title}</h3>
                      {a.eventDate && (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                          Event: {formatDate(a.eventDate)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-600">{a.body}</p>
                    <p className="mt-1 text-xs text-gray-400">Posted {formatDateTime(a.postedAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" onClick={() => setEditing(a)} aria-label={`Edit announcement ${a.id}`}><Pencil size={15} /></Button>
                    <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(a)} aria-label={`Delete announcement ${a.id}`}><Trash2 size={15} /></Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </SectionCard>

      <AnnouncementFormModal
        open={adding || !!editing}
        announcement={editing}
        onClose={() => { setAdding(false); setEditing(null); }}
        onSaved={(msg) => { onRefresh(); onToast(msg); setAdding(false); setEditing(null); }}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Announcement"
        message={`Delete announcement "${deleting?.title ?? ''}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

function AnnouncementFormModal({ open, announcement, onClose, onSaved }: {
  open: boolean;
  announcement: Announcement | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState(() => ({
    title: announcement?.title ?? '',
    body: announcement?.body ?? '',
    eventDate: announcement?.eventDate ?? '',
  }));
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.title.trim()) return setError('Announcement title is required.');
    if (!form.body.trim()) return setError('Announcement content is required.');
    const announcements = loadAnnouncements();
    if (announcement) {
      saveAnnouncements(announcements.map((a) => (a.id === announcement.id ? { ...a, ...form } : a)));
      onSaved('Announcement updated. Citizens will see the change immediately.');
    } else {
      const id = nextId('announcement', 'A', 3);
      saveAnnouncements([...announcements, { ...form, id, postedAt: new Date().toISOString() }]);
      onSaved(`Announcement ${id} published to all citizens.`);
    }
  };

  return (
    <Modal open={open} title={announcement ? 'Edit Announcement' : 'Create Announcement'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorNote message={error} />
        <Field label="Title" required><input className={inputClass} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></Field>
        <Field label="Content" required>
          <textarea className={inputClass} rows={4} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
        </Field>
        <Field label="Event Date (optional)">
          <input type="date" className={inputClass} value={form.eventDate} onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))} />
        </Field>
        <div className="flex gap-3">
          <Button type="submit"><Save size={16} /> {announcement ? 'Save Changes' : 'Publish Announcement'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Emergency Contacts Management ---------- */

function EmergencySection({ onToast, onRefresh }: { onToast: (m: string) => void; onRefresh: Refresh }) {
  const contacts = loadEmergency();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [error, setError] = useState<string | null>(null);

  const startEdit = (c: EmergencyContact) => {
    setEditingId(c.id);
    setDraftName(c.name);
    setDraftPhone(c.phone);
    setDraftRole(c.role);
    setError(null);
  };

  const save = (id: string) => {
    if (!draftName.trim()) return setError('Contact name is required.');
    if (!isTenDigits(draftPhone) && !/^[0-9]{3}$/.test(draftPhone)) {
      return setError('Phone must be 10 digits (or 3 digits like 100).');
    }
    saveEmergency(
      loadEmergency().map((c) =>
        c.id === id ? { ...c, name: draftName.trim(), phone: draftPhone, role: draftRole.trim() } : c
      )
    );
    setEditingId(null);
    onRefresh();
    onToast('Emergency contact updated.');
  };

  return (
    <SectionCard
      title="Emergency Information"
      subtitle="Keep emergency numbers up to date for all villagers"
    >
      {contacts.length === 0 ? (
        <EmptyState message="No emergency contacts listed." />
      ) : (
        <TableWrap minWidth={640}>
          <thead>
            <tr className="border-b border-gray-200">
              <th className={th}>Contact</th>
              <th className={th}>Phone Number</th>
              <th className={th}>Purpose</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {contacts.map((c) =>
              editingId === c.id ? (
                <tr key={c.id}>
                  <td className={`${td} sm:col-span-2`}>
                    <input className={inputClass} value={draftName} onChange={(e) => setDraftName(e.target.value)} />
                    {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
                  </td>
                  <td className={td}>
                    <input
                      className={inputClass}
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      inputMode="numeric"
                    />
                  </td>
                  <td className={td}><input className={inputClass} value={draftRole} onChange={(e) => setDraftRole(e.target.value)} /></td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      <Button onClick={() => save(c.id)}><Save size={14} /></Button>
                      <Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={c.id} className="transition hover:bg-green-50/40">
                  <td className={td}>
                    <p className="flex items-center gap-2 font-medium text-gray-800"><Siren size={15} className="text-red-600" /> {c.name}</p>
                  </td>
                  <td className={td}>
                    <a href={`tel:${c.phone}`} className="flex items-center gap-1.5 font-bold text-red-700 hover:underline">
                      <Phone size={13} /> {c.phone}
                    </a>
                  </td>
                  <td className={`${td} text-gray-600`}>{c.role}</td>
                  <td className={td}>
                    <Button variant="ghost" onClick={() => startEdit(c)}><Pencil size={15} /> Edit</Button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </TableWrap>
      )}
    </SectionCard>
  );
}
