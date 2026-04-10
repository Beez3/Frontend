import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Queue from './pages/Queue';
import Billing from './pages/Billing';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { fontSize: '14px', borderRadius: '10px', fontFamily: 'Inter, sans-serif' },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"    element={<Dashboard />} />
          <Route path="patients"     element={<Patients />} />
          <Route path="doctors"      element={<Doctors />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="queue"        element={<Queue />} />
          <Route path="billing"      element={<Billing />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
