import { useState } from 'react';
import {
  AlertCircle,
  Droplets,
  Landmark,
  Loader2,
  Phone,
  ShieldCheck,
  Sprout,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button, Field, Modal, inputClass } from '@/components/ui';
import {
  SEED_WORKER_ID,
  SEED_WORKER_PASSWORD,
  loadCitizens,
  nextId,
  saveCitizens,
  setSession,
} from '@/lib/storage';
import { isTenDigits } from '@/lib/utils';
import type { Category, Citizen } from '@/lib/types';

const HERO_URL =
  'https://images.pexels.com/photos/40525937/pexels-photo-40525937.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
      <AlertCircle size={16} className="shrink-0" />
      {message}
    </div>
  );
}

export function LoginPage() {
  const [tab, setTab] = useState<'citizen' | 'worker'>('citizen');
  const [mobile, setMobile] = useState('');
  const [citizenPassword, setCitizenPassword] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [workerPassword, setWorkerPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotResult, setForgotResult] = useState<string | null>(null);

  const citizenLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isTenDigits(mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!citizenPassword) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const citizen = loadCitizens().find((c) => c.mobile === mobile);
      if (!citizen || citizen.password !== citizenPassword) {
        setError('Invalid mobile number or password. Please try again.');
        setLoading(false);
        return;
      }
      setSession({ role: 'citizen', id: citizen.id, name: citizen.fullName });
      window.location.hash = '#citizen';
      window.location.reload();
    }, 500);
  };

  const workerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!workerId.trim()) {
      setError('Please enter your Worker ID.');
      return;
    }
    if (!workerPassword) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      if (workerId.trim().toUpperCase() !== SEED_WORKER_ID || workerPassword !== SEED_WORKER_PASSWORD) {
        setError('Invalid Worker ID or password. Please try again.');
        setLoading(false);
        return;
      }
      setSession({ role: 'worker', id: SEED_WORKER_ID, name: 'Service Worker ' + SEED_WORKER_ID });
      window.location.hash = '#worker';
      window.location.reload();
    }, 500);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    const citizen = loadCitizens().find((c) => c.mobile === forgotMobile.trim());
    setForgotResult(
      citizen
        ? `Identity verified. Your password is: ${citizen.password}`
        : 'No citizen account found with that mobile number.'
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white">
          <Sprout size={22} />
        </span>
        <div>
          <p className="font-bold text-gray-800">Village Management System</p>
          <p className="text-xs text-gray-500">Rampur Village Panchayat</p>
        </div>
        <span className="ml-auto hidden items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 sm:flex">
          <Landmark size={14} /> Digital Village Initiative
        </span>
      </header>

      <div className="grid flex-1 lg:grid-cols-2">
        <div
          className="relative hidden bg-cover bg-center lg:block"
          style={{ backgroundImage: `url(${HERO_URL})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-green-950/90 via-green-900/60 to-green-800/40" />
          <div className="relative flex h-full flex-col justify-end p-10 text-white">
            <h1 className="max-w-md text-3xl font-bold leading-snug">
              One portal for your village - complaints, services and schemes.
            </h1>
            <p className="mt-3 max-w-md text-green-100">
              Citizens can track complaints and access village services. Service workers manage citizens,
              households and village administration - all in one place.
            </p>
            <div className="mt-8 flex gap-6 text-sm">
              <span className="flex items-center gap-2"><Droplets size={16} /> Water &amp; sanitation</span>
              <span className="flex items-center gap-2"><ShieldCheck size={16} /> Secure role-based access</span>
              <span className="flex items-center gap-2"><Users size={16} /> Community first</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1.5">
              <button
                type="button"
                onClick={() => { setTab('citizen'); setError(null); }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  tab === 'citizen' ? 'bg-white text-green-700 shadow' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Citizen Login
              </button>
              <button
                type="button"
                onClick={() => { setTab('worker'); setError(null); }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                  tab === 'worker' ? 'bg-white text-green-700 shadow' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Service Worker Login
              </button>
            </div>

            {tab === 'citizen' ? (
              <form onSubmit={citizenLogin} className="space-y-4" noValidate>
                <h2 className="text-xl font-bold text-gray-800">Welcome back, Citizen</h2>
                <p className="text-sm text-gray-500">Sign in with your registered mobile number.</p>
                <ErrorNote message={error} />
                <Field label="Mobile Number" required>
                  <div className="relative">
                    <Phone size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      className={`${inputClass} pl-9`}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      inputMode="numeric"
                      autoComplete="username"
                    />
                  </div>
                </Field>
                <Field label="Password" required>
                  <input
                    type="password"
                    className={inputClass}
                    value={citizenPassword}
                    onChange={(e) => setCitizenPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                </Field>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? 'Signing in...' : 'Login as Citizen'}
                </Button>
                <div className="flex justify-between text-sm">
                  <button type="button" className="font-medium text-green-700 hover:underline" onClick={() => setRegisterOpen(true)}>
                    Register as new citizen
                  </button>
                  <button type="button" className="text-gray-500 hover:underline" onClick={() => setForgotOpen(true)}>
                    Forgot password?
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={workerLogin} className="space-y-4" noValidate>
                <h2 className="text-xl font-bold text-gray-800">Service Worker Login</h2>
                <p className="text-sm text-gray-500">Sign in with the Worker ID issued by the Panchayat.</p>
                <ErrorNote message={error} />
                <Field label="Worker ID" required>
                  <input
                    className={inputClass}
                    value={workerId}
                    onChange={(e) => setWorkerId(e.target.value)}
                    placeholder="e.g. W001"
                    autoComplete="username"
                  />
                </Field>
                <Field label="Password" required>
                  <input
                    type="password"
                    className={inputClass}
                    value={workerPassword}
                    onChange={(e) => setWorkerPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                </Field>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? 'Signing in...' : 'Login as Service Worker'}
                </Button>
              </form>
            )}

            <div className="mt-8 rounded-xl border border-green-100 bg-green-50/60 p-4 text-sm text-green-900">
              <p className="flex items-center gap-2 font-semibold"><ShieldCheck size={15} /> Demonstration credentials</p>
              <div className="mt-2 grid gap-1 text-xs">
                <p><span className="font-medium">Citizen:</span> 9876500001 / ravi123 (also ...0002 / lakshmi123, ...0003 / suresh123)</p>
                <p><span className="font-medium">Service Worker:</span> W001 / worker123</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <RegisterModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
      <Modal open={forgotOpen} title="Reset Password" onClose={() => { setForgotOpen(false); setForgotResult(null); }}>
        <form onSubmit={handleForgot} className="space-y-4">
          <p className="text-sm text-gray-500">Enter your registered mobile number to recover your password.</p>
          <Field label="Mobile Number" required>
            <input
              className={inputClass}
              value={forgotMobile}
              onChange={(e) => setForgotMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              inputMode="numeric"
              placeholder="9876543210"
            />
          </Field>
          {forgotResult && (
            <p className={`rounded-lg px-3 py-2 text-sm ${forgotResult.startsWith('Identity') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
              {forgotResult}
            </p>
          )}
          <Button type="submit" className="w-full">Recover Password</Button>
        </form>
      </Modal>
    </div>
  );
}

function RegisterModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    fullName: '',
    fatherName: '',
    dob: '',
    gender: 'Male' as Citizen['gender'],
    mobile: '',
    email: '',
    houseNumber: '',
    village: 'Rampur',
    ward: '1',
    address: '',
    category: 'General' as Category,
    password: '',
    confirm: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim()) return setError('Please enter your full name.');
    if (!form.dob) return setError('Please select your date of birth.');
    if (!isTenDigits(form.mobile)) return setError('Mobile number must be exactly 10 digits.');
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (loadCitizens().some((c) => c.mobile === form.mobile)) return setError('An account with this mobile number already exists.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');

    const citizens = loadCitizens();
    const id = nextId('citizen', 'CIT', 3);
    const citizen: Citizen = {
      id,
      fullName: form.fullName.trim(),
      fatherName: form.fatherName.trim(),
      dob: form.dob,
      gender: form.gender,
      mobile: form.mobile,
      email: form.email.trim(),
      houseNumber: form.houseNumber.trim(),
      village: form.village.trim() || 'Rampur',
      ward: form.ward,
      address: form.address.trim(),
      category: form.category,
      password: form.password,
      createdAt: new Date().toISOString(),
    };
    saveCitizens([...citizens, citizen]);
    setSuccessId(id);
  };

  const close = () => {
    onClose();
    setSuccessId(null);
    setError(null);
  };

  return (
    <Modal open={open} title="Register as New Citizen" onClose={close} wide>
      {successId ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <UserPlus size={26} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Registration successful!</h3>
          <p className="text-sm text-gray-600">
            Your Citizen ID is <span className="font-bold text-green-700">{successId}</span>. You can now log in
            with your mobile number and password.
          </p>
          <Button onClick={close} className="w-full">Go to Login</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <ErrorNote message={error} />
          <Field label="Full Name" required>
            <input className={inputClass} value={form.fullName} onChange={set('fullName')} placeholder="Your full name" />
          </Field>
          <Field label="Father's / Husband's Name">
            <input className={inputClass} value={form.fatherName} onChange={set('fatherName')} />
          </Field>
          <Field label="Date of Birth" required>
            <input type="date" className={inputClass} value={form.dob} onChange={set('dob')} max={today()} />
          </Field>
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
              placeholder="10-digit mobile"
            />
          </Field>
          <Field label="Email Address">
            <input className={inputClass} value={form.email} onChange={set('email')} placeholder="name@example.com" />
          </Field>
          <Field label="House Number">
            <input className={inputClass} value={form.houseNumber} onChange={set('houseNumber')} />
          </Field>
          <Field label="Ward Number" required>
            <select className={inputClass} value={form.ward} onChange={set('ward')}>
              {['1', '2', '3', '4'].map((w) => <option key={w} value={w}>Ward {w}</option>)}
            </select>
          </Field>
          <Field label="Village Name" required>
            <input className={inputClass} value={form.village} onChange={set('village')} />
          </Field>
          <Field label="Household Category" required>
            <select className={inputClass} value={form.category} onChange={set('category')}>
              <option>General</option><option>OBC</option><option>SC</option><option>ST</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Full Address">
              <textarea className={inputClass} rows={2} value={form.address} onChange={set('address')} />
            </Field>
          </div>
          <Field label="Password" required>
            <input type="password" className={inputClass} value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" />
          </Field>
          <Field label="Confirm Password" required>
            <input type="password" className={inputClass} value={form.confirm} onChange={set('confirm')} />
          </Field>
          <Button type="submit" className="sm:col-span-2">Create Account</Button>
        </form>
      )}
    </Modal>
  );
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}
