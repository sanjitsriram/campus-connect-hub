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
import { GraduationCap, Plus, Search, Building2, Linkedin } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function AlumniPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', graduation_year: '', department_id: '', current_company: '', job_title: '', linkedin_url: '' });

  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: async () => { const { data } = await supabase.from('departments').select('id, name'); return data || []; } });

  const { data: alumni = [], isLoading } = useQuery({
    queryKey: ['alumni'],
    queryFn: async () => { const { data } = await supabase.from('alumni').select('*, departments:department_id(name)').order('graduation_year', { ascending: false }); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('alumni').insert({
        full_name: form.full_name, email: form.email || null, phone: form.phone || null,
        graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
        department_id: form.department_id || null, current_company: form.current_company || null,
        job_title: form.job_title || null, linkedin_url: form.linkedin_url || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['alumni'] }); toast.success('Alumni added'); setOpen(false); },
    onError: () => toast.error('Failed to add alumni'),
  });

  const filtered = alumni.filter((a: any) => a.full_name.toLowerCase().includes(search.toLowerCase()) || (a.current_company || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><GraduationCap className="h-6 w-6 text-primary" /> Alumni Network</h1>
          <p className="text-sm text-muted-foreground mt-1">Alumni directory & networking</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Alumni</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Alumni</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Full Name *" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                <Input placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Graduation Year" type="number" value={form.graduation_year} onChange={e => setForm(f => ({ ...f, graduation_year: e.target.value }))} />
                <Select value={form.department_id} onValueChange={v => setForm(f => ({ ...f, department_id: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
                  <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Current Company" value={form.current_company} onChange={e => setForm(f => ({ ...f, current_company: e.target.value }))} />
                <Input placeholder="Job Title" value={form.job_title} onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))} />
              </div>
              <Input placeholder="LinkedIn URL" value={form.linkedin_url} onChange={e => setForm(f => ({ ...f, linkedin_url: e.target.value }))} />
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.full_name || addMutation.isPending}>Add Alumni</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search alumni..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((a: any) => (
            <motion.div key={a.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-sm">{a.full_name}</p>
                      <p className="text-[11px] text-muted-foreground">{a.job_title || 'N/A'} at {a.current_company || 'N/A'}</p>
                      <div className="flex gap-2 mt-1.5">
                        {a.graduation_year && <Badge variant="outline" className="text-[10px]">Class of {a.graduation_year}</Badge>}
                        {(a as any).departments?.name && <Badge variant="secondary" className="text-[10px]">{(a as any).departments.name}</Badge>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {a.linkedin_url && <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Linkedin className="h-4 w-4" /></a>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && <Card className="glass-card rounded-2xl col-span-full"><CardContent className="py-16 text-center"><GraduationCap className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No alumni found</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
