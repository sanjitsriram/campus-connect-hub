import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar, Building2 } from 'lucide-react';

const roleGreeting: Record<string, string> = {
  admin: 'Admin Dashboard',
  hod: 'HOD Dashboard',
  professor: 'Faculty Dashboard',
  student: 'Student Dashboard',
  parent: 'Parent Dashboard',
};

const statCards: Record<string, { title: string; icon: any; value: string; desc: string }[]> = {
  admin: [
    { title: 'Departments', icon: Building2, value: '—', desc: 'Active departments' },
    { title: 'Students', icon: Users, value: '—', desc: 'Total enrolled' },
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'Total faculty' },
    { title: 'Fee Collection', icon: CreditCard, value: '—', desc: 'This semester' },
  ],
  hod: [
    { title: 'Faculty', icon: GraduationCap, value: '—', desc: 'In your department' },
    { title: 'Students', icon: Users, value: '—', desc: 'In your department' },
    { title: 'Subjects', icon: BookOpen, value: '—', desc: 'This semester' },
    { title: 'Pending', icon: ClipboardList, value: '—', desc: 'Approvals' },
  ],
  professor: [
    { title: 'Classes Today', icon: BookOpen, value: '—', desc: 'Scheduled' },
    { title: 'Attendance', icon: ClipboardList, value: '—', desc: 'Pending marking' },
    { title: 'Grades', icon: GraduationCap, value: '—', desc: 'Pending upload' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread' },
  ],
  student: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: 'Overall' },
    { title: 'GPA', icon: GraduationCap, value: '—', desc: 'Current semester' },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending' },
    { title: 'Events', icon: Calendar, value: '—', desc: 'Upcoming' },
  ],
  parent: [
    { title: 'Attendance', icon: ClipboardList, value: '—%', desc: "Child's overall" },
    { title: 'GPA', icon: GraduationCap, value: '—', desc: "Child's current" },
    { title: 'Fees Due', icon: CreditCard, value: '—', desc: 'Pending' },
    { title: 'Notices', icon: Bell, value: '—', desc: 'Unread' },
  ],
};

export default function DashboardHome() {
  const { role, profile } = useAuth();
  const greeting = roleGreeting[role || 'student'];
  const cards = statCards[role || 'student'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          {greeting}
        </h1>
        <p className="text-muted-foreground">
          Welcome back, {profile?.full_name || 'User'}!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent notices placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" /> Recent Notices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No notices yet. Notices will appear here when posted.</p>
        </CardContent>
      </Card>
    </div>
  );
}
