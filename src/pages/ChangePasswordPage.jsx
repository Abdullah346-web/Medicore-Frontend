import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import AppButton from '../components/AppButton';
import FormInput from '../components/FormInput';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { changePasswordRequest } from '../services/authService';
import { getErrorMessage } from '../services/apiClient';
import { getDashboardPath } from '../services/roleUtils';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { role, setMustChangePassword } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      await changePasswordRequest({ oldPassword, newPassword });
      setMustChangePassword(false);
      setSuccess('Password updated successfully. Redirecting to dashboard...');
      setTimeout(() => navigate(getDashboardPath(role), { replace: true }), 800);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="absolute right-0 top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      <div className="glass-panel panel-appear modal-pop relative w-full max-w-md rounded-2xl p-6">
        <h1 className="text-xl font-bold text-white">Change Password</h1>
        <p className="mt-1 text-sm text-slate-300">Please set a new secure password to continue.</p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <FormInput
            id="oldPassword"
            label="Old Password"
            type="password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
            required
          />

          <FormInput
            id="newPassword"
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Minimum 6 characters"
            required
          />

          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={success} />

          <AppButton type="submit" disabled={isLoading}>
            {isLoading ? <Spinner text="Updating..." /> : 'Update Password'}
          </AppButton>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
