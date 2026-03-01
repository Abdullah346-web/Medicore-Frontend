import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import Spinner from '../components/Spinner';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  createPrescription,
  deleteAppointment,
  fetchAppointments,
  fetchDoctorAnalytics,
  fetchDoctorSchedule,
  fetchPatientTimeline,
  getErrorMessage,
  runSymptomCheck,
} from '../services/dashboardService';

const navItems = [{ path: '/doctor/dashboard', label: 'Dashboard' }];

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const DoctorDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [bookedPatients, setBookedPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientTimeline, setPatientTimeline] = useState([]);
  const [symptomResult, setSymptomResult] = useState(null);

  const [symptomForm, setSymptomForm] = useState({ symptoms: '', age: '', gender: 'male' });
  const [prescriptionForm, setPrescriptionForm] = useState({
    medicines: '',
    dosage: '',
    instructions: '',
  });

  const loadData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const today = getLocalDateString();
      const [doctorAnalytics, schedule, allAppointments] = await Promise.all([
        fetchDoctorAnalytics(),
        fetchDoctorSchedule(today),
        fetchAppointments(),
      ]);

      setAnalytics(doctorAnalytics);
      setAppointments(schedule);

      const uniquePatientsById = new Map();
      allAppointments.forEach((appointment) => {
        const patient = appointment.patientId;
        if (!patient?._id) {
          return;
        }

        if (!uniquePatientsById.has(patient._id)) {
          uniquePatientsById.set(patient._id, {
            _id: patient._id,
            name: patient.name || appointment.patientName || 'Patient',
          });
        }
      });

      setBookedPatients(Array.from(uniquePatientsById.values()));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedPatient = useMemo(
    () => bookedPatients.find((item) => item._id === selectedPatientId),
    [bookedPatients, selectedPatientId]
  );

  const handleLoadTimeline = async () => {
    if (!selectedPatientId) {
      setError('Please select a patient first.');
      return;
    }

    setError('');

    try {
      const data = await fetchPatientTimeline(selectedPatientId);
      setPatientTimeline(data.timeline || []);
    } catch (timelineError) {
      setError(getErrorMessage(timelineError));
    }
  };

  const handlePrescriptionSubmit = async (event) => {
    event.preventDefault();
    if (!selectedPatientId) {
      setError('Select a patient before creating prescription.');
      return;
    }

    setError('');
    setSuccess('');

    try {
      const medicines = prescriptionForm.medicines
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      const dosage = prescriptionForm.dosage
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      await createPrescription({
        patientId: selectedPatientId,
        medicines,
        dosage,
        instructions: prescriptionForm.instructions,
      });

      setSuccess('Prescription created successfully.');
      setPrescriptionForm({ medicines: '', dosage: '', instructions: '' });
      await handleLoadTimeline();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const handleSymptomCheck = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSymptomResult(null);

    try {
      const result = await runSymptomCheck({
        symptoms: symptomForm.symptoms,
        age: Number(symptomForm.age),
        gender: symptomForm.gender,
      });

      setSymptomResult(result);
      setSuccess('AI symptom check generated successfully.');
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    setError('');
    setSuccess('');

    try {
      await deleteAppointment(appointmentId);
      setAppointments((prevAppointments) =>
        prevAppointments.filter((appointment) => appointment._id !== appointmentId)
      );
      setSuccess('Appointment deleted successfully.');
      const refreshedAnalytics = await fetchDoctorAnalytics();
      setAnalytics(refreshedAnalytics);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <DashboardLayout
      title="Doctor Dashboard"
      subtitle="Daily appointments, diagnosis, prescriptions, and AI assistance"
      navItems={navItems}
    >
      {isLoading ? (
        <div className="glass-panel panel-appear rounded-2xl p-6">
          <Spinner text="Loading doctor dashboard..." />
        </div>
      ) : (
        <div className="reveal-up space-y-6">
          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={success} />

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <article className="glass-panel panel-appear soft-lift reveal-delay-1 rounded-2xl p-5">
              <p className="text-sm text-slate-300">Daily Appointments</p>
              <p className="mt-2 text-3xl font-bold text-white">{analytics?.dailyAppointments || 0}</p>
            </article>
            <article className="glass-panel panel-appear soft-lift reveal-delay-2 rounded-2xl p-5">
              <p className="text-sm text-slate-300">Total Prescriptions</p>
              <p className="mt-2 text-3xl font-bold text-white">{analytics?.prescriptionCount || 0}</p>
            </article>
            <article className="glass-panel panel-appear soft-lift reveal-delay-3 rounded-2xl p-5">
              <p className="text-sm text-slate-300">Monthly Records</p>
              <p className="mt-2 text-3xl font-bold text-white">{analytics?.monthlyStats?.length || 0}</p>
            </article>
          </section>

          <section className="glass-panel panel-appear rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Today&apos;s Appointments</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-left text-slate-300">
                    <th className="px-2 py-2">Time</th>
                    <th className="px-2 py-2">Patient</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2">Notes</th>
                    <th className="px-2 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) => (
                    <tr key={item._id} className="border-b border-white/10 text-slate-100">
                      <td className="px-2 py-2">{new Date(item.date).toLocaleTimeString()}</td>
                      <td className="px-2 py-2">{item.patientId?.name || item.patientName || 'N/A'}</td>
                      <td className="px-2 py-2 capitalize">{item.status}</td>
                      <td className="px-2 py-2">{item.notes || '-'}</td>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          className="rounded-lg bg-gradient-to-r from-rose-500 to-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:from-rose-400 hover:to-rose-500"
                          onClick={() => handleDeleteAppointment(item._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="glass-panel panel-appear soft-lift rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Patient History & Prescription</h2>
              <div className="mt-3 grid gap-3">
                <label className="text-sm font-medium text-slate-200" htmlFor="patient">
                  Select Patient
                </label>
                <select
                  id="patient"
                  value={selectedPatientId}
                  onChange={(event) => setSelectedPatientId(event.target.value)}
                  className="rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                >
                  <option value="">Choose patient</option>
                  {bookedPatients.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                  onClick={handleLoadTimeline}
                >
                  Load Patient History
                </button>
              </div>

              <div className="mt-4 space-y-2 rounded-lg border border-white/10 bg-slate-900/60 p-3">
                <p className="text-sm font-semibold text-slate-100">
                  {selectedPatient ? `${selectedPatient.name}'s Timeline` : 'Patient Timeline'}
                </p>
                <ul className="space-y-2 text-sm text-slate-200">
                  {patientTimeline.slice(0, 6).map((entry, index) => (
                    <li key={`${entry.type}-${index}`} className="rounded-md border border-white/10 bg-slate-800/70 px-3 py-2">
                      <span className="font-semibold capitalize">{entry.type}</span> ·{' '}
                      {new Date(entry.date).toLocaleString()}
                    </li>
                  ))}
                  {!patientTimeline.length ? <li>No timeline records yet.</li> : null}
                </ul>
              </div>

              <form className="mt-4 space-y-3" onSubmit={handlePrescriptionSubmit}>
                <input
                  value={prescriptionForm.medicines}
                  onChange={(event) =>
                    setPrescriptionForm((prev) => ({ ...prev, medicines: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Medicines (comma separated)"
                  required
                />
                <input
                  value={prescriptionForm.dosage}
                  onChange={(event) =>
                    setPrescriptionForm((prev) => ({ ...prev, dosage: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Dosage (comma separated)"
                  required
                />
                <textarea
                  value={prescriptionForm.instructions}
                  onChange={(event) =>
                    setPrescriptionForm((prev) => ({ ...prev, instructions: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  rows={3}
                  placeholder="Instructions"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400"
                >
                  Add Prescription
                </button>
              </form>
            </article>

            <article className="glass-panel panel-appear soft-lift rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">AI Symptom Checker</h2>
              <p className="mt-1 text-sm text-slate-300">
                Enter symptoms, age, and gender to generate AI-based condition and risk-level guidance.
              </p>

              <form className="mt-4 space-y-3" onSubmit={handleSymptomCheck}>
                <textarea
                  value={symptomForm.symptoms}
                  onChange={(event) =>
                    setSymptomForm((prev) => ({ ...prev, symptoms: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  rows={4}
                  placeholder="Symptoms"
                  required
                />
                <input
                  type="number"
                  value={symptomForm.age}
                  onChange={(event) => setSymptomForm((prev) => ({ ...prev, age: event.target.value }))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Age"
                  required
                />
                <select
                  value={symptomForm.gender}
                  onChange={(event) =>
                    setSymptomForm((prev) => ({ ...prev, gender: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-indigo-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-indigo-400 hover:to-sky-400"
                >
                  Run AI Check
                </button>
              </form>

              {symptomResult ? (
                <div className="mt-4 space-y-2 rounded-lg border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200">
                  <p>
                    <span className="font-semibold">Risk Level:</span>{' '}
                    <span className="capitalize">{symptomResult.riskLevel || 'N/A'}</span>
                  </p>
                  <p>
                    <span className="font-semibold">Possible Conditions:</span>{' '}
                    {Array.isArray(symptomResult.possibleConditions)
                      ? symptomResult.possibleConditions.join(', ')
                      : symptomResult.possibleConditions || 'N/A'}
                  </p>
                  <p>
                    <span className="font-semibold">Suggested Tests:</span>{' '}
                    {Array.isArray(symptomResult.suggestedTests)
                      ? symptomResult.suggestedTests.join(', ')
                      : symptomResult.suggestedTests || 'N/A'}
                  </p>
                  <p>
                    <span className="font-semibold">Summary:</span>{' '}
                    {symptomResult.summary || 'No summary available'}
                  </p>
                  {symptomResult.disclaimer ? (
                    <p className="text-xs text-amber-300">{symptomResult.disclaimer}</p>
                  ) : null}
                </div>
              ) : null}
            </article>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DoctorDashboard;
