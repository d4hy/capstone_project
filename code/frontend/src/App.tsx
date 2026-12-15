<<<<<<< HEAD
import { Navbar } from '@/components/Navbar'
import { CustomerRegistrationPage } from '@/pages/CustomerRegistrationPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/Login'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ThemePreviewPage } from '@/pages/ThemePreviewPage'
import { BrowserRouter, Route, Routes } from 'react-router'
import Dashboard from './components/CustomerDashboard/Dashboard/Dashboard'
import DepositForm from './components/CustomerDashboard/Deposit/DepositForm'
import FransferFromAtoB from './components/CustomerDashboard/Transfer/FransferFromAtoB'
import WithdrawForm from './components/CustomerDashboard/Withdraw/WithdrawForm'
=======
import { Navbar } from '@/components/Navbar';
import { CustomerRegistrationPage } from '@/pages/CustomerRegistrationPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ThemePreviewPage } from '@/pages/ThemePreviewPage';
import { BrowserRouter, Route, Routes } from 'react-router';
import Dashboard from './components/CustomerDashboard/Dashboard/Dashboard';
import DepositForm from './components/CustomerDashboard/Deposit/DepositForm';
import FransferFromAtoB from './components/CustomerDashboard/Transfer/FransferFromAtoB';
import WithdrawForm from './components/CustomerDashboard/Withdraw/WithdrawForm';
>>>>>>> c614b3167b70f258a545f425070a8c585cb7951f

//admin dashboard stuff
import AdminDashboard from "@/components/AdminDashboard/AdminDashboardPage.tsx";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<CustomerRegistrationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/theme-preview" element={<ThemePreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />

        {/* Juan's Routes --> Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/deposit" element={<DepositForm />} />
        <Route path="/transfer" element={<FransferFromAtoB/>} />
        <Route path="/withdraw" element={<WithdrawForm />} />

        {/* Lukas's Routes --> AdminDashboard */}
        <Route path="/adminDashboard" element={<AdminDashboard/>} />

      </Routes>
    </BrowserRouter>
  );
}
