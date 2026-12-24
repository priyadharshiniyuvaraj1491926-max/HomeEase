import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import BookingHistoryPage from '../pages/BookingHistoryPage.jsx'
import CustomerDashboardPage from '../pages/CustomerDashboardPage.jsx'
import CustomerProfilePage from '../pages/CustomerProfilePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import RegistrationPage from '../pages/RegistrationPage.jsx'
import ServicesPage from '../pages/ServicesPage.jsx'
import WelcomePage from '../pages/WelcomePage.jsx'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/bookings" element={<BookingHistoryPage />} />
        <Route path="/dashboard" element={<CustomerDashboardPage />} />
        <Route path="/profile" element={<CustomerProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegistrationPage />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
