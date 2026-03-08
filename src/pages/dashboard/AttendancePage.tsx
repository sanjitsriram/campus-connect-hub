import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ClipboardList, Users, CheckCircle, XCircle, TrendingUp, Calendar, Save, Search,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--accent))', 'hsl(var(--secondary))'];

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

function useHodDeptId(role: string | null, userId: string | undefined) {
  return useQuery({
    queryKey: ['hod-dept', userId],
    queryFn: async () => {
      if (role === 'hod') {
        const { data } = await supabase.rpc('get_hod_department_id', { _user_id: userId! });
        return data as string | null;
      }
      if (role === 'professor') {
        const { data } = await supabase.rpc('get_faculty_department_id', { _user_id: userId! });
        return data as string | null;
      }
      return null;
    },
    enabled: (role === 'hod' || role === 'professor') && !!userId,
  });
}

export default function AttendancePage() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const { data: myDeptId } = useHodDeptId(role, user?.id);
  const [deptFilter, setDeptFilter] = useState('all');
  const [tab, setTab] = useState('overview');

  // Mark attendance state
  const [markDate, setMarkDate] = useState(new Date().toISOString().split('T')[0]);
  const [markSubject, setMarkSubject] = useState('');
  const [markSearch, setMarkSearch] = useState('');
  const [studentStatuses, setStudentStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [submitting, setSubmitting] = useState(false);

  const isScoped = role === 'hod' || role === 'professor';
  const effectiveDeptId = isScoped ? myDeptId : (deptFilter !== 'all' ? deptFilter : null);

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name, code').order('name'); return data || []; },
  });

  // Subjects for marking (scoped to department)
  const { data: subjects = [] } = useQuery({
    queryKey: ['dept-subjects', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('subjects').select('id, name, code, semester');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q.order('semester').order('name');
      return data || [];
    },
    enabled: tab === 'mark',
  });

  // Faculty ID for current user
  const { data: myFacultyId } = useQuery({
    queryKey: ['my-faculty-id', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('faculty').select('id').eq('user_id', user!.id).single();
      return data?.id || null;
    },
    enabled: !!user && (role === 'hod' || role === 'professor'),
  });

  // Students for marking
  const selectedSubject = subjects.find((s: any) => s.id === markSubject);
  const { data: studentsForMark = [] } = useQuery({
    queryKey: ['students-for-mark', effectiveDeptId, selectedSubject?.semester],
    queryFn: async () => {
      let q = supabase.from('students').select('id, enrollment_number, semester, section, user_id');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      if (selectedSubject) q = q.eq('semester', selectedSubject.semester);
      const { data } = await q.order('enrollment_number');
      if (!data?.length) return [];
      const uids = data.map(s => s.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', uids);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(s => ({ ...s, full_name: nameMap[s.user_id] || 'Unknown' }));
    },
    enabled: !!markSubject && tab === 'mark',
  });

  // Existing records for the selected date + subject
  const { data: existingRecords = [] } = useQuery({
    queryKey: ['existing-attendance', markDate, markSubject],
    queryFn: async () => {
      const { data } = await supabase.from('attendance')
        .select('student_id, status')
        .eq('date', markDate)
        .eq('subject_id', markSubject);
      return data || [];
    },
    enabled: !!markSubject && !!markDate && tab === 'mark',
  });

  // Prefill statuses from existing records
  useMemo(() => {
    if (existingRecords.length > 0) {
      const map: Record<string, AttendanceStatus> = {};
      existingRecords.forEach(r => { map[r.student_id] = r.status as AttendanceStatus; });
      setStudentStatuses(map);
    } else if (studentsForMark.length > 0 && existingRecords.length === 0) {
      const map: Record<string, AttendanceStatus> = {};
      studentsForMark.forEach((s: any) => { map[s.id] = 'present'; });
      setStudentStatuses(map);
    }
  }, [existingRecords, studentsForMark]);

  // Overview stats
  const { data: stats, isLoading } = useQuery({
    queryKey: ['attendance-stats', effectiveDeptId],
    queryFn: async () => {
      const { data: records = [] } = await supabase.from('attendance').select('status, date, student_id, subject_id');
      let filteredRecords = records || [];
      if (effectiveDeptId) {
        const { data: deptStudents } = await supabase.from('students').select('id').eq('department_id', effectiveDeptId);
        const studentIds = new Set((deptStudents || []).map(s => s.id));
        filteredRecords = filteredRecords.filter(r => studentIds.has(r.student_id));
      }
      const total = filteredRecords.length;
      const present = filteredRecords.filter(r => r.status === 'present').length;
      const absent = filteredRecords.filter(r => r.status === 'absent').length;
      const late = filteredRecords.filter(r => r.status === 'late').length;
      const excused = filteredRecords.filter(r => r.status === 'excused').length;
      const byDate: Record<string, { present: number; total: number }> = {};
      filteredRecords.forEach(r => {
        if (!byDate[r.date]) byDate[r.date] = { present: 0, total: 0 };
        byDate[r.date].total++;
        if (r.status === 'present' || r.status === 'late') byDate[r.date].present++;
      });
      const trend = Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).slice(-14)
        .map(([date, v]) => ({ date: new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' }), rate: v.total > 0 ? Math.round((v.present / v.total) * 100) : 0 }));
      const pieData = [
        { name: 'Present', value: present }, { name: 'Absent', value: absent },
        { name: 'Late', value: late }, { name: 'Excused', value: excused },
      ].filter(d => d.value > 0);
      return { total, present, absent, late, excused, avgRate: total > 0 ? Math.round(((present + late) / total) * 100) : 0, trend, pieData };
    },
  });

  async function handleSaveAttendance() {
    if (!markSubject || !markDate || !myFacultyId) {
      toast.error('Please select a subject and date');
      return;
    }
    setSubmitting(true);
    try {
      // Delete existing records for this date+subject, then insert new ones
      const studentIds = Object.keys(studentStatuses);
      if (existingRecords.length > 0) {
        await supabase.from('attendance').delete()
          .eq('date', markDate).eq('subject_id', markSubject)
          .in('student_id', studentIds);
      }
      const rows = studentIds.map(sid => ({
        student_id: sid,
        subject_id: markSubject,
        faculty_id: myFacultyId,
        date: markDate,
        status: studentStatuses[sid] as any,
      }));
      const { error } = await supabase.from('attendance').insert(rows);
      if (error) throw error;
      toast.success(`Attendance saved for ${rows.length} students`);
      qc.invalidateQueries({ queryKey: ['attendance-stats'] });
      qc.invalidateQueries({ queryKey: ['existing-attendance'] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to save attendance');
    }
    setSubmitting(false);
  }

  function toggleStatus(studentId: string) {
    setStudentStatuses(prev => {
      const cycle: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];
      const cur = prev[studentId] || 'present';
      const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
      return { ...prev, [studentId]: next };
    });
  }

  function markAllAs(status: AttendanceStatus) {
    const map: Record<string, AttendanceStatus> = {};
    studentsForMark.forEach((s: any) => { map[s.id] = status; });
    setStudentStatuses(map);
  }

  const filteredStudentsForMark = studentsForMark.filter((s: any) =>
    s.full_name.toLowerCase().includes(markSearch.toLowerCase()) ||
    s.enrollment_number.toLowerCase().includes(markSearch.toLowerCase())
  );

  const canMark = role === 'hod' || role === 'professor';
  const kpis = [
    { label: 'Total Records', value: stats?.total || 0, icon: ClipboardList, color: 'text-primary' },
    { label: 'Present', value: stats?.present || 0, icon: CheckCircle, color: 'text-emerald-500' },
    { label: 'Absent', value: stats?.absent || 0, icon: XCircle, color: 'text-destructive' },
    { label: 'Avg Rate', value: `${stats?.avgRate || 0}%`, icon: TrendingUp, color: 'text-primary' },
  ];

  const statusBadge = (status: AttendanceStatus) => {
    const map: Record<string, string> = {
      present: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
      absent: 'bg-destructive/10 text-destructive border-destructive/20',
      late: 'bg-amber-500/10 text-amber-600 border-amber-200',
      excused: 'bg-blue-500/10 text-blue-600 border-blue-200',
    };
    return map[status] || '';
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" /> Attendance
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isScoped ? 'Department attendance monitoring & marking' : 'Institution-wide attendance monitoring'}
          </p>
        </div>
        {!isScoped && (
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[200px] rounded-xl"><SelectValue placeholder="All Departments" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </motion.div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Overview & Analytics</TabsTrigger>
          {canMark && <TabsTrigger value="mark" className="rounded-lg">Mark Attendance</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-4">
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
                  ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No attendance data yet</div>}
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
                  ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No data</div>}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {canMark && (
          <TabsContent value="mark" className="space-y-5 mt-4">
            <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input type="date" value={markDate} onChange={e => setMarkDate(e.target.value)} className="w-[160px] rounded-xl" />
              </div>
              <Select value={markSubject} onValueChange={setMarkSubject}>
                <SelectTrigger className="w-full sm:w-[280px] rounded-xl"><SelectValue placeholder="Select Subject" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.code} - {s.name} (Sem {s.semester})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {markSubject && studentsForMark.length > 0 && (
                <div className="flex gap-2 ml-auto">
                  <Button variant="outline" size="sm" className="rounded-lg text-xs" onClick={() => markAllAs('present')}>All Present</Button>
                  <Button variant="outline" size="sm" className="rounded-lg text-xs" onClick={() => markAllAs('absent')}>All Absent</Button>
                </div>
              )}
            </motion.div>

            {markSubject && (
              <>
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search students..." value={markSearch} onChange={e => setMarkSearch(e.target.value)} className="pl-9 rounded-xl" />
                </div>

                {filteredStudentsForMark.length === 0 ? (
                  <Card className="glass-card rounded-2xl">
                    <CardContent className="py-12 text-center">
                      <Users className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No students found for this subject</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{filteredStudentsForMark.length} students</span>
                      <span>•</span>
                      <span className="text-emerald-500">{Object.values(studentStatuses).filter(s => s === 'present').length} Present</span>
                      <span className="text-destructive">{Object.values(studentStatuses).filter(s => s === 'absent').length} Absent</span>
                      <span className="text-amber-500">{Object.values(studentStatuses).filter(s => s === 'late').length} Late</span>
                      {existingRecords.length > 0 && <Badge variant="secondary" className="text-[10px]">Editing existing</Badge>}
                    </div>

                    <div className="space-y-1.5">
                      {filteredStudentsForMark.map((s: any) => {
                        const status = studentStatuses[s.id] || 'present';
                        return (
                          <Card key={s.id} className="border-border/50 hover:border-border transition-colors">
                            <CardContent className="p-3 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-primary/8 flex items-center justify-center font-bold text-xs text-primary">
                                  {s.full_name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{s.full_name}</p>
                                  <p className="text-[10px] text-muted-foreground">{s.enrollment_number} · Sec {s.section || '—'}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => toggleStatus(s.id)}
                                className={cn('px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all', statusBadge(status))}
                              >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </button>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>

                    <Button
                      className="w-full sm:w-auto btn-gradient rounded-xl gap-2"
                      onClick={handleSaveAttendance}
                      disabled={submitting || !myFacultyId}
                    >
                      <Save className="h-4 w-4" />
                      {submitting ? 'Saving...' : existingRecords.length > 0 ? 'Update Attendance' : 'Save Attendance'}
                    </Button>
                  </>
                )}
              </>
            )}
          </TabsContent>
        )}
      </Tabs>
    </motion.div>
  );
}
