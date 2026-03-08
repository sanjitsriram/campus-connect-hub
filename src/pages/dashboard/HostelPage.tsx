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
import { Building, Plus, Bed, Users } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function HostelPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ room_number: '', block: '', floor: '', capacity: '2', room_type: 'shared', amenities: '' });

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['hostel_rooms'],
    queryFn: async () => { const { data } = await supabase.from('hostel_rooms').select('*').order('block').order('room_number'); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('hostel_rooms').insert({
        room_number: form.room_number, block: form.block || null, floor: form.floor ? Number(form.floor) : null,
        capacity: Number(form.capacity) || 2, room_type: form.room_type, amenities: form.amenities || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hostel_rooms'] }); toast.success('Room added'); setOpen(false); },
    onError: () => toast.error('Failed to add room'),
  });

  const totalBeds = rooms.reduce((s: number, r: any) => s + r.capacity, 0);
  const occupied = rooms.reduce((s: number, r: any) => s + r.occupied, 0);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Building className="h-6 w-6 text-primary" /> Hostel Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Room allocation & occupancy tracking</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Room</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Room</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Room Number *" value={form.room_number} onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))} />
                <Input placeholder="Block" value={form.block} onChange={e => setForm(f => ({ ...f, block: e.target.value }))} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="Floor" type="number" value={form.floor} onChange={e => setForm(f => ({ ...f, floor: e.target.value }))} />
                <Input placeholder="Capacity" type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} />
                <Select value={form.room_type} onValueChange={v => setForm(f => ({ ...f, room_type: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="shared">Shared</SelectItem><SelectItem value="single">Single</SelectItem><SelectItem value="suite">Suite</SelectItem></SelectContent>
                </Select>
              </div>
              <Input placeholder="Amenities" value={form.amenities} onChange={e => setForm(f => ({ ...f, amenities: e.target.value }))} />
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.room_number || addMutation.isPending}>Add Room</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Bed className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{rooms.length}</p><p className="text-[11px] text-muted-foreground">Rooms</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Users className="h-5 w-5 mx-auto mb-1 text-green-500" /><p className="text-2xl font-extrabold">{occupied}/{totalBeds}</p><p className="text-[11px] text-muted-foreground">Occupied</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Building className="h-5 w-5 mx-auto mb-1 text-blue-500" /><p className="text-2xl font-extrabold">{totalBeds - occupied}</p><p className="text-[11px] text-muted-foreground">Available</p></CardContent></Card>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rooms.map((r: any) => (
            <motion.div key={r.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-sm">Room {r.room_number}</p>
                    <Badge variant={r.status === 'available' ? 'default' : 'secondary'} className="text-[10px]">{r.status}</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{r.block ? `Block ${r.block}` : ''}{r.floor != null ? ` · Floor ${r.floor}` : ''} · {r.room_type}</p>
                  <div className="mt-2 bg-muted/50 rounded-lg p-2">
                    <div className="flex justify-between text-[11px]"><span className="text-muted-foreground">Occupancy</span><span className="font-semibold">{r.occupied}/{r.capacity}</span></div>
                    <div className="mt-1 h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(r.occupied / r.capacity) * 100}%` }} /></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {rooms.length === 0 && <Card className="glass-card rounded-2xl col-span-full"><CardContent className="py-16 text-center"><Building className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No rooms added</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
