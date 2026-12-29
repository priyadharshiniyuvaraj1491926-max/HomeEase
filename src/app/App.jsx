import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx'
import AppShell from '../components/AppShell.jsx'
import BookingHistoryPage from '../pages/BookingHistoryPage.jsx'
import BookingCreatePage from '../pages/BookingCreatePage.jsx'
import CustomerDashboardPage from '../pages/CustomerDashboardPage.jsx'
import CustomerProfilePage from '../pages/CustomerProfilePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import RegistrationPage from '../pages/RegistrationPage.jsx'
import ServicesPage from '../pages/ServicesPage.jsx'
import WelcomePage from '../pages/WelcomePage.jsx'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <main className="route-feedback" role="status">Checking your session…</main>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:serviceId/book" element={<ProtectedRoute><BookingCreatePage /></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute><BookingHistoryPage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><CustomerProfilePage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegistrationPage />} />
      </Routes>
    </AuthProvider>
  )
}

function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}

export default App
