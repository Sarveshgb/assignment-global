import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Guidelines from './pages/Guidelines';
import Extraction from './pages/Extraction';
import Compare from './pages/Compare';
import Reports, { ReportDetail } from './pages/Reports';
import { healthApi } from './services/api';

export default function App() {
  const [mongoOk, setMongoOk] = useState(false);

  useEffect(() => {
    healthApi.check()
      .then(res => setMongoOk(res.data.mongo === 'connected'))
      .catch(() => setMongoOk(false));

    const interval = setInterval(() => {
      healthApi.check()
        .then(res => setMongoOk(res.data.mongo === 'connected'))
        .catch(() => setMongoOk(false));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar mongoOk={mongoOk} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/guidelines" element={<Guidelines />} />
            <Route path="/extraction" element={<Extraction />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
