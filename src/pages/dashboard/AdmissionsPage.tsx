import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { UserPlus, Search, FileCheck, Clock, CheckCircle, XCircle, Plus } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  approved: 'bg-green-500/10 text-green-600 border-green-500/20',
  rejected: 'bg-red-500/10 text-red-600 border-red-500/20',
  enrolled: 'bg-primary/10 text-primary border-primary/20',
};

export default function AdmissionsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ applicant_name: '', email: '', phone: '', course: '', academic_year: '2025-26', merit_score: '', department_id: '' });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name'); return data || []; },
  });

  const { data: admissions = [], isLoading } = useQuery({
    queryKey: ['admissions', statusFilter],
    queryFn: async () => {
      let q = supabase.from('admissions').select('*, departments:department_id(name)').order('applied_at', { ascending: false });
      if (statusFilter !== 'all') q = q.eq('status', statusFilter);
      const { data } = await q;
      return data || [];
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('admissions').insert({
        applicant_name: form.applicant_name,
        email: form.email || null,
        phone: form.phone || null,
        course: form.course || null,
        academic_year: form.academic_year,
        merit_score: form.merit_score ? Number(form.merit_score) : null,
        department_id: form.department_id || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admissions'] }); toast.success('Application added'); setOpen(false); setForm({ applicant_name: '', email: '', phone: '', course: '', academic_year: '2025-26', merit_score: '', department_id: '' }); },
    onError: () => toast.error('Failed to add application'),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('admissions').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admissions'] }); toast.success('Status updated'); },
  });

  const filtered = admissions.filter((a: any) => a.applicant_name.toLowerCase().includes(search.toLowerCase()));
  const stats = { total: admissions.length, pending: admissions.filter((a: any) => a.status === 'pending').length, approved: admissions.filter((a: any) => a.status === 'approved').length, enrolled: admissions.filter((a: any) => a.status === 'enrolled').length };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><UserPlus className="h-6 w-6 text-primary" /> Admissions</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage student applications & enrollment pipeline</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> New Application</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Application</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Applicant Name *" value={form.applicant_name} onChange={e => setForm(f => ({ ...f, applicant_name: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                <Input placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Course" value={form.course} onChange={e => setForm(f => ({ ...f, course: e.target.value }))} />
                <Input placeholder="Merit Score" type="number" value={form.merit_score} onChange={e => setForm(f => ({ ...f, merit_score: e.target.value }))} />
              </div>
              <Select value={form.department_id} onValueChange={v => setForm(f => ({ ...f, department_id: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
                <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
              </Select>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.applicant_name || addMutation.isPending}>
                {addMutation.isPending ? 'Adding...' : 'Submit Application'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, icon: FileCheck, color: 'text-primary' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-500' },
          { label: 'Approved', value: stats.approved, icon: CheckCircle, color: 'text-green-500' },
          { label: 'Enrolled', value: stats.enrolled, icon: UserPlus, color: 'text-blue-500' },
        ].map(s => (
          <Card key={s.label} className="glass-card rounded-2xl"><CardContent className="p-4 text-center">
            <s.icon className={`h-5 w-5 mx-auto mb-1 ${s.color}`} />
            <p className="text-2xl font-extrabold">{s.value}</p>
            <p className="text-[11px] text-muted-foreground">{s.label}</p>
          </CardContent></Card>
        ))}
      </motion.div>

      <motion.div variants={item} className="flex gap-2">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search applicants..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[130px] rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="enrolled">Enrolled</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {filtered.map((a: any) => (
            <motion.div key={a.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">{a.applicant_name}</p>
                    <p className="text-[11px] text-muted-foreground">{a.email} · {a.course || 'N/A'} · {(a as any).departments?.name || 'No Dept'}</p>
                    <div className="flex gap-2 mt-1.5">
                      <Badge className={`text-[10px] ${statusColors[a.status] || ''}`}>{a.status}</Badge>
                      {a.merit_score && <Badge variant="outline" className="text-[10px]">Merit: {a.merit_score}</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {a.status === 'pending' && <>
                      <Button size="sm" variant="outline" className="rounded-xl text-xs h-8" onClick={() => updateStatus.mutate({ id: a.id, status: 'approved' })}>Approve</Button>
                      <Button size="sm" variant="outline" className="rounded-xl text-xs h-8 text-destructive" onClick={() => updateStatus.mutate({ id: a.id, status: 'rejected' })}>Reject</Button>
                    </>}
                    {a.status === 'approved' && <Button size="sm" className="rounded-xl text-xs h-8 btn-gradient" onClick={() => updateStatus.mutate({ id: a.id, status: 'enrolled' })}>Enroll</Button>}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><UserPlus className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No applications found</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
