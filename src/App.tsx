import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useStore } from './store/useStore'
import Layout from './components/Layout'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Workouts from './pages/Workouts'
import WorkoutDetail from './pages/WorkoutDetail'
import WorkoutBuilder from './pages/WorkoutBuilder'
import ActiveWorkout from './pages/ActiveWorkout'
import Progress from './pages/Progress'
import Nutrition from './pages/Nutrition'
import Supplements from './pages/Supplements'
import ExerciseLibrary from './pages/ExerciseLibrary'
import Achievements from './pages/Achievements'
import Profile from './pages/Profile'
import More from './pages/More'

export default function App() {
  const hydrated = useStore((s) => s.hydrated)
  const onboarded = useStore((s) => s.onboarded)
  const theme = useStore((s) => s.theme)
  const loc = useLocation()

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0f14' : '#f4f6f8')
  }, [theme])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-pop text-center">
          <div className="text-4xl">🏋️</div>
          <div className="mt-2 text-lg font-bold text-gradient">FitForge</div>
        </div>
      </div>
    )
  }

  if (!onboarded) {
    return (
      <Routes>
        <Route path="*" element={<Onboarding />} />
      </Routes>
    )
  }

  return (
    <Routes>
      {/* Full-screen routes (no tab bar) */}
      <Route path="/active" element={<ActiveWorkout />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Tabbed routes */}
      <Route
        path="/*"
        element={
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workouts" element={<Workouts />} />
              <Route path="/workouts/build" element={<WorkoutBuilder />} />
              <Route path="/workouts/:id" element={<WorkoutDetail />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/nutrition" element={<Nutrition />} />
              <Route path="/supplements" element={<Supplements />} />
              <Route path="/exercises" element={<ExerciseLibrary />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/more" element={<More />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  )
}
