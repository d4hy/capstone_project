import { Navbar } from '@/components/Navbar';
import { CustomerRegistrationPage } from '@/components/Start/Signup/CustomerRegistrationPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ThemePreviewPage } from '@/pages/ThemePreviewPage';
import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './components/Authentication/Auth';
import Dashboard from './components/Dashboard/Dashboard';
import DepositForm from './components/Dashboard/Deposit/DepositForm';
import FransferFromAtoB from './components/Dashboard/Transfer/FransferFromAtoB';
import WithdrawForm from './components/Dashboard/Withdraw/WithdrawForm';
import Login from './components/Start/Login/Login';
import Welcome from './components/Welcome/Welcome';
import Unauthorized from './pages/Unauthorized';


function AppContent() {
  const { authenticated } = useAuth()

  return (
    <>
      {authenticated && <Navbar />}

      <Routes>
        <Route path="/auth" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<CustomerRegistrationPage />} />

        
        <Route path="/theme-preview" element={<ThemePreviewPage />} />

        {/* Protected banking routes */}
        {authenticated && (
          <>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/deposit" element={<DepositForm />} />
            <Route path="/transfer" element={<FransferFromAtoB />} />
            <Route path="/withdraw" element={<WithdrawForm />} />
          </>
        )}
        <Route path="unauthorized" element={<Unauthorized />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}