// App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
// import React from 'react'
import { Layout } from './components/ui'
import Dashboard  from './pages/Dashboard'
import Employees  from './pages/Employees'
import Attendance from './pages/Attendance'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"           element={<Dashboard />} />
        <Route path="/employees"  element={<Employees />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
