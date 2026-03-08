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
import { Package, Plus, Search } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function InventoryPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ item_name: '', category: '', department_id: '', quantity: '1', unit_cost: '', location: '', item_condition: 'good' });

  const { data: departments = [] } = useQuery({ queryKey: ['departments'], queryFn: async () => { const { data } = await supabase.from('departments').select('id, name'); return data || []; } });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['inventory_items'],
    queryFn: async () => { const { data } = await supabase.from('inventory_items').select('*, departments:department_id(name)').order('item_name'); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('inventory_items').insert({
        item_name: form.item_name, category: form.category || null,
        department_id: form.department_id || null, quantity: Number(form.quantity) || 1,
        unit_cost: form.unit_cost ? Number(form.unit_cost) : null, location: form.location || null,
        item_condition: form.item_condition,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['inventory_items'] }); toast.success('Item added'); setOpen(false); setForm({ item_name: '', category: '', department_id: '', quantity: '1', unit_cost: '', location: '', item_condition: 'good' }); },
    onError: () => toast.error('Failed to add item'),
  });

  const filtered = items.filter((i: any) => i.item_name.toLowerCase().includes(search.toLowerCase()));
  const totalValue = items.reduce((s: number, i: any) => s + (Number(i.unit_cost) || 0) * i.quantity, 0);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Package className="h-6 w-6 text-primary" /> Inventory & Assets</h1>
          <p className="text-sm text-muted-foreground mt-1">Equipment, furniture & procurement tracking</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Item</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Inventory Item</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Item Name *" value={form.item_name} onChange={e => setForm(f => ({ ...f, item_name: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                <Select value={form.department_id} onValueChange={v => setForm(f => ({ ...f, department_id: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
                  <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="Qty" type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
                <Input placeholder="Unit Cost" type="number" value={form.unit_cost} onChange={e => setForm(f => ({ ...f, unit_cost: e.target.value }))} />
                <Select value={form.item_condition} onValueChange={v => setForm(f => ({ ...f, item_condition: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="good">Good</SelectItem><SelectItem value="fair">Fair</SelectItem><SelectItem value="poor">Poor</SelectItem><SelectItem value="damaged">Damaged</SelectItem></SelectContent>
                </Select>
              </div>
              <Input placeholder="Location" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.item_name || addMutation.isPending}>Add Item</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{items.length}</p><p className="text-[11px] text-muted-foreground">Items</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{items.reduce((s: number, i: any) => s + i.quantity, 0)}</p><p className="text-[11px] text-muted-foreground">Total Qty</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">₹{totalValue.toLocaleString()}</p><p className="text-[11px] text-muted-foreground">Total Value</p></CardContent></Card>
      </motion.div>

      <motion.div variants={item} className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search items..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {filtered.map((i: any) => (
            <motion.div key={i.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">{i.item_name}</p>
                    <p className="text-[11px] text-muted-foreground">{i.category || 'General'} · {(i as any).departments?.name || 'No Dept'}{i.location ? ` · ${i.location}` : ''}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge variant="outline" className="text-[10px]">Qty: {i.quantity}</Badge>
                    <Badge variant={i.item_condition === 'good' ? 'default' : i.item_condition === 'damaged' ? 'destructive' : 'secondary'} className="text-[10px]">{i.item_condition}</Badge>
                    {i.unit_cost && <Badge variant="outline" className="text-[10px]">₹{Number(i.unit_cost).toLocaleString()}</Badge>}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Package className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No items found</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
