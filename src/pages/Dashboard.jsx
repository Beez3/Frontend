import { useEffect, useState } from 'react';
import { dashboardService } from '../services/api';
import {
  Users, Stethoscope, CalendarCheck, Clock,
  TrendingUp, IndianRupee, UserCheck, Activity
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

function StatCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value ?? '—'}</p>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats()
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const ov = stats?.overview || {};
  const pieData = [
    { name: 'Scheduled', value: stats?.appointmentStatus?.scheduled || 0 },
    { name: 'Completed', value: stats?.appointmentStatus?.completed || 0 },
    { name: 'Cancelled', value: stats?.appointmentStatus?.cancelled || 0 },
    { name: 'No Show',   value: stats?.appointmentStatus?.['no-show'] || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}         label="Total Patients"      value={ov.totalPatients}      bg="bg-blue-50"    color="text-blue-600"    sub="All registered" />
        <StatCard icon={Stethoscope}   label="Total Doctors"       value={ov.totalDoctors}       bg="bg-indigo-50"  color="text-indigo-600"  sub={`${ov.availableDoctors} available today`} />
        <StatCard icon={CalendarCheck} label="Today's Appointments" value={ov.todayAppointments} bg="bg-emerald-50" color="text-emerald-600" sub="Scheduled for today" />
        <StatCard icon={Clock}         label="Waiting Patients"    value={ov.waitingPatients}    bg="bg-amber-50"   color="text-amber-600"   sub="In queue right now" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard icon={IndianRupee}   label="Today's Revenue"  value={`₹${(ov.todayRevenue || 0).toLocaleString()}`}  bg="bg-green-50"   color="text-green-600"   sub="Collected today" />
        <StatCard icon={UserCheck}     label="Doctors On Duty"  value={ov.availableDoctors}  bg="bg-purple-50"  color="text-purple-600"  sub="Currently available" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly trend */}
        <div className="card lg:col-span-2">
          <h2 className="section-title flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" /> Monthly Patient Trend
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats?.monthlyData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Line type="monotone" dataKey="patients" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6' }} name="Patients" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Appointment Status Pie */}
        <div className="card">
          <h2 className="section-title flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" /> Appointment Status
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.1)' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue Bar + Doctor Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue */}
        <div className="card">
          <h2 className="section-title">Monthly Revenue (₹)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats?.monthlyData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip formatter={(v) => `₹${v}`} contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Doctor Workload */}
        <div className="card">
          <h2 className="section-title">Doctor Workload (All Time)</h2>
          <div className="space-y-3 mt-1">
            {(stats?.doctorStats || []).map((d, i) => {
              const max = Math.max(...(stats?.doctorStats || []).map(x => x.appointments), 1);
              const pct = Math.round((d.appointments / max) * 100);
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 truncate">{d.name}</span>
                    <span className="text-slate-400 ml-2 flex-shrink-0">{d.appointments} appts</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-2 bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Patients */}
      <div className="card">
        <h2 className="section-title">Recently Registered Patients</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                {['Patient ID','Name','Age','Gender','Blood Group','Phone','Registered'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(stats?.recentPatients || []).map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="table-cell font-mono text-xs text-blue-600">{p.patientId}</td>
                  <td className="table-cell font-medium">{p.name}</td>
                  <td className="table-cell">{p.age}</td>
                  <td className="table-cell"><span className={`badge ${p.gender === 'Male' ? 'badge-blue' : 'badge-purple'}`}>{p.gender}</span></td>
                  <td className="table-cell"><span className="badge badge-red">{p.bloodGroup}</span></td>
                  <td className="table-cell">{p.phone}</td>
                  <td className="table-cell text-slate-400">{new Date(p.registeredAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
