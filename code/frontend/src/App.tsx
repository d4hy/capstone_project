import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/button'
import { CustomerRegistrationPage } from '@/pages/CustomerRegistrationPage'
import { HomePage } from '@/pages/HomePage'
import { ThemePreviewPage } from '@/pages/ThemePreviewPage'

function NotFound() {
  return (
    <main className="mx-auto max-w-lg space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Button asChild variant="outline">
        <Link to="/">Back to home</Link>
      </Button>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<CustomerRegistrationPage />} />
        <Route path="/theme-preview" element={<ThemePreviewPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
