import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Briefcase, Clock, DollarSign, CheckCircle, XCircle } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function HRPage() {
  const qc = useQueryClient();

  const { data: leaves = [], isLoading: leavesLoading } = useQuery({
    queryKey: ['staff_leaves'],
    queryFn: async () => {
      const { data } = await supabase.from('staff_leaves').select('*').order('created_at', { ascending: false });
      if (!data) return [];
      const userIds = [...new Set(data.map(l => l.user_id))];
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(l => ({ ...l, staff_name: nameMap[l.user_id] || 'Unknown' }));
    },
  });

  const { data: payrolls = [], isLoading: payrollLoading } = useQuery({
    queryKey: ['payroll'],
    queryFn: async () => {
      const { data } = await supabase.from('payroll').select('*').order('year', { ascending: false }).order('month', { ascending: false });
      if (!data) return [];
      const userIds = [...new Set(data.map(p => p.user_id))];
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(p => ({ ...p, staff_name: nameMap[p.user_id] || 'Unknown' }));
    },
  });

  const updateLeave = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('staff_leaves').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['staff_leaves'] }); toast.success('Leave updated'); },
  });

  const statusColor: Record<string, string> = { pending: 'bg-yellow-500/10 text-yellow-600', approved: 'bg-green-500/10 text-green-600', rejected: 'bg-red-500/10 text-red-600' };
  const pendingLeaves = leaves.filter((l: any) => l.status === 'pending').length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Briefcase className="h-6 w-6 text-primary" /> HR & Payroll</h1>
        <p className="text-sm text-muted-foreground mt-1">Staff leave management & salary processing</p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Clock className="h-5 w-5 mx-auto mb-1 text-yellow-500" /><p className="text-2xl font-extrabold">{pendingLeaves}</p><p className="text-[11px] text-muted-foreground">Pending Leaves</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><CheckCircle className="h-5 w-5 mx-auto mb-1 text-green-500" /><p className="text-2xl font-extrabold">{leaves.filter((l: any) => l.status === 'approved').length}</p><p className="text-[11px] text-muted-foreground">Approved</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><DollarSign className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{payrolls.length}</p><p className="text-[11px] text-muted-foreground">Payroll Records</p></CardContent></Card>
      </motion.div>

      <Tabs defaultValue="leaves" className="w-full">
        <TabsList className="rounded-xl"><TabsTrigger value="leaves" className="rounded-lg">Leave Requests {pendingLeaves > 0 && <Badge className="ml-1.5 text-[9px] h-4 px-1.5">{pendingLeaves}</Badge>}</TabsTrigger><TabsTrigger value="payroll" className="rounded-lg">Payroll</TabsTrigger></TabsList>

        <TabsContent value="leaves" className="space-y-3 mt-4">
          {leavesLoading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : leaves.length === 0 ? (
            <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Clock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No leave requests</p></CardContent></Card>
          ) : leaves.map((l: any) => (
            <motion.div key={l.id} variants={item}>
              <Card className="glass-card rounded-2xl"><CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{l.staff_name}</p>
                  <p className="text-[11px] text-muted-foreground">{l.leave_type} · {l.start_date} to {l.end_date}</p>
                  {l.reason && <p className="text-[11px] text-muted-foreground mt-1">"{l.reason}"</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-[10px] ${statusColor[l.status] || ''}`}>{l.status}</Badge>
                  {l.status === 'pending' && <>
                    <Button size="sm" variant="outline" className="rounded-xl h-7 text-xs" onClick={() => updateLeave.mutate({ id: l.id, status: 'approved' })}><CheckCircle className="h-3 w-3" /></Button>
                    <Button size="sm" variant="outline" className="rounded-xl h-7 text-xs text-destructive" onClick={() => updateLeave.mutate({ id: l.id, status: 'rejected' })}><XCircle className="h-3 w-3" /></Button>
                  </>}
                </div>
              </CardContent></Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="payroll" className="space-y-3 mt-4">
          {payrollLoading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div> : payrolls.length === 0 ? (
            <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><DollarSign className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No payroll records</p></CardContent></Card>
          ) : payrolls.map((p: any) => (
            <Card key={p.id} className="glass-card rounded-2xl"><CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm">{p.staff_name}</p>
                <p className="text-[11px] text-muted-foreground">{p.month} {p.year} · Basic: ₹{Number(p.basic_salary).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-primary">₹{Number(p.net_salary).toLocaleString()}</p>
                <Badge variant={p.status === 'paid' ? 'default' : 'secondary'} className="text-[10px]">{p.status}</Badge>
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
