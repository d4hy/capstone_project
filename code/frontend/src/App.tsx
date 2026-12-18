import { Navbar } from '@/components/Navbar';
import { CustomerRegistrationPage } from '@/pages/CustomerRegistrationPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/Login';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ThemePreviewPage } from '@/pages/ThemePreviewPage';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import Dashboard from './components/CustomerDashboard/Dashboard/Dashboard';
import DepositForm from './components/CustomerDashboard/Deposit/DepositForm';
import FransferFromAtoB from './components/CustomerDashboard/Transfer/FransferFromAtoB';
import WithdrawForm from './components/CustomerDashboard/Withdraw/WithdrawForm';

//admin dashboard stuff
import AdminDashboard from "@/components/AdminDashboard/AdminDashboardPage.tsx";

import { AuthProvider } from '@/context/AuthProvider';
import { dashboards, useAuth, type Role } from '@/context/auth';
import { EmployeeRegistrationPage } from '@/pages/EmployeeRegistrationPage';
import JointAccountApply from './components/CustomerDashboard/JointAccountApply/JointAccountApplication';
import PersonalAccountApply from './components/CustomerDashboard/PersonalAccountApply/PersonalAccountApply';
import ViewMyAccounts from './components/CustomerDashboard/ViewAccounts/ViewAccounts';
import EmployeeDashboardPage from './pages/EmployeeDashboardPage';

function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboards[user.role]} replace />;
  return <Outlet />;
}

function AppRoutes() {
  const { user, authenticatedFetch } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/theme-preview" element={<ThemePreviewPage />} />
      <Route element={user ? <Navigate to={dashboards[user.role]} replace /> : <Outlet />}>
        <Route path="/register" element={<CustomerRegistrationPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Juan's Routes --> Dashboard */}
      <Route element={<RequireRole role="CUSTOMER" />}>
        <Route path={dashboards.CUSTOMER} element={<Dashboard />} />
        <Route path="/deposit" element={<DepositForm />} />
        <Route path="/transfer" element={<FransferFromAtoB/>} />
        <Route path="/withdraw" element={<WithdrawForm />} />
        <Route path="/accounts" element={<ViewMyAccounts/>} />
        <Route path="/accounts/personal/apply" element={<PersonalAccountApply/>} />
        <Route path="/accounts/joint/apply" element={<JointAccountApply/>} />

      </Route>

        {/* Stephen's Routes */}
        <Route element={<RequireRole role="EMPLOYEE" />}>
            <Route path={dashboards.EMPLOYEE} element={<EmployeeDashboardPage />}/>
        </Route>

      {/* Lukas's Routes --> AdminDashboard */}
      <Route element={<RequireRole role="ADMIN" />}>
        <Route path={dashboards.ADMIN} element={<AdminDashboard/>} />
        <Route path="/admin/employees/register" element={<EmployeeRegistrationPage authenticatedFetch={authenticatedFetch} />} />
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
