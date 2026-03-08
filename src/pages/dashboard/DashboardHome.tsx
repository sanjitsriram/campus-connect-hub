import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar,
  Building2, TrendingUp, Crown, Award, BarChart3, ArrowUpRight, ArrowDownRight,
  ChevronRight, Sparkles,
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
  { title: 'Total Students', icon: Users, value: '2,450', change: '+12%', up: true, color: 'from-primary to-primary/60' },
  { title: 'Total Faculty', icon: GraduationCap, value: '186', change: '+5%', up: true, color: 'from-accent to-accent/60' },
  { title: 'Departments', icon: Building2, value: '8', change: '—', up: true, color: 'from-secondary to-secondary/60' },
  { title: 'Fee Collection', icon: CreditCard, value: '₹2.4Cr', change: '+18%', up: true, color: 'from-destructive to-destructive/60' },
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

const quickInsights = [
  { label: 'Avg. Attendance', value: '83%', icon: ClipboardList, color: 'text-primary', bg: 'bg-primary/10' },
  { label: 'Pass Rate', value: '91%', icon: Award, color: 'text-accent', bg: 'bg-accent/10' },
  { label: 'Fee Collection', value: '76%', icon: CreditCard, color: 'text-secondary', bg: 'bg-secondary/10' },
  { label: 'Active Events', value: '4', icon: Calendar, color: 'text-destructive', bg: 'bg-destructive/10' },
];

const statCards: Record<string, { title: string; icon: any; value: string; desc: string; color: string }[]> = {
  admin: [
    { title: 'Departments', icon: Building2, value: '—', desc: 'Active departments', color: 'from-primary to-primary/60' },
    { title: 'Students', icon: Users, value: '—', desc: 'Total enrolled', color: 'from-accent to-accent/60' },
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'Total faculty', color: 'from-secondary to-secondary/60' },
    { title: 'Fee Collection', icon: CreditCard, value: '—', desc: 'This semester', color: 'from-destructive to-destructive/60' },
  ],
  hod: [
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'In your department', color: 'from-primary to-primary/60' },
    { title: 'Students', icon: Users, value: '—', desc: 'In your department', color: 'from-accent to-accent/60' },
    { title: 'Subjects', icon: BookOpen, value: '—', desc: 'This semester', color: 'from-secondary to-secondary/60' },
    { title: 'Pending', icon: ClipboardList, value: '—', desc: 'Approvals', color: 'from-destructive to-destructive/60' },
  ],
  professor: [
    { title: 'Classes Today', icon: BookOpen, value: '—', desc: 'Scheduled', color: 'from-primary to-primary/60' },
    { title: 'Attendance', icon: ClipboardList, value: '—', desc: 'Pending marking', color: 'from-accent to-accent/60' },
    { title: 'Grades', icon: GraduationCap, value: '—', desc: 'Pending upload', color: 'from-secondary to-secondary/60' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread', color: 'from-destructive to-destructive/60' },
  ],
  student: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: 'Overall', color: 'from-primary to-primary/60' },
    { title: 'GPA', icon: TrendingUp, value: '—', desc: 'Current semester', color: 'from-accent to-accent/60' },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending', color: 'from-secondary to-secondary/60' },
    { title: 'Events', icon: Calendar, value: '—', desc: 'Upcoming', color: 'from-destructive to-destructive/60' },
  ],
  parent: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: "Child's overall", color: 'from-primary to-primary/60' },
    { title: 'GPA', icon: TrendingUp, value: '—', desc: "Child's current", color: 'from-accent to-accent/60' },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending', color: 'from-secondary to-secondary/60' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread', color: 'from-destructive to-destructive/60' },
  ],
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

function PrincipalDashboard({ fullName }: { fullName: string }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      {/* Welcome banner */}
      <motion.div
        variants={item}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-accent p-5 text-primary-foreground sm:p-6 md:p-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.12),transparent)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.06),transparent)]" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15">
                <Crown className="h-3.5 w-3.5 text-secondary" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Principal's Office</span>
            </div>
            <h1 className="text-xl font-bold font-display sm:text-2xl md:text-3xl">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {fullName || 'Principal'}
            </h1>
            <p className="mt-1 text-xs opacity-70 sm:text-sm">Here's your college overview for today</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-2.5 self-start">
            <Sparkles className="h-4 w-4" />
            <div>
              <div className="text-[10px] opacity-60 uppercase tracking-wider">Academic Year</div>
              <div className="text-sm font-bold">2025-2026</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {principalStats.map((stat, i) => (
          <motion.div key={stat.title} variants={item}>
            <Card className="relative overflow-hidden border-border/60 transition-all hover:shadow-lg hover:-translate-y-0.5">
              <div className={`absolute top-0 right-0 h-16 w-16 sm:h-20 sm:w-20 rounded-bl-[40px] sm:rounded-bl-[60px] bg-gradient-to-br ${stat.color} opacity-10`} />
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 p-3 sm:p-4 sm:pb-1">
                <CardTitle className="text-[10px] sm:text-xs font-medium text-muted-foreground">{stat.title}</CardTitle>
                <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md`}>
                  <stat.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
              </CardHeader>
              <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
                <div className="text-lg sm:text-2xl font-bold font-display">{stat.value}</div>
                <div className="mt-0.5 flex items-center gap-1 text-[10px] sm:text-[11px]">
                  {stat.change !== '—' && (
                    stat.up ? (
                      <ArrowUpRight className="h-3 w-3 text-accent" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-destructive" />
                    )
                  )}
                  <span className={cn(stat.up ? 'text-accent' : 'text-destructive', stat.change === '—' && 'text-muted-foreground')}>{stat.change}</span>
                  <span className="text-muted-foreground hidden sm:inline">vs last year</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Insights — mobile horizontal scroll, desktop grid */}
      <motion.div variants={item}>
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
              <BarChart3 className="h-4 w-4 text-secondary" /> Quick Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 md:grid-cols-4 sm:overflow-visible">
              {quickInsights.map((q) => (
                <div key={q.label} className="min-w-[130px] flex-shrink-0 sm:min-w-0 text-center rounded-2xl border border-border/60 p-4 transition-all hover:shadow-md hover:-translate-y-0.5">
                  <div className={cn('mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl', q.bg)}>
                    <q.icon className={cn('h-5 w-5', q.color)} />
                  </div>
                  <div className="text-xl sm:text-2xl font-bold font-display">{q.value}</div>
                  <div className="text-[10px] sm:text-[11px] text-muted-foreground font-medium mt-0.5">{q.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Department Overview */}
      <motion.div variants={item}>
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
                <Building2 className="h-4 w-4 text-primary" /> Department Overview
              </CardTitle>
              <button className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline">
                View All <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {departmentOverview.map((dept) => (
                <div key={dept.code} className="flex flex-col gap-2.5 rounded-xl border border-border/60 p-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold font-display text-[11px]">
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
                        <span className="font-semibold">{dept.attendance}%</span>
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
          <Card className="h-full border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
                  <Bell className="h-4 w-4 text-primary" /> Recent Notices
                </CardTitle>
                <Badge variant="secondary" className="text-[10px] h-5">4 New</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentNotices.map((notice, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-border/60 p-3 transition-colors hover:bg-muted/30">
                    <div className={cn(
                      'mt-1 h-2.5 w-2.5 shrink-0 rounded-full',
                      notice.priority === 'high' ? 'bg-destructive animate-pulse' : 'bg-muted-foreground/30'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{notice.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{notice.time}</p>
                    </div>
                    {notice.priority === 'high' && (
                      <Badge variant="destructive" className="text-[9px] shrink-0 h-5">Urgent</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
                  <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
                </CardTitle>
                <Badge variant="outline" className="text-[10px] h-5 text-accent border-accent/30">This Month</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {upcomingEvents.map((event, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-border/60 p-3 transition-colors hover:bg-muted/30">
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <span className="text-[9px] font-semibold leading-none uppercase">{event.date.split(' ')[0]}</span>
                      <span className="text-base font-bold leading-tight">{event.date.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{event.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{event.type}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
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

function GenericDashboard({ role, fullName }: { role: string; fullName: string }) {
  const cards = statCards[role] || statCards.student;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      <motion.div variants={item}>
        <h1 className="text-xl font-bold font-display sm:text-2xl md:text-3xl">{roleGreeting[role]}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-semibold text-foreground">{fullName || 'User'}</span>
        </p>
      </motion.div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => (
          <motion.div key={card.title} variants={item}>
            <Card className="relative overflow-hidden border-border/60 transition-all hover:shadow-lg hover:-translate-y-0.5">
              <div className={`absolute top-0 right-0 h-16 w-16 sm:h-20 sm:w-20 rounded-bl-[40px] sm:rounded-bl-[60px] bg-gradient-to-br ${card.color} opacity-10`} />
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 p-3 sm:p-4 sm:pb-1">
                <CardTitle className="text-[10px] sm:text-xs font-medium text-muted-foreground">{card.title}</CardTitle>
                <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md`}>
                  <card.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </div>
              </CardHeader>
              <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
                <div className="text-lg sm:text-2xl font-bold font-display">{card.value}</div>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5">{card.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
                <Bell className="h-4 w-4 text-primary" /> Recent Notices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/50 mb-3">
                  <Bell className="h-6 w-6 text-muted-foreground/40" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No notices yet</p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Check back later</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/50 mb-3">
                  <Calendar className="h-6 w-6 text-muted-foreground/40" />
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
