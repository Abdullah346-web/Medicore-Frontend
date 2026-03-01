import { useEffect, useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  BarElement,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import AlertMessage from '../components/AlertMessage';
import Spinner from '../components/Spinner';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  deleteStaff,
  fetchAdminAnalytics,
  fetchStaff,
  getErrorMessage,
  updatePlan,
  updateStaff,
} from '../services/dashboardService';

const navItems = [{ path: '/admin/dashboard', label: 'Dashboard' }];

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);

  const loadData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [analyticsData, staffData] = await Promise.all([fetchAdminAnalytics(), fetchStaff()]);
      setAnalytics(analyticsData);
      setStaffList(staffData);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const cardData = useMemo(() => {
    if (!analytics) {
      return [];
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    const currentMonthAppointments = analytics.monthlyAppointments?.find(
      (item) => item._id === currentMonth
    )?.total;

    return [
      { label: 'Total Patients', value: analytics.totalPatients || 0 },
      { label: 'Total Doctors', value: analytics.totalDoctors || 0 },
      { label: 'Monthly Appointments', value: currentMonthAppointments || 0 },
    ];
  }, [analytics]);

  const revenueTrendData = useMemo(() => {
    const arpu = 30;
    return (analytics?.monthlyAppointments || []).map((item) => ({
      month: item._id,
      revenue: item.total * arpu,
      appointments: item.total,
    }));
  }, [analytics]);

  const diagnosisTrendData = useMemo(
    () =>
      (analytics?.diagnosisStats || []).map((item) => ({
        risk: item._id,
        total: item.total,
      })),
    [analytics]
  );

  const revenueChartData = useMemo(
    () => ({
      labels: revenueTrendData.map((item) => item.month),
      datasets: [
        {
          label: 'Revenue',
          data: revenueTrendData.map((item) => item.revenue),
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2,132,199,0.2)',
          tension: 0.35,
        },
        {
          label: 'Appointments',
          data: revenueTrendData.map((item) => item.appointments),
          borderColor: '#0f172a',
          backgroundColor: 'rgba(15,23,42,0.2)',
          tension: 0.35,
        },
      ],
    }),
    [revenueTrendData]
  );

  const diagnosisChartData = useMemo(
    () => ({
      labels: diagnosisTrendData.map((item) => item.risk),
      datasets: [
        {
          label: 'Cases',
          data: diagnosisTrendData.map((item) => item.total),
          backgroundColor: ['#38bdf8', '#0284c7', '#0369a1'],
        },
      ],
    }),
    [diagnosisTrendData]
  );

  const handlePlanChange = async (plan) => {
    setError('');
    setSuccess('');

    try {
      await updatePlan(plan);
      setSuccess(`Subscription switched to ${plan.toUpperCase()} plan (simulation).`);
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');

    try {
      await deleteStaff(id);
      setStaffList((prevList) => prevList.filter((item) => item._id !== id));
      setSuccess('Staff member deleted successfully.');
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  const handleEditToggle = (id) => {
    setEditingId((prevId) => (prevId === id ? null : id));
  };

  const handleStaffFieldChange = (id, field, value) => {
    setStaffList((prevList) =>
      prevList.map((item) => (item._id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (item) => {
    setError('');
    setSuccess('');

    try {
      const updated = await updateStaff(item._id, {
        name: item.name,
        email: item.email,
        role: item.role,
        subscriptionPlan: item.subscriptionPlan,
      });

      setStaffList((prevList) => prevList.map((row) => (row._id === item._id ? updated : row)));
      setEditingId(null);
      setSuccess('Staff member updated successfully.');
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Clinic analytics, staff management, and subscription simulation"
      navItems={navItems}
    >
      {isLoading ? (
        <div className="glass-panel panel-appear rounded-2xl p-6">
          <Spinner text="Loading admin dashboard..." />
        </div>
      ) : (
        <div className="reveal-up space-y-6">
          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={success} />

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cardData.map((card, index) => (
              <article
                key={card.label}
                className="glass-panel panel-appear soft-lift rounded-2xl p-5"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <p className="text-sm text-slate-300">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-white">{card.value}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="glass-panel panel-appear soft-lift rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Revenue Trend</h2>
              <p className="mb-4 text-sm text-slate-300">Simulated monthly revenue from appointments.</p>
              <div className="h-72">
                <Line
                  data={revenueChartData}
                  options={{
                    maintainAspectRatio: false,
                    responsive: true,
                    plugins: { legend: { position: 'top' } },
                  }}
                />
              </div>
            </article>

            <article className="glass-panel panel-appear soft-lift rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white">Diagnosis Trends</h2>
              <p className="mb-4 text-sm text-slate-300">Risk-level distribution from AI diagnosis logs.</p>
              <div className="h-72">
                <Bar
                  data={diagnosisChartData}
                  options={{
                    maintainAspectRatio: false,
                    responsive: true,
                    plugins: { legend: { position: 'top' } },
                  }}
                />
              </div>
            </article>
          </section>

          <section className="glass-panel panel-appear rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Manage Doctors & Receptionists</h2>
            <p className="mb-4 text-sm text-slate-300">List, edit, and delete staff members.</p>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-left text-slate-300">
                    <th className="px-2 py-2">Name</th>
                    <th className="px-2 py-2">Email</th>
                    <th className="px-2 py-2">Role</th>
                    <th className="px-2 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staffList.map((item) => {
                    const isEditing = editingId === item._id;

                    return (
                      <tr key={item._id} className="border-b border-white/10 text-slate-100">
                        <td className="px-2 py-2">
                          {isEditing ? (
                            <input
                              value={item.name}
                              onChange={(event) =>
                                handleStaffFieldChange(item._id, 'name', event.target.value)
                              }
                              className="w-full rounded-md border border-slate-600 bg-slate-900/70 px-2 py-1 text-slate-100 outline-none transition focus:border-sky-400"
                            />
                          ) : (
                            item.name
                          )}
                        </td>
                        <td className="px-2 py-2">
                          {isEditing ? (
                            <input
                              value={item.email}
                              onChange={(event) =>
                                handleStaffFieldChange(item._id, 'email', event.target.value)
                              }
                              className="w-full rounded-md border border-slate-600 bg-slate-900/70 px-2 py-1 text-slate-100 outline-none transition focus:border-sky-400"
                            />
                          ) : (
                            item.email
                          )}
                        </td>
                        <td className="px-2 py-2">
                          {isEditing ? (
                            <select
                              value={item.role}
                              onChange={(event) =>
                                handleStaffFieldChange(item._id, 'role', event.target.value)
                              }
                              className="rounded-md border border-slate-600 bg-slate-900/70 px-2 py-1 text-slate-100 outline-none transition focus:border-sky-400"
                            >
                              <option value="doctor">Doctor</option>
                              <option value="receptionist">Receptionist</option>
                            </select>
                          ) : (
                            <span className="capitalize">{item.role}</span>
                          )}
                        </td>
                        <td className="px-2 py-2">
                          <div className="flex flex-wrap gap-2">
                            {isEditing ? (
                              <button
                                type="button"
                                className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-emerald-500"
                                onClick={() => handleSave(item)}
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="rounded-md bg-sky-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-sky-500"
                                onClick={() => handleEditToggle(item._id)}
                              >
                                Edit
                              </button>
                            )}

                            {isEditing ? (
                              <button
                                type="button"
                                className="rounded-md border border-slate-600 px-3 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
                                onClick={() => handleEditToggle(item._id)}
                              >
                                Cancel
                              </button>
                            ) : null}

                            <button
                              type="button"
                              className="rounded-md bg-rose-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-rose-500"
                              onClick={() => handleDelete(item._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="glass-panel panel-appear rounded-2xl p-5">
            <h2 className="text-lg font-semibold text-white">Subscription Plan Simulation</h2>
            <p className="mb-4 text-sm text-slate-300">
              Simulate how free vs pro plan impacts AI-powered modules.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                onClick={() => handlePlanChange('free')}
              >
                Switch to Free
              </button>
              <button
                type="button"
                className="rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:from-sky-400 hover:to-indigo-400"
                onClick={() => handlePlanChange('pro')}
              >
                Switch to Pro
              </button>
              <p className="self-center text-sm text-slate-300">
                Revenue Simulation: ${analytics?.revenueSimulation || 0}
              </p>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
