import { useState, useEffect } from 'react';
import { billingService, patientService } from '../services/api';
import { IndianRupee, FileText, Download, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '', discount: 0, paymentMethod: 'Cash',
    services: [{ name: '', amount: 0, quantity: 1 }]
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [billsRes, patsRes] = await Promise.all([
        billingService.getAll(),
        patientService.getAll()
      ]);
      setBills(billsRes.data.data);
      setPatients(patsRes.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const generatePDF = (bill) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('MediCare Hospital', 14, 22);
    doc.setFontSize(14);
    doc.text('Patient Invoice', 14, 30);
    
    doc.setFontSize(10);
    doc.text(`Invoice No: ${bill.billNumber}`, 14, 40);
    doc.text(`Date: ${new Date(bill.date).toLocaleDateString()}`, 14, 46);
    doc.text(`Patient: ${bill.patientName}`, 14, 52);
    doc.text(`Status: ${bill.status} via ${bill.paymentMethod}`, 14, 58);
    
    const tableColumn = ["Service", "Quantity", "Rate", "Total Amount"];
    const tableRows = [];
    
    bill.services.forEach(s => {
      tableRows.push([
        s.name, 
        s.quantity, 
        `Rs. ${s.amount}`, 
        `Rs. ${s.amount * s.quantity}`
      ]);
    });
    
    autoTable(doc, {
      startY: 65,
      head: [tableColumn],
      body: tableRows,
    });
    
    const finalY = doc.lastAutoTable.finalY || 65;
    
    doc.text(`Subtotal: Rs. ${bill.subtotal}`, 140, finalY + 15);
    doc.text(`Discount (${bill.discount}%): Rs. ${bill.discountAmount}`, 140, finalY + 22);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Total: Rs. ${bill.total}`, 140, finalY + 30);
    
    doc.save(`${bill.billNumber}.pdf`);
    toast.success('PDF successfully downloaded');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientId) return toast.error('Please select a patient');
    if (formData.services.some(s => !s.name || s.amount <= 0)) {
       return toast.error('Please provide valid services with amounts greater than 0');
    }
    try {
      const sanitizedServices = formData.services.map(s => ({
        ...s,
        amount: Number(s.amount) || 0,
        quantity: Number(s.quantity) || 1
      }));
      await billingService.create({
        ...formData,
        services: sanitizedServices,
        discount: Number(formData.discount) || 0
      });
      toast.success('Bill generated successfully');
      setIsModalOpen(false);
      setFormData({
        patientId: '', discount: 0, paymentMethod: 'Cash',
        services: [{ name: '', amount: 0, quantity: 1 }]
      });
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Billing & Invoices</h1>
          <p className="text-sm text-slate-400">Generate and view patient bills</p>
        </div>
        <button className="btn-primary bg-emerald-600 hover:bg-emerald-700" onClick={() => setIsModalOpen(true)}>Generate New Bill</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Invoice No. & Date</th>
                  <th className="table-header">Patient</th>
                  <th className="table-header">Amount Breakdown</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bills.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <p className="font-mono text-sm font-bold text-slate-700 break-words">{b.billNumber}</p>
                      <p className="text-xs text-slate-400">{new Date(b.date).toLocaleDateString()}</p>
                    </td>
                    <td className="table-cell font-medium">{b.patientName}</td>
                    <td className="table-cell">
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between w-32"><span className="text-slate-500">Subtotal:</span><span>₹{b.subtotal}</span></div>
                        <div className="flex justify-between w-32"><span className="text-red-500">Discount:</span><span className="text-red-500">-₹{b.discountAmount}</span></div>
                        <div className="flex justify-between w-32 font-bold pt-1 border-t border-slate-200 text-sm"><span>Total:</span><span className="text-emerald-600">₹{b.total}</span></div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${b.status === 'Paid' ? 'badge-green' : 'badge-yellow'}`}>
                        {b.status} via {b.paymentMethod}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <button className="btn-secondary text-xs py-1.5" onClick={() => generatePDF(b)}><Download className="w-3.5 h-3.5"/> PDF</button>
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
              <h3 className="font-bold text-lg text-slate-800">Generate New Bill</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="label">Select Patient *</label>
                  <select className="input-field" value={formData.patientId} onChange={e=>setFormData({...formData, patientId:e.target.value})}>
                    <option value="">-- Select Patient --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.patientId})</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Discount (%)</label>
                  <input type="number" min="0" max="100" className="input-field" value={formData.discount} onChange={e=>setFormData({...formData, discount: e.target.value === '' ? '' : Number(e.target.value)})} />
                </div>
                <div>
                  <label className="label">Payment Method</label>
                  <select className="input-field" value={formData.paymentMethod} onChange={e=>setFormData({...formData, paymentMethod:e.target.value})}>
                    <option>Cash</option><option>Card</option><option>UPI</option><option>Insurance</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold text-sm text-slate-700">Services</h4>
                  <button type="button" onClick={() => setFormData({...formData, services: [...formData.services, {name:'', amount:0, quantity:1}]})} className="text-xs font-semibold text-blue-600 flex items-center gap-1 hover:text-blue-700"><Plus className="w-3 h-3"/> Add Item</button>
                </div>
                <div className="space-y-3">
                  {formData.services.map((s, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input className="input-field flex-1" placeholder="Service Name" value={s.name} onChange={err => {
                        const newS = [...formData.services];
                        newS[i].name = err.target.value;
                        setFormData({...formData, services: newS});
                      }} />
                      <input type="number" className="input-field w-24" placeholder="Rs." value={s.amount} onChange={err => {
                        const newS = [...formData.services];
                        newS[i].amount = err.target.value === '' ? '' : Number(err.target.value);
                        setFormData({...formData, services: newS});
                      }} />
                      <input type="number" min="1" className="input-field w-20" value={s.quantity} onChange={err => {
                        const newS = [...formData.services];
                        newS[i].quantity = err.target.value === '' ? '' : Number(err.target.value);
                        setFormData({...formData, services: newS});
                      }} />
                      {formData.services.length > 1 && (
                        <button type="button" onClick={() => {
                          const newS = formData.services.filter((_, idx) => idx !== i);
                          setFormData({...formData, services: newS});
                        }} className="p-2 text-red-500 hover:bg-red-50 rounded" title="Remove"><Trash2 className="w-4 h-4"/></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Generate Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
