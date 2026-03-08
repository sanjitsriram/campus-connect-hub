import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar,
  Building2, TrendingUp, Crown, Award, BarChart3, ArrowUpRight, ArrowDownRight,
  ChevronRight, Sparkles, Activity, Clock, FileText, Layers,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const roleGreeting: Record<string, string> = {
  principal: 'Principal Dashboard',
  admin: 'Admin Dashboard',
  hod: 'HOD Dashboard',
  professor: 'Faculty Dashboard',
  student: 'Student Dashboard',
  parent: 'Parent Dashboard',
};

const principalStats = [
  { title: 'Total Students', icon: Users, value: '2,450', change: '+12%', up: true, accent: 'text-primary bg-primary/8' },
  { title: 'Total Faculty', icon: GraduationCap, value: '186', change: '+5%', up: true, accent: 'text-accent bg-accent/8' },
  { title: 'Departments', icon: Building2, value: '8', change: 'Stable', up: true, accent: 'text-secondary bg-secondary/8' },
  { title: 'Fee Collection', icon: CreditCard, value: '₹2.4Cr', change: '+18%', up: true, accent: 'text-destructive bg-destructive/8' },
];

const departmentOverview = [
  { name: 'Computer Science', code: 'CSE', students: 420, faculty: 32, attendance: 87 },
  { name: 'Electronics & Comm.', code: 'ECE', students: 380, faculty: 28, attendance: 82 },
  { name: 'Mechanical Engg.', code: 'MECH', students: 350, faculty: 26, attendance: 79 },
  { name: 'Civil Engineering', code: 'CIVIL', students: 300, faculty: 22, attendance: 84 },
  { name: 'Electrical Engg.', code: 'EEE', students: 280, faculty: 20, attendance: 81 },
  { name: 'Info. Technology', code: 'IT', students: 320, faculty: 24, attendance: 86 },
];

const recentNotices = [
  { title: 'Annual Day Celebrations - March 2026', priority: 'high', time: '2h ago' },
  { title: 'Mid-Semester Exam Schedule Released', priority: 'normal', time: '5h ago' },
  { title: 'Faculty Meeting - All HODs Required', priority: 'high', time: '1d ago' },
  { title: 'New Lab Equipment Procurement Update', priority: 'normal', time: '2d ago' },
];

const upcomingEvents = [
  { title: 'Tech Fest 2026', date: 'Mar 15', type: 'College Event' },
  { title: 'Board of Studies Meeting', date: 'Mar 18', type: 'Meeting' },
  { title: 'Campus Recruitment - TCS', date: 'Mar 22', type: 'Placement' },
  { title: 'Annual Sports Day', date: 'Mar 28', type: 'Sports' },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function StatCard({ stat }: { stat: typeof principalStats[0] }) {
  return (
    <Card className="relative overflow-hidden border-border/50 hover:border-border transition-colors">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', stat.accent)}>
            <stat.icon className="h-5 w-5" />
          </div>
          {stat.change !== 'Stable' && (
            <div className={cn(
              'flex items-center gap-0.5 text-xs font-semibold rounded-full px-2 py-0.5',
              stat.up ? 'text-accent bg-accent/8' : 'text-destructive bg-destructive/8'
            )}>
              {stat.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {stat.change}
            </div>
          )}
          {stat.change === 'Stable' && (
            <Badge variant="outline" className="text-[10px] h-5 font-medium text-muted-foreground">Stable</Badge>
          )}
        </div>
        <div className="text-2xl sm:text-[1.75rem] font-extrabold font-display tracking-tight">{stat.value}</div>
        <div className="text-xs text-muted-foreground mt-0.5 font-medium">{stat.title}</div>
      </CardContent>
    </Card>
  );
}

function PrincipalDashboard({ fullName }: { fullName: string }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Welcome */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          <Crown className="h-3.5 w-3.5 text-secondary" />
          <span className="uppercase tracking-wider">Principal's Dashboard</span>
        </div>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl md:text-[1.75rem]">
          {greeting}, {fullName || 'Principal'}
        </h1>
        <p className="text-sm text-muted-foreground">Here's your institution overview for today</p>
      </motion.div>

      {/* Quick Actions Bar */}
      <motion.div variants={item} className="flex gap-2 overflow-x-auto pb-1">
        {[
          { icon: Activity, label: 'Live Status', color: 'text-accent' },
          { icon: FileText, label: 'Reports', color: 'text-primary' },
          { icon: Clock, label: 'Timetable', color: 'text-secondary' },
          { icon: Layers, label: 'Modules', color: 'text-destructive' },
        ].map(action => (
          <button
            key={action.label}
            className="flex items-center gap-2 shrink-0 rounded-lg border bg-card px-4 py-2.5 text-xs font-semibold hover:bg-muted/50 transition-colors"
          >
            <action.icon className={cn('h-3.5 w-3.5', action.color)} />
            {action.label}
          </button>
        ))}
      </motion.div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {principalStats.map((stat) => (
          <motion.div key={stat.title} variants={item}>
            <StatCard stat={stat} />
          </motion.div>
        ))}
      </div>

      {/* KPI Row */}
      <motion.div variants={item}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Avg Attendance', value: '83%', icon: ClipboardList, color: 'text-primary bg-primary/8' },
            { label: 'Pass Rate', value: '91%', icon: Award, color: 'text-accent bg-accent/8' },
            { label: 'Fee Recovery', value: '76%', icon: CreditCard, color: 'text-secondary bg-secondary/8' },
            { label: 'Active Events', value: '4', icon: Calendar, color: 'text-destructive bg-destructive/8' },
          ].map(kpi => (
            <div key={kpi.label} className="flex items-center gap-3 rounded-xl border bg-card p-3.5 hover:bg-muted/30 transition-colors">
              <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', kpi.color)}>
                <kpi.icon className="h-4 w-4" />
              </div>
              <div>
                <div className="text-base font-bold font-display leading-tight">{kpi.value}</div>
                <div className="text-[10px] text-muted-foreground font-medium">{kpi.label}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Department Overview */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <Building2 className="h-4 w-4 text-primary" /> Departments
            </CardTitle>
            <button className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
              View All <ChevronRight className="h-3 w-3" />
            </button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {departmentOverview.map((dept) => (
                <div key={dept.code} className="flex flex-col gap-2 rounded-lg border border-border/50 p-3 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary font-bold font-display text-[11px]">
                      {dept.code}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{dept.name}</p>
                      <p className="text-[11px] text-muted-foreground">{dept.students} students · {dept.faculty} faculty</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:min-w-[180px]">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">Attendance</span>
                        <span className={cn(
                          'font-bold',
                          dept.attendance >= 85 ? 'text-accent' : dept.attendance >= 80 ? 'text-secondary' : 'text-destructive'
                        )}>{dept.attendance}%</span>
                      </div>
                      <Progress value={dept.attendance} className="h-1.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notices + Events */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Bell className="h-4 w-4 text-primary" /> Notices
              </CardTitle>
              <Badge className="text-[10px] h-5 bg-destructive/10 text-destructive border-0 font-semibold">4 New</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {recentNotices.map((notice, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/30 cursor-pointer">
                    <div className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      notice.priority === 'high' ? 'bg-destructive' : 'bg-border'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{notice.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{notice.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
              <Badge variant="outline" className="text-[10px] h-5 text-accent border-accent/20 font-semibold">This Month</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {upcomingEvents.map((event, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/30 cursor-pointer">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-accent/8 text-accent">
                      <span className="text-[8px] font-bold leading-none uppercase">{event.date.split(' ')[0]}</span>
                      <span className="text-sm font-extrabold leading-tight">{event.date.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{event.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{event.type}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

const statCards: Record<string, { title: string; icon: any; value: string; desc: string; accent: string }[]> = {
  admin: [
    { title: 'Departments', icon: Building2, value: '—', desc: 'Active departments', accent: 'text-primary bg-primary/8' },
    { title: 'Students', icon: Users, value: '—', desc: 'Total enrolled', accent: 'text-accent bg-accent/8' },
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'Total faculty', accent: 'text-secondary bg-secondary/8' },
    { title: 'Fee Collection', icon: CreditCard, value: '—', desc: 'This semester', accent: 'text-destructive bg-destructive/8' },
  ],
  hod: [
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'In your department', accent: 'text-primary bg-primary/8' },
    { title: 'Students', icon: Users, value: '—', desc: 'In your department', accent: 'text-accent bg-accent/8' },
    { title: 'Subjects', icon: BookOpen, value: '—', desc: 'This semester', accent: 'text-secondary bg-secondary/8' },
    { title: 'Pending', icon: ClipboardList, value: '—', desc: 'Approvals', accent: 'text-destructive bg-destructive/8' },
  ],
  professor: [
    { title: 'Classes Today', icon: BookOpen, value: '—', desc: 'Scheduled', accent: 'text-primary bg-primary/8' },
    { title: 'Attendance', icon: ClipboardList, value: '—', desc: 'Pending marking', accent: 'text-accent bg-accent/8' },
    { title: 'Grades', icon: GraduationCap, value: '—', desc: 'Pending upload', accent: 'text-secondary bg-secondary/8' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread', accent: 'text-destructive bg-destructive/8' },
  ],
  student: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: 'Overall', accent: 'text-primary bg-primary/8' },
    { title: 'GPA', icon: TrendingUp, value: '—', desc: 'Current semester', accent: 'text-accent bg-accent/8' },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending', accent: 'text-secondary bg-secondary/8' },
    { title: 'Events', icon: Calendar, value: '—', desc: 'Upcoming', accent: 'text-destructive bg-destructive/8' },
  ],
  parent: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: "Child's overall", accent: 'text-primary bg-primary/8' },
    { title: 'GPA', icon: TrendingUp, value: '—', desc: "Child's current", accent: 'text-accent bg-accent/8' },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending', accent: 'text-secondary bg-secondary/8' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread', accent: 'text-destructive bg-destructive/8' },
  ],
};

function GenericDashboard({ role, fullName }: { role: string; fullName: string }) {
  const cards = statCards[role] || statCards.student;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">{roleGreeting[role]}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-semibold text-foreground">{fullName || 'User'}</span>
        </p>
      </motion.div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <motion.div key={card.title} variants={item}>
            <Card className="border-border/50 hover:border-border transition-colors">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', card.accent)}>
                    <card.icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold font-display">{card.value}</div>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">{card.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Bell className="h-4 w-4 text-primary" /> Recent Notices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted/50 mb-3">
                  <Bell className="h-6 w-6 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No notices yet</p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Check back later</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted/50 mb-3">
                  <Calendar className="h-6 w-6 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No upcoming events</p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Events will appear here</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function DashboardHome() {
  const { role, profile } = useAuth();

  if (role === 'principal') {
    return <PrincipalDashboard fullName={profile?.full_name || ''} />;
  }

  return <GenericDashboard role={role || 'student'} fullName={profile?.full_name || ''} />;
}
