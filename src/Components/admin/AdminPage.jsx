// AdminPage.jsx
import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminNav         from "./Navbar/AdminNav";
import AdminDashboard   from "./AdminDashboard";
import Employe          from "./employee_repo/Employe";
import Service          from "./service/Service";
import AddService       from "./service/add-service/AddService";
import AddBundleService from "./service/add-service/AddBundleService";
import ViewService      from "./service/get-service/ViewService";
import EditService      from "./service/get-service/EditService";
import OrderManagement  from "./order-management/OrderManagement";
import ViewOrder        from "./order-management/ViewOrder";
import PaymentSettings  from "./settings/PaymentSettings";
import "@src/App.css"
import CreateAmendmentLink from '../amendment-service/CreateAmendmentLink';

const AdminPage = ({ setRefreshDepartmentsTrigger }) => {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <div className="reset pageShell">
      {/* AdminNav renders both desktop sidebar + mobile top/bottom bars */}
      <AdminNav isOpen={isNavOpen} onOpenChange={setIsNavOpen} />

      {/* pageContent shifts right on desktop, full-width on mobile */}
      <main className={`pageContent ${isNavOpen ? 'navOpen' : ''}`}>
        <Routes>
          {/* Dashboard */}
          <Route path="/admin-dashboard"           element={<AdminDashboard />} />

          {/* Employee Management */}
          <Route path="/employees"                 element={<Employe />} />

          {/* Service Management */}
          <Route path="/services"                  element={<Service />} />
          <Route path="/services/add"              element={<AddService />} />
          <Route path="/services/bundle/add"       element={<AddBundleService />} />
          <Route path="/services/edit/:serviceId"  element={<EditService />} />
          <Route path="/services/:serviceId"       element={<ViewService />} />
          <Route path="/amendment"                 element={<CreateAmendmentLink />} />

          {/* Order Management */}
          <Route path="/orders"                    element={<OrderManagement />} />
          <Route path="/orders/:applicationId"     element={<ViewOrder />} />

          {/* Settings */}
          <Route path="/settings"                   element={<PaymentSettings />} />
          <Route path="/settings/general"           element={<div className="p-8">General Settings</div>} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminPage;