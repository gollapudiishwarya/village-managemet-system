import { useEffect, useState } from 'react';
import { LoginPage } from '@/pages/LoginPage';
import { CitizenDashboard } from '@/pages/CitizenDashboard';
import { WorkerDashboard } from '@/pages/WorkerDashboard';
import { seedDatabase, getSession, clearSession } from '@/lib/storage';
import type { Session } from '@/lib/types';
import { Button } from '@/components/ui';

function useHashRoute(): string {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();

  useEffect(() => {
    seedDatabase();
  }, []);

  if (!hash.startsWith('#citizen') && !hash.startsWith('#worker')) {
    return <LoginPage />;
  }

  const session: Session | null = getSession();
  if (!session) {
    return (
      <AccessGate
        message="Your session has expired or you are not logged in. Please log in to continue."
        actionLabel="Go to Login"
        onAction={() => { clearSession(); window.location.hash = ''; }}
      />
    );
  }

  if (hash.startsWith('#citizen')) {
    if (session.role !== 'citizen') {
      return (
        <AccessGate
          message="Access denied. This area is for citizens only. Please use the service worker portal."
          actionLabel="Go to Worker Dashboard"
          onAction={() => { window.location.hash = '#worker'; }}
        />
      );
    }
    return <CitizenDashboard session={session} />;
  }

  if (session.role !== 'worker') {
    return (
      <AccessGate
        message="Access denied. This area is for service workers only."
        actionLabel="Go to Citizen Dashboard"
        onAction={() => { window.location.hash = '#citizen'; }}
      />
    );
  }
  return <WorkerDashboard session={session} />;
}

function AccessGate({ message, actionLabel, onAction }: {
  message: string;
  actionLabel: string;
  onAction: () => void;
}) {
  useEffect(() => {
    seedDatabase();
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-bold text-gray-800">Restricted Access</h1>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <Button className="mt-6 w-full" onClick={onAction}>{actionLabel}</Button>
      </div>
    </div>
  );
}
