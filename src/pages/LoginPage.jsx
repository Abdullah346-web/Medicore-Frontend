import { useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import AppButton from '../components/AppButton';
import FormInput from '../components/FormInput';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../services/roleUtils';
import { getErrorMessage } from '../services/apiClient';

const LoginPage = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = useMemo(() => location.state?.from?.pathname, [location.state]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await login({ email, password });
      const redirectPath = response?.user?.mustChangePassword
        ? '/change-password'
        : fromPath || getDashboardPath(response?.user?.role);

      navigate(redirectPath, { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
        <h2 className="text-xl font-semibold">Login</h2>
        <p className="mt-1 text-sm text-slate-600">Use your registered account credentials.</p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <FormInput
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />

          <FormInput
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            required
          />

          <AlertMessage type="error" message={error} />

          <AppButton type="submit" disabled={isLoading}>
            {isLoading ? <Spinner text="Signing in..." /> : 'Login'}
          </AppButton>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
