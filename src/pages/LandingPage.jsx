import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../services/roleUtils';

const loginRoleLabel = {
  patient: 'User',
  admin: 'Admin',
  receptionist: 'Receptionist',
  doctor: 'Doctor',
};

const loginRoleBadgeClass = {
  patient: 'border-emerald-300/40 bg-emerald-400/20 text-emerald-200',
  admin: 'border-rose-300/40 bg-rose-400/20 text-rose-200',
  receptionist: 'border-amber-300/40 bg-amber-400/20 text-amber-200',
  doctor: 'border-sky-300/40 bg-sky-400/20 text-sky-200',
};

const serviceCards = [
  {
    title: 'Patient Management',
    description: 'Maintain structured digital records with quick patient search and profile access.',
  },
  {
    title: 'Appointment Scheduling',
    description: 'Coordinate clinic slots efficiently with calendar-based appointment workflows.',
  },
  {
    title: 'AI Smart Diagnosis',
    description: 'Use intelligent assistance to support initial diagnosis insights and recommendations.',
  },
  {
    title: 'Prescription & Analytics',
    description: 'Generate secure prescriptions and monitor clinic performance using smart analytics.',
  },
];

const LandingPage = ({ autoOpenLogin = false }) => {
  const { isAuthenticated, role, login, logout } = useAuth();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(autoOpenLogin);
  const [selectedLoginRole, setSelectedLoginRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (autoOpenLogin) {
      setSelectedLoginRole('patient');
      setIsModalOpen(true);
    }
  }, [autoOpenLogin]);

  useEffect(() => {
    const handleShortcutLogin = (event) => {
      if (!event.ctrlKey || !event.shiftKey) {
        return;
      }

      const key = event.key.toLowerCase();
      const roleByKey = {
        a: 'admin',
        r: 'receptionist',
        d: 'doctor',
      };

      const shortcutRole = roleByKey[key];

      if (!shortcutRole) {
        return;
      }

      event.preventDefault();
      setSelectedLoginRole(shortcutRole);
      setIsModalOpen(true);
      setError('');
      setPassword('');
    };

    window.addEventListener('keydown', handleShortcutLogin);
    return () => window.removeEventListener('keydown', handleShortcutLogin);
  }, []);

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  const openLoginModal = () => {
    setSelectedLoginRole('patient');
    setIsModalOpen(true);
    setError('');
  };

  const closeLoginModal = () => {
    setIsModalOpen(false);
    setPassword('');
    setError('');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await login({ email, password });

      if (response?.user?.role !== selectedLoginRole) {
        logout();
        setError(
          `This form is for ${loginRoleLabel[selectedLoginRole]} login only. Please use correct credentials.`
        );
        return;
      }

      const redirectPath = response?.user?.mustChangePassword
        ? '/change-password'
        : getDashboardPath(response?.user?.role);

      closeLoginModal();
      navigate(redirectPath, { replace: true });
    } catch (loginError) {
      setError(loginError?.response?.data?.message || loginError?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="blob-float absolute -left-24 top-0 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="blob-float blob-float-delayed absolute right-0 top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="blob-float absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      </div>

      <main
        className={`relative mx-auto max-w-6xl px-4 py-12 transition duration-500 sm:px-6 lg:px-8 ${
          isModalOpen ? 'scale-[0.99] blur-sm' : 'scale-100 blur-0'
        }`}
      >
        <section className="reveal-up mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex rounded-full border border-sky-200/40 bg-sky-300/10 px-4 py-1 text-sm font-medium text-sky-200 backdrop-blur">
            Smart Digital Clinic Management with AI Assistance
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Welcome to MediCore AI Clinic
          </h1>
          <h2 className="mt-4 text-lg text-slate-300 sm:text-xl">
            A modern AI-powered clinic management system designed for doctors, staff, and patients.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-300/90 sm:text-base">
            Digital patient records, appointment scheduling, smart AI diagnosis support, secure
            prescription system, and a complete analytics dashboard for modern healthcare teams.
          </p>

          <button
            type="button"
            onClick={openLoginModal}
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-900/30 transition duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:from-sky-400 hover:to-indigo-400"
          >
            Login to System
          </button>
        </section>

        <section className="reveal-up reveal-delay-1 mt-14">
          <h3 className="text-center text-2xl font-semibold text-white">Our Services</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {serviceCards.map((service, index) => (
              <article
                key={service.title}
                className="group reveal-up rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-black/20 backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:border-sky-300/40 hover:bg-white/10"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="mb-3 h-1 w-10 rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 transition group-hover:w-14" />
                <h4 className="text-base font-semibold text-white">{service.title}</h4>
                <p className="mt-2 text-sm leading-6 text-slate-300">{service.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {isModalOpen && (
        <div className="backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="modal-pop w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl shadow-black/40">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-xl font-semibold text-white">Login to your account</h4>
              </div>
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${loginRoleBadgeClass[selectedLoginRole]}`}
              >
                {loginRoleLabel[selectedLoginRole]}
              </span>
            </div>

            <form className="space-y-4" onSubmit={handleLogin}>
              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-200">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-900"
                  placeholder="Enter your email"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium text-slate-200">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-900"
                  placeholder="Enter your password"
                />
              </label>

              {error ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              ) : null}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeLoginModal}
                  className="w-full rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:from-slate-500 disabled:to-slate-500"
                >
                  {isLoading ? 'Signing In...' : 'Login'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
