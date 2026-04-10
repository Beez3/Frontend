import { useState, useEffect } from 'react';
import { appointmentService, patientService, doctorService } from '../services/api';
import { Calendar as CalIcon, Clock, User, Stethoscope } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // For dropdowns in modal
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  const [formData, setFormData] = useState({
    patientId: '', doctorId: '', date: new Date().toISOString().split('T')[0], time: '09:00', reason: ''
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [appts, pats, docs] = await Promise.all([
        appointmentService.getAll(),
        patientService.getAll(),
        doctorService.getAll()
      ]);
      setAppointments(appts.data.data);
      setPatients(pats.data.data);
      setDoctors(docs.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentService.create(formData);
      toast.success('Appointment booked successfully');
      setIsModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed': return 'badge-green';
      case 'In Progress': return 'badge-blue';
      case 'Cancelled': return 'badge-red';
      default: return 'badge-yellow';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="text-sm text-slate-400">Manage patient visits and bookings</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>Book Appointment</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Apt ID / Token</th>
                  <th className="table-header">Date & Time</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Doctor</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {appointments.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <p className="font-mono text-xs text-blue-600 font-medium">{a.appointmentId}</p>
                      <p className="text-xs font-semibold text-slate-500 border border-slate-200 inline-block px-1.5 rounded bg-slate-100 mt-1">Token #{a.tokenNumber}</p>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5 text-sm font-medium"><CalIcon className="w-3.5 h-3.5 text-slate-400"/>{new Date(a.date).toLocaleDateString()}</div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1"><Clock className="w-3.5 h-3.5 text-slate-400"/>{a.time} - {a.type}</div>
                    </td>
                    <td className="table-cell font-medium">{a.patientName}</td>
                    <td className="table-cell">
                      <p className="font-medium text-slate-800">{a.doctorName}</p>
                      <p className="text-xs text-slate-400">{a.doctorSpecialization}</p>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${getStatusBadge(a.status)}`}>{a.status}</span>
                    </td>
                    <td className="table-cell text-right">
                      <select 
                        className="text-xs border border-slate-200 rounded px-2 py-1 bg-white outline-none focus:border-blue-500"
                        value={a.status}
                        onChange={async (e) => {
                          try {
                            await appointmentService.update(a.id, { status: e.target.value });
                            toast.success('Status updated');
                            loadAll();
                          } catch(err) { toast.error(err.message); }
                        }}
                      >
                        <option>Scheduled</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">Book Appointment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="label">Select Patient *</label>
                  <select required className="input-field" value={formData.patientId} onChange={e=>setFormData({...formData, patientId:e.target.value})}>
                    <option value="">-- Select Patient --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.patientId})</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Select Doctor *</label>
                  <select required className="input-field" value={formData.doctorId} onChange={e=>setFormData({...formData, doctorId:e.target.value})}>
                    <option value="">-- Select Doctor --</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
                  </select>
                </div>
                <div><label className="label">Date *</label><input type="date" required className="input-field" value={formData.date} onChange={e=>setFormData({...formData, date:e.target.value})} /></div>
                <div><label className="label">Time *</label><input type="time" required className="input-field" value={formData.time} onChange={e=>setFormData({...formData, time:e.target.value})} /></div>
                <div className="md:col-span-2"><label className="label">Reason / Symptoms</label><input className="input-field" value={formData.reason} onChange={e=>setFormData({...formData, reason:e.target.value})} /></div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Book Now</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
