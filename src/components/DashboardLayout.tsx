import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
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
  Crown, BarChart3, Settings, Shield,
} from 'lucide-react';

type NavItem = { title: string; url: string; icon: any };

const navByRole: Record<string, NavItem[]> = {
  principal: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Departments', url: '/dashboard/departments', icon: Building2 },
    { title: 'Faculty', url: '/dashboard/faculty', icon: UserCheck },
    { title: 'Students', url: '/dashboard/students', icon: Users },
    { title: 'Academics', url: '/dashboard/subjects', icon: BookOpen },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Results', url: '/dashboard/grades', icon: FileText },
    { title: 'Finances', url: '/dashboard/fees', icon: CreditCard },
    { title: 'Timetable', url: '/dashboard/timetable', icon: Clock },
    { title: 'Events', url: '/dashboard/events', icon: Calendar },
    { title: 'Notices', url: '/dashboard/notices', icon: Bell },
    { title: 'Analytics', url: '/dashboard/analytics', icon: BarChart3 },
    { title: 'Settings', url: '/dashboard/settings', icon: Settings },
  ],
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

const roleDisplayName: Record<string, string> = {
  principal: 'Principal',
  admin: 'Admin',
  hod: 'HOD',
  professor: 'Professor',
  student: 'Student',
  parent: 'Parent',
};

function AppSidebar() {
  const { role, profile, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const navigate = useNavigate();
  const items = navByRole[role || 'student'] || navByRole.student;
  const isPrincipal = role === 'principal';

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isPrincipal ? 'bg-gradient-to-br from-secondary to-secondary/70' : 'bg-sidebar-primary'} shadow-lg`}>
            {isPrincipal ? <Crown className="h-4 w-4 text-secondary-foreground" /> : <GraduationCap className="h-4 w-4 text-sidebar-primary-foreground" />}
          </div>
          {!collapsed && (
            <span className="text-base font-bold text-sidebar-foreground font-display">CampusHub</span>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-sidebar-foreground/40">
            {isPrincipal ? 'Principal Menu' : 'Navigation'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      className="rounded-lg hover:bg-sidebar-accent/60 transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="mr-2.5 h-4 w-4" />
                      {!collapsed && <span className="text-sm">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User info */}
        <div className="mt-auto border-t border-sidebar-border p-3">
          <div className={`flex items-center gap-2.5 rounded-lg p-2.5 ${isPrincipal ? 'bg-secondary/10' : 'bg-sidebar-accent/40'}`}>
            <Avatar className="h-8 w-8">
              <AvatarFallback className={`text-xs font-medium ${isPrincipal ? 'bg-secondary text-secondary-foreground' : 'bg-sidebar-primary text-sidebar-primary-foreground'}`}>
                {(profile?.full_name || 'U').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">{profile?.full_name || 'User'}</p>
                <div className="flex items-center gap-1">
                  {isPrincipal && <Crown className="h-2.5 w-2.5 text-secondary" />}
                  <p className="truncate text-[10px] uppercase tracking-wider text-sidebar-foreground/50">
                    {roleDisplayName[role || 'student']}
                  </p>
                </div>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-1.5 w-full justify-start gap-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/40"
            onClick={() => { signOut(); navigate('/'); }}
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && 'Sign Out'}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { role } = useAuth();
  const isPrincipal = role === 'principal';

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b glass px-4">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isPrincipal ? 'bg-secondary' : 'bg-accent'}`} />
              <h1 className="text-sm font-semibold font-display">
                {roleDisplayName[role || 'student']} Portal
              </h1>
            </div>
            {isPrincipal && (
              <div className="ml-auto flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-medium text-secondary">
                <Crown className="h-3 w-3" /> Principal Access
              </div>
            )}
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
