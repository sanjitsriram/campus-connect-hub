import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Shield, Plus, Target } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const statusColor: Record<string, string> = { in_progress: 'bg-yellow-500/10 text-yellow-600', completed: 'bg-green-500/10 text-green-600', pending: 'bg-muted text-muted-foreground' };

export default function AccreditationPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ framework: 'NAAC', criterion: '', description: '', score: '', max_score: '100', academic_year: '2025-26' });

  const { data: criteria = [], isLoading } = useQuery({
    queryKey: ['accreditation_data'],
    queryFn: async () => { const { data } = await supabase.from('accreditation_data').select('*').order('framework').order('criterion'); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('accreditation_data').insert({
        framework: form.framework, criterion: form.criterion, description: form.description || null,
        score: form.score ? Number(form.score) : null, max_score: Number(form.max_score), academic_year: form.academic_year,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['accreditation_data'] }); toast.success('Criterion added'); setOpen(false); },
    onError: () => toast.error('Failed to add'),
  });

  const totalScore = criteria.reduce((s: number, c: any) => s + (Number(c.score) || 0), 0);
  const totalMax = criteria.reduce((s: number, c: any) => s + (Number(c.max_score) || 0), 0);
  const overallPct = totalMax ? Math.round((totalScore / totalMax) * 100) : 0;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Shield className="h-6 w-6 text-primary" /> Accreditation</h1>
          <p className="text-sm text-muted-foreground mt-1">NAAC/UGC compliance & readiness tracking</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Criterion</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Criterion</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Select value={form.framework} onValueChange={v => setForm(f => ({ ...f, framework: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="NAAC">NAAC</SelectItem><SelectItem value="NBA">NBA</SelectItem><SelectItem value="UGC">UGC</SelectItem><SelectItem value="NIRF">NIRF</SelectItem></SelectContent>
                </Select>
                <Input placeholder="Criterion Name *" value={form.criterion} onChange={e => setForm(f => ({ ...f, criterion: e.target.value }))} />
              </div>
              <Textarea placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="Score" type="number" value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))} />
                <Input placeholder="Max Score" type="number" value={form.max_score} onChange={e => setForm(f => ({ ...f, max_score: e.target.value }))} />
                <Input placeholder="Year" value={form.academic_year} onChange={e => setForm(f => ({ ...f, academic_year: e.target.value }))} />
              </div>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.criterion || addMutation.isPending}>Add Criterion</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item}>
        <Card className="glass-card rounded-2xl"><CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-sm">Overall Readiness</p>
            <p className="text-2xl font-extrabold text-primary">{overallPct}%</p>
          </div>
          <Progress value={overallPct} className="h-3 rounded-full" />
          <p className="text-[11px] text-muted-foreground mt-2">{totalScore}/{totalMax} points across {criteria.length} criteria</p>
        </CardContent></Card>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {criteria.map((c: any) => {
            const pct = c.max_score ? Math.round((Number(c.score || 0) / Number(c.max_score)) * 100) : 0;
            return (
              <motion.div key={c.id} variants={item}>
                <Card className="glass-card rounded-2xl"><CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-bold text-sm flex items-center gap-2"><Target className="h-3.5 w-3.5 text-primary" />{c.criterion}</p>
                      <p className="text-[11px] text-muted-foreground">{c.framework} · {c.academic_year}</p>
                      {c.description && <p className="text-[11px] text-muted-foreground mt-1">{c.description}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={`text-[10px] ${statusColor[c.status] || ''}`}>{c.status.replace('_', ' ')}</Badge>
                      <span className="text-sm font-bold">{c.score || 0}/{c.max_score}</span>
                    </div>
                  </div>
                  <Progress value={pct} className="h-1.5 rounded-full" />
                </CardContent></Card>
              </motion.div>
            );
          })}
          {criteria.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Shield className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No accreditation data added</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
