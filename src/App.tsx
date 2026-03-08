import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import DepartmentsPage from "./pages/dashboard/DepartmentsPage";
import DepartmentDetailPage from "./pages/dashboard/DepartmentDetailPage";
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
import AdmissionsPage from "./pages/dashboard/AdmissionsPage";
import ExamsPage from "./pages/dashboard/ExamsPage";
import LibraryPage from "./pages/dashboard/LibraryPage";
import HostelPage from "./pages/dashboard/HostelPage";
import TransportPage from "./pages/dashboard/TransportPage";
import HRPage from "./pages/dashboard/HRPage";
import PlacementsPage from "./pages/dashboard/PlacementsPage";
import CommunicationPage from "./pages/dashboard/CommunicationPage";
import CertificatesPage from "./pages/dashboard/CertificatesPage";
import AccreditationPage from "./pages/dashboard/AccreditationPage";
import AlumniPage from "./pages/dashboard/AlumniPage";
import InventoryPage from "./pages/dashboard/InventoryPage";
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
            
            <Route path="/dashboard" element={<DL><DashboardHome /></DL>} />
            <Route path="/dashboard/departments" element={<DL><DepartmentsPage /></DL>} />
            <Route path="/dashboard/departments/:id" element={<DL><DepartmentDetailPage /></DL>} />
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
            <Route path="/dashboard/admissions" element={<DL><AdmissionsPage /></DL>} />
            <Route path="/dashboard/exams" element={<DL><ExamsPage /></DL>} />
            <Route path="/dashboard/library" element={<DL><LibraryPage /></DL>} />
            <Route path="/dashboard/hostel" element={<DL><HostelPage /></DL>} />
            <Route path="/dashboard/transport" element={<DL><TransportPage /></DL>} />
            <Route path="/dashboard/hr" element={<DL><HRPage /></DL>} />
            <Route path="/dashboard/placements" element={<DL><PlacementsPage /></DL>} />
            <Route path="/dashboard/communication" element={<DL><CommunicationPage /></DL>} />
            <Route path="/dashboard/certificates" element={<DL><CertificatesPage /></DL>} />
            <Route path="/dashboard/accreditation" element={<DL><AccreditationPage /></DL>} />
            <Route path="/dashboard/alumni" element={<DL><AlumniPage /></DL>} />
            <Route path="/dashboard/inventory" element={<DL><InventoryPage /></DL>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
