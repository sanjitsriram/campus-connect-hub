import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar,
  Building2, TrendingUp, Crown, Award, BarChart3, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { motion } from 'framer-motion';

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
  { title: 'Departments', icon: Building2, value: '8', change: '0', up: true, color: 'from-secondary to-secondary/60' },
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
  { title: 'Annual Day Celebrations - March 2026', priority: 'high', time: '2 hours ago' },
  { title: 'Mid-Semester Exam Schedule Released', priority: 'normal', time: '5 hours ago' },
  { title: 'Faculty Meeting - All HODs Required', priority: 'high', time: '1 day ago' },
  { title: 'New Lab Equipment Procurement Update', priority: 'normal', time: '2 days ago' },
];

const upcomingEvents = [
  { title: 'Tech Fest 2026', date: 'Mar 15', type: 'College Event' },
  { title: 'Board of Studies Meeting', date: 'Mar 18', type: 'Meeting' },
  { title: 'Campus Recruitment - TCS', date: 'Mar 22', type: 'Placement' },
  { title: 'Annual Sports Day', date: 'Mar 28', type: 'Sports' },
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

function PrincipalDashboard({ fullName }: { fullName: string }) {
  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-accent p-6 text-primary-foreground md:p-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.1),transparent)]" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Crown className="h-5 w-5 text-secondary" />
              <span className="text-sm font-medium opacity-80">Principal's Office</span>
            </div>
            <h1 className="text-2xl font-bold font-display md:text-3xl">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {fullName || 'Principal'}
            </h1>
            <p className="mt-1 text-sm opacity-75">Here's your college overview for today</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-2">
            <Award className="h-5 w-5" />
            <div>
              <div className="text-xs opacity-70">Academic Year</div>
              <div className="text-sm font-semibold">2025-2026</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {principalStats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="relative overflow-hidden card-hover">
              <div className={`absolute top-0 right-0 h-20 w-20 rounded-bl-[60px] bg-gradient-to-br ${stat.color} opacity-10`} />
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground">{stat.title}</CardTitle>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${stat.color} text-white`}>
                  <stat.icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-display">{stat.value}</div>
                <div className="mt-0.5 flex items-center gap-1 text-[11px]">
                  {stat.up ? (
                    <ArrowUpRight className="h-3 w-3 text-accent" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-destructive" />
                  )}
                  <span className={stat.up ? 'text-accent' : 'text-destructive'}>{stat.change}</span>
                  <span className="text-muted-foreground">vs last year</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Department Overview */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-display">
              <Building2 className="h-4 w-4 text-primary" /> Department Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {departmentOverview.map((dept) => (
                <div key={dept.code} className="flex flex-col gap-2 rounded-lg border p-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold font-display text-xs">
                      {dept.code}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{dept.name}</p>
                      <p className="text-xs text-muted-foreground">{dept.students} students · {dept.faculty} faculty</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:min-w-[200px]">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Attendance</span>
                        <span className="font-medium">{dept.attendance}%</span>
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
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Bell className="h-4 w-4 text-primary" /> Recent Notices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentNotices.map((notice, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/30">
                    <div className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${notice.priority === 'high' ? 'bg-destructive' : 'bg-muted-foreground/30'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{notice.title}</p>
                      <p className="text-[11px] text-muted-foreground">{notice.time}</p>
                    </div>
                    {notice.priority === 'high' && (
                      <Badge variant="destructive" className="text-[10px] shrink-0">Urgent</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingEvents.map((event, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/30">
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-accent/10 text-accent">
                      <span className="text-[10px] font-medium leading-none">{event.date.split(' ')[0]}</span>
                      <span className="text-sm font-bold leading-tight">{event.date.split(' ')[1]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{event.title}</p>
                      <p className="text-[11px] text-muted-foreground">{event.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-display">
              <BarChart3 className="h-4 w-4 text-secondary" /> Quick Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              {[
                { label: 'Avg. Attendance', value: '83%', icon: ClipboardList, color: 'text-primary' },
                { label: 'Pass Rate', value: '91%', icon: Award, color: 'text-accent' },
                { label: 'Fee Collection', value: '76%', icon: CreditCard, color: 'text-secondary' },
                { label: 'Active Events', value: '4', icon: Calendar, color: 'text-destructive' },
              ].map((item) => (
                <div key={item.label} className="text-center rounded-xl border p-4">
                  <item.icon className={`mx-auto h-5 w-5 ${item.color} mb-2`} />
                  <div className="text-xl font-bold font-display">{item.value}</div>
                  <div className="text-[11px] text-muted-foreground">{item.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function GenericDashboard({ role, fullName }: { role: string; fullName: string }) {
  const cards = statCards[role] || statCards.student;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold font-display md:text-3xl">{roleGreeting[role]}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-medium text-foreground">{fullName || 'User'}</span>
        </p>
      </motion.div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => (
          <motion.div key={card.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="relative overflow-hidden card-hover border">
              <div className={`absolute top-0 right-0 h-20 w-20 rounded-bl-[60px] bg-gradient-to-br ${card.color} opacity-10`} />
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground">{card.title}</CardTitle>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${card.color} text-white`}>
                  <card.icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-display">{card.value}</div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{card.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Bell className="h-4 w-4 text-primary" /> Recent Notices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Bell className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No notices yet</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Calendar className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No upcoming events</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { role, profile } = useAuth();

  if (role === 'principal') {
    return <PrincipalDashboard fullName={profile?.full_name || ''} />;
  }

  return <GenericDashboard role={role || 'student'} fullName={profile?.full_name || ''} />;
}
