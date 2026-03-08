import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ClipboardList, Users, CheckCircle, XCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--accent))', 'hsl(var(--secondary))'];

export default function AttendancePage() {
  const [deptFilter, setDeptFilter] = useState('all');

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name, code').order('name'); return data || []; },
  });

  const { data: stats, isLoading } = useQuery({
    queryKey: ['attendance-stats', deptFilter],
    queryFn: async () => {
      let query = supabase.from('attendance').select('status, date, student_id, subject_id');
      const { data: records = [] } = await query;

      // If filtering by department, get student IDs in that department
      let filteredRecords = records || [];
      if (deptFilter !== 'all') {
        const { data: deptStudents } = await supabase.from('students').select('id').eq('department_id', deptFilter);
        const studentIds = new Set((deptStudents || []).map(s => s.id));
        filteredRecords = filteredRecords.filter(r => studentIds.has(r.student_id));
      }

      const total = filteredRecords.length;
      const present = filteredRecords.filter(r => r.status === 'present').length;
      const absent = filteredRecords.filter(r => r.status === 'absent').length;
      const late = filteredRecords.filter(r => r.status === 'late').length;
      const excused = filteredRecords.filter(r => r.status === 'excused').length;

      // Group by date for trend
      const byDate: Record<string, { present: number; absent: number; total: number }> = {};
      filteredRecords.forEach(r => {
        if (!byDate[r.date]) byDate[r.date] = { present: 0, absent: 0, total: 0 };
        byDate[r.date].total++;
        if (r.status === 'present' || r.status === 'late') byDate[r.date].present++;
        else byDate[r.date].absent++;
      });
      const trend = Object.entries(byDate)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-14)
        .map(([date, v]) => ({ date: new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' }), rate: v.total > 0 ? Math.round((v.present / v.total) * 100) : 0 }));

      const pieData = [
        { name: 'Present', value: present },
        { name: 'Absent', value: absent },
        { name: 'Late', value: late },
        { name: 'Excused', value: excused },
      ].filter(d => d.value > 0);

      return { total, present, absent, late, excused, avgRate: total > 0 ? Math.round(((present + late) / total) * 100) : 0, trend, pieData };
    },
  });

  const kpis = [
    { label: 'Total Records', value: stats?.total || 0, icon: ClipboardList, color: 'text-primary' },
    { label: 'Present', value: stats?.present || 0, icon: CheckCircle, color: 'text-emerald-500' },
    { label: 'Absent', value: stats?.absent || 0, icon: XCircle, color: 'text-destructive' },
    { label: 'Avg Rate', value: `${stats?.avgRate || 0}%`, icon: TrendingUp, color: 'text-primary' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" /> Attendance Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Institution-wide attendance monitoring</p>
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-[200px] rounded-xl"><SelectValue placeholder="All Departments" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </motion.div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k, i) => (
            <motion.div key={i} variants={item}>
              <Card className="glass-card rounded-2xl">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl bg-background', k.color)}>
                    <k.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold font-display">{k.value}</p>
                    <p className="text-[11px] text-muted-foreground font-medium">{k.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div variants={item} className="lg:col-span-3">
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-bold">Attendance Trend (Last 14 Days)</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              {stats?.trend?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.trend}><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} domain={[0, 100]} /><Tooltip /><Bar dataKey="rate" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} name="Attendance %" /></BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No attendance data yet</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-bold">Status Distribution</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              {stats?.pieData?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={stats.pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {stats.pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Legend /></PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
