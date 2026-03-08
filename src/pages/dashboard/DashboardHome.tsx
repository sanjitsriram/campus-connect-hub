import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar, Building2, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const roleGreeting: Record<string, string> = {
  admin: 'Admin Dashboard',
  hod: 'HOD Dashboard',
  professor: 'Faculty Dashboard',
  student: 'Student Dashboard',
  parent: 'Parent Dashboard',
};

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

export default function DashboardHome() {
  const { role, profile } = useAuth();
  const greeting = roleGreeting[role || 'student'];
  const cards = statCards[role || 'student'];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold font-display md:text-3xl">{greeting}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-medium text-foreground">{profile?.full_name || 'User'}</span>
        </p>
      </motion.div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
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
                <p className="text-xs text-muted-foreground/60">Notices will appear here when posted</p>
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
                <p className="text-xs text-muted-foreground/60">Events will appear here when created</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
