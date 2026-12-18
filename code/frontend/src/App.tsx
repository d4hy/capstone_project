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
import AdminDashboard from '@/components/AdminDashboard/AdminDashboardPage';
import JointAccountApply from './components/CustomerDashboard/JointAccountApply/JointAccountApplication';
import PersonalAccountApply from './components/CustomerDashboard/PersonalAccountApply/PersonalAccountApply';
import ViewMyAccounts from './components/CustomerDashboard/ViewAccounts/ViewAccounts';
import EmployeeDashboardPage from './pages/EmployeeDashboardPage';

function RequireRole({ role }: { role: Role }) {
  const { user, loading, unavailable } = useAuth();
  if (loading) return <p className="p-6" role="status">Checking your session…</p>;
  if (unavailable) return <p className="p-6" role="alert">Could not check your session. Reload to try again.</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboardPath[user.role]} replace />;
  // This controls navigation only. The backend independently checks the caller's permissions.
  return <Outlet />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/theme-preview" element={<ThemePreviewPage />} />
      <Route element={user ? <Navigate to={dashboardPath[user.role]} replace /> : <Outlet />}>
        <Route path="/register" element={<CustomerRegistrationPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Juan's Routes --> Dashboard */}
      <Route element={<RequireRole role="CUSTOMER" />}>
        <Route path={dashboardPath.CUSTOMER} element={<Dashboard />} />
        <Route path="/deposit" element={<DepositForm />} />
        <Route path="/transfer" element={<FransferFromAtoB />} />
        <Route path="/withdraw" element={<WithdrawForm />} />
        <Route path="/accounts" element={<ViewMyAccounts />} />
        <Route path="/accounts/personal/apply" element={<PersonalAccountApply />} />
        <Route path="/accounts/joint/apply" element={<JointAccountApply />} />
      </Route>

      {/* Stephen's Routes */}
      <Route element={<RequireRole role="EMPLOYEE" />}>
        <Route path={dashboardPath.EMPLOYEE} element={<EmployeeDashboardPage />} />
      </Route>

      {/* Lukas's Routes --> AdminDashboard */}
      <Route element={<RequireRole role="ADMIN" />}>
        <Route path={dashboardPath.ADMIN} element={
          <>
            <AdminDashboard />
            <div className="px-6 pb-12">
              <Link className="underline" to="/admin/employees/register">Register an employee</Link>
            </div>
          </>
        } />
        <Route path="/admin/employees/register" element={<EmployeeRegistrationPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
