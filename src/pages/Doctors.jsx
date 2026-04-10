import { useState, useEffect } from 'react';
import { doctorService } from '../services/api';
import { Search, MapPin, Phone, Mail, Award, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', specialization: '', phone: '', email: '',
    qualification: '', experience: '', consultationFee: '', available: true
  });

  const loadDoctors = () => {
    setLoading(true);
    doctorService.getAll()
      .then(res => setDoctors(res.data.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadDoctors(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await doctorService.create({
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee)
      });
      toast.success('Doctor added successfully');
      setIsModalOpen(false);
      setFormData({
        name: '', specialization: '', phone: '', email: '',
        qualification: '', experience: '', consultationFee: '', available: true
      });
      loadDoctors();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Doctor Directory</h1>
          <p className="text-sm text-slate-400">View and manage hospital doctors</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>Add New Doctor</button>
      </div>

      {loading ? (
        <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map(d => (
            <div key={d.id} className="card hover:-translate-y-1 transition-transform duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-lg">
                    {d.name.split(' ').map(n=>n[0]).join('').substring(0,2)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{d.name}</h3>
                    <p className="text-sm text-blue-600 font-medium">{d.specialization}</p>
                  </div>
                </div>
                {d.available ? (
                  <span className="badge badge-green flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"/> Available</span>
                ) : (
                  <span className="badge badge-gray">Off Duty</span>
                )}
              </div>

              <div className="space-y-2 mt-4 text-sm text-slate-600">
                <div className="flex items-center gap-2"><Award className="w-4 h-4 text-slate-400"/> {d.qualification} • {d.experience} yrs exp</div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400"/> +91 {d.phone}</div>
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400"/> {d.email || 'N/A'}</div>
                <div className="flex items-center gap-2 font-medium"><span className="text-slate-400 mr-1">Fee:</span> ₹{d.consultationFee}</div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1"><Clock className="w-3 h-3"/> Schedule</p>
                <div className="flex gap-1 flex-wrap">
                  {Object.entries(d.schedule).map(([day, isWork]) => isWork && (
                    <span key={day} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded capitalize">{day}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for adding a new doctor */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">Add New Doctor</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="label">Full Name *</label><input required className="input-field" value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} /></div>
                <div><label className="label">Specialization *</label><input required className="input-field" value={formData.specialization} onChange={e=>setFormData({...formData, specialization:e.target.value})} /></div>
                <div><label className="label">Phone *</label><input required className="input-field" value={formData.phone} onChange={e=>setFormData({...formData, phone:e.target.value})} /></div>
                <div><label className="label">Email</label><input type="email" className="input-field" value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})} /></div>
                <div><label className="label">Qualification</label><input className="input-field" value={formData.qualification} onChange={e=>setFormData({...formData, qualification:e.target.value})} /></div>
                <div><label className="label">Experience (Years)</label><input type="number" required className="input-field" value={formData.experience} onChange={e=>setFormData({...formData, experience:e.target.value})} /></div>
                <div><label className="label">Consultation Fee (₹)</label><input type="number" required className="input-field" value={formData.consultationFee} onChange={e=>setFormData({...formData, consultationFee:e.target.value})} /></div>
                <div>
                  <label className="label">Status</label>
                  <select className="input-field" value={formData.available ? 'true' : 'false'} onChange={e=>setFormData({...formData, available: e.target.value === 'true'})}>
                    <option value="true">Available</option>
                    <option value="false">Off Duty</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Add Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
