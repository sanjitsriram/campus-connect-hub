import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Trophy, Plus, Building2, Globe, TrendingUp } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function PlacementsPage() {
  const qc = useQueryClient();
  const [openCo, setOpenCo] = useState(false);
  const [coForm, setCoForm] = useState({ name: '', industry: '', website: '', contact_person: '', contact_email: '', contact_phone: '' });

  const { data: companies = [], isLoading: coLoading } = useQuery({
    queryKey: ['placement_companies'],
    queryFn: async () => { const { data } = await supabase.from('placement_companies').select('*').order('name'); return data || []; },
  });

  const { data: placements = [], isLoading: plLoading } = useQuery({
    queryKey: ['placements'],
    queryFn: async () => {
      const { data } = await supabase.from('placements').select('*, placement_companies:company_id(name), students:student_id(enrollment_number, user_id)').order('placement_date', { ascending: false });
      if (!data) return [];
      const userIds = [...new Set(data.map((p: any) => p.students?.user_id).filter(Boolean))];
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map((p: any) => ({ ...p, student_name: nameMap[p.students?.user_id] || 'Unknown' }));
    },
  });

  const addCompany = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('placement_companies').insert({
        name: coForm.name, industry: coForm.industry || null, website: coForm.website || null,
        contact_person: coForm.contact_person || null, contact_email: coForm.contact_email || null, contact_phone: coForm.contact_phone || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['placement_companies'] }); toast.success('Company added'); setOpenCo(false); },
    onError: () => toast.error('Failed to add company'),
  });

  const avgPackage = placements.length ? (placements.reduce((s: number, p: any) => s + (Number(p.package_lpa) || 0), 0) / placements.length).toFixed(1) : '0';
  const highestPackage = placements.length ? Math.max(...placements.map((p: any) => Number(p.package_lpa) || 0)).toFixed(1) : '0';

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Trophy className="h-6 w-6 text-primary" /> Placement Cell</h1>
        <p className="text-sm text-muted-foreground mt-1">Company partnerships & student placements</p>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Building2 className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{companies.length}</p><p className="text-[11px] text-muted-foreground">Companies</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Trophy className="h-5 w-5 mx-auto mb-1 text-green-500" /><p className="text-2xl font-extrabold">{placements.length}</p><p className="text-[11px] text-muted-foreground">Placed</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><TrendingUp className="h-5 w-5 mx-auto mb-1 text-blue-500" /><p className="text-2xl font-extrabold">{avgPackage} LPA</p><p className="text-[11px] text-muted-foreground">Avg Package</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><TrendingUp className="h-5 w-5 mx-auto mb-1 text-yellow-500" /><p className="text-2xl font-extrabold">{highestPackage} LPA</p><p className="text-[11px] text-muted-foreground">Highest</p></CardContent></Card>
      </motion.div>

      <Tabs defaultValue="companies" className="w-full">
        <TabsList className="rounded-xl">
          <TabsTrigger value="companies" className="rounded-lg">Companies</TabsTrigger>
          <TabsTrigger value="placements" className="rounded-lg">Placements</TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="space-y-3 mt-4">
          <Dialog open={openCo} onOpenChange={setOpenCo}>
            <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Company</Button></DialogTrigger>
            <DialogContent className="glass-card rounded-2xl">
              <DialogHeader><DialogTitle>Add Company</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Company Name *" value={coForm.name} onChange={e => setCoForm(f => ({ ...f, name: e.target.value }))} />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Industry" value={coForm.industry} onChange={e => setCoForm(f => ({ ...f, industry: e.target.value }))} />
                  <Input placeholder="Website" value={coForm.website} onChange={e => setCoForm(f => ({ ...f, website: e.target.value }))} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Input placeholder="Contact Person" value={coForm.contact_person} onChange={e => setCoForm(f => ({ ...f, contact_person: e.target.value }))} />
                  <Input placeholder="Email" value={coForm.contact_email} onChange={e => setCoForm(f => ({ ...f, contact_email: e.target.value }))} />
                  <Input placeholder="Phone" value={coForm.contact_phone} onChange={e => setCoForm(f => ({ ...f, contact_phone: e.target.value }))} />
                </div>
                <Button className="w-full btn-gradient rounded-xl" onClick={() => addCompany.mutate()} disabled={!coForm.name || addCompany.isPending}>Add Company</Button>
              </div>
            </DialogContent>
          </Dialog>
          {coLoading ? <Skeleton className="h-20 rounded-2xl" /> : companies.map((c: any) => (
            <Card key={c.id} className="glass-card rounded-2xl"><CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm flex items-center gap-2"><Building2 className="h-3.5 w-3.5 text-primary" />{c.name}</p>
                <p className="text-[11px] text-muted-foreground">{c.industry || 'N/A'}{c.website && <> · <Globe className="h-3 w-3 inline" /> {c.website}</>}</p>
              </div>
              {c.contact_person && <Badge variant="outline" className="text-[10px]">{c.contact_person}</Badge>}
            </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="placements" className="space-y-3 mt-4">
          {plLoading ? <Skeleton className="h-20 rounded-2xl" /> : placements.length === 0 ? (
            <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Trophy className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No placements recorded</p></CardContent></Card>
          ) : placements.map((p: any) => (
            <Card key={p.id} className="glass-card rounded-2xl"><CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm">{p.student_name}</p>
                <p className="text-[11px] text-muted-foreground">{(p as any).placement_companies?.name} · {p.role_offered || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-primary">{p.package_lpa} LPA</p>
                <Badge variant="outline" className="text-[10px]">{p.status}</Badge>
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
