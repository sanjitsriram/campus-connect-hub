import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users, BookOpen, GraduationCap, CreditCard, ClipboardList, Bell, Calendar,
  Building2, TrendingUp, Crown, Award, BarChart3, ArrowUpRight, ArrowDownRight,
  ChevronRight, Activity, Clock, FileText, Layers, UserPlus, UserCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

/* ─── Principal Stats ─── */
function usePrincipalStats() {
  return useQuery({
    queryKey: ['principal-stats'],
    queryFn: async () => {
      const [studentsRes, facultyRes, deptsRes, feesRes, attendanceRes, eventsRes, noticesRes] = await Promise.all([
        supabase.from('students').select('id', { count: 'exact', head: true }),
        supabase.from('faculty').select('id', { count: 'exact', head: true }),
        supabase.from('departments').select('id', { count: 'exact', head: true }),
        supabase.from('fees').select('amount, paid_amount, status'),
        supabase.from('attendance').select('status'),
        supabase.from('events').select('id, title, event_date, event_type, start_time, location').gte('event_date', new Date().toISOString().split('T')[0]).order('event_date', { ascending: true }).limit(5),
        supabase.from('notices').select('id, title, priority, created_at').eq('is_active', true).order('created_at', { ascending: false }).limit(5),
      ]);

      const totalFees = feesRes.data?.reduce((s, f) => s + Number(f.amount), 0) || 0;
      const paidFees = feesRes.data?.reduce((s, f) => s + Number(f.paid_amount || 0), 0) || 0;
      const feeRecovery = totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0;
      const totalAtt = attendanceRes.data?.length || 0;
      const presentAtt = attendanceRes.data?.filter(a => a.status === 'present' || a.status === 'late').length || 0;
      const avgAttendance = totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 0;

      return {
        totalStudents: studentsRes.count || 0,
        totalFaculty: facultyRes.count || 0,
        totalDepartments: deptsRes.count || 0,
        totalFeeCollection: paidFees,
        feeRecovery,
        avgAttendance,
        upcomingEvents: eventsRes.data || [],
        recentNotices: noticesRes.data || [],
      };
    },
    staleTime: 30000,
  });
}

function useDepartmentStats() {
  return useQuery({
    queryKey: ['department-stats'],
    queryFn: async () => {
      const { data: depts } = await supabase.from('departments').select('id, name, code');
      if (!depts) return [];
      const [studentsRes, facultyRes] = await Promise.all([
        supabase.from('students').select('id, department_id'),
        supabase.from('faculty').select('id, department_id'),
      ]);
      return depts.map(dept => ({
        ...dept,
        students: studentsRes.data?.filter(s => s.department_id === dept.id).length || 0,
        faculty: facultyRes.data?.filter(f => f.department_id === dept.id).length || 0,
      }));
    },
    staleTime: 30000,
  });
}

function formatCurrency(amount: number) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

function StatCard({ title, icon: Icon, value, accent, loading }: {
  title: string; icon: any; value: string; accent: string; loading?: boolean;
}) {
  return (
    <Card className="relative overflow-hidden border-border/50 hover:border-border transition-colors">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', accent)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {loading ? (
          <Skeleton className="h-8 w-20 mb-1" />
        ) : (
          <div className="text-2xl sm:text-[1.75rem] font-extrabold font-display tracking-tight">{value}</div>
        )}
        <div className="text-xs text-muted-foreground mt-0.5 font-medium">{title}</div>
      </CardContent>
    </Card>
  );
}

/* ─── HOD Stats ─── */
function useHodStats(userId: string | undefined) {
  return useQuery({
    queryKey: ['hod-stats', userId],
    queryFn: async () => {
      // Get HOD's department
      const { data: deptId } = await supabase.rpc('get_hod_department_id', { _user_id: userId! });
      if (!deptId) return null;

      const { data: dept } = await supabase.from('departments').select('*').eq('id', deptId).single();

      const [studentsRes, facultyRes, subjectsRes, attendanceRes, noticesRes] = await Promise.all([
        supabase.from('students').select('id, enrollment_number, semester, year, section, user_id').eq('department_id', deptId),
        supabase.from('faculty').select('id, employee_id, designation, user_id').eq('department_id', deptId),
        supabase.from('subjects').select('id, name, code, semester, credits').eq('department_id', deptId),
        supabase.from('attendance').select('status, student_id').in(
          'student_id',
          (await supabase.from('students').select('id').eq('department_id', deptId)).data?.map(s => s.id) || []
        ),
        supabase.from('notices').select('id, title, priority, created_at').eq('is_active', true).order('created_at', { ascending: false }).limit(5),
      ]);

      // Get profiles for students and faculty
      const allUserIds = [
        ...(studentsRes.data?.map(s => s.user_id) || []),
        ...(facultyRes.data?.map(f => f.user_id) || []),
      ];
      const { data: profiles } = allUserIds.length > 0
        ? await supabase.from('profiles').select('user_id, full_name').in('user_id', allUserIds)
        : { data: [] };

      const students = studentsRes.data?.map(s => ({
        ...s,
        full_name: profiles?.find(p => p.user_id === s.user_id)?.full_name || 'Unknown',
      })) || [];

      const faculty = facultyRes.data?.map(f => ({
        ...f,
        full_name: profiles?.find(p => p.user_id === f.user_id)?.full_name || 'Unknown',
      })) || [];

      const totalAtt = attendanceRes.data?.length || 0;
      const presentAtt = attendanceRes.data?.filter(a => a.status === 'present' || a.status === 'late').length || 0;
      const attendanceRate = totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 0;

      return {
        department: dept,
        deptId,
        students,
        faculty,
        subjects: subjectsRes.data || [],
        attendanceRate,
        totalAttendance: totalAtt,
        presentAttendance: presentAtt,
        recentNotices: noticesRes.data || [],
      };
    },
    enabled: !!userId,
    staleTime: 30000,
  });
}

/* ─── HOD Dashboard ─── */
function HodDashboard({ fullName }: { fullName: string }) {
  const { user } = useAuth();
  const { data: stats, isLoading } = useHodStats(user?.id);
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-16 w-72" />
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!stats) {
    return (
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={item}>
          <h1 className="text-xl font-extrabold font-display sm:text-2xl">HOD Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome, {fullName}</p>
        </motion.div>
        <Card className="border-border/50">
          <CardContent className="py-12 text-center">
            <Building2 className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No department assigned to you yet.</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Please contact the Principal to get assigned.</p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const semesterGroups = stats.students.reduce<Record<number, number>>((acc, s) => {
    acc[s.semester] = (acc[s.semester] || 0) + 1;
    return acc;
  }, {});

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          <Crown className="h-3.5 w-3.5 text-amber-500" />
          <span className="uppercase tracking-wider">Head of Department</span>
        </div>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">
          {greeting}, {fullName || 'HOD'}
        </h1>
        <p className="text-sm text-muted-foreground">
          Department of <span className="font-semibold text-foreground">{stats.department?.name}</span>
          <Badge variant="secondary" className="ml-2 font-mono text-[10px]">{stats.department?.code}</Badge>
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={item} className="flex gap-2 overflow-x-auto pb-1">
        {[
          { icon: UserPlus, label: 'Add Faculty', path: '/dashboard/faculty' },
          { icon: Users, label: 'Students', path: '/dashboard/students' },
          { icon: BookOpen, label: 'Subjects', path: '/dashboard/subjects' },
          { icon: ClipboardList, label: 'Attendance', path: '/dashboard/attendance' },
        ].map(action => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="flex items-center gap-2 shrink-0 rounded-lg border bg-card px-4 py-2.5 text-xs font-semibold hover:bg-muted/50 transition-colors"
          >
            <action.icon className="h-3.5 w-3.5 text-primary" />
            {action.label}
          </button>
        ))}
      </motion.div>

      {/* KPI Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <motion.div variants={item}>
          <StatCard title="Students" icon={Users} value={String(stats.students.length)} accent="text-primary bg-primary/8" />
        </motion.div>
        <motion.div variants={item}>
          <StatCard title="Faculty" icon={GraduationCap} value={String(stats.faculty.length)} accent="text-accent bg-accent/8" />
        </motion.div>
        <motion.div variants={item}>
          <StatCard title="Subjects" icon={BookOpen} value={String(stats.subjects.length)} accent="text-secondary bg-secondary/8" />
        </motion.div>
        <motion.div variants={item}>
          <StatCard title="Attendance Rate" icon={ClipboardList} value={stats.attendanceRate ? `${stats.attendanceRate}%` : '—'} accent="text-destructive bg-destructive/8" />
        </motion.div>
      </div>

      {/* Faculty List + Semester Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <UserCheck className="h-4 w-4 text-primary" /> Faculty Members
              </CardTitle>
              <button onClick={() => navigate('/dashboard/faculty')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
                Manage <ChevronRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {stats.faculty.length > 0 ? (
                <div className="space-y-2">
                  {stats.faculty.slice(0, 5).map(f => (
                    <div key={f.id} className="flex items-center justify-between rounded-lg p-2.5 hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="text-sm font-medium">{f.full_name}</p>
                        <p className="text-[10px] text-muted-foreground">{f.designation}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{f.employee_id}</Badge>
                    </div>
                  ))}
                  {stats.faculty.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">+{stats.faculty.length - 5} more</p>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <GraduationCap className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No faculty added yet</p>
                  <Button variant="outline" size="sm" className="mt-2 gap-1.5" onClick={() => navigate('/dashboard/faculty')}>
                    <UserPlus className="h-3 w-3" /> Add Faculty
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Users className="h-4 w-4 text-accent" /> Students by Semester
              </CardTitle>
              <button onClick={() => navigate('/dashboard/students')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
                View All <ChevronRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {Object.keys(semesterGroups).length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(semesterGroups).sort(([a], [b]) => Number(a) - Number(b)).map(([sem, count]) => (
                    <div key={sem} className="rounded-lg border border-border/50 p-3 text-center hover:bg-muted/30 transition-colors">
                      <p className="text-xl font-bold">{count}</p>
                      <p className="text-xs text-muted-foreground">Semester {sem}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Users className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No students enrolled</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Notices */}
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <Bell className="h-4 w-4 text-primary" /> Recent Notices
            </CardTitle>
            <button onClick={() => navigate('/dashboard/notices')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
              All <ChevronRight className="h-3 w-3" />
            </button>
          </CardHeader>
          <CardContent>
            {stats.recentNotices.length > 0 ? (
              <div className="space-y-1.5">
                {stats.recentNotices.map((notice: any) => (
                  <div key={notice.id} className="flex items-start gap-3 rounded-lg p-2.5 hover:bg-muted/30 transition-colors">
                    <div className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      notice.priority === 'high' ? 'bg-destructive' : 'bg-border'
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{notice.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {new Date(notice.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center">
                <Bell className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No notices yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

/* ─── Principal Dashboard ─── */
function PrincipalDashboard({ fullName }: { fullName: string }) {
  const { data: stats, isLoading } = usePrincipalStats();
  const { data: deptStats, isLoading: deptLoading } = useDepartmentStats();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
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

      <motion.div variants={item} className="flex gap-2 overflow-x-auto pb-1">
        {[
          { icon: Building2, label: 'Departments', color: 'text-primary', path: '/dashboard/departments' },
          { icon: Users, label: 'Students', color: 'text-accent', path: '/dashboard/students' },
          { icon: GraduationCap, label: 'Faculty', color: 'text-secondary', path: '/dashboard/faculty' },
          { icon: BarChart3, label: 'Analytics', color: 'text-destructive', path: '/dashboard/analytics' },
        ].map(action => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="flex items-center gap-2 shrink-0 rounded-lg border bg-card px-4 py-2.5 text-xs font-semibold hover:bg-muted/50 transition-colors"
          >
            <action.icon className={cn('h-3.5 w-3.5', action.color)} />
            {action.label}
          </button>
        ))}
      </motion.div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { title: 'Total Students', icon: Users, value: stats?.totalStudents?.toLocaleString() || '0', accent: 'text-primary bg-primary/8' },
          { title: 'Total Faculty', icon: GraduationCap, value: stats?.totalFaculty?.toLocaleString() || '0', accent: 'text-accent bg-accent/8' },
          { title: 'Departments', icon: Building2, value: stats?.totalDepartments?.toLocaleString() || '0', accent: 'text-secondary bg-secondary/8' },
          { title: 'Fee Collection', icon: CreditCard, value: formatCurrency(stats?.totalFeeCollection || 0), accent: 'text-destructive bg-destructive/8' },
        ].map((stat) => (
          <motion.div key={stat.title} variants={item}>
            <StatCard {...stat} loading={isLoading} />
          </motion.div>
        ))}
      </div>

      <motion.div variants={item}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Avg Attendance', value: isLoading ? '—' : `${stats?.avgAttendance}%`, icon: ClipboardList, color: 'text-primary bg-primary/8' },
            { label: 'Fee Recovery', value: isLoading ? '—' : `${stats?.feeRecovery}%`, icon: CreditCard, color: 'text-accent bg-accent/8' },
            { label: 'Upcoming Events', value: isLoading ? '—' : `${stats?.upcomingEvents.length}`, icon: Calendar, color: 'text-secondary bg-secondary/8' },
            { label: 'Active Notices', value: isLoading ? '—' : `${stats?.recentNotices.length}`, icon: Bell, color: 'text-destructive bg-destructive/8' },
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

      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <Building2 className="h-4 w-4 text-primary" /> Departments
            </CardTitle>
            <button onClick={() => navigate('/dashboard/departments')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
              View All <ChevronRight className="h-3 w-3" />
            </button>
          </CardHeader>
          <CardContent>
            {deptLoading ? (
              <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : deptStats && deptStats.length > 0 ? (
              <div className="space-y-2">
                {deptStats.map((dept) => (
                  <div key={dept.id} onClick={() => navigate(`/dashboard/departments/${dept.id}`)} className="flex flex-col gap-2 rounded-lg border border-border/50 p-3 transition-colors hover:bg-muted/20 cursor-pointer sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary font-bold font-display text-[11px]">
                        {dept.code}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{dept.name}</p>
                        <p className="text-[11px] text-muted-foreground">{dept.students} students · {dept.faculty} faculty</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/30 hidden sm:block" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted/50 mb-3">
                  <Building2 className="h-6 w-6 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No departments yet</p>
                <button onClick={() => navigate('/dashboard/departments')} className="text-xs text-primary font-semibold mt-2 hover:underline">
                  Add Department →
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Bell className="h-4 w-4 text-primary" /> Recent Notices
              </CardTitle>
              <button onClick={() => navigate('/dashboard/notices')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
                All <ChevronRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : stats?.recentNotices && stats.recentNotices.length > 0 ? (
                <div className="space-y-1.5">
                  {stats.recentNotices.map((notice: any) => (
                    <div key={notice.id} className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/30 cursor-pointer">
                      <div className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        notice.priority === 'high' ? 'bg-destructive' : 'bg-border'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{notice.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(notice.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Bell className="h-8 w-8 text-muted-foreground/20 mb-2" />
                  <p className="text-sm text-muted-foreground">No notices yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full border-border/50">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
                <Calendar className="h-4 w-4 text-accent" /> Upcoming Events
              </CardTitle>
              <button onClick={() => navigate('/dashboard/events')} className="text-xs text-primary font-semibold flex items-center gap-0.5 hover:underline">
                All <ChevronRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : stats?.upcomingEvents && stats.upcomingEvents.length > 0 ? (
                <div className="space-y-1.5">
                  {stats.upcomingEvents.map((event: any) => {
                    const d = new Date(event.event_date);
                    const month = d.toLocaleString('en', { month: 'short' });
                    const day = d.getDate();
                    return (
                      <div key={event.id} className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/30 cursor-pointer">
                        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-accent/8 text-accent">
                          <span className="text-[8px] font-bold leading-none uppercase">{month}</span>
                          <span className="text-sm font-extrabold leading-tight">{day}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{event.title}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{event.event_type || 'Event'} {event.location ? `· ${event.location}` : ''}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Calendar className="h-8 w-8 text-muted-foreground/20 mb-2" />
                  <p className="text-sm text-muted-foreground">No upcoming events</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ─── Generic role dashboards ─── */
const roleGreeting: Record<string, string> = {
  principal: 'Principal Dashboard',
  admin: 'Admin Dashboard',
  hod: 'HOD Dashboard',
  professor: 'Faculty Dashboard',
  student: 'Student Dashboard',
  parent: 'Parent Dashboard',
};

function GenericDashboard({ role, fullName }: { role: string; fullName: string }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">{roleGreeting[role]}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, <span className="font-semibold text-foreground">{fullName || 'User'}</span>
        </p>
      </motion.div>
      <motion.div variants={item}>
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/20 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">Dashboard modules coming soon</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Your personalized view will appear here</p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default function DashboardHome() {
  const { role, profile } = useAuth();
  const fullName = profile?.full_name || '';

  if (role === 'principal') return <PrincipalDashboard fullName={fullName} />;
  if (role === 'hod') return <HodDashboard fullName={fullName} />;

  return <GenericDashboard role={role || 'student'} fullName={fullName} />;
}
