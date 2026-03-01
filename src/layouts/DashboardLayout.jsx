import { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabel = {
  admin: 'Admin',
  doctor: 'Doctor',
  receptionist: 'Receptionist',
  patient: 'Patient',
};

const DashboardLayout = ({ title, subtitle, navItems, children }) => {
  const { user, role, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const activeNavItems = useMemo(() => navItems || [], [navItems]);

  const handleLogout = () => {
    logout();
    window.location.assign('/');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="absolute right-0 top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      </div>

      {isSidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      ) : null}

      <div className="relative flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-slate-900/85 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-8 flex items-center justify-between lg:justify-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">MediCore</p>
              <h2 className="text-lg font-bold text-white">AI Clinic Dashboard</h2>
            </div>
            <button
              type="button"
              className="rounded-md border border-slate-600 px-2 py-1 text-xs text-slate-200 transition hover:bg-slate-800 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              Close
            </button>
          </div>

          <p className="mb-3 text-xs uppercase tracking-wide text-slate-400">Navigation</p>
          <nav className="space-y-2">
            {activeNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-sky-400/20 text-sky-200'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
                onClick={() => setIsSidebarOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-3 text-sm backdrop-blur-md">
            <p className="font-semibold text-white">{user?.name || 'User'}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <p className="mt-1 inline-flex rounded-full bg-sky-400/20 px-2 py-0.5 text-xs font-semibold text-sky-200">
              {roleLabel[role] || 'User'}
            </p>
          </div>

          <button
            type="button"
            className="mt-4 w-full rounded-lg bg-gradient-to-r from-rose-500 to-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:from-rose-400 hover:to-rose-500"
            onClick={handleLogout}
          >
            Logout
          </button>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-white sm:text-2xl">{title}</h1>
                {subtitle ? <p className="text-sm text-slate-300">{subtitle}</p> : null}
              </div>
              <button
                type="button"
                className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 lg:hidden"
                onClick={() => setIsSidebarOpen(true)}
              >
                Menu
              </button>
            </div>
          </header>

          <main className="page-fade-in p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
