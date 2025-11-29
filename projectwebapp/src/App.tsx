import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import LearnTadasana from './pages/LearnTadasana'
import LiveCamera from './pages/LiveCamera'
import UploadAnalyze from './pages/UploadAnalyze'
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  // Simulate auth: check localStorage for 'auth' key
  const isAuthenticated = Boolean(localStorage.getItem('auth'));
  const location = useLocation();

  return (
    <div className="mobile-container">
      <Layout>
        <Routes>
          <Route path="/" element={isAuthenticated ? <LearnTadasana /> : <Navigate to="/signup" state={{ from: location }} replace />} />
          <Route path="/camera" element={isAuthenticated ? <LiveCamera /> : <Navigate to="/signup" state={{ from: location }} replace />} />
          <Route path="/upload" element={isAuthenticated ? <UploadAnalyze /> : <Navigate to="/signup" state={{ from: location }} replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </Layout>
    </div>
  )
}

export default App