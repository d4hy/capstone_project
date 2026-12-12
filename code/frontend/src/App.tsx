import { Navbar } from '@/components/Navbar';
import { CustomerRegistrationPage } from '@/components/Start/Signup/CustomerRegistrationPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ThemePreviewPage } from '@/pages/ThemePreviewPage';
import { BrowserRouter, Route, Routes } from 'react-router';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<CustomerRegistrationPage />} />
        <Route path="/theme-preview" element={<ThemePreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
