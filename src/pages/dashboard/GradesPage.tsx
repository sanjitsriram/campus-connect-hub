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
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { FileText, Award, TrendingUp, Users, Save, Search, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

function useMyDeptId(role: string | null, userId: string | undefined) {
  return useQuery({
    queryKey: ['my-dept', userId, role],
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

export default function GradesPage() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const { data: myDeptId } = useMyDeptId(role, user?.id);
  const [tab, setTab] = useState('overview');
  const [typeFilter, setTypeFilter] = useState('all');

  // Entry form state
  const [entrySubject, setEntrySubject] = useState('');
  const [entryType, setEntryType] = useState<string>('internal');
  const [entryMaxMarks, setEntryMaxMarks] = useState('100');
  const [studentMarks, setStudentMarks] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [markSearch, setMarkSearch] = useState('');

  const canEnter = role === 'hod' || role === 'professor';
  const isScoped = role === 'hod' || role === 'professor';
  const effectiveDeptId = isScoped ? myDeptId : null;

  // Faculty ID
  const { data: myFacultyId } = useQuery({
    queryKey: ['my-faculty-id', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('faculty').select('id').eq('user_id', user!.id).single();
      return data?.id || null;
    },
    enabled: !!user && canEnter,
  });

  // Subjects for entry
  const { data: subjects = [] } = useQuery({
    queryKey: ['dept-subjects-grades', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('subjects').select('id, name, code, semester');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q.order('semester').order('name');
      return data || [];
    },
  });

  const selectedSubject = subjects.find((s: any) => s.id === entrySubject);

  // Students for selected subject's semester
  const { data: studentsForEntry = [] } = useQuery({
    queryKey: ['students-for-grades', effectiveDeptId, selectedSubject?.semester],
    queryFn: async () => {
      let q = supabase.from('students').select('id, enrollment_number, semester, user_id');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      if (selectedSubject) q = q.eq('semester', selectedSubject.semester);
      const { data } = await q.order('enrollment_number');
      if (!data?.length) return [];
      const uids = data.map(s => s.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', uids);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(s => ({ ...s, full_name: nameMap[s.user_id] || 'Unknown' }));
    },
    enabled: !!entrySubject && tab === 'entry',
  });

  // Existing grades for the selected subject + type
  const { data: existingGrades = [] } = useQuery({
    queryKey: ['existing-grades', entrySubject, entryType],
    queryFn: async () => {
      const { data } = await supabase.from('grades')
        .select('student_id, obtained_marks')
        .eq('subject_id', entrySubject)
        .eq('grade_type', entryType as any);
      return data || [];
    },
    enabled: !!entrySubject && tab === 'entry',
  });

  // Prefill marks
  useMemo(() => {
    if (existingGrades.length > 0) {
      const map: Record<string, string> = {};
      existingGrades.forEach(g => { map[g.student_id] = String(g.obtained_marks); });
      setStudentMarks(map);
    } else {
      setStudentMarks({});
    }
  }, [existingGrades]);

  // Overview stats
  const { data: stats, isLoading } = useQuery({
    queryKey: ['grades-stats', typeFilter],
    queryFn: async () => {
      let query = supabase.from('grades').select('obtained_marks, max_marks, grade_type, student_id, subject_id');
      if (typeFilter !== 'all') query = query.eq('grade_type', typeFilter as any);
      const { data: grades = [] } = await query;
      const total = grades?.length || 0;
      const avgPercentage = total > 0 ? Math.round(grades!.reduce((s, g) => s + (Number(g.obtained_marks) / Number(g.max_marks)) * 100, 0) / total) : 0;
      const uniqueStudents = new Set(grades?.map(g => g.student_id)).size;
      const ranges = [
        { name: '90-100%', min: 90, max: 101 }, { name: '80-89%', min: 80, max: 90 },
        { name: '70-79%', min: 70, max: 80 }, { name: '60-69%', min: 60, max: 70 },
        { name: '50-59%', min: 50, max: 60 }, { name: 'Below 50%', min: 0, max: 50 },
      ];
      const distribution = ranges.map(r => ({
        name: r.name,
        count: grades!.filter(g => { const pct = (Number(g.obtained_marks) / Number(g.max_marks)) * 100; return pct >= r.min && pct < r.max; }).length,
      }));
      const typeMap: Record<string, number[]> = {};
      grades?.forEach(g => {
        if (!typeMap[g.grade_type]) typeMap[g.grade_type] = [];
        typeMap[g.grade_type].push((Number(g.obtained_marks) / Number(g.max_marks)) * 100);
      });
      const byType = Object.entries(typeMap).map(([type, vals]) => ({
        name: type.charAt(0).toUpperCase() + type.slice(1),
        avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
      }));
      return { total, avgPercentage, uniqueStudents, distribution, byType };
    },
  });

  async function handleSaveGrades() {
    if (!entrySubject || !myFacultyId) { toast.error('Select a subject'); return; }
    const maxM = Number(entryMaxMarks) || 100;
    const entries = Object.entries(studentMarks).filter(([, v]) => v !== '');
    if (entries.length === 0) { toast.error('Enter marks for at least one student'); return; }
    setSubmitting(true);
    try {
      // Delete existing grades then insert
      if (existingGrades.length > 0) {
        await supabase.from('grades').delete()
          .eq('subject_id', entrySubject)
          .eq('grade_type', entryType as any)
          .in('student_id', entries.map(([sid]) => sid));
      }
      const rows = entries.map(([sid, marks]) => ({
        student_id: sid,
        subject_id: entrySubject,
        grade_type: entryType as any,
        obtained_marks: Number(marks),
        max_marks: maxM,
        graded_by: myFacultyId,
      }));
      const { error } = await supabase.from('grades').insert(rows);
      if (error) throw error;
      toast.success(`Grades saved for ${rows.length} students`);
      qc.invalidateQueries({ queryKey: ['grades-stats'] });
      qc.invalidateQueries({ queryKey: ['existing-grades'] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    }
    setSubmitting(false);
  }

  const filteredStudentsForEntry = studentsForEntry.filter((s: any) =>
    s.full_name.toLowerCase().includes(markSearch.toLowerCase()) ||
    s.enrollment_number.toLowerCase().includes(markSearch.toLowerCase())
  );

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
          <p className="text-sm text-muted-foreground mt-1">Performance analytics & grade entry</p>
        </div>
      </motion.div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Analytics</TabsTrigger>
          {canEnter && <TabsTrigger value="entry" className="rounded-lg">Enter Grades</TabsTrigger>}
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-4">
          <div className="flex justify-end">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px] rounded-xl"><SelectValue placeholder="All Types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {['internal', 'assignment', 'midterm', 'final', 'project', 'lab'].map(t => (
                  <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
                  ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No grade data yet</div>}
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
                  ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No data</div>}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {canEnter && (
          <TabsContent value="entry" className="space-y-5 mt-4">
            <motion.div variants={item} className="flex flex-col sm:flex-row gap-3">
              <Select value={entrySubject} onValueChange={setEntrySubject}>
                <SelectTrigger className="w-full sm:w-[280px] rounded-xl"><SelectValue placeholder="Select Subject" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.code} - {s.name} (Sem {s.semester})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={entryType} onValueChange={setEntryType}>
                <SelectTrigger className="w-full sm:w-[160px] rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['internal', 'assignment', 'midterm', 'final', 'project', 'lab'].map(t => (
                    <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">Max Marks:</span>
                <Input type="number" value={entryMaxMarks} onChange={e => setEntryMaxMarks(e.target.value)} className="w-20 rounded-xl" />
              </div>
            </motion.div>

            {entrySubject && (
              <>
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search students..." value={markSearch} onChange={e => setMarkSearch(e.target.value)} className="pl-9 rounded-xl" />
                </div>

                {filteredStudentsForEntry.length === 0 ? (
                  <Card className="glass-card rounded-2xl">
                    <CardContent className="py-12 text-center">
                      <Users className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No students found</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="text-xs text-muted-foreground">
                      {filteredStudentsForEntry.length} students · Max {entryMaxMarks} marks
                      {existingGrades.length > 0 && <Badge variant="secondary" className="ml-2 text-[10px]">Editing existing grades</Badge>}
                    </div>

                    <div className="space-y-1.5">
                      {filteredStudentsForEntry.map((s: any) => (
                        <Card key={s.id} className="border-border/50 hover:border-border transition-colors">
                          <CardContent className="p-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-lg bg-primary/8 flex items-center justify-center font-bold text-xs text-primary">
                                {s.full_name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium">{s.full_name}</p>
                                <p className="text-[10px] text-muted-foreground">{s.enrollment_number}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={0}
                                max={Number(entryMaxMarks)}
                                placeholder="—"
                                value={studentMarks[s.id] || ''}
                                onChange={e => setStudentMarks(prev => ({ ...prev, [s.id]: e.target.value }))}
                                className="w-20 rounded-lg text-center text-sm font-semibold"
                              />
                              <span className="text-xs text-muted-foreground">/ {entryMaxMarks}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <Button
                      className="w-full sm:w-auto btn-gradient rounded-xl gap-2"
                      onClick={handleSaveGrades}
                      disabled={submitting || !myFacultyId}
                    >
                      <Save className="h-4 w-4" />
                      {submitting ? 'Saving...' : existingGrades.length > 0 ? 'Update Grades' : 'Save Grades'}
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
