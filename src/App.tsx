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
import PlaceholderPage from "./pages/dashboard/PlaceholderPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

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
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardLayout><DashboardHome /></DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/dashboard/departments" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Departments" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/students" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Students" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/faculty" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Faculty" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/subjects" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Subjects" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/attendance" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Attendance" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/grades" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Grades & Results" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/fees" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Fee Management" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/timetable" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Timetable" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/events" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Events" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/notices" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Notices" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/analytics" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="Analytics & Reports" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="/dashboard/settings" element={
              <ProtectedRoute><DashboardLayout><PlaceholderPage title="College Settings" /></DashboardLayout></ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
