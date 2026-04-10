import { useState, useEffect } from 'react';
import { patientService } from '../services/api';
import { Search, Plus, Edit2, Trash2, UserPlus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', age: '', gender: 'Male', phone: '', email: '',
    address: '', bloodGroup: 'O+', allergies: '', emergencyContact: ''
  });

  const loadPatients = () => {
    setLoading(true);
    patientService.getAll({ search })
      .then(res => setPatients(res.data.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPatients();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await patientService.update(editingId, formData);
        toast.success('Patient updated successfully');
      } else {
        await patientService.create(formData);
        toast.success('Patient registered successfully');
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({
        name: '', age: '', gender: 'Male', phone: '', email: '',
        address: '', bloodGroup: 'O+', allergies: '', emergencyContact: ''
      });
      loadPatients();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Patients Directory</h1>
          <p className="text-sm text-slate-400">Manage patient records and registrations</p>
        </div>
        <button className="btn-primary w-full sm:w-auto" onClick={() => {
          setEditingId(null);
          setFormData({
            name: '', age: '', gender: 'Male', phone: '', email: '',
            address: '', bloodGroup: 'O+', allergies: '', emergencyContact: ''
          });
          setIsModalOpen(true);
        }}>
          <UserPlus className="w-4 h-4" /> Register Patient
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg w-full max-w-sm mb-4 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, ID or phone..."
            className="w-full text-sm outline-none bg-transparent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Patient ID</th>
                  <th className="table-header">Name & Basic Info</th>
                  <th className="table-header">Contact</th>
                  <th className="table-header">Blood Grp / Allergies</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {patients.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="table-cell font-mono text-xs text-blue-600 font-medium">{p.patientId}</td>
                    <td className="table-cell">
                      <p className="font-semibold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.age} yrs • {p.gender}</p>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm">{p.phone}</p>
                      <p className="text-xs text-slate-400">{p.email || 'No email'}</p>
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-col gap-1 items-start">
                        <span className="badge badge-red">{p.bloodGroup}</span>
                        {p.allergies && <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">{p.allergies}</span>}
                      </div>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"><FileText className="w-4 h-4"/></button>
                        <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded" onClick={() => {
                          setEditingId(p.id);
                          setFormData({
                            name: p.name, age: p.age, gender: p.gender, phone: p.phone, email: p.email || '',
                            address: p.address || '', bloodGroup: p.bloodGroup || 'O+', allergies: p.allergies || '', emergencyContact: p.emergencyContact || ''
                          });
                          setIsModalOpen(true);
                        }}><Edit2 className="w-4 h-4"/></button>
                        <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" onClick={async () => {
                          if (confirm('Delete this patient?')) {
                            try {
                              await patientService.delete(p.id);
                              toast.success('Patient deleted');
                              loadPatients();
                            } catch (e) { toast.error(e.message); }
                          }
                        }}><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {patients.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-slate-500">No patients found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Basic modal for registration */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">{editingId ? 'Edit Patient' : 'Register New Patient'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="label">Full Name *</label><input required className="input-field" value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} /></div>
                <div><label className="label">Age *</label><input type="number" required className="input-field" value={formData.age} onChange={e=>setFormData({...formData, age:e.target.value})} /></div>
                <div>
                  <label className="label">Gender *</label>
                  <select className="input-field" value={formData.gender} onChange={e=>setFormData({...formData, gender:e.target.value})}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div><label className="label">Phone *</label><input required className="input-field" value={formData.phone} onChange={e=>setFormData({...formData, phone:e.target.value})} /></div>
                <div><label className="label">Email</label><input type="email" className="input-field" value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})} /></div>
                <div>
                  <label className="label">Blood Group</label>
                  <select className="input-field" value={formData.bloodGroup} onChange={e=>setFormData({...formData, bloodGroup:e.target.value})}>
                    <option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option>
                  </select>
                </div>
                <div className="md:col-span-2"><label className="label">Address</label><textarea className="input-field" rows="2" value={formData.address} onChange={e=>setFormData({...formData, address:e.target.value})} /></div>
                <div><label className="label">Known Allergies</label><input className="input-field" placeholder="e.g. Penicillin, Peanuts" value={formData.allergies} onChange={e=>setFormData({...formData, allergies:e.target.value})} /></div>
                <div><label className="label">Emergency Contact</label><input className="input-field" value={formData.emergencyContact} onChange={e=>setFormData({...formData, emergencyContact:e.target.value})} /></div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Update Patient' : 'Register Patient'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
