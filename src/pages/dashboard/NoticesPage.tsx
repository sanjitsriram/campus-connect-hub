import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Bell, Plus, Pencil, Trash2, Search, AlertTriangle, Info, AlertCircle } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const priorityConfig: Record<string, { icon: any; color: string; badge: string }> = {
  high: { icon: AlertTriangle, color: 'text-red-500', badge: 'bg-red-100 text-red-700' },
  normal: { icon: Info, color: 'text-blue-500', badge: 'bg-blue-100 text-blue-700' },
  low: { icon: AlertCircle, color: 'text-muted-foreground', badge: 'bg-muted text-muted-foreground' },
};

export default function NoticesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ title: '', content: '', priority: 'normal', is_active: true, department_id: '' });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name').order('name'); return data || []; },
  });

  const { data: notices = [], isLoading } = useQuery({
    queryKey: ['notices-all'],
    queryFn: async () => {
      const { data } = await supabase.from('notices').select('*, departments:department_id(name)').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = {
        title: values.title,
        content: values.content,
        priority: values.priority,
        is_active: values.is_active,
        department_id: values.department_id || null,
        created_by: user?.id || null,
      };
      if (editing) {
        const { error } = await supabase.from('notices').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('notices').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notices-all'] }); toast.success(editing ? 'Notice updated' : 'Notice published'); resetForm(); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('notices').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notices-all'] }); toast.success('Notice deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ title: '', content: '', priority: 'normal', is_active: true, department_id: '' });
    setEditing(null); setDialogOpen(false);
  };

  const openEdit = (n: any) => {
    setEditing(n);
    setForm({ title: n.title, content: n.content, priority: n.priority || 'normal', is_active: n.is_active ?? true, department_id: n.department_id || '' });
    setDialogOpen(true);
  };

  const filtered = notices.filter((n: any) => !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Bell className="h-6 w-6 text-primary" /> Notices</h1>
          <p className="text-sm text-muted-foreground mt-1">{notices.filter((n: any) => n.is_active).length} active notices</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search notices..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl w-[200px]" />
          </div>
          <Dialog open={dialogOpen} onOpenChange={v => { if (!v) resetForm(); setDialogOpen(v); }}>
            <DialogTrigger asChild><Button className="btn-gradient text-white gap-2 rounded-xl"><Plus className="h-4 w-4" /> New Notice</Button></DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>{editing ? 'Edit Notice' : 'Publish Notice'}</DialogTitle></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-4">
                <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required /></div>
                <div><Label>Content</Label><Textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} rows={4} required /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Priority</Label>
                    <Select value={form.priority} onValueChange={v => setForm(p => ({ ...p, priority: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Department (optional)</Label>
                    <Select value={form.department_id} onValueChange={v => setForm(p => ({ ...p, department_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                      <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={form.is_active} onCheckedChange={v => setForm(p => ({ ...p, is_active: v }))} />
                  <Label className="text-xs">Active (visible to users)</Label>
                </div>
                <Button type="submit" className="w-full btn-gradient text-white" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : editing ? 'Update Notice' : 'Publish Notice'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="glass-card rounded-2xl"><CardContent className="flex flex-col items-center justify-center py-16">
          <Bell className="h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground font-medium">No notices found</p>
          <Button variant="link" className="mt-2 text-primary" onClick={() => setDialogOpen(true)}>Publish Notice →</Button>
        </CardContent></Card>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {filtered.map((n: any) => {
            const p = priorityConfig[n.priority] || priorityConfig.normal;
            const PIcon = p.icon;
            return (
              <motion.div key={n.id} variants={item}>
                <Card className={cn('glass-card rounded-2xl hover:shadow-lg transition-shadow group', !n.is_active && 'opacity-50')}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3 flex-1">
                        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background', p.color)}>
                          <PIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm">{n.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{n.content}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            <Badge className={cn('text-[9px]', p.badge)}>{n.priority}</Badge>
                            {!n.is_active && <Badge variant="outline" className="text-[9px]">Inactive</Badge>}
                            {(n as any).departments && <Badge variant="secondary" className="text-[9px]">{(n as any).departments.name}</Badge>}
                            <span className="text-[9px] text-muted-foreground/50">{new Date(n.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(n)}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(n.id)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
