// UserPage.jsx
import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import UserNav from './UserNav';
import UserDashboard from './UserDashboard';
import GetService from './service/GetService';
import MyService from './my-service/MyService';
import '@src/App.css';

const UserPage = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <div className="reset pageShell">
      {/* UserNav renders both desktop sidebar + mobile top/bottom bars */}
      <UserNav isOpen={isNavOpen} onOpenChange={setIsNavOpen} />

      {/* pageContent shifts right on desktop, full-width on mobile */}
      <main className={`pageContent ${isNavOpen ? 'navOpen' : ''}`}>
        <Routes>
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/services"       element={<GetService />} />
          <Route path="/my-services"    element={<MyService />} />
          <Route path="/profile"        element={<PlaceholderPage title="Profile" />} />
          <Route path="/settings"       element={<PlaceholderPage title="Settings" />} />
          <Route path="/help"           element={<PlaceholderPage title="Help" />} />
          <Route path="/documents"      element={<PlaceholderPage title="Documents" />} />
          <Route path="/messages"       element={<PlaceholderPage title="Messages" />} />
          <Route path="/billing"        element={<PlaceholderPage title="Billing" />} />
          <Route path="/notifications"  element={<PlaceholderPage title="Notifications" />} />
        </Routes>
      </main>
    </div>
  );
};

const PlaceholderPage = ({ title }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '60vh', flexDirection: 'column', gap: 12,
    background: 'var(--bg)', fontFamily: 'var(--font-body)',
    padding: '24px 16px',
  }}>
    <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-1)' }}>
      {title}
    </p>
    <p style={{ color: 'var(--text-3)', fontSize: '0.9375rem', textAlign: 'center' }}>
      This page is coming soon.
    </p>
  </div>
);

export default UserPage;