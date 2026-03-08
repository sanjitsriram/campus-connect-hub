import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { FileText, Award, TrendingUp, BarChart3, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--secondary))', '#10b981', '#f59e0b', '#ef4444'];

export default function GradesPage() {
  const [typeFilter, setTypeFilter] = useState('all');

  const { data: stats, isLoading } = useQuery({
    queryKey: ['grades-stats', typeFilter],
    queryFn: async () => {
      let query = supabase.from('grades').select('obtained_marks, max_marks, grade_type, student_id, subject_id');
      if (typeFilter !== 'all') query = query.eq('grade_type', typeFilter as any);
      const { data: grades = [] } = await query;

      const total = grades?.length || 0;
      const avgPercentage = total > 0 ? Math.round(grades!.reduce((s, g) => s + (Number(g.obtained_marks) / Number(g.max_marks)) * 100, 0) / total) : 0;
      const uniqueStudents = new Set(grades?.map(g => g.student_id)).size;

      // Grade distribution
      const ranges = [
        { name: '90-100%', min: 90, max: 101 },
        { name: '80-89%', min: 80, max: 90 },
        { name: '70-79%', min: 70, max: 80 },
        { name: '60-69%', min: 60, max: 70 },
        { name: '50-59%', min: 50, max: 60 },
        { name: 'Below 50%', min: 0, max: 50 },
      ];
      const distribution = ranges.map(r => ({
        name: r.name,
        count: grades!.filter(g => {
          const pct = (Number(g.obtained_marks) / Number(g.max_marks)) * 100;
          return pct >= r.min && pct < r.max;
        }).length,
      }));

      // By type
      const typeMap: Record<string, number[]> = {};
      grades?.forEach(g => {
        if (!typeMap[g.grade_type]) typeMap[g.grade_type] = [];
        typeMap[g.grade_type].push((Number(g.obtained_marks) / Number(g.max_marks)) * 100);
      });
      const byType = Object.entries(typeMap).map(([type, vals]) => ({
        name: type.charAt(0).toUpperCase() + type.slice(1),
        avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
        count: vals.length,
      }));

      return { total, avgPercentage, uniqueStudents, distribution, byType };
    },
  });

  const kpis = [
    { label: 'Total Grades', value: stats?.total || 0, icon: FileText, color: 'text-primary' },
    { label: 'Avg Score', value: `${stats?.avgPercentage || 0}%`, icon: TrendingUp, color: 'text-emerald-500' },
    { label: 'Students Graded', value: stats?.uniqueStudents || 0, icon: Users, color: 'text-accent' },
    { label: 'Pass Rate', value: stats?.total ? `${Math.round((stats.distribution.slice(0, 5).reduce((s, d) => s + d.count, 0) / stats.total) * 100)}%` : '0%', icon: Award, color: 'text-secondary' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" /> Grades & Results
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Performance analytics across all examinations</p>
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px] rounded-xl"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {['internal', 'assignment', 'midterm', 'final', 'project', 'lab'].map(t => (
              <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
            ))}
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

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={item}>
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-bold">Grade Distribution</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              {stats?.distribution?.some(d => d.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.distribution} layout="vertical"><XAxis type="number" tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} /><Tooltip /><Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} name="Students" /></BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No grade data yet</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-bold">Average by Exam Type</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              {stats?.byType?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byType}><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} domain={[0, 100]} /><Tooltip /><Bar dataKey="avg" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} name="Avg %" /></BarChart>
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
