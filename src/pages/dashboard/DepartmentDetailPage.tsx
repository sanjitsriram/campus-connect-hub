import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ArrowLeft, Users, GraduationCap, Crown, BookOpen, ClipboardList,
  TrendingUp, UserCheck, AlertCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';

function useDepartmentDetail(id: string) {
  return useQuery({
    queryKey: ['department-detail', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('departments').select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

function useDeptStudents(deptId: string) {
  return useQuery({
    queryKey: ['dept-students', deptId],
    queryFn: async () => {
      const { data: students } = await supabase.from('students').select('*').eq('department_id', deptId).order('enrollment_number');
      if (!students?.length) return [];
      const userIds = students.map(s => s.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name, phone').in('user_id', userIds);
      return students.map(s => ({
        ...s,
        profile: profiles?.find(p => p.user_id === s.user_id) || { full_name: 'Unknown', phone: null },
      }));
    },
    enabled: !!deptId,
  });
}

function useDeptFaculty(deptId: string) {
  return useQuery({
    queryKey: ['dept-faculty', deptId],
    queryFn: async () => {
      const { data: faculty } = await supabase.from('faculty').select('*').eq('department_id', deptId).order('employee_id');
      if (!faculty?.length) return [];
      const userIds = faculty.map(f => f.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name, phone').in('user_id', userIds);
      return faculty.map(f => ({
        ...f,
        profile: profiles?.find(p => p.user_id === f.user_id) || { full_name: 'Unknown', phone: null },
      }));
    },
    enabled: !!deptId,
  });
}

function useDeptSubjects(deptId: string) {
  return useQuery({
    queryKey: ['dept-subjects', deptId],
    queryFn: async () => {
      const { data } = await supabase.from('subjects').select('*').eq('department_id', deptId).order('semester, code');
      return data || [];
    },
    enabled: !!deptId,
  });
}

function useDeptAttendance(deptId: string, studentIds: string[]) {
  return useQuery({
    queryKey: ['dept-attendance', deptId, studentIds.length],
    queryFn: async () => {
      if (!studentIds.length) return { total: 0, present: 0, absent: 0, rate: 0 };
      const { data } = await supabase.from('attendance').select('status').in('student_id', studentIds);
      const records = data || [];
      const total = records.length;
      const present = records.filter(r => r.status === 'present').length;
      const absent = records.filter(r => r.status === 'absent').length;
      return { total, present, absent, rate: total ? Math.round((present / total) * 100) : 0 };
    },
    enabled: studentIds.length > 0,
  });
}

function useHodProfile(hodUserId: string | null) {
  return useQuery({
    queryKey: ['hod-profile', hodUserId],
    queryFn: async () => {
      if (!hodUserId) return null;
      const { data } = await supabase.from('profiles').select('full_name').eq('user_id', hodUserId).single();
      return data?.full_name || null;
    },
    enabled: !!hodUserId,
  });
}

export default function DepartmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();
  const [tab, setTab] = useState('overview');

  const { data: dept, isLoading: deptLoading } = useDepartmentDetail(id || '');
  const { data: students = [], isLoading: studLoading } = useDeptStudents(id || '');
  const { data: faculty = [], isLoading: facLoading } = useDeptFaculty(id || '');
  const { data: subjects = [] } = useDeptSubjects(id || '');
  const studentIds = students.map(s => s.id);
  const { data: attendance } = useDeptAttendance(id || '', studentIds);
  const { data: hodName } = useHodProfile(dept?.hod_user_id || null);

  if (deptLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!dept) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-muted-foreground">Department not found</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/dashboard/departments')}>
          Go Back
        </Button>
      </div>
    );
  }

  const semesterGroups = students.reduce<Record<number, typeof students>>((acc, s) => {
    (acc[s.semester] = acc[s.semester] || []).push(s);
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => navigate('/dashboard/departments')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold font-display sm:text-2xl">{dept.name}</h1>
            <Badge variant="secondary" className="font-mono text-xs">{dept.code}</Badge>
          </div>
          {dept.description && <p className="text-sm text-muted-foreground mt-0.5">{dept.description}</p>}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Students" value={students.length} loading={studLoading} accent="text-blue-500" />
        <StatCard icon={GraduationCap} label="Faculty" value={faculty.length} loading={facLoading} accent="text-emerald-500" />
        <StatCard icon={BookOpen} label="Subjects" value={subjects.length} accent="text-violet-500" />
        <StatCard icon={ClipboardList} label="Attendance Rate" value={attendance?.rate ? `${attendance.rate}%` : '—'} accent="text-amber-500" />
      </div>

      {/* HOD Info */}
      {hodName && (
        <div className="flex items-center gap-2 px-1 text-sm">
          <Crown className="h-4 w-4 text-amber-500" />
          <span className="font-medium">HOD:</span>
          <span className="text-muted-foreground">{hodName}</span>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
          <TabsTrigger value="faculty">Faculty ({faculty.length})</TabsTrigger>
          <TabsTrigger value="subjects">Subjects ({subjects.length})</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* Attendance Summary */}
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Attendance Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {attendance && attendance.total > 0 ? (
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-emerald-500">{attendance.present}</p>
                    <p className="text-xs text-muted-foreground">Present</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-destructive">{attendance.absent}</p>
                    <p className="text-xs text-muted-foreground">Absent</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">{attendance.rate}%</p>
                    <p className="text-xs text-muted-foreground">Rate</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No attendance data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Semester-wise breakdown */}
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Students by Semester
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(semesterGroups).length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {Object.entries(semesterGroups).sort(([a], [b]) => Number(a) - Number(b)).map(([sem, studs]) => (
                    <div key={sem} className="rounded-lg border border-border/50 p-3 text-center">
                      <p className="text-lg font-bold">{studs.length}</p>
                      <p className="text-xs text-muted-foreground">Semester {sem}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No students enrolled</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="mt-4">
          {studLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
          ) : students.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">No students in this department</CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Enrollment</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>Section</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-xs">{s.enrollment_number}</TableCell>
                        <TableCell className="font-medium">{s.profile.full_name}</TableCell>
                        <TableCell>{s.year}</TableCell>
                        <TableCell>{s.semester}</TableCell>
                        <TableCell>{s.section || '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Faculty Tab */}
        <TabsContent value="faculty" className="mt-4">
          {facLoading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
          ) : faculty.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">No faculty in this department</CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Specialization</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {faculty.map(f => (
                      <TableRow key={f.id}>
                        <TableCell className="font-mono text-xs">{f.employee_id}</TableCell>
                        <TableCell className="font-medium">{f.profile.full_name}</TableCell>
                        <TableCell><Badge variant="secondary" className="text-xs">{f.designation}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{f.specialization || '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Subjects Tab */}
        <TabsContent value="subjects" className="mt-4">
          {subjects.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">No subjects in this department</CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>Credits</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.map(sub => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-mono text-xs">{sub.code}</TableCell>
                        <TableCell className="font-medium">{sub.name}</TableCell>
                        <TableCell>{sub.semester}</TableCell>
                        <TableCell>{sub.credits}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, loading, accent }: {
  icon: any; label: string; value: string | number; loading?: boolean; accent?: string;
}) {
  return (
    <Card className="border-border/50">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`h-10 w-10 rounded-xl bg-muted flex items-center justify-center ${accent || 'text-primary'}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          {loading ? <Skeleton className="h-6 w-12" /> : <p className="text-xl font-bold">{value}</p>}
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
