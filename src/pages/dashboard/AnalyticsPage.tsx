import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  BarChart3, Users, GraduationCap, CreditCard, ClipboardList, TrendingUp,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(var(--secondary))',
  'hsl(var(--destructive))',
  '#8b5cf6',
  '#f59e0b',
  '#06b6d4',
  '#ec4899',
];

function useAnalytics() {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const [deptRes, studRes, facRes, feesRes, attRes] = await Promise.all([
        supabase.from('departments').select('id, name, code'),
        supabase.from('students').select('id, department_id, year, semester'),
        supabase.from('faculty').select('id, department_id'),
        supabase.from('fees').select('student_id, amount, paid_amount, status'),
        supabase.from('attendance').select('student_id, status'),
      ]);

      const departments = deptRes.data || [];
      const students = studRes.data || [];
      const faculty = facRes.data || [];
      const fees = feesRes.data || [];
      const attendance = attRes.data || [];

      // Department-wise student & faculty counts
      const deptStudentFaculty = departments.map(d => ({
        name: d.code,
        fullName: d.name,
        students: students.filter(s => s.department_id === d.id).length,
        faculty: faculty.filter(f => f.department_id === d.id).length,
      }));

      // Year-wise student distribution
      const yearDist = [1, 2, 3, 4].map(y => ({
        name: `Year ${y}`,
        count: students.filter(s => s.year === y).length,
      }));

      // Fee status distribution
      const feeStatusMap: Record<string, number> = {};
      fees.forEach(f => {
        feeStatusMap[f.status] = (feeStatusMap[f.status] || 0) + 1;
      });
      const feeStatus = Object.entries(feeStatusMap).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }));

      // Attendance distribution
      const attMap: Record<string, number> = {};
      attendance.forEach(a => {
        attMap[a.status] = (attMap[a.status] || 0) + 1;
      });
      const attDist = Object.entries(attMap).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }));

      // Fee collection summary
      const totalFees = fees.reduce((s, f) => s + Number(f.amount), 0);
      const paidFees = fees.reduce((s, f) => s + Number(f.paid_amount || 0), 0);
      const pendingFees = totalFees - paidFees;

      return {
        deptStudentFaculty,
        yearDist,
        feeStatus,
        attDist,
        totalStudents: students.length,
        totalFaculty: faculty.length,
        totalFees,
        paidFees,
        pendingFees,
        feeRecovery: totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0,
      };
    },
    staleTime: 30000,
  });
}

function formatCurrency(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

function MetricCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-muted/30 transition-colors">
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', accent)}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-lg font-bold font-display leading-tight">{value}</div>
        <div className="text-[11px] text-muted-foreground font-medium">{label}</div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { data, isLoading } = useAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-extrabold font-display sm:text-2xl">Analytics & Reports</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Institution-wide performance insights</p>
        </div>
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">Analytics & Reports</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Institution-wide performance insights</p>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <MetricCard icon={Users} label="Total Students" value={String(data?.totalStudents || 0)} accent="text-primary bg-primary/8" />
        <MetricCard icon={GraduationCap} label="Total Faculty" value={String(data?.totalFaculty || 0)} accent="text-accent bg-accent/8" />
        <MetricCard icon={CreditCard} label="Fee Recovery" value={`${data?.feeRecovery || 0}%`} accent="text-secondary bg-secondary/8" />
        <MetricCard icon={TrendingUp} label="Collected" value={formatCurrency(data?.paidFees || 0)} accent="text-destructive bg-destructive/8" />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Dept-wise Students & Faculty */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <BarChart3 className="h-4 w-4 text-primary" /> Students & Faculty by Department
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.deptStudentFaculty && data.deptStudentFaculty.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.deptStudentFaculty} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: '12px' }}
                  />
                  <Bar dataKey="students" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Students" />
                  <Bar dataKey="faculty" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Faculty" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-sm text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>

        {/* Year-wise Distribution */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <Users className="h-4 w-4 text-accent" /> Students by Year
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.yearDist && data.yearDist.some(y => y.count > 0) ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.yearDist} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Students" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-sm text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>

        {/* Fee Status Pie */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <CreditCard className="h-4 w-4 text-secondary" /> Fee Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.feeStatus && data.feeStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={data.feeStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {data.feeStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: '12px' }} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-sm text-muted-foreground">No fee data available</div>
            )}
          </CardContent>
        </Card>

        {/* Attendance Pie */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-bold font-display">
              <ClipboardList className="h-4 w-4 text-destructive" /> Attendance Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.attDist && data.attDist.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={data.attDist} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {data.attDist.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', fontSize: '12px' }} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-60 text-sm text-muted-foreground">No attendance data available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
