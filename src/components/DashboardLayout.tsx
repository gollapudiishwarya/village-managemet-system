import { useState, type ReactNode } from 'react';
import { LogOut, Menu, Sprout, X } from 'lucide-react';
import type { Session } from '@/lib/types';
import { clearSession } from '@/lib/storage';

export interface NavItem {
  key: string;
  label: string;
  icon: ReactNode;
}

export function DashboardLayout({ session, navItems, active, onNavigate, children }: {
  session: Session;
  navItems: NavItem[];
  active: string;
  onNavigate: (key: string) => void;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const logout = () => {
    clearSession();
    window.location.hash = '';
  };

  const roleLabel = session.role === 'citizen' ? 'Citizen Portal' : 'Service Worker Portal';

  return (
    <div className="flex min-h-screen bg-gray-100">
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-gray-900/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-green-800 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-green-700 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600">
            <Sprout size={22} />
          </span>
          <div className="leading-tight">
            <p className="font-bold">Village MS</p>
            <p className="text-xs text-green-200">{roleLabel}</p>
          </div>
          <button className="ml-auto rounded p-1 text-green-200 hover:bg-green-700 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                onNavigate(item.key);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active === item.key
                  ? 'bg-white text-green-800 shadow-sm'
                  : 'text-green-100 hover:bg-green-700'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="border-t border-green-700 px-3 py-4">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-green-100 transition hover:bg-green-700"
          >
            <LogOut size={18} className="shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <button className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-800">{session.name}</p>
            <p className="text-xs text-gray-500">{roleLabel}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-800 sm:flex">
              {session.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>

        <footer className="px-6 py-4 text-center text-xs text-gray-400">
          Village Management System - demonstration project. Data is stored in this browser only.
        </footer>
      </div>
    </div>
  );
}
