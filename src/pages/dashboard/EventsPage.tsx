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
import { Calendar, Plus, MapPin, Clock, Users, Pencil, Trash2, Search } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const typeColors: Record<string, string> = {
  general: 'bg-blue-100 text-blue-700',
  academic: 'bg-primary/10 text-primary',
  cultural: 'bg-pink-100 text-pink-700',
  sports: 'bg-emerald-100 text-emerald-700',
  placement: 'bg-yellow-100 text-yellow-700',
  seminar: 'bg-purple-100 text-purple-700',
};

export default function EventsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    title: '', description: '', event_date: '', start_time: '', end_time: '',
    location: '', event_type: 'general', is_registration_open: false, department_id: '',
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name').order('name'); return data || []; },
  });

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data } = await supabase.from('events').select('*, departments:department_id(name)').order('event_date', { ascending: false });
      return data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = {
        title: values.title,
        description: values.description || null,
        event_date: values.event_date,
        start_time: values.start_time || null,
        end_time: values.end_time || null,
        location: values.location || null,
        event_type: values.event_type,
        is_registration_open: values.is_registration_open,
        department_id: values.department_id || null,
        created_by: user?.id || null,
      };
      if (editing) {
        const { error } = await supabase.from('events').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('events').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['events'] }); toast.success(editing ? 'Event updated' : 'Event created'); resetForm(); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('events').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['events'] }); toast.success('Event deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ title: '', description: '', event_date: '', start_time: '', end_time: '', location: '', event_type: 'general', is_registration_open: false, department_id: '' });
    setEditing(null); setDialogOpen(false);
  };

  const openEdit = (e: any) => {
    setEditing(e);
    setForm({
      title: e.title, description: e.description || '', event_date: e.event_date, start_time: e.start_time || '',
      end_time: e.end_time || '', location: e.location || '', event_type: e.event_type || 'general',
      is_registration_open: e.is_registration_open || false, department_id: e.department_id || '',
    });
    setDialogOpen(true);
  };

  const filtered = events.filter((e: any) => !search || e.title.toLowerCase().includes(search.toLowerCase()));
  const upcoming = filtered.filter((e: any) => e.event_date >= new Date().toISOString().split('T')[0]);
  const past = filtered.filter((e: any) => e.event_date < new Date().toISOString().split('T')[0]);

  const EventCard = ({ event }: { event: any }) => (
    <motion.div variants={item}>
      <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow group">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-bold text-sm">{event.title}</p>
              {event.description && <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{event.description}</p>}
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(event)}><Pencil className="h-3 w-3" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(event.id)}><Trash2 className="h-3 w-3" /></Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(event.event_date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            {event.start_time && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{event.start_time.slice(0, 5)}</span>}
            {event.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{event.location}</span>}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            <Badge className={cn('text-[9px]', typeColors[event.event_type] || typeColors.general)}>{event.event_type}</Badge>
            {event.is_registration_open && <Badge variant="outline" className="text-[9px] border-emerald-300 text-emerald-600">Open</Badge>}
            {(event as any).departments && <Badge variant="secondary" className="text-[9px]">{(event as any).departments.name}</Badge>}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Calendar className="h-6 w-6 text-primary" /> Events</h1>
          <p className="text-sm text-muted-foreground mt-1">{events.length} events • {upcoming.length} upcoming</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl w-[200px]" />
          </div>
          <Dialog open={dialogOpen} onOpenChange={v => { if (!v) resetForm(); setDialogOpen(v); }}>
            <DialogTrigger asChild><Button className="btn-gradient text-white gap-2 rounded-xl"><Plus className="h-4 w-4" /> New Event</Button></DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader><DialogTitle>{editing ? 'Edit Event' : 'Create Event'}</DialogTitle></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-4">
                <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Date</Label><Input type="date" value={form.event_date} onChange={e => setForm(p => ({ ...p, event_date: e.target.value }))} required /></div>
                  <div><Label>Start Time</Label><Input type="time" value={form.start_time} onChange={e => setForm(p => ({ ...p, start_time: e.target.value }))} /></div>
                  <div><Label>End Time</Label><Input type="time" value={form.end_time} onChange={e => setForm(p => ({ ...p, end_time: e.target.value }))} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Location</Label><Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} /></div>
                  <div><Label>Type</Label>
                    <Select value={form.event_type} onValueChange={v => setForm(p => ({ ...p, event_type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['general', 'academic', 'cultural', 'sports', 'placement', 'seminar'].map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Department (optional)</Label>
                    <Select value={form.department_id} onValueChange={v => setForm(p => ({ ...p, department_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
                      <SelectContent>{departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end gap-3 pb-1">
                    <Switch checked={form.is_registration_open} onCheckedChange={v => setForm(p => ({ ...p, is_registration_open: v }))} />
                    <Label className="text-xs">Registration Open</Label>
                  </div>
                </div>
                <Button type="submit" className="w-full btn-gradient text-white" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : editing ? 'Update Event' : 'Create Event'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-bold mb-3 text-muted-foreground">Upcoming Events</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e: any) => <EventCard key={e.id} event={e} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-bold mb-3 text-muted-foreground">Past Events</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{past.map((e: any) => <EventCard key={e.id} event={e} />)}</div>
            </div>
          )}
          {events.length === 0 && (
            <Card className="glass-card rounded-2xl"><CardContent className="flex flex-col items-center justify-center py-16">
              <Calendar className="h-12 w-12 text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground font-medium">No events yet</p>
              <Button variant="link" className="mt-2 text-primary" onClick={() => setDialogOpen(true)}>Create Event →</Button>
            </CardContent></Card>
          )}
        </>
      )}
    </motion.div>
  );
}
