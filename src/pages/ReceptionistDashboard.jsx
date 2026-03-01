import { useEffect, useMemo, useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import Spinner from '../components/Spinner';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  createAppointment,
  createPatient,
  deletePatient,
  fetchAppointments,
  fetchPatients,
  fetchStaff,
  getErrorMessage,
} from '../services/dashboardService';

const navItems = [{ path: '/receptionist/dashboard', label: 'Dashboard' }];

const emptyPatientForm = {
  name: '',
  email: '',
  phone: '',
  age: '',
  gender: 'male',
  temporaryPassword: '',
};

const emptyAppointmentForm = {
  patientId: '',
  doctorId: '',
  date: '',
  notes: '',
};

const ReceptionistDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [patientForm, setPatientForm] = useState(emptyPatientForm);
  const [appointmentForm, setAppointmentForm] = useState(emptyAppointmentForm);

  const loadData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [patientList, doctorList, appointmentList] = await Promise.all([
        fetchPatients(),
        fetchStaff('doctor'),
        fetchAppointments(),
      ]);

      setPatients(patientList);
      setDoctors(doctorList);
      setAppointments(appointmentList);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const todaySchedule = useMemo(() => {
    const today = new Date().toDateString();
    return appointments.filter(
      (item) => item.patientId && new Date(item.date).toDateString() === today
    );
  }, [appointments]);

  const handleRegisterPatient = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await createPatient({
        ...patientForm,
        age: Number(patientForm.age),
      });

      setSuccess(
        `Patient registered successfully. Temporary password: ${response?.temporaryPassword || patientForm.temporaryPassword}`
      );
      setPatientForm(emptyPatientForm);
      await loadData();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const handleBookAppointment = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      await createAppointment({
        patientId: appointmentForm.patientId,
        doctorId: appointmentForm.doctorId,
        date: appointmentForm.date,
        notes: appointmentForm.notes,
      });

      setSuccess('Appointment booked successfully.');
      setAppointmentForm(emptyAppointmentForm);
      await loadData();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const handleDeletePatient = async (patientId) => {
    setError('');
    setSuccess('');

    try {
      await deletePatient(patientId);
      setPatients((prevPatients) => prevPatients.filter((patient) => patient._id !== patientId));
      setSuccess('Patient deleted successfully.');
      await loadData();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <DashboardLayout
      title="Receptionist Dashboard"
      subtitle="Patient registration, appointment booking, and profile updates"
      navItems={navItems}
    >
      {isLoading ? (
        <div className="glass-panel panel-appear rounded-2xl p-6">
          <Spinner text="Loading receptionist dashboard..." />
        </div>
      ) : (
        <div className="reveal-up space-y-6">
          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={success} />

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="glass-panel panel-appear soft-lift reveal-delay-1 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Register New Patient</h2>
              <form className="mt-4 space-y-3" onSubmit={handleRegisterPatient}>
                <input
                  value={patientForm.name}
                  onChange={(event) => setPatientForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Patient Name"
                  required
                />
                <input
                  value={patientForm.email}
                  onChange={(event) => setPatientForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Patient Email"
                  required
                />
                <input
                  value={patientForm.phone}
                  onChange={(event) => setPatientForm((prev) => ({ ...prev, phone: event.target.value }))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Phone Number"
                  required
                />
                <input
                  type="number"
                  value={patientForm.age}
                  onChange={(event) => setPatientForm((prev) => ({ ...prev, age: event.target.value }))}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Age"
                  required
                />
                <select
                  value={patientForm.gender}
                  onChange={(event) =>
                    setPatientForm((prev) => ({ ...prev, gender: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="text"
                  value={patientForm.temporaryPassword}
                  onChange={(event) =>
                    setPatientForm((prev) => ({ ...prev, temporaryPassword: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Temporary Password (min 6 chars)"
                  required
                  minLength={6}
                />
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400"
                >
                  Register Patient
                </button>
              </form>
            </article>

            <article className="glass-panel panel-appear soft-lift reveal-delay-2 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Book Appointment</h2>
              <form className="mt-4 space-y-3" onSubmit={handleBookAppointment}>
                <select
                  value={appointmentForm.patientId}
                  onChange={(event) =>
                    setAppointmentForm((prev) => ({ ...prev, patientId: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                  required
                >
                  <option value="">Select Patient</option>
                  {patients.map((patient) => (
                    <option key={patient._id} value={patient._id}>
                      {patient.name}
                    </option>
                  ))}
                </select>

                <select
                  value={appointmentForm.doctorId}
                  onChange={(event) =>
                    setAppointmentForm((prev) => ({ ...prev, doctorId: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                  required
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name}
                    </option>
                  ))}
                </select>

                <input
                  type="datetime-local"
                  value={appointmentForm.date}
                  onChange={(event) =>
                    setAppointmentForm((prev) => ({ ...prev, date: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-400"
                  required
                />

                <textarea
                  value={appointmentForm.notes}
                  onChange={(event) =>
                    setAppointmentForm((prev) => ({ ...prev, notes: event.target.value }))
                  }
                  rows={3}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-sky-400"
                  placeholder="Appointment notes"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-indigo-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-indigo-400 hover:to-sky-400"
                >
                  Book Appointment
                </button>
              </form>
            </article>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="glass-panel panel-appear soft-lift reveal-delay-1 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Daily Schedule</h2>
              <ul className="mt-4 space-y-2">
                {todaySchedule.map((item) => (
                  <li key={item._id} className="rounded-lg border border-white/10 bg-slate-900/60 p-3 text-sm text-slate-200">
                    <p className="font-semibold text-white">{item.patientId?.name || item.patientName || 'Patient'}</p>
                    <p className="text-slate-300">
                      Dr. {item.doctorId?.name || item.doctorName || 'N/A'} · {new Date(item.date).toLocaleTimeString()}
                    </p>
                    <p className="capitalize text-slate-300">Status: {item.status}</p>
                  </li>
                ))}
                {!todaySchedule.length ? (
                  <li className="text-sm text-slate-300">No appointments scheduled for today.</li>
                ) : null}
              </ul>
            </article>

            <article className="glass-panel panel-appear soft-lift reveal-delay-2 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Registered Patients</h2>
              <p className="mt-1 text-sm text-slate-300">Total Patients: {patients.length}</p>

              <ul className="mt-4 space-y-2">
                {patients.map((patient) => (
                  <li
                    key={patient._id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{patient.name}</p>
                      <p className="text-slate-300">{patient.email || patient.contact || 'N/A'}</p>
                    </div>
                    <button
                      type="button"
                      className="rounded-lg bg-gradient-to-r from-rose-500 to-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:from-rose-400 hover:to-rose-500"
                      onClick={() => handleDeletePatient(patient._id)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
                {!patients.length ? (
                  <li className="text-sm text-slate-300">No registered patients yet.</li>
                ) : null}
              </ul>
            </article>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ReceptionistDashboard;
