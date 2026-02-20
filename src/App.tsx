import { Navigate, Route, Routes } from 'react-router-dom'
import { StationFormPage } from './pages/StationFormPage'
import { StationsPage } from './pages/StationsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/stations" replace />} />
      <Route path="/stations" element={<StationsPage />} />
      <Route path="/stations/new" element={<StationFormPage />} />
      <Route path="/stations/:id" element={<StationFormPage />} />
    </Routes>
  )
}

export default App
