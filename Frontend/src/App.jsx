import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PlannerProvider } from './context/PlannerContext'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import Overview from './pages/Overview'
import MapPlanner from './pages/MapPlanner'
import InfrastructurePage from './pages/InfrastructurePage'
import SiteAnalysisPage from './pages/SiteAnalysisPage'
import CompareLocationsPage from './pages/CompareLocationsPage'
import SavedLocationsPage from './pages/SavedLocationsPage'
import PreferencesPage from './pages/PreferencesPage'

function App() {
  return (
    <AuthProvider>
      <PlannerProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/overview"
              element={
                <ProtectedRoute>
                  <Overview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/map-planner"
              element={
                <ProtectedRoute>
                  <MapPlanner />
                </ProtectedRoute>
              }
            />
            <Route
              path="/infrastructure"
              element={
                <ProtectedRoute>
                  <InfrastructurePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/site-analysis"
              element={
                <ProtectedRoute>
                  <SiteAnalysisPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/compare"
              element={
                <ProtectedRoute>
                  <CompareLocationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved-locations"
              element={
                <ProtectedRoute>
                  <SavedLocationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/preferences"
              element={
                <ProtectedRoute>
                  <PreferencesPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlannerProvider>
    </AuthProvider>
  )
}

export default App
