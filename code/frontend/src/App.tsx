import { Navbar } from '@/components/Navbar';
import { CustomerRegistrationPage } from '@/pages/CustomerRegistrationPage';
import { EmployeeRegistrationPage } from '@/pages/EmployeeRegistrationPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/Login';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ThemePreviewPage } from '@/pages/ThemePreviewPage';
import { AuthProvider } from '@/context/AuthProvider';
import { dashboardPath, useAuth, type Role } from '@/context/auth';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router';
import Dashboard from './components/CustomerDashboard/Dashboard/Dashboard';
import DepositForm from './components/CustomerDashboard/Deposit/DepositForm';
import FransferFromAtoB from './components/CustomerDashboard/Transfer/FransferFromAtoB';
import WithdrawForm from './components/CustomerDashboard/Withdraw/WithdrawForm';
function RequireRole({ role }: { role: Role }) {
  const { user, loading, unavailable } = useAuth();
  if (loading) return <p className="p-6" role="status">Checking your session…</p>;
  if (unavailable) return <p className="p-6" role="alert">Could not check your session. Reload to try again.</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboardPath[user.role]} replace />;
  // This controls navigation only. The backend independently checks the caller's permissions.
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<CustomerRegistrationPage />} />
          <Route path="/theme-preview" element={<ThemePreviewPage />} />
          <Route element={<RequireRole role="CUSTOMER" />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/deposit" element={<DepositForm />} />
            <Route path="/transfer" element={<FransferFromAtoB />} />
            <Route path="/withdraw" element={<WithdrawForm />} />
          </Route>
          <Route element={<RequireRole role="EMPLOYEE" />}>
            <Route path="/employee" element={<main className="p-6"><h1 className="text-2xl font-semibold">Employee dashboard</h1></main>} />
          </Route>
          <Route element={<RequireRole role="ADMIN" />}>
            <Route path="/admin" element={
              <main className="space-y-4 p-6">
                <h1 className="text-2xl font-semibold">Admin dashboard</h1>
                <Link className="underline" to="/admin/employees/register">Register an employee</Link>
              </main>
            } />
            <Route path="/admin/employees/register" element={<EmployeeRegistrationPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
