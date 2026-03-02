// StaffPage.jsx — mirrors UserPage pattern, uses pageShell / pageContent / navOpen
import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import StaffNav           from './staff-navbar/StaffNav';
import StaffDashboard     from './StaffDashboard';
import StaffMyService     from './my-service/StaffMyService';
import StaffViewDetails   from './my-service/StaffViewDetails';
import CreateAmendmentLink from '../amendment-service/CreateAmendmentLink';
import '@src/App.css';

const StaffPage = () => {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="pageShell reset">
      <StaffNav isOpen={navOpen} onOpenChange={setNavOpen}/>

      <div className={`pageContent${navOpen ? ' navOpen' : ''}`}>
        <Routes>
          <Route path="/staff/dashboard"         element={<StaffDashboard />}      />
          <Route path="/services"                element={<StaffMyService />}       />
          <Route path="/services/:applicationId" element={<StaffViewDetails />}    />
          <Route path="/amendment"               element={<CreateAmendmentLink />} />
          <Route path="/profile"  element={
            <div style={{ padding: 32, fontFamily: 'var(--font-body)', color: 'var(--text-1)' }}>
              Profile Page
            </div>
          }/>
          <Route path="/settings" element={
            <div style={{ padding: 32, fontFamily: 'var(--font-body)', color: 'var(--text-1)' }}>
              Settings Page
            </div>
          }/>
          <Route path="/help" element={
            <div style={{ padding: 32, fontFamily: 'var(--font-body)', color: 'var(--text-1)' }}>
              Help Page
            </div>
          }/>
        </Routes>
      </div>
    </div>
  );
};

export default StaffPage;