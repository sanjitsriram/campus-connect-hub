import { ReactNode, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard, Users, BookOpen, Calendar, Bell, CreditCard,
  Clock, Building2, GraduationCap, LogOut, UserCheck, FileText, ClipboardList,
  Crown, BarChart3, Settings, Menu, X, ChevronLeft, Search,
  UserPlus, ClipboardCheck, Library, Building, Bus, Briefcase, Trophy,
  MessageSquare, Award, Shield, Package,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type NavItem = { title: string; url: string; icon: any };

const navByRole: Record<string, NavItem[]> = {
  principal: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Departments', url: '/dashboard/departments', icon: Building2 },
    { title: 'Faculty', url: '/dashboard/faculty', icon: UserCheck },
    { title: 'Students', url: '/dashboard/students', icon: Users },
    { title: 'Admissions', url: '/dashboard/admissions', icon: UserPlus },
    { title: 'Academics', url: '/dashboard/subjects', icon: BookOpen },
    { title: 'Exams', url: '/dashboard/exams', icon: ClipboardCheck },
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Results', url: '/dashboard/grades', icon: FileText },
    { title: 'Finances', url: '/dashboard/fees', icon: CreditCard },
    { title: 'Library', url: '/dashboard/library', icon: Library },
    { title: 'Hostel', url: '/dashboard/hostel', icon: Building },
    { title: 'Transport', url: '/dashboard/transport', icon: Bus },
    { title: 'HR & Payroll', url: '/dashboard/hr', icon: Briefcase },
    { title: 'Placements', url: '/dashboard/placements', icon: Trophy },
    { title: 'Communication', url: '/dashboard/communication', icon: MessageSquare },
    { title: 'Certificates', url: '/dashboard/certificates', icon: Award },
    { title: 'Accreditation', url: '/dashboard/accreditation', icon: Shield },
    { title: 'Alumni', url: '/dashboard/alumni', icon: GraduationCap },
    { title: 'Inventory', url: '/dashboard/inventory', icon: Package },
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
    { title: 'Attendance', url: '/dashboard/attendance', icon: ClipboardList },
    { title: 'Grades', url: '/dashboard/grades', icon: FileText },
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

function MobileBottomBar({ items }: { items: NavItem[] }) {
  const location = useLocation();
  const bottomItems = items.slice(0, 5);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-2xl safe-area-bottom md:hidden">
      <div className="flex items-center justify-around px-1 py-1">
        {bottomItems.map((item) => {
          const isActive = item.url === '/dashboard'
            ? location.pathname === '/dashboard'
            : location.pathname.startsWith(item.url);
          return (
            <Link
              key={item.url}
              to={item.url}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 px-1 transition-all',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <div className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg transition-all',
                isActive && 'bg-primary/10'
              )}>
                <item.icon className="h-[18px] w-[18px]" />
              </div>
              <span className={cn(
                'text-[10px] leading-none',
                isActive ? 'font-bold' : 'font-medium'
              )}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function DesktopSidebar({ items, collapsed, setCollapsed }: { items: NavItem[]; collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const { role, profile, signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isPrincipal = role === 'principal';

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="hidden md:flex flex-col border-r border-sidebar-border bg-sidebar h-screen sticky top-0 overflow-hidden"
    >
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-sidebar-border shrink-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-md shadow-primary/25">
          <GraduationCap className="h-4 w-4 text-primary-foreground" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              className="text-sm font-bold text-sidebar-foreground font-display whitespace-nowrap tracking-tight"
            >
              Campus<span className="text-sidebar-primary">Hub</span>
            </motion.span>
          )}
        </AnimatePresence>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2">
        <div className="space-y-0.5">
          {items.map((item) => {
            const isActive = item.url === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.url);
            return (
              <Link
                key={item.url}
                to={item.url}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 h-9 text-[13px] font-medium transition-all',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                )}
              >
                <item.icon className={cn('h-4 w-4 shrink-0', isActive && 'text-sidebar-primary')} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap"
                    >
                      {item.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-sidebar-border p-2 shrink-0">
        <div className="flex items-center gap-2.5 rounded-lg p-2">
          <Avatar className="h-8 w-8 shrink-0">
            {user?.user_metadata?.avatar_url && <AvatarImage src={user.user_metadata.avatar_url} />}
            <AvatarFallback className="text-[10px] font-bold bg-sidebar-primary text-sidebar-primary-foreground">
              {(profile?.full_name || 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 overflow-hidden">
                <p className="truncate text-xs font-semibold text-sidebar-foreground">{profile?.full_name || 'User'}</p>
                <p className="truncate text-[10px] text-sidebar-foreground/40 font-medium">
                  {roleDisplayName[role || 'student']}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="mt-1 w-full justify-start gap-2 text-[11px] text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent rounded-lg h-8"
          onClick={() => { signOut(); navigate('/'); }}
        >
          <LogOut className="h-3.5 w-3.5" />
          {!collapsed && 'Sign Out'}
        </Button>
      </div>
    </motion.aside>
  );
}

function MobileDrawer({ items, open, onClose }: { items: NavItem[]; open: boolean; onClose: () => void }) {
  const { role, profile, signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-[280px] bg-sidebar flex flex-col md:hidden"
          >
            <div className="flex items-center justify-between px-4 h-14 border-b border-sidebar-border">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-md shadow-primary/25">
                  <GraduationCap className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="text-sm font-bold text-sidebar-foreground font-display">
                  Campus<span className="text-sidebar-primary">Hub</span>
                </span>
              </div>
              <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/40 hover:bg-sidebar-accent">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2 px-2">
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive = item.url === '/dashboard'
                    ? location.pathname === '/dashboard'
                    : location.pathname.startsWith(item.url);
                  return (
                    <Link
                      key={item.url}
                      to={item.url}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 h-10 text-[13px] font-medium transition-all',
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-primary'
                          : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-sidebar-border p-3">
              <div className="flex items-center gap-2.5 rounded-lg p-2.5">
                <Avatar className="h-8 w-8">
                  {user?.user_metadata?.avatar_url && <AvatarImage src={user.user_metadata.avatar_url} />}
                  <AvatarFallback className="text-[10px] font-bold bg-sidebar-primary text-sidebar-primary-foreground">
                    {(profile?.full_name || 'U').charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-xs font-semibold text-sidebar-foreground">{profile?.full_name || 'User'}</p>
                  <p className="truncate text-[10px] text-sidebar-foreground/40 font-medium">
                    {roleDisplayName[role || 'student']}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="mt-1 w-full justify-start gap-2 text-[11px] text-sidebar-foreground/40 hover:text-sidebar-foreground rounded-lg h-8"
                onClick={() => { signOut(); navigate('/'); onClose(); }}
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { role, profile, user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const items = navByRole[role || 'student'] || navByRole.student;

  return (
    <div className="min-h-[100dvh] flex w-full bg-background">
      <DesktopSidebar items={items} collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      <MobileDrawer items={items} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-card/80 backdrop-blur-2xl px-4">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border bg-background md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold font-display text-foreground">
              {roleDisplayName[role || 'student']} Portal
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Avatar className="h-8 w-8 md:hidden">
              {user?.user_metadata?.avatar_url && <AvatarImage src={user.user_metadata.avatar_url} />}
              <AvatarFallback className="text-[10px] font-bold bg-primary text-primary-foreground">
                {(profile?.full_name || 'U').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6 overflow-x-hidden">
          {children}
        </main>
      </div>

      <MobileBottomBar items={items} />
    </div>
  );
}
