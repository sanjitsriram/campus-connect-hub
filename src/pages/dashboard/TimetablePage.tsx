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
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Clock, MapPin, User, BookOpen, Plus, Pencil, Trash2 } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

export default function TimetablePage() {
  const { role, user } = useAuth();
  const qc = useQueryClient();
  const { data: myDeptId } = useMyDeptId(role, user?.id);
  const isScoped = role === 'hod';
  const canManage = role === 'hod' || role === 'admin' || role === 'principal';

  const [deptFilter, setDeptFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');
  const [selectedDay, setSelectedDay] = useState(Math.min(Math.max(new Date().getDay() - 1, 0), 5).toString());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ day_of_week: '0', start_time: '', end_time: '', room: '', semester: '1', year: '1', section: '', subject_id: '', faculty_id: '', department_id: '' });

  const effectiveDeptId = isScoped ? myDeptId : (deptFilter !== 'all' ? deptFilter : null);

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name, code').order('name'); return data || []; },
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects-for-tt', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('subjects').select('id, name, code, semester');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q.order('name');
      return data || [];
    },
  });

  const { data: faculty = [] } = useQuery({
    queryKey: ['faculty-for-tt', effectiveDeptId],
    queryFn: async () => {
      let q = supabase.from('faculty').select('id, user_id');
      if (effectiveDeptId) q = q.eq('department_id', effectiveDeptId);
      const { data } = await q;
      if (!data?.length) return [];
      const uids = data.map(f => f.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', uids);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(f => ({ ...f, full_name: nameMap[f.user_id] || 'Unknown' }));
    },
  });

  const { data: timetableData, isLoading } = useQuery({
    queryKey: ['timetable', effectiveDeptId, semFilter],
    queryFn: async () => {
      let query = supabase.from('timetable').select('*, subjects:subject_id(name, code), departments:department_id(name, code)');
      if (effectiveDeptId) query = query.eq('department_id', effectiveDeptId);
      if (semFilter !== 'all') query = query.eq('semester', Number(semFilter));
      const { data } = await query;
      if (!data) return { entries: [], facultyMap: {} as Record<string, string> };
      const fids = [...new Set(data.map(e => e.faculty_id))];
      const { data: facs } = await supabase.from('faculty').select('id, user_id');
      const userIds = (facs || []).filter(f => fids.includes(f.id)).map(f => f.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const userMap = Object.fromEntries((facs || []).map(f => [f.id, f.user_id]));
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      const facultyMap: Record<string, string> = Object.fromEntries(fids.map(fid => [fid, nameMap[userMap[fid]] || 'Unknown']));
      return { entries: data, facultyMap };
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const deptId = (isScoped && myDeptId) ? myDeptId : form.department_id;
      if (!deptId) throw new Error('Department required');
      const payload = {
        day_of_week: Number(form.day_of_week), start_time: form.start_time, end_time: form.end_time,
        room: form.room || null, semester: Number(form.semester), year: Number(form.year),
        section: form.section || null, subject_id: form.subject_id, faculty_id: form.faculty_id, department_id: deptId,
      };
      if (editing) {
        const { error } = await supabase.from('timetable').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('timetable').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['timetable'] }); toast.success(editing ? 'Updated' : 'Class added'); resetForm(); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('timetable').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['timetable'] }); toast.success('Deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => { setForm({ day_of_week: '0', start_time: '', end_time: '', room: '', semester: '1', year: '1', section: '', subject_id: '', faculty_id: '', department_id: '' }); setEditing(null); setDialogOpen(false); };

  const openEdit = (e: any) => {
    setEditing(e);
    setForm({ day_of_week: String(e.day_of_week), start_time: e.start_time, end_time: e.end_time, room: e.room || '', semester: String(e.semester), year: String(e.year), section: e.section || '', subject_id: e.subject_id, faculty_id: e.faculty_id, department_id: e.department_id });
    setDialogOpen(true);
  };

  const dayEntries = (timetableData?.entries || [])
    .filter((e: any) => e.day_of_week === Number(selectedDay))
    .sort((a: any, b: any) => a.start_time.localeCompare(b.start_time));

  const formatTime = (t: string) => { const [h, m] = t.split(':'); const hr = Number(h); return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`; };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" /> Timetable
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Weekly class schedule</p>
        </div>
        <div className="flex gap-2">
          {!isScoped && (
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="w-[160px] rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Depts</SelectItem>
                {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Select value={semFilter} onValueChange={setSemFilter}>
            <SelectTrigger className="w-[120px] rounded-xl"><SelectValue placeholder="Semester" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sem</SelectItem>
              {[1,2,3,4,5,6,7,8].map(s => <SelectItem key={s} value={String(s)}>Sem {s}</SelectItem>)}
            </SelectContent>
          </Select>
          {canManage && (
            <Dialog open={dialogOpen} onOpenChange={v => { if (!v) resetForm(); setDialogOpen(v); }}>
              <DialogTrigger asChild><Button className="btn-gradient rounded-xl gap-2"><Plus className="h-4 w-4" /> Add Class</Button></DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader><DialogTitle>{editing ? 'Edit Class' : 'Add Class'}</DialogTitle></DialogHeader>
                <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Day</Label>
                      <Select value={form.day_of_week} onValueChange={v => setForm(p => ({ ...p, day_of_week: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{DAYS.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Subject</Label>
                      <Select value={form.subject_id} onValueChange={v => setForm(p => ({ ...p, subject_id: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.code} - {s.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Start</Label><Input type="time" value={form.start_time} onChange={e => setForm(p => ({ ...p, start_time: e.target.value }))} required /></div>
                    <div><Label>End</Label><Input type="time" value={form.end_time} onChange={e => setForm(p => ({ ...p, end_time: e.target.value }))} required /></div>
                    <div><Label>Room</Label><Input value={form.room} onChange={e => setForm(p => ({ ...p, room: e.target.value }))} /></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Semester</Label><Input type="number" min={1} max={8} value={form.semester} onChange={e => setForm(p => ({ ...p, semester: e.target.value }))} /></div>
                    <div><Label>Year</Label><Input type="number" min={1} max={4} value={form.year} onChange={e => setForm(p => ({ ...p, year: e.target.value }))} /></div>
                    <div><Label>Section</Label><Input value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))} /></div>
                  </div>
                  <div><Label>Faculty</Label>
                    <Select value={form.faculty_id} onValueChange={v => setForm(p => ({ ...p, faculty_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{faculty.map((f: any) => <SelectItem key={f.id} value={f.id}>{f.full_name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  {!isScoped && (
                    <div><Label>Department</Label>
                      <Select value={form.department_id} onValueChange={v => setForm(p => ({ ...p, department_id: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  )}
                  <Button type="submit" className="w-full btn-gradient" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? 'Saving...' : editing ? 'Update' : 'Add Class'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </motion.div>

      <motion.div variants={item} className="flex gap-2 overflow-x-auto pb-2">
        {DAYS.map((day, i) => (
          <button key={i} onClick={() => setSelectedDay(String(i))}
            className={cn('flex-shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all',
              selectedDay === String(i) ? 'btn-gradient text-white shadow-lg' : 'glass-card hover:bg-muted/50')}>
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{DAY_SHORT[i]}</span>
          </button>
        ))}
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : dayEntries.length === 0 ? (
        <Card className="glass-card rounded-2xl"><CardContent className="flex flex-col items-center justify-center py-16">
          <Clock className="h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground font-medium">No classes scheduled for {DAYS[Number(selectedDay)]}</p>
        </CardContent></Card>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {dayEntries.map((entry: any) => (
            <motion.div key={entry.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center justify-center rounded-xl bg-primary/10 px-3 py-2 min-w-[80px]">
                        <span className="text-xs font-bold text-primary">{formatTime(entry.start_time)}</span>
                        <span className="text-[10px] text-muted-foreground">to</span>
                        <span className="text-xs font-bold text-primary">{formatTime(entry.end_time)}</span>
                      </div>
                      <div>
                        <p className="font-bold text-sm flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          {(entry as any).subjects?.name || 'Unknown Subject'}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{(entry as any).subjects?.code}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {entry.room && <span className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {entry.room}</span>}
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" /> {timetableData?.facultyMap[entry.faculty_id] || 'TBA'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {(entry as any).departments && <Badge variant="secondary" className="text-[10px]">{(entry as any).departments.code}</Badge>}
                      <Badge variant="outline" className="text-[10px]">Sem {entry.semester}</Badge>
                      {entry.section && <Badge variant="outline" className="text-[10px]">Sec {entry.section}</Badge>}
                      {canManage && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(entry)}><Pencil className="h-3 w-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => deleteMutation.mutate(entry.id)}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
