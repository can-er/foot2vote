import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { ProtectedRoute, GuestRoute } from "./components/protected-route"
import { LandingPage } from "./pages/landing"
import { LoginPage } from "./pages/auth/login"
import { RegisterPage } from "./pages/auth/register"
import { ChangePasswordPage } from "./pages/auth/change-password"
import { AppLayout } from "./pages/layout"
import { DashboardPage } from "./pages/dashboard"
import { MatchesPage } from "./pages/matches"
import { MatchDetailPage } from "./pages/matches/detail"
import { MatchNewPage } from "./pages/matches/new"
import { VotePage } from "./pages/matches/vote"
import { PlayersPage } from "./pages/players"
import { PlayerDetailPage } from "./pages/players/detail"
import { BalancePage } from "./pages/balance"
import { SettingsPage } from "./pages/settings"
import { ChangePasswordGate } from "./components/change-password-gate"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<GuestRoute />}>
          <Route path="/auth">
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
        </Route>

        {/* Accessible to authenticated users (and required after forced auth). */}
        <Route element={<ChangePasswordGate />}>
          <Route path="/auth/change-password" element={<ChangePasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/matches">
              <Route index element={<MatchesPage />} />
              <Route path="new" element={<MatchNewPage />} />
              <Route path=":id" element={<MatchDetailPage />} />
              <Route path=":id/vote" element={<VotePage />} />
            </Route>

            <Route path="/players">
              <Route index element={<PlayersPage />} />
              <Route path=":id" element={<PlayerDetailPage />} />
            </Route>

            <Route path="/balance" element={<BalancePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
