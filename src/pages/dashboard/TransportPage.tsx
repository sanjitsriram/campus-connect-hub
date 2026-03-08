import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Bus, Plus, MapPin, Phone, User } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function TransportPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ route_name: '', route_number: '', start_point: '', end_point: '', vehicle_number: '', driver_name: '', driver_phone: '', capacity: '40' });

  const { data: routes = [], isLoading } = useQuery({
    queryKey: ['transport_routes'],
    queryFn: async () => { const { data } = await supabase.from('transport_routes').select('*').order('route_name'); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('transport_routes').insert({
        route_name: form.route_name, route_number: form.route_number || null,
        start_point: form.start_point || null, end_point: form.end_point || null,
        vehicle_number: form.vehicle_number || null, driver_name: form.driver_name || null,
        driver_phone: form.driver_phone || null, capacity: Number(form.capacity) || 40,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['transport_routes'] }); toast.success('Route added'); setOpen(false); },
    onError: () => toast.error('Failed to add route'),
  });

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Bus className="h-6 w-6 text-primary" /> Transport</h1>
          <p className="text-sm text-muted-foreground mt-1">Route planning & vehicle management</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Route</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Route</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Route Name *" value={form.route_name} onChange={e => setForm(f => ({ ...f, route_name: e.target.value }))} />
                <Input placeholder="Route #" value={form.route_number} onChange={e => setForm(f => ({ ...f, route_number: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Start Point" value={form.start_point} onChange={e => setForm(f => ({ ...f, start_point: e.target.value }))} />
                <Input placeholder="End Point" value={form.end_point} onChange={e => setForm(f => ({ ...f, end_point: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Vehicle Number" value={form.vehicle_number} onChange={e => setForm(f => ({ ...f, vehicle_number: e.target.value }))} />
                <Input placeholder="Capacity" type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Driver Name" value={form.driver_name} onChange={e => setForm(f => ({ ...f, driver_name: e.target.value }))} />
                <Input placeholder="Driver Phone" value={form.driver_phone} onChange={e => setForm(f => ({ ...f, driver_phone: e.target.value }))} />
              </div>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.route_name || addMutation.isPending}>Add Route</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Bus className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{routes.length}</p><p className="text-[11px] text-muted-foreground">Routes</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{routes.filter((r: any) => r.status === 'active').length}</p><p className="text-[11px] text-muted-foreground">Active</p></CardContent></Card>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {routes.map((r: any) => (
            <motion.div key={r.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-sm">{r.route_name} {r.route_number && <span className="text-muted-foreground font-normal">#{r.route_number}</span>}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-[11px] text-muted-foreground">
                        {r.start_point && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{r.start_point} → {r.end_point}</span>}
                        {r.driver_name && <span className="flex items-center gap-1"><User className="h-3 w-3" />{r.driver_name}</span>}
                        {r.driver_phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{r.driver_phone}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={r.status === 'active' ? 'default' : 'secondary'} className="text-[10px]">{r.status}</Badge>
                      {r.vehicle_number && <Badge variant="outline" className="text-[10px]">{r.vehicle_number}</Badge>}
                      <Badge variant="outline" className="text-[10px]">{r.assigned_students}/{r.capacity} students</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {routes.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Bus className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No routes added</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
