import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SelectRole from "./pages/SelectRole";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import DepartmentsPage from "./pages/dashboard/DepartmentsPage";
import FacultyPage from "./pages/dashboard/FacultyPage";
import StudentsPage from "./pages/dashboard/StudentsPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import SubjectsPage from "./pages/dashboard/SubjectsPage";
import AttendancePage from "./pages/dashboard/AttendancePage";
import GradesPage from "./pages/dashboard/GradesPage";
import FeesPage from "./pages/dashboard/FeesPage";
import TimetablePage from "./pages/dashboard/TimetablePage";
import EventsPage from "./pages/dashboard/EventsPage";
import NoticesPage from "./pages/dashboard/NoticesPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const DL = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><DashboardLayout>{children}</DashboardLayout></ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/select-role" element={<SelectRole />} />
            <Route path="/dashboard" element={<DL><DashboardHome /></DL>} />
            <Route path="/dashboard/departments" element={<DL><DepartmentsPage /></DL>} />
            <Route path="/dashboard/faculty" element={<DL><FacultyPage /></DL>} />
            <Route path="/dashboard/students" element={<DL><StudentsPage /></DL>} />
            <Route path="/dashboard/analytics" element={<DL><AnalyticsPage /></DL>} />
            <Route path="/dashboard/subjects" element={<DL><SubjectsPage /></DL>} />
            <Route path="/dashboard/attendance" element={<DL><AttendancePage /></DL>} />
            <Route path="/dashboard/grades" element={<DL><GradesPage /></DL>} />
            <Route path="/dashboard/fees" element={<DL><FeesPage /></DL>} />
            <Route path="/dashboard/timetable" element={<DL><TimetablePage /></DL>} />
            <Route path="/dashboard/events" element={<DL><EventsPage /></DL>} />
            <Route path="/dashboard/notices" element={<DL><NoticesPage /></DL>} />
            <Route path="/dashboard/settings" element={<DL><SettingsPage /></DL>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
