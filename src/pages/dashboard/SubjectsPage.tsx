import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BookOpen, Plus, Search, Filter, Pencil, Trash2, GraduationCap } from 'lucide-react';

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
      return null;
    },
    enabled: role === 'hod' && !!userId,
  });
}

export default function SubjectsPage() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const { data: myDeptId } = useMyDeptId(role, user?.id);
  const isScoped = role === 'hod';

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', code: '', credits: 3, semester: 1, department_id: '', faculty_id: '' });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name, code').order('name'); return data || []; },
  });

  const { data: faculty = [] } = useQuery({
    queryKey: ['faculty-for-subjects', isScoped ? myDeptId : 'all'],
    queryFn: async () => {
      let q = supabase.from('faculty').select('id, employee_id, designation, user_id, department_id');
      if (isScoped && myDeptId) q = q.eq('department_id', myDeptId);
      const { data } = await q;
      if (!data) return [];
      const userIds = data.map(f => f.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const profileMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(f => ({ ...f, full_name: profileMap[f.user_id] || 'Unknown' }));
    },
  });

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['subjects', isScoped ? myDeptId : 'all'],
    queryFn: async () => {
      let q = supabase.from('subjects').select('*, departments:department_id(name, code)');
      if (isScoped && myDeptId) q = q.eq('department_id', myDeptId);
      const { data } = await q.order('semester').order('name');
      return data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = {
        name: values.name, code: values.code, credits: values.credits, semester: values.semester,
        department_id: (isScoped && myDeptId) ? myDeptId : (values.department_id || null),
        faculty_id: values.faculty_id || null,
      };
      if (editing) {
        const { error } = await supabase.from('subjects').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('subjects').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['subjects'] }); toast.success(editing ? 'Subject updated' : 'Subject created'); resetForm(); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('subjects').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['subjects'] }); toast.success('Subject deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => { setForm({ name: '', code: '', credits: 3, semester: 1, department_id: '', faculty_id: '' }); setEditing(null); setDialogOpen(false); };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({ name: s.name, code: s.code, credits: s.credits, semester: s.semester, department_id: s.department_id || '', faculty_id: s.faculty_id || '' });
    setDialogOpen(true);
  };

  const filtered = subjects.filter((s: any) => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.code.toLowerCase().includes(search.toLowerCase())) return false;
    if (!isScoped && deptFilter !== 'all' && s.department_id !== deptFilter) return false;
    if (semFilter !== 'all' && s.semester !== Number(semFilter)) return false;
    return true;
  });

  const facultyName = (fid: string) => faculty.find(f => f.id === fid)?.full_name || '—';
  const totalCredits = filtered.reduce((s: number, sub: any) => s + sub.credits, 0);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" /> Subjects
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filtered.length} subjects · {totalCredits} total credits
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(v) => { if (!v) resetForm(); setDialogOpen(v); }}>
          <DialogTrigger asChild>
            <Button className="btn-gradient text-white gap-2 rounded-xl"><Plus className="h-4 w-4" /> Add Subject</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>{editing ? 'Edit Subject' : 'New Subject'}</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Subject Name</Label><Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /></div>
                <div><Label>Code</Label><Input value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} required /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Credits</Label><Input type="number" min={1} max={10} value={form.credits} onChange={e => setForm(p => ({ ...p, credits: Number(e.target.value) }))} /></div>
                <div><Label>Semester</Label><Input type="number" min={1} max={8} value={form.semester} onChange={e => setForm(p => ({ ...p, semester: Number(e.target.value) }))} /></div>
                {!isScoped && (
                  <div>
                    <Label>Department</Label>
                    <Select value={form.department_id} onValueChange={v => setForm(p => ({ ...p, department_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <div>
                <Label>Assigned Faculty</Label>
                <Select value={form.faculty_id} onValueChange={v => setForm(p => ({ ...p, faculty_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select faculty" /></SelectTrigger>
                  <SelectContent>{faculty.map((f: any) => <SelectItem key={f.id} value={f.id}>{f.full_name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full btn-gradient text-white" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : editing ? 'Update Subject' : 'Create Subject'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search subjects..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl" />
        </div>
        {!isScoped && (
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[180px] rounded-xl"><Filter className="h-3.5 w-3.5 mr-2" /><SelectValue placeholder="Department" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Select value={semFilter} onValueChange={setSemFilter}>
          <SelectTrigger className="w-[140px] rounded-xl"><SelectValue placeholder="Semester" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {[1,2,3,4,5,6,7,8].map(s => <SelectItem key={s} value={String(s)}>Sem {s}</SelectItem>)}
          </SelectContent>
        </Select>
      </motion.div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="glass-card rounded-2xl"><CardContent className="flex flex-col items-center justify-center py-16">
          <BookOpen className="h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground font-medium">No subjects found</p>
        </CardContent></Card>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s: any) => (
            <motion.div key={s.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{s.name}</p>
                        <p className="text-[11px] text-muted-foreground">{s.code}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(s)}><Pencil className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(s.id)}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary" className="text-[10px]">Sem {s.semester}</Badge>
                    <Badge variant="outline" className="text-[10px]">{s.credits} Credits</Badge>
                    {(s as any).departments && <Badge variant="outline" className="text-[10px]">{(s as any).departments.code}</Badge>}
                  </div>
                  {s.faculty_id && (
                    <p className="mt-2 text-[11px] text-muted-foreground flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" /> {facultyName(s.faculty_id)}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
