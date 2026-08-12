import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import Users from './pages/Users';
import Roles from './pages/Roles';
import Branches from './pages/Branches';
import EditRole from './pages/EditRole';
import TrustProfile from './pages/TrustProfile';
import Donors from './pages/Donors';
import Donations from './pages/Donations';
import Reports from './pages/Reports';
import FinancialReports from './pages/FinancialReports';
import DocumentManagement from './pages/DocumentManagement';
import ExpenseManagement from './pages/ExpenseManagement';
import Income from './pages/Income';
import BankDashboard from './pages/BankDashboard';
import AccountingLedger from './pages/AccountingLedger';
import SystemVerification from './pages/SystemVerification';
import Tax from './pages/Tax';

import Layout from './components/Layout';
import { TrustProvider } from './context/TrustContext';

function App() {
  return (
    <TrustProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" />} />
          
          <Route element={<Layout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/branches" element={<Branches />} />
            <Route path="/roles" element={<Roles />} />
            <Route path="/roles/edit/:id" element={<EditRole />} />
            <Route path="/users" element={<Users />} />
            <Route path="/trust" element={<TrustProfile />} />
            <Route path="/donors" element={<Donors />} />
            <Route path="/donations" element={<Donations />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/financial-reports" element={<FinancialReports />} />
            <Route path="/documents" element={<DocumentManagement />} />
            <Route path="/expenses" element={<ExpenseManagement />} />
            <Route path="/income" element={<Income />} />
            <Route path="/bank-dashboard" element={<BankDashboard />} />
            <Route path="/accounting" element={<AccountingLedger />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={null} />
              <Route path="chart" element={null} />
              <Route path="ledger" element={null} />
              <Route path="journal" element={null} />
              <Route path="closing" element={null} />
              <Route path="reports" element={null} />
            </Route>
            <Route path="/verification" element={<SystemVerification />} />
            <Route path="/tax" element={<Tax />} />
          </Route>
        </Routes>
      </Router>
    </TrustProvider>
  );
}

export default App;
