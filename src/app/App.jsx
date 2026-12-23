import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import BookingHistoryPage from '../pages/BookingHistoryPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ServicesPage from '../pages/ServicesPage.jsx'
import WelcomePage from '../pages/WelcomePage.jsx'

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/bookings" element={<BookingHistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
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
