import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './components/auth/RequireAuth.jsx'
import AppShell from './components/layout/AppShell.jsx'
import Spinner from './components/ui/Spinner.jsx'
import { CalendarProvider } from './context/CalendarContext.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const CalendarPage = lazy(() => import('./pages/CalendarPage.jsx'))
const ImportPage = lazy(() => import('./pages/ImportPage.jsx'))
const RoomsPage = lazy(() => import('./pages/RoomsPage.jsx'))
const GroupsPage = lazy(() => import('./pages/GroupsPage.jsx'))
const GroupNewPage = lazy(() => import('./pages/GroupNewPage.jsx'))
const GroupJoinPage = lazy(() => import('./pages/GroupJoinPage.jsx'))
const GroupDetailPage = lazy(() => import('./pages/GroupDetailPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <Suspense fallback={<Spinner label="Loading…" />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route element={<RequireAuth />}>
          <Route
            element={
              <CalendarProvider>
                <AppShell />
              </CalendarProvider>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/calendar/import" element={<ImportPage />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/groups/new" element={<GroupNewPage />} />
            <Route path="/groups/join" element={<GroupJoinPage />} />
            <Route path="/groups/:id" element={<GroupDetailPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
