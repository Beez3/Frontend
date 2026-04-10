import { useState, useEffect } from 'react';
import { queueService } from '../services/api';
import toast from 'react-hot-toast';

export default function Queue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = () => {
    setLoading(true);
    queueService.getAll()
      .then(res => setQueue(res.data.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadQueue(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await queueService.updateStatus(id, status);
      toast.success(`Marked as ${status}`);
      loadQueue();
    } catch (err) { toast.error(err.message); }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Waiting': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200 animate-pulse';
      case 'Done': return 'bg-emerald-100 text-emerald-800 border-emerald-200 opacity-60';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Live Queue Management</h1>
        <p className="text-sm text-slate-400">Today's OPD Queue Status</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {queue.map((q) => (
            <div key={q.id} className={`p-5 rounded-xl border-2 transition-all ${getStatusColor(q.status)}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider mb-1 opacity-80">Token No.</p>
                  <p className="text-4xl font-extrabold">{q.tokenNumber}</p>
                </div>
                <span className="px-2.5 py-1 text-xs font-bold bg-white/50 rounded-full">{q.status}</span>
              </div>
              
              <div className="space-y-1 mb-4 bg-white/40 p-3 rounded-lg">
                <p className="font-bold text-lg">{q.patientName}</p>
                <p className="text-sm font-medium">Dr. {q.doctorName}</p>
              </div>

              {q.status !== 'Done' && (
                <div className="flex gap-2">
                  {q.status === 'Waiting' && (
                    <button onClick={()=>updateStatus(q.id, 'In Progress')} className="flex-1 py-2 bg-white/60 hover:bg-white text-sm font-bold rounded-lg transition-colors">Call In</button>
                  )}
                  {q.status === 'In Progress' && (
                    <button onClick={()=>updateStatus(q.id, 'Done')} className="flex-1 py-2 bg-white/60 hover:bg-white text-sm font-bold rounded-lg transition-colors">Complete</button>
                  )}
                </div>
              )}
            </div>
          ))}

          {queue.length === 0 && (
            <div className="col-span-full card text-center py-12">
              <p className="text-slate-500 font-medium">Queue is empty for today.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
