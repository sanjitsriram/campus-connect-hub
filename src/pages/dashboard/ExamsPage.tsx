import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ClipboardCheck, Plus, Calendar, MapPin, BookOpen } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function ExamsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', exam_type: 'midterm', exam_date: '', start_time: '', end_time: '', room: '', max_marks: '100', semester: '', department_id: '', subject_id: '' });

  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: async () => { const { data } = await supabase.from('departments').select('id, name'); return data || []; } });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: async () => { const { data } = await supabase.from('subjects').select('id, name, code'); return data || []; } });

  const { data: exams = [], isLoading } = useQuery({
    queryKey: ['exams'],
    queryFn: async () => { const { data } = await supabase.from('exams').select('*, subjects:subject_id(name, code), departments:department_id(name)').order('exam_date', { ascending: false }); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('exams').insert({
        title: form.title, exam_type: form.exam_type, exam_date: form.exam_date,
        start_time: form.start_time || null, end_time: form.end_time || null, room: form.room || null,
        max_marks: Number(form.max_marks), semester: form.semester ? Number(form.semester) : null,
        department_id: form.department_id || null, subject_id: form.subject_id || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['exams'] }); toast.success('Exam scheduled'); setOpen(false); },
    onError: () => toast.error('Failed to schedule exam'),
  });

  const statusColor: Record<string, string> = { scheduled: 'bg-blue-500/10 text-blue-600', ongoing: 'bg-yellow-500/10 text-yellow-600', completed: 'bg-green-500/10 text-green-600', cancelled: 'bg-red-500/10 text-red-600' };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><ClipboardCheck className="h-6 w-6 text-primary" /> Exam Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Schedule and manage examinations</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Schedule Exam</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Schedule Exam</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Exam Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Select value={form.exam_type} onValueChange={v => setForm(f => ({ ...f, exam_type: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['midterm', 'final', 'internal', 'practical', 'viva'].map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input type="date" value={form.exam_date} onChange={e => setForm(f => ({ ...f, exam_date: e.target.value }))} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input type="time" placeholder="Start" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} />
                <Input type="time" placeholder="End" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} />
                <Input placeholder="Room" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select value={form.subject_id} onValueChange={v => setForm(f => ({ ...f, subject_id: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Subject" /></SelectTrigger>
                  <SelectContent>{subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={form.department_id} onValueChange={v => setForm(f => ({ ...f, department_id: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
                  <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.title || !form.exam_date || addMutation.isPending}>
                {addMutation.isPending ? 'Scheduling...' : 'Schedule Exam'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {exams.map((e: any) => (
            <motion.div key={e.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-2"><BookOpen className="h-3.5 w-3.5 text-primary" />{e.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{(e as any).subjects?.name || 'General'} · {(e as any).departments?.name || 'All Depts'}</p>
                    <div className="flex gap-2 mt-1.5">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{e.exam_date}</span>
                      {e.room && <span className="text-[10px] text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{e.room}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge className={`text-[10px] ${statusColor[e.status] || ''}`}>{e.status}</Badge>
                    <Badge variant="outline" className="text-[10px]">{e.exam_type}</Badge>
                    <Badge variant="outline" className="text-[10px]">Max: {e.max_marks}</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {exams.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><ClipboardCheck className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No exams scheduled</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
