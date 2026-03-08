import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Users, Search, Building2, UserPlus, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

function useStudents() {
  return useQuery({
    queryKey: ['students-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*, departments:department_id(name, code)')
        .order('enrollment_number');
      if (error) throw error;
      const userIds = data.map(s => s.user_id);
      const { data: profiles } = await supabase
        .from('profiles').select('user_id, full_name, phone').in('user_id', userIds);
      return data.map(s => ({ ...s, profile: profiles?.find(p => p.user_id === s.user_id) }));
    },
  });
}

function useDepartmentsFilter() {
  return useQuery({
    queryKey: ['departments-filter'],
    queryFn: async () => {
      const { data } = await supabase.from('departments').select('id, name, code').order('name');
      return data || [];
    },
  });
}

function useCallerDepartment(role: string | null, userId: string | undefined) {
  return useQuery({
    queryKey: ['caller-department', userId, role],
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

export default function StudentsPage() {
  const { role, user } = useAuth();
  const queryClient = useQueryClient();
  const { data: students, isLoading } = useStudents();
  const { data: departments } = useDepartmentsFilter();
  const { data: callerDeptId } = useCallerDepartment(role, user?.id);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addForm, setAddForm] = useState({ email: '', full_name: '', department_id: '', semester: '1', year: '1', section: '' });
  const [submitting, setSubmitting] = useState(false);
  const [tempCreds, setTempCreds] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const canAdd = role === 'principal' || role === 'admin' || role === 'hod' || role === 'professor';

  const filtered = students?.filter(s => {
    const name = s.profile?.full_name?.toLowerCase() || '';
    const matchesSearch = name.includes(search.toLowerCase()) || s.enrollment_number.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'all' || s.department_id === deptFilter;
    const matchesYear = yearFilter === 'all' || s.year === Number(yearFilter);
    const matchesSem = semFilter === 'all' || s.semester === Number(semFilter);
    return matchesSearch && matchesDept && matchesYear && matchesSem;
  }) || [];

  function openAdd() {
    const defaultDept = (role === 'hod' || role === 'professor') && callerDeptId ? callerDeptId : '';
    setAddForm({ email: '', full_name: '', department_id: defaultDept, semester: '1', year: '1', section: '' });
    setTempCreds(null);
    setAddDialogOpen(true);
  }

  async function handleAdd() {
    if (!addForm.email.trim() || !addForm.full_name.trim()) { toast.error('Email and name are required'); return; }
    const deptId = (role === 'hod' || role === 'professor') ? callerDeptId : addForm.department_id;
    if (!deptId) { toast.error('Please select a department'); return; }
    setSubmitting(true);
    try {
      const res = await supabase.functions.invoke('invite-user', {
        body: {
          email: addForm.email.trim(),
          full_name: addForm.full_name.trim(),
          role: 'student',
          department_id: deptId,
          semester: Number(addForm.semester),
          year: Number(addForm.year),
          section: addForm.section.trim() || null,
        },
      });
      if (res.error) throw new Error(res.error.message);
      const result = res.data;
      if (result.error) throw new Error(result.error);
      setTempCreds({ email: addForm.email.trim(), password: result.temp_password });
      toast.success('Student account created!');
      queryClient.invalidateQueries({ queryKey: ['students-list'] });
      queryClient.invalidateQueries({ queryKey: ['department-counts'] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to add student');
    }
    setSubmitting(false);
  }

  function copyCredentials() {
    if (!tempCreds) return;
    navigator.clipboard.writeText(`Email: ${tempCreds.email}\nPassword: ${tempCreds.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const deptLocked = role === 'hod' || role === 'professor';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold font-display sm:text-2xl">Students Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {deptLocked ? 'Manage students in your department' : 'View all enrolled students across departments'}
          </p>
        </div>
        {canAdd && (
          <Button onClick={openAdd} size="sm" className="gap-2 shrink-0">
            <UserPlus className="h-4 w-4" /> Add Student
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or enrollment..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        {!deptLocked && (
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Department" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments?.map(d => <SelectItem key={d.id} value={d.id}>{d.code} - {d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger className="w-full sm:w-32"><SelectValue placeholder="Year" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {[1, 2, 3, 4].map(y => <SelectItem key={y} value={String(y)}>Year {y}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={semFilter} onValueChange={setSemFilter}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Semester" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <SelectItem key={s} value={String(s)}>Sem {s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 shrink-0">
          <Users className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold">{filtered.length} Students</span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-12 w-12 text-muted-foreground/20 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              {search || deptFilter !== 'all' || yearFilter !== 'all' ? 'No students match your filters' : 'No students found'}
            </p>
            {canAdd && !search && deptFilter === 'all' && (
              <Button onClick={openAdd} variant="outline" size="sm" className="mt-3 gap-2">
                <UserPlus className="h-3.5 w-3.5" /> Add First Student
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-border/50 hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs font-semibold">Student</TableHead>
                    <TableHead className="text-xs font-semibold">Enrollment</TableHead>
                    <TableHead className="text-xs font-semibold">Department</TableHead>
                    <TableHead className="text-xs font-semibold">Year / Sem</TableHead>
                    <TableHead className="text-xs font-semibold">Section</TableHead>
                    <TableHead className="text-xs font-semibold">Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(s => (
                    <TableRow key={s.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/8 text-primary font-bold text-xs">
                              {(s.profile?.full_name || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">{s.profile?.full_name || 'Unknown'}</span>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px] font-mono">{s.enrollment_number}</Badge></TableCell>
                      <TableCell className="text-sm">{(s as any).departments?.code || '—'}</TableCell>
                      <TableCell className="text-sm">Y{s.year} / S{s.semester}</TableCell>
                      <TableCell className="text-sm">{s.section || '—'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.profile?.phone || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div className="grid gap-3 md:hidden">
            {filtered.map(s => (
              <Card key={s.id} className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="bg-primary/8 text-primary font-bold text-sm">
                        {(s.profile?.full_name || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">{s.profile?.full_name || 'Unknown'}</h3>
                      <p className="text-xs text-muted-foreground">{s.enrollment_number}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">{(s as any).departments?.code || '—'}</Badge>
                  </div>
                  <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                    <span>Year {s.year}</span><span>·</span><span>Sem {s.semester}</span>
                    {s.section && <><span>·</span><span>Sec {s.section}</span></>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Add Student Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={v => { setAddDialogOpen(v); if (!v) setTempCreds(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" /> Add Student
            </DialogTitle>
            <DialogDescription>
              Create a new student account.{deptLocked ? ' They will be added to your department.' : ''}
            </DialogDescription>
          </DialogHeader>
          {tempCreds ? (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">✓ Student account created!</p>
                <p className="text-xs text-muted-foreground">Share these credentials with the student.</p>
                <div className="mt-3 rounded-md bg-muted p-3 font-mono text-xs space-y-1">
                  <p>Email: <span className="font-semibold">{tempCreds.email}</span></p>
                  <p>Password: <span className="font-semibold">{tempCreds.password}</span></p>
                </div>
                <Button variant="outline" size="sm" className="mt-2 gap-2" onClick={copyCredentials}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Credentials'}
                </Button>
              </div>
              <DialogFooter>
                <Button onClick={() => { setAddDialogOpen(false); setTempCreds(null); }}>Done</Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input placeholder="Student name" value={addForm.full_name} onChange={e => setAddForm(f => ({ ...f, full_name: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" placeholder="student@institution.edu" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                {!deptLocked && (
                  <div className="space-y-2">
                    <Label>Department *</Label>
                    <Select value={addForm.department_id} onValueChange={v => setAddForm(f => ({ ...f, department_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        {departments?.map(d => <SelectItem key={d.id} value={d.id}>{d.code} - {d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Select value={addForm.year} onValueChange={v => setAddForm(f => ({ ...f, year: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4].map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Semester</Label>
                    <Select value={addForm.semester} onValueChange={v => setAddForm(f => ({ ...f, semester: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <SelectItem key={s} value={String(s)}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Section</Label>
                    <Input placeholder="A" value={addForm.section} onChange={e => setAddForm(f => ({ ...f, section: e.target.value }))} />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd} disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Student'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
