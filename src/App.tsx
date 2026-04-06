import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { LandingPage } from "./pages/landing"
import { LoginPage } from "./pages/auth/login"
import { RegisterPage } from "./pages/auth/register"
import { AppLayout } from "./pages/layout"
import { DashboardPage } from "./pages/dashboard"
import { MatchesPage } from "./pages/matches"
import { MatchDetailPage } from "./pages/matches/detail"
import { VotePage } from "./pages/matches/vote"
import { PlayersPage } from "./pages/players"
import { PlayerDetailPage } from "./pages/players/detail"
import { BalancePage } from "./pages/balance"
import { SettingsPage } from "./pages/settings"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        <Route path="/auth">
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          
          <Route path="/matches">
            <Route index element={<MatchesPage />} />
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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
