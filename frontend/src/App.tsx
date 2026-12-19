import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/Layout";
import { Loading } from "@/components/common";
import { useAuth } from "@/lib/auth";
import AuthPage from "@/pages/AuthPage";
import Landing from "@/pages/Landing";
import Register from "@/pages/Register";
import Guide from "@/pages/Guide";
import PublicReview from "@/pages/PublicReview";
import Dashboard from "@/pages/Dashboard";
import Employees from "@/pages/Employees";
import Schedule from "@/pages/Schedule";
import Timeclock from "@/pages/Timeclock";
import Leave from "@/pages/Leave";
import Rooms from "@/pages/Rooms";
import Tasks from "@/pages/Tasks";
import Maintenance from "@/pages/Maintenance";
import Stays from "@/pages/Stays";
import Reviews from "@/pages/Reviews";
import Messages from "@/pages/Messages";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Access from "@/pages/Access";

function Protected() {
  const { me, loading } = useAuth();
  if (loading) return <div className="p-8"><Loading /></div>;
  if (!me) return <Navigate to="/auth" replace />;
  return <AppLayout />;
}

export default function App() {
  const { me } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/auth" element={me ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
      <Route path="/register" element={me ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/review/:token" element={<PublicReview />} />
      <Route element={<Protected />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/access" element={<Access />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/timeclock" element={<Timeclock />} />
        <Route path="/leave" element={<Leave />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/stays" element={<Stays />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to={me ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}
