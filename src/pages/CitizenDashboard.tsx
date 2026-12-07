import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Droplets,
  Eye,
  FileText,
  ImagePlus,
  Landmark,
  LayoutDashboard,
  ListChecks,
  MessageSquarePlus,
  Phone,
  Save,
  Siren,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '@/components/DashboardLayout';
import {
  Button,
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
import { COMPLAINT_CATEGORIES, type Complaint, type ComplaintCategory, type Session } from '@/lib/types';
import {
  loadAnnouncements,
  loadComplaints,
  loadCitizens,
  loadEmergency,
  loadSchemes,
  loadServices,
  nextId,
  saveCitizens,
  saveComplaints,
} from '@/lib/storage';
import { formatDate, formatDateTime, isTenDigits } from '@/lib/utils';

const NAV: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { key: 'profile', label: 'My Profile', icon: <User size={18} /> },
  { key: 'submit', label: 'Submit Complaint', icon: <MessageSquarePlus size={18} /> },
  { key: 'complaints', label: 'My Complaints', icon: <ListChecks size={18} /> },
  { key: 'services', label: 'Village Services', icon: <Droplets size={18} /> },
  { key: 'schemes', label: 'Government Schemes', icon: <Landmark size={18} /> },
  { key: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
  { key: 'emergency', label: 'Emergency Contacts', icon: <Siren size={18} /> },
];

export function CitizenDashboard({ session }: { session: Session }) {
  const [active, setActive] = useState('dashboard');
  const [citizen, setCitizen] = useState(() => loadCitizens().find((c) => c.id === session.id));
  const [complaints, setComplaints] = useState<Complaint[]>(() => loadComplaints());
  const [toast, showToast] = useToast();
  const [viewing, setViewing] = useState<Complaint | null>(null);

  if (!citizen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6 text-center">
        <div>
          <p className="font-semibold text-gray-800">Your citizen account could not be found.</p>
          <Button className="mt-4" onClick={() => { window.location.hash = ''; window.location.reload(); }}>Back to Login</Button>
        </div>
      </div>
    );
  }

  const mine = complaints.filter((c) => c.citizenId === citizen.id);
  const pending = mine.filter((c) => c.status === 'Pending' || c.status === 'Submitted').length;
  const resolved = mine.filter((c) => c.status === 'Resolved').length;
  const services = loadServices();
  const schemes = loadSchemes();
  const announcements = loadAnnouncements();

  const refreshComplaints = () => setComplaints(loadComplaints());

  const submitComplaint = (data: { category: ComplaintCategory; description: string; location: string; image?: string }) => {
    const list = loadComplaints();
    const id = nextId('complaint', 'C', 3);
    const now = new Date().toISOString();
    const complaint: Complaint = {
      id,
      citizenId: citizen.id,
      citizenName: citizen.fullName,
      mobile: citizen.mobile,
      category: data.category,
      description: data.description,
      location: data.location,
      submittedAt: now,
      image: data.image,
      status: 'Submitted',
      assignedWorker: '',
      remarks: '',
      updatedAt: now,
    };
    saveComplaints([complaint, ...list]);
    refreshComplaints();
    showToast(`Complaint ${id} submitted successfully.`);
    return id;
  };

  const saveProfile = (updates: Partial<typeof citizen>) => {
    const citizens = loadCitizens().map((c) => (c.id === citizen.id ? { ...c, ...updates } : c));
    saveCitizens(citizens);
    setCitizen(citizens.find((c) => c.id === citizen.id));
  };

  const nav = (key: string) => setActive(key);

  return (
    <DashboardLayout session={session} navItems={NAV} active={active} onNavigate={nav}>
      {active === 'dashboard' && (
        <CitizenOverview
          name={citizen.fullName}
          stats={{
            total: mine.length,
            pending,
            resolved,
            services: services.length,
            schemes: schemes.length,
          }}
          complaints={mine.slice(0, 5)}
          announcements={announcements.slice(0, 3)}
          onViewComplaint={(c) => setViewing(c)}
          onNavigate={nav}
        />
      )}
      {active === 'profile' && <ProfileSection citizen={citizen} onSave={saveProfile} onToast={showToast} />}
      {active === 'submit' && (
        <SubmitComplaintSection
          onSubmit={submitComplaint}
          onViewComplaint={(id) => {
            const found = loadComplaints().find((c) => c.id === id);
            if (found) setViewing(found);
          }}
        />
      )}
      {active === 'complaints' && (
        <MyComplaintsSection complaints={mine} onView={(c) => setViewing(c)} />
      )}
      {active === 'services' && <ServicesSection />}
      {active === 'schemes' && <SchemesSection />}
      {active === 'announcements' && <AnnouncementsSection />}
      {active === 'emergency' && <EmergencySection />}

      <ComplaintDetailModal complaint={viewing} onClose={() => { setViewing(null); refreshComplaints(); }} />
      <Toast message={toast} />
    </DashboardLayout>
  );
}

function CitizenOverview({ name, stats, complaints, announcements, onViewComplaint, onNavigate }: {
  name: string;
  stats: { total: number; pending: number; resolved: number; services: number; schemes: number };
  complaints: Complaint[];
  announcements: ReturnType<typeof loadAnnouncements>;
  onViewComplaint: (c: Complaint) => void;
  onNavigate: (key: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-green-700 to-green-600 p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold">Welcome back, {name}</h1>
        <p className="mt-1 text-green-100">Here is the latest from your village. Jai Gram Panchayat.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button className="bg-white text-green-800 hover:bg-green-50" onClick={() => onNavigate('submit')}>
            <MessageSquarePlus size={16} /> Submit Complaint
          </Button>
          <Button className="border border-white/40 bg-transparent text-white hover:bg-white/10" onClick={() => onNavigate('schemes')}>
            <Landmark size={16} /> View Schemes
          </Button>
          <Button className="border border-white/40 bg-transparent text-white hover:bg-white/10" onClick={() => onNavigate('announcements')}>
            <Bell size={16} /> Announcements
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={<User size={22} />} label="My Profile" value="View" onClick={() => onNavigate('profile')} />
        <StatCard icon={<FileText size={22} />} label="Total Complaints" value={stats.total} tone="blue" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<Clock size={22} />} label="Pending Complaints" value={stats.pending} tone="amber" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<CheckCircle2 size={22} />} label="Resolved Complaints" value={stats.resolved} tone="emerald" onClick={() => onNavigate('complaints')} />
        <StatCard icon={<Droplets size={22} />} label="Village Services" value={stats.services} onClick={() => onNavigate('services')} />
        <StatCard icon={<Landmark size={22} />} label="Government Schemes" value={stats.schemes} tone="gray" onClick={() => onNavigate('schemes')} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="My Recent Complaints"
          action={<Button variant="ghost" onClick={() => onNavigate('complaints')}>View all</Button>}
        >
          {complaints.length === 0 ? (
            <EmptyState message="You have not submitted any complaints yet." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {complaints.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {c.id} - {c.category}
                    </p>
                    <p className="truncate text-xs text-gray-500">{formatDate(c.submittedAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={c.status} />
                    <Button variant="ghost" onClick={() => onViewComplaint(c)} aria-label={`View complaint ${c.id}`}>
                      <Eye size={16} />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Latest Village Announcements"
          action={<Button variant="ghost" onClick={() => onNavigate('announcements')}>View all</Button>}
        >
          {announcements.length === 0 ? (
            <EmptyState message="No announcements at the moment." />
          ) : (
            <ul className="space-y-3">
              {announcements.map((a) => (
                <li key={a.id} className="flex gap-3 rounded-lg bg-green-50/60 p-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                    <Calendar size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{a.title}</p>
                    <p className="line-clamp-2 text-xs text-gray-500">{a.body}</p>
                    {a.eventDate && <p className="mt-1 text-xs font-medium text-green-700">Event date: {formatDate(a.eventDate)}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function ProfileSection({ citizen, onSave, onToast }: {
  citizen: NonNullable<ReturnType<typeof loadCitizens>[number]>;
  onSave: (updates: Partial<typeof citizen>) => void;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    fullName: citizen.fullName,
    fatherName: citizen.fatherName,
    dob: citizen.dob,
    gender: citizen.gender,
    email: citizen.email,
    houseNumber: citizen.houseNumber,
    village: citizen.village,
    ward: citizen.ward,
    address: citizen.address,
    category: citizen.category,
  });
  const [editing, setEditing] = useState(false);

  const rows: Array<[string, string]> = [
    ['Citizen ID', citizen.id],
    ['Full Name', citizen.fullName],
    ["Father's / Husband's Name", citizen.fatherName || '-'],
    ['Date of Birth', formatDate(citizen.dob)],
    ['Gender', citizen.gender],
    ['Mobile Number', citizen.mobile],
    ['Email Address', citizen.email || '-'],
    ['House Number', citizen.houseNumber || '-'],
    ['Village Name', citizen.village],
    ['Ward Number', citizen.ward],
    ['Address', citizen.address || '-'],
    ['Household Category', citizen.category],
  ];

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    onSave({
      fullName: form.fullName.trim(),
      fatherName: form.fatherName.trim(),
      dob: form.dob,
      gender: form.gender,
      email: form.email.trim(),
      houseNumber: form.houseNumber.trim(),
      village: form.village.trim(),
      ward: form.ward,
      address: form.address.trim(),
      category: form.category,
    });
    setEditing(false);
    onToast('Profile updated successfully.');
  };

  return (
    <SectionCard
      title="My Profile"
      subtitle="View and update your personal information"
      action={
        !editing ? (
          <Button onClick={() => setEditing(true)}>Edit Profile</Button>
        ) : undefined
      }
    >
      {!editing ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="rounded-lg bg-gray-50 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
              <p className="mt-0.5 text-sm font-semibold text-gray-800">{value}</p>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" required><input className={inputClass} value={form.fullName} onChange={set('fullName')} /></Field>
          <Field label="Father's / Husband's Name"><input className={inputClass} value={form.fatherName} onChange={set('fatherName')} /></Field>
          <Field label="Date of Birth" required><input type="date" className={inputClass} value={form.dob} onChange={set('dob')} /></Field>
          <Field label="Gender" required>
            <select className={inputClass} value={form.gender} onChange={set('gender')}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </Field>
          <Field label="Email Address"><input className={inputClass} value={form.email} onChange={set('email')} /></Field>
          <Field label="House Number"><input className={inputClass} value={form.houseNumber} onChange={set('houseNumber')} /></Field>
          <Field label="Village Name" required><input className={inputClass} value={form.village} onChange={set('village')} /></Field>
          <Field label="Ward Number" required>
            <select className={inputClass} value={form.ward} onChange={set('ward')}>
              {['1', '2', '3', '4'].map((w) => <option key={w} value={w}>Ward {w}</option>)}
            </select>
          </Field>
          <Field label="Household Category" required>
            <select className={inputClass} value={form.category} onChange={set('category')}>
              <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Address"><textarea className={inputClass} rows={2} value={form.address} onChange={set('address')} /></Field>
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit"><Save size={16} /> Save Changes</Button>
            <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </form>
      )}
      <p className="mt-4 text-xs text-gray-400">Note: your mobile number cannot be changed. Contact the Panchayat office for that.</p>
    </SectionCard>
  );
}

function SubmitComplaintSection({ onSubmit, onViewComplaint }: {
  onSubmit: (data: { category: ComplaintCategory; description: string; location: string; image?: string }) => string;
  onViewComplaint: (id: string) => void;
}) {
  const [category, setCategory] = useState<ComplaintCategory>('Water Supply');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [image, setImage] = useState<string | undefined>(undefined);
  const [imageName, setImageName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const pickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result));
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!description.trim() || description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }
    if (!location.trim()) {
      setError('Please enter the location of the issue.');
      return;
    }
    const id = onSubmit({ category, description: description.trim(), location: location.trim(), image });
    setSubmittedId(id);
    setDescription('');
    setLocation('');
    setImage(undefined);
    setImageName('');
  };

  return (
    <div className="space-y-6">
      {submittedId && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-600" />
          <div>
            <p className="font-semibold text-green-900">Complaint submitted successfully!</p>
            <p className="text-sm text-green-800">
              Your complaint ID is <span className="font-bold">{submittedId}</span>. Track its progress under "My Complaints".
            </p>
            <button className="mt-1 text-sm font-medium text-green-700 underline" onClick={() => onViewComplaint(submittedId)}>
              View complaint details
            </button>
          </div>
        </div>
      )}

      <SectionCard title="Submit a Complaint" subtitle="Report an issue to the village administration">
        <form onSubmit={submit} className="grid max-w-2xl gap-4">
          <ErrorNote message={error} />
          <div className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
            Complaint ID will be generated automatically after submission.
          </div>
          <Field label="Complaint Category" required>
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as ComplaintCategory)}>
              {COMPLAINT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Complaint Description" required>
            <textarea
              className={inputClass}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue clearly..."
            />
          </Field>
          <Field label="Location" required>
            <input
              className={inputClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Ward 2, near the school"
            />
          </Field>
          <Field label="Photo (optional, max 2 MB)">
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm transition hover:border-green-500 ${image ? 'text-green-800' : 'text-gray-500'}`}>
              {image ? <ImagePlus size={18} /> : <Upload size={18} />}
              {image ? imageName : 'Choose an image to attach'}
              <input type="file" accept="image/*" className="hidden" onChange={pickImage} />
            </label>
          </Field>
          {image && (
            <div className="flex items-center gap-3">
              <img src={image} alt="Complaint attachment preview" className="h-20 w-20 rounded-lg object-cover" />
              <Button variant="secondary" onClick={() => { setImage(undefined); setImageName(''); }}>Remove photo</Button>
            </div>
          )}
          <div>
            <Button type="submit"><MessageSquarePlus size={16} /> Submit Complaint</Button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
      <AlertCircle size={16} className="shrink-0" />
      {message}
    </div>
  );
}

function MyComplaintsSection({ complaints, onView }: { complaints: Complaint[]; onView: (c: Complaint) => void }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = complaints.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || c.id.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <SectionCard title="My Complaints" subtitle="Track the status of every complaint you have submitted">
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className={`${inputClass} sm:max-w-xs`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by ID, category or text..."
        />
        <select className={`${inputClass} sm:max-w-xs`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          <option>Submitted</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Rejected</option>
        </select>
      </div>
      {filtered.length === 0 ? (
        <EmptyState message="No complaints found." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="pb-3 pr-4">Complaint ID</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Description</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Worker Remarks</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => (
                <tr key={c.id} className="align-top transition hover:bg-green-50/40">
                  <td className="py-3 pr-4 font-semibold text-gray-800">{c.id}</td>
                  <td className="py-3 pr-4 text-gray-700">{c.category}</td>
                  <td className="max-w-[220px] py-3 pr-4"><p className="line-clamp-2 text-gray-600">{c.description}</p></td>
                  <td className="py-3 pr-4 text-gray-500">{formatDate(c.submittedAt)}</td>
                  <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                  <td className="max-w-[200px] py-3 pr-4 text-gray-600">{c.remarks || '-'}</td>
                  <td className="py-3">
                    <Button variant="ghost" onClick={() => onView(c)}><Eye size={16} /> View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

export function ServicesSection() {
  const services = loadServices();
  return (
    <SectionCard title="Village Services" subtitle="Services available to all citizens of the village">
      {services.length === 0 ? (
        <EmptyState message="No services listed yet." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((s) => (
            <div key={s.id} className="flex flex-col rounded-xl border border-gray-100 bg-gray-50/60 p-4 transition hover:border-green-200 hover:shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white">
                  <Droplets size={18} />
                </span>
                <div>
                  <p className="font-semibold text-gray-800">{s.name}</p>
                  <p className="text-xs text-gray-400">Service ID: {s.id}</p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm text-gray-600">{s.description}</p>
              <div className="mt-3 space-y-1 text-xs text-gray-500">
                <p className="flex items-center gap-2"><User size={13} /> {s.worker}</p>
                <p className="flex items-center gap-2"><Phone size={13} /> {s.contact}</p>
                <p className="flex items-center gap-2"><Clock size={13} /> {s.availability}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function SchemesSection() {
  const schemes = loadSchemes();
  const [detail, setDetail] = useState<(typeof schemes)[number] | null>(null);

  return (
    <>
      <SectionCard title="Government Schemes" subtitle="Central and state schemes you can apply for">
        {schemes.length === 0 ? (
          <EmptyState message="No schemes published yet." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {schemes.map((s) => (
              <div key={s.id} className="flex flex-col rounded-xl border border-gray-100 p-4 transition hover:border-green-200 hover:shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{s.name}</p>
                    <p className="text-xs text-gray-400">Scheme ID: {s.id} - Last date: {s.lastDate}</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <Landmark size={17} />
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm text-gray-600">{s.description}</p>
                <p className="mt-2 text-xs text-gray-500"><span className="font-medium text-gray-700">Eligibility:</span> {s.eligibility}</p>
                <div className="mt-3">
                  <Button variant="secondary" onClick={() => setDetail(s)}>
                    <Sparkles size={15} /> View Details &amp; Apply
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <Modal open={!!detail} title={detail?.name ?? ''} onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-3 text-sm text-gray-700">
            <p><span className="font-semibold">Description:</span> {detail.description}</p>
            <p><span className="font-semibold">Eligibility:</span> {detail.eligibility}</p>
            <p><span className="font-semibold">Required Documents:</span> {detail.documents}</p>
            <p><span className="font-semibold">Application Process:</span> {detail.process}</p>
            <p><span className="font-semibold">Last Date:</span> {detail.lastDate}</p>
            <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
              To apply, visit the Village Panchayat office with the listed documents. A service worker can help you complete the application.
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function AnnouncementsSection() {
  const announcements = loadAnnouncements();
  const sorted = [...announcements].sort((a, b) => (a.postedAt < b.postedAt ? 1 : -1));
  return (
    <SectionCard title="Village Announcements" subtitle="Public notices, meetings and upcoming events">
      {sorted.length === 0 ? (
        <EmptyState message="No announcements at the moment." />
      ) : (
        <div className="space-y-4">
          {sorted.map((a) => (
            <article key={a.id} className="rounded-xl border border-gray-100 p-4 transition hover:border-green-200 hover:shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-gray-800">{a.title}</h3>
                {a.eventDate && (
                  <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                    Event: {formatDate(a.eventDate)}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-gray-600">{a.body}</p>
              <p className="mt-2 text-xs text-gray-400">Posted on {formatDateTime(a.postedAt)}</p>
            </article>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function EmergencySection() {
  const contacts = loadEmergency();
  return (
    <SectionCard title="Emergency Contacts" subtitle="Reach the right department quickly in an emergency">
      {contacts.length === 0 ? (
        <EmptyState message="No emergency contacts listed." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center gap-4 rounded-xl border border-red-100 bg-red-50/40 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
                <Siren size={19} />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-800">{c.name}</p>
                <p className="text-xs text-gray-500">{c.role}</p>
                <a href={`tel:${c.phone}`} className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-red-700 hover:underline">
                  <Phone size={13} /> {c.phone}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function ComplaintDetailModal({ complaint, onClose }: { complaint: Complaint | null; onClose: () => void }) {
  return (
    <Modal open={!!complaint} title={complaint ? `Complaint ${complaint.id}` : ''} onClose={onClose}>
      {complaint && (
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Status</span>
            <StatusBadge status={complaint.status} />
          </div>
          <p><span className="font-semibold">Category:</span> {complaint.category}</p>
          <p><span className="font-semibold">Description:</span> {complaint.description}</p>
          <p><span className="font-semibold">Location:</span> {complaint.location}</p>
          <p><span className="font-semibold">Submitted:</span> {formatDateTime(complaint.submittedAt)}</p>
          <p><span className="font-semibold">Last Update:</span> {formatDateTime(complaint.updatedAt)}</p>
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


