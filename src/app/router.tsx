import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import ChessPage from "../features/chess/pages/ChessPage";
import UtilityPage from "../features/settings/pages/UtilityPage";
import { AppShell } from "../components/layout/AppShell";
import RacingPage from "../components/games/RacingPage";

export function AppRouter() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<AppShell><Outlet /></AppShell>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/games/car-racing" element={<RacingPage vehicle="car" />} />
          <Route path="/games/bike-racing" element={<RacingPage vehicle="bike" />} />
          <Route path="/games/chess" element={<ChessPage />} />
          <Route path="/settings" element={<UtilityPage type="settings" />} />
          <Route path="/help" element={<UtilityPage type="help" />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
