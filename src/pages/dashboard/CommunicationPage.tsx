import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { MessageSquare, Plus, Send, Mail, Megaphone } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function CommunicationPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ subject: '', body: '', is_broadcast: true });

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: async () => {
      const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(50);
      if (!data) return [];
      const senderIds = [...new Set(data.map(m => m.sender_id))];
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', senderIds);
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      return data.map(m => ({ ...m, sender_name: nameMap[m.sender_id] || 'Unknown' }));
    },
  });

  const sendMessage = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('messages').insert({
        sender_id: user!.id, subject: form.subject, body: form.body, is_broadcast: form.is_broadcast,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['messages'] }); toast.success('Message sent'); setOpen(false); setForm({ subject: '', body: '', is_broadcast: true }); },
    onError: () => toast.error('Failed to send message'),
  });

  const broadcasts = messages.filter((m: any) => m.is_broadcast);
  const direct = messages.filter((m: any) => !m.is_broadcast);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><MessageSquare className="h-6 w-6 text-primary" /> Communication Hub</h1>
          <p className="text-sm text-muted-foreground mt-1">Internal messaging & broadcasts</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> New Message</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Send Message</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Subject *" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
              <Textarea placeholder="Message body *" rows={4} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} />
              <div className="flex items-center gap-2">
                <Switch checked={form.is_broadcast} onCheckedChange={v => setForm(f => ({ ...f, is_broadcast: v }))} />
                <Label className="text-sm">Broadcast to everyone</Label>
              </div>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => sendMessage.mutate()} disabled={!form.subject || !form.body || sendMessage.isPending}>
                <Send className="h-4 w-4 mr-1" /> {sendMessage.isPending ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Megaphone className="h-5 w-5 mx-auto mb-1 text-primary" /><p className="text-2xl font-extrabold">{broadcasts.length}</p><p className="text-[11px] text-muted-foreground">Broadcasts</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><Mail className="h-5 w-5 mx-auto mb-1 text-blue-500" /><p className="text-2xl font-extrabold">{direct.length}</p><p className="text-[11px] text-muted-foreground">Direct Messages</p></CardContent></Card>
      </motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {messages.map((m: any) => (
            <motion.div key={m.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-sm">{m.subject}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">From: {m.sender_name} · {new Date(m.created_at).toLocaleDateString()}</p>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{m.body}</p>
                    </div>
                    <Badge variant={m.is_broadcast ? 'default' : 'outline'} className="text-[10px] flex-shrink-0">
                      {m.is_broadcast ? 'Broadcast' : 'Direct'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {messages.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><MessageSquare className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No messages yet</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
