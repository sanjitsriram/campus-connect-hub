import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ClipboardCheck, Plus, Calendar, MapPin, BookOpen, Pencil, Trash2, Search, Filter } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

function useMyDeptId(role: string | null, userId: string | undefined) {
  return useQuery({
    queryKey: ['my-dept', userId, role],
    queryFn: async () => {
      if (role === 'hod') { const { data } = await supabase.rpc('get_hod_department_id', { _user_id: userId! }); return data as string | null; }
      return null;
    },
    enabled: role === 'hod' && !!userId,
  });
}

export default function ExamsPage() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const { data: myDeptId } = useMyDeptId(role, user?.id);
  const isScoped = role === 'hod';
  const canManage = role === 'hod' || role === 'admin' || role === 'principal';

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState({ title: '', exam_type: 'midterm', exam_date: '', start_time: '', end_time: '', room: '', max_marks: '100', semester: '', department_id: '', subject_id: '', status: 'scheduled' });

  const effectiveDeptId = isScoped ? myDeptId : null;

  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: async () => { const { data } = await supabase.from('departments').select('id, name'); return data || []; } });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects-for-exams', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('subjects').select('id, name, code');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q.order('name');
      return data || [];
    },
  });

  const { data: exams = [], isLoading } = useQuery({
    queryKey: ['exams', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('exams').select('*, subjects:subject_id(name, code), departments:department_id(name)');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q.order('exam_date', { ascending: false });
      return data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const deptId = (isScoped && myDeptId) ? myDeptId : (form.department_id || null);
      const payload = {
        title: form.title, exam_type: form.exam_type, exam_date: form.exam_date,
        start_time: form.start_time || null, end_time: form.end_time || null, room: form.room || null,
        max_marks: Number(form.max_marks), semester: form.semester ? Number(form.semester) : null,
        department_id: deptId, subject_id: form.subject_id || null, status: form.status,
      };
      if (editing) {
        const { error } = await supabase.from('exams').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('exams').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['exams'] }); toast.success(editing ? 'Exam updated' : 'Exam scheduled'); resetForm(); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('exams').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['exams'] }); toast.success('Exam deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => { setForm({ title: '', exam_type: 'midterm', exam_date: '', start_time: '', end_time: '', room: '', max_marks: '100', semester: '', department_id: '', subject_id: '', status: 'scheduled' }); setEditing(null); setOpen(false); };

  const openEdit = (e: any) => {
    setEditing(e);
    setForm({ title: e.title, exam_type: e.exam_type, exam_date: e.exam_date, start_time: e.start_time || '', end_time: e.end_time || '', room: e.room || '', max_marks: String(e.max_marks), semester: e.semester ? String(e.semester) : '', department_id: e.department_id || '', subject_id: e.subject_id || '', status: e.status });
    setOpen(true);
  };

  const filtered = exams.filter((e: any) => {
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    return true;
  });

  const statusColor: Record<string, string> = { scheduled: 'bg-blue-500/10 text-blue-600', ongoing: 'bg-amber-500/10 text-amber-600', completed: 'bg-emerald-500/10 text-emerald-600', cancelled: 'bg-destructive/10 text-destructive' };
  const upcoming = filtered.filter((e: any) => e.exam_date >= new Date().toISOString().split('T')[0]).length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><ClipboardCheck className="h-6 w-6 text-primary" /> Exams</h1>
          <p className="text-sm text-muted-foreground mt-1">{exams.length} exams · {upcoming} upcoming</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl w-[160px]" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px] rounded-xl"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {['scheduled', 'ongoing', 'completed', 'cancelled'].map(s => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
            </SelectContent>
          </Select>
          {canManage && (
            <Dialog open={open} onOpenChange={v => { if (!v) resetForm(); setOpen(v); }}>
              <DialogTrigger asChild><Button className="btn-gradient rounded-xl gap-2"><Plus className="h-4 w-4" /> Schedule</Button></DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader><DialogTitle>{editing ? 'Edit Exam' : 'Schedule Exam'}</DialogTitle></DialogHeader>
                <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
                  <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required /></div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Type</Label>
                      <Select value={form.exam_type} onValueChange={v => setForm(f => ({ ...f, exam_type: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{['midterm', 'final', 'internal', 'practical', 'viva'].map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Date</Label><Input type="date" value={form.exam_date} onChange={e => setForm(f => ({ ...f, exam_date: e.target.value }))} required /></div>
                    <div><Label>Status</Label>
                      <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{['scheduled', 'ongoing', 'completed', 'cancelled'].map(s => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Start</Label><Input type="time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} /></div>
                    <div><Label>End</Label><Input type="time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} /></div>
                    <div><Label>Room</Label><Input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Subject</Label>
                      <Select value={form.subject_id} onValueChange={v => setForm(f => ({ ...f, subject_id: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    {!isScoped && (
                      <div><Label>Department</Label>
                        <Select value={form.department_id} onValueChange={v => setForm(f => ({ ...f, department_id: v }))}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  <Button type="submit" className="w-full btn-gradient" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? 'Saving...' : editing ? 'Update' : 'Schedule Exam'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {filtered.map((e: any) => (
            <motion.div key={e.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow group">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-2"><BookOpen className="h-3.5 w-3.5 text-primary" />{e.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{(e as any).subjects?.name || 'General'} · {(e as any).departments?.name || 'All Depts'}</p>
                    <div className="flex gap-2 mt-1.5">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{e.exam_date}</span>
                      {e.room && <span className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{e.room}</span>}
                      {e.start_time && <span className="text-[10px] text-muted-foreground">{e.start_time.slice(0,5)} - {e.end_time?.slice(0,5) || ''}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge className={cn('text-[10px]', statusColor[e.status] || '')}>{e.status}</Badge>
                    <Badge variant="outline" className="text-[10px]">{e.exam_type}</Badge>
                    <Badge variant="outline" className="text-[10px]">Max: {e.max_marks}</Badge>
                    {canManage && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(e)}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => deleteMutation.mutate(e.id)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><ClipboardCheck className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No exams found</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
