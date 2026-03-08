import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { FileText, CheckCircle, Clock, Award } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const certTypes: Record<string, string> = { bonafide: 'Bonafide', tc: 'Transfer Certificate', migration: 'Migration', character: 'Character', provisional: 'Provisional Degree' };
const statusColor: Record<string, string> = { pending: 'bg-yellow-500/10 text-yellow-600', approved: 'bg-green-500/10 text-green-600', issued: 'bg-primary/10 text-primary', rejected: 'bg-red-500/10 text-red-600' };

export default function CertificatesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: certs = [], isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const { data } = await supabase.from('certificates').select('*, students:student_id(enrollment_number, user_id)').order('created_at', { ascending: false });
      if (!data) return [];
      const userIds = [...new Set(data.map((c: any) => c.students?.user_id).filter(Boolean))];
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map((c: any) => ({ ...c, student_name: nameMap[c.students?.user_id] || 'Unknown' }));
    },
  });

  const updateCert = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const update: any = { status };
      if (status === 'issued') { update.issued_date = new Date().toISOString().split('T')[0]; update.issued_by = user?.id; }
      const { error } = await supabase.from('certificates').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['certificates'] }); toast.success('Certificate updated'); },
  });

  const pending = certs.filter((c: any) => c.status === 'pending').length;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Award className="h-6 w-6 text-primary" /> Certificates</h1>
        <p className="text-sm text-muted-foreground mt-1">TC, bonafide & certificate management</p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><FileText className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{certs.length}</p><p className="text-[11px] text-muted-foreground">Total</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Clock className="h-5 w-5 mx-auto mb-1 text-yellow-500" /><p className="text-2xl font-extrabold">{pending}</p><p className="text-[11px] text-muted-foreground">Pending</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><CheckCircle className="h-5 w-5 mx-auto mb-1 text-green-500" /><p className="text-2xl font-extrabold">{certs.filter((c: any) => c.status === 'issued').length}</p><p className="text-[11px] text-muted-foreground">Issued</p></CardContent></Card>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {certs.map((c: any) => (
            <motion.div key={c.id} variants={item}>
              <Card className="glass-card rounded-2xl"><CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{c.student_name}</p>
                  <p className="text-[11px] text-muted-foreground">{certTypes[c.certificate_type] || c.certificate_type} · {c.purpose || 'No purpose specified'}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Requested: {new Date(c.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-[10px] ${statusColor[c.status] || ''}`}>{c.status}</Badge>
                  {c.status === 'pending' && <>
                    <Button size="sm" variant="outline" className="rounded-xl h-7 text-xs" onClick={() => updateCert.mutate({ id: c.id, status: 'issued' })}>Issue</Button>
                    <Button size="sm" variant="outline" className="rounded-xl h-7 text-xs text-destructive" onClick={() => updateCert.mutate({ id: c.id, status: 'rejected' })}>Reject</Button>
                  </>}
                </div>
              </CardContent></Card>
            </motion.div>
          ))}
          {certs.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Award className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No certificate requests</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
