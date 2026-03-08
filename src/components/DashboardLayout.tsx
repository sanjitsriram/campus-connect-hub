import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { NavLink } from '@/components/NavLink';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard, Users, BookOpen, Calendar, Bell, CreditCard,
  Clock, Building2, GraduationCap, LogOut, UserCheck, FileText, ClipboardList,
} from 'lucide-react';

type NavItem = { title: string; url: string; icon: any };

const navByRole: Record<string, NavItem[]> = {
  admin: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Departments', url: '/dashboard/departments', icon: Building2 },
    { title: 'Students', url: '/dashboard/students', icon: Users },
    { title: 'Faculty', url: '/dashboard/faculty', icon: UserCheck },
    { title: 'Subjects', url: '/dashboard/subjects', icon: BookOpen },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Grades', url: '/dashboard/grades', icon: FileText },
    { title: 'Fees', url: '/dashboard/fees', icon: CreditCard },
    { title: 'Timetable', url: '/dashboard/timetable', icon: Clock },
    { title: 'Events', url: '/dashboard/events', icon: Calendar },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
  ],
  hod: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Department', url: '/dashboard/departments', icon: Building2 },
    { title: 'Faculty', url: '/dashboard/faculty', icon: UserCheck },
    { title: 'Students', url: '/dashboard/students', icon: Users },
    { title: 'Subjects', url: '/dashboard/subjects', icon: BookOpen },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Grades', url: '/dashboard/grades', icon: FileText },
    { title: 'Timetable', url: '/dashboard/timetable', icon: Clock },
    { title: 'Events', url: '/dashboard/events', icon: Calendar },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
  ],
  professor: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'My Classes', url: '/dashboard/timetable', icon: Clock },
    { title: 'Mark Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Upload Grades', url: '/dashboard/grades', icon: FileText },
    { title: 'Events', url: '/dashboard/events', icon: Calendar },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
  ],
  student: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Grades', url: '/dashboard/grades', icon: FileText },
    { title: 'Fees', url: '/dashboard/fees', icon: CreditCard },
    { title: 'Timetable', url: '/dashboard/timetable', icon: Clock },
    { title: 'Events', url: '/dashboard/events', icon: Calendar },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
  ],
  parent: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Grades', url: '/dashboard/grades', icon: FileText },
    { title: 'Fees', url: '/dashboard/fees', icon: CreditCard },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
  ],
};

function AppSidebar() {
  const { role, profile, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const navigate = useNavigate();
  const items = navByRole[role || 'student'] || navByRole.student;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
            <GraduationCap className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-sidebar-foreground" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              CampusHub
            </span>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User info at bottom */}
        <div className="mt-auto border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                {(profile?.full_name || 'U').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">{profile?.full_name || 'User'}</p>
                <p className="truncate text-xs capitalize text-sidebar-foreground/60">{role}</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground"
            onClick={() => { signOut(); navigate('/'); }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {!collapsed && 'Sign Out'}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-md">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              College Portal
            </h1>
          </header>
          <main className="flex-1 p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
