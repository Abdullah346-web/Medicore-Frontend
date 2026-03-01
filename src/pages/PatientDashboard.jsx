import { useEffect, useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import Spinner from '../components/Spinner';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  explainPrescription,
  fetchMyAppointments,
  fetchMyPrescriptions,
  fetchMyProfile,
  getErrorMessage,
} from '../services/dashboardService';

const navItems = [{ path: '/patient/dashboard', label: 'Dashboard' }];

const PatientDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [aiExplanations, setAiExplanations] = useState({});

  const loadData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [profileData, appointmentData, prescriptionData] = await Promise.all([
        fetchMyProfile(),
        fetchMyAppointments(),
        fetchMyPrescriptions(),
      ]);

      setProfile(profileData);
      setAppointments(appointmentData);
      setPrescriptions(prescriptionData);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExplain = async (prescription) => {
    setError('');

    try {
      const data = await explainPrescription({
        medicines: prescription.medicines,
        dosage: prescription.dosage,
        instructions: prescription.instructions,
      });

      setAiExplanations((prev) => ({
        ...prev,
        [prescription._id]: data?.explanation || data?.summary || JSON.stringify(data),
      }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  return (
    <DashboardLayout
      title="Patient Dashboard"
      subtitle="Profile, appointments, prescriptions, and medicine explanations"
      navItems={navItems}
    >
      {isLoading ? (
        <div className="glass-panel panel-appear rounded-2xl p-6">
          <Spinner text="Loading patient dashboard..." />
        </div>
      ) : (
        <div className="reveal-up space-y-6">
          <AlertMessage type="error" message={error} />

          <section className="glass-panel panel-appear soft-lift reveal-delay-1 rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Secure Patient Profile</h2>
            <div className="mt-3 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
              <p>
                <span className="font-semibold">Name:</span> {profile?.name || 'N/A'}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {profile?.email || 'N/A'}
              </p>
              <p>
                <span className="font-semibold">Phone:</span> {profile?.phone || 'N/A'}
              </p>
              <p>
                <span className="font-semibold">Age:</span> {profile?.age || 'N/A'}
              </p>
              <p className="capitalize">
                <span className="font-semibold">Gender:</span> {profile?.gender || 'N/A'}
              </p>
            </div>
          </section>

          <section className="glass-panel panel-appear soft-lift reveal-delay-2 rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Appointment History</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-left text-slate-300">
                    <th className="px-2 py-2">Date</th>
                    <th className="px-2 py-2">Doctor</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) => (
                    <tr key={item._id} className="border-b border-white/10 text-slate-100">
                      <td className="px-2 py-2">{new Date(item.date).toLocaleString()}</td>
                      <td className="px-2 py-2">{item.doctorId?.name || 'N/A'}</td>
                      <td className="px-2 py-2 capitalize">{item.status}</td>
                      <td className="px-2 py-2">{item.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!appointments.length ? (
              <p className="mt-3 text-sm text-slate-300">No appointments found.</p>
            ) : null}
          </section>

          <section className="glass-panel panel-appear soft-lift reveal-delay-3 rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Prescriptions & PDFs</h2>
            <ul className="mt-4 space-y-3">
              {prescriptions.map((prescription) => (
                <li key={prescription._id} className="rounded-lg border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200">
                  <p>
                    <span className="font-semibold">Doctor:</span> {prescription.doctorId?.name || 'N/A'}
                  </p>
                  <p>
                    <span className="font-semibold">Medicines:</span>{' '}
                    {prescription.medicines?.join(', ') || 'N/A'}
                  </p>
                  <p>
                    <span className="font-semibold">Dosage:</span>{' '}
                    {prescription.dosage?.join(', ') || 'N/A'}
                  </p>
                  <p>
                    <span className="font-semibold">Instructions:</span>{' '}
                    {prescription.instructions || 'N/A'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {prescription.pdfUrl ? (
                      <a
                        href={prescription.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400"
                      >
                        View / Download PDF
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">PDF not available</span>
                    )}

                    <button
                      type="button"
                      className="rounded-md border border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
                      onClick={() => handleExplain(prescription)}
                    >
                      Explain Medicines (AI)
                    </button>
                  </div>

                  {aiExplanations[prescription._id] ? (
                    <div className="mt-3 rounded-md border border-white/10 bg-slate-900/70 p-3 text-xs leading-5 text-slate-200">
                      {aiExplanations[prescription._id]}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            {!prescriptions.length ? (
              <p className="mt-3 text-sm text-slate-300">No prescriptions found.</p>
            ) : null}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default PatientDashboard;
